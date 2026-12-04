# Cognirva access request Worker

A small Cloudflare Worker that replaces open self-registration with a reviewed access request. It renders one email field, validates it, rate-limits by source and total volume, sends a notification to a fixed mailbox, and redirects to `/terkirim`.

## Configure

1. Open `wrangler.jsonc`.
2. Replace `access@example.com` with a verified destination and sender.
3. Replace the `routes` pattern and the `origin` constant in `worker.mjs` with your hostname.
4. Create or choose a Cloudflare Email Routing destination and sender domain.
5. Keep the recipient fixed. The requester's address is `replyTo` only; the Worker does not send mail to arbitrary addresses.

```bash
npx wrangler deploy
```

## Verify

```bash
node --test worker.test.mjs
curl -I https://<your-access-host>/
```

Submit a synthetic address. Confirm the notification arrives, the redirect is `/terkirim`, and a second request within the rate window returns `429`.

## Limits

- The requester's email is not verified. Review every request before inviting the account.
- The Worker does not create a Cognirva account, grant a role, or bypass Cloudflare Access.
- The notification mailbox is a single fixed destination. Changing it requires a deploy.
- Roll back with `npx wrangler rollback <version-id> --name cognirva-access-request`.
