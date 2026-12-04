# EE Boundary Remediation

Date: 2026-11-27
Status: **Source boundary removed and images built; SBOM and legal review pending**.
Owner: engineering session, no independent legal or security review.

## Baseline

| Field | Value |
|---|---|
| Upstream | `onyx-dot-app/onyx-foss` |
| Base commit | `72bf856acf597b14db0561c3ff0a68f0e798c074` |
| Branch | `cognirva/ee-remediation` |
| Remediation commit | `1102b8ecf342280e0481853d6ddc2d855e440dd7` |
| Patch | `patches/0001-remove-enterprise-boundary.patch` |
| Patch size | 1.5 MB |

## Source changes

- Removed `web/src/ee` and `web/src/app/ee`, 52 files.
- Removed `backend/ee`, the Enterprise test directories, and 8 EE-dependent backend scripts or Alembic helpers.
- Replaced core imports of `@/ee` and `@/app/ee` with MIT implementations:
  - search API client in `web/src/lib/search/svc.ts`
  - Community chat-only query controller
  - search-unavailable fallback
  - hooks-not-available admin page
  - standard answer categories disabled for this edition
  - usage report type moved into the local view types
  - agent stats links to `/ee/agents/stats` removed
- Removed the EE route rewrite from `web/src/proxy.ts`.
- Removed `/ee/admin` handling from `AdminChrome`.
- Hid EE-only admin routes from the sidebar.
- Removed EE source copies and EE script copies from `backend/Dockerfile`.
- Removed `requirements/ee.txt` from the backend image install.
- Added the MIT `LICENSE` to the web and backend image contexts and Dockerfiles. The model server was added during staging; its Dockerfile now also copies `LICENSE`.
- Updated the image labels to describe the MIT-only fork.

## Images

Built with Buildx using the `docker-container` driver because the Colima daemon BuildKit failed on long builds.

| Image | Local ID | Size |
|---|---|---|
| `cognirva-web:ee-remediation` | `sha256:07daa5871e09b4fd017c95fbb4c1abb38c53f8f4b1974d043e7d389b780b9e70` | 124 MB |
| `cognirva-backend:ee-remediation` | `sha256:49cd298c770ec2ceb1c6ec6ce90e0850b87f18609a237987e958df2ae0746c5f` | 682 MB |
| `cognirva-model-server:ee-remediation` | `sha256:c8b1953e10704c5628c66ac6ebaec9bb5e0914dd1f6149ba34f66583228c2821` | 467 MB |

The web image exposes no `/ee`, `/admin/performance`, `/admin/standard-answer`, `/admin/spending-limits`, `/admin/theme`, `/admin/export-logs`, `/admin/service-status`, or `/agents/stats` route. The backend image installs 342 packages, without `posthog`.

## Runtime smoke

| Check | Result |
|---|---|
| `docker run -d -p 13000:3000 cognirva-web:ee-remediation`, then `curl http://localhost:13000/` | HTTP 200; Next.js reported ready |
| `python -c "import onyx; import onyx.main"` in the backend image | Import OK |
| `alembic --version` in the backend image | 1.18.4 |
| `/app/LICENSE` in all three images | Present. The model server needed a Dockerfile fix; earlier builds omitted it. |

This proves the images start and import. The separate compose staging run now covers migrations, API behavior, retrieval, and authorization with a synthetic corpus. See `docs/delivery/2026-11-27-staging-run.md`. Factual model quality is not covered.

## Artifact scans

### Web image

```bash
docker run --rm --entrypoint sh cognirva-web:ee-remediation -c \
  'find /app -maxdepth 7 -type d -name ee; \
   grep -RIl "Onyx Enterprise License" /app; \
   grep -RIl "@/ee/" /app/.next'
```

Result: no output. `/app/LICENSE` is present.

### Backend image

```bash
docker run --rm --entrypoint sh cognirva-backend:ee-remediation -c \
  'python -c "import importlib.util; print(importlib.util.find_spec(\"ee\"))"; \
   find /app -maxdepth 2 -type d -name ee; \
   grep -RIl "Onyx Enterprise License" /app; \
   python -c "import posthog"'
```

Result:

```text
None
ModuleNotFoundError: No module named 'posthog'
```

No `ee` directory and no Enterprise License text were found. `/app/LICENSE` is present.

## Residuals

- The unit suite was cleaned and is green. 136 EE-dependent test files and 2 EE-only test functions were removed. See `docs/delivery/2026-11-27-test-suite-cleanup.md`. Integration and external-dependency suites were not run.
- `backend/requirements/ee.txt` remains as a generated manifest with third-party packages only. It is not copied or installed by the backend Dockerfile.
- Hidden EE-only route metadata remains in `web/src/lib/admin-routes.ts` with an empty sidebar label and `visibleWhen: false`. The pages do not exist in the build.
- Backend lint configuration and a few comments still mention `backend/ee` paths. They are not imports.
- SBOMs are generated but unsigned. Trivy found 1 critical vulnerability with no fixed version and 217 high findings across three images. See `docs/delivery/2026-11-27-security-artifacts.md`.
- A local compose staging run passed login, upload, indexing, search, access control, and citation rendering. The first-run Craft cleanup gating and CE billing/license 404s were fixed and reverified. Factual answer quality with a real model, TLS/SSO, backup/restore, and production sizing are not verified. See `docs/delivery/2026-11-27-staging-run.md` and `docs/delivery/2026-11-27-staging-fixes.md`.
- The model server Dockerfile did not copy the MIT `LICENSE`; it was fixed and the image rebuilt. The new image ID is recorded in `docs/upstream/UPSTREAM.md`.
- No image signature, registry digest, or independent security review exists yet.

## Not done

- Integration and external-dependency suites with Postgres, Redis, OpenSearch, and the model server.
- Mitigation or accepted risk for `CVE-2026-6653`.
- Image signing with Cosign.
- Production-like staging with TLS, SSO, backup/restore, and a real approved model.
- Legal and trademark review.
- Registry push and immutable digest release.

## Next actions

1. Re-run production-like staging with TLS, SSO, backup/restore, and a real approved model. The sandbox-cleanup gating, CE billing/license calls, and infrastructure port exposure are fixed; see `docs/delivery/2026-11-27-staging-fixes.md`.
2. Triage the one critical vulnerability with the Debian security tracker. Require a fix or a written risk acceptance with compensating controls and an expiry.
3. Push to a private registry and record immutable digests.
4. Sign the images and SBOMs.
5. Obtain legal review of the MIT notice, third-party dependencies, and trademark position.
