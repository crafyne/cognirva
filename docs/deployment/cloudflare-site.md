# Cloudflare Site Deployment Tutorial

Date: 2026-12-04
Status: **Live at https://cognirva-site.crafyne.com.**
Worker: `cognirva-site`
Account ID: `3a4fa2a58ce1d87349849743500a7420`
Current live version: `cb411c8a-bdc9-407c-8218-3da93738eccc`
Source branch: `main`

This is the full deployment path for the Signal website and Cognirva documentation. It starts with an empty workstation and ends with a verified custom domain, plus rollback and troubleshooting.

The live version predates the D1 pilot-intake commit. The intake code, migration, and rollout are ready but not deployed. Do not describe the live form as persistent until the D1 steps below are completed.

## 1. What you are deploying

- The Next.js 16.4.5 application in `apps/demo`.
- The Signal marketing pages, Cognirva docs, pilot request, legal drafts, and synthetic workspace demo.
- Runtime: vinext 1.4.7 on Cloudflare Workers.
- Build tool: Vite 8.
- Host: `cognirva-site.crafyne.com`.
- Pilot storage: Cloudflare D1 `cognirva-pilot-requests`, with an edge rate limit.
- Cache, data cache, and image optimization: none for this first deployment.

The existing Onyx app at `cognirva.crafyne.com` is not part of this deployment and must not be changed by this tutorial. Set `COGNIRVA_SITE_DOMAIN` to your own hostname when deploying outside the Crafyne account.

The pilot intake migration, invited-app link, and rollout steps are documented in [Pilot intake and invited access](pilot-intake.md).

## 2. Before you start

You need:

- A Cloudflare account with access to the zone that will host the site.
- Permission to create Workers, attach Workers routes, manage SSL certificates, and create a D1 database.
- Git.
- Node.js 24.22.3 or newer. The `cf` CLI used by vinext requires `^24.22.0`; Node 24.19 fails with an engine warning.
- npm 11 or newer, which ships with Node 24.22.3.
- A terminal on macOS, Linux, or WSL2 on Windows.

Do not commit a Cloudflare token. Keep it in a password manager or CI secret store.

## 3. Install the tools

### 3.1 Install Git

macOS:

```bash
xcode-select --install
```

Ubuntu or WSL2:

```bash
sudo apt-get update
sudo apt-get install -y git curl
```

Check:

```bash
git --version
```

### 3.2 Install nvm

Install nvm with the current official command from:

https://github.com/nvm-sh/nvm#installing-and-updating

Then reload your shell and check:

```bash
command -v nvm
nvm --version
```

### 3.3 Install Node 24.22.3

```bash
nvm install 24.22.3
nvm use 24.22.3
node --version
npm --version
```

Expected:

```text
v24.22.3
11.x.x
```

If another Node version is active, run `nvm use 24.22.3` again before running `cf`.

### 3.4 Install Wrangler for rollback

Wrangler is used for version listing and rollback. It is fetched with `npx`, so a global install is optional:

```bash
npx wrangler@latest --version
```

The deploy itself uses `cf`, which is installed as a project dependency by vinext.

## 4. Get the source and install dependencies

```bash
git clone <your-repository-url> cognirva
cd cognirva/apps/demo
npm ci
```

If you already have the repository:

```bash
cd apps/demo
git switch main
npm ci
```

The lockfile pins React 19.3.1, vinext, Vite, `@vinext/cloudflare`, and `cf`.

## 5. Create a Cloudflare API token

For a repeatable non-interactive deploy, create a scoped token in the Cloudflare dashboard:

1. Open **My Profile > API Tokens > Create Token**.
2. Choose **Create Custom Token**.
3. Add the permissions needed for this deployment:
   - Account: **Workers Scripts: Edit**
   - Account: **D1: Edit**
   - Account: **Workers KV Storage: Edit** only if you later enable KV caching
   - Zone: **Workers Routes: Edit**
   - Zone: **Zone: Read**
   - Zone: **SSL and Certificates: Edit**
4. Scope the account to the account that owns the Worker and D1 database.
5. Scope the zone to your site's zone.
6. Create the token and copy it once.

Load it without writing it into shell history:

```bash
read -s CLOUDFLARE_API_TOKEN
export CLOUDFLARE_API_TOKEN
export CLOUDFLARE_ACCOUNT_ID=<your-account-id>
export COGNIRVA_SITE_DOMAIN=<your-hostname>
```

Verify:

```bash
npx cf auth whoami
```

You should see `authenticated: true` and the expected account. Do not paste the token into a ticket, commit, or chat.

For a one-off interactive login instead of a token:

