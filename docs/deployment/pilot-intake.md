# Pilot intake and invited access

The public site offers two paths. **Request a pilot** collects a contact and use case. **Open Cognirva** sends invited testers directly to the existing app, where Cloudflare Access and Cognirva roles still apply. The form does not grant access or pass form values to the app.

The site Worker writes accepted requests to its private Cloudflare D1 database. It acknowledges storage with a reference, enforces an edge rate limit, and deduplicates retries with the same reference and fields. Crafyne reviews the submissions in D1 with authorized account access. There is no public read endpoint or automatic email. The synthetic workspace and Onyx deployment have no access to D1.

## Isolated verification

Use a synthetic name, email, company and description. Run these commands from `apps/demo` with the site's existing Cloudflare CLI. Look up the local D1 UUID returned by the first command and assign it to `PILOT_STAGING_DB_UUID`.

```bash
npx cf d1 list --local
npx cf d1 migrations apply "$PILOT_STAGING_DB_UUID" --local --dir migrations
npm run dev:vinext
```

Open `/pilot` on the local server and submit. Check the confirmation reference and repeat the equivalent HTTP request with the same idempotency key. Verify only one row exists. Use the browser once at a desktop width and once at a mobile width. Make sure the invited link goes to `https://cognirva.crafyne.com/` and verify the invite boundary separately through an authorized staging session. Plain `next dev` can render the site and run mocked browser tests. The intake responds with `503` there because Worker bindings are absent.

## Approved rollout

1. Confirm the privacy notice, retention period, and who will review submissions. The project requires explicit approval for production writes. Create a separate staging database for synthetic tests when deploying a remote test Worker.
2. With approval, provision the production database named `cognirva-pilot-requests` with `npx cf d1 create --name cognirva-pilot-requests`. Use its UUID as `PILOT_DB_UUID`, then run `npx cf d1 migrations apply "$PILOT_DB_UUID" --dir migrations`. Confirm the Worker binds this database and the configured rate limiter before deploying the website.
3. Deploy the website with its existing deployment command. Send an approved synthetic canary and verify that one record appears. Remove the canary according to the team's test-data policy.
4. Use the private D1 console to review recent requests with least-privilege Cloudflare access. `SELECT id, created_at FROM pilot_requests ORDER BY created_at DESC LIMIT 25` checks intake without printing contact details. Review the actual submission only when assigned. Apply the approved deletion schedule in D1 and account for backup retention.

## Rollback

Roll back the website Worker to the previous known-good version. Preserve the D1 database and its migration history so already-received requests remain available to authorized operators. No Onyx migration or app deployment is required.
