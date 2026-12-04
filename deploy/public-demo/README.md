# Public demo deployment

The public demo is a separate Cognirva deployment on its own Linux Docker host. It must not share the private staging database, object store, model credentials, volumes, Tunnel, or Cloudflare Access policy.

## Prepare

```bash
cp demo.env.example /secure/cognirva-public-demo.env
chmod 600 /secure/cognirva-public-demo.env
```

Fill in signed image digests and independent secrets. Then run the topology preflight and start:

```bash
bash compose.sh /secure/cognirva-public-demo.env check
bash compose.sh /secure/cognirva-public-demo.env start
curl -fsS http://127.0.0.1:3210/nginx-health
```

The overlay uses the pinned upstream Compose file, replaces build contexts with signed images, publishes only loopback port `3210`, and keeps PostgreSQL, OpenSearch, Redis, and object storage private.

## Launch gate

Do not expose the host until the full checklist in [`../../docs/deployment/public-demo.md`](../../docs/deployment/public-demo.md) is complete, including:

- separate Google OAuth client and external-user sign-in test;
- member-level authorization and upload restrictions;
- per-account model quota and AI Gateway spend cap;
- separate Tunnel and temporary Access policy;
- private staging retest;
- license and vulnerability review for public exposure.

## Stop

```bash
bash compose.sh /secure/cognirva-public-demo.env stop
```

The stop command retains volumes for review. Remove the demo Tunnel route and restore the demo-only Access policy before stopping the origin.
