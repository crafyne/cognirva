# Signal Website and Documentation

Date: 2026-11-30
Status: **Signal website, pilot flow, legal drafts, and Cognirva docs are implemented in `apps/demo`, verified, and deployed to Cloudflare at `https://cognirva-site.crafyne.com`.**
Scope: public website, documentation, pilot request, legal drafts, and 404
Branch: `main` at merge `911a20d`
Live: `https://cognirva-site.crafyne.com`
Deployment: `docs/deployment/cloudflare-site.md`

## Why this exists

The owner selected Signal from the three concept directions. This change turns that concept into a working Next.js site instead of a static mockup, and adds the Cognirva documentation section that the app was missing.

## Acceptance criteria

- The public site uses the Signal direction: dark, trace-led, English, no theme toggle.
- The site includes `/`, `/product`, `/security`, `/deployment`, `/pilot`, `/privacy`, `/terms`, and a matching 404.
- Documentation includes overview, deployment, security, administration, operations, API, and migration pages.
- Docs navigation works on desktop and mobile, including search and an empty state.
- The pilot form validates, reaches a success state, and says that no data was sent.
- The workspace keeps its existing Indonesian default and ID/EN/zh-TW switcher.
- All public links resolve, all pages reflow, and axe reports no WCAG A/AA violations.
- No production deploy, DNS, Cloudflare Access, OAuth, or SMTP change is made.

## Implemented

### Public site

- `SignalShell`: header, mobile menu, active navigation, footer, and docs-specific navigation.
- `SignalHomePage`: hero, four-step trace, synthetic workspace preview, gap matrix, product matrix, rollout, boundary, FAQ, and CTA.
- `Product`: seven layers plus per-layer inspectable output.
- `Security`: request path, control matrix, SSO, untrusted retrieved content, and honest pilot limits.
- `Deployment`: prerequisites, four stages, verification, rollback, and links to the docs.
- `Pilot`: name, email, company, team size, use case, deployment preference, consent, validation, loading, success, and edit state.
- `Privacy` and `Terms`: explicit drafts with placeholders for counsel review.
- `404`: Signal layout with links to home, docs, and workspace.
- `/demo` permanently redirects to `/pilot`.

### Documentation

- `/docs`: overview and limits.
- `/docs/deployment`: prerequisites, stages, verification, health check, rollback, troubleshooting.
- `/docs/security`: authorization path, ACL behavior, SSO, untrusted content, negative tests, and limits.
- `/docs/administration`: users, roles, invites without SMTP, model route, backup, removal, and admin checklist.
- `/docs/operations`: health, monitoring, backups, upgrades, key rotation, incidents, and capacity.
- `/docs/api`: auth, health, chat, errors, rate limits, compatibility, and versioning.
- `/docs/migration`: redirects, docs base URL, link checks, brand checks, and rollback.
- Docs shell: desktop sidebar, mobile `On this page` details, search over titles and descriptions, active link, and empty state.

## Files

- `apps/demo/src/app/(marketing)/`: public routes, layout, and docs routes.
- `apps/demo/src/app/marketing.css`: scoped Signal site and docs styles.
- `apps/demo/src/components/marketing/`: shell, home, preview, product, security, deployment, pilot, and legal.
- `apps/demo/src/components/docs/`: docs shell, article, and content primitives.
- `apps/demo/src/components/i18n/DocumentLanguage.tsx`: document language sync.
- `apps/demo/src/lib/docs.ts`: docs manifest and previous/next lookup.
- `apps/demo/src/app/layout.tsx`: English root language and marketing CSS import.
- `apps/demo/src/app/not-found.tsx`: Signal 404.
- `apps/demo/next.config.ts`: `/demo` redirect.
- `apps/demo/playwright.config.ts`: configurable port for the worktree.
- `apps/demo/tests/e2e/`: English marketing flow, docs flow, mobile docs, public-page reflow, and axe coverage.
- `docs/evidence/website/`: screenshots.

## Upstream compatibility

- No upstream Onyx file was changed.
- Visible product copy uses Cognirva.
- Internal `ONYX_*` variables, API paths, package names, database tables, and cookie names are unchanged.
- The Onyx FOSS MIT license and attribution remain in `LICENSES/` and `docs/upstream/`.

## Security and license impact

