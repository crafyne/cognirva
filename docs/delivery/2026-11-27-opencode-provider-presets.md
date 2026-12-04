# OpenCode Provider Presets

Date: 2026-11-27
Status: **Code, tests, build, deploy, and picker verification passed. The
endpoint and session-header error is fixed and verified to reach
authentication. Live chat with a real key is still unverified.**
Scope: two provider presets, fixed model discovery, admin UI, i18n, patch 0007

## What changed

- Added `opencode_go` and `opencode_zen` to the backend provider enum,
  well-known provider list, display names, aggregator set, dynamic model
  providers, and the OpenAI Chat Completions surface.
- Added fixed base constants:
  - OpenCode Go chat: `https://opencode.ai/inference/go/openai/v1`
  - OpenCode Go models: `https://opencode.ai/inference/go/v1/models`
  - OpenCode Zen chat: `https://opencode.ai/inference/openai/v1`
  - OpenCode Zen models: `https://opencode.ai/inference/v1/models`
- Added `POST /api/admin/llm/opencode/available-models`. The server accepts
  only `plan: "go" | "zen"`, picks the base URL on the server, sends the key
  only in the `Authorization` header, and never accepts a client-supplied URL.
- Chat requests now send `x-opencode-session: ses_<chat_session_id>` for
  OpenCode Go and Zen. The header is stripped for every other provider, and a
  request outside a chat turn gets a one-off session ID.
- Added backend validation: an unknown plan returns `422`; a provider ID that
  belongs to another plan is rejected; a `401` from OpenCode becomes a clean
  `400` that does not echo the key.
- Added two provider cards to the Gateways & Routers group, using the official
  OpenCode mark from `https://opencode.ai/brand`, and a shared `OpenCodeModal`
  with a read-only base URL, API key field, link to `opencode.ai/auth`, model
  selection, display name, and access settings.
- Added `openCode` copy to all nine locale catalogs.
- Added `patches/0007-opencode-provider-presets.patch`.

No router, proxy, database migration, hardcoded key, or new dependency was
added.

## Endpoint correction (2026-11-27)

The first deploy used the legacy `opencode.ai/zen/...` bases. OpenCode's
current Console docs put Go at `https://opencode.ai/inference/go/openai/v1`
and Console pay-as-you-go at `https://opencode.ai/inference/openai/v1`.
Go also requires `x-opencode-session`.

A live probe of the old route returned `MissingSessionID`. With the header,
the same route returned `authentication_error` for a fake key. A local
`LitellmLLM.invoke` in the deployed `api_server` container against the new
base and a fake key now returns `Authentication failed`, not
`MissingSessionID`, which confirms the header reaches the wire.

Editing an existing provider now writes the current fixed base, so an admin
does not have to delete and recreate a provider saved with the old base.

## Acceptance criteria

| Criterion | Status | Evidence |
|---|---|---|
| Both cards appear in the picker | Pass | Live admin page shows `OpenCode Go` and `OpenCode Zen` under Gateways & Routers, both with the official mark |
| Each modal starts with the right base URL | Pass | Go modal `https://opencode.ai/inference/go/openai/v1`; Zen modal `https://opencode.ai/inference/openai/v1`; both inputs are `readOnly` |
| Admin supplies the key | Pass by design | Password field; create-key link rendered; no key in source |
| Fetch models after a key | Blocked | No valid OpenCode key available |
| Add, edit, delete a provider | Blocked | Depends on a valid key and model fetch |
| Chat with a fetched model | Blocked | Depends on a valid key and model fetch |
| Failed key gives a useful error and no echo | Pass | Live call returned `400` `Authentication failed: invalid or missing API key for OpenCode.`; the test key did not appear in the body |
| Unknown plan is rejected | Pass | Live call returned `422` before any outbound request |
| No secret is committed | Pass | Synthetic invalid key only in a live request; no key in files |
| Web Jest, backend test, typecheck, Ruff, build | Pass | See below |

## Verification

