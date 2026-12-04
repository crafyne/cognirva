# SEC-01 Threat Model and Authorization Map

Date: 2026-11-27
Status: **Draft threat model and high-risk route map added. No code changed.
No independent review.**
Scope: staging/demo architecture, single tenant, synthetic corpus
Upstream: Onyx FOSS `72bf856…` + `patches/0001`–`0003`
Data: synthetic only

## Acceptance criteria

- A system model with trust boundaries and data flow.
- Actors, assets, and assumptions.
- Threats mapped to current controls and evidence.
- Residual risks with severity, owner, next action, and review date.
- A high-risk route map with authn/authz, enforcement point, live evidence,
  and gaps.
- No certification, uptime, benchmark, or client-reference claim.

All criteria are met for a **draft**. The map is not exhaustive and the risks
are not closed.

## Files changed

- `docs/security/threat-model.md`
- `docs/security/authorization-map.md`
- `SECURITY.md`
- `README.md`
- `docs/blueprint/TRACEABILITY.md`
- This delivery note

No upstream file, patch, image, database, or deployment was changed.

## Upstream compatibility

Documentation only. No patch, import, migration, or dependency change. The
baseline SHA and the patch stack are unchanged.

## Security and license impact

- No secret, credential, client data, or production data is included.
- No license text or notice was changed.
- The model records existing controls; it does not add one.
- The route map cites upstream files at the pinned SHA. Line numbers can drift
  after an upstream update and must be refreshed.
- The risk register includes `R1` prompt injection/MCP, `R2` unsigned images and
  the open critical CVE, and `R3` independent review as release blockers.

## Commands run

| Check | Result |
|---|---|
| Route and permission inspection with `grep`/`sed` | Done; references recorded in the map |
| Automated tests | **Not run**; no code changed |
| Markdown lint | **Not run**; no markdown linter in the repository |
| Independent security review | **Not run** |

Evidence reused from earlier runs:

- 18 ACL checks, 0 failures: `docs/evidence/rag/acl-negative.md`
- Invite-only and auth limiter: `docs/delivery/2026-11-27-demo-access-budget.md`
- Shared-chat gate and read filter: `docs/delivery/2026-11-27-shared-chat-acl.md`
- Gemma 4 Gateway and logs-off configuration:
  `docs/deployment/cloudflare-gemma4.md`
- PostgreSQL, OpenSearch, and SeaweedFS restore drills:
  `docs/delivery/2026-11-27-backup-restore.md`,
  `docs/delivery/2026-11-27-opensearch-snapshot.md`,
  `docs/delivery/2026-11-27-object-store-restore.md`

## What the map claims

- The listed routes have the recorded authn/authz gates in the current tree.
- The listed live checks produced the recorded results.
- The listed gaps are test gaps or known residual risks, not assertions that a
  route is safe.

## What it does not claim

- That every route is covered.
- That group ACLs, cache keys, API key revocation, MCP tools, or browser XSS
  are safe.
- That the deployment is production-ready, certified, or independently
  reviewed.

## Rollback

Delete `docs/security/threat-model.md`, `docs/security/authorization-map.md`,
and this note. Revert the `SECURITY.md`, `README.md`, and
`docs/blueprint/TRACEABILITY.md` additions. No runtime rollback is required.

## Next

1. Add negative tests for every route marked with a dash in the map.
2. Add group ACL and cache-key tests.
3. Build the prompt-injection and MCP policy suites.
4. Add a browser XSS test.
5. Schedule an independent review and keep the risk register dates current.
