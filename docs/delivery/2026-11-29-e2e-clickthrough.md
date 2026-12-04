# E2E Click-Through

Date: 2026-11-29
Scope: manual staging click-through of the main user and admin flows
Status: **Partial. The Playwright suite has not run.**

## Chat and citations

- Query: "What does the security policy say about data retention?"
- Answer: the four retention periods from the policy.
- Cited: `security-policy.md` and `company-handbook.md`.
- Console: no errors.

## File upload and processing

- Fixture: `docs/evidence/staging/e2e-upload-2026-11-29.txt`.
- Upload: chat composer, TXT, processing finished.
- Query: "What is the code word in the uploaded file?"
- Answer: `CENDANA-UPLOAD-2026-11-29-7731`.
- This exercises the `user_file_processing` queue, Cloudflare embeddings, and
  the answer path.
- Screenshot: `docs/evidence/staging/e2e-upload-answer.jpeg`.

## Admin surfaces

- `/admin/index-settings`: Cloudflare card visible, model PRESENT, 1,493
  chunks.
- The Cloud-based tab lists Cloudflare Workers AI; the Connect modal opens and
  closes with Escape.
- `/search` is not a route (404); search is chat-driven.
- `/api/enterprise-settings` returns 404, which is expected in this CE tree.
- Console: no errors on the admin pages.

## Not run

- Playwright suite. It needs test users and data that staging does not have.
- Mobile viewport.
- Clean-host restore.

## Evidence

- `docs/evidence/staging/e2e-upload-answer.jpeg`
- `docs/evidence/staging/cloudflare-embedding.jpeg`
- `docs/evidence/staging/cloudflare-embedding-light.jpeg`
