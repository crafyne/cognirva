# Cognirva Brand Rollout

Date: 2026-11-27
Status: **User-visible product name is Cognirva across the web app and email
assets. Internal upstream identifiers and license notices are retained.**
Scope: visible branding, not an internal package rename
Host: `https://demo-cognirva.crafyne.com`

## What changed

- All nine message catalogs (`ar`, `de`, `en`, `es`, `fr`, `ja`, `ko`, `pt`,
  `zh`) now use `Cognirva` instead of `Onyx` in user-facing values.
  `OnyxBot` became `CognirvaBot`. Translation keys are unchanged.
- The default app-name fallback is `Cognirva` in the client and server paths.
- The footer says `Cognirva <version>` and links to `https://cognirva.crafyne.com/`.
- Onyx logo imports on visible surfaces were replaced with the Cognirva mark:
  app popup, welcome screen, error pages, web-result icon, connection/provider
  icons, agent avatar, model and connector admin surfaces, and tracing setup.
- The Onyx wordmark SVG in `components/icons/icons.tsx` was replaced with the
  Cognirva wordmark.
- `public/onyx.ico` was replaced by `public/cognirva.ico` and the server-side
  favicon fallback now points to the new file.
- Backend email assets `static/images/logo.png` and `logotype.png` are now
  Cognirva images. The default application name and the MCP client name are
  `Cognirva`.
- Visible prompt strings that named Onyx were changed to Cognirva.
- Tests that asserted the old visible strings or app-name mocks were updated.

## What deliberately did not change

Removing these would break the build, the license, or API compatibility:

- The Python package `onyx`, imports such as `from onyx...`, module paths, and
  test paths.
- Environment variables such as `ONYX_*`, `AUTH_TYPE`, API paths, database
  tables, Redis keys, cookie names, and OAuth audiences.
- Upstream copyright, MIT license text, and attribution in
  `docs/upstream/`, `LICENSES/`, and package metadata.
- Upstream repository URLs, documentation URLs, sample domains, and third-party
  service names.
- Historical delivery reports that record the upstream audit.

This is a visible rebrand, not a fork rename. A package-level rename is a
separate migration with database, deployment, and upstream-sync risk.

## Verification

| Check | Result |
|---|---|
| i18n product-name values containing `Onyx` | 0 across all nine catalogs |
| i18n upstream docs URLs containing `onyx` | 10 per catalog; intentionally retained until a Cognirva docs host exists |
| TypeScript | `tsc --noEmit` exit 0 |
| Backend MCP/email tests | 20 passed, 1 skipped |
| Jest | 4,942 passed, 467 suites |
| Web build | built with `SKIP_TYPE_CHECK=1`; `tsc --noEmit` passed separately |
| Backend build | `sha256:d4b36a71…`; deployed |
| Web deploy | `sha256:117e937e…`; deployed |
| Favicon | `/cognirva.ico` 200; `/onyx.ico` 404 |
| Page title | `Cognirva` |
| MCP client metadata | `client_name: Cognirva` |

## Remaining visible upstream references

- Admin/cloud billing and license screens still link to `support@onyx.app` and
  `docs.onyx.app`. They are not part of the self-hosted CE login flow.
- External documentation links in i18n values still point to `docs.onyx.app`.
  Replacing them needs a Cognirva docs host; a broken replacement is worse.
- Some code comments and internal prop names still say Onyx. They are not
  rendered.
- The final logo and trademark review are still pending.

## Rollback

1. Revert the branding commit and rebuild the web/backend images.
2. Restore `public/onyx.ico` and the previous static logo assets if needed.
3. Re-run the web and backend test suites.

## Files

- `web/src/i18n/messages/*.json`
- `web/src/lib/app/{hooks,svcSS}.ts`
- `web/src/lib/settings/types.ts`
- `web/src/lib/agents/components/*`
- `web/src/components/{icons/icons.tsx,WebResultIcon.tsx}`
- `web/src/refresh-components/{ConnectionProviderIcon.tsx,avatars/AgentAvatar.tsx}`
- `web/src/sections/modals/languageModels/shared.tsx`
- `web/src/views/admin/*`
- `web/public/{cognirva.ico,onyx.ico}`
- `backend/onyx/configs/constants.py`
- `backend/onyx/auth/{email_utils.py,users.py}`
- `backend/onyx/prompts/{sandbox_tools.py,tool_prompts.py}`
- `backend/static/images/{logo.png,logotype.png}`
- affected tests

## Next

1. Decide the Cognirva support email and docs host, then replace the remaining
   admin/cloud links.
2. Add a brand-string lint that fails when a user-facing catalog value contains
   `Onyx`.
3. Finish the logo/trademark review.
