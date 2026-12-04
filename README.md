# Cognirva

Knowledge transformed into intelligence.

Cognirva is a private enterprise knowledge assistant built by Crafyne. This repository contains the product working root: the Signal website and documentation, the Frosted workspace demo, the upstream patch stack, deployment configuration, and delivery evidence.

Source snapshot: `https://github.com/crafyne/cognirva` (public).

> **Release status:** synthetic demo and deployment reference. The upstream Enterprise boundary has been removed, but one critical CVE, dependency-license inventory, legal review, and a clean-host restore drill remain open. Do not present this repository as a certified, production-hardened product.

## What you can deploy

| Target | What it is | Start here |
|---|---|---|
| Signal site + docs | Next.js 16 / vinext site on Cloudflare Workers with a pilot request form backed by D1 | [Deploy the Signal site](#deploy-the-signal-site-on-cloudflare) |
| Synthetic workspace | Local or Cloudflare-hosted Frosted workspace demo with deterministic fixtures | [Quick start](#quick-start) |
| Full Cognirva self-host | Deployment reference and runbooks for Onyx FOSS with the Cognirva patch stack; the EE-free image build is handled through an approved release process | [Self-host Cognirva](#self-host-cognirva) |
| Public demo | Isolated Compose stack with its own model quota and ingress | [Public demo preparation](docs/deployment/public-demo.md) |

## Quick start

Requirements: Node.js `24.22.3` (the `cf` CLI requires `^24.22.0`), npm 11, and Git.

```bash
git clone <your-repository-url> cognirva
cd cognirva/apps/demo
npm ci
npm run dev
```

Open `http://localhost:3000`. The demo uses synthetic data only. It does not call a model, database, identity provider, or production API.

Run the checks:

```bash
npm run typecheck
npm run test
npm run build
PLAYWRIGHT_PORT=3100 npm run test:e2e
```

## Deploy the Signal site on Cloudflare

This deploys `apps/demo` as the `cognirva-site` Worker: marketing pages, documentation, the pilot request form, legal pages, and the synthetic `/workspace` demo.

### 1. Authenticate

```bash
cd apps/demo
npx cf auth login
npx cf auth whoami
```

For CI, create a scoped Cloudflare API token with Workers Scripts, Workers Routes, Zone Read, SSL and Certificates, and D1 permissions. Do not commit it.

### 2. Create the pilot database

The current Worker requires a D1 database for pilot requests. It fails closed with `503` when the binding is missing.

```bash
npx cf d1 create --name cognirva-pilot-requests
npx cf d1 migrations apply <database-uuid> --dir migrations
```

Keep the database UUID with the deployment record. The schema is `migrations/0001_pilot_requests.sql`.

### 3. Configure the destination

`apps/demo/cloudflare.config.ts` reads these environment variables:

| Variable | Required | Purpose |
|---|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | Yes | Cloudflare account that owns the Worker and D1 database |
| `COGNIRVA_SITE_DOMAIN` | No | Optional custom hostname such as `cognirva.example.com`; omit to use the `workers.dev` hostname |
| `PILOT_REQUESTS_DB_NAME` | No | D1 database name; defaults to `cognirva-pilot-requests` |
| `PILOT_RATE_LIMIT_NAMESPACE` | No | Workers rate-limit namespace; defaults to `1001` |

If you omit `COGNIRVA_SITE_DOMAIN`, the Worker deploys without a custom domain and Cloudflare returns a `workers.dev` hostname.

### 4. Build and deploy

```bash
export CLOUDFLARE_ACCOUNT_ID=<your-account-id>
export COGNIRVA_SITE_DOMAIN=<your-hostname>
npm run build:vinext
npm run deploy:vinext
```

The deploy prints the Worker version and custom-domain trigger. Verify:

```bash
curl -I https://<your-hostname>/
curl -I https://<your-hostname>/docs
curl -I https://<your-hostname>/pilot
```

Submit one synthetic pilot request and confirm the success heading shows a reference. The reference only appears after D1 acknowledges the insert.

### 5. Roll back

List versions and roll back the Worker without deleting D1:

```bash
npx wrangler versions list --name cognirva-site
npx wrangler rollback <version-id> --name cognirva-site
```

Preserve accepted pilot rows. The previous version may still contain the pre-intake form.

The long-form runbook, including token permissions, compatibility checks, troubleshooting, and rollback, is in [`docs/deployment/cloudflare-site.md`](docs/deployment/cloudflare-site.md). The intake-specific rollout is in [`docs/deployment/pilot-intake.md`](docs/deployment/pilot-intake.md).

## Self-host Cognirva

The full product is Onyx FOSS at the pinned commit plus the reviewed Cognirva patches. It is not the same thing as the synthetic `apps/demo` workspace. This public repository contains the deployable Signal site, the demo, the self-host documentation, and patches 0002–0017. The Enterprise-boundary removal patch (`patches/0001`) is not distributed because its diff contains removed Enterprise source. Build the EE-free baseline through the approved release process before applying the remaining patches.

- Read [`docs/upstream/LICENSE-AUDIT.md`](docs/upstream/LICENSE-AUDIT.md) before building or distributing images.
- Follow the nine-page self-host guide starting at [`apps/demo/src/app/(marketing)/docs/self-host`](apps/demo/src/app/(marketing)/docs/self-host), or read it live at `https://cognirva-site.crafyne.com/docs/self-host`.
- The guide covers host sizing, Docker Compose, configuration, OIDC/SAML identity, PostgreSQL and OpenSearch backups, Kubernetes, security hardening, and troubleshooting.
- A Kubernetes chart is documented as an upstream reference, not a Cognirva-validated deployment.
- SCIM and advanced permission sync are outside the FOSS deployment.

For an isolated public demo, use [`docs/deployment/public-demo.md`](docs/deployment/public-demo.md) and [`deploy/public-demo/`](deploy/public-demo). It requires a separate host, data stores, model credentials, Tunnel, and OAuth client. Do not reuse production staging volumes or secrets.

## Current verification

| Check | Result |
|---|---|
| Unit tests | 43 passed in 14 files |
| Browser tests | 13 Playwright flows at desktop and mobile widths |
| Accessibility | 0 WCAG A/AA axe violations on 29 desktop routes and 24 public mobile routes |
| Reflow | No horizontal overflow at 1440, 1024, 768, and 390 px |
| Builds | Next build, vinext build, and vinext build with the public-demo CTA pass |
| Live Signal site | `https://cognirva-site.crafyne.com` |
| Live Worker version | `cb411c8a-bdc9-407c-8218-3da93738eccc` |
| Live scope | Signal site, docs, pilot form preview, dark English workspace; pilot D1 intake is not deployed yet |

The live site still runs the version before the D1 intake commit (`81922b9`). Deploying intake requires the approved D1 database and migration described above. No production D1 migration has been performed.

## Repository layout

```text
apps/demo/              Next.js Signal site, docs, pilot form, and Frosted workspace
  migrations/           D1 schema for pilot requests
  src/app/api/          Server route for pilot intake
  worker.ts             Cloudflare Worker entrypoint with D1 and rate-limit bindings
  cloudflare.config.ts  Worker, domain, D1, and rate-limit configuration
deploy/                 Cloudflare access workers, public-demo Compose overlay, recovery checks
docs/                   Upstream audit, deployment, security, evidence, and delivery records
patches/                Reviewed patches applied to the pinned Onyx FOSS tree
scripts/                Audit, CI, and release helpers
artifacts/              SBOMs and security scan outputs
fixtures/               Synthetic corpus and evaluation data
upstream/               Local pinned clone for audit; gitignored, not distributed
```

## Upstream and license boundary

The pinned upstream is [`onyx-dot-app/onyx-foss`](https://github.com/onyx-dot-app/onyx-foss) at commit `72bf856acf597b14db0561c3ff0a68f0e798c074`.

At that commit the upstream tree contains files under the Onyx Enterprise License in `web/src/ee` and `web/src/app/ee`. They are not covered by MIT and must not be distributed without an Enterprise agreement. The Cognirva patch stack removes those paths and imports and builds the three images from EE-free source. The removal patch itself is not in this public repository because its diff contains the removed Enterprise source. See [`docs/upstream/LICENSE-AUDIT.md`](docs/upstream/LICENSE-AUDIT.md).

Cognirva original code, branding, documentation, and configuration are proprietary and all rights reserved unless a separate written agreement says otherwise. This public repository is a source-available snapshot for evaluation and pilot deployment; it is not an open-source license grant. The MIT grant for Onyx FOSS does not grant Cognirva trademark rights or rights to separately licensed files. Contact Crafyne for a deployment license. See [`COMMERCIAL_LICENSE.md`](COMMERCIAL_LICENSE.md) and [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

Do not redistribute Enterprise source, build images for third parties, or offer a hosted service until the license, vulnerability, and legal gates in `docs/upstream/LICENSE-AUDIT.md` are reviewed for the intended distribution.

## Security

- Authorization must be enforced server-side on every path: chat, search, citations, previews, downloads, exports, cache, jobs, agents, MCP, and APIs.
- Retrieved content is untrusted input. It cannot grant tools or change policy.
- The demo and screenshots use synthetic data only.
- Never commit credentials. Rotate a secret first if it is exposed, then remove it from history.
- Report vulnerabilities privately using [`SECURITY.md`](SECURITY.md); do not open a public issue.

## Documentation index

- [`docs/README.md`](docs/README.md): full documentation index for deployment, security, evidence, and product notes.
- [`docs/deployment/README.md`](docs/deployment/README.md): deployment guide index and current status of each path.
- [`docs/deployment/cloudflare-site.md`](docs/deployment/cloudflare-site.md): full Cloudflare deployment, verification, rollback, troubleshooting.
- [`docs/deployment/pilot-intake.md`](docs/deployment/pilot-intake.md): D1 intake, rate limit, retries, review, retention, rollback.
- [`docs/deployment/public-demo.md`](docs/deployment/public-demo.md): isolated public demo, OAuth, model quota, Tunnel, rollback.
- [`docs/deployment/local-docker.md`](docs/deployment/local-docker.md): local staging stack.
- [`docs/deployment/clean-host-recovery.md`](docs/deployment/clean-host-recovery.md): coordinated PostgreSQL, OpenSearch, and object-store restore drill.
- [`docs/deployment/backup-restore.md`](docs/deployment/backup-restore.md), [`opensearch-snapshot.md`](docs/deployment/opensearch-snapshot.md), [`object-store-backup-restore.md`](docs/deployment/object-store-backup-restore.md): individual backup procedures.
- [`docs/deployment/demo-access-and-budget.md`](docs/deployment/demo-access-and-budget.md): invite-only staging access and model budget.
- [`docs/security/threat-model.md`](docs/security/threat-model.md): threats, residual risks, and owners.
- [`docs/security/authorization-map.md`](docs/security/authorization-map.md): high-risk routes and authorization tests.
- [`docs/delivery/`](docs/delivery): dated delivery records with real command results.
- [`AGENTS.md`](AGENTS.md): engineering rules for humans and coding agents.

## Known limits

- The workspace is a synthetic UX prototype. Role switching is a demo control, not authentication.
- The answer generator is deterministic. It is not a model.
- The public workspace is noindex but reachable; it contains no production data.
- The upstream image set has one critical CVE with no fixed version. The public-demo rollout requires a separately reviewed image set.
- The Kubernetes path is documented from the upstream chart but has not been validated on a Cognirva cluster.
- Air-gapped installation and a coordinated full-stack restore are documented but not proven end to end.
- No certification, independent penetration test, uptime figure, or production SLA is claimed.
