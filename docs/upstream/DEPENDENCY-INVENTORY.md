# Dependency Inventory (FND-02 draft)

Status: **inventory counts only**. Per-package licenses and a real SBOM are still pending.
Pinned commit: `72bf856acf597b14db0561c3ff0a68f0e798c074`.

## Lockfiles and counts

| Ecosystem | File | Count | Method |
|---|---|---|---|
| Python | `uv.lock` | 464 packages | `grep -c '^\[\[package\]\]' uv.lock` |
| JavaScript | `bun.lock` | 331 package entries | package keys matching `"name": [` in the lockfile, workspace entries excluded |

The JavaScript count includes transitive dependencies for the web app, widget, and examples. The Python count includes backend, model server, and tooling groups from the uv workspace.

## Runtime images observed in compose

| Service | Image | Pinning |
|---|---|---|
| API, background, MCP, webhook | `onyxdotapp/onyx-backend:latest` by default | Not pinned by digest in default compose |
| Web | `onyxdotapp/onyx-web-server:latest` by default | Not pinned by digest |
| Model server | `onyxdotapp/onyx-model-server:latest` by default | Not pinned by digest |
| Code interpreter | `onyxdotapp/code-interpreter:0.4.10` | Tag only |
| PostgreSQL | `postgres:15.2-alpine` | Tag only |
| OpenSearch | `opensearchproject/opensearch:3.6.0` | Tag only |
| Redis | `redis:7.4-alpine` | Tag only |
| Nginx | `nginx:1.30.7-alpine` | Tag only |
| SeaweedFS | `chrislusf/seaweedfs:4.47` | Pinned by digest |
| MinIO variant | `onyxdotapp/minio:RELEASE.2025-07-23T15-54-02Z-cpuv1` | Pinned by digest |

## Known notable dependencies

Backend: FastAPI, SQLAlchemy, Alembic, Celery, OpenSearch client, boto3/aiobotocore, LiteLLM-related packages, model server stack, parsing and connector SDKs.

Frontend: Next.js 16.4.5, React 19.2.8, Radix primitives, TanStack Table, Motion, next-intl, Sentry, Tailwind, TipTap, jsPDF and PDF tooling.

The full lists live in the lockfiles. Do not treat this document as a substitute for them.

## Reproduce

```bash
cd upstream/onyx-foss
grep -c '^\[\[package\]\]' uv.lock
grep -cE '^\s+"[^"]+": \[' bun.lock
```

## SBOM and license scan plan

1. Build the exact release artifacts from the pinned tree.
2. Run Syft against the source tree and every image to produce CycloneDX JSON.
3. Run ScanCode or ORT against the source tree for license texts and obligations.
4. Reconcile results with `THIRD_PARTY_NOTICES.md`.
5. Block release on unknown licenses, unapproved copyleft, Enterprise artifacts, or missing notices.
6. Archive the SBOM, scan report, and approval with the release evidence.

None of these scans has run yet. Do not claim an SBOM exists.

## Open questions

- Which transitive Python packages carry copyleft or source-available terms?
- Do downloaded model weights have separate use restrictions?
- Do bundled fonts, sample documents, or icons carry separate licenses?
- Are upstream images built from the pinned MIT tree or from the open-core main repository?
