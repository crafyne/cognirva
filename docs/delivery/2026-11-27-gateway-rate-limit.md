# AI Gateway Rate Limit Increase

Date: 2026-11-27
Status: **Raised from 60 to 180 requests/minute. Spend limits unchanged.**
Scope: Cloudflare AI Gateway `cognirva-gemma`
Approval: User approved the 180/minute option on 2026-11-27
Data: synthetic corpus only

## Why

The 60/minute Gateway limit was blocking Deep Research and document-context
selection. Evidence collected before the change:

| Signal | Value |
|---|---|
| Gateway window 06:30–07:30 UTC | 395 failed requests |
| Failure status | 395 × `429`, reason `rate_limited` |
| Peak failed rate | 123 in 07:14, 115 in 07:20 |
| Assistant messages with `llm_rate_limit` | 14 of 112 (12.5%) |
| Assistant errors total | 15 |
| API log lines containing `2003: Rate limited` | 248 |
| Deep Research subagent failures | 13 `RunFailed` entries |
| Document filter | repeated `Error calling LLM for context selection` |

The limit caused hard assistant errors, degraded context selection, long
170-second streams, and Deep Research subagent failures. It also amplified the
chance of a mobile stream disconnect, although the missing client recovery was
a separate bug fixed in `docs/delivery/2026-11-27-mobile-chat-recovery.md`.

## Change

Cloudflare AI Gateway `cognirva-gemma` now has:

| Field | Before | After |
|---|---|---|
| Interval | 60 s | 60 s |
| Limit | 60 | **180** |
| Technique | sliding | sliding |
| Daily spend limit | `$5` | `$5` |
| Monthly spend limit | `$50` | `$50` |
| Authentication | enabled | enabled |
| Gateway logs | disabled | disabled |
| Workers AI billing | postpaid | postpaid |

The spend caps are the cost control. The rate limit is only a burst guard.

## Verification

| Check | Result |
|---|---|
| Readback after update | `rate_limiting_limit: 180`, interval `60`, sliding |
| Auth / logs / spend caps | unchanged |
| API `2003` lines after 08:42 UTC | `0` |
| Grounded chat after the change | 18 annual-leave days, 2 citations, 44.7 s |
| Deep Research request | Gateway no longer returned `429`; the **non-streaming** API call hit Cloudflare `524` at the 120 s proxy timeout and continued on the backend |
| Deep Research child runs | Stopped with internal stop keys; no running messages left |

The `524` is not a rate-limit error. It is Cloudflare's 120-second proxy read
timeout on a non-streaming request. The product UI uses streaming with
heartbeats, so the verification should be repeated through the browser for a
full Deep Research turn.

## Remaining findings

- `document_filter.py` logged 28 `Could not parse section IDs from LLM response:
  []` warnings in a 20-minute window after the change. That is a separate
  quality/prompt issue, not a rate-limit failure. It can still make retrieval
  slower or less precise.
- The limit is global, not per user. A future multi-user demo needs a per-user
  budget or queue.
- Spend limits are eventually consistent and can overshoot briefly.
- The rate limit can still be hit by an extreme burst above 180/minute.
- The Gateway success logs are not visible in the same way as failures with
  `collect_logs: false`; endpoint and API logs are the primary evidence.

## Rollback

Set `rate_limiting_limit` back to `60` with the same Gateway update call. No
code, database, or image change is required. The `$5/day` and `$50/month` spend
caps remain in place in either direction.

## Files updated

- `docs/deployment/cloudflare-gemma4.md`
- `docs/deployment/demo-access-and-budget.md`
- `docs/delivery/2026-11-27-demo-access-budget.md`
- `docs/delivery/2026-11-27-mobile-chat-recovery.md`
- `docs/blueprint/TRACEABILITY.md`
- `docs/upstream/UPSTREAM.md`
- `README.md`
- This delivery note
