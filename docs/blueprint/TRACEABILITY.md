# Blueprint Traceability Matrix

Source: `docs/blueprint/Cognirva_Master_Blueprint_v1.1.md`
SHA-256: `a8938f6eb6e0f8708dbf186c2942876a5215357a5ef18c7bb0d8b9a85320411b`
Reviewed: 2026-11-27

Status scale:

- **Done** — implemented and verified with evidence in this repository.
- **Partial** — some evidence exists, but the blueprint acceptance criteria are not met.
- **Not started** — no implementation or evidence.
- **Blocked** — cannot proceed without a decision, license, credential, or external review.

## Section matrix

| Blueprint | Status | Evidence | Remaining gap |
|---|---|---|---|
| §1 Product and business strategy | Partial | `README.md`, `AGENTS.md` | No client, pricing, contract, or pilot |
| §2 Brand and ecosystem | Partial | Name, tagline, domain `demo-cognirva.crafyne.com`, temporary root alias. Cognirva replaces visible Onyx strings across all nine message catalogs, primary logo surfaces, footer, favicon, and email assets. Internal package/env/API identifiers and upstream license notices remain | No final logo, trademark review, Cognirva docs/support host, social assets, or marketing site |
| §3 FOSS foundation and licensing | Partial | `docs/upstream/UPSTREAM.md`, `LICENSE-AUDIT.md`, `patches/` | Legal review, model-weight licenses, trademark, signed release |
| §4 Product requirements | Partial | Chat, upload, indexing, search, ACL, streaming | Advanced agents, SSO, audit, retention, API scopes, Flow |
| §5 Control Plane / Data Plane | Partial | Single-tenant Data Plane runs | No Control Plane, deployment agent, or cross-client isolation |
| §6 Technology stack | Done | Onyx stack, PostgreSQL, OpenSearch, Redis, SeaweedFS, model server | Keep versions pinned on every release |
| §7 Frosted Intelligence UI | Partial | `apps/demo` full design; upstream has Cognirva branding, frosted auth, graphite shell, glass sidebar/composer, solid inspector, and softened composer/popover shadows | Knowledge, Search, Studio, Shield, Insights, and connector pages still use the stock Onyx layout |
| §8 Sitemap and page specs | Partial | Demo routes cover the proposed screens | Upstream app still has the stock Onyx sitemap |
| §9 Design tokens and frontend | Partial | Demo tokens; upstream shell, sidebar, composer, and inspector surfaces use Frosted tokens; screenshots | Remaining pages, soft indigo accent, light-theme Frosted palette, and visual regression |
| §10 Backend and database | Partial | Upstream schema and Alembic | No Cognirva Control Plane schema, job state, or custom modules |
| §11 Developer API | Partial | Upstream API | No stable Cognirva contract, scoped keys, SDK, or webhook policy |
| §12 RAG and document intelligence | Partial | Retrieval: recall@1 94.12%, recall@3/10 100%, 0 ACL leaks. Answer: 14 Gemma 4 cases, 100% answer/citation/grounded/abstention, 0 ACL leaks | Small synthetic set, forced search, no PDF/table/OCR, no human review, no latency/cost evaluation |
| §13 Connectors | Partial | Native Onyx connectors build | No custom ERP/API connectors, connector contract tests, sync/delete evidence |
| §14 Model management | Partial | Cloudflare Workers AI Gemma 4 connected through a Worker proxy and `cognirva-gemma` AI Gateway; internal search, citations, streaming, `180/min` gateway limit, and `$5/day`/`$50/month` spend limits verified. The 60→180 change followed 395 `429`s in eight minutes. Worker caps output at 4,096 tokens. OpenCode Go and OpenCode Zen presets use the `inference` OpenAI Chat Completions endpoints with admin-supplied keys and a stable `x-opencode-session` per chat; a live chat with a real key is still unverified. Workspace timezone (`Asia/Jakarta`) drives admin timestamps, with a UTC toggle; user timestamps keep the browser zone and fall back to the workspace zone | No provider policy, fallback, per-user budget, or full evaluation; Cloudflare data-processing review; OpenCode Zen GPT/Claude surfaces out of scope |
| §15 Agents, MCP, automation | Partial | Upstream agent/MCP code present; Craft disabled | No approved tool policy, approval binding, or MCP security tests |
| §16 Enterprise security and governance | Partial | Basic auth, first-user admin, invite-only registration (non-invited `403`), 20/min auth limiter (`5 x 429` in a 25-request burst), search/file/chat/export ACL negative tests: 18 checks, 0 failures. Shared chats refuse non-public citations and filter sources per viewer, including after an ACL revocation. Draft threat model and high-risk route authorization map. 27-check security negative run: anonymous/member route gates, restricted chat retrieval, and direct prompt injection passed | SSO, full RBAC, audit persistence, retention, revocation SLA, group ACLs, cache-key audit, indirect prompt-injection and MCP tests, cross-client tests, Cloudflare Access |
| §17 Deployment and infrastructure | Partial | Compose staging, hardened ports, Cloudflare Tunnel over HTTP/2 at `demo-cognirva.crafyne.com`, TLS, PostgreSQL, OpenSearch with a 512 MiB heap, a reduced worker profile, and object-store restore drills | No marketing host, no production template, monitoring, scheduled backups, HA, or pinned release digests |
| §18 Repository and upstream | Partial | Pinned SHA, patch stack, ADR-0001, CI workflow that checks out the pinned SHA and applies all patches | Hosted CI not run; no upstream sync policy |
| §19 DevSecOps | Partial | Syft SBOM, Trivy scans, unit/web tests. CI workflow covers EE boundary, brand strings, backend/web tests, SBOM, and Trivy; validated locally with actionlint and a clean patch checkout | Hosted CI not run; no image signing, registry digest, CodeQL, or secret scanning |
| §20 Operations | Partial | PostgreSQL logical backup and isolated restore; OpenSearch filesystem snapshot exported, re-imported, and restored with a `drill-` prefix (5-doc vector index, search 5 hits); SeaweedFS cold volume backup restored into a separate container (10 objects, 7,571 bytes, all ETags matched); manifests record SHA-256 and counts | No clean-host or full-stack restore, persistent/scheduled backups, offsite/encrypted backups, alerts, metrics, runbooks, or support access |
| §21 Quality assurance | Partial | Backend unit 17,538 historical; shared-chat 16 targeted + 534 relevant serial; web Jest 4,952 in 468 suites; OpenCode preset backend 11 tests plus 2,475 backend LLM/chat tests; `tsc --noEmit` exit 0; retrieval baseline; 14-case Gemma 4 answer baseline; 18-check ACL negative run; 27-check security negative run; mobile stream recovery tests and live iPhone viewport; mobile blank-fill fix, 4,096-token output cap, output-limit notice/continue, softer composer/popover shadows, and message timestamps in the viewer timezone, workspace timezone and admin UTC display; staging smoke; CI workflow validated locally; PostgreSQL, OpenSearch, and object-store restore drills | Hosted CI not run; full parallel suite blocked by pytest-xdist collection flake; OpenCode provider save/chat blocked on a valid key; integration, external-dependency, load, independent threat-model review, human review, accessibility, visual regression |
| §22–25 Commercial | Not started | — | Pricing, unit economics, contracts, DPA, SLA, onboarding, marketing site |
| §26 Roadmap and backlog | Partial | FND-01..04 mostly done | UX-02..05, RAG-01/02, SEC-01..03, OPS-01/02, QA-01, BUS-01, REL-01 |
| §27 ADRs | Partial | `docs/architecture/ADR/ADR-0001` | ADRs for UI, model, auth, storage, deployment, Cloudflare |
| §29 Production readiness | Partial | This matrix | Most checklist items remain unchecked |
| §30 Risk register | Partial | Risk register in `docs/security/threat-model.md` with severities, owners, next actions, and review dates | No standalone tracked register or expiry automation |
| §31 Resource directory | Not started | — | No consolidated vendor/license/contact inventory |
| §32 Agent instructions | Partial | `AGENTS.md` | Blueprint now tracked; Definition of Done not enforced per change |