```bash
npx cf auth login
```

## 6. Check compatibility

```bash
npx vinext check
```

Expected on this project:

```text
Overall: 96% compatible (12 supported, 1 partial, 0 issues)
```

The partial item is `reactStrictMode` for the Pages Router. This app uses the App Router, so it is not a blocker.

## 7. Run the app locally

### 7.1 Next.js development server

```bash
npm run dev
```

Open `http://localhost:3000`.

### 7.2 vinext development server

```bash
npm run dev:vinext
```

Open `http://localhost:3001`.

Check the main routes:

```bash
curl -I http://localhost:3001/
curl -I http://localhost:3001/docs
curl -I http://localhost:3001/pilot
```

Do not run two Next dev servers for the same project directory. Next rejects the second one with `Another next dev server is already running`.

## 8. Run the checks

```bash
npm run typecheck
npm run test
npm run build
npm run build:vinext
```

The typecheck script runs `next typegen` first because the route group needs fresh Next route types.

For browser tests against the Next dev runtime:

```bash
PLAYWRIGHT_PORT=3100 npm run test:e2e
```

The suite covers the Signal pages, docs search, docs navigation, pilot validation, mobile menu, workspace, and axe checks.

The vinext dev runtime can hydrate more slowly than Next dev. If you run the Playwright suite against vinext, wait for hydration before typing into client controls. The live deployment was verified with a hydration wait and a separate smoke pass.

## 9. Create the D1 database and deploy

The Worker expects the `PILOT_REQUESTS_DB` binding. Deploying without it makes the pilot endpoint return `503`, so create and migrate the database first.

```bash
cd apps/demo
npx cf d1 create --name cognirva-pilot-requests
```

Copy the database UUID from the output and apply the schema:

```bash
npx cf d1 migrations apply <database-uuid> --dir migrations
```

For a local-only test, use the `--local` flag. For the deployed Worker, apply to the remote database. The schema is `migrations/0001_pilot_requests.sql`.

Configure the destination and deploy:

```bash
export CLOUDFLARE_ACCOUNT_ID=<your-account-id>
export COGNIRVA_SITE_DOMAIN=<your-hostname>
export PILOT_REQUESTS_DB_NAME=cognirva-pilot-requests
export PILOT_RATE_LIMIT_NAMESPACE=<your-namespace>
npm run build:vinext
npm run deploy:vinext
```

Expected output includes:

- `vinext check` results.
- A Vite production build.
- Uploaded static assets.
- `Worker Startup Time`.
- `Uploaded cognirva-site`.
- `Deployed cognirva-site triggers`.
- Your custom domain.
- `Deploy complete`.

The Worker name, domain, D1 name, and rate-limit namespace live in `apps/demo/cloudflare.config.ts` and can be overridden by the environment variables above:

```ts
const accountId = process.env.CLOUDFLARE_ACCOUNT_ID ?? "3a4fa2a58ce1d87349849743500a7420";
const siteDomain = process.env.COGNIRVA_SITE_DOMAIN ?? "cognirva-site.crafyne.com";
const pilotDbName = process.env.PILOT_REQUESTS_DB_NAME ?? "cognirva-pilot-requests";
const pilotRateLimitNamespace = process.env.PILOT_RATE_LIMIT_NAMESPACE ?? "721903";

export default defineConfig({
  accountId,
  worker: defineWorker({
    name: "cognirva-site",
    entrypoint: "./worker.ts",
    compatibilityDate: "2026-11-29",
    domains: [siteDomain],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      PILOT_REQUESTS_DB: bindings.d1({ name: pilotDbName }),
      PILOT_REQUESTS_LIMIT: bindings.rateLimit({
        namespace: pilotRateLimitNamespace,
        simple: { limit: 5, period: 60 },
      }),
    },
  }),
});
```

Change the domain only after the host split is approved. Do not add `cognirva.crafyne.com` here while the Onyx app still uses that host. If you do not use a custom domain, remove the `domains` entry and use the `workers.dev` hostname instead.

## 10. Custom domain and TLS

`cf` attaches the custom domain during deploy and requests the certificate. After the first deploy:

1. Wait for the certificate to become active.
2. Check that the DNS record exists in your zone.
3. Confirm HTTPS responds.

```bash
curl -sS -I https://<your-hostname>/
```

Expected: `HTTP/2 200`.

If TLS fails, check the domain in **Workers & Pages > cognirva-site > Settings > Domains & Routes**, then check the zone's SSL/TLS mode and the DNS record.

## 11. Verify the live site

Run all public routes:

```bash
for route in / /product /security /deployment /docs /docs/deployment /pilot /privacy /terms; do
  code=$(curl -sS -o /dev/null -w '%{http_code}' "https://cognirva-site.crafyne.com${route}")
  echo "${code} ${route}"
done
```

Every route should return `200`.

Check the robots posture:

```bash
curl -sS https://cognirva-site.crafyne.com/ | grep -o '<meta name="robots"[^>]*>'
curl -sS https://cognirva-site.crafyne.com/workspace | grep -o '<meta name="robots"[^>]*>'
```

Expected:

- Public site and docs: `index, follow`.
- Workspace: `noindex, nofollow`.

Manual smoke:

1. Open `/docs`.
2. Search `sso`. The sidebar should narrow to `Security and access`.
3. Open the Deployment page.
4. Open `/pilot`, submit an empty form, then complete a valid submit with a synthetic identity. The success heading must show a reference only after the server acknowledges the D1 insert.
5. Repeat the same request with the same idempotency key and confirm only one row exists.
6. At a 390 px viewport, open `Menu` and confirm the mobile navigation appears.
7. Check the browser console on `/`, `/docs`, and `/pilot`. They should have no errors.

The workspace is a synthetic demo. Its server and browser now render timestamps without a hydration warning. Do not treat the workspace as production.

## 12. Observe the deployment

The first deployment has no Worker observability configuration. Add it before a production launch:

- Enable Workers Logs with a sampling rate.
- Add an alert for 5xx responses.
- Add an uptime check for `/` and `/docs`.
- Review the Worker version and deployment history.
- Keep the token scopes minimal.

No uptime or performance figure is claimed for this deployment.

## 13. Rollback

List recent versions:

```bash
cd apps/demo
npx wrangler versions list --name cognirva-site
```

Rollback to a known version:

```bash
npx wrangler rollback <version-id> --name cognirva-site
```

Current known version:

```text
cb411c8a-bdc9-407c-8218-3da93738eccc
```

Source rollback:

1. Revert the deployment commit.
2. Run `npm ci`.
3. Run `npm run typecheck`, `npm run test`, and `npm run build:vinext`.
4. Run `npm run deploy:vinext`.
5. Verify the routes again.

Do not change `cognirva.crafyne.com` during a rollback. This Worker owns only `cognirva-site.crafyne.com`.

## 14. Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `EBADENGINE` for `cf` | Node older than 24.22.0 | `nvm install 24.22.3 && nvm use 24.22.3` |
| `Not logged in` from `cf` | No token or expired login | Set `CLOUDFLARE_API_TOKEN`, or run `npx cf auth login` |
| `401` or `403` from Cloudflare | Token missing Workers, routes, zone, or SSL permission | Recreate the scoped token |
| `Another next dev server is already running` | A previous Next server holds the project | Stop the process, then rerun on a free port |
| Custom domain 522 or 1016 | DNS or origin mapping not ready | Check Domains & Routes, DNS, and SSL/TLS |
| `Hydration failed` on `/workspace` | Server UTC time versus browser local time; older builds only | Rebuild from the current commit; timestamps use `suppressHydrationWarning` |
| Build prints sourcemap warnings | vinext/RSC sourcemap limitation | Treat as warnings if the build exits 0, and confirm the deployed route |
| Playwright fails on a client input | Test interacted before hydration | Wait for the page to become interactive, or use the live smoke with a wait |

In zsh, do not name a loop variable `path`. `path` is tied to `PATH`; use `route` or `url_path` instead.

## 15. Security and maintenance

- Keep the API token out of the repository, logs, and chat.
- Rotate the token on a schedule and after any suspected exposure.
- Do not put production client data into the synthetic demo.
- Decide whether `/workspace` should be public or protected with Cloudflare Access.
- Keep `cache-control: no-store` until a cache mode is tested.
- Add monitoring and an incident owner before a production launch.
- Re-run `npm run typecheck`, `npm run test`, `npm run build:vinext`, and the live route checks after dependency or Worker changes.

## 16. Current deployment record

| Item | Value |
|---|---|
| Live URL | `https://cognirva-site.crafyne.com` |
| Worker | `cognirva-site` |
| Version | `cb411c8a-bdc9-407c-8218-3da93738eccc` |
| Runtime | vinext 1.4.7, Vite 8, Cloudflare Workers |
| Node for deploy | 24.22.3 |
| Pilot storage | D1 migration ready; not yet applied to the live Worker |
| Cache | none |
| Data cache | none |
| Image optimization | none |
| Existing Onyx host | unchanged |
| Deployment evidence | `docs/delivery/2026-11-30-cloudflare-deploy.md` |
