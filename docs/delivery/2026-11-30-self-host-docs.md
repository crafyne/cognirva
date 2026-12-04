# Self-Host Documentation

Date: 2026-11-30
Status: **Nine self-host pages added to the public docs and deployed to https://cognirva-site.crafyne.com.**
Worker version: `7c5a4459-1ad2-47b3-b6b2-e4b95ad04f0a`
Branch: `docs/self-host`

## Scope

Add complete self-host documentation for a large company: architecture, requirements, Docker Compose installation, configuration, identity, operations, backups, Kubernetes, security, and troubleshooting. Adapt the structure and operational detail from the Onyx FOSS documentation to the Cognirva deployment and its FOSS boundary.

## Pages

- `/docs/self-host`: overview, deployment modes, architecture, FOSS boundary, responsibility split.
- `/docs/self-host/requirements`: host, OS, Docker, Kubernetes, CPU, memory, disk, network, service versions.
- `/docs/self-host/docker-compose`: tool installation, release bundle, secrets, TLS, stack start, first admin, SSO, first corpus, verification, upgrade summary.
- `/docs/self-host/configuration`: environment layers, image pinning, external data services, model routes, email, telemetry, air-gap, security headers.
- `/docs/self-host/identity`: invite-only, OIDC, SAML, SCIM boundary, roles, Cloudflare Access, recovery.
- `/docs/self-host/operations`: health, logs, metrics, PostgreSQL, OpenSearch, object-store backups, restore order, upgrades, HA, key rotation, incidents.
- `/docs/self-host/kubernetes`: upstream Helm chart, external services, replicas, probes, disruption budgets, validation boundary.
- `/docs/self-host/security`: network, TLS, secrets, identity, authorization, data protection, providers, supply chain, hardening checklist.
- `/docs/self-host/troubleshooting`: Docker, database, OpenSearch, 502/504, TLS, OIDC, indexing, model, backup, escalation.

## Source adaptation

The structure and operational topics follow the Onyx FOSS documentation at the pinned upstream commit `72bf856acf597b14db0561c3ff0a68f0e798c074`. The text was rewritten for Cognirva, the current Compose stack, and the FOSS boundary. It is not a verbatim copy.

Key boundaries in the adaptation:

- SCIM and advanced permission sync are marked Enterprise-only.
- Kubernetes is marked as an upstream chart and a design reference, not a Cognirva-validated deployment.
- The Docker Compose install uses Cognirva image overrides and pinned digests, not the upstream install script.
- Security claims are limited to evidence in this repository.
- The docs do not claim a certification, penetration test, uptime figure, or production SLA.

## Files

- `apps/demo/src/lib/docs.ts`
- `apps/demo/src/components/docs/DocsShell.tsx`
- `apps/demo/src/components/marketing/SignalShell.tsx`
- `apps/demo/src/app/(marketing)/docs/self-host/`
- `apps/demo/src/app/(marketing)/docs/page.tsx`
- `apps/demo/src/app/(marketing)/docs/deployment/page.tsx`
- `apps/demo/tests/e2e/desktop.spec.ts`
- `apps/demo/tests/e2e/mobile.spec.ts`
- `apps/demo/src/components/docs/DocsShell.test.tsx`
- `apps/demo/src/components/docs/DocsPrimitives.tsx`

## Verification

| Check | Result |
|---|---|
| `npm run test` | 39 passed, 13 files |
| `npm run typecheck` | exit 0 |
| `npm run build` | exit 0, all self-host routes generated |
| `npm run build:vinext` | exit 0 |
| `PLAYWRIGHT_PORT=3100 npm run test:e2e` | 13 passed |
| Live HTTP check | 200 on all nine self-host routes |
| Live axe, 1440 and 390 | 0 violations on all nine pages |
| Live overflow | 0 horizontal overflow on all nine pages at both widths |
| Live docs search | `Docker Compose` filters the sidebar to one page |
| Live console | 0 errors on the nine pages |
| Deploy | `cf` deployed version `7c5a4459-1ad2-47b3-b6b2-e4b95ad04f0a`, custom domain attached |

`DocCode` blocks are focusable so scrollable code regions pass keyboard access checks on mobile.

## Upstream and license impact

- No upstream Onyx file changed.
- The Onyx FOSS MIT license and attribution remain in `LICENSES/` and `docs/upstream/`.
- The docs are an original adaptation from the public upstream documentation.
- No Enterprise code or Enterprise-only implementation was copied. Enterprise-only capabilities are labeled as boundaries.

## Remaining limits

- Kubernetes has not been validated by a Cognirva cluster pilot.
- Air-gapped installation and offline model preload are documented but not tested end to end.
- A coordinated full-stack restore is still not proven; individual PostgreSQL, OpenSearch, and object-store drills exist.
- The Compose reference stack is a single host and is not HA.
- Admin panel labels can change between releases; the docs describe the current release and the underlying concepts.
- The public docs are served at `/docs`; a separate docs host is not deployed.
- The in-app `docs.onyx.app` links on the Onyx app remain unchanged.

## Rollback

Revert this branch and redeploy the Worker. To roll back only the live docs, use the previous Worker version:

```bash
npx wrangler rollback 6b450cc3-e237-4b67-8b77-9dee40db4543 --name cognirva-site
```

The current version is the docs-added version; the previous version is the Signal site before the self-host pages.

## Next

1. Run a Kubernetes proof of concept against the chart.
2. Run an air-gapped install with a local model.
3. Run a coordinated full-stack restore into a clean host.
4. Publish a separate docs host and update the in-app documentation base URL.