- No secret or production credential is added.
- The pilot form does not send or store data.
- No third-party analytics, advertising, or remote runtime asset is added.
- Hanken Grotesk is loaded through `next/font` from Google Fonts, under the SIL Open Font License 1.1. No font binary is committed.
- The docs pages state the pilot security limits and do not claim a certification, penetration test, or SLA.

## Commands and results

Run from `apps/demo`:

| Command | Result |
|---|---|
| `npm run test` | 13 files, 39 tests passed |
| `npm run typecheck` | exit 0, no type errors |
| `npm run build` | exit 0, all public and workspace routes generated |
| `PLAYWRIGHT_PORT=3100 npm run test:e2e` | 13 passed, including desktop, mobile, docs, and workspace flows |
| Axe at 1440 px | 29 routes, 0 WCAG A/AA violations |
| Axe at 390 px | 24 public routes, 0 violations |
| Responsive reflow | 1440, 1024, 768, and 390 px, no horizontal overflow |
| Metadata | `/` and `/docs` `index, follow`; `/workspace` `noindex, nofollow` |

Screenshots:

- `docs/evidence/website/home-1440.png`
- `docs/evidence/website/home-full-1440.png`
- `docs/evidence/website/product-1440.png`
- `docs/evidence/website/security-1440.png`
- `docs/evidence/website/deployment-1440.png`
- `docs/evidence/website/docs-1440.png`
- `docs/evidence/website/docs-deployment-1440.png`
- `docs/evidence/website/pilot-1440.png`
- `docs/evidence/website/privacy-1440.png`
- `docs/evidence/website/terms-1440.png`
- `docs/evidence/website/not-found-1440.png`
- `docs/evidence/website/home-390.png`
- `docs/evidence/website/docs-390.png`
- `docs/evidence/website/docs-deployment-390.png`
- `docs/evidence/website/pilot-390.png`
- `docs/evidence/website/pilot-full-390.png`
- `docs/evidence/website/product-full-390.png`
- `docs/evidence/website/product-390.png`
- `docs/evidence/website/security-390.png`
- `docs/evidence/website/deployment-390.png`
- `docs/evidence/website/docs-security-390.png`
- `docs/evidence/website/docs-administration-390.png`
- `docs/evidence/website/docs-operations-390.png`
- `docs/evidence/website/docs-api-390.png`
- `docs/evidence/website/docs-migration-390.png`
- `docs/evidence/website/live-home-1440.png`
- `docs/evidence/website/live-docs-1440.png`
- `docs/evidence/website/live-home-390.png`
- `docs/evidence/website/live-pilot-success-1440.png`

## Remaining limits

- The pilot form is a local preview. It has no backend, email destination, or retention implementation.
- Documentation is served at `/docs` in this app. A separate `docs.cognirva.crafyne.com` host is not deployed.
- The in-app `docs.onyx.app` help links are unchanged. The migration page describes the cutover.
- Marketing and docs are English. The workspace keeps Indonesian, English, and Traditional Chinese.
- The legal pages are drafts and require counsel review.
- The error boundary still uses the workspace presentation. The 404 is Signal.
- The public site is deployed to Cloudflare at `https://cognirva-site.crafyne.com`; the existing Onyx app host is unchanged. No DNS cutover for `cognirva.crafyne.com`, Cloudflare Access change, OAuth change, SMTP change, or monitoring setup was made.
- No Lighthouse or field Web Vitals measurement was run. Do not claim a score.

## Migration and rollback

Migration: deploy the `(marketing)` route group as the public site, keep the workspace under `(app)`, then change the docs base URL when a separate docs host is approved.

Rollback:

1. Remove `apps/demo/src/app/(marketing)/` and restore the previous `src/app/page.tsx`, `demo`, `privacy`, and `terms` routes.
2. Remove the `/demo` redirect from `next.config.ts`.
3. Remove the marketing CSS import and restore the previous `LocaleProvider` language effect if required.
4. Re-run typecheck, unit tests, build, and Playwright.

No data migration is involved. The rollback restores files only.

## Next

1. Deploy the marketing site and docs host behind the chosen host split.
2. Connect the pilot form to an approved backend and add a privacy notice.
3. Change the in-app docs base URL and verify every help link.
4. Localize the public site into Indonesian and Traditional Chinese.
5. Complete counsel review of privacy and terms.
6. Run a production deploy with DNS, Access, OAuth, SMTP, monitoring, and rollback evidence.
