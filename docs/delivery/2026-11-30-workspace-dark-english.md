# Workspace Dark and English Defaults

Date: 2026-11-30
Status: **Deployed and verified at https://cognirva-site.crafyne.com.**
Worker version: `cb411c8a-bdc9-407c-8218-3da93738eccc`

## Scope

Make the demo workspace open in the dark theme and English by default so the product screenshots and the live chat experience match the English marketing site. Keep Indonesian and Traditional Chinese available through the existing language control.

## Acceptance criteria

- A first visit to `/workspace` renders `data-theme="dark"` and `<html lang="en">`.
- The English labels cover the workspace, navigation, command palette, upload dialog, and mobile drawer.
- Theme cycling and language selection still persist across reloads.
- Indonesian and Traditional Chinese remain selectable.
- Hydration warnings from local time formatting are removed.
- Existing public routes, accessibility, and responsive checks still pass.

## Implementation

- `ThemeProvider` initial mode changes from `system` to `dark`.
- The pre-hydration theme script in `layout.tsx` falls back to `dark`.
- `LocaleProvider` initial locale changes from `id` to `en`.
- `MessageList` and `ActivityTimeline` timestamp text uses `suppressHydrationWarning` because the server renders UTC and the browser renders local time.
- Playwright flows now target the English UI and assert the dark default and locale persistence.

Stored preferences still win: a visitor who previously selected light, Indonesian, or Traditional Chinese keeps that choice.

## Files

- `apps/demo/src/app/layout.tsx`
- `apps/demo/src/components/i18n/LocaleProvider.tsx`
- `apps/demo/src/components/theme/ThemeProvider.tsx`
- `apps/demo/src/components/workspace/MessageList.tsx`
- `apps/demo/src/components/workspace/ActivityTimeline.tsx`
- `apps/demo/tests/e2e/desktop.spec.ts`
- `apps/demo/tests/e2e/helpers.ts`
- `apps/demo/tests/e2e/mobile.spec.ts`

## Verification

| Check | Result |
|---|---|
| `npm run typecheck` | exit 0 |
| `npm run test` | 39 passed, 13 files |
| `npm run build` | exit 0 |
| `npm run build:vinext` | exit 0 |
| `PLAYWRIGHT_PORT=3100 npm run test:e2e` | 13 passed |
| Axe on key screens | 0 WCAG A/AA violations |
| Public routes at 390 px | 0 violations, 0 horizontal overflow |
| Deploy | version `cb411c8a-bdc9-407c-8218-3da93738eccc` |
| Live workspace | `data-theme="dark"`, `lang="en"`, 0 overflow, 0 console errors |
| Live screenshot | `docs/evidence/application/cognirva-04-workspace.png` |

The live check opened a fresh browser context, started a new session, asked the leave-policy question, opened the first citation, and verified the dark English workspace before capture.

## Upstream and license impact

- No upstream file changed.
- No new dependency, license, or data flow.
- The workspace remains synthetic and noindex.

## Remaining limits

- A visitor with a stored `system`, `light`, `id`, or `zh-TW` preference will not see the new defaults.
- The Cloudflare workspace remains publicly reachable without Access; it contains synthetic data only.
- The screenshot uses a 1440 x 1000 viewport.

## Rollback

Redeploy the previous Worker version:

```bash
cd apps/demo
npx wrangler rollback f7234be2-c708-4fbf-b4ed-61eb395484d6 --name cognirva-site
```

Source rollback: revert this change and redeploy with `npm run deploy:vinext`.
