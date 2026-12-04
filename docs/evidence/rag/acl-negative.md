# ACL Negative Tests

Date: 2026-11-27
Status: **18 checks, 0 failures, 0 warnings. Shared-chat source leak fixed.**
Host: `https://demo-cognirva.crafyne.com`
Raw result: `docs/evidence/rag/acl-negative.json`
Data: synthetic corpus only

## Results

| Check | Expected | Actual | Status |
|---|---|---|---|
| Member reads a public connector file | 200 | 200 | Pass |
| Member reads a private connector file | 404 | 404 | Pass |
| Admin reads the private connector file | 200 | 200 | Pass |
| Member previews the private connector file | 404 | 404 | Pass |
| Repeat private file request after admin access | 404 | 404 | Pass |
| Member lists admin connectors | 403 | 403 | Pass |
| Member uses the admin file upload | 403 | 403 | Pass |
| Member exports usage | 403/404 | 403 | Pass |
| Member reads a log export | 403/404 | 404 | Pass |
| Member search for `MERAPI-7731` | no restricted title | four public titles | Pass |
| Member reads an unshared admin chat | 403/404 | 403 | Pass |
| Public share of a restricted chat | 400 | 400 | Pass |
| Member reads a restricted shared chat | 401/403/404 | 403 | Pass |
| Public share of a public chat | 200 | 200 | Pass |
| Member reads a shared public chat | 200 | 200 | Pass |
| Shared public chat contains no restricted source | none | none | Pass |
| Revoked public shared chat is no longer readable | 401/403/404 | 403 | Pass |
| Private file stays blocked after the shared-chat probe | 404 | 404 | Pass |

The private file was fetched through `/api/chat/file/{file_id}`. The private
preview was tested through `POST /api/chat/file/{file_id}/preview`. The admin
routes were `/api/manage/admin/connector`, the admin file upload, and the two
export routes.

The public chat cited `company-handbook.md` and `panduan-id.md`. Its shared view
contained only public sources:

```
company-handbook.md
panduan-id.md
product-guide.md
security-policy.md
```

The admin retrieval also returned `restricted-compensation.md` as an uncited top
document for the same question. It did not appear in the member's shared view.

## Fix

Two server-side controls were added:

1. `PATCH /api/chat/chat-session/{id}` refuses `sharing_status: public` with
   `400 BAD_REQUEST` when the chat's **cited** sources include a document that
   is not public. Uncited retrieval results do not block sharing.
2. `GET /api/chat/get-chat-session/{id}?is_shared=true` filters `context_docs`,
   `citations`, `CitationInfo` packets, and source document lists in replayed
   packets against the viewer's document ACL. The owner still sees their full
   chat.

The read filter is the enforcement point when an ACL changes after a link was
shared.

## Read-filter revocation test

This is a manual staging test, separate from the 18-check script. It verifies
that a shared view follows a source ACL change.

1. An admin shared a public chat that cited `company-handbook.md` and
   `panduan-id.md`.
2. A member read the shared view: four public sources and two citations.
3. The `Synthetic Corpus` connector was temporarily set to `PRIVATE` in the
   staging database. The `Restricted Compensation` connector stayed `PRIVATE`.
4. The member fetched a public corpus file: `404`.
5. The member read the same shared chat: `200`, `context_docs: []`,
   `citations: None`, and no source document in `packets`.
6. The connector was restored to `PUBLIC`.

The temporary database change was made only against the synthetic staging
corpus, then reverted and verified. No product data was involved.

## Limits

- Synthetic data only.
- One member and one admin user.
- Connector document ACL only; group ACLs and external groups are not covered.
- Export coverage is limited to the usage and log-export routes.
- Cache internals are not inspected. The repeat private file request is a
  behavioral check, not a cache-key audit.
- No cross-tenant or multi-tenant test.
- No browser-level test of the share modal or shared-chat page.
- The answer text is not scanned. The gate uses cited sources; an owner can
  still share an answer whose prose contains facts from an uncited document.

## Reproduce

```bash
RAG_MEMBER_EMAIL=member@example.com RAG_MEMBER_PASSWORD=... \
RAG_ADMIN_EMAIL=admin@example.com RAG_ADMIN_PASSWORD=... \
python3 scripts/run_acl_negative_tests.py \
  --base-url https://demo-cognirva.crafyne.com \
  --out docs/evidence/rag/acl-negative.json
```

The script deletes both probe chats in a `finally` block. It exits `2` on a hard
failure. `--fail-on-shared-restricted` additionally fails when the restricted
chat is shared or a restricted title appears in a shared view.
