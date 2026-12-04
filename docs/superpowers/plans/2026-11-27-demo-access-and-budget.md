# Demo Access and AI Budget Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let invited external testers use the staging demo while bounding signup abuse and Cloudflare Workers AI spend.

**Architecture:** Onyx runs invite-only with per-tester accounts. Cloudflare WAF rate-limits login, registration, and chat submission by IP. A dedicated AI Gateway routes Gemma 4 calls and enforces a global request rate plus daily and monthly dollar budgets. The Worker caps output tokens per request and passes the gateway ID to `env.AI.run`.

**Tech Stack:** Onyx basic auth, Cloudflare WAF rate limiting rules, Cloudflare AI Gateway, Cloudflare Workers AI binding, Python staging scripts.

**Spec:** `docs/blueprint/TRACEABILITY.md` plus the approved Phase 1 recommendation in this session.

## Global Constraints

- Synthetic staging data only. Never expose `test-results/staging-credentials.txt` or the proxy token.
- Do not disable Onyx authentication or open anonymous access.
- Do not remove the Worker bearer-token check.
- Budget defaults: `$5/day`, `$50/month`, `60 requests/minute` at the gateway.
- WAF defaults: login `10/60s/IP`, registration `5/60s/IP`, chat send `20/60s/IP`.
- Every change must be reversible; record rollback steps.
- Report a check as blocked or not run rather than inferring success.

## Review Focus

- A legitimate tester behind a shared NAT must still log in; the login limit must not be lower than 10/min/IP.
- An invited tester must be able to register after invite-only is enabled.
- A non-invited email must not create an account.
- A chat request must still stream and cite after routing through AI Gateway.
- A budget or rate-limit denial must return a clear `429`, not a silent empty answer.
- The Worker must keep working if the AI Gateway is temporarily unavailable.

---

### Task 1: Enable invite-only registration and prove the gate

**Files:**
- Modify: `docs/deployment/demo-access-and-budget.md` (new)
- Test: staging API calls only

**Interfaces:**
- Consumes: admin basic-auth session.
- Produces: `invite_only_enabled=true` in Onyx settings; documented invite flow.

- [ ] **Step 1: Read current settings**

Run a logged-in admin `GET /api/settings`; confirm `invite_only_enabled` is `false`.

- [ ] **Step 2: Enable invite-only**

Run `PATCH /api/admin/settings` with `{"invite_only_enabled": true}`. Expect `200` and a settings object with `invite_only_enabled: true`.

- [ ] **Step 3: Verify a non-invited signup is refused**

`POST /api/auth/register` with a fresh `probe-<timestamp>@example.com` and a strong password. Expect a non-2xx response whose detail mentions invite-only.

- [ ] **Step 4: Verify an invited signup still works**

Invite a fresh `demo-invite-<timestamp>@example.com` via `PUT /api/manage/admin/users`, register it with the same email, then delete the test user. Expect registration `2xx`. If SMTP is not configured, the invite email may not arrive; the whitelist entry is still what allows registration.

- [ ] **Step 5: Document the flow and commit**

Document admin invite, tester registration, and rollback (`invite_only_enabled=false`).

### Task 2: Add zone rate limits

**Files:**
- Modify: `docs/deployment/demo-access-and-budget.md`
- Test: Cloudflare ruleset GET and a live login burst

**Interfaces:**
- Consumes: zone `71408473d4ad2ada4f5bf76a9c3b4135`, phase `http_ratelimit`.
- Produces: three enabled rate-limit rules with the Global Constraints values.

- [ ] **Step 1: Read the empty rate-limit entrypoint**

`GET /zones/{zone}/rulesets/phases/http_ratelimit/entrypoint` currently returns `404`. Record it.

- [ ] **Step 2: Create the entrypoint ruleset**

Use `PUT /zones/{zone}/rulesets/phases/http_ratelimit/entrypoint` with rules:

