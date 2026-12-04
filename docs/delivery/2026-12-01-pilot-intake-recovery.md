# Pilot intake and clean-host recovery preparation

Last verified: 2026-12-03
Status: prepared locally; not deployed and no production migration.

## Scope and acceptance

The Signal site now distinguishes a new pilot request from an invited user's direct app login. A successful intake response requires a durable storage acknowledgement. A retry with unchanged fields must return the same reference and leave one row. Validation failures, rate limits and storage errors must not show success. Recovery preparation verifies backup artifacts and defines success as a coordinated restore on a fresh Linux VM with authenticated citation, ACL and fresh-ingestion checks.

## Changes

- `apps/demo/worker.ts`, `cloudflare.config.ts`, `src/app/api/pilot-requests/route.ts`, and `src/lib/pilot-request*.ts` wire the intake endpoint, validation and rate limiting. The Worker keeps D1 private. The plain Next.js runtime explicitly reports that storage is unavailable.
- `apps/demo/migrations/0001_pilot_requests.sql` creates the intake table and submission-time index.
- `apps/demo/src/components/marketing/`, `src/app/marketing.css`, and `tests/e2e/desktop.spec.ts` update the website and its browser flow. The invited link targets the existing protected `cognirva.crafyne.com` app. The form keeps errors and entered fields visible on retry.
- `deploy/staging/check-recovery-set.py` verifies the dump, archives and manifests without extracting or writing to Docker. `docs/deployment/` contains linked rollout and recovery instructions.

## Verification

| Check | Result |
|---|---|
| `npm run typecheck` | Passed. |
| `npm run test` | 43 passed in 14 files. The intake test executes the migration and persistence query against SQLite and covers retries, conflict, consent, and rejection paths. |
| ESLint on changed TypeScript and TSX files | Passed with zero warnings. |
| `npm run build:vinext` | Passed. The Worker bundle contains the intake handler, D1 binding and rate-limit binding. |
| `npm run build` | Passed. All application and marketing routes generated. |
| `PLAYWRIGHT_PORT=3100 npm run test:e2e` | 13 passed. The pilot flow intercepts the API and verifies the acknowledged reference; public routes pass axe and reflow at 1440, 1024, 768, and 390 px. |
| `check-recovery-set.py` | Passed artifact checks. PostgreSQL 643,187 bytes, OpenSearch 670,942 bytes with 114 entries, SeaweedFS 26,094 bytes with 89 entries. The capture timestamps span 861 seconds. |
| `check-recovery-set.py --docker-context colima` | Not rerun. A clean-host restore would need an isolated Docker daemon and must not use production credentials. |
| `git diff --check` | Passed. |

The UI Delivery Gate now passes for the pilot page: labeled controls, real submit behavior, pending state, focusable confirmation, error announcements, and a separate invited sign-in link. The recovery drill remains preparation only; no clean-host restore, recovery time, or data-loss measurement was performed.

## Compatibility, security and rollback

The pinned Onyx commit, patch stack, production app and its access rules are unaffected. The change adds no third-party package or Enterprise source. The new contact fields stay inside the private intake database and are not logged or forwarded. Before production rollout, finalize the contact privacy notice and retention, provision the authorized D1 binding, apply the migration and verify the release with a synthetic canary. Roll back the website Worker while preserving any already received records. The restore procedure creates resources only on the isolated target, which is disposable after a drill.

See [pilot intake](../deployment/pilot-intake.md) and [clean-host recovery](../deployment/clean-host-recovery.md).
