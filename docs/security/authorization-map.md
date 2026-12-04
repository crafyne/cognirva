# Authorization Map

Status: **Draft, internal. Route inventory for the high-risk surfaces, not a
proof that every route is safe.**
Date: 2026-11-27
Baseline: Onyx FOSS `72bf856acf597b14db0561c3ff0a68f0e798c074` plus
`patches/0001`–`0003`
Owners: Cognirva Engineering
Related: `docs/security/threat-model.md`

## How to read this map

- **AuthN** is how the caller is identified. The default is the session cookie
  resolved by `current_user` in `backend/onyx/auth/users.py`.
- **AuthZ** is the permission or ownership check. Most routes use
  `require_permission` from `backend/onyx/auth/permissions.py`.
- **Enforcement** is the code path that filters data, not just the route gate.
- **Live evidence** comes from the 18-check ACL run in
  `docs/evidence/rag/acl-negative.md`, the 27-check security run in
  `docs/evidence/security/route-negative.md`, or a named drill. A dash means
  the route was inspected but not live-tested; treat that as a gap.
- This map covers the high-risk user and admin surfaces. It does not list every
  upstream route, settings page, or internal worker task.

## Route table

| Surface | Route(s) | AuthN | AuthZ | Enforcement | Live evidence | Gap |
|---|---|---|---|---|---|---|
| Login | `POST /api/auth/login` | Credentials | Rate limiter 20/60 s per IP + UA | N/A | `20 x 400`, `5 x 429` | No MFA, SSO, lockout, or Cloudflare Access |
| Registration | `POST /api/auth/register` | Invite email | Invite-only | Invite whitelist | Non-invited `403`, invited `201` | Email delivery disabled; admin must communicate the email |
| Chat send | `POST /api/chat/send-chat-message` | Session/API key/PAT | `WRITE_CHAT` (anonymous allowed but disabled) | Retrieval ACLs; token rate limit | Grounded answer with 2 citations; 27-check direct injection and restricted retrieval passed | Indirect injection and MCP tool policy missing |
| Chat read | `GET /api/chat/get-chat-session/{id}` | Session | `READ_CHAT` | Owner or public share; viewer ACL filter on shared payload | Unshared admin chat `403`; anonymous `403`; revocation test | Group ACLs not covered |
| Chat share | `PATCH /api/chat/chat-session/{id}` | Session | `BASIC_ACCESS` + owner check | Cited-source public gate; non-owner cannot probe | Restricted share `400`; public share `200` | Answer prose not scanned |
| Chat file | `GET /api/chat/file/{file_id}` | Session | `BASIC_ACCESS` + `user_can_access_chat_file` | Same `404` for missing and forbidden | Private file `404`; admin `200`; repeat `404`; anonymous `403` | Cache-key audit missing; other asset classes |
| Chat preview | `POST /api/chat/file/{file_id}/preview` | Session | `BASIC_ACCESS` + `user_can_access_chat_file` | Same `404` | Private preview `404` | Sandbox/parser security untested |
| Search | `POST /api/search` and variants | Session/API key/PAT | `READ_SEARCH` | Retrieval ACL filter | `MERAPI-7731` returned public titles only; chat-level restricted query returned only public docs | Group/external ACLs not covered |
| Admin connectors | `/api/manage/admin/connector*` | Session | `MANAGE_CONNECTORS` / `FULL_ADMIN_PANEL_ACCESS` | Scoped connector access checks | Anonymous/member `403` | Credential and OAuth routes not all tested |
| Admin upload | `POST /api/manage/admin/connector/file/upload` | Session | `MANAGE_CONNECTORS` | File origin and later cc-pair scoping | Member `403` | No malware/parser test |
| Usage export | `GET /api/admin/usage/export` | Session | `FULL_ADMIN_PANEL_ACCESS` | Admin-only query | Anonymous/member `403` | Other exports not all tested |
| Log export | `/api/admin/log-export/{id}` | Session | EE admin route | Not present in the EE-free tree | Member `404` | The `404` is expected because the route is absent; do not count it as ACL coverage |
| User list | `GET /api/manage/users` | Session | `READ_USERS` | Admin/read-users query | Anonymous/member `403` | Membership in a read-users group not tested |
| User admin mutations | `/api/manage/admin/users*` | Session | `FULL_ADMIN_PANEL_ACCESS` | Admin-only | Invite flow used by the operator | Member mutation negative test not run |
| Ingestion API | `/api/onyx-api/ingestion` | API key/PAT | `MANAGE_CONNECTORS` + vector DB | Document and cc-pair checks | Anonymous/member `403` | Valid API key ingestion not tested |
| MCP admin | `/api/mcp/*` | Session | `MANAGE_ACTIONS` (scoped) | Tool/connection checks | Inspected dependencies only | No MCP attack or approval test |
| MCP OAuth metadata | `GET /api/mcp/oauth/client-metadata` | Public | None by design | Returns client name and redirect URIs | Anonymous `200`, client name `Cognirva` | Ensure no secret or internal host in the payload |
| Health | `GET /api/health` | Public | None by design | Liveness only | Anonymous `200` | Do not expose dependency details |
| Web pages | `/`, `/auth/*`, app routes | Session cookie | Server-side API calls | Next.js server components | Login and app shell live | UI redirect is not a security boundary; test direct API calls |
| Object store | Internal S3 | Network | No public port | API file ACL before signed/streamed access | Object-store restore and live download | A compromised container/host can read the bucket |
| PostgreSQL / Redis / OpenSearch | Internal | Network | No public port | API/worker queries | Hardened compose; backup drills | A compromised container/host can read the data |

