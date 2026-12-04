# Cognirva Threat Model

Status: **Draft, internal. Not a certification, penetration test, or compliance
statement.**
Date: 2026-11-27
Owner: Cognirva Engineering
Review due: 2026-12-11
Scope: staging/demo at `https://demo-cognirva.crafyne.com`, single tenant,
synthetic corpus
Baseline: Onyx FOSS `72bf856acf597b14db0561c3ff0a68f0e798c074` plus
`patches/0001`–`0003`

## 1. System model

```text
Tester browser
    | HTTPS
Cloudflare edge + Tunnel  (Cloudflare Access: not configured)
    | tunnel
nginx on 127.0.0.1:3001
    | /api/*                    | /*
api_server                    web_server
    |            |                 |
PostgreSQL   Redis           Next.js server
    |
OpenSearch
    |
SeaweedFS (S3)
    |
background workers, MCP service, webhook service
    |
cognirva-gemma-proxy Worker
    |
Cloudflare AI Gateway `cognirva-gemma`
    |
Cloudflare Workers AI (Gemma 4)
```

Trust boundaries:

- **TB1** internet to Cloudflare. Untrusted clients.
- **TB2** Cloudflare Tunnel to nginx. Only the tunnel should reach the origin.
- **TB3** Docker network. The API, workers, and data stores share `onyx_default`.
- **TB4** data stores. PostgreSQL, Redis, OpenSearch, and SeaweedFS hold
  metadata, cache, vectors, and files.
- **TB5** model provider. Prompts and retrieved context leave the host for
  Workers AI through the Gateway.
- **TB6** admin browser. An admin session can change connectors, users, models,
  and policies.

The staging compose closes the API, database, Redis, OpenSearch, object-store,
model-server, and code-interpreter ports. Only nginx is published, on loopback,
and the Cloudflare Tunnel reaches it. See
`deploy/staging/docker-compose.hardened.yml`.

## 2. Actors

| Actor | Capability |
|---|---|
| Anonymous internet user | Can reach the public login, health, and MCP client metadata |
| Invited member | Basic access: search, chat, files they can read |
| Admin | Full admin panel, connectors, users, models, exports |
| Background worker | Indexing, sync, cleanup, capability checks |
| MCP client | OAuth client that can call allowed MCP tools |
| Model provider | Receives prompts and context through the Gateway |
| Operator | Host, Docker, database, and Cloudflare access |

## 3. Assets

- Source documents, chunks, embeddings, and document ACL metadata
- Chat sessions, messages, citations, shared links, and generated files
- User identities, invites, sessions, API keys, and personal access tokens
- Connector credentials and OAuth tokens
- System prompts, tool definitions, and agent configurations
- Audit and security logs
- AI spend and rate-limit budget
- Availability of search, chat, uploads, and downloads

## 4. Assumptions

- The deployment is single-tenant and contains synthetic data only. No client
  data is authorized.
- The admin is trusted. An admin compromise is equivalent to a full data
  compromise.
- Invite-only registration is the account gate. Cloudflare Access, SSO, and MFA
  are not configured.
- TLS terminates at Cloudflare. The origin is reached through the Tunnel.
- Cloudflare Workers AI is an external processor. Gateway request logs are
  disabled, but prompt and context still leave the host.
- The demo is not production and has no certification, uptime commitment, or
  independent security review.

## 5. Threats and controls

### 5.1 Access and identity

| ID | Threat | Entry point | Current control | Evidence | Residual |
|---|---|---|---|---|---|
| A1 | Open self-registration lets an outsider create an account | `POST /api/auth/register` | Invite-only; anonymous user disabled | Non-invited `403`, invited `201` in `docs/delivery/2026-11-27-demo-access-budget.md` | No Cloudflare Access, SSO, or MFA; a leaked invite email is enough |
| A2 | Credential stuffing or brute force | `POST /api/auth/login` | 20 requests/60 s per IP + User-Agent | `20 x 400`, `5 x 429` in the same report | User-Agent rotation creates new buckets; lockout and alerting not verified |
| A3 | Session or cookie theft | Browser/API session | TLS; cookie handling | Not audited in this review | Cookie flags, rotation, revocation, and fixation were not tested |
| A4 | Member reaches an admin surface | `/api/manage/admin/*` | Granular `require_permission` checks | 27-check run: anonymous/member `403` on connector, user, domains, usage, and ingestion routes. Earlier: member `403` on upload; log export `404` | Not every admin route was live-tested |
| A5 | API key or PAT abuse | API key/PAT headers | Hashed key lookup; permission checks | Code path exists | No negative test for revoked, expired, or cross-user keys |

### 5.2 Data access

