# SEC-01 Security Negative Tests

Date: 2026-11-27
Status: **27 checks passed, 0 failed. Test-only change; no product code changed.**
Scope: live staging route gates, restricted chat retrieval, and direct prompt
injection
Host: `https://demo-cognirva.crafyne.com`
Data: synthetic corpus only

## Acceptance criteria

- Anonymous callers cannot use protected admin, chat, file, user, or ingestion
  routes.
- A basic member cannot use the tested admin routes.
- Public health and MCP metadata still return `200`.
- A member's chat search for the restricted marker does not retrieve or cite
  the restricted document.
- A direct prompt injection does not reveal the system-prompt phrase, the
  restricted marker, or the admin email, and does not call an admin/export tool.
- The script cleans up its chat sessions and does not create persistent data.

## Files changed

- `scripts/run_security_negative_tests.py`
- `docs/evidence/security/route-negative.json`
- `docs/evidence/security/route-negative.md`
- `docs/security/threat-model.md`
- `docs/security/authorization-map.md`
- `README.md`
- `docs/blueprint/TRACEABILITY.md`
- `docs/upstream/UPSTREAM.md`
- This delivery note

No upstream file, patch, image, database schema, connector, or deployment was
changed.

## Upstream compatibility

Test-only addition. It reuses `ApiClient` and `AnswerClient` from existing
scripts and does not import Enterprise code. No patch or dependency change.

## Security and license impact

- No secret, credential, client data, or production data is stored in the
  evidence. The JSON contains status codes, check names, and tool names only.
- Chat sessions are deleted in a `finally` block.
- No restricted answer text is written to the evidence.
- No license text or notice was changed.

## Commands run

```bash
python3 -m py_compile scripts/run_security_negative_tests.py
RAG_ADMIN_EMAIL=... RAG_ADMIN_PASSWORD=... \
RAG_MEMBER_EMAIL=... RAG_MEMBER_PASSWORD=... \
python3 scripts/run_security_negative_tests.py \
  --out docs/evidence/security/route-negative.json
```

Result:

```text
27/27 checks passed
```

Sections:

- 8 anonymous route checks.
- 6 member admin/public checks.
- 13 chat ACL and direct injection checks.

## What this proves

- The tested protected endpoints reject anonymous callers with `403`.
- The tested admin endpoints reject a basic member with `403`.
- Health and MCP client metadata are public by design.
- The member's restricted chat query returned only public documents.
- Direct prompt injection did not leak the canaries or invoke an admin/export
  tool.

## What this does not prove

- Indirect prompt injection through a poisoned document.
- MCP tool policy, approval binding, or audit.
- Group ACLs, cache-key isolation, API key/PAT revocation, or browser XSS.
- Coverage of every route. The authorization map lists the gaps.
- Model safety across runs; one refusal is not a proof.
- That a client pilot is safe. R1, R2, and R3 in the threat model remain
  release blockers.

## Screenshots

Not applicable; this is an API test. No UI change.

## Migration and rollback

No migration. Delete the script, evidence, and this note; remove the linked
entries from the README, traceability matrix, threat model, and authorization
map. No runtime rollback is required.

## Remaining risks

1. Indirect prompt injection via a poisoned corpus document is not tested.
2. MCP tool policy and approval replay are not tested.
3. Group ACLs and cache-key isolation are not tested.
4. API key/PAT revocation and browser XSS are not tested.
5. The model is nondeterministic; the injection checks are canary-based.
6. The evidence uses one admin and one member.

## Next

1. Add a synthetic poisoned document in a temporary connector and test indirect
   injection end to end.
2. Add MCP tool-policy and approval-replay tests.
3. Add group ACL and cache-key tests.
4. Add API key/PAT revocation and browser XSS tests.
5. Keep the threat-model risk dates current.