## First-deliverable backlog

| ID | Status | Evidence | Next action |
|---|---|---|---|
| FND-01 Verify FOSS repo and SHA | Done | `docs/upstream/UPSTREAM.md`, ADR-0001 | Keep SHA pinned |
| FND-02 Inventory licenses and dependencies | Partial | `DEPENDENCY-INVENTORY.md`, SBOMs | Full license review and legal sign-off |
| FND-03 Build exact FOSS images | Partial | Three images, artifact scans, tests | Sign images, pin digests, resolve CVE |
| FND-04 Staging with synthetic corpus | Partial | `docs/delivery/2026-11-27-staging-run.md` | Real model grounding, RAG evaluation |
| UX-01 Inspect UI and route tree | Partial | Demo design spec | Document upstream route/component inventory |
| UX-02 Frosted tokens and shell | Partial | Cognirva branding, frosted auth, graphite workspace shell, glass sidebar/composer, solid inspector in upstream | Convert the remaining product pages and audit the soft indigo accent |
| UX-03 Composer/session/inspector | Partial | Demo only | Port to upstream and test against real backend |
| UX-04 Knowledge/Search/Studio/Shield UI | Partial | Demo only | Port incrementally; backend enforcement first |
| UX-05 Localization and accessibility | Partial | Demo id/en/zh-TW, axe, keyboard | Verify upstream app locales, IME, screen reader |
| RAG-01 Golden dataset and baseline | Partial | Retrieval baseline plus 14-case Gemma 4 answer baseline: 100% answer/citation/grounded/abstention, 0 ACL leaks | Expand to PDF/table/OCR/long docs, human review, latency and cost, negative ACL on preview/download/export/cache |
| RAG-02 Parser and retrieval improvements | Not started | — | Measure before changing |
| SEC-01 Threat model and auth map | Partial | `SECURITY.md`, `docs/security/threat-model.md`, `docs/security/authorization-map.md`, `scripts/run_security_negative_tests.py` (27 checks, 0 failures) | Independent review; group ACLs, cache-key audit, indirect prompt-injection/MCP tests, and negative tests for the unmapped surfaces |
| SEC-02 Required ACL and revocation | Partial | 18 live negative checks: private file 404, admin routes 403, unshared chat 403, revoked share 403, export 403/404, restricted share 400, shared view filtered. A manual ACL revocation test returned empty context docs, citations, and packets | Add group ACLs, cache-key audit, and preview/download/export tests for every asset class |
| SEC-03 Model/connector/tool policy | Not started | Craft disabled | Define scopes, approvals, audit |
| OPS-01 Production template and secrets | Partial | Hardened staging compose | Dedicated deployment template |
| OPS-02 Monitoring and backup/restore | Partial | PostgreSQL backup + temporary-DB restore drill; OpenSearch snapshot `drill-20261127t055418z` exported (664,290 bytes, SHA-256 `5721fd1f…`), repo deleted/re-imported, vector index restored with 5 docs and 5 search hits; SeaweedFS cold backup (26,094 bytes, SHA-256 `de88f982…`) restored into a separate container, 10 objects / 7,571 bytes, all ETags matched, live file download 1,679 bytes with matching SHA-256; chat still 18 days + 2 citations | Clean-host and full-stack restore, automated/scheduled backups, persistent storage, encryption/offsite/retention, restore alarm, metrics, alerts |
| QA-01 Release gate | Partial | Unit/web/staging evidence, 27-check security negative run, plus a CI workflow for boundary, brand, tests, SBOM, and Trivy; local patch/actionlint validation | Hosted CI run, integration, load, full security review, RAG, UAT |
| BUS-01 Demo, offer, legal review | Partial | Synthetic demo | Offer, contract, DPA, trademark |
| REL-01 First client pilot | Not started | — | After QA-01 and BUS-01 |