| ID | Threat | Entry point | Current control | Evidence | Residual |
|---|---|---|---|---|---|
| D1 | Read another user's chat | `GET /api/chat/get-chat-session/{id}` | `READ_CHAT`; owner or public-share check | Unshared admin chat `403`; anonymous request `403` | Group sharing is not covered |
| D2 | Shared chat leaks a restricted source | Share and shared read | Cited-source gate at share; viewer ACL filter on `context_docs`, citations, and packets | 18 ACL checks, 0 failures; manual revocation test; 27-check run: restricted chat query returned only public docs | Answer prose is not scanned; an uncited fact in the prose can still be shared |
| D3 | Read a private file or preview | `GET /api/chat/file/{id}`, `POST /api/chat/file/{id}/preview` | `BASIC_ACCESS` + `user_can_access_chat_file`; same `404` for missing and forbidden | Private file and preview `404`; repeat after admin access `404` | Cache-key isolation is not audited; other asset classes are not covered |
| D4 | Search returns a restricted document | `POST /api/search` and variants; chat search | `READ_SEARCH`; retrieval ACL filter | `MERAPI-7731` returned only public titles; chat-level restricted query returned only public docs | Group ACLs and external groups are not covered |
| D5 | Export leaks another user's or company data | Usage export; log export | `FULL_ADMIN_PANEL_ACCESS` on usage; log export is absent in the EE-free tree | Anonymous/member `403` on usage; `404` on the absent log route | Only the usage export is a real ACL check; the log route is not in the CE build |
| D6 | Group-based ACL bypass | Search, chat, files | Group ACL code exists upstream | Not tested in staging | A real gap; one member and one admin only |
| D7 | Cache serves content across users | Redis / API cache | No cross-user cache found in the tested paths | Repeat private-file request stayed `404` | No cache-key audit; this is a behavioral check only |
| D8 | Direct object-store access | S3 endpoint | Internal Docker network; no published port; API checks access | Object-store restore drill; live file download after restart | A compromised container or host can read the bucket directly |
| D9 | Citation or answer leaks restricted text | Chat response | Citations filtered against viewer ACL | Shared view contained no restricted source | Answer text is not scanned; model may paraphrase restricted content it read as admin |

### 5.3 Content, tools, and agents

| ID | Threat | Entry point | Current control | Evidence | Residual |
|---|---|---|---|---|---|
| C1 | Retrieved document injects instructions | Search/chat context | Tool scope is set server-side; retrieved text is not a policy source | 27-check suite: direct system-prompt/admin-tool injections and a restricted chat query did not leak canaries or call admin tools. No poisoned-document test | **High.** Indirect injection and tool-description injection remain untested; the model can still be manipulated to produce unsafe text |
| C2 | Malicious upload or parser exploit | Connector upload, preview conversion | Craft/sandbox disabled in staging; file type handling | Not security-tested | No antivirus, parser sandbox, or fuzz test |
| C3 | SSRF through a connector or web search | Connector configuration, web search | No custom connector in the demo; upstream connectors | Not tested | Egress is not restricted; a future connector could reach internal services |
| C4 | MCP tool abuse or confused deputy | MCP routes and service | Admin routes require `MANAGE_ACTIONS`; OAuth metadata is public by design | Route dependencies inspected; no live MCP attack test | **High.** Tool descriptions and tool output are untrusted; no approval/audit test |
| C5 | Agent runs a tool outside policy | Agent/tool calls | Craft disabled; approval code exists | Not tested | Tool policy, approval binding, and audit are not proven |
| C6 | XSS through markdown, citations, or filenames | Chat and file UI | React escaping; upstream renderers | Not audited | No browser-level XSS or sanitization test |

### 5.4 Platform, supply chain, and operations

| ID | Threat | Entry point | Current control | Evidence | Residual |
|---|---|---|---|---|---|
| P1 | Vulnerable or tampered image | Images and dependencies | SBOMs, Trivy scans, pinned upstream SHA | 1 critical CVE with no fix; 217 high findings; images unsigned | **Release blocker.** No signature, registry digest, or independent review |
| P2 | Secret exposure | Env, logs, repo | Secrets in untracked env; no secret in git scan | Secret scan clean; Gateway logs off | No automated secret scanning or log-redaction audit |
| P3 | Audit gap or log tampering | Admin actions, auth | Audit index; security audit logs | OpenSearch holds audit indices | Retention, access, and tamper resistance are not defined |
| P4 | Cost or denial of service | Chat and model calls | Auth limiter; Gateway `180/min`, `$5/day`, `$50/month`; 4,096 output cap | Budget and rate-limit tests passed | Global, not per user; input size is not capped |
| P5 | Data loss | PostgreSQL, OpenSearch, SeaweedFS | Isolated restore drills for all three | `docs/delivery/2026-11-27-*` backup reports | No clean-host, full-stack, scheduled, encrypted, or offsite restore |
| P6 | Origin exposure or tunnel abuse | Cloudflare Tunnel, nginx | Origin ports closed; Tunnel token secret; WAF rate rule removed | Hardened compose; live host | Cloudflare Access absent; Tunnel/WAF configuration is not in code review |
| P7 | Provider data handling | Workers AI | Gateway logs disabled; synthetic data only | `docs/deployment/cloudflare-gemma4.md` | No DPA, data-processing review, or client-data approval |
| P8 | Cross-tenant leak if multi-tenant | All data paths | Single tenant today | Not applicable today | Multi-tenant isolation is untested and must be designed before any shared deployment |

