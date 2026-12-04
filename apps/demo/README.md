# Cognirva Frosted Demo

A runnable, synthetic-data reference for the Frosted Intelligence UI and the core Cognirva flows.

## Run

```bash
npm ci
npm run dev
```

Open http://localhost:3000.

The Signal site and docs are live at https://cognirva-site.crafyne.com. The full Cloudflare runbook is `../../docs/deployment/cloudflare-site.md`.

For the Cloudflare runtime locally:

```bash
npm run dev:vinext
npm run build:vinext
```

## Deploy

Deploy requires Node 24.22.3 or newer, the `cf` CLI installed by `npm ci`, and a Cloudflare account with Workers, routes, SSL, and D1 permissions.

```bash
npx cf auth login
npx cf d1 create --name cognirva-pilot-requests
npx cf d1 migrations apply <database-uuid> --dir migrations

export CLOUDFLARE_ACCOUNT_ID=<your-account-id>
export COGNIRVA_SITE_DOMAIN=<your-hostname>
npm run build:vinext
npm run deploy:vinext
```

The Worker entrypoint is `worker.ts`. It handles `/api/pilot-requests` before handing other requests to vinext. The D1 database, rate-limit namespace, account ID, and custom domain are configured in `cloudflare.config.ts`; the environment overrides are documented in the root README.

Do not deploy without the D1 binding. The form fails closed with `503` when storage is unavailable.

Verify the pilot flow with a synthetic name and email. A success state only appears after D1 acknowledges the insert, and the reference shown is the idempotency key used for retries.

## Verify

```bash
npm run typecheck
npm run test
npm run build
PLAYWRIGHT_PORT=3100 npm run test:e2e
```

The visual review script is `tests/visual-check.mjs`. It writes screenshots to `test-results/visual/`.

## What this is

- A design and sales reference for the Signal public site, Cognirva documentation, pilot request, workspace, search, knowledge, studio, shield, insights, activity, and settings screens.
- A permission-aware prototype. A role selector changes navigation and document visibility. This is UX only. Production authorization is server-side.
- A safe corpus. Every document, metric, member, and activity is synthetic and labeled as such in the interface.

## What this is not

- Not the production core. The production baseline is Onyx FOSS after the Enterprise boundary is removed. See `../../docs/upstream/LICENSE-AUDIT.md`.
- Not a model client. No model, database, identity provider, or API is called.
- Not an accessibility or security certification. Automated tests are evidence, not certification.

## Design decisions

- Reading this as: enterprise knowledge workspace for operations, HR, and support teams, in a desktop-tool visual language, dial ENERGY 1 / RHYTHM 2 / MOTION 1.
- Glass is limited to the sidebar and composer. Reading surfaces are solid. The inspector uses a tint, not blur. A reduced-transparency setting and a media query provide a solid fallback.
- Palette: graphite and silver neutrals, one soft indigo accent for focus, active navigation, primary action, and citations.
- Type: Inter for interface and prose, Geist Mono for identifiers and timestamps. Traditional Chinese uses the system CJK fallback. The favicon is a provisional text mark, not final branding.
- Activity shows only events the prototype actually simulated. The inspector states that no model or server is running.

## Known limits

- The answer generator is a deterministic fixture, not a model.
- Role switching is a demo control. It does not authenticate a user.
- File upload validates type and size, then simulates parsing and indexing. It never reads or stores file contents.
- Metrics come from a deterministic synthetic dataset. They are not benchmark results.
- Some page data persists in localStorage (sessions, documents, theme, locale, role, profile, notifications). Clearing site data resets the demo.
- The workspace is noindex. The public Signal marketing and docs routes are indexable. Do not present the demo as a production service.

## Structure

```text
src/app/(marketing)/  Signal site: home, product, security, deployment, docs, pilot, privacy, terms
src/app/(app)/        workspace: activity, insights, knowledge, search, settings, shield, studio
src/components/       shell, workspace, knowledge, marketing, docs, UI primitives
src/lib/              types, permissions, search, answer, docs manifest, i18n, fixtures, helpers
tests/e2e/            Playwright desktop and mobile flows
tests/visual-check.mjs
```