```json
[
  {
    "description": "Cognirva login rate limit",
    "expression": "http.request.method eq \"POST\" and http.request.uri.path eq \"/api/auth/login\"",
    "action": "block",
    "action_parameters": {
      "response": {
        "status_code": 429,
        "content_type": "application/json",
        "content": "{\"error\":\"rate_limited\"}"
      }
    },
    "ratelimit": {
      "characteristics": ["cf.colo.id", "ip.src"],
      "period": 60,
      "requests_per_period": 10,
      "mitigation_timeout": 60
    },
    "enabled": true
  }
]
```

Add equivalent rules for `/api/auth/register` (`5/60s`, mitigation `300`) and `/api/chat/send-chat-message` (`20/60s`, mitigation `60`).

- [ ] **Step 3: Read back and verify**

`GET` the entrypoint. Expect three enabled rules with the exact thresholds.

- [ ] **Step 4: Live burst check**

Send 11 wrong-password login requests from the same IP. Expect at least one `429` after the first 10. Wait for the mitigation window before continuing.

- [ ] **Step 5: Document and commit**

Record rule IDs, thresholds, and rollback (delete or disable the entrypoint rules).

### Task 3: Create the AI Gateway budget and route the Worker through it

**Files:**
- Modify: `deploy/cloudflare/gemma-proxy/src/index.js`
- Modify: `docs/deployment/cloudflare-gemma4.md`
- Test: Worker `/health`, non-stream completion, stream completion, Onyx chat

**Interfaces:**
- Consumes: account `3a4fa2a58ce1d87349849743500a7420`, Worker `cognirva-gemma-proxy`, model `@cf/google/gemma-4-26b-a4b-it`.
- Produces: AI Gateway `cognirva-gemma`; Worker constant `GATEWAY_ID = "cognirva-gemma"`; max output `1024` tokens.

- [ ] **Step 1: Create the gateway**

Create `cognirva-gemma` with:

```json
{
  "authentication": true,
  "collect_logs": false,
  "cache_ttl": 0,
  "rate_limiting_interval": 60,
  "rate_limiting_limit": 60,
  "rate_limiting_technique": "sliding",
  "workers_ai_billing_mode": "postpaid",
  "spend_limits": {
    "enabled": true,
    "rules": [
      {"id": "daily", "enabled": true, "limitType": "cost", "limit": 5, "window": 86400, "technique": "sliding"},
      {"id": "monthly", "enabled": true, "limitType": "cost", "limit": 50, "window": 2592000, "technique": "sliding"}
    ]
  }
}
```

- [ ] **Step 2: Read back the gateway**

`GET` the gateway. Expect auth true, logs false, rate limit `60/60`, daily `$5`, monthly `$50`.

- [ ] **Step 3: Update the Worker**

Add `const GATEWAY_ID = "cognirva-gemma";`, cap `max_tokens`/`max_completion_tokens` at 1024, and call:

```js
await env.AI.run(MODEL, input, { gateway: { id: GATEWAY_ID } });
```

Expose the gateway ID in `/health`.

- [ ] **Step 4: Deploy the Worker**

Reuse the existing `main_module=index.js`, `AI` binding, and `PROXY_TOKEN` secret. Do not rotate the token.

- [ ] **Step 5: Verify Worker and Onyx**

`GET /health` returns `200` with the gateway ID. A non-stream completion returns `200`. A stream completion returns SSE. Onyx answers a public question with a citation.

- [ ] **Step 6: Verify the budget path**

Temporarily set the daily spend limit to `$0.01`, send a request, and expect `429` once the gateway records the spend; restore `$5`. If the gateway does not deny, record the check as failed and do not claim budget enforcement.

- [ ] **Step 7: Document and commit**

Record gateway ID, limits, Worker change, verification, and rollback.

### Task 4: Final evidence and commit

**Files:**
- Modify: `docs/blueprint/TRACEABILITY.md`
- Modify: `docs/upstream/UPSTREAM.md`
- Modify: `docs/deployment/demo-access-and-budget.md`

- [ ] **Step 1: Re-run ACL negative checks** to confirm invite-only did not break the testers.
- [ ] **Step 2: Update the matrix** with invite-only, WAF limits, and AI Gateway budget evidence.
- [ ] **Step 3: Commit** the implementation and evidence.
- [ ] **Step 4: Report** exact results, blocked checks, and rollback.
