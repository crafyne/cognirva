# Staging Fixes: Craft Gating and CE Billing Calls

Date: 2026-11-27
Status: **Fixed and verified in unit, web, and compose staging tests.**
Branch: `cognirva/ee-remediation`
Upstream commits: `db1d197` plus `02df5f6` (this fix).

## Issues

1. `cleanup-idle-sandboxes` was scheduled even when Craft was disabled. With no
   Kubernetes configuration, the heavy worker logged `Failed to load Kubernetes
   configuration` every interval.
2. The admin sidebar called the Enterprise billing and license hooks on a
   Community deployment. The browser console logged 404s for
   `/api/admin/billing/billing-information` and `/api/license` on every admin
   page.

## Root causes

### Sandbox cleanup

`backend/onyx/background/celery/tasks/beat_schedule.py` added the cleanup entry
to `beat_task_templates` unconditionally. `ENABLE_CRAFT` was imported and used
for the runtime-reconciliation entry, but not for the cleanup entry.

### Billing and license

`useBillingInformation()` always selected the self-hosted billing URL when not
on cloud. `useLicense()` always selected `/api/license` when not on cloud.
Neither hook checked `EE_ENABLED`, which is the build-time flag for the paid
Enterprise routes. A Community backend does not register those routes.

## Changes

- `beat_schedule.py`: the cleanup template is appended only when `ENABLE_CRAFT`
  is true. Both the self-hosted schedule copy and the cloud generator read the
  same list, so both follow the flag.
- `useBillingInformation.ts`: the URL is `null` unless the deployment is cloud
  or `EE_ENABLED` is true.
- `useLicense.ts`: the URL is `null` unless the deployment is a self-hosted EE
  build.
- New tests:
  - `backend/tests/unit/onyx/background/celery/tasks/test_craft_beat_gating.py`
  - `web/src/hooks/useBillingInformation.test.ts`
  - `web/src/hooks/useLicense.test.ts`
- `web/src/lib/admin-sidebar-utils.test.ts`: two assertions still expected the
  removed EE Hook Extensions and Appearance & Theming pages. They now assert
  those entries are hidden. This was a pre-existing mismatch from the EE source
  removal, found when the full web suite was run.

Each regression test failed before its fix and passed after it.

## Tests

| Command | Result |
|---|---|
| Backend focused: `test_craft_beat_gating.py`, `test_port_wiring.py`, allowlist lint, expires lint | 56 passed |
| Backend full: `pytest -q tests/unit -n 4` | 17,538 passed, 25 skipped, 0 failed |
| Web focused: the two new hook tests | 2 passed |
| Web full: `jest --ci --maxWorkers=2` | 4,939 passed, 466 suites, 0 failed |
| Web typecheck | No type errors; 99.25% type coverage |
| `oxlint` and `oxfmt` on changed web files | Pass |
| Backend Celery allowlist and expires lint | Pass |

The first backend full run ran at the same time as the full Jest suite. Six
memory-sandbox tests in `onyx/tools/code_mode/test_sandbox.py` failed under that
CPU and memory contention. The file passed alone (104 passed), and the final
full run passed. A second full run had one `pytester` conftest import failure;
that test passed alone (2 passed), and the next full run passed. The final
result above is the uncontended run.

## Images

| Image | New ID |
|---|---|
| `cognirva-web:ee-remediation` | `sha256:99d58f64844ace0c1a51bedfe5f89ef24369bc8fd10e6dcb8922443b23fc0e46` |
| `cognirva-backend:ee-remediation` | `sha256:49cd298c770ec2ceb1c6ec6ce90e0850b87f18609a237987e958df2ae0746c5f` |
| `cognirva-model-server:ee-remediation` | `sha256:c8b1953e10704c5628c66ac6ebaec9bb5e0914dd1f6149ba34f66583228c2821` (unchanged) |

The web image was rebuilt later for Cognirva branding; the table above is the
image used for this report's tests. The current web image is in
`docs/delivery/2026-11-27-branding-auth.md`.

