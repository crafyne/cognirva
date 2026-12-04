# Cloudflare Workers AI: Gemma 4

Date: 2026-11-27
Status: **Live and verified through Onyx chat, internal search, citations, and streaming.**
Model: `@cf/google/gemma-4-26b-a4b-it`
Worker: `cognirva-gemma-proxy`

## Why a Worker proxy

Onyx needs an OpenAI-compatible provider with a stable URL and key. The Worker
keeps the Cloudflare account credential in the `AI` binding, so Onyx never stores
a Cloudflare API token. The Worker also disables Gemma 4 thinking by default;
without that, the model spends the token budget on reasoning before the answer.

Flow:

```text
Onyx API -> https://cognirva-gemma-proxy.<account>.workers.dev/v1
          -> Worker (AI binding) -> @cf/google/gemma-4-26b-a4b-it
```

## Model facts

From the Cloudflare model catalog at test time:

| Property | Value |
|---|---|
| Model | `@cf/google/gemma-4-26b-a4b-it` |
| Context window | 256,000 tokens |
| Function calling | Yes |
| Reasoning | Yes, disabled by this proxy |
| Vision | Yes |
| Input price | $0.10 per million tokens |
| Output price | $0.30 per million tokens |
| Cached input | $0.05 per million tokens |

Pricing is a Cloudflare catalog value, not a bill. Check the current catalog
before relying on it.

## Worker

Source: `deploy/cloudflare/gemma-proxy/src/index.js`

Endpoints:

- `GET /health`
- `GET /v1/models`
- `POST /v1/chat/completions` with `Authorization: Bearer <PROXY_TOKEN>`

The Worker passes `messages`, `tools`, `tool_choice`, temperature, response
format, and stop sequences to `env.AI.run`. It caps output at 4,096 tokens and
routes through the `cognirva-gemma` AI Gateway. It returns the Workers AI
OpenAI-shaped response and passes SSE through for streaming. Gateway rate-limit
or spend-limit rejections are returned as `429`; other upstream failures stay
`502`.

The proxy token is stored in:

- `deploy/cloudflare/gemma-proxy/.dev.vars` (gitignored, local deployment file)
- the Worker secret `PROXY_TOKEN` (Cloudflare encrypted)
- the Onyx provider API key (Onyx encrypted storage)

The token is not in this document or the repository.

## Onyx provider

| Field | Value |
|---|---|
| Provider name | `Cloudflare Gemma 4` |
| Provider ID | `3` |
| Type | `openai_compatible` |
| API base | `https://cognirva-gemma-proxy.broken-haze-ec7d.workers.dev/v1` |
| Model | `@cf/google/gemma-4-26b-a4b-it` |
| Model config ID | `4` |
| Max input | 128,000 |
| Default chat model | Yes |

The model display name in Onyx is `Gemma 4 26B A4B It`. The provider display
name is inherited from Onyx's OpenAI-compatible Google mapping and is not ideal.
It does not affect routing.

## Verification

Worker, direct:

| Check | Result |
|---|---|
| `GET /health` | 200 |
| `GET /v1/models` | Gemma 4 listed |
| Non-stream chat | 200, `OK` |
| Stream chat | 200, OpenAI SSE chunks |
| AI Gateway route | `cognirva-gemma` in `/health` |
| Gateway rate limit | Temporary `1/60s` produced `429` on the next request; restored `60/60s` at the time, later raised to `180/60s` |
| Gateway spend limit | Temporary `$0.000001/day` produced a `2045` spend-limit rejection; restored `$5/day` |

Onyx, through the Worker:

| Check | Result |
|---|---|
| Simple chat | 200, `OK` |
| Internal search | `internal_search` called with leave queries |
| Grounded answer | 18 working days per calendar year |
| Citations | Two citations, handbook and Indonesian guide |
| Citation click | Opens `company-handbook.md` |
| Streaming | 200, `message_delta` and `citation_info` packets |
| Streaming answer | Jakarta hotel cap `IDR 1,200,000` with citation |

Answer-level baseline, 14 cases:

| Metric | Value |
|---|---|
| Answer accuracy | 100% |
| Citation accuracy | 100% |
| Grounded accuracy | 100% |
| Abstention accuracy | 100% |
| ACL leaks | 0 |

The baseline forces internal search and uses one synthetic answer per case. It
is a first gate, not a human review or a PDF/table evaluation. See
`docs/evidence/rag/answer-baseline.md`.

Screenshots:

- `docs/evidence/staging/gemma4-answer.jpeg`
- `docs/evidence/staging/gemma4-citation.jpeg`

## AI Gateway budget

| Field | Value |
|---|---|
| Gateway | `cognirva-gemma` |
| Authentication | Enabled |
| Request rate | 180 per 60 seconds, sliding |
| Daily spend limit | `$5` |
| Monthly spend limit | `$50` |
| Logs | Disabled |
| Workers AI billing | Postpaid |

The Gateway spend limit tracks actual model cost. Cloudflare documents spend
limits as eventually consistent and able to overshoot briefly during a burst.
The request rate limit bounds that burst. The Worker also caps output at 4,096
tokens; the cap was raised from 1,024 after a Deep Research answer stopped at
`stop_reason: length`. See `docs/delivery/2026-11-27-chat-blank-space.md`. There is no per-user budget because Onyx does not forward a stable user
identifier to the Worker by default.

The limit was raised from `60` to `180` on 2026-11-27 after 395 `429` responses
in an eight-minute Deep Research window. See
`docs/delivery/2026-11-27-gateway-rate-limit.md`.

## Rebuild the Worker

```bash
# 1. Rotate or set the proxy token locally (gitignored)
openssl rand -hex 32 > /tmp/proxy-token
# 2. Update deploy/cloudflare/gemma-proxy/src/index.js if needed
# 3. Upload with the Cloudflare API or MCP workers_legacy_scripts_update
#    metadata: main_module=index.js, AI binding, secret_text PROXY_TOKEN
# 4. Enable the workers.dev subdomain
```

The token must be updated in both the Worker secret and the Onyx provider.
Keep the `AI` binding and `PROXY_TOKEN` secret when updating the script. The
Worker source no longer needs a KV or Durable Object binding.

## Limits and risks

- The Gateway rate limit is global, not per user. WAF rate-limit rules accepted
  on this Free zone plan did not enforce in a live burst test, so the rule was
  removed. Login protection is the Onyx auth limiter
  (`RATE_LIMIT_MAX_REQUESTS=20`, `RATE_LIMIT_WINDOW_SECONDS=60`) keyed by client
  IP and User-Agent.
- Spend limits are cost estimates and eventually consistent. A burst can
  overshoot before the next request is blocked. Check the Cloudflare bill for
  exact charges.
- Prompts and retrieved context leave the deployment to Cloudflare Workers AI.
  No client data is used in staging; production needs a data-processing review.
- Gemma 4 thinking is disabled for latency and token cost. Some questions may
  benefit from reasoning; expose it later as an explicit model variant, not a
  silent default.
- The model is 26B MoE with 4B active parameters. It is not a frontier model;
  the RAG evaluation must check groundedness and citation accuracy on the
  golden dataset, not just one smoke question.
- Onyx still needs a provider policy, fallback, and data-processing review. The
  current default points at this single Worker.

## Rollback

1. Set the Onyx default model back to the previous provider.
2. Delete or disable the Worker (`cognirva-gemma-proxy`).
3. Remove the Onyx provider and its stored token if no longer needed.
