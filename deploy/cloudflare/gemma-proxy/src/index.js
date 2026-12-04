/**
 * Cognirva Gemma 4 proxy for Cloudflare Workers AI.
 *
 * Onyx uses an OpenAI-compatible provider. This Worker keeps the Cloudflare
 * account credential in the `AI` binding and exposes only the small surface
 * Onyx needs. It disables Gemma 4 thinking by default so a reply does not burn
 * its token budget on reasoning before the answer.
 *
 * Every inference request is routed through the `cognirva-gemma` AI Gateway.
 * The Gateway enforces a 60-request/minute limit and daily/monthly dollar
 * spend limits. The Worker caps output tokens per request so one call cannot
 * consume a large share of the budget.
 */

const MODEL = "@cf/google/gemma-4-26b-a4b-it";
const GATEWAY_ID = "cognirva-gemma";
const MAX_OUTPUT_TOKENS = 4096;

function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

function unauthorized() {
  return json(
    {
      error: {
        message: "Invalid proxy token.",
        type: "invalid_request_error",
        code: "invalid_api_key",
      },
    },
    401
  );
}

function isBudgetOrRateLimit(message) {
  return /spend limit|rate limit|429|2045/i.test(message);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return json({
        ok: true,
        model: MODEL,
        gateway: GATEWAY_ID,
        max_output_tokens: MAX_OUTPUT_TOKENS,
      });
    }

    if (request.method === "GET" && url.pathname === "/v1/models") {
      return json({
        object: "list",
        data: [
          {
            id: MODEL,
            object: "model",
            created: 0,
            owned_by: "cloudflare",
          },
        ],
      });
    }

    if (
      request.method !== "POST" ||
      !url.pathname.endsWith("/chat/completions")
    ) {
      return json({ error: { message: "Not found." } }, 404);
    }

    const authorization = request.headers.get("authorization") ?? "";
    if (authorization !== `Bearer ${env.PROXY_TOKEN}`) {
      return unauthorized();
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: { message: "Invalid JSON body." } }, 400);
    }

    const messages = Array.isArray(body.messages) ? body.messages : null;
    if (!messages || messages.length === 0) {
      return json({ error: { message: "messages is required." } }, 400);
    }

    const input = {
      messages,
      chat_template_kwargs: {
        enable_thinking: body.chat_template_kwargs?.enable_thinking ?? false,
      },
      stream: Boolean(body.stream),
    };

    for (const key of [
      "tools",
      "tool_choice",
      "temperature",
      "top_p",
      "response_format",
      "stop",
      "seed",
      "presence_penalty",
      "frequency_penalty",
    ]) {
      if (body[key] !== undefined && body[key] !== null) {
        input[key] = body[key];
      }
    }

    const requestedMaxTokens = Number(
      body.max_tokens ?? body.max_completion_tokens ?? MAX_OUTPUT_TOKENS
    );
    input.max_tokens =
      Number.isFinite(requestedMaxTokens) && requestedMaxTokens > 0
        ? Math.min(requestedMaxTokens, MAX_OUTPUT_TOKENS)
        : MAX_OUTPUT_TOKENS;

    try {
      const result = await env.AI.run(MODEL, input, {
        gateway: {
          id: GATEWAY_ID,
          metadata: { app: "cognirva", environment: "staging" },
        },
      });

      if (body.stream) {
        return new Response(result, {
          headers: {
            "content-type": "text/event-stream; charset=utf-8",
            "cache-control": "no-cache",
            "x-accel-buffering": "no",
          },
        });
      }

      // Some Workers AI text models return { response } instead of an OpenAI
      // completion. Normalize that shape so Onyx always sees choices[].
      if (result && typeof result === "object" && "response" in result) {
        return json({
          id: `chatcmpl-${crypto.randomUUID()}`,
          object: "chat.completion",
          created: Math.floor(Date.now() / 1000),
          model: MODEL,
          choices: [
            {
              index: 0,
              message: { role: "assistant", content: result.response },
              finish_reason: "stop",
            },
          ],
        });
      }

      return json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const limited = isBudgetOrRateLimit(message);
      return json(
        {
          error: {
            message,
            type: limited ? "rate_limit_error" : "upstream_error",
            code: limited ? "budget_or_rate_limited" : undefined,
          },
        },
        limited ? 429 : 502,
        limited ? { "retry-after": "3600" } : {}
      );
    }
  },
};
