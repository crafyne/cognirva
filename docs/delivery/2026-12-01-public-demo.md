# Public Cognirva demo preparation

Last verified: 2026-12-03
Status: prepared and reviewed locally; no demo host, DNS record, Tunnel, OAuth client, or production deployment was created.

## Scope

Prepare a dedicated, synthetic public demo with self-service Google sign-in, its own storage and model budget, and a separate marketing CTA. The private pilot and staging domains retain their existing Cloudflare Access policy.

## Status and acceptance

- Cloudflare inspection confirmed `cognirva.crafyne.com` and `demo-cognirva.crafyne.com` are in the same existing staging Access application. Its existing tunnel reported healthy. There is no DNS record for `try-cognirva.crafyne.com`. No Cloudflare settings or resources were changed.
- An isolated Compose preflight passed for the named project, separate volumes, required secrets, image digest references, and loopback-only ingress. Real runtime startup is blocked. Colima's Docker socket denied access and the default Docker socket was absent. The health endpoint on port 3210 did not respond.
- The trial path, first administrator, OAuth sign-in, member restrictions, corpus indexing, real cache enforcement and private staging retest still require an isolated running origin. The public CTA is disabled by default and no live version was deployed.

## Files and compatibility

- `deploy/public-demo/` adds the Compose overlay, sample environment file and startup wrapper. The wrapper extracts only tracked deployment files from the pinned Onyx commit. It does not read the existing staging environment.
- `patches/0017-public-demo-model-quota.patch` adds independent demo-only gating at the LiteLLM completion boundary and blocks personal file uploads through the project upload endpoint. Paid feature exposure requires a member-level check on the deployed backend. Staging behavior is preserved when the demo quota setting is absent. No Enterprise implementation or dependency was added.
- The website hero shows **Try Cognirva** only when `NEXT_PUBLIC_COGNIRVA_DEMO_READY=true` is set for the build. The separate **Request a pilot** link remains available. No site or Onyx database schema migration is needed for this change.
- [Public demo rollout](../deployment/public-demo.md) documents bootstrap, launch, and rollback. Preserve the private staging routes and disable the public CTA and tunnel independently during rollback.

## Verification

| Check | Result |
|---|---|
| Website tests | 43 passed. Both CTA states and the live-target URL are covered. |
| TypeScript and lint on touched frontend files | Passed. |
| vinext build, default | Passed. The generated bundle contains the pilot intake and the CTA is absent. |
| vinext build with `NEXT_PUBLIC_COGNIRVA_DEMO_READY=true` | Passed. The generated bundle contains the enabled CTA and the public demo URL. |
| Playwright | 13 passed. Public routes pass axe and reflow at 1440, 1024, 768, and 390 px. The CTA-enabled visual state is covered by the component test and build, not by a separate browser session. |
| Access-request Worker | 4 node tests passed for rendering, fixed recipient, malformed input, cross-site origin, rate limiting, and email failure. |
| Login-link Worker | `node --check` passed. No live Access login page was tested. |
| Compose wrapper | `bash -n` passed. The synthetic preflight from the previous run was not repeated; runtime startup still needs an isolated Docker host and a private env file. |
| Patch 0017 | `git apply --check` passed against the pristine pinned tree. |
| Branch creation | The working changes are ready to commit. |

The public rollout also needs a new signed image set reviewed for public exposure, a Google OAuth provider for the dedicated demo, and a separate AI Gateway spend cap. The existing invite-only staging CVE exception does not establish approval for public exposure.
