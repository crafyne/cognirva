# Upstream Verification (FND-01)

Status: **verified at one commit, with a license blocker**.
Audit date: 2026-11-26.
Auditor: engineering session, no independent review yet.

## Pinned source

| Field | Value |
|---|---|
| Repository | https://github.com/onyx-dot-app/onyx-foss |
| Default branch | `main` |
| Pinned commit | `72bf856acf597b14db0561c3ff0a68f0e798c074` |
| Commit date | 2026-11-26T11:05:44Z |
| Commit subject | `README` |
| Commit author | `onyx-bot <bot@onyx.app>` |
| Root license | MIT, copyright DanswerAI, Inc. |
| GitHub license metadata | `mit`, SPDX `MIT` |
| Clone depth | 1 (shallow, branch `main`) |
| Clone size on disk | 261 MB |
| Repository size reported by API | 277,126 KB |
| Repository archived | No |

Verify locally:

```bash
git -C upstream/onyx-foss log -1 --format='%H %ad %s' --date=iso-strict
git -C upstream/onyx-foss status --short
```

## Verified stack at the pinned commit

| Layer | Value | Source |
|---|---|---|
| Python | 3.13 | `.python-version`, `pyproject.toml` (`requires-python`) |
| Frontend | Next.js 16.4.5, React 19.2.8 | `web/package.json` |
| Package manager | Bun 1.3.13 | root `package.json` (`packageManager`) |
| Backend | FastAPI, SQLAlchemy, Alembic, Celery | `backend/`, lockfiles |
| Metadata database | PostgreSQL 15.2 Alpine | `deployment/docker_compose/docker-compose.yml` |
| Search | OpenSearch 3.6.0 | same compose file |
| Cache and broker | Redis 7.4 Alpine | same compose file |
| Object store | SeaweedFS 4.47, pinned digest; MinIO variant also pinned | same compose file |
| Ingress | Nginx 1.30.7 Alpine | same compose file |
| Default application images | `onyxdotapp/onyx-backend`, `onyxdotapp/onyx-web-server`, `onyxdotapp/onyx-model-server`, default tag `latest` | same compose file |
| Code interpreter | `onyxdotapp/code-interpreter:0.4.10` | same compose file |
| Python dependencies | 464 packages in `uv.lock` | lockfile |
| JavaScript dependencies | 331 package entries in `bun.lock` | lockfile, workspace entries excluded |

The compose file supports local `build` contexts, but the default `image` values pull upstream images. Do not assume a pulled `latest` image is built from the pinned FOSS tree. A compliant build must pin digests and inspect provenance.

## Tree inventory (pinned upstream, pre-remediation)

| Metric | Count |
|---|---|
| Files tracked in the clone | 13,788 |
| Python files under `backend/` | 4,856 |
| TypeScript and TSX files under `web/src/` | 1,874 |
| Paths containing an `ee` segment | 371 |
| Files in `web/src/ee` | 15, includes `LICENSE` |
| Files in `web/src/app/ee` | 37 |
| Files in `backend/ee` | 1, an empty `__init__.py` |
| Enterprise-related backend test files | 181 |
| Non-EE frontend files importing `@/ee/*` | 8 |
| Non-test backend files importing `ee.*` | 8 |

## Feature boundary observed at the pinned upstream tree

- `backend/ee` is stripped to an empty package, but backend scripts and Alembic helpers still import `ee.onyx.*` modules that do not exist in this tree.
- The frontend still ships Enterprise-licensed files and imports them from core routes and providers. See `LICENSE-AUDIT.md`.
- The upstream README claim of a 100% MIT repository is contradicted by `web/src/ee/LICENSE` and the files it covers.
- The remediation branch removes these paths and imports. See `docs/delivery/2026-11-27-ee-remediation.md`.

## Build and run status

| Task | Status | Reason |
|---|---|---|
| FND-01 Verify repository and SHA | Complete | Repository, commit, and metadata verified |
| FND-02 Inventory licenses and dependencies | Partial | First-party source boundary remediated and artifact scans passed. Per-package SBOM and legal review pending |
| FND-03 Build exact FOSS images | Verified in remediation branch | Web and backend images built from EE-free source. Local image IDs are recorded in the remediation report. Upstream tree itself still contains EE files |
| FND-04 Staging with synthetic corpus | Partial | Compose smoke passed on 2026-11-27 with documented gaps. Gating, billing, and port-exposure findings were fixed and reverified. Public test domain `https://demo-cognirva.crafyne.com` is live through Cloudflare Tunnel; `cognirva.crafyne.com` is a temporary alias. Citation rendering and a 14-case Gemma 4 answer baseline passed; 18 ACL negative checks passed. Cloudflare Access, group ACLs, human review, and production sizing are not verified. See `docs/delivery/2026-11-27-staging-run.md`, `docs/evidence/rag/answer-baseline.md`, and `docs/evidence/rag/acl-negative.md` |

