# Local Docker Environment

Date: 2026-11-27
Host: macOS 27.0.1, arm64, 16 GB RAM

## Installed

| Component | Version |
|---|---|
| Colima | 0.10.3 |
| Docker CLI | 29.10.1 |
| Docker server | 29.5.2 |
| Compose | 5.8.0 |
| Buildx | 0.39.1 |
| Lima | 2.3.0 |

## VM profile

| Resource | Value |
|---|---|
| VM type | `vz` |
| CPU | 4 |
| Memory | 10 GiB |
| Disk | 60 GiB |
| Runtime | Docker |
| Context | `colima` |

Verify:

```bash
export PATH="/opt/homebrew/bin:$PATH"
colima status
docker info --format 'server={{.ServerVersion}} cpus={{.NCPU}} mem={{.MemTotal}}'
docker run --rm hello-world
```

Compose validation from the pinned tree:

```bash
cd upstream/onyx-foss/deployment/docker_compose
docker compose config --quiet
```

Result: passed on 2026-11-27. This validates interpolation and schema only. It does not build or run the stack.

## Constraints

- 8 GiB for the VM is workable for small services. The web build ran out of memory during TypeScript at 8 GiB; the VM is now 10 GiB. The full Onyx stack with OpenSearch, model servers, workers, and application containers is tight: the 1 GiB OpenSearch heap was OOM-killed 40 times under the full worker set. Staging now uses a 512 MiB heap for the five-document corpus and a reduced worker profile; the indexing model server is running again. See `docs/delivery/2026-11-28-staging-performance.md`. Use remote staging for full-stack tests.
- Colima starts on demand. After a host reboot, run `colima start`.
- The Docker context `colima` is active. Do not point it at a production daemon.
- No images have been built from the upstream tree. The remediation branch is the only source of the EE-free images.

## Long-build workaround

The daemon's embedded BuildKit failed on builds longer than roughly 30 seconds with:

```text
session healthcheck failed fatally: Unavailable: connection error: ... only one connection allowed
```

The build was moved to a BuildKit container driver:

```bash
docker buildx create --name cbuild --driver docker-container --use
docker buildx inspect --bootstrap
docker buildx build --builder cbuild --load -f web/Dockerfile -t cognirva-web:ee-remediation web
docker buildx build --builder cbuild --load --target runtime -f backend/Dockerfile -t cognirva-backend:ee-remediation backend
```

This is a local environment workaround. CI should use a builder that is known to be stable and record the builder version.

## Next

1. Remediate the Enterprise boundary in `cognirva-core`.
2. Build from source with pinned base images.
3. Run the minimal stack with a synthetic corpus.
4. Record image digests and an SBOM.
