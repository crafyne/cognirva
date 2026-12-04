# Cloudflare Deployment

Date: 2026-11-30
Status: **Deployed and verified at https://cognirva-site.crafyne.com.**
Branch: `deploy/cloudflare-site`
Worker: `cognirva-site`
Version: `7c5a4459-1ad2-47b3-b6b2-e4b95ad04f0a`

## Scope

Deploy the Signal website and Cognirva docs to Cloudflare Workers without changing the existing Onyx app at `cognirva.crafyne.com`.

## Acceptance criteria

- The site is reachable on a Cloudflare custom domain over HTTPS.
- The marketing, docs, pilot, privacy, and terms routes return 200.
- Docs search, docs navigation, the pilot form, and the mobile menu work in the deployed runtime.
- The public routes are indexable; the workspace remains noindex.
- The existing `cognirva.crafyne.com` app is untouched.
- The deployment has a documented rollback.

## Implementation

- `vinext check`: 96% compatible, 12 supported, 1 partial, 0 issues.
- `vinext init --platform=cloudflare --cdn-cache=none --data-cache=none --image-optimization=none --no-prerender --name cognirva-site`.
- Generated `vite.config.ts` and `cloudflare.config.ts`.
- Added `domains: ["cognirva-site.crafyne.com"]` and the account ID to `cloudflare.config.ts`.
- Added `.cloudflare/types` to `tsconfig.json`.
- Changed `typecheck` to run `next typegen` before `tsc --noEmit`.
- Upgraded React to 19.3.1 and added vinext, Vite, `@vinext/cloudflare`, and `cf`.

## Files

- `apps/demo/vite.config.ts`
- `apps/demo/cloudflare.config.ts`
- `apps/demo/package.json`
- `apps/demo/package-lock.json`
- `apps/demo/tsconfig.json`
- `apps/demo/.gitignore`
- `docs/deployment/cloudflare-site.md`
- `docs/evidence/website/live-pilot-success-1440.png`

## Commands and results

| Command | Result |
|---|---|
| `npx vinext check` | 96% compatible; 0 issues |
| `npm run typecheck` | exit 0 |
| `npm run test` | 39 passed, 13 files |
| `npm run build` | exit 0 |
| `npm run build:vinext` | exit 0, warnings only |
| `npm run deploy:vinext` | deployed, 70 assets, custom domain attached |
| `PLAYWRIGHT_PORT=3100 npm run test:e2e` | 13 passed against the Next dev runtime |
| Live route check | 200 on `/`, product, security, deployment, docs, docs/deployment, pilot, privacy, terms, workspace |
| Live docs search | `sso` filters to one page after hydration |
| Live pilot form | validation and preview success passed |
| Live mobile menu | opens at 390 px |
| Public route console | no errors on marketing, docs, or pilot |

`curl -I https://cognirva-site.crafyne.com/` returns HTTP/2 200. Public pages emit `index, follow`; `/workspace` emits `noindex, nofollow`.

## Upstream compatibility

- No upstream Onyx file changed.
- Internal `ONYX_*` variables, API paths, package names, database tables, and cookie names remain unchanged.
- The existing Onyx app host and Cloudflare Access policy are unchanged.

## Security and license impact

- No token or secret is committed. The local deploy used an existing Wrangler OAuth credential through an environment variable.
- The site is synthetic. The pilot form does not send or store data.
- New dependencies add 5 moderate and 1 high npm audit finding at install time. They are recorded as a remaining risk and need triage.
- No customer data, production credentials, or client references are present.
- License notices and upstream attribution remain.

## Remaining risks

- The synthetic `/workspace` is publicly reachable and has a React hydration warning from local time formatting. It is noindex but not Access-protected.
- The site uses no edge cache, so `cache-control` is `no-store`.
- No Worker monitoring, alerting, or log drain is configured.
- The full Playwright suite against the vinext dev server has hydration-timing failures; the live smoke with a hydration wait passes the public interactions. The Next dev suite passes 13/13.
- The docs host and the in-app `docs.onyx.app` links are unchanged.
- The root `cognirva.crafyne.com` cutover is not done.
- No Lighthouse or field Web Vitals measurement was run.

## Rollback

```bash
cd apps/demo
npx wrangler rollback 7c5a4459-1ad2-47b3-b6b2-e4b95ad04f0a --name cognirva-site
```

Source rollback: revert this branch and redeploy with `npm run deploy:vinext`. Do not touch the existing Onyx host.

## Next

1. Decide whether to protect or remove the public workspace demo.
2. Add cache and observability after measuring traffic.
3. Triage the npm audit findings.
4. Plan the root marketing/app host split and the docs host cutover.
