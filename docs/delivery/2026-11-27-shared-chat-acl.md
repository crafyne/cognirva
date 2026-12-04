# Shared Chat ACL Gate and Read Filter

Date: 2026-11-27
Status: **Implemented and verified on staging. 18 ACL checks passed, 0 failures.**
Scope: backend only
Upstream compatibility: additive patch `patches/0002-shared-chat-acl.patch`
Image: `cognirva-backend:ee-remediation` at
`sha256:bc4a972aa9453fffa031f30568e8e28170a04d9233b06779de7c3f592807f395`
Data: synthetic corpus only

## Problem

A member could read a shared chat that cited
`restricted-compensation.md`. File bytes stayed at `404`, but the shared
payload returned the restricted document's title, ID, and blurb in
`context_docs`. The chat also replayed source documents in `packets`.

## Change

1. `PATCH /api/chat/chat-session/{id}` with `sharing_status: public` now
   loads the session's cited documents. If any cited document is not public,
   the request fails with `400 BAD_REQUEST`. Ownership is checked before the
   source check, so a non-owner cannot probe a chat through the error.
2. `GET /api/chat/get-chat-session/{id}?is_shared=true` filters
   `context_docs`, `citations`, `CitationInfo` packets, and source lists in
   replayed packets to the viewer's readable documents.
3. `get_accessible_document_ids` in `onyx/access/access.py` returns the
   readable subset using the same ACL and cc-pair rules as retrieval. The
   existing chat-file check now uses the same helper.

The share gate checks cited documents, not every uncited retrieval result.
An admin search can surface a restricted document without the answer using it;
the read filter removes that document from a member's shared view.

## Files changed

Upstream:

- `backend/onyx/access/access.py`
- `backend/onyx/server/query_and_chat/chat_backend.py`
- `backend/tests/unit/onyx/access/test_accessible_document_ids.py`
- `backend/tests/unit/onyx/server/query_and_chat/test_shared_chat_sources.py`

Cognirva repository:

- `patches/0002-shared-chat-acl.patch`
- `scripts/run_acl_negative_tests.py`
- `docs/evidence/rag/acl-negative.md`
- `docs/evidence/rag/acl-negative.json`
- `docs/evidence/rag/README.md`
- `docs/blueprint/TRACEABILITY.md`
- `docs/upstream/UPSTREAM.md`
- `docs/delivery/2026-11-27-staging-run.md`

No database migration, schema change, Enterprise code, or new dependency.

## Verification

Unit tests:

```text
16 passed
```

That count covers `test_accessible_document_ids.py`,
`test_shared_chat_sources.py`, and the existing
`test_user_file_access.py`.

Ruff format and check: passed on all changed Python files.
`ty check`: passed on the changed backend files.

Live ACL run:

```text
18 checks
0 failures
0 warnings
```

The new checks:

| Check | Result |
|---|---|
| Public share of a chat citing `restricted-compensation.md` | `400` |
| Member reads the restricted shared chat | `403` |
| Public share of a chat citing only public documents | `200` |
| Member reads the shared public chat | `200` |
| Shared public chat contains no restricted source | Pass |
| Revoked shared chat is no longer readable | `403` |

The public shared view contained only `company-handbook.md`,
`panduan-id.md`, `product-guide.md`, and `security-policy.md`. The admin
retrieval also returned `restricted-compensation.md` as an uncited top document;
it was absent from the member's view.

Read-filter revocation test:

1. Admin shared a public chat citing `company-handbook.md` and
   `panduan-id.md`.
2. The `Synthetic Corpus` connector was temporarily set to `PRIVATE` in the
   staging database.
3. Member file access for a corpus file changed from `200` to `404`.
4. The member's shared view still returned `200` but had
   `context_docs: []`, `citations: None`, and no source document in `packets`.
5. The connector was restored to `PUBLIC` and the state was verified.

Relevant serial suite:

```text
tests/unit/onyx/access
tests/unit/onyx/server/query_and_chat
tests/unit/onyx/db
534 passed
```

The full `tests/unit -n 4` rerun was **not counted as a pass**. It failed during
collection with `pytest-xdist` import-file-mismatch errors across unrelated test
files. That is a harness/collection flake, not an assertion failure: the same
files pass in the serial relevant suite, and targeted tests passed. The earlier
17,538-test run predates this change. See the limits below.

The runs use `cognirva-backend:test` with the source mounted read-only.

## Security and license impact

- Authorization is enforced server-side on both the write (share) and read
  paths.
- The shared view no longer trusts saved chat payloads for document access.
- No Enterprise source, license gate, or upstream API was added.
- No new external provider receives data.

## Rollback

1. Revert the Cognirva commit that adds the shared-chat ACL change.
2. Rebuild `cognirva-backend:ee-remediation` from the previous upstream commit.
3. Recreate the backend services.
4. Revert `patches/0002-shared-chat-acl.patch` and the traceability entries if
   the patch is removed from the baseline.

No data migration is required.

## Limitations

- The answer text is not scanned. An owner can share prose that repeats a fact
  from an uncited source.
- The gate uses cited sources. Uncited retrieval results are removed on read,
  not used to block the share.
- The UI shows its existing generic "failed to generate share link" toast for
  the `400`. The error detail is not localized or displayed.
- Group ACLs, external groups, cross-tenant isolation, cache-key audit, and
  every preview/download/export asset class are still untested.
- The manual ACL revocation test used a temporary database change on synthetic
  staging data, not a supported admin workflow.
- The full parallel suite is currently blocked by `pytest-xdist` collection
  mismatches in unrelated files. The relevant serial suite and targeted tests
  pass. This is recorded as blocked, not as a successful full-suite run.
- No browser-level test of the share modal or shared page.

## Next

1. Add group ACL and cross-tenant shared-chat tests.
2. Surface a localized "cannot share non-public sources" message in the share
   modal.
3. Add a threat model for shared chats, citations, and replayed packets.
4. Add the ACL script to CI against a dedicated staging stack.
