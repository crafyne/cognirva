# Cognirva Frosted Demo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: use `executing-plans` or `subagent-driven-development`. Steps use checkbox syntax.

**Goal:** Ship a runnable, synthetic-data Frosted Intelligence demo that proves the core Cognirva flows and design system.

**Architecture:** One Next.js 16 App Router application. Server components render static pages. Client providers hold theme, locale, role, workspace sessions, documents, and toasts. No backend. All data comes from typed fixtures.

**Tech Stack:** Next.js 16.4.5, React 19.2.8, TypeScript, Tailwind CSS 4, lucide-react, Vitest, Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-26-cognirva-frosted-demo-design.md`

## Global Constraints

- No em dash character in any UI copy or documentation.
- No fabricated customers, statistics, certifications, or testimonials. Label all synthetic data.
- Glass blur only on sidebar and composer; solid reading surfaces; no-blur fallback.
- Every data view has empty, loading, error, and permission-denied states.
- Every interactive control is a native button or link with a real action, accessible name, focus style, and 44px touch target where practical.
- Support `id`, `en`, `zh-TW`.
- Motion stops under `prefers-reduced-motion`.
- Files stay focused. One responsibility per component.

## Review Focus

- A Member must never see a restricted source in search, chat, citation preview, or document detail.
- A direct URL to a forbidden screen or document must render an access denied state, not empty data.
- Cancel during streaming must stop timers and leave a stable partial answer with a retry action.
- Enter must send, Shift+Enter must add a line, and an active IME composition must not send.
- A phone viewport must not overflow horizontally, and the composer must stay above the safe area.

---

### Task 1: Scaffold and design tokens

**Files:**
- Create: `apps/demo/package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `eslint.config.mjs`, `vitest.config.ts`, `playwright.config.ts`
- Create: `src/app/layout.tsx`, `src/app/globals.css`, `src/app/providers.tsx`
- Create: `src/lib/utils.ts`, `src/components/theme/ThemeProvider.tsx`

**Interfaces:**
- Produces: `cn(...classes)`, `ThemeProvider`, CSS tokens `--canvas`, `--surface`, `--surface-raised`, `--text`, `--muted`, `--accent`, `--glass`, `--glass-border`, `--focus-ring`.

- [ ] Install dependencies with `npm install`.
- [ ] Add tokens, base layer, focus ring, reduced motion and transparency fallbacks.
- [ ] Resolve theme before hydration with a small inline script to avoid a flash.
- [ ] Verify `npm run dev` renders a themed placeholder and `npm run build` passes.

### Task 2: Primitives and shell

**Files:**
- Create: `src/components/ui/{Button,Dialog,Tabs,Table,Badge,Field,Toast,EmptyState,Skeleton,Select,Switch}.tsx`
- Create: `src/components/shell/{AppShell,Sidebar,Topbar,InspectorShell,MobileNav}.tsx`
- Create: `src/components/command/CommandPalette.tsx`
- Create: `src/components/i18n/{LocaleProvider,LocaleSwitcher}.tsx`, `src/lib/i18n.ts`
- Create: `src/components/role/{RoleProvider,RoleSwitcher}.tsx`, `src/lib/permissions.ts`

**Interfaces:**
- Produces: `can(role, capability)`, `useRole()`, `useLocale()`, `t(key)`, `useToast()`, `AppShell`.
- Sidebar takes navigation items filtered by role. Command palette uses the same items.

- [ ] Build accessible primitives with keyboard support and focus return.
- [ ] Implement role matrix and permission-aware navigation.
- [ ] Implement locale dictionaries for `id`, `en`, `zh-TW`.
- [ ] Implement command palette with Cmd/Ctrl+K, arrow navigation, Enter, Escape.
- [ ] Implement resizable sidebar and inspector with keyboard separators and persisted widths.

### Task 3: Workspace

**Files:**
- Create: `src/lib/workspace.ts`, `src/lib/data/documents.ts`, `src/lib/data/sessions.ts`
- Create: `src/components/workspace/{Composer,MessageList,CitationChip,ActivityTimeline,SourceList,SessionList,Inspector}.tsx`
- Create: `src/app/(app)/workspace/page.tsx`