## Coverage added on 2026-11-27

`scripts/run_security_negative_tests.py` added 27 live checks:

- 8 anonymous route checks (protected routes `403`, public routes `200`).
- 6 member admin/public checks.
- 13 chat checks: restricted retrieval plus two direct prompt injections.

It did not add indirect prompt injection, MCP tool policy, group ACL, cache-key,
API key/PAT revocation, or browser XSS coverage.

## Code references

The route gates and enforcement points inspected for this map:

- `backend/onyx/auth/users.py`: `current_user`, chat-accessible user, websocket
  user.
- `backend/onyx/auth/permissions.py`: `require_permission`, permission
  implications, admin short-circuit.
- `backend/onyx/server/query_and_chat/chat_backend.py`:
  - send: around line 1153, `WRITE_CHAT`
  - read: around line 619, `READ_CHAT`
  - share: around line 923, ownership then `_check_public_share_sources`
  - file: around line 1557, `_readable_chat_file_record`
  - preview: around line 1637, `_readable_chat_file_record`
- `backend/onyx/server/features/search/api.py`: around lines 92, 201, 253,
  `READ_SEARCH`.
- `backend/onyx/server/manage/administrative.py`: `MANAGE_CONNECTORS`,
  `MANAGE_LLMS`, `FULL_ADMIN_PANEL_ACCESS`.
- `backend/onyx/server/features/usage/api.py`: around line 360,
  `FULL_ADMIN_PANEL_ACCESS`.
- `backend/onyx/server/features/mcp/api.py`: around lines 95, 112, 139,
  `MANAGE_ACTIONS`.
- `backend/onyx/server/onyx_api/ingestion.py`: `MANAGE_CONNECTORS` with
  cc-pair access checks.
- `backend/onyx/access/access.py`: `get_accessible_document_ids`,
  `user_can_access_chat_file`.
- `backend/onyx/db/access.py`: `user_can_read_chat_session`.
- `backend/onyx/db/chat.py`: `get_owned_chat_session`,
  `get_chat_session_by_id`.

## Public by design

These endpoints are intentionally reachable without a user session:

- `GET /api/health` — liveness.
- `GET /api/mcp/oauth/client-metadata` — OAuth client metadata.
- Login and registration endpoints.
- Static assets and the login page.

Any other unauthenticated route is a finding unless it is explicitly added to
this list with a reason.

## Unmapped or weakly covered

- Group and external-group ACLs.
- API key and PAT revocation, expiry, and cross-user use.
- Connector credential and OAuth callback routes.
- MCP tool calls on the separate MCP service.
- Webhook and background task authorization.
- Cache keys for search, chat, citations, previews, and downloads.
- Browser-level XSS on markdown, citations, and filenames.
- Every settings, agent, project, skill, and document-set route.

These are test gaps, not claims that the routes are unsafe.

## Next tests

1. Add a member/admin negative test for each row with a dash.
2. Add a revoked API key and a revoked PAT test.
3. Add group ACL tests with two groups and a revocation.
4. Add a cache-key audit and a cross-user canary.
5. Add MCP tool-policy and approval-replay tests.
6. Add a browser XSS test for markdown and citations.