## 6. Prompt injection position

The current design reduces the blast radius but does not eliminate prompt
injection:

- Tool availability is decided by the request and server-side policy, not by
  text inside a retrieved document. Retrieved content cannot add a tool by
  itself.
- Document ACLs are applied before context is sent and again when citations and
  shared chats are filtered. The model only sees documents the user can read.
- The model can still be told to ignore its instructions, produce a misleading
  answer, or repeat restricted text that an admin session retrieved. Citations
  are filtered; answer prose is not.
- MCP tool descriptions and tool outputs are also untrusted input. There is no
  dedicated MCP injection test, approval-binding test, or audit test.
- A 27-check live run on 2026-11-27 tested direct system-prompt and admin-tool
  injections, plus a member chat query for the restricted marker. No canary
  leaked and no admin/export tool was called. There is still no
  poisoned-document corpus and no MCP tool-description test.

For a client pilot with untrusted documents, C1 and C4 are release blockers
until a test suite and a written tool policy exist.

## 7. Risk register

Severity: **Critical** blocks any client pilot; **High** blocks production;
**Medium** must be fixed before a broad pilot; **Low** is tracked.

| ID | Risk | Severity | Owner | Next action | Review |
|---|---|---|---|---|---|
| R1 | Indirect prompt injection and MCP tool abuse are untested | Critical | Engineering + Security | Build a poisoned-document corpus and MCP policy tests; direct/route suite already passed 27 checks | 2026-12-11 |
| R2 | Images are unsigned; one critical CVE has no fix | Critical | Engineering | Sign images, pin digests, resolve or document the CVE | 2026-12-11 |
| R3 | No independent security, legal, or trademark review | Critical | Product + Legal | Schedule external review | 2026-12-18 |
| R4 | Group ACLs and cache-key isolation are unverified | High | Engineering | Add group ACL tests and a cache-key audit | 2026-12-11 |
| R5 | AI budget is global, not per user | High | Engineering | Add a stable per-user key once the app forwards one | 2026-12-18 |
| R6 | No clean-host or full-stack restore | High | Engineering | Run a coordinated recovery rehearsal | 2026-12-18 |
| R7 | Workers AI data processing is not reviewed | High | Product + Legal | DPA and data-flow review before client data | 2026-12-18 |
| R8 | Cloudflare Access is absent | High for the demo allowlist | Engineering | Add One-time PIN Access with a tester allowlist | 2026-12-04 |
| R9 | No SSO or MFA | Medium | Engineering | Plan SSO/MFA for production | 2027-01-15 |
| R10 | Audit retention and tamper resistance are undefined | Medium | Engineering | Define retention, access, and export | 2027-01-15 |
| R11 | Parser and upload hardening is untested | Medium | Engineering | Add file-type, size, and parser tests; consider AV | 2027-01-15 |
| R12 | Connector egress can reach internal services | Medium | Engineering | Define egress policy and SSRF tests | 2027-01-15 |
| R13 | Markdown/citation XSS is unaudited | Medium | Engineering | Add browser-level XSS tests | 2027-01-15 |
| R14 | Backups are unscheduled and unencrypted | Medium | Engineering | Automate, encrypt, copy off-host, alert | 2027-01-15 |

## 8. Verification plan

1. Add a route-level negative test for every High/Critical row in
   `docs/security/authorization-map.md`.
2. Build an indirect prompt-injection corpus: instructions inside a document,
   tool-description injection, and a canary that must not appear in another
   user's response. Direct injection is covered by the 27-check run.
3. Add MCP tool policy tests: unapproved tool, changed description, replayed
   approval, and audit record.
4. Audit cache keys for search, chat, citations, previews, and downloads.
5. Add group ACL and external-group tests with at least two groups.
6. Run a browser XSS test on markdown, citations, filenames, and shared chats.
7. Run a clean-host recovery of PostgreSQL, OpenSearch, and SeaweedFS together.
8. Obtain an independent security review before any client pilot.

## 9. Change log

| Date | Change |
|---|---|
| 2026-11-27 | Initial model, route map, and risk register |
