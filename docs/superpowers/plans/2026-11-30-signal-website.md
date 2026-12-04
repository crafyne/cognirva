# Signal Website and Documentation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the full Cognirva public website in the selected Signal direction, including product, security, deployment, documentation, pilot request, and legal pages.

**Architecture:** Move the public routes into a `(marketing)` route group with a shared Signal layout, a dark-scoped marketing stylesheet, and English copy. Keep the existing workspace app and its Indonesian default untouched. Docs are a real nested route under `/docs` with a client sidebar/search and server-rendered article pages. The pilot form remains local-only and says so until a backend endpoint exists.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4 for the app, scoped CSS for the Signal site, Vitest and Testing Library for unit tests, Playwright and axe for browser gates.

**Spec:** `mockups/cognirva-site/README.md` and `docs/delivery/2026-11-29-website-concepts.md`

## Global Constraints

- The public website and documentation are English. The workspace keeps its existing Indonesian default and ID/EN/zh-TW switcher.
- Signal is fixed dark. No marketing theme toggle. Reading surfaces are solid; no page-wide glass.
- No fabricated customer logos, testimonials, certifications, uptime figures, benchmarks, or prices.
- The product preview is labeled synthetic. The pilot form does not send or store data.
- Do not change upstream Onyx files, DNS, Cloudflare Access, OAuth, SMTP, or production deployments.
- No em dash in copy. No dead controls. Every local link must resolve.
- All pages must hold at 390, 768, 1024, and 1440 px with zero horizontal overflow.
- The docs host is `/docs` in this app until a separate docs host is approved.
- Existing workspace tests must remain green.

## Review Focus

- English marketing copy must not inherit the Indonesian workspace locale or set the wrong document language.
- The docs sidebar and search must work on mobile, where the sidebar is collapsed.
- `/demo` links and the existing e2e tests must move to `/pilot` without leaving a dead redirect.
- The pilot success state must be honest: it must not imply that a request was sent.
- Metadata and `robots` must not accidentally make the workspace indexable or make the public site noindex.

---

### Task 1: Marketing foundation, Signal shell, and document language

**Files:**
- Create: `apps/demo/src/components/i18n/DocumentLanguage.tsx`
- Create: `apps/demo/src/components/i18n/DocumentLanguage.test.tsx`
- Create: `apps/demo/src/components/marketing/SignalShell.tsx`
- Create: `apps/demo/src/components/marketing/SignalShell.test.tsx`
- Create: `apps/demo/src/app/(marketing)/layout.tsx`
- Create: `apps/demo/src/app/marketing.css`
- Move: `apps/demo/src/app/page.tsx` to `apps/demo/src/app/(marketing)/page.tsx`
- Move: `apps/demo/src/app/demo/page.tsx` to `apps/demo/src/app/(marketing)/pilot/page.tsx`
- Move: `apps/demo/src/app/privacy/page.tsx` to `apps/demo/src/app/(marketing)/privacy/page.tsx`
- Move: `apps/demo/src/app/terms/page.tsx` to `apps/demo/src/app/(marketing)/terms/page.tsx`
- Modify: `apps/demo/src/app/layout.tsx` (`lang="en"`)
- Modify: `apps/demo/src/components/i18n/LocaleProvider.tsx` (remove global `document.documentElement.lang` effect)
- Modify: `apps/demo/src/components/shell/AppShell.tsx` (render `DocumentLanguage lang={locale}`)
- Modify: `apps/demo/next.config.ts` (`/demo` permanent redirect to `/pilot`)

**Interfaces:**
- Produces: `DocumentLanguage({ lang: string })` sets `document.documentElement.lang` in an effect.
- Produces: `SignalShell({ children, mode?: "site" | "docs" })`.
- Produces: marketing CSS variables under `.signal-site` and shared classes prefixed `sig-`.
- Produces: `/`, `/pilot`, `/privacy`, `/terms` under the marketing layout.

- [ ] **Step 1: Write the failing document language test**

```tsx
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DocumentLanguage } from "./DocumentLanguage";

describe("DocumentLanguage", () => {
  it("sets the document language", () => {
    render(<DocumentLanguage lang="en" />);
    expect(document.documentElement.lang).toBe("en");
  });
});
```

- [ ] **Step 2: Run the focused test and verify it fails**

Run: `npm run test -- src/components/i18n/DocumentLanguage.test.tsx`
Expected: FAIL because `DocumentLanguage` does not exist.

- [ ] **Step 3: Implement `DocumentLanguage` and wire it**