Docker was installed on 2026-11-27 with Colima. See `docs/deployment/local-docker.md`.

Remediation branch: `cognirva/ee-remediation`. Commits: `1102b8ecf342280e0481853d6ddc2d855e440dd7` (EE boundary removal), `1fbf07f` (EE test cleanup and Office MIME fix), `db1d197` (model server MIT license), `02df5f6` (Craft gating and CE billing fixes), `3293e1e` (Cognirva branding), `3d3e67e` (Frosted workspace shell), `e6f9882` (shared-chat ACL gate and read filter), `68ad528` (Cognirva brand rollout), `9e7335b` (mobile chat stream recovery), `b2b5a8c` (mobile chat blank fill), `233c9a5` (output-limit notice and continue), `6ceb1ca` (OpenCode provider registration), `5a63325` (OpenCode model discovery), `d708999` (OpenCode validation and capabilities), `4b9454d` (OpenCode picker and setup modal), `4ad1698` (official OpenCode mark), `aad7f5b` (review gap fixes), `11051e9` (inference endpoints and session header), `7c34590` (composer and popover shadows), `0f283c2` (message timestamp timezone), `2ab6cd2` (timezone cookie for consistent server and client rendering), `988760e` (workspace timezone settings and admin display), `3ba29a8` (timezone review fixes), `896ddc4` (Cloudflare Workers AI embedding provider), `8360c63` (Cloudflare review fixes), `227b161` (Cloudflare native endpoint), `be7de92` (OIDC HTTPS test), `c262626` (snippet timeout test), `21c131a` (mobile model selector), `fa0d30d` (multi-model pill wrap). Patches: `patches/0001-remove-enterprise-boundary.patch`, `patches/0002-shared-chat-acl.patch`, `patches/0003-cognirva-brand-rollout.patch`, `patches/0004-mobile-chat-recovery.patch`, `patches/0005-mobile-chat-blank-fill.patch`, `patches/0006-output-limit-continuation.patch`, `patches/0007-opencode-provider-presets.patch`, `patches/0008-composer-shadow.patch`, `patches/0009-message-time-timezone.patch`, `patches/0010-workspace-timezone.patch`, `patches/0011-timezone-review-fixes.patch`, `patches/0012-cloudflare-embedding.patch`, `patches/0013-oidc-https.patch`, `patches/0014-snippet-timeout.patch`, `patches/0015-mobile-model-selector.patch`, `patches/0016-multi-model-wrap.patch`.

Local images:

| Image | ID | Size |
|---|---|---|
| `cognirva-web:ee-remediation` | `sha256:40ff8c4dde7049cba78f4227c932637ba82777f62effc376fad40fd785c49b43` | 124 MB |
| `cognirva-backend:ee-remediation` | `sha256:c027277ced2a121f471b5a08833dd0578b423855a60d982769f55ec05176daf3` | 682 MB |
| `cognirva-model-server:ee-remediation` | `sha256:c8b1953e10704c5628c66ac6ebaec9bb5e0914dd1f6149ba34f66583228c2821` | 467 MB |

These are local image IDs, not registry digests or signed releases. The images were not pushed or signed. SBOMs and Trivy reports exist under `artifacts/`. The model server image includes the MIT `LICENSE`; the earlier build did not.

Runtime smoke: the web image returned HTTP 200 on port 3000; the backend image imported `onyx.main` and reported Alembic 1.18.4. The full compose stack was run on 2026-11-27 with a five-document synthetic corpus. Login, upload, indexing, search, access control, chat tool execution, and citation rendering were exercised. The public test host `https://demo-cognirva.crafyne.com` serves the stack through a Cloudflare Tunnel; `cognirva.crafyne.com` is a temporary alias. The host now uses Cognirva branding and the first Frosted workspace shell surfaces. Cloudflare Workers AI Gemma 4 is connected through a Worker proxy and the `cognirva-gemma` AI Gateway; a 14-case answer baseline passed 100% for answer, citation, groundedness, and abstention with 0 ACL leaks. Live ACL negative checks: 18 checks, 0 failures. Security negative tests: 27 checks, 0 failures (anonymous/member route gates, restricted chat retrieval, direct prompt injection). Public sharing is refused for non-public citations, and shared views filter sources by viewer ACL. Registration is invite-only; a non-invited signup returned `403`, and the auth limiter returned `429` on a 25-request burst. The Gateway enforces `180` requests/minute and `$5/day`/`$50/month` spend limits; the rate limit was raised from `60` after a Deep Research burst produced 395 `429`s in eight minutes. All user-facing message catalogs, primary logo surfaces, footer, favicon, and email assets now say Cognirva; internal `onyx` package/env/API identifiers and upstream license notices remain. Expanded PDF/table/OCR and human review, Cloudflare Access, per-user budgets, and production sizing are not verified. See `docs/delivery/2026-11-27-staging-run.md`, `docs/delivery/2026-11-27-branding-auth.md`, `docs/deployment/cloudflare-gemma4.md`, and `docs/evidence/rag/answer-baseline.md`.