**Interfaces:**
- Produces: `WorkspaceProvider`, `useWorkspace()`, `startResponse()`, `cancelResponse()`, `retry()`, `openCitation()`.
- Activity events are appended only when the simulation performs the step.

- [ ] Implement session create, rename, delete, switch, persisted locally.
- [ ] Implement composer with validation, attachments, IME guard, Enter/Shift+Enter, stop.
- [ ] Stream a grounded synthetic answer with citation markers.
- [ ] Show activity and sources in the inspector; citation opens an authorized preview.
- [ ] Test send, cancel, retry, citation, and forbidden source filtering.

### Task 4: Search and knowledge

**Files:**
- Create: `src/lib/search.ts`, `src/components/search/{SearchBar,ResultList,Facets}.tsx`
- Create: `src/components/knowledge/{DocumentTable,UploadDialog,AclEditor}.tsx`
- Create: `src/app/(app)/search/page.tsx`, `src/app/(app)/knowledge/page.tsx`, `src/app/(app)/knowledge/[id]/page.tsx`

**Interfaces:**
- Produces: `searchDocuments(query, filters, role)`, `DocumentsProvider`, `uploadDocument(file)`.
- Search returns only documents readable by the active role.

- [ ] Implement filters, result count, empty state, loading state, error state preview.
- [ ] Implement document table with status, classification, owner, updated time.
- [ ] Implement upload validation, simulated indexing, retry, and delete confirmation.
- [ ] Implement detail page with versions, ACL editor, reindex, and access denied.

### Task 5: Studio, shield, insights, activity, settings

**Files:**
- Create: `src/app/(app)/studio/page.tsx`, `src/app/(app)/shield/page.tsx`, `src/app/(app)/insights/page.tsx`, `src/app/(app)/activity/page.tsx`, `src/app/(app)/settings/page.tsx`
- Create: `src/lib/data/{agents,members,audit,usage}.ts`
- Create: `src/components/studio/AgentBuilder.tsx`, `src/components/shield/MemberTable.tsx`, `src/components/insights/UsageChart.tsx`

**Interfaces:**
- Produces: functional tabs, forms, dialogs, filters, and local persistence for settings.
- Produces: charts with accessible table fallback.

- [ ] Studio: library, builder tabs, publish, playground with citations.
- [ ] Shield: members, invite, revoke, roles matrix, audit filter, retention save.
- [ ] Insights: date range changes computed values, chart plus table, definitions.
- [ ] Activity: session and job timeline with states.
- [ ] Settings: profile, theme, locale, reduced transparency, notifications.

### Task 6: Marketing and demo request

**Files:**
- Create: `src/app/page.tsx`, `src/app/demo/page.tsx`, `src/app/not-found.tsx`, `src/app/error.tsx`
- Create: `src/components/marketing/*`

**Interfaces:**
- Produces: honest marketing copy, working demo request form in demo mode.

- [ ] Hero uses the approved headline and a live product view, not a fake screenshot.
- [ ] Sections cover the problem, capabilities, industries, deployment, implementation, and specific FAQ.
- [ ] Demo form validates, shows success, and states that nothing is sent.
- [ ] No fake logos, stats, testimonials, or certifications.

### Task 7: Verification and delivery

- [ ] `npm run typecheck`, `npm run test`, `npm run build`.
- [ ] Playwright at desktop and mobile, screenshots archived under `apps/demo/test-results/`.
- [ ] Keyboard pass: navigation, palette, dialog, composer, table.
- [ ] Contrast script for all token pairs.
- [ ] Run the antislop Delivery Gate and report PASS/FAIL with evidence.
- [ ] Commit audit, design, plan, and demo in separate commits.

## Self-review

Spec coverage: every screen in the design has a task. Constraints are repeated in Global Constraints. The permission model is tested in Search, Workspace, and Knowledge. Remaining risk: the localized dictionaries and the resizable panels are the largest sources of interaction bugs, so both get dedicated tests.
