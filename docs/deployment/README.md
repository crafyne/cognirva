# Deployment guides

Use the first guide for the Cloudflare-hosted Signal site. Use the self-host guide for the full Onyx FOSS + Cognirva product.

| Guide | Status | Notes |
|---|---|---|
| [`cloudflare-site.md`](cloudflare-site.md) | Live, D1 intake pending | Signal site, docs, pilot form, custom domain, rollback |
| [`pilot-intake.md`](pilot-intake.md) | Prepared, not deployed | D1 schema, rate limit, retry, review, retention |
| [`public-demo.md`](public-demo.md) | Prepared, not deployed | Separate host, Compose, Google OAuth, model quota, Tunnel |
| [`local-docker.md`](local-docker.md) | Verified locally | Synthetic staging stack |
| [`clean-host-recovery.md`](clean-host-recovery.md) | Artifact check passed; drill pending | Coordinated restore on a fresh Linux VM |
| [`backup-restore.md`](backup-restore.md) | PostgreSQL drill passed | Database only |
| [`opensearch-snapshot.md`](opensearch-snapshot.md) | Single-node drill passed | Not a clean-host restore |
| [`object-store-backup-restore.md`](object-store-backup-restore.md) | Cold restore drill passed | SeaweedFS files |
| [`demo-access-and-budget.md`](demo-access-and-budget.md) | Staging verified | Invite-only access and model budget |
| [`cloudflare-tunnel.md`](cloudflare-tunnel.md) | Live staging ingress | Private test host |
| [`cloudflare-gemma4.md`](cloudflare-gemma4.md) | Verified | Workers AI Gemma route |

The rendered self-host guide starts at `/docs/self-host` on the Signal site. Source: `apps/demo/src/app/(marketing)/docs/self-host/`.

## Access workers

- [`../../deploy/cloudflare/cognirva-access/README.md`](../../deploy/cloudflare/cognirva-access/README.md): reviewed access-request form, fixed mailbox, rate limits.
- [`../../deploy/cloudflare/cognirva-login/README.md`](../../deploy/cloudflare/cognirva-login/README.md): inject the **Request Access** link into the sign-in page.
- [`../../deploy/public-demo/README.md`](../../deploy/public-demo/README.md): isolated public demo topology and launch gate.

Do not deploy the public demo or enable the `Try Cognirva` CTA until the checklist in `public-demo.md` and the license/vulnerability gates in `../upstream/LICENSE-AUDIT.md` are complete.
