# Cognirva documentation

Start with the root [`README.md`](../README.md) for the repository map and the fastest deployment path.

## Deployment

| Guide | Use it for |
|---|---|
| [`deployment/cloudflare-site.md`](deployment/cloudflare-site.md) | Signal site, docs, pilot D1 intake, custom domain, verification, rollback |
| [`deployment/pilot-intake.md`](deployment/pilot-intake.md) | Pilot request schema, retries, rate limits, review, retention |
| [`deployment/local-docker.md`](deployment/local-docker.md) | Local Onyx staging stack with synthetic fixtures |
| [`deployment/public-demo.md`](deployment/public-demo.md) | Isolated public demo, Google OAuth, model quota, Tunnel, rollback |
| [`deployment/clean-host-recovery.md`](deployment/clean-host-recovery.md) | Coordinated PostgreSQL, OpenSearch, and object-store restore drill |
| [`deployment/backup-restore.md`](deployment/backup-restore.md) | PostgreSQL backup and restore |
| [`deployment/opensearch-snapshot.md`](deployment/opensearch-snapshot.md) | OpenSearch snapshot and restore |
| [`deployment/object-store-backup-restore.md`](deployment/object-store-backup-restore.md) | SeaweedFS cold backup and restore |
| [`deployment/demo-access-and-budget.md`](deployment/demo-access-and-budget.md) | Invite-only staging access and model budget |
| [`deployment/cloudflare-tunnel.md`](deployment/cloudflare-tunnel.md) | Private staging ingress |
| [`deployment/cloudflare-gemma4.md`](deployment/cloudflare-gemma4.md) | Workers AI Gemma route |

## Product and security

- [`blueprint/`](blueprint): master blueprint and traceability.
- [`security/threat-model.md`](security/threat-model.md): threats, residual risks, owners.
- [`security/authorization-map.md`](security/authorization-map.md): high-risk routes and tests.
- [`upstream/UPSTREAM.md`](upstream/UPSTREAM.md): pinned upstream facts.
- [`upstream/LICENSE-AUDIT.md`](upstream/LICENSE-AUDIT.md): Enterprise boundary and release gates.

## Evidence and delivery

- [`delivery/`](delivery): dated delivery records with commands, results, limits, and rollback.
- [`evidence/`](evidence): screenshots and sanitized test evidence.
- [`architecture/ADR/`](architecture/ADR): architecture decisions.
- [`superpowers/specs/`](superpowers/specs) and [`superpowers/plans/`](superpowers/plans): approved design and implementation notes.

## Self-host guide

The product documentation is also rendered by the Signal app at `/docs/self-host`. The source lives in [`apps/demo/src/app/(marketing)/docs/self-host/`](../apps/demo/src/app/(marketing)/docs/self-host/). It covers requirements, Docker Compose, configuration, identity, operations, backups, Kubernetes, security, and troubleshooting.