Create the effect component. Remove the locale effect from `LocaleProvider`. Add `<DocumentLanguage lang={locale} />` to `AppShell` using `useLocale`. Set the root `<html lang="en">`. Add `<DocumentLanguage lang="en" />` to the marketing layout.

- [ ] **Step 4: Write the failing Signal shell test**

Assert the rendered shell has:
- A link named `cognirva.` to `/`
- Links named `Product`, `Security`, `Deployment`, `Docs`
- A `Request a pilot` link to `/pilot`
- A `Menu` button with `aria-expanded="false"`
- Footer links `Privacy` to `/privacy` and `Terms` to `/terms`

- [ ] **Step 5: Run the shell test and verify it fails**

Run: `npm run test -- src/components/marketing/SignalShell.test.tsx`
Expected: FAIL because `SignalShell` does not exist.

- [ ] **Step 6: Implement the Signal shell and CSS foundation**

Create `SignalShell` with a client mobile menu (Escape closes, focus returns, click outside closes), brand mark, nav active state from `usePathname`, and footer. Create `marketing.css` scoped under `.signal-site` with the Signal palette, typography, header, buttons, mobile menu, section, and footer styles. Create the `(marketing)` layout with Hanken Grotesk and metadata.

- [ ] **Step 7: Run the focused tests and typecheck**

Run: `npm run test -- src/components/i18n/DocumentLanguage.test.tsx src/components/marketing/SignalShell.test.tsx`
Expected: PASS.
Run: `npm run typecheck`
Expected: exit 0.

- [ ] **Step 8: Commit**

```bash
git add apps/demo/src/app apps/demo/src/components apps/demo/next.config.ts
git commit -m "feat: add Signal marketing shell"
```

---

### Task 2: Signal home page and synthetic product preview

**Files:**
- Create: `apps/demo/src/components/marketing/SignalPreview.tsx`
- Create: `apps/demo/src/components/marketing/SignalHomePage.tsx`
- Create: `apps/demo/src/components/marketing/SignalHomePage.test.tsx`
- Modify: `apps/demo/src/app/(marketing)/page.tsx`
- Modify: `apps/demo/src/app/marketing.css`

**Interfaces:**
- Consumes: `SignalShell` from Task 1.
- Produces: `/` with h1 `Every answer has a trace.` and a synthetic preview labeled `Synthetic preview`.
- Produces: sections with ids `gap`, `product`, `deployment`, `security`, `faq`, and a CTA to `/pilot`.

- [ ] **Step 1: Write the failing home test**

Assert:
- One h1 containing `Every answer has a trace.`
- Text `Synthetic preview` is visible
- A link named `Read the deployment guide` points to `/docs/deployment`
- A link named `Request a pilot` points to `/pilot`
- The section headings include `Seven layers. One access decision.` and `Trace the pilot before you scale it.`

- [ ] **Step 2: Run the test and verify it fails**

Run: `npm run test -- src/components/marketing/SignalHomePage.test.tsx`
Expected: FAIL because the component does not exist.

- [ ] **Step 3: Implement the preview and home page**

Port the approved Signal mockup structure: hero, four-step trace rail, synthetic workspace preview, gap matrix, product layer matrix, four-stage rollout, boundary diagram, FAQ, CTA. Use only static synthetic data. Label the preview. Add CSS for the hero, trace, preview, matrices, track, boundary, FAQ, and CTA.

- [ ] **Step 4: Run the test and typecheck**

Run: `npm run test -- src/components/marketing/SignalHomePage.test.tsx`
Expected: PASS.
Run: `npm run typecheck`
Expected: exit 0.

- [ ] **Step 5: Commit**

```bash
git add apps/demo/src/components/marketing apps/demo/src/app/'(marketing)' apps/demo/src/app/marketing.css
git commit -m "feat: build Signal home page"
```

---

### Task 3: Product, security, and deployment pages

**Files:**
- Create: `apps/demo/src/components/marketing/SignalProductPage.tsx`
- Create: `apps/demo/src/components/marketing/SignalSecurityPage.tsx`
- Create: `apps/demo/src/components/marketing/SignalDeploymentPage.tsx`
- Create: `apps/demo/src/app/(marketing)/product/page.tsx`
- Create: `apps/demo/src/app/(marketing)/security/page.tsx`
- Create: `apps/demo/src/app/(marketing)/deployment/page.tsx`
- Modify: `apps/demo/src/app/marketing.css`

**Interfaces:**
- Produces: `/product` with a seven-layer product matrix and per-layer inspectable output.
- Produces: `/security` with the request path, control matrix, SSO note, and the honest pilot limits.
- Produces: `/deployment` with prerequisites, four stages, verification table, rollback, and links to `/docs/deployment`.