The web and backend SBOMs and Trivy reports were regenerated. Counts did not
change:

- Web: 57 HIGH, 0 critical, 7 fixable.
- Backend: 99 HIGH, 1 critical, 9 fixable.
- Model server: 61 HIGH, 0 critical, 8 fixable.

The `libxml2` critical has no fixed version. Release remains blocked.

## Post-fix staging verification

Stack restarted with the new images and the same synthetic corpus.

| Check | Result |
|---|---|
| Stack health | Web 200, API 200 |
| `ENABLE_CRAFT` | `False` |
| `cleanup_idle_sandboxes` scheduled | `False` |
| `reconcile_sandbox_runtimes` scheduled | `False` |
| Admin `/admin/documents/explorer` console errors | 0 |
| Billing and license 404s | Absent |
| Member search `annual leave` | `company-handbook.md` first |
| Member search `MERAPI-7731` | Restricted document absent |
| Admin search `MERAPI-7731` | Restricted document present |

Evidence: `docs/evidence/staging/post-fix-verification.txt`.

## Network hardening

The dev overlay published Postgres `5432`, Redis `6379`, OpenSearch `9200`, the
object store `9004`, the model server `9000`, and the API `8080` on `0.0.0.0`.
That is not acceptable on a shared staging host.

Added `deploy/staging/docker-compose.hardened.yml` after the dev overlay. It
resets the published ports for every infrastructure service and keeps only the
web entry point:

```text
nginx  127.0.0.1:3001->80/tcp
```

Verification:

- `docker port` returns no host mapping for API, Postgres, OpenSearch, Redis,
  object store, and the model servers.
- Host ports `5432`, `6379`, `9200`, `9004`, and `9000` are closed.
- `127.0.0.1:3001` is open; web and API health return 200.
- Member search and the private-document ACL still pass.

Host port `8080` is an unrelated local app (`Sixkey`), not a compose container.
The Onyx API container publishes no host port.

Evidence: `docs/evidence/staging/hardened-ports.txt`.

## Residuals

- The cleanup task body still exists and can be invoked manually. The schedule
  is gated; a manual invocation on a non-Craft deployment would still probe the
  sandbox runtime. No normal path does this.
- The CE admin sidebar still offers the upgrade/billing page. It now loads
  without 404s and shows the plan upsell. Removing the upsell is a product
  decision, not a bug fix.
- An Enterprise web build must set `NEXT_PUBLIC_ENABLE_PAID_EE_FEATURES=true`.
  Without it, the billing and license hooks skip their fetches by design.
- The dev overlay still publishes infrastructure ports when used alone. A shared
  host must also pass `deploy/staging/docker-compose.hardened.yml`.
- Integration, external-dependency, and E2E suites were not run.
- The open critical CVE and the missing image signing remain release blockers.

## Commands

```bash
# backend focused
docker run --rm --user root --entrypoint sh \
  -v "$PWD:/repo:ro" -w /repo/backend -e PYTHONPATH=/repo/backend \
  cognirva-backend:test \
  -c 'python -m pytest -q tests/unit/onyx/background/celery/tasks/test_craft_beat_gating.py tests/unit/onyx/background/celery/tasks/test_port_wiring.py tests/unit/lint/test_check_celery_task_allowlist.py tests/unit/lint/test_check_celery_task_expires.py -p no:cacheprovider'

# backend full
docker run --rm --user root --entrypoint sh \
  -v "$PWD:/repo:ro" -v "$PWD/../../test-results/tmp3:/hosttmp" \
  -w /repo/backend -e PYTHONPATH=/repo/backend cognirva-backend:test \
  -c 'python -m pytest -q tests/unit -p no:cacheprovider -n 4 --basetemp=/hosttmp/pytest-final2'

# web
cd web
bun run test -- --ci --maxWorkers=2 --silent
bun run types:check
./node_modules/.bin/oxlint <changed files>
./node_modules/.bin/oxfmt --check <changed files>
```