Test evidence: 17,538 unit tests passed and 25 were skipped after the staging fixes. The full web Jest suite passed 4,942 tests after the branding increment, 4,946 after the mobile recovery increment, 4,947 with the output-limit continuation test, 4,952 with the OpenCode presets and mark, 4,954 with the timezone cookie, and 4,956 with the workspace timezone controls. For the shared-chat change, 16 targeted tests and 534 relevant serial tests passed; a full `tests/unit -n 4` rerun was blocked by `pytest-xdist` collection mismatches in unrelated files, not by test failures. Demo access verification: non-invited signup `403`, invited signup `201`, a 25-request auth burst produced `20 x 400` and `5 x 429`, a temporary Gateway `1/60s` limit produced `429`, and a temporary spend limit produced Gateway error `2045`. A later Deep Research window produced 395 Gateway `429`s in eight minutes and 14 assistant `llm_rate_limit` errors; the Gateway was raised from `60` to `180`/minute with the spend caps unchanged, and no `2003` lines appeared in the API log after the change. Cognirva branding verification: Jest 4,942 passed in 467 suites at that increment; the suite was 4,956 in 470 suites at that increment, `tsc --noEmit` exit 0, 20 backend MCP/email tests passed with 1 skipped, and 47 agent rendering tests passed. OpenCode presets: 11 backend tests pass and 2,475 backend LLM/chat tests passed. Both cards use the official mark, both modals show the fixed `inference` bases, and chat requests send `x-opencode-session`. A live Go request without the header returns `MissingSessionID`; with it, the same route returns an auth error. A LiteLLM invoke in the deployed `api_server` with a fake key now returns `Authentication failed`, not `MissingSessionID`. An invalid key returns `400` without echoing the key, and an unknown plan returns `422`. Live chat with a real key still needs verification. Composer and popover shadows: the deployed dark and light shadows were read from computed styles, the model picker opened and closed, and web Jest stayed green. Message times: the viewer's timezone is applied to the clock and tooltip; a UTC 15:35 message rendered as 11:35 PM in Asia/Taipei. Workspace timezone: default `Asia/Jakarta`, admin selector and UTC display, user fallback to the workspace zone. Review fixes: one cached settings read per request, admin re-pick guards, inherited provider messages, kept the settings test lint-clean, and updated staging docs. Cloudflare Workers AI: a first-class provider with one selectable model, `@cf/google/embeddinggemma-2` (768 dimensions). Query and passage inputs get the documented task instructions. Web Jest passed 4,962 tests in 472 suites and 75 targeted backend tests passed. Review fixes map 403 permission failures to the provider auth error, reject a wrong probe dimension for registry models, and preserve HTTPS custom base URLs. A live token attempt showed the OpenAI-compatible endpoint rejects the model body, so the provider calls the native `/ai/run/{model}` endpoint. A live dimension probe waits for the token to be entered. OIDC: the PKCE test client now uses an HTTPS base URL; all 14 tests in the file pass. The snippet matcher test allows 4 seconds on shared runners. CI gate: all sixteen patches apply to a clean `72bf856` checkout, the patched tree hash matches `fa0d30d` (`0d6e083b967af4f5435718ed5a014bdb8df6e2ca`), EE and brand checks pass, the unpatched tree fails the EE check, and `actionlint` exits 0. Hosted CI has not run because this workspace has no GitHub remote. PostgreSQL backup/restore drill: 643,187-byte dump restored into a temporary DB with 3 users, 3 connectors, 5 documents, 68 chats, and 214 messages; temp DB dropped and the API stayed `200`. OpenSearch snapshot/restore drill: 664,290-byte repository archive (SHA-256 `5721fd1f…`), in-container repo deleted and re-imported, vector index restored with 5 docs and 5 search hits, then deleted; chat still answered 18 days with 2 citations. Object-store drill: 26,094-byte cold SeaweedFS volume archive (SHA-256 `de88f982…`) restored into a separate container; all 10 objects (7,571 bytes) matched by key, size, and ETag, a sample MD5 matched, and a live `/api/chat/file` download returned 1,679 bytes with a matching SHA-256. Mobile recovery: four new tests cover `visibilitychange`, `pageshow`, `online`, and an aborted streaming session; a live iPhone 13 viewport showed the answer without a reload. Mobile blank fill: the latest-turn minimum height is desktop-only; the Worker output cap is 4,096, and a long completion returned 8,146 characters / 1,669 tokens with `stop_reason: stop`. Output-limit continuation: `finish_reason=length` becomes a `length` stop packet, the latest answer shows a notice and a Continue button, and the saved truncated chat shows the same notice after reload. Clean-host restores and coordinated full-stack recovery remain untested. See `docs/delivery/2026-11-27-demo-access-budget.md`, `docs/delivery/2026-11-27-cognirva-brand-rollout.md`, `docs/delivery/2026-11-27-opensearch-snapshot.md`, `docs/delivery/2026-11-27-object-store-restore.md`, `docs/delivery/2026-11-27-mobile-chat-recovery.md`, `docs/delivery/2026-11-27-chat-blank-space.md`, `docs/delivery/2026-11-27-opencode-provider-presets.md`, `docs/delivery/2026-11-27-composer-shadow.md`, `docs/delivery/2026-11-27-message-time-timezone.md`, and `docs/delivery/2026-11-28-workspace-timezone.md`. See `docs/delivery/2026-11-27-staging-fixes.md`, `docs/delivery/2026-11-27-branding-auth.md`, and `docs/delivery/2026-11-27-shared-chat-acl.md`.

