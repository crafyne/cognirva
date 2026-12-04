// @vitest-environment node
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it, vi } from "vitest";
import { handlePilotRequest } from "./pilot-request-server";

const origin = "https://cognirva.example";
const reference = "c80a32c9-9f45-4b40-8e0b-8fbfde247f2c";
const values = {
  name: " Pilot User ", email: "pilot@example.com", company: "Example Company",
  team: "11-50", useCase: "Find an SOP", deployment: "on-premise", consent: true,
};

function request(body: unknown = values, init: { origin?: string; type?: string; method?: string } = {}) {
  return new Request(`${origin}/api/pilot-requests`, {
    method: init.method ?? "POST",
    headers: {
      Origin: init.origin ?? origin, "Content-Type": init.type ?? "application/json",
      "Idempotency-Key": reference, "CF-Connecting-IP": "192.0.2.1",
    },
    body: init.method === "GET" ? undefined : JSON.stringify(body),
  });
}

function fixture() {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("../../migrations/0001_pilot_requests.sql", import.meta.url), "utf8"));
  const limit = vi.fn(async () => ({ success: true }));
  const prepare = vi.fn((sql: string) => ({
    bind: (...params: string[]) => ({
      async run() {
        const { changes } = db.prepare(sql).run(...params);
        return { success: true, meta: { changes: Number(changes) } };
      },
    }),
  }));
  return { db, services: { PILOT_REQUESTS_DB: { prepare }, PILOT_REQUESTS_LIMIT: { limit } }, limit, prepare };
}

describe("pilot intake", () => {
  it("persists once for a retried request and never overwrites a conflicting request", async () => {
    const { db, services } = fixture();
    try {
      const first = await handlePilotRequest(request(), services);
      expect(first.status).toBe(201);
      expect(first.headers.get("cache-control")).toBe("no-store");
      expect(await first.json()).toEqual({ reference });
      const stored = db.prepare("SELECT * FROM pilot_requests").all();
      expect(stored).toEqual([expect.objectContaining({ id: reference, name: "Pilot User", consent_version: "2026-12-01" })]);
      expect((await handlePilotRequest(request(), services)).status).toBe(201);
      expect((await handlePilotRequest(request({ ...values, useCase: "A different request" }), services)).status).toBe(409);
      expect(db.prepare("SELECT * FROM pilot_requests").all()).toEqual(stored);
    } finally {
      db.close();
    }
  });

  it("rejects bad input and fails closed before writing when prerequisites are absent", async () => {
    const { db, services, prepare, limit } = fixture();
    try {
      expect((await handlePilotRequest(request(values, { method: "GET" }), services)).status).toBe(405);
      expect((await handlePilotRequest(request(values, { origin: "https://elsewhere.example" }), services)).status).toBe(403);
      expect((await handlePilotRequest(request(values, { type: "text/plain" }), services)).status).toBe(415);
      expect((await handlePilotRequest(request(), undefined)).status).toBe(503);
      expect((await handlePilotRequest(request({ ...values, consent: false }), services)).status).toBe(400);
      expect((await handlePilotRequest(request({ ...values, team: "invalid" }), services)).status).toBe(400);
      expect((await handlePilotRequest(request({ ...values, useCase: "a".repeat(17_000) }), services)).status).toBe(413);
      limit.mockResolvedValueOnce({ success: false });
      const limited = await handlePilotRequest(request(), services);
      expect(limited.status).toBe(429);
      expect(limited.headers.get("retry-after")).toBe("60");
      expect(prepare).not.toHaveBeenCalled();
      prepare.mockImplementationOnce(() => { throw new Error("storage unavailable"); });
      expect((await handlePilotRequest(request(), services)).status).toBe(503);
    } finally {
      db.close();
    }
  });
});
