# Staging Run: Compose Stack with Synthetic Corpus

Date: 2026-11-27
Status: **Partial staging smoke passed. The first-run gating and billing findings were fixed and reverified. Not a production-readiness or model-quality claim.**
Branch: `cognirva/ee-remediation`
Upstream commits: `1102b8e` (EE boundary removal), `1fbf07f` (test cleanup and Office MIME fix), `db1d197` (model server MIT license), `02df5f6` (Craft gating and CE billing fixes), `3293e1e` (Cognirva branding), `3d3e67e` (Frosted workspace shell).
Host: macOS, Colima 0.10.3, 4 CPU, 10 GiB RAM, aarch64.
Deployment: `deployment/docker_compose` with `docker-compose.dev.yml` and a local staging override.

## Images

| Image | Image ID | Size |
|---|---|---|
| `cognirva-web:ee-remediation` | `sha256:99d58f64844ace0c1a51bedfe5f89ef24369bc8fd10e6dcb8922443b23fc0e46` | 124 MB |
| `cognirva-backend:ee-remediation` | `sha256:49cd298c770ec2ceb1c6ec6ce90e0850b87f18609a237987e958df2ae0746c5f` | 682 MB |
| `cognirva-model-server:ee-remediation` | `sha256:c8b1953e10704c5628c66ac6ebaec9bb5e0914dd1f6149ba34f66583228c2821` | 467 MB |

The web image was rebuilt later for the Cognirva branding increment. The current
web image is recorded in `docs/delivery/2026-11-27-branding-auth.md`.

The model server image now contains `/app/LICENSE`. It previously did not. That was a real license-notice gap in the upstream model server Dockerfile, fixed in this branch.

The runtime containers report `importlib.util.find_spec("ee") is None`. No `ee` directory exists under `/app`.

## Synthetic corpus

Five Markdown files, all marked as synthetic test data:

- `company-handbook.md`
- `security-policy.md`
- `product-guide.md`
- `panduan-id.md`
- `restricted-compensation.md` (private connector; internal marker `MERAPI-7731`)

The first four were indexed through a public file connector. The restricted file was indexed through a private connector.

Index result:

- OpenSearch chunks: 5
- Postgres documents: 5
- Connector-credential pairs: 3

## Checks

| Check | Result | Evidence |
|---|---|---|
| Web root | 200 | `docs/evidence/staging/stack-status.txt` |
| API health | 200 | `/api/health` |
| Admin login | 204, session cookie | manual browser and API |
| Member login | 204, non-admin permissions | manual browser and API |
| First user is admin | yes | `/api/me` effective permissions include `admin` |
| File upload | 5 files accepted | `docs/evidence/staging/api/` |
| Connector creation | public and private pairs created | cc pairs 2 and 3 |
| Indexing | 5 documents searchable | Document Explorer screenshot |
| Admin search for `annual leave` | `company-handbook.md` ranked first | `docs/evidence/staging/api/` |
| Member search for `annual leave` | `company-handbook.md` ranked first | `docs/evidence/staging/api/member-search-annual-leave.json` |
| Member search for `MERAPI-7731` | restricted document absent; four public documents returned | `docs/evidence/staging/api/member-search-restricted-marker.json` |
| Admin search for `MERAPI-7731` | restricted document returned | `docs/evidence/staging/api/admin-search-restricted-marker.json` |
| Chat with local Ollama | `internal_search` tool executed | `docs/evidence/staging/api/chat-ollama-tool-call.json` |
| Answer quality with local Ollama | **failed** | Qwen2.5 1.5B answered "10 days" from `security-policy.md`; the correct fact is 18 days in `company-handbook.md` |
| Citation rendering | passed with a deterministic mock | `docs/evidence/staging/api/chat-citation-mock.json` |
| Citation source panel | opens `security-policy.md` | `docs/evidence/staging/citation-source-panel.jpeg` |
| EE package in runtime | absent | `find_spec("ee")` is `None` in API, background, and model server |

### Citation result, precisely

The deterministic mock returned `Employees receive 18 annual leave days per year [[1]]`. Onyx produced:

```json
{
  "answer": "Employees receive 18 annual leave days per year [[1]]().",
  "citation_info": [
    {
      "type": "citation_info",
      "citation_number": 1,
      "document_id": "FILE_CONNECTOR__06a1e773-a02a-463f-a070-40b34fbd284d"
    }
  ],
  "top_documents": ["security-policy.md"]
}
```

