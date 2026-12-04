# Cloudflare Tunnel Uses HTTP/2

Date: 2026-11-28
Status: **Changed, deployed, and verified.**
Scope: the staging `cloudflared` connector

## Problem

The public host intermittently returned Cloudflare **Error 1033** (Tunnel
error). The connector logged repeated QUIC failures:

```
datagram manager error: timeout: no recent network activity
accept stream listener error: failed to accept QUIC stream: timeout
```

The connector reconnected, but the window produced 1033 for visitors.

## Fix

`deploy/staging/docker-compose.tunnel.yml` now starts the connector with:

```yaml
command: tunnel --no-autoupdate run --protocol http2 --token ${TUNNEL_TOKEN}
```

HTTP/2 uses the same outbound tunnel over TCP and does not depend on QUIC
datagrams. No app or tunnel ingress change.

## Verification

| Check | Result |
|---|---|
| Connector precheck | `HTTP/2 connection successful`; suggested protocol `http2` |
| Registered connections | 4 connections, all `protocol=http2` |
| Public host, 20 requests over one minute | `200` x 20 |
| `/api/health` | `200` |
| Tunnel timeout/termination errors after switch | None; one client-aborted request logged `context canceled` |
| Container command | `tunnel --no-autoupdate run --protocol http2 --token ...` |

The first two requests after recreating the connector returned `502` while
nginx and the web server finished starting. Both returned `200` immediately
after.

## Rollback

Remove `--protocol http2` and recreate `cloudflared`. QUIC may resume the
timeouts on this network.

## Remaining risks

- HTTP/2 can add latency versus QUIC on a healthy path, but it is stable here.
- The connector still has no healthcheck; monitor `Registered tunnel
  connection` and Cloudflare 1033 after host reboots.
- Error 1033 can also come from the origin being down. Check `nginx` and
  `web_server` before changing the protocol again.