- [ ] **Step 1: Write failing page tests**

For each page assert the h1, one exact section heading, and the CTA link to `/pilot`. For `/deployment`, assert the link `Open the deployment guide` points to `/docs/deployment`.

- [ ] **Step 2: Run the tests and verify they fail**

Run: `npm run test -- src/components/marketing/SignalProductPage.test.tsx src/components/marketing/SignalSecurityPage.test.tsx src/components/marketing/SignalDeploymentPage.test.tsx`
Expected: FAIL because the components do not exist.

- [ ] **Step 3: Implement the three pages and route metadata**

Use the Signal shell. Keep the pages dense and specific. No claims beyond the pilot evidence. Add metadata titles and descriptions. Add the CSS for page heroes, tables, controls, schedule, and callouts.

- [ ] **Step 4: Run tests and typecheck**

Expected: PASS and exit 0.

- [ ] **Step 5: Commit**

```bash
git commit -m "feat: add Signal product, security, and deployment pages"
```

---

### Task 4: Complete documentation section

**Files:**
- Create: `apps/demo/src/lib/docs.ts`
- Create: `apps/demo/src/components/docs/DocsShell.tsx`
- Create: `apps/demo/src/components/docs/DocsShell.test.tsx`
- Create: `apps/demo/src/components/docs/DocsArticle.tsx`
- Create: `apps/demo/src/components/docs/DocsPrimitives.tsx`
- Create: `apps/demo/src/app/(marketing)/docs/layout.tsx`
- Create: `apps/demo/src/app/(marketing)/docs/page.tsx`
- Create: `apps/demo/src/app/(marketing)/docs/deployment/page.tsx`
- Create: `apps/demo/src/app/(marketing)/docs/security/page.tsx`
- Create: `apps/demo/src/app/(marketing)/docs/administration/page.tsx`
- Create: `apps/demo/src/app/(marketing)/docs/operations/page.tsx`
- Create: `apps/demo/src/app/(marketing)/docs/api/page.tsx`
- Create: `apps/demo/src/app/(marketing)/docs/migration/page.tsx`
- Modify: `apps/demo/src/app/marketing.css`

**Interfaces:**
- Produces: `docsManifest: Array<{ href, title, description, group }>` for the seven docs pages.
- Produces: `/docs` overview plus six detail pages, all with previous/next navigation.
- Produces: `DocsShell` with a desktop sidebar, mobile `On this page` details, and a search that filters the page links.

- [ ] **Step 1: Write the failing docs shell test**

Assert:
- All seven docs links render.
- Typing `backup` leaves one link visible.
- Typing `zzzz` shows `No page matches that search.`
- Clearing the field restores all seven links.
- The mobile details summary is `On this page`.

- [ ] **Step 2: Run the test and verify it fails**

Run: `npm run test -- src/components/docs/DocsShell.test.tsx`
Expected: FAIL because the component does not exist.

- [ ] **Step 3: Implement the docs manifest and shell**

Create the manifest with groups `Start here`, `Operate`, and `Reference`. Implement search filtering by title plus description, with an empty state and a live count. Implement the mobile details nav and active link styling.

- [ ] **Step 4: Implement the docs pages**

Write the seven pages with real deployment, security, administration, operations, API, and migration content. Use `DocsArticle` for the h1, description, last-updated line, and previous/next links. Include:
- Deployment prerequisites, four stages, verification table, rollback, health check.
- Security authorization path, ACL behavior, SSO, untrusted retrieved content, and the no-certification limit.
- Administration users, roles, invites without SMTP, model route, backup.
- Operations health, monitoring, backup schedule, upgrade, key rotation, incident.
- API compatibility, auth, health, rate limits, upstream identifiers.
- Migration redirects, docs base URL, link checks, brand checks, rollback.

- [ ] **Step 5: Run tests and typecheck**

Run: `npm run test -- src/components/docs/DocsShell.test.tsx`
Expected: PASS.
Run: `npm run typecheck`
Expected: exit 0.

- [ ] **Step 6: Commit**

```bash
git commit -m "feat: add Cognirva documentation section"
```

---

### Task 5: Pilot request form, legal pages, and 404