This proves the citation processor and the UI citation chip work. It does **not** prove factual grounding. The mock ran in a session whose top document was `security-policy.md`, so `[[1]]` resolves to that document. The correct annual-leave fact lives in `company-handbook.md`.

The local Ollama run proves the internal-search tool is wired and executes. It does **not** prove answer quality. Qwen2.5 1.5B is too small for reliable tool arguments and citation markers. A production acceptance run needs an approved model with a grounding evaluation.

## Post-fix reverification

The environment findings were fixed after the first run:

- `cleanup-idle-sandboxes` is now appended to the beat templates only when
  `ENABLE_CRAFT` is true.
- The billing and license hooks now skip their EE-only URLs on a Community
  build.
- The hardened compose overlay closes the infrastructure host ports.

The stack was rebuilt and restarted from the same synthetic data. Results:

| Check | Result |
|---|---|
| `ENABLE_CRAFT` | `False` |
| `cleanup_idle_sandboxes` scheduled | `False` |
| `reconcile_sandbox_runtimes` scheduled | `False` |
| Admin documents page console errors | 0 |
| Billing and license 404s | Absent |
| Infrastructure host ports | Closed; only `127.0.0.1:3001` |
| Member search and admin-only document | Still correct |

See `docs/delivery/2026-11-27-staging-fixes.md` and
`docs/evidence/staging/post-fix-verification.txt`.

## Public test domain

A permanent Cloudflare Tunnel exposes the stack at
`https://demo-cognirva.crafyne.com`. The tunnel is `cognirva`
(`6da224e5-c67b-4d07-aec8-fafb235d1513`), remotely managed, with ingress
`demo-cognirva.crafyne.com` → `http://nginx:80`. `cognirva.crafyne.com` remains
a temporary alias until the marketing site exists.

The blueprint hostname `demo.cognirva.crafyne.com` is not usable with
Cloudflare Universal SSL on the Free plan because it is a second-level
subdomain. The first-level `demo-cognirva.crafyne.com` works and has a valid
certificate.

`WEB_DOMAIN` is set to `https://demo-cognirva.crafyne.com`. Verified through the
canonical hostname:

| Check | Result |
|---|---|
| Web and API | 200 |
| Member and admin login | 204 |
| Chat, non-stream and stream | 200 |
| File upload | 200 |
| Admin document page | 200 |
| Browser console | 0 errors |

The canonical host now serves Cognirva branding, a frosted auth card, and the
first Frosted workspace shell surfaces. See
`docs/delivery/2026-11-27-branding-auth.md`.

The domain has no Cloudflare Access policy and self-registration is enabled.
Keep the URL inside the trusted test group until one of those is added.

Setup and removal: `docs/deployment/cloudflare-tunnel.md`.
Evidence: `docs/evidence/staging/cloudflare-domain.txt`.

## Environment findings

1. **OpenSearch OOM.** The upstream compose sets a 2 GiB OpenSearch heap. The 10 GiB Colima VM OOM-killed the container while migrations and Celery workers were starting. The staging override lowers the heap to 1 GiB. Production sizing must be validated against the real workload.
2. **Celery worker count.** The stock background container starts nine Celery workers plus Slack and Discord bots, using about 3.3 GiB before any indexing. The staging run stopped the heavy, conversion, monitoring, scheduled-task, user-file, Slack, and Discord programs. Indexing, search, and chat still worked.
3. **Sandbox cleanup with Craft off.** Fixed. The beat schedule now adds
   `cleanup_idle_sandboxes` only when `ENABLE_CRAFT` is true. The first run
   logged `Failed to load Kubernetes configuration` because the entry was
   unconditional.
4. **Enterprise billing calls.** Fixed. The admin UI no longer requests
   `/api/admin/billing/billing-information` or `/api/license` on a Community
   build. The first run logged 404s on every admin page.
5. **Exposed host ports.** Fixed. The hardened staging overlay resets the
   published ports for Postgres, Redis, OpenSearch, object store, model servers,
   and the API. Only nginx is published, on `127.0.0.1:3001`. The dev overlay
   alone still exposes them and must not be used on a shared host.
6. **Local model quality.** Qwen2.5 1.5B produced a wrong answer and ignored the requested citation marker. The mock was required to test the citation path deterministically.

## Security posture

- Synthetic fixtures only. No client data.
- Basic auth with generated local passwords. Credentials live in the gitignored `test-results/` directory and are not committed.
- TLS terminates at Cloudflare for `cognirva.crafyne.com`. The origin nginx is HTTP inside the private Docker network and is published only on loopback.
- No Cloudflare Access policy. The app login is the only gate, and self-registration is enabled.
- The infrastructure ports are closed on the host; the tunnel is the only public path.
- No image signing, registry digest, or Cosign attestation yet.
- SBOM and vulnerability counts are in `docs/delivery/2026-11-27-security-artifacts.md`.
- One critical `libxml2` CVE still has no fixed version. Release remains blocked.

