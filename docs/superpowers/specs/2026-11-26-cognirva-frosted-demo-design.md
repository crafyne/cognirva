# Cognirva Frosted Demo: Design

Date: 2026-11-26
Status: approved for implementation by the product owner in this session.
Spec source: `Cognirva_Master_Blueprint_v1.1.md`, sections 7 to 9, 16, 24, and 32.

## Intent

Give Cognirva a runnable, honest reference for the Frosted Intelligence UI and the core product flows while the upstream license boundary is being remediated. The demo is a design and sales artifact, not the production core.

## Goals

- Implement the approved Frosted Intelligence visual system with dark, light, and system themes.
- Cover the primary screens: workspace chat with citations and activity, search, knowledge, studio, shield, insights, settings, activity, plus a marketing entry page and demo request.
- Prove the interaction model: streaming, cancel, retry, citation preview, command palette, permission-aware navigation, role-based document visibility, file upload validation, empty/loading/error states.
- Hold up on phone, tablet, and desktop, with keyboard access, visible focus, 44px touch targets, reduced motion, and reduced transparency.
- Ship with automated tests and a recorded build.

## Non-goals

- No model calls, backend, database, authentication, or real client data.
- No claim that this is the production Onyx fork.
- No copy of Enterprise-licensed upstream code.
- No fabricated customers, statistics, certifications, or testimonials.
- No native mobile, workflow builder, or control plane in this iteration.

## Constraints

- Pinned upstream commit: `72bf856acf597b14db0561c3ff0a68f0e798c074`.
- The demo must run without credentials and without Docker.
- Node 24 is available through nvm. Docker is not available.
- The demo uses synthetic data and labels it as such.

## Approaches considered

1. Patch the Onyx web app directly. Rejected for now: the web app requires the full Onyx stack for meaningful screens, the tree contains Enterprise imports, and no Docker runtime is available.
2. Build a standalone prototype with the same stack as upstream. Chosen: Next.js 16, React 19, TypeScript, Tailwind 4, matching the upstream frontend stack so components and tokens can be ported later.
3. Static HTML mockups. Rejected: no real interaction, no testable behavior, weaker design evidence.

## Design direction

Reading this as: an enterprise knowledge workspace for operations, HR, and support teams, in a desktop-tool visual language, dial ENERGY 1 / RHYTHM 2 / MOTION 1.

- Palette: graphite and silver neutrals, one soft indigo accent used for focus, active navigation, primary action, and citation markers.
- Glass: sidebar and composer only, 16 to 24 pixel blur, with a solid fallback. The inspector is translucent by tint but not blurred, so reading surfaces stay solid.
- Type: Inter for interface and prose, Geist Mono for identifiers and timestamps, Noto Sans TC fallback for Traditional Chinese.
- Layout: resizable three-panel desktop workspace, inspector overlay on medium screens, single pane with drawers on mobile.
- Motion: 150 to 220 ms opacity and transform transitions. No loops, no parallax.
- Activity: only events produced by the demo's own simulation, labeled as simulated. No hidden reasoning.

## Information architecture

- `/`: marketing entry, honest scope, link to the demo.
- `/demo`: demo request form with validation and an explicit demo-mode notice.
- `/workspace`: sessions, chat, composer, inspector with activity and sources.
- `/search`: authorized hybrid search over synthetic documents.
- `/knowledge`: document table, upload, filters, indexing status, detail page.
- `/studio`: agent library and builder with a test playground.
- `/shield`: members, roles, groups, audit, retention, identity.
- `/insights`: usage and retrieval quality from synthetic events, with definitions.
- `/activity`: personal sessions and jobs.
- `/settings`: profile, appearance, language, accessibility, notifications.

## Permission model for the demo

Roles: Owner, Admin, Knowledge Manager, Member, Auditor. Capabilities follow the blueprint matrix. Navigation hides unavailable routes, and direct access renders an access denied state. Document visibility: organization, restricted, private. A Member sees organization documents only. An Auditor has no chat or search access by default. This is UX demonstration only. The README states that real authorization must be enforced server-side.

## Data

Synthetic fixtures in `src/lib/data`: documents, collections, agents, members, audit events, usage records, sessions. All fixtures carry a demo label in the shell. No real company names, people, or figures.

## Success criteria

- `npm run typecheck`, `npm run test`, and `npm run build` pass with recorded output.
- Playwright covers the main flows at desktop and mobile widths, and screenshots are captured.
- Keyboard-only pass through navigation, composer, palette, dialogs, and tables.
- Contrast checks for every token pair used for text.
- The antislop Delivery Gate is reported with evidence.