## Current release blockers

1. `CVE-2026-6653` in `libxml2` has no fixed version.
2. Images and SBOMs are unsigned; no registry digest.
3. No independent security, legal, or trademark review.
4. The 14-case Gemma 4 answer baseline is perfect on the synthetic set, but it is small, forced-search, and not human-reviewed.
5. Frosted UI is applied to the shell and auth; remaining product pages are stock Onyx.
6. Cloudflare Access is not configured. Self-registration is closed by invite-only, but there is no outer identity gate.
7. Cloudflare Workers AI has a 180/min Gateway limit and $5/day/$50/month spend limits, but no provider policy, fallback, per-user budget, or data-processing review.
8. Indirect prompt injection and MCP tool-policy tests are missing. The 27-check direct/route security suite passed, but it does not cover a poisoned retrieved document.

## Next queued work

1. Domain plan: app is at `demo-cognirva.crafyne.com`; `cognirva.crafyne.com`
   remains a temporary alias until the marketing site exists. The exact
   blueprint host `demo.cognirva.crafyne.com` needs a certificate that covers
   the second-level wildcard.
2. Finish the Frosted port: convert the remaining product pages and audit the
   soft indigo accent. The auth, workspace shell, sidebar, composer, and
   inspector surfaces are in place.
3. Expand the answer-level set to PDF, table, OCR, and long-document cases,
   then add human review. The 14-case Gemma 4 baseline is done.
4. Add route-level authorization negative tests and a threat model. Start with
   group ACLs, cache-key audit, and the remaining asset classes. The shared-chat
   citation gate and read filter are done.
5. Run the CI workflow on a GitHub remote, then add image signing and a
   registry digest. The workflow and local gate scripts are in place.
6. Add Cloudflare Access with One-time PIN for the tester allowlist, and a
   per-user AI budget once Onyx forwards a stable user identifier.
7. Run clean-host restores and a coordinated full-stack recovery, then add
   automated scheduling, persistent storage, encryption, offsite copy,
   retention, and alarms.

Do not mark a section **Done** until its acceptance evidence exists in this
repository and the relevant test was run.
