# Branding and Frosted Shell

Date: 2026-11-27
Status: **Cognirva branding, Frosted auth, and the first workspace shell surfaces are implemented and verified. Page-by-page Frosted conversion is not finished.**
Upstream branch: `cognirva/ee-remediation`
Web image: `sha256:07daa5871e09b4fd017c95fbb4c1abb38c53f8f4b1974d043e7d389b780b9e70`

## Scope

This increment replaces the visible Onyx product name on the Community build
with Cognirva, adds a frosted auth surface, and applies the first Frosted
workspace shell surfaces. It does not replace every workspace page.

Changed:

- Default application name is now `Cognirva` when no Enterprise settings route
  exists. `DEFAULT_APP_NAME` lives in `web/src/lib/app/branding.ts`.
- The login page reads `Welcome to Cognirva`; the browser title is `Cognirva`.
- Added a provisional Cognirva mark (`c.`) and wordmark (`cognirva.`) to Opal.
- The auth card uses a subtle frosted surface with a solid fallback.
- The app sidebar uses the Cognirva mark and wordmark.
- Metadata now sets `Cognirva` as the application name and title.
- The dark workspace canvas is `#101114`, the surface is `#1c1e24`, and the
  border is `rgba(255, 255, 255, 0.09)`.
- The sidebar uses a 20px frosted layer. The composer uses a 24px frosted layer
  with a 16px radius. The inspector uses a solid `#1c1e24` surface.
- The footer now uses Cognirva. Upstream license and copyright notices remain in
  `LICENSES/` and `docs/upstream/`.

## Why the mark is provisional

The blueprint says the final symbol and wordmark are not approved. This change
uses a text mark that matches the demo. It is not a final logo. The favicon and
social assets remain upstream.

## Tests

| Command | Result |
|---|---|
| Focused Jest: logos, settings, Logo | 10 passed |
| Full web Jest | 4,942 passed, 467 suites |
| Web typecheck | No type errors, 99.25% coverage |
| Oxfmt / Oxlint on changed files | Pass (two pre-existing layout warnings in `Logo.tsx`) |
| Trivy web image | 57 HIGH, 0 critical, 7 fixable, 0 secrets |

The full web suite is in `test-results/web-jest-branding-final.txt` and
`test-results/web-jest-shell.txt` on the machine that ran it. They are not
committed.

## Workspace shell verification

Computed styles in the running app:

| Surface | Computed value |
|---|---|
| Root canvas | `rgb(16, 17, 20)` with a subtle graphite gradient |
| Sidebar | `backdrop-filter: blur(20px) saturate(1.15)`, `rgba(28, 30, 36, 0.78)` |
| Composer | `backdrop-filter: blur(24px) saturate(1.15)`, `rgba(28, 30, 36, 0.82)`, 16px radius |
| Inspector | solid `rgb(28, 30, 36)` with a 1px border |

The accent stays the native monochrome token. The blueprint's soft indigo
accent needs a contrast pass for primary buttons before it replaces the native
token. Light theme is unchanged.

## Visual verification

- `docs/evidence/staging/cognirva-login.jpeg`: login page says
  “Welcome to Cognirva”, mark `c.`, title `Cognirva`.
- `docs/evidence/staging/cognirva-sidebar.jpeg`: unfolded sidebar says
  `cognirva.`.
- `docs/evidence/staging/cognirva-workspace.jpeg`: Frosted workspace shell
  with the graphite canvas, glass sidebar, and glass composer.
- Public host: `https://demo-cognirva.crafyne.com`.

## Not done

- Knowledge, Search, Studio, Shield, Insights, and connector pages still use the
  stock Onyx layout. The workspace shell is styled, not every page.
- Final logo, wordmark, favicon, app manifest, and social preview.
- Soft indigo accent and the full light-theme Frosted palette.
- Cognirva tagline in the login subtitle; it still says “Your open source AI
  platform for work”.
- Marketing site at `cognirva.crafyne.com`; the root is a temporary alias.
- Cloudflare Access and signup restriction.

## Next

1. Convert the remaining product pages to the Frosted tokens.
2. Replace the stock inspector content with the Activity/Sources pattern from
   the demo where it is not already present.
3. Add the final brand assets and favicon.
4. Audit the soft indigo accent for contrast, then apply it.
5. Localize the new marketing copy across id/en/zh-TW.