| Check | Result |
|---|---|
| Full web Jest | `4,952 passed`, 468 suites |
| OpenCode-related Jest | Constants `1`, service `11`, catalog `9`, logos `8`; all pass |
| OpenCode backend tests | `11 passed` |
| Backend LLM and chat unit suites | `2,475 passed` |
| `tsc --noEmit` | Exit `0` |
| Ruff format and check on changed Python files | Pass |
| Patch stack on clean `72bf856` | 7 patches applied; tree `6dd37a858f1bf28c8cebe33121e75624f4579677` matches `11051e9` |
| Backend image build | `sha256:f405b07397c9a34d0e835a6999f7e9991fe0513325ccc657d9cd20d725ae5b68` |
| Web image build | `sha256:e2542b9f739bb6291e55fb2f7917b03329c76515442a22e4fbffcd024afa3caa` |
| Deploy to staging | `api_server`, `background`, `mcp_server`, `webhook_server`, `web_server` on new images; nginx restarted |
| `/api/health` through nginx | `200`, `{"success":true,"message":"ok","data":null}` |
| Admin provider test (fake key) | `400` `Authentication failed`, not `MissingSessionID` |
| Official mark renders on both cards | Pass | Two `viewBox="0 0 240 300"` SVGs titled `OpenCode` on the live admin page |
| Full backend unit suite | Not run for this increment |
| E2E suite | Not run |
| Real-key provider flow | Blocked |

An independent review found no Critical issues. Three Important findings
were fixed: the `fetchModels` dispatcher now routes both plans, endpoint tests
cover the cross-plan guard and sync wiring, and a non-object `/models`
payload now fails as `BAD_GATEWAY` in the shared helper. Three Minor findings
(ledger commit references, abort-signal plumbing, numeric capability edges)
were deferred.

Screenshots:

- `docs/evidence/staging/opencode-go-modal.jpeg`
- `docs/evidence/staging/opencode-zen-modal.jpeg`

## Upstream compatibility

- Upstream base: `72bf856acf597b14db0561c3ff0a68f0e798c074`.
- Upstream commits: `6ceb1ca` (registration), `5a63325` (discovery),
  `d708999` (validation and capabilities), `4b9454d` (picker and modal),
  `4ad1698` (official mark), `aad7f5b` (review gap fixes), `11051e9`
  (inference endpoints and session header).
- Patch: `patches/0007-opencode-provider-presets.patch`.
- Existing custom OpenAI-Compatible providers and their stored base URLs are
  unchanged.

## Security and license impact

- The model-fetch endpoint ignores any client base URL. It builds the URL from
  a fixed plan map, which blocks SSRF through this path.
- The key is sent only in the `Authorization` header. It is not logged, not
  returned, and not included in error text.
- On edit, the endpoint resolves the stored key only when the provider ID
  matches the plan and the stored base URL matches the fixed base.
- No new dependency, model, or licensed asset was added.
- Phase 1 covers OpenAI Chat Completions models only. Zen GPT models that need
  the Responses API and Claude models that need the Anthropic API are not
  claimed or verified.

## Migration and rollback

No migration is needed. To roll back, remove the two provider entries, the
model-fetch route, the frontend modal/cards, and the locale keys, then drop
patch 0007. Existing OpenAI-Compatible providers keep working.

## Remaining risks

- Live chat with a real key is unverified. The earlier provider used the
  legacy `zen` base and failed with `MissingSessionID`; the new base and header
  reach authentication with a fake key. The local `opencode-go` key was
  rejected with `401` and was not reused.
- `/models` payload details beyond `id` and `name` are best effort. Image and
  reasoning hints use optional payload fields plus a name heuristic.
- OpenCode may reject a key that the picker accepted; the admin sees the
  provider error but the UI cannot pre-validate billing or plan access.
- Hosted CI, independent review, and image signing remain outstanding.

## Commands run

```bash
# Web
node node_modules/jest/bin/jest.js --ci --maxWorkers=2 --silent
node node_modules/jest/bin/jest.js src/lib/languageModels/constants.test.ts \
  src/lib/languageModels/svc.test.ts src/i18n/__tests__/catalog.test.ts \
  --ci --runInBand
node node_modules/typescript/bin/tsc --noEmit

# Backend
python -m pytest tests/unit/onyx/llm/test_opencode_providers.py \
  tests/unit/onyx/llm/test_factory.py -q
python -m pytest tests/unit/onyx/llm tests/unit/onyx/chat -q
ruff format --check onyx/server/manage/llm/api.py \
  onyx/llm/factory.py onyx/chat/process_message.py \
  onyx/llm/well_known_providers/constants.py \
  tests/unit/onyx/llm/test_opencode_providers.py \
  tests/unit/onyx/llm/test_factory.py
ruff check tests/unit/onyx/llm/test_opencode_providers.py \
  tests/unit/onyx/llm/test_factory.py

# Images
docker buildx build --builder cbuild --load --target runtime \
  -f backend/Dockerfile -t cognirva-backend:ee-remediation backend
docker buildx build --builder cbuild --load \
  -f web/Dockerfile -t cognirva-web:ee-remediation web
```
