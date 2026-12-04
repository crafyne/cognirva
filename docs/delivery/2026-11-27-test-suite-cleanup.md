# Test Suite Cleanup

Date: 2026-11-27
Branch: `cognirva/ee-remediation`
Commit: `1fbf07f` on top of `1102b8e`
Base: `72bf856acf597b14db0561c3ff0a68f0e798c074`

## Removed

- 136 test files deleted:
  - 131 of the 132 files in `docs/upstream/ee-test-removal-list.txt` were deleted. The list also contained `tests/unit/onyx/db/conftest.py`, which was restored with CE-only fixtures instead.
  - 5 additional EE-boundary or EE-script tests:
    - `tests/unit/onyx/connectors/microsoft_utils/test_microsoft_utils_import_direction.py`
    - `tests/unit/onyx/connectors/test_source_operation_coverage.py`
    - `tests/unit/onyx/connectors/test_source_operation_import_fence.py`
    - `tests/unit/onyx/server/test_route_contract.py`
    - `tests/unit/scripts/test_seed_dev_license_cache.py`
- 2 EE-only test functions removed from otherwise useful files:
  - Box web-link EE access test.
  - EE scoped-directory test in user management.
- `tests/unit/onyx/db/conftest.py` restored with CE-only fixtures (`mock_db_session`, `model_attrs`). The EE SCIM fixture was removed.
- 24 EE-only entries removed from `backend/lint/celery_task_allowlist.txt`.
- `backend/lint/no_http_exception_baseline.txt` lowered to the current tree.

No backend test file imports `ee.*` after the cleanup.

## Product fix found by the tests

`ensure_filename_extension` depended on `/etc/mime.types`, which is absent in the slim runtime image. That caused generated PPTX files to be served without their extension. The fix registers the Office MIME extensions explicitly in `backend/onyx/file_store/serving.py`:

- `.pptx`
- `.docx`
- `.xlsx`
- `.xlsm`

This is a real runtime fix, not a test-only change.

## Test environment

The runtime image does not include test dependencies. A local test image was built from `cognirva-backend:ee-remediation` plus `backend/requirements/dev.txt`, then committed as `cognirva-backend:test`. This is a local test artifact, not a release image.

Command shape:

```bash
docker run --rm --user root --entrypoint sh \
  -v "$PWD:/repo:ro" \
  -v "$PWD/../../test-results/tmp2:/hosttmp" \
  -w /repo/backend \
  -e PYTHONPATH=/repo/backend \
  cognirva-backend:test \
  -c 'python -m pytest -q tests/unit -p no:cacheprovider -n 4 --basetemp=/hosttmp/pytest'
```

The host temp mount matters. On the container overlay filesystem, ctime granularity broke two timestamp-invalidation tests and one PPTX preview cache test. With a host-mounted basetemp, all three pass.

## Result

```text
17537 passed, 25 skipped, 101 warnings in 160.53s
```

- 0 failed.
- 0 collection errors.
- 25 skipped by existing markers or missing optional tools.
- Model server tests are conditionally excluded when `torch` and `model_server` are not installed. They belong to the model server environment.
- Integration, external-dependency, and daily suites were not run. They need service infrastructure and are outside the unit gate.

## Remaining test work

- Run the integration and external-dependency suites with Postgres, Redis, OpenSearch, and the model server.
- Add the unit command to CI with the host temp requirement documented.
- Keep the model server tests in a separate job with the model server dependency set.
- Do not claim a green full test suite from the unit result alone.