Security evidence: SBOMs were generated for all three images. Trivy found 1 critical vulnerability with no fixed version and 217 high findings. Release remains blocked. See `docs/delivery/2026-11-27-security-artifacts.md`.

## Unknowns

- Per-dependency license texts and model weight licenses.
- Container image provenance for upstream tags and digests, beyond the two pinned digests in compose.
- Whether any bundled font, image, or sample document has separate terms.
- Trademark clearance for the Cognirva name and logo.
- Runtime behavior of the full EE-free stack under production load, TLS, SSO, and a real approved model. A local synthetic-corpus smoke run passed with documented gaps.
- Whether the stock Celery worker set and 2 GiB OpenSearch heap fit the target host; the 10 GiB staging VM needed a reduced worker set and a 1 GiB heap.

## Next actions

1. Run the integration and external-dependency suites with Postgres, Redis, OpenSearch, and the model server.
2. SBOMs and Trivy scans exist for the three images, but are unsigned. The CI workflow generates both on `main`/manual runs. See `docs/delivery/2026-11-27-security-artifacts.md` and `docs/delivery/2026-11-27-ci-gate.md`.
3. Pin every base image and application image by digest; push to a private registry and record immutable digests.
4. EE-boundary enforcement is in `.github/workflows/cognirva-ci.yml` via `scripts/check-ee-boundary.sh`; it was validated on a clean patched checkout. Run it on a GitHub remote and add a branch protection rule.
5. Compose smoke run: done on 2026-11-27 for login, upload, indexing, search, access control, and citation rendering. Public test host is live through Cloudflare Tunnel. Retrieval: 17 graded cases, recall@1 94.12%, recall@3/10 100%, 0 ACL leaks. Cloudflare Workers AI Gemma 4 answer baseline: 14 cases, 100% answer/citation/grounded/abstention, 0 ACL leaks. Live ACL negative checks: 18 checks, 0 failures. Security negative tests: 27 checks, 0 failures (anonymous/member route gates, restricted chat retrieval, direct prompt injection). Shared chats refuse non-public citations and filter sources per viewer. Remaining: PDF/table/OCR and human review, indirect prompt injection and MCP policy tests, Cloudflare Access, SSO, automated/scheduled backups, clean-host and full-stack restores, and production sizing. See `docs/delivery/2026-11-27-staging-run.md`, `docs/evidence/rag/answer-baseline.md`, `docs/evidence/rag/acl-negative.md`, and `docs/deployment/cloudflare-gemma4.md`.
6. Sandbox-cleanup gating and CE billing/license calls: fixed on 2026-11-27. See `docs/delivery/2026-11-27-staging-fixes.md`.
7. Network hardening: done. `deploy/staging/docker-compose.hardened.yml` closes the infrastructure ports and keeps nginx on loopback. See `docs/delivery/2026-11-27-staging-fixes.md`.
8. Add Cloudflare Access with One-time PIN before sharing `https://demo-cognirva.crafyne.com` outside the trusted test group. Invite-only is enabled, but there is no outer identity gate.
9. Add a per-user AI budget after Onyx forwards a stable user identifier; the current Gateway budget and rate limit are global.
10. Keep this document current whenever the pinned SHA changes.
