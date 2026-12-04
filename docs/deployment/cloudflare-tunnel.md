# Cloudflare Tunnel for Cognirva Staging

Date: 2026-11-27
Canonical app URL: `https://demo-cognirva.crafyne.com`
Temporary alias: `https://cognirva.crafyne.com`
Status: **Live and verified. No Cloudflare Access policy yet.**

## Domain naming

The blueprint proposes `demo.cognirva.crafyne.com`. Cloudflare Universal SSL on
the Free plan covers `crafyne.com` and `*.crafyne.com`, not the second-level
`*.cognirva.crafyne.com`. A request to `demo.cognirva.crafyne.com` failed the
TLS handshake. The working app host is therefore the first-level
`demo-cognirva.crafyne.com`.

`cognirva.crafyne.com` remains a temporary alias for continuity. The blueprint
reserves it for the marketing site. Remove the alias once a marketing origin
exists, or buy a certificate that covers `*.cognirva.crafyne.com`.

## Why a tunnel

The staging compose stack binds nginx to `127.0.0.1:3001`. A Cloudflare Tunnel
gives remote testers a public HTTPS hostname without opening a port on the
laptop or router. `cloudflared` makes outbound connections only.

## Current Cloudflare objects

| Object | Value |
|---|---|
| Zone | `crafyne.com` (`71408473d4ad2ada4f5bf76a9c3b4135`) |
| Account | `3a4fa2a58ce1d87349849743500a7420` |
| Tunnel | `cognirva` (`6da224e5-c67b-4d07-aec8-fafb235d1513`) |
| Tunnel mode | Remotely managed (`config_src: cloudflare`) |
| Ingress | `demo-cognirva.crafyne.com` → `http://nginx:80`; `cognirva.crafyne.com` → `http://nginx:80` (temporary alias) |
| DNS | Two proxied CNAMEs to `6da224e5-c67b-4d07-aec8-fafb235d1513.cfargotunnel.com` |
| Connector | `onyx-cloudflared-1`, image `cloudflare/cloudflared:latest` |

DNS records:

| Name | Record ID | Purpose |
|---|---|---|
| `demo-cognirva.crafyne.com` | `5091fc1c78fe71094261efd96879fd08` | Canonical app |
| `cognirva.crafyne.com` | `2f713993b23e69c67d414183a08879e1` | Temporary alias until marketing exists |

The tunnel token is a secret. It lives in the untracked
`deployment/docker_compose/.env` as `TUNNEL_TOKEN`. Do not commit it.

## Start

From `upstream/onyx-foss/deployment/docker_compose`:

```bash
docker compose \
  -f docker-compose.yml \
  -f docker-compose.dev.yml \
  -f ../../../../deploy/staging/docker-compose.override.yml \
  -f ../../../../deploy/staging/docker-compose.hardened.yml \
  -f ../../../../deploy/staging/docker-compose.tunnel.yml \
  up -d --wait
```

Check the connector:

```bash
docker logs onyx-cloudflared-1 --tail 30
curl -I https://demo-cognirva.crafyne.com/
```

A healthy log contains four `Registered tunnel connection` lines and the remote
ingress configuration. `WEB_DOMAIN` in the compose `.env` is
`https://demo-cognirva.crafyne.com`.

## Protocol: HTTP/2

The staging network saw recurring QUIC datagram timeouts, which surfaced as
Cloudflare Error 1033. The connector therefore runs with
`--protocol http2`. The log shows `Initial protocol http2` and four
`Registered tunnel connection` lines with `protocol=http2`.

Remove the flag only if the path to Cloudflare is stable on QUIC. If 1033
returns, check nginx and `web_server` first; a stopped origin produces the same
page.

## Stop

Stop only the connector:

```bash
docker compose ... stop cloudflared
```

The domain returns Cloudflare 502 until the connector runs again. The rest of
the stack stays local.

## Rotate the token

1. Get a new token from the Zero Trust dashboard or the tunnel token API.
2. Replace `TUNNEL_TOKEN` in `deployment/docker_compose/.env`.
3. Recreate the connector:

```bash
docker compose ... up -d --force-recreate cloudflared
```

The old connector should disappear from the tunnel connections list.

## Verification

| Check | Result |
|---|---|
| `GET /` | 200, `server: cloudflare` |
| HSTS | `max-age=63072000; includeSubDomains; preload` |
| API health | 200 |
| Member and admin login | 204 |
| Chat, non-stream | 200 |
| Chat, stream | 200, NDJSON events received |
| File upload | 200 |
| Admin document page | 200 |
| Browser console | 0 errors |

Evidence: `docs/evidence/staging/cloudflare-domain.txt`.

## Security limits

- **No Cloudflare Access.** The app login is the only outer gate. Add an Access
  application before sharing the URL outside a trusted test group.
- **Self-registration is invite-only.** `invite_only_enabled=true` is set in
  Onyx. An admin must invite each tester email before registration succeeds.
  A non-invited signup returns `403`.
- **Auth rate limit.** The Onyx API limits auth requests to 20 per minute per
  client IP and User-Agent. A 25-request burst produced `20 x 400` and `5 x 429`.
  The API trusts proxy headers only because its port is closed and reachable
  only through nginx.
- **Synthetic data only.** No client data is in this deployment.
- **Upload size.** Cloudflare plan request-body limits can be lower than the
  app's 250 MB default. Test large uploads before promising that size.
- **Streaming.** SSE chat streams worked through the tunnel in the smoke test.
  Re-test after changing Cloudflare proxy settings.
- **Origin.** nginx stays on `127.0.0.1:3001`. The tunnel reaches it over the
  Docker network as `http://nginx:80`.

## Remove the permanent domain

1. Delete the DNS records `demo-cognirva.crafyne.com`
   (`5091fc1c78fe71094261efd96879fd08`) and `cognirva.crafyne.com`
   (`2f713993b23e69c67d414183a08879e1`) in zone `crafyne.com`.
2. Delete tunnel `cognirva` after stopping the connector.
3. Remove `cloudflared` from the staging compose invocation and remove
   `TUNNEL_TOKEN` from `.env`.

Deleting the DNS records first stops public traffic without waiting for the
connector to disconnect.