## Commands used

```bash
# from deployment/docker_compose
docker compose -f docker-compose.yml -f docker-compose.dev.yml \
  -f ../../../../deploy/staging/docker-compose.override.yml \
  up -d --wait --wait-timeout 900 \
  relational_db opensearch cache object-store inference_model_server \
  indexing_model_server api_server background web_server mcp_server \
  webhook_server nginx

# unit suite, for reference
docker run --rm --user root --entrypoint sh \
  -v "$PWD:/repo:ro" -v "$PWD/../../test-results/tmp2:/hosttmp" \
  -w /repo/backend -e PYTHONPATH=/repo/backend cognirva-backend:test \
  -c 'python -m pytest -q tests/unit -p no:cacheprovider -n 4 --basetemp=/hosttmp/pytest'
```

The unit suite result before the staging fixes is in `docs/delivery/2026-11-27-test-suite-cleanup.md` (17,537 passed, 25 skipped). After the fixes, the suite passed 17,538 tests; see `docs/delivery/2026-11-27-staging-fixes.md`.

## Retrieval baseline

The first retrieval-only RAG baseline ran against this deployment:

| Metric | Value |
|---|---|
| Cases | 19 |
| Graded retrieval cases | 17 |
| Recall@1 | 94.12% |
| Recall@3 / @10 | 100% |
| MRR | 0.9706 |
| ACL leaks | 0 |

This measures document retrieval, not answer correctness or citation accuracy.
See `docs/evidence/rag/baseline.md`.

## Gemma 4 on Cloudflare Workers AI

A Worker proxy exposes Gemma 4 (`@cf/google/gemma-4-26b-a4b-it`) as an
OpenAI-compatible provider. The proxy disables thinking by default and keeps the
Cloudflare account credential in the `AI` binding.

Verified through Onyx:

- Simple chat returned `OK`.
- Internal search was called for the annual-leave question.
- The answer was 18 working days per calendar year.
- Two citations resolved to `company-handbook.md` and `panduan-id.md`.
- The citation chip opened the handbook.
- Streaming returned `message_delta` and `citation_info` packets.
- A streaming hotel-cap question answered `IDR 1,200,000` with a citation.

This is one grounded-answer smoke, not a full answer-level evaluation. See
`docs/deployment/cloudflare-gemma4.md` and
`docs/evidence/staging/gemma4-verification.txt`.

The separate 14-case answer baseline passed 100% for answer, citation,
groundedness, and abstention, with 0 ACL leaks. It is still a small synthetic
set and forces internal search. See `docs/evidence/rag/answer-baseline.md`.

## ACL negative checks

An 18-check live run covered connector file bytes, private preview, admin
routes, exports, chat ownership, revocation, search, and sharing:

- 0 failures, 0 warnings.
- Private connector file: member 404, admin 200.
- Private preview: member 404.
- Unshared admin chat: member 403.
- Public share of a chat that cites a restricted document: 400.
- Public share of a chat with only public citations: 200.
- Member shared view: only public sources; no restricted title, blurb, or packet.
- Revoked shared chat: member 403.
- Admin connector and upload: member 403.
- Usage export: 403; log export: 404.
- Member search for `MERAPI-7731`: four public documents only.

The read path also follows a later ACL change. In a manual test, the public
connector was temporarily made private after a chat was shared. The member then
received `404` for a public corpus file and a `200` shared view with empty
`context_docs`, no citations, and no source documents in `packets`. The
connector was restored to public afterwards.

See `docs/evidence/rag/acl-negative.md`.

## What this run does not prove

- No integration, external-dependency, or daily suite was run.
- No production-like TLS, SSO, invite flow, backup/restore, or upgrade path was tested.
- No real model produced a correct grounded answer with citations.
- No concurrent load, rate limit, or multi-tenant isolation test was run.
- No security review or legal review was completed.

## Next actions

1. Re-run with a stronger approved model and a small grounding rubric: correct fact, correct citation, no uncited claim.
2. Run the compose stack on a host with enough RAM for the stock worker set and a 2 GiB OpenSearch heap, or document a supported reduced profile.
3. Run the integration and external-dependency suites with staging services.
4. Sign images and SBOMs after the registry push.
5. Resolve or formally accept `CVE-2026-6653` before any release.
