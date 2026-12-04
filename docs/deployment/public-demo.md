# Public Cognirva demo

The proposed public hostname is `try-cognirva.crafyne.com`. It maps to a dedicated Cognirva deployment with its own Compose project, databases, object store, cache, model credentials, and Cloudflare Tunnel. The marketing page offers **Try Cognirva** once the public origin is ready. **Request a pilot** remains the contact path for private evaluations.

## Prepare the demo origin

Use a Linux Docker host available to the Crafyne operators. Check models and capacity on the chosen host with the synthetic corpus before opening registration. Build and sign the Cognirva images using the existing release workflow and patch stack, including patch 0017. Verify the signatures and review the scan for public exposure. The staging exception for libxml2 assumed invite-only registration, so use a separately reviewed public image set. Keep the existing staging Access application and ingress mapping.

1. Copy `deploy/public-demo/demo.env.example` to a private file, set mode `0600`, and fill in the verified image digests and independent secrets. Run the topology check and start the stack only against the demo Docker context.

   ```bash
   bash deploy/public-demo/compose.sh "$PUBLIC_DEMO_ENV" check
   bash deploy/public-demo/compose.sh "$PUBLIC_DEMO_ENV" start
   curl -fsS http://127.0.0.1:3210/nginx-health
   ```

2. Create a **separate remotely managed Tunnel** on the demo host. Route `try-cognirva.crafyne.com` to `http://127.0.0.1:3210` using host-mode cloudflared and store its token in the host secret store. Start with a temporary Access policy for that hostname restricted to demo operators. This gives the first-admin setup an HTTPS origin and keeps it unavailable to the public until activation checks pass. [Cloudflare Tunnel routing](https://developers.cloudflare.com/tunnel/concepts/routing/)
3. Create the first admin through the protected demo route and confirm role assignment. Seed the approved public files from `fixtures/synthetic-corpus/` using the admin File connector. Use the handbook, product guide, Indonesian guide, and security policy. Keep the restricted fixture private if it is needed for testing. Verify indexing and use a separate AI Gateway and model credential with a hard global spend cap. Do not bring private staging models, connectors, credentials, volumes, or backups into this project.

## Open self-service sign-up

1. Configure a **separate Google OAuth web client** for the demo. Register the exact HTTPS redirect URI displayed by Cognirva for the provider. Configure the provider with access for external users and verify a regular, uninvited Google account can sign in. After confirming the demo admin also has Google access and an operator recovery path, disable password sign-up and password login in the demo's security settings. [Google OAuth credentials](https://developers.google.com/workspace/guides/create-credentials)
2. Set `invite_only_enabled=false` and `anonymous_user_enabled=false` in the **demo**. Verify new sessions are ordinary members, API routes still require authorization, a member cannot access the admin area or another user's chat, and account creation does not grant pilot access. User project and chat attachment uploads are blocked by the public-demo profile. The demo should keep resource-trusting integrations and paid optional model routes disabled, including user-supplied providers, scheduled generation, web retrieval, image generation, and voice. Confirm their documented controls with a normal member before releasing.
3. Test model usage with two separate accounts. Patch 0017 counts outbound model requests made through the LiteLLM completion path, including title generation and agent iterations. It uses authenticated account IDs and an atomic cache counter that resets at 00:00 UTC, with a separate small pool for system calls. It does not count user messages or reserve tokens. Use the separate Gateway cap as the global limit. If the main chat path gets misattributed to the system pool, stop rollout and correct the context propagation.
4. Remove the temporary Access rule for the public demo hostname only once the separate demo is verified. If account-wide Access protection is enabled, scope the exemption to this hostname and confirm both existing Cognirva hosts still redirect to Access. Check external sign-in, chat, one synthetic citation, per-account throttling, logout, and private staging from an unauthenticated browser.
5. Build and deploy the website with `NEXT_PUBLIC_COGNIRVA_DEMO_READY=true` only after the smoke test. Keep the site rollout and the D1 pilot form migration coordinated. Record an owner for data retention, login abuse, model spending, and rollback.

## Rollback

Remove the website environment flag on the next build or roll back to the previous Worker version. Restore the demo-only Access policy or remove the demo Tunnel route to stop public traffic immediately. Stop the dedicated project with `bash deploy/public-demo/compose.sh "$PUBLIC_DEMO_ENV" stop`. The stop command retains demo volumes for review and leaves staging isolated.
