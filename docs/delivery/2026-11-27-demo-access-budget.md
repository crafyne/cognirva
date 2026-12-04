# Demo Access and AI Budget Rollout

Date: 2026-11-27
Status: **Invite-only active; auth limiter and AI Gateway budget verified.**
Scope: staging access policy and Cloudflare Workers AI
Host: `https://demo-cognirva.crafyne.com`
Data: synthetic corpus only

Follow-up: the Gateway rate limit was raised from `60` to `180` requests/minute
later on 2026-11-27 after a Deep Research burst produced 395 `429` responses in
eight minutes. Spend limits stayed at `$5/day` and `$50/month`. The Worker
output cap was also raised from `1,024` to `4,096` tokens after a Deep Research
answer stopped at `stop_reason: length`. See
`docs/delivery/2026-11-27-gateway-rate-limit.md` and
`docs/delivery/2026-11-27-chat-blank-space.md`.

## Scope

Make the demo usable by invited external testers without open self-registration
or unbounded Workers AI spend.

Acceptance:

1. A non-invited email cannot register.
2. An invited email can register and log in.
3. Auth requests are rate-limited.
4. Gemma 4 requests have a Gateway request limit and daily/monthly spend limit.
5. The Worker caps output tokens and returns `429` for Gateway limits.
6. Existing ACL, chat, and citation behavior still works.

## Changes

### Onyx

- `invite_only_enabled=true`.
- Auth limiter enabled on the API:
  - `RATE_LIMIT_MAX_REQUESTS=20`
  - `RATE_LIMIT_WINDOW_SECONDS=60`
  - `FORWARDED_ALLOW_IPS=*` because the API is reachable only through nginx.
- Config lives in `deploy/staging/docker-compose.override.yml`.

### Cloudflare AI Gateway

- Created `cognirva-gemma`.
- Authentication enabled; logs disabled.
- Rate limit at rollout: `60` requests per `60` seconds, sliding; raised to
  `180` later on 2026-11-27.
- Spend limits: `$5/day`, `$50/month`, sliding.
- Workers AI billing: postpaid.

### Worker

- `deploy/cloudflare/gemma-proxy/src/index.js` routes `env.AI.run` through
  `cognirva-gemma`.
- Output cap: `1,024` tokens.
- `2003` rate-limit and `2045` spend-limit Gateway errors are mapped to a
  client `429`; other upstream failures stay `502`.
- `GET /health` reports the Gateway ID and output cap.

### WAF attempt

A zone rate-limit rule was created. The Free plan accepted one rule with a
10-second period and 10-second mitigation, but live bursts did not produce a
`429`. A test rule against `/api/health` also returned eight `200` responses.
The rule was removed. The Onyx auth limiter is the verified control.

### KV budget attempt

A Workers KV counter was added, then removed. KV reads were stale after a write,
so a 2,000-request daily counter still allowed a request. The binding and code
were removed. The KV namespace `cognirva-gemma-budget` remains unused; delete it
after confirming no other use.

## Verification

| Check | Result |
|---|---|
| `invite_only_enabled` | `true` |
| Non-invited registration | `403` invite-only |
| Invited registration | `201` |
| Auth burst, 25 requests | `20 x 400`, `5 x 429` |
| Gateway rate limit `1/60s` | First `200`, next two `429` |
| Gateway spend limit `$0.000001/day` | `2045` spend-limit rejection observed |
| Gateway restored | `60/60s`, `$5/day`, `$50/month` |
| Worker `/health` | `200`; gateway `cognirva-gemma`; cap `1024` |
| Worker non-stream | `200`, `FINALOK` |
| Onyx answer | 18 working days; two citations |
| ACL negative run after config | 18 checks, 0 failures, 0 warnings |
| Public health | `200` |

The auth limiter was verified after the API restart. The ACL script logged in as
admin and member and completed all 18 checks.

## Security and license impact

- Registration is closed except for admin-invited emails.
- Auth rate limiting is server-side in Onyx.
- The API trusts forwarded client IPs only because its port is closed and nginx
  is the sole entry point.
- AI Gateway logs are disabled. Prompts still leave the deployment to Cloudflare
  Workers AI; a data-processing review is still required.
- No Enterprise code or new dependency was added.
- The Gateway limit and budget are global, not per user.

## Rollback

1. Set `invite_only_enabled=false` to reopen registration.
2. Remove the `RATE_LIMIT_*` and `FORWARDED_ALLOW_IPS` variables and recreate the
   API.
3. Delete `cognirva-gemma` or restore previous Gateway limits.
4. Remove the Gateway ID from the Worker and redeploy.
5. Delete the unused `cognirva-gemma-budget` KV namespace after confirmation.

## Limitations

- No Cloudflare Access; invite-only is the only account gate.
- Auth limiter can be bypassed by rotating User-Agent.
- Spend limits are eventually consistent and can briefly overshoot.
- No per-user AI budget; Onyx does not forward a stable user identifier.
- Email invite delivery is disabled; the admin must tell the tester the invited
  email.
- The Worker caps output, not input.
- The WAF rate-limit rule was not enforced on the current zone plan.
- The full parallel unit suite remains blocked by a `pytest-xdist` collection
  flake; the relevant serial suite passed earlier.

## Files

- `deploy/cloudflare/gemma-proxy/src/index.js`
- `deploy/staging/docker-compose.override.yml`
- `docs/deployment/cloudflare-gemma4.md`
- `docs/deployment/cloudflare-tunnel.md`
- `docs/deployment/demo-access-and-budget.md`
- `docs/blueprint/TRACEABILITY.md`
- `docs/upstream/UPSTREAM.md`
- `README.md`

## Next

1. Add Cloudflare Access with One-time PIN for the tester allowlist.
2. Add a per-user budget after Onyx forwards a stable user identifier.
3. Add a provider policy and fallback.
4. Delete the unused KV namespace.
5. Re-test WAF rate limiting on a plan that enforces it.