**Files:**
- Create: `apps/demo/src/components/marketing/PilotRequestPage.tsx`
- Create: `apps/demo/src/components/marketing/PilotRequestPage.test.tsx`
- Create: `apps/demo/src/components/marketing/SignalLegalPage.tsx`
- Modify: `apps/demo/src/app/(marketing)/pilot/page.tsx`
- Modify: `apps/demo/src/app/(marketing)/privacy/page.tsx`
- Modify: `apps/demo/src/app/(marketing)/terms/page.tsx`
- Modify: `apps/demo/src/app/not-found.tsx`
- Modify: `apps/demo/src/app/layout.tsx` (metadata if needed)
- Modify: `apps/demo/src/app/marketing.css`

**Interfaces:**
- Produces: `/pilot` with fields name, email, company, team size, use case, deployment preference, and consent.
- Produces: error summary, field errors, focus management, loading state, success state, and the visible line `Preview only. No request is sent.`
- Produces: `/privacy` and `/terms` with explicit draft placeholders.

- [ ] **Step 1: Write the failing pilot form test**

Assert:
- Empty submit shows `Check the highlighted fields.`
- Five fields are marked invalid and the first invalid field has focus.
- A valid submit shows `Request captured in this preview.`
- The success text includes `No data was sent`.
- The edit button returns to the form.

- [ ] **Step 2: Run the test and verify it fails**

Run: `npm run test -- src/components/marketing/PilotRequestPage.test.tsx`
Expected: FAIL because the component does not exist.

- [ ] **Step 3: Implement the form and legal pages**

Use native labels, `aria-invalid`, `aria-describedby`, an error summary with anchor links, and a 600 ms loading state. Do not make a network call. Implement the legal drafts with `[registered entity]` and other placeholders. Restyle the 404 in Signal with English links to `/`, `/docs`, and `/workspace`.

- [ ] **Step 4: Run the tests and typecheck**

Expected: PASS and exit 0.

- [ ] **Step 5: Commit**

```bash
git commit -m "feat: add Signal pilot form and legal pages"
```

---

### Task 6: E2E coverage, metadata, and delivery evidence

**Files:**
- Modify: `apps/demo/tests/e2e/desktop.spec.ts`
- Modify: `apps/demo/tests/e2e/mobile.spec.ts`
- Modify: `apps/demo/playwright.config.ts` if the page set changes
- Modify: `apps/demo/src/app/(marketing)/layout.tsx` (metadata)
- Modify: `docs/delivery/2026-11-29-website-concepts.md`
- Create: `docs/delivery/2026-11-30-signal-website.md`
- Create: `docs/evidence/website/signal-*.png`

**Interfaces:**
- Produces: e2e coverage for `/`, `/product`, `/security`, `/deployment`, `/docs`, `/docs/deployment`, `/pilot`, `/privacy`, `/terms`.
- Produces: mobile docs navigation and search coverage.
- Produces: a delivery note with real command results, screenshots, and remaining limits.

- [ ] **Step 1: Update the marketing e2e tests**

Replace Indonesian marketing assertions with English. Navigate to `/pilot`. Fill and submit the form. Assert the success state and the no-send line. Update the mobile menu test to use `Menu`, `Product`, and `Request a pilot`.

- [ ] **Step 2: Add docs and page coverage**

Add a test that opens `/docs`, searches `backup`, opens `Deployment`, checks the `Deploy Cognirva` heading, opens the mobile `On this page` details, and checks no horizontal overflow. Add all public routes to the axe test.

- [ ] **Step 3: Run unit tests, typecheck, and build**

```bash
cd apps/demo
npm run test
npm run typecheck
npm run build
```

Expected: all pass, build exit 0.

- [ ] **Step 4: Run Playwright**

```bash
npm run test:e2e
```

Expected: all desktop and mobile tests pass, axe 0 violations.

- [ ] **Step 5: Capture screenshots and write the delivery note**

Capture `/`, `/product`, `/security`, `/deployment`, `/docs`, `/docs/deployment`, `/pilot` at 1440 and 390. Record actual results in `docs/delivery/2026-11-30-signal-website.md`. List remaining limits: form local-only, docs host not separate, no production deploy, localization pending, legal drafts.

- [ ] **Step 6: Commit**

```bash
git add apps/demo docs
git commit -m "test: verify the Signal website and docs"
```

---

## Self-Review

- Spec coverage: home, product, security, deployment, docs, pilot, legal, English, Signal direction, and no fabricated claims are each mapped to a task.
- Step scan: each task has a test first, a failing run, implementation, passing run, and commit.
- Type consistency: `DocumentLanguage`, `SignalShell`, `docsManifest`, `DocsShell`, and `DocsArticle` names are used consistently.
- Review focus: document language, mobile docs, `/demo` redirect, honest form state, and metadata are each covered.
- Proportion: the plan names exact files, interfaces, tests, and commands without transcribing component bodies.
