import { parsePilotValues, pilotConsentVersion } from "./pilot-request";

interface PilotServices {
  PILOT_REQUESTS_DB: {
    prepare(sql: string): {
      bind(...values: string[]): { run(): Promise<{ success: boolean; meta: { changes: number } }> };
    };
  };
  PILOT_REQUESTS_LIMIT: { limit(input: { key: string }): Promise<{ success: boolean }> };
}

const maxBodyBytes = 16 * 1024;
const requestIdPattern = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;

function respond(status: number, data: { error: string } | { reference: string }, headers?: Record<string, string>) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

async function readPayload(request: Request): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError("Missing request body");

  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let body = "";
  try {
    for (let part = await reader.read(); !part.done; part = await reader.read()) {
      bytes += part.value.byteLength;
      if (bytes > maxBodyBytes) {
        await reader.cancel();
        throw new RangeError("Request body too large");
      }
      body += decoder.decode(part.value, { stream: true });
    }
    return JSON.parse(body + decoder.decode());
  } finally {
    reader.releaseLock();
  }
}

export async function handlePilotRequest(request: Request, services?: PilotServices): Promise<Response> {
  if (request.method !== "POST") return respond(405, { error: "method_not_allowed" }, { Allow: "POST" });
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return respond(403, { error: "origin_denied" });
  }
  if (request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") {
    return respond(415, { error: "unsupported_media_type" });
  }
  const reference = request.headers.get("idempotency-key")?.toLowerCase();
  if (!reference || !requestIdPattern.test(reference)) return respond(400, { error: "invalid_request" });

  const ip = request.headers.get("cf-connecting-ip");
  if (!services?.PILOT_REQUESTS_DB || !services.PILOT_REQUESTS_LIMIT) {
    return respond(503, { error: "temporarily_unavailable" });
  }
  try {
    const limit = await services.PILOT_REQUESTS_LIMIT.limit({ key: ip ?? "unknown" });
    if (!limit.success) return respond(429, { error: "rate_limited" }, { "Retry-After": "60" });
  } catch {
    return respond(503, { error: "temporarily_unavailable" });
  }

  let input: unknown;
  try {
    input = await readPayload(request);
  } catch (error) {
    return error instanceof RangeError
      ? respond(413, { error: "body_too_large" })
      : respond(400, { error: "invalid_request" });
  }
  const values = parsePilotValues(input);
  if (!values) return respond(400, { error: "invalid_request" });

  try {
    const result = await services.PILOT_REQUESTS_DB.prepare(`
      INSERT INTO pilot_requests (id, name, email, company, team, use_case, deployment, consent_version)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET id = excluded.id
      WHERE name = excluded.name AND email = excluded.email AND company = excluded.company
        AND team = excluded.team AND use_case = excluded.use_case AND deployment = excluded.deployment
        AND consent_version = excluded.consent_version
    `).bind(reference, values.name, values.email, values.company, values.team, values.useCase,
      values.deployment, pilotConsentVersion).run();
    if (!result.success) return respond(503, { error: "temporarily_unavailable" });
    if (result.meta.changes !== 1) return respond(409, { error: "request_conflict" });
    return respond(201, { reference });
  } catch {
    return respond(503, { error: "temporarily_unavailable" });
  }
}
