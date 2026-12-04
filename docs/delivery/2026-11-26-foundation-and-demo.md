# Delivery Report: Foundation Audit and Frosted Demo

Date: 2026-11-26
Status: Foundation audit complete with a license blocker. Frosted demo built and verified.
Scope owner: engineering session, no independent security or legal review.

## Delivered

### 1. Upstream audit (FND-01, FND-02 partial)

- Pinned `onyx-dot-app/onyx-foss` at `72bf856acf597b14db0561c3ff0a68f0e798c074`.
- Verified MIT root license, stack versions, compose images, lockfile counts.
- Found 52 Enterprise-licensed frontend files and 8 core imports. Distribution is blocked until removed, replaced, or licensed.
- Added `UPSTREAM.md`, `LICENSE-AUDIT.md`, `DEPENDENCY-INVENTORY.md`, `ee-inventory.txt`, `THIRD_PARTY_NOTICES.md`, `SECURITY.md`, `COMMERCIAL_LICENSE.md`, ADR-0001, and a reproducible audit script.
- FND-03 and FND-04 are blocked: no Docker/OCI runtime is available, and the Enterprise boundary must be remediated first.

### 2. Frosted Intelligence demo

Runnable Next.js 16 app in `apps/demo` with synthetic data only.

Routes:

- `/` marketing, `/demo` request form, `/privacy`, `/terms`
- `/workspace` sessions, streaming simulation, cancel, retry, citations, activity, source preview
- `/search` authorized keyword/semantic-style search with filters and demo states
- `/knowledge` documents, collections, connectors, upload validation, detail, ACL, versions
- `/studio` assistants, instructions, sources, tools, approval policy, playground
- `/shield` members, invite, revoke, roles matrix, groups, audit, retention, identity
- `/insights` usage, chart, accessible table fallback, evaluation definitions
- `/activity` sessions and jobs
- `/settings` profile, theme, language, accessibility, notifications

Roles: Owner, Admin, Knowledge Manager, Member, Auditor. Navigation and document visibility follow the role. Direct URLs to forbidden screens render an access denied state with a next action.

## Evidence

### Commands

| Command | Result |
|---|---|
| `npm run typecheck` | PASS, no output |
| `npm run lint` | PASS, no output |
| `npm run test` | PASS, 5 files, 31 tests |
| `npm run test:e2e` | PASS, 9 Playwright tests, 23.4s |
| `npm run build` | PASS, compiled, 15 routes |
| `node tests/axe-check.mjs` | PASS, 14 routes/states, 0 WCAG A/AA violations |
| `node tests/visual-check.mjs` | PASS, `issues: []` |
| `docker run --rm hello-world` | PASS, Docker server 29.5.2 |
| `docker compose config --quiet` | PASS on the pinned upstream compose file |

### E2E flows recorded

1. Landing copy, demo form validation, local-only success state.
2. Workspace stream, grounded answer, activity events, citation preview, cancel, retry.
3. Command palette keyboard navigation, role-aware search, restricted documents hidden for Member, visible for Owner.
4. Knowledge upload rejects `.exe`, accepts PDF, shows indexing, reaches ready.
5. Axe scan on `/`, `/workspace`, `/search`, `/knowledge`, `/shield`, `/settings`, and the open palette.
6. Theme and language persistence across reload.
7. Mobile workspace: no horizontal overflow, drawer, new session, stream, inspector sheet.
8. Mobile landing: menu, anchors, demo navigation.
9. Mobile role switch hides restricted navigation.

### Contrast checks

Text pairs, computed with the WCAG formula:

| Pair | Ratio | Result |
|---|---|---|
| Light foreground `#30323c` on canvas `#f4f4f6` | 11.61 | PASS |
| Light muted `#5c6070` on canvas | 5.69 | PASS |
| Light subtle `#666a78` on canvas | 4.90 | PASS |
| Light accent `#4f54b5` on canvas | 5.85 | PASS |
| White on light accent | 6.43 | PASS |
| Light success on white | 5.74 | PASS |
| Light warning on white | 6.08 | PASS |
| Light danger on white | 6.50 | PASS |
| Dark foreground `#ecedf2` on canvas `#0f1013` | 16.27 | PASS |
| Dark muted `#a7aabc` on canvas | 8.26 | PASS |
| Dark subtle `#85899c` on surface `#1b1d23` | 4.86 | PASS |
| Dark accent `#9a9eff` on canvas | 7.89 | PASS |
| Dark success on surface | 7.86 | PASS |
| Dark warning on surface | 8.96 | PASS |
| Dark danger on surface | 8.68 | PASS |
| Control border light on white | 3.22 | PASS, non-text 3:1 |
| Control border dark on surface | 3.53 | PASS, non-text 3:1 |

