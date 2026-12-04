# License Audit (FND-02 draft)

Status: **Enterprise source boundary removed; SBOM generated; 1 critical vulnerability open; legal review pending**.
Audit date: 2026-11-26.
Remediation date: 2026-11-27.
Pinned commit: `72bf856acf597b14db0561c3ff0a68f0e798c074`.

## Remediation result

Branch: `cognirva/ee-remediation` in the pinned clone.
Commit: `1102b8ecf342280e0481853d6ddc2d855e440dd7`.
Patch: `patches/0001-remove-enterprise-boundary.patch`.

| Item | Result |
|---|---|
| `web/src/ee` and `web/src/app/ee` | Removed, 52 files |
| Core frontend imports of `@/ee` or `@/app/ee` | 0 |
| `backend/ee` | Removed |
| Enterprise test directories | Removed |
| EE-dependent backend scripts and Alembic helpers | Removed |
| Non-test backend imports of `ee.*` | 0 |
| Dockerfile EE source copies | Removed |
| EE requirements installed in the runtime image | Removed |
| EE route rewrite in `proxy.ts` | Removed |
| Agent stats links to `/ee/agents/stats` | Removed |
| Web build | PASS, image `sha256:07daa5871e09b4fd017c95fbb4c1abb38c53f8f4b1974d043e7d389b780b9e70` |
| Backend build | PASS, image `sha256:49cd298c770ec2ceb1c6ec6ce90e0850b87f18609a237987e958df2ae0746c5f` |
| Model server build | PASS, image `sha256:c8b1953e10704c5628c66ac6ebaec9bb5e0914dd1f6149ba34f66583228c2821` |
| Web artifact scan | No `ee` directories, no `@/ee` imports, no Enterprise License text, no EE route directories |
| Backend artifact scan | `importlib.util.find_spec("ee")` returns `None`; no `ee` directory; no Enterprise License text; `posthog` absent |
| Model server artifact scan | `importlib.util.find_spec("ee")` returns `None`; no `ee` directory; `/app/LICENSE` present after the Dockerfile fix |

Replacement code written independently:

- `web/src/lib/search/svc.ts`: search API client over the public endpoints.
- `web/src/providers/QueryControllerProvider.tsx`: Community chat-only query controller.
- `web/src/sections/search/SearchUnavailable.tsx`: honest fallback instead of the EE search UI.
- `web/src/app/admin/hooks/page.tsx`: "not part of this edition" page instead of the EE hooks view.
- Slack channel pages: standard answer categories disabled for this edition.
- Usage report type moved into the local view types.

Residual references:

- The unit suite was cleaned: 136 EE-dependent test files and 2 EE-only test functions were removed; the surviving unit suite is green. See `docs/delivery/2026-11-27-test-suite-cleanup.md`. Integration and external-dependency suites were not run.
- `backend/requirements/ee.txt` remains in the source tree as a generated manifest. It contains third-party packages only (`posthog`, `monotonic`); the Dockerfile no longer copies or installs it.
- Hidden EE-only admin route metadata remains in the route table with an empty sidebar label and `visibleWhen: false`. The pages do not exist in the build. A later cleanup should remove the metadata entirely.
- Comments and lint configuration still mention `backend/ee` paths. They are not code imports.
- SBOMs are generated and unsigned. Trivy found 1 critical with no fixed version and 217 high findings across three images. See `docs/delivery/2026-11-27-security-artifacts.md`.

The builds and scans are evidence for the technical boundary. They are not a release approval, SBOM, or legal opinion.

### Summary before remediation

| Artifact | License observed | Distribution consequence |
|---|---|---|
| Root `LICENSE` | MIT, copyright DanswerAI, Inc. | Reuse with copyright and permission notice |
| `backend/` excluding `backend/ee` | Assumed MIT under root license, not individually audited | Keep notice, verify third-party packages |
| `web/src/ee/LICENSE` | Onyx Enterprise License | Not distributable without a valid Enterprise agreement |
| `web/src/ee/**` | Covered by the Enterprise License file in that directory | Must be removed or licensed |
| `web/src/app/ee/**` | Enterprise routes, no local license file, same product area | Treat as Enterprise until proven otherwise |
| `extensions/chrome/LICENSE` | MIT, copyright DanswerAI, Inc. | Compatible |
| `terraform-provider-onyx/LICENSE` | MIT, copyright DanswerAI, Inc. | Compatible |
| `.agents/skills/greptile/LICENSE` | MIT, copyright Greptile AI | Development tooling, not product runtime |
| Third-party Python and npm packages | Not yet inventoried per package | Pending SBOM and license scan |
| Model weights | Not bundled in the clone | Pending download-time review |

The upstream README states the FOSS repository is 100% MIT. That claim does not hold for the pinned tree. The Enterprise license text sits inside the shipped frontend source and covers real, imported code.

