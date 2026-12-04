# Demo Access and AI Budget

Date: 2026-11-27
Status: **Invite-only enabled, auth limiter verified, AI Gateway budget configured
and smoke-tested.**
Host: `https://demo-cognirva.crafyne.com`
Data: synthetic corpus only

For the separate self-service public deployment, see the [public demo rollout](public-demo.md).

## Access model

The demo is for invited testers, not open self-registration.

1. An admin invites a tester email from the Onyx admin panel or
   `PUT /api/manage/admin/users`.
2. The tester opens the app and registers with that exact email.
3. Each tester gets an individual account. Do not share one demo account.

Email invites are disabled in this deployment (`email_invite_status:
DISABLED`), so the admin must tell the tester which email to use. The invite
whitelist is what authorizes registration.

`VALID_EMAIL_DOMAINS` is not set. It only fits a demo where every tester shares
one company domain; invite-only is more flexible for external testers.

## Configuration

### Onyx settings

| Setting | Value |
|---|---|
| `invite_only_enabled` | `true` |
| `anonymous_user_enabled` | `false` |
| Auth rate limit | `20` requests / `60` seconds per client IP + User-Agent |

Auth rate-limit environment variables live in
`deploy/staging/docker-compose.override.yml`:

```yaml
api_server:
  environment:
    FORWARDED_ALLOW_IPS: "*"
    RATE_LIMIT_MAX_REQUESTS: "20"
    RATE_LIMIT_WINDOW_SECONDS: "60"
```

`FORWARDED_ALLOW_IPS=*` is safe here only because
`docker-compose.hardened.yml` closes the API port; nginx is the only reachable
entry point.

### AI Gateway

| Field | Value |
|---|---|
| Gateway | `cognirva-gemma` |
| Authentication | Enabled |
| Logs | Disabled |
| Request rate | 180 / 60 seconds, sliding |
| Daily spend limit | `$5` |
| Monthly spend limit | `$50` |
| Workers AI billing | Postpaid |
| Worker output cap | 4,096 tokens |

The Worker maps Gateway rate-limit and spend-limit errors to `429`:

```json
{"error":{"message":"2003: Rate limited","type":"rate_limit_error","code":"budget_or_rate_limited"}}
```

## Verification

| Check | Result |
|---|---|
| `invite_only_enabled` | `true` |
| Non-invited registration | `403` `This workspace is invite-only` |
| Invited registration | `201` |
| Test user cleanup | Deactivated, deleted, invite removed |
| Auth burst, 25 requests | `20 x 400`, `5 x 429` |
| Temporary Gateway limit `1/60s` | First `200`, next two `429` |
| Temporary Gateway spend `$0.000001/day` | Gateway `2045` spend-limit rejection |
| Current Gateway limits | `180/60s`, `$5/day`, `$50/month` |
| Worker `/health` | `200`, gateway and output cap reported |
| Worker non-stream completion | `200`, `FINALOK` |
| Onyx grounded answer | 18 working days with two citations |

The temporary Gateway limits were restored immediately. The limit was later
raised from `60` to `180` after a Deep Research burst produced 395 `429`
responses in eight minutes; the spend limits stayed at `$5/day` and `$50/month`.
See `docs/delivery/2026-11-27-gateway-rate-limit.md`. The spend-limit test shows
enforcement; Cloudflare documents spend limits as eventually consistent, so a
burst can briefly overshoot before the next request is blocked.

## WAF rate-limit attempt

A zone rate-limit rule was created on the Free plan. The API accepted one rule
with a 10-second period and a 10-second mitigation, but a live burst did not
produce a `429`. A second test against `/api/health` also returned eight `200`
responses. The rule was removed and the Onyx auth limiter is the verified
control. Do not present the WAF rule as active.

## Limits

- No Cloudflare Access. Invite-only is the only account gate.
- Auth rate limiting keys on client IP + User-Agent. A client that rotates
  User-Agent can create new buckets. Cloudflare Access would be stronger.
- The AI Gateway rate limit is global, not per user. The budget is global.
- Spend limits are estimates and eventually consistent.
- Email invites are disabled; the admin must communicate the invited email.
- The Worker caps output, not input. A huge prompt still consumes budget.
- The Gateway logs are disabled, so per-request analytics are limited.

## Rollback

1. Set `invite_only_enabled=false` only if open registration is intended.
2. Remove `RATE_LIMIT_*` and `FORWARDED_ALLOW_IPS` from the override and
   recreate the API to disable the auth limiter.
3. Set the Gateway rate limit or spend limits to the previous values, or delete
   the `cognirva-gemma` gateway.
4. Remove the Gateway ID from the Worker and redeploy to bypass it.

## Next

1. Add Cloudflare Access with One-time PIN for a trusted tester allowlist.
2. Decide whether to buy AI Gateway unified-billing credits for stricter
   prepaid spend control.
3. Add a per-user budget after Onyx forwards a stable user identifier.
4. Revisit WAF rate limiting on a plan that enforces it.