### Screenshots

Stored in `docs/evidence/`:

- `landing-desktop.png`
- `workspace-empty.png`
- `workspace-answer.png`
- `command-palette.png`
- `knowledge-detail.png`
- `insights.png`
- `workspace-dark.png`
- `workspace-mobile.png`
- `workspace-mobile-nav.png`

## Antislop Delivery Gate

### Hard Gate

- PASS R-02: translation test rejects em dashes and double hyphens in all three locales.
- PASS R-03: mobile E2E checks `scrollWidth - clientWidth <= 1`, drawer, composer, and inspector sheet.
- PASS R-17/R-18/R-36: marketing has no statistics, testimonials, logos, certifications, or customer names. Demo metrics are labeled synthetic.
- PASS R-23: the wordmark is text, the favicon is a provisional text mark, and no avatars or photos are invented.
- PASS R-24: every navigation destination exists. Anchors are present on the landing page.
- PASS R-25: contrast table above plus axe color-contrast results across 14 states.
- PASS R-26: every control is a native button or link with a real action. E2E clicks the main flows.
- PASS R-27: search, knowledge, shield, and insights expose demo states; all data views have empty, loading, error, and permission-denied states.
- PASS R-28: FAQ questions are specific to deployment, identity, restricted documents, deletion, and model routing.
- PASS R-32: command palette works with arrows and Enter, dialogs close with Escape, focus styles are visible.
- PASS R-33: no patch scripts. All UI is source code.
- PASS R-34: light and dark themes are exercised in E2E; theme persists.
- PASS R-35: build, unit tests, 9 E2E flows, axe scan, and screenshots are recorded.
- PASS R-37: the blueprint supplies the direction. Dials: ENERGY 1, RHYTHM 2, MOTION 1.
- PASS R-38: synthetic data is labeled in the shell, empty state, inspector, insights, and document metadata.
- PASS R-39: axe reports no violations; controls are native, labeled, and keyboard reachable.
- PASS R-40: no images, video, iframes, or third-party scripts. Fonts are self-hosted through `next/font`. No performance number is claimed.

### Purpose Gate

- Glass: blur is limited to the sidebar and composer. The inspector uses a tint without blur. This resolves the blueprint's glass list against the dose cap while keeping the approved reading hierarchy.
- Accent: soft indigo is limited to focus, active navigation, primary action, citations, and selection.
- No decorative gradient, glow, background grid, fake terminal, or generated illustration.
- Icons: Lucide is used because the upstream web app already depends on it. Glyphs are semantic: search, library, shield, activity, chart. No sparkle, magic, or robot glyphs.
- Type: Inter and Geist Mono are named in the blueprint. Traditional Chinese uses the system CJK fallback because the bundled next/font subset does not cover Chinese glyphs.
- Motion: 150 to 220 ms color and border transitions, plus short enter transitions. No loops except loading indicators and one running spinner, both purposeful. Reduced motion is supported.

### Liveliness

- Dials are explicit.
- One focal point per screen: the answer in the workspace, the result list in search, the document body in knowledge, the primary metric in insights.
- Sections vary: two-column hero, asymmetric problem list, large capability panel plus supporting rows, table-based deployment, four-phase engagement grid, and a two-column security band.
- Identity: graphite and silver, monospace metadata, restrained frost, citation chips, and activity timeline.

### Craftsmanship

- C-1: design decisions and reasons are recorded in the design doc and this report.
- C-2: no dead controls in the tested flows.
- C-3: sections answer product questions; no testimonial, logo bar, or pricing template.
- C-4: themes, breakpoints, states, keyboard, reduced motion, and reduced transparency are covered.
- C-5: no certification, uptime, benchmark, customer, or performance claim.

## Not measured or not done

- Lighthouse or field Core Web Vitals. No performance number is claimed.
- Manual screen reader testing. Axe and keyboard automation passed; manual review remains.
- Real device IME testing. The Enter/IME guard is unit tested.
- Server-side authorization, database, model calls, malware scanning, parser isolation, OIDC, SCIM, and audit persistence. The demo simulates UX only.
- Docker build and staging. Docker, Compose, and Buildx are now installed and the upstream compose config validates. A compliant build is still blocked by the Enterprise boundary.
- Enterprise boundary remediation. Required before any distribution or image build.
- Legal review and trademark clearance.

## Next actions

1. Remove or replace the 52 Enterprise files and 8 imports; prove a clean build in CI.
2. Add Docker-based build and staging with a synthetic corpus; generate a real SBOM.
3. Build the production authorization layer and negative tests before real data.
4. Replace the demo answer fixture with the reviewed retrieval and model pipeline.
5. Add manual screen reader and IME testing.
6. Obtain legal and trademark review.
