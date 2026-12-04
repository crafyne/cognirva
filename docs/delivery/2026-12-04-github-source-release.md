# GitHub Source Release

Date: 2026-12-04
Repository: `https://github.com/crafyne/cognirva` (private)
Remote branch: `main`

## Scope

Publish the current Cognirva working root as a source-only, deployable snapshot. The snapshot contains the Signal site, docs, pilot D1 intake, Frosted workspace, deployment guides, patches, SBOMs, and security scan artifacts.

The repository is private because Cognirva original code and branding are proprietary under [`COMMERCIAL_LICENSE.md`](../../COMMERCIAL_LICENSE.md). Making it public requires a separate distribution decision and the open license, CVE, and legal gates in [`docs/upstream/LICENSE-AUDIT.md`](../upstream/LICENSE-AUDIT.md).

## Why this is a source-only snapshot

The local Git history contains the full patch stack and the Enterprise-boundary remediation history. The repository was created fresh and populated with the current source tree so deployers get one reviewable baseline instead of the local commit history. The local history was not pushed.

`patches/0001-remove-enterprise-boundary.patch` remains in the tree because it is part of the remediation record. Its diff contains removed Enterprise source. That is one reason this repository is private and must not be made public or redistributed without the license review in [`docs/upstream/LICENSE-AUDIT.md`](../upstream/LICENSE-AUDIT.md). Authorized deployers should treat the patch stack as internal release material.

## What was published

- 300 text/source/docs files under `apps/`, `docs/`, `deploy/`, `patches/`, `scripts/`, `fixtures/`, `LICENSES/`, `.github/`, and the root policy files.
- 7 SBOM and Trivy JSON artifacts under `artifacts/`.
- The root `README.md`, deployment index, self-host docs, and Cloudflare runbook.
- Worker setup guides for access requests, login-link injection, and the public demo.
- Personal contact addresses in the access worker and production-gate record were replaced with role/example addresses. Deployers must set a verified destination and sender in `deploy/cloudflare/cognirva-access/wrangler.jsonc` and `worker.mjs`.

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
| Remote file listing | Root, `apps/demo`, self-host docs, pilot API, D1 migration, deployment docs, patches, and artifacts present |
| Remote README | 11,532 bytes, rendered content matches the local revision |
| Remote Worker config | Environment-based account, domain, D1, and rate-limit values present |
| Remote D1 migration | `0001_pilot_requests.sql` present |
| Remote clone and full build | Not run. The available GitHub credential can read metadata but cannot clone or write via Git; the snapshot was written through the GitHub API |

## Rollout

1. Add the deployers as repository collaborators or members of the owning account.
2. Clone with an account that has Contents read access.
3. Follow the root README to create D1, apply the migration, set the domain/account variables, build, and deploy.
4. Keep the repository private until the distribution decision and license review are complete.

## Rollback

The repository can be deleted or archived by an owner with administration permission. Revert the source snapshot by restoring the previous commit. The local working root is unchanged and remains the source of record.

## Limits

- The available credential cannot create a Git push, so the remote history is an API-built snapshot rather than a mirror of local history.
- Binary screenshots and mockups are not in the remote snapshot.
- No GitHub Actions deployment was run.
- No production D1 database was created and no live Worker was redeployed from this repository.