## Enterprise boundary

### Frontend files

- `web/src/ee/`: 15 files, including `LICENSE`, search UI, query controller provider, hooks admin views, and service code.
- `web/src/app/ee/`: 37 files, including admin routes for groups, SCIM, service accounts, spending limits, standard answers, log export, service status, theme, and performance.
- Core files outside those directories import Enterprise code:
  - `web/src/sections/knowledge/AgentKnowledgePane.tsx` imports `@/ee/lib/search/svc`.
  - `web/src/app/admin/hooks/page.tsx` re-exports `@/ee/views/admin/HooksPage`.
  - `web/src/app/nrf/NRFPage.tsx` imports `@/ee/sections/SearchUI`.
  - `web/src/providers/QueryControllerProvider.tsx` imports the Enterprise query controller.
  - `web/src/views/AppPage.tsx` imports `@/ee/sections/SearchUI`.
  - `web/src/providers/QueryControllerProvider.test.tsx` imports Enterprise modules in tests.
  - Two additional references are in test and mock setup, counted in the 8 total.
- `web/src/app/ee/layout.tsx` gates access at runtime with `ee_features_enabled`. A runtime gate does not change the license of the shipped source.

### Backend files

- `backend/ee/__init__.py` is empty. The production implementation is absent.
- Non-test imports of `ee.*` remain in 8 backend files:
  - `backend/alembic/run_multitenant_migrations.py`
  - `backend/alembic/check_tenant_snapshot.py`
  - `backend/scripts/search_loadtest.py`
  - `backend/scripts/chat_feedback_dump.py`
  - `backend/scripts/reencrypt_secrets.py`
  - `backend/scripts/debugging/onyx_redis.py`
  - `backend/scripts/decrypt.py`
  - `backend/scripts/seed_dev_license.py`
- These scripts and Alembic helpers are broken in the FOSS tree as shipped. They must be removed, replaced, or guarded before use.

Counts are reproducible with `scripts/audit-ee-boundary.sh`.

## Why this matters

1. A rebranded build of the current tree would distribute Enterprise source. The root MIT license does not relicense files that carry a separate Enterprise license.
2. Removing only the visible routes is not enough. Imports in core providers and pages keep the code in the module graph and possibly in the client bundle.
3. Pulling `onyxdotapp/*:latest` images does not prove the image matches the MIT tree. The main repository is open-core and may include Enterprise code.
4. The blueprint forbids bypassing license gates. Runtime feature gates do not grant redistribution rights.

## Remediation options

| Option | What it requires | Trade-off |
|---|---|---|
| A. Strip and replace (recommended) | Remove `web/src/ee/**` and `web/src/app/ee/**`, replace 5 production imports with MIT or Cognirva implementations, remove or guard broken backend scripts, prove a build, scan artifacts | Preserves MIT posture; loses Enterprise UI features; replacement work is real and must be tested |
| B. Commercial license | Agreement with Onyx covering the intended use, managed hosting, and resale | Fastest if the client needs the features and terms fit; cost and terms unknown |
| C. Older commit | Find a commit whose tree has no Enterprise files and still meets security needs | Likely loses fixes and features; must audit history, not assume |
| D. Different baseline | Evaluate another FOSS knowledge platform | High switching cost; no guarantee of a cleaner boundary |

Recommendation: **A**, with **B** as a fallback only if a client contract requires specific Enterprise features. Do not mix options silently.

### Option A work outline

1. Remove Enterprise routes and components from the build.
2. Replace the query controller provider and search UI imports with MIT implementations. Keep behavior only where it can be reproduced without Enterprise source.
3. Replace the hooks admin route with an explicit "not available in this edition" page, or omit the route.
4. Replace the knowledge pane search call with the MIT search service.
5. Remove or guard backend scripts and Alembic helpers that import absent `ee.*` modules.
6. Build frontend and backend from source with no Enterprise module resolution.
7. Inspect the built output for EE strings, routes, and source maps.
8. Generate an SBOM, run a license scanner, and archive the result with the release.
9. Obtain legal review before any commercial distribution.

## Evidence required before release

- [x] Clean build from pinned source with Enterprise paths removed.
- [x] Artifact scan proves no Enterprise source, route, or source map remains.
- [ ] Dependency license inventory with no unknown or unapproved copyleft obligations.
- [x] SBOM attached to the release evidence. Unsigned.
- [x] Copyright and permission notices preserved in all three images. The model server needed a Dockerfile fix to include `/app/LICENSE`.
- [ ] Vulnerability scan accepted: 1 critical with no fixed version remains open.
- [ ] Commercial legal review recorded.
- [ ] Trademark search recorded.

## Not legal advice

This inventory can support counsel and release engineering. It does not replace a license review, a trademark search, or a contract review.
