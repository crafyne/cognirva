# Cognirva login-link Worker

Adds a **Request Access** link to the Cognirva sign-in page without changing the Onyx authentication flow. The Worker proxies the existing origin, injects a small stylesheet and script into the login HTML, and serves the script from `/auth/login/request-access.js`.

## Configure

1. Replace `cognirva.crafyne.com` in `wrangler.jsonc` and `worker.mjs` with your app hostname.
2. Replace the access URL in `worker.mjs` with your access-request host.
3. Keep the route patterns narrow: `/` and `/auth/login*`.
4. Deploy:

```bash
npx wrangler deploy
```

## Verify

Open the login page. The link should appear inside the login card, keep the page keyboard navigable, and point to the access-request host. Sign-in must still reach the original application.

## Limits

- This Worker changes presentation only. It does not authenticate users or grant access.
- The injected script assumes the auth page contains `.cognirva-auth-card`. If the upstream markup changes, update the selector and re-test.
- Roll back with `npx wrangler rollback <version-id> --name cognirva-login-request-link`.
