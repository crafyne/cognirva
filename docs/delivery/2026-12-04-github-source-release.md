# GitHub Source Release

Date: 2026-12-04
Updated: 2026-12-05
Repository: `https://github.com/crafyne/cognirva` (public)
Remote branch: `main`

## Scope

Publish the current Cognirva working root as a source-only, deployable snapshot. The snapshot contains the Signal site, docs, pilot D1 intake, Frosted workspace, deployment guides, patches 0002–0017, SBOMs, and security scan artifacts.

The repository is public for evaluation and pilot deployment. Cognirva original code and branding remain proprietary under [`COMMERCIAL_LICENSE.md`](../../COMMERCIAL_LICENSE.md); the public repository is source-available, not an open-source license grant. A deployment license still comes from Crafyne.

## Why this is a source-only snapshot

The local Git history contains the full patch stack and the Enterprise-boundary remediation history. The repository was created fresh and populated with the current source tree so deployers get one reviewable baseline instead of the local commit history. The local history was not pushed.

`patches/0001-remove-enterprise-boundary.patch` is not in the public tree. Its diff contains removed Enterprise source, so publishing it would distribute code that is not covered by MIT. The EE-free baseline is built through the approved release process before patches 0002–0017 are applied. See [`docs/upstream/LICENSE-AUDIT.md`](../upstream/LICENSE-AUDIT.md).

## What was published

- The source, docs, deploy, patches 0002–0017, scripts, fixtures, licenses, CI workflow, and root policy files.
- 7 SBOM and Trivy JSON artifacts under `artifacts/`.
- The root `README.md`, deployment index, self-host docs, and Cloudflare runbook.
- Worker setup guides for access requests, login-link injection, and the public demo.
- Personal contact addresses in the access worker and production-gate record were replaced with role/example addresses. Deployers must set a verified destination and sender in `deploy/cloudflare/cognirva-access/wrangler.jsonc` and `worker.mjs`.
- `patches/0001-remove-enterprise-boundary.patch` was removed from the public tree.

Excluded from this source-only snapshot:

- Binary screenshots and mockup imagery under `docs/evidence/` and `mockups/`.
- The local `upstream/` clone, `node_modules`, `.next`, `test-results`, `dist`, and build output.
- Local Git history.

The text evidence under `docs/evidence/` is included. The binary screenshots remain in the local delivery archive.

## Verification

| Check | Result |
|---|---|
| Local unit tests | 43 passed in 14 files |
| Local Playwright | 13 passed |
| Local `npm run build` | exit 0 |
| Local `npm run build:vinext` | exit 0 |
| Local `git diff --check` | exit 0 |
| Remote file listing | Root, `apps/demo`, self-host docs, pilot API, D1 migration, deployment docs, patches 0002–0017, and artifacts present |
| Remote README | Matches the local public revision |
| Remote Worker config | Environment-based account, domain, D1, and rate-limit values present |
| Remote D1 migration | `0001_pilot_requests.sql` present |
| Public visibility | `private: false`, `visibility: public` from the unauthenticated GitHub API |
| Public clone | Succeeded without credentials |
| Public clone checks | `npm ci`, typecheck, 43 unit tests, Next build, vinext build, and 13 Playwright tests passed |
| CI workflow | `site-ci.yml` run `47444091285` succeeded: typecheck, 43 unit tests, Next build, vinext build, and 13 Playwright tests |

## Rollout

1. Clone the public repository.
2. Follow the root README to create D1, apply the migration, set the domain/account variables, build, and deploy the Signal site.
3. For the full self-host build, use the EE-free baseline from the approved release process, then apply patches 0002–0017.
4. Review the deployment license, CVE, and legal gates before offering a hosted service.

## Rollback

The repository can be deleted or archived by an owner with administration permission. Revert the source snapshot by restoring the previous commit. The local working root is unchanged and remains the source of record.

## Limits

- The available credential cannot create a Git push, so the remote history is an API-built snapshot rather than a mirror of local history.
- Binary screenshots and mockups are not in the remote snapshot.
- Patch 0001 is intentionally absent; the full self-host build needs the approved EE-free baseline.
- No GitHub Actions deployment was run.
- No production D1 database was created and no live Worker was redeployed from this repository.
