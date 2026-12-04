# Cloudflare Workers AI Embedding Provider Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a first-class Cloudflare Workers AI embedding provider with one selectable model, `@cf/google/embeddinggemma-2` (768 dimensions), configurable with an Account ID and API token.

**Architecture:** A new `cloudflare` value in the shared embedding provider enum, one selectable spec in the shared model registry, and a request path that prepends EmbeddingGemma's documented task instructions before calling the Workers AI OpenAI-compatible embeddings endpoint. The admin card and credentials modal live in the existing Index Settings picker.

**Tech Stack:** Python 3.13, FastAPI, SQLAlchemy, pydantic, OpenAI Python SDK, Next.js, React, Formik, Yup, TypeScript, Jest, pytest.

**Spec:** `docs/delivery/2026-11-28-cloudflare-embedding.md`

## Global Constraints

- Provider value is exactly `cloudflare`; model name is exactly `@cf/google/embeddinggemma-2`; dimension is exactly `768`.
- No database migration: `embedding_provider.provider_type` is `varchar(50)`.
- No reduced dimensions, no multimodal inputs, no AI Gateway, no other Workers AI models.
- Query prefix is exactly `task: search result | query: `; passage prefix is exactly `title: none | text: `.
- Cloudflare requests are capped at 100 inputs per call.
- The API token is never logged. Only `api.cloudflare.com` is contacted.
- The staging corpus is synthetic. Production use needs provider approval.
- Base URL is always derived from the Account ID: `https://api.cloudflare.com/client/v4/accounts/{id}/ai/v1`.
- All web work must pass `tsc --noEmit` and the full Jest suite. All backend work must pass the targeted pytest files and ruff.
- Upstream patches stay minimal and traceable. Record the new commit and tree in `docs/upstream/UPSTREAM.md`.

## Review Focus

- A token without Workers AI permission must raise the provider auth error, not a generic failure.
- An invalid or uppercase Account ID must block submit inline, before any network call.
- More than 100 inputs must split into multiple requests, never truncate.
- A provider row already stored with a custom base URL must keep that URL when edited, not be rewritten to `api.cloudflare.com`.
- Query and passage inputs must get different prefixes; a shared prefix silently degrades retrieval.

---

### Task 1: Registry contract

**Files:**
- Modify: `upstream/onyx-foss/backend/shared_configs/enums.py`
- Modify: `upstream/onyx-foss/backend/shared_configs/embedding_models.py`
- Modify: `upstream/onyx-foss/backend/onyx/server/manage/search_settings.py`
- Modify: `upstream/onyx-foss/web/src/lib/searchSettings/types.ts`
- Modify: `upstream/onyx-foss/web/src/lib/searchSettings/constants.ts`
- Test: `upstream/onyx-foss/backend/tests/unit/shared_configs/test_web_embedding_model_registry_parity.py`
- Test: `upstream/onyx-foss/web/src/lib/searchSettings/index.test.ts`

**Interfaces:**
- Consumes: existing `_cloud_spec`, `EmbeddingProvider`, `EmbeddingProviderName`, `SvgCloudflare`.
- Produces: `EmbeddingProvider.CLOUDFLARE` (Python), `EmbeddingProviderName.CLOUDFLARE = "cloudflare"` (TypeScript), and one web registry entry whose fields the parity test can read.

- [ ] **Step 1: Add the backend enum value and registry spec**

In `shared_configs/enums.py`, add `CLOUDFLARE = "cloudflare"` to `EmbeddingProvider` after `OPENAI_COMPATIBLE`.

In `shared_configs/embedding_models.py`, add to the SELECTABLE cloud block:

```python
_cloud_spec(EmbeddingProvider.CLOUDFLARE, "@cf/google/embeddinggemma-2", 768, _SELECTABLE),
```

In `onyx/server/manage/search_settings.py`, add `EmbeddingProvider.CLOUDFLARE` to `_REGISTRY_ONLY_CLOUD_PROVIDERS`.

- [ ] **Step 2: Run the parity test to verify it fails**

Run from the repository root:

```bash
docker run --rm --network onyx_default --env-file /tmp/cognirva-api.env \
  -e PYTHONPATH=/repo/backend:/repo \
  -v "$PWD/upstream/onyx-foss:/repo" -w /repo/backend \
  --entrypoint python cognirva-backend:test \
  -m pytest tests/unit/shared_configs/test_web_embedding_model_registry_parity.py -q -p no:cacheprovider
```

Expected: FAIL, because the web registry has no `cloudflare` group and no matching model.

- [ ] **Step 3: Add the web enum value and registry entry**

In `types.ts`, add `CLOUDFLARE = "cloudflare"` after `OPENAI_COMPATIBLE`.

In `constants.ts`, import `SvgCloudflare` from `@opal/logos` and add this group after `OPENAI_COMPATIBLE`:

```ts
{
  providerName: EmbeddingProviderName.CLOUDFLARE,
  displayName: "Cloudflare Workers AI",
  icon: SvgCloudflare,
  docsLink:
    "https://developers.cloudflare.com/workers-ai/models/embeddinggemma-2/",
  apiLink: "https://dash.cloudflare.com/profile/api-tokens",
  costslink: "https://developers.cloudflare.com/workers-ai/platform/pricing/",
  embeddingModels: [
    {
      modelName: "@cf/google/embeddinggemma-2",
      modelDim: 768,
      normalize: false,
      queryPrefix: "",
      passagePrefix: "",
      descriptionKey: "modelDescriptions.embeddinggemma2",
    },
  ],
},
```

- [ ] **Step 4: Run the parity test to verify it passes**

Run the command from Step 2. Expected: PASS.

- [ ] **Step 5: Update the provider-order expectation**

In `web/src/lib/searchSettings/index.test.ts`, the test `keeps the bring-your-own groups, which have no registry models` compares against a literal provider list. Add `EmbeddingProviderName.CLOUDFLARE` as the last element.

Run:

```bash
cd upstream/onyx-foss/web
node node_modules/jest/bin/jest.js src/lib/searchSettings/index.test.ts --ci --runInBand
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
cd upstream/onyx-foss
git add backend/shared_configs/enums.py backend/shared_configs/embedding_models.py \
  backend/onyx/server/manage/search_settings.py \
  web/src/lib/searchSettings/types.ts web/src/lib/searchSettings/constants.ts \
  web/src/lib/searchSettings/index.test.ts
git commit -m "feat: register Cloudflare Workers AI embedding model"
```

---

### Task 2: Cloudflare request path

**Files:**
- Modify: `upstream/onyx-foss/backend/onyx/natural_language_processing/search_nlp_models.py`
- Test: `upstream/onyx-foss/backend/tests/unit/onyx/natural_language_processing/test_cloudflare_embedding.py`

**Interfaces:**
- Consumes: `EmbeddingProvider.CLOUDFLARE`, `CloudEmbedding._embed_openai`, `EmbedTextType`.
- Produces: `CloudEmbedding._embed_cloudflare(texts: list[str], model: str | None, text_type: EmbedTextType) -> list[Embedding]`, and `_embed_openai(..., batch_size: int = _OPENAI_MAX_INPUT_LEN)`.

- [ ] **Step 1: Write the failing tests**

Create `backend/tests/unit/onyx/natural_language_processing/test_cloudflare_embedding.py` with a module-level constant:

```python
_API_URL = "https://api.cloudflare.com/client/v4/accounts/023e105f4ecef8ad9ca31a8372d0c353/ai/v1"
_MODEL = "@cf/google/embeddinggemma-2"
```

Add four tests:

1. `test_queries_get_the_search_instruction_and_the_workers_ai_base_url`
   Patch `openai.AsyncOpenAI`, return a client whose `embeddings.create` is an `AsyncMock` returning `MagicMock(data=[MagicMock(embedding=[0.0] * 768) for _ in range(2)])`. Call `embedding.embed(texts=["a", "b"], text_type=EmbedTextType.QUERY, model_name=_MODEL)`. Assert `mock_openai.call_args.kwargs["base_url"] == _API_URL` and `client.embeddings.create.call_args.kwargs["input"] == ["task: search result | query: a", "task: search result | query: b"]`.

2. `test_passages_get_the_document_instruction`
   Same setup with one text and `text_type=EmbedTextType.PASSAGE`. Assert the input is `["title: none | text: doc"]`.

3. `test_more_than_one_hundred_inputs_split_into_batches`
   `client.embeddings.create` side effect returns `MagicMock(data=[MagicMock(embedding=[0.0]) for _ in kwargs["input"]])`. Call with 250 texts. Assert `[len(call.kwargs["input"]) for call in client.embeddings.create.call_args_list] == [100, 100, 50]`.

4. `test_a_rejected_token_raises_the_provider_auth_error`
   Set `client.embeddings.create` side effect to `openai.AuthenticationError("bad key", response=MagicMock(status_code=401), body=None)`. Assert `pytest.raises(AuthenticationError)` around `embed`.

Build the instance with:

```python
embedding = CloudEmbedding(
    api_key="cf-token",
    provider=EmbeddingProvider.CLOUDFLARE,
    api_url=_API_URL,
)
```

- [ ] **Step 2: Run the tests to verify they fail**

```bash
docker run --rm --network onyx_default --env-file /tmp/cognirva-api.env \
  -e PYTHONPATH=/repo/backend:/repo \
  -v "$PWD/upstream/onyx-foss:/repo" -w /repo/backend \
  --entrypoint python cognirva-backend:test \
  -m pytest tests/unit/onyx/natural_language_processing/test_cloudflare_embedding.py -q -p no:cacheprovider
```

Expected: FAIL with `KeyError` in `EmbeddingModelTextType.get_type` or an unsupported-provider error.

- [ ] **Step 3: Implement the request path**

Add module constants near `_OPENAI_MAX_INPUT_LEN`:

```python
_CLOUDFLARE_MAX_INPUT_LEN = 100
_CLOUDFLARE_QUERY_PREFIX = "task: search result | query: "
_CLOUDFLARE_PASSAGE_PREFIX = "title: none | text: "
```

Add `batch_size: int = _OPENAI_MAX_INPUT_LEN` to `_embed_openai` and use `batch_list(texts, batch_size)`.

Add `_embed_cloudflare` next to `_embed_openai`; it validates `model` and `self.api_url`, picks the prefix by `text_type`, and calls `_embed_openai(prefixed, model, None, base_url=self.api_url, batch_size=_CLOUDFLARE_MAX_INPUT_LEN)`.

In `_embed_once`, add this branch after `OPENAI_COMPATIBLE` and before the `EmbeddingModelTextType.get_type` line:

```python
elif self.provider == EmbeddingProvider.CLOUDFLARE:
    return await self._embed_cloudflare(texts, model_name, text_type)
```

- [ ] **Step 4: Run the tests to verify they pass**

Run the command from Step 2. Expected: 4 passed.

- [ ] **Step 5: Run ruff**

```bash
docker run --rm -v "$PWD/upstream/onyx-foss/backend:/app" -w /app \
  --entrypoint sh cognirva-backend:test \
  -c 'ruff check onyx/natural_language_processing/search_nlp_models.py tests/unit/onyx/natural_language_processing/test_cloudflare_embedding.py && ruff format --check onyx/natural_language_processing/search_nlp_models.py tests/unit/onyx/natural_language_processing/test_cloudflare_embedding.py'
```

Expected: `All checks passed!` and `2 files already formatted`.

- [ ] **Step 6: Commit**

```bash
cd upstream/onyx-foss
git add backend/onyx/natural_language_processing/search_nlp_models.py \
  backend/tests/unit/onyx/natural_language_processing/test_cloudflare_embedding.py
git commit -m "feat: call Workers AI embeddings with task instructions"
```

---

### Task 3: Admin card, credentials modal, and catalogs

**Files:**
- Create: `upstream/onyx-foss/web/src/lib/searchSettings/cloudflare.ts`
- Create: `upstream/onyx-foss/web/src/lib/searchSettings/cloudflare.test.ts`
- Modify: `upstream/onyx-foss/web/src/views/admin/IndexSettingsPage/modals.tsx`
- Modify: `upstream/onyx-foss/web/src/i18n/messages/{ar,de,en,es,fr,ja,ko,pt,zh}.json`

**Interfaces:**
- Consumes: `EmbeddingProviderName.CLOUDFLARE`, `TextField`, `ApiUrlField`, `ApiKeyField`, `testAndSaveProviderCredentials`, `defaultTestModelName`, `isHttpUrl`.
- Produces: `isCloudflareAccountId(value: string): boolean`, `cloudflareBaseUrl(accountId: string): string`, `parseCloudflareAccountId(apiUrl: string | null | undefined): string | null`, and `CloudflareProviderModal`.

- [ ] **Step 1: Write the failing helper tests**

Create `cloudflare.test.ts`:

```ts
import {
  cloudflareBaseUrl,
  isCloudflareAccountId,
  parseCloudflareAccountId,
} from "@/lib/searchSettings/cloudflare";

const ACCOUNT_ID = "023e105f4ecef8ad9ca31a8372d0c353";
const BASE_URL = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/ai/v1`;

it("builds the Workers AI base URL from an account id", () => {
  expect(cloudflareBaseUrl(ACCOUNT_ID)).toBe(BASE_URL);
});

it("rejects non-lowercase-hex account ids", () => {
  expect(isCloudflareAccountId(ACCOUNT_ID)).toBe(true);
  expect(isCloudflareAccountId(ACCOUNT_ID.toUpperCase())).toBe(false);
  expect(isCloudflareAccountId("abc")).toBe(false);
});

it("parses a stored Workers AI URL and ignores any other gateway URL", () => {
  expect(parseCloudflareAccountId(BASE_URL)).toBe(ACCOUNT_ID);
  expect(parseCloudflareAccountId(`${BASE_URL}/`)).toBe(ACCOUNT_ID);
  expect(parseCloudflareAccountId("https://gateway.ai.cloudflare.com/v1/a/b/workers-ai/v1")).toBeNull();
  expect(parseCloudflareAccountId(null)).toBeNull();
});
```

Run:

```bash
cd upstream/onyx-foss/web
node node_modules/jest/bin/jest.js src/lib/searchSettings/cloudflare.test.ts --ci --runInBand
```

Expected: FAIL, module not found.

- [ ] **Step 2: Implement the helpers**

`CLOUDFLARE_ACCOUNT_ID_PATTERN` is `/^[0-9a-f]{32}$/`. `cloudflareBaseUrl` interpolates the ID. `parseCloudflareAccountId` matches `/accounts\/([0-9a-f]{32})\/ai\/v1\/?$/` and returns the captured group or `null`.

Run the test again. Expected: PASS.

- [ ] **Step 3: Add the modal**

In `modals.tsx`, add `CloudflareProviderModal` with these fields:

- `accountId`: required and `isCloudflareAccountId` unless the stored URL is a custom gateway URL.
- `apiKey`: required on connect, optional on edit (the existing masked-key pattern).
- `apiUrl`: only rendered and required when `parseCloudflareAccountId(existingCredentials?.api_url)` returns `null` for a non-empty stored URL.

`onSubmit` builds `cloudflareBaseUrl(accountId)` for the normal path, or uses the edited `apiUrl` for the custom-URL path, then calls:

```ts
testAndSaveProviderCredentials({
  provider,
  apiKey,
  apiUrl,
  modelName: existingModel?.modelName ?? defaultTestModelName(provider.providerName),
  unknownErrorMessage: t("toasts.unknownError"),
  alwaysTest: true,
})
```

Add `case EmbeddingProviderName.CLOUDFLARE: return <CloudflareProviderModal {...props} />;` to `ProviderCredentialsModal` before the `default` case.

- [ ] **Step 4: Add the catalog keys**

Add to `admin.indexSettings` in every catalog:

- `cloudflare.accountId.title`: `"Account ID"`
- `cloudflare.accountId.description`: `"The 32-character ID of the Cloudflare account that owns the Workers AI model. {appName} builds the Workers AI base URL from it."`
- `cloudflare.accountId.placeholder`: `"e.g., 023e105f4ecef8ad9ca31a8372d0c353"`
- `cloudflare.apiUrl.description`: `"This provider was saved with a custom base URL. {appName} sends embedding requests to its /v1/embeddings endpoint."`
- `validation.cloudflareAccountIdRequired`: `"Account ID is required"`
- `validation.cloudflareAccountIdInvalid`: `"Account ID must be 32 lowercase hexadecimal characters"`
- `modelDescriptions.embeddinggemma2`: `"Google DeepMind's open embedding model on Cloudflare Workers AI. 768-dimension output and an 8,192-token context window."`

Translate faithfully in the eight non-English catalogs and keep `{appName}` intact.

- [ ] **Step 5: Run the web checks**

```bash
cd upstream/onyx-foss/web
node node_modules/jest/bin/jest.js src/lib/searchSettings src/i18n/__tests__/catalog.test.ts --ci --runInBand
node node_modules/typescript/bin/tsc --noEmit
```

Expected: all tests pass; `tsc` exits 0 with no output.

- [ ] **Step 6: Commit**

```bash
cd upstream/onyx-foss
git add web/src/lib/searchSettings/cloudflare.ts \
  web/src/lib/searchSettings/cloudflare.test.ts \
  web/src/views/admin/IndexSettingsPage/modals.tsx \
  web/src/i18n/messages
git commit -m "feat: add Cloudflare Workers AI credentials modal"
```

---

### Task 4: Patch, documentation, and full verification

**Files:**
- Create: `patches/0012-cloudflare-embedding.patch`
- Modify: `README.md`
- Modify: `docs/upstream/UPSTREAM.md`
- Modify: `docs/delivery/2026-11-28-cloudflare-embedding.md`

**Interfaces:**
- Consumes: upstream commits from Tasks 1-3.
- Produces: a patch that applies cleanly on `72bf856` after `0011`, and a documented tree hash.

- [ ] **Step 1: Generate the patch**

```bash
cd upstream/onyx-foss
git diff 3ba29a8..HEAD > ../../patches/0012-cloudflare-embedding.patch
```

- [ ] **Step 2: Prove the patch stack**

```bash
set -e
cd /Users/arismiliyansah/Project/Crafyne/crafyne.com/COGNIRVA
TMP="${TMPDIR:-/tmp}/cognirva-patch-verify-12"
rm -rf "$TMP"
git clone -q --no-hardlinks upstream/onyx-foss "$TMP"
cd "$TMP"
git checkout -q 72bf856acf597b14db0561c3ff0a68f0e798c074
bash /Users/arismiliyansah/Project/Crafyne/crafyne.com/COGNIRVA/scripts/apply-upstream-patches.sh "$TMP" | tail -3
git add -A
test "$(git write-tree)" = "$(git -C /Users/arismiliyansah/Project/Crafyne/crafyne.com/COGNIRVA/upstream/onyx-foss rev-parse 'HEAD^{tree}')" && echo TREE_MATCH
```

Expected: `Applying 0012-cloudflare-embedding.patch`, `Applied 12 patches`, `TREE_MATCH`.

- [ ] **Step 3: Update the docs**

- `README.md`: add the `0012` patch line under the patch list.
- `docs/upstream/UPSTREAM.md`: record the new commit SHA, tree hash, patch name, and the new web image once built.
- `docs/delivery/2026-11-28-cloudflare-embedding.md`: change `Status: proposed` to `Status: implemented`, and add a result table with the commands run and their real outcomes.

- [ ] **Step 4: Run the full web suite**

```bash
cd upstream/onyx-foss/web
node node_modules/jest/bin/jest.js --ci --runInBand --silent 2>&1 | tail -8
```

Expected: 470+ suites, 0 failures. Record the exact counts.

- [ ] **Step 5: Run the backend targets**

```bash
cd /Users/arismiliyansah/Project/Crafyne/crafyne.com/COGNIRVA
docker run --rm --network onyx_default --env-file /tmp/cognirva-api.env \
  -e PYTHONPATH=/repo/backend:/repo \
  -v "$PWD/upstream/onyx-foss:/repo" -w /repo/backend \
  --entrypoint python cognirva-backend:test \
  -m pytest tests/unit/onyx/natural_language_processing/test_cloudflare_embedding.py \
  tests/unit/shared_configs/test_web_embedding_model_registry_parity.py \
  tests/unit/onyx/server/manage/embedding/test_embedding_api.py \
  -q -p no:cacheprovider
```

Expected: all pass.

- [ ] **Step 6: Commit**

```bash
cd /Users/arismiliyansah/Project/Crafyne/crafyne.com/COGNIRVA
git add patches/0012-cloudflare-embedding.patch README.md \
  docs/upstream/UPSTREAM.md docs/delivery/2026-11-28-cloudflare-embedding.md
git commit -m "docs: record Cloudflare embedding provider"
```

---

### Task 5: Live staging switch and re-index

**Files:**
- Modify: `docs/delivery/2026-11-28-cloudflare-embedding.md`

**Interfaces:**
- Consumes: deployed web and backend images, an admin-entered Cloudflare Account ID and API token.
- Produces: a staging index on `@cf/google/embeddinggemma-2` and recorded evidence.

- [ ] **Step 1: Deploy the images**

Build and deploy the web and backend images with the existing staging compose files. Confirm `/api/health` returns `200` before continuing.

- [ ] **Step 2: Enter the credentials**

In `https://cognirva.crafyne.com/admin/configuration/search`, click the Cloudflare Workers AI card, enter the Account ID and API token, and submit. Expected: the probe succeeds and the card leaves the `unconnected` state.

If the token is missing or rejected, stop here and record `blocked` with the exact error. Do not fake the result.

- [ ] **Step 3: Switch and re-index**

Select `@cf/google/embeddinggemma-2` and start the re-index. Wait for the six staging documents to finish. Expected: index status shows completed with no failed documents.

- [ ] **Step 4: Verify search and citations**

Run a query that matches a seeded document and confirm the answer cites it. Check the message timestamps still render in the user's zone.

- [ ] **Step 5: Record the evidence**

Append to `docs/delivery/2026-11-28-cloudflare-embedding.md`:

- probe dimension and timestamp
- re-index document count and duration
- search query and citation result
- any remaining warnings

Commit:

```bash
cd /Users/arismiliyansah/Project/Crafyne/crafyne.com/COGNIRVA
git add docs/delivery/2026-11-28-cloudflare-embedding.md
git commit -m "docs: record Cloudflare embedding staging run"
```

If credentials are not available, mark Steps 2-4 `blocked` and commit that status instead.

---

## Self-Review

- Spec coverage: provider enum, registry, guard, request path, prefixes, batch cap, admin card, modal, i18n, docs, patch, live rollout are all mapped to Tasks 1-5.
- Type consistency: `cloudflareBaseUrl`, `isCloudflareAccountId`, and `parseCloudflareAccountId` are defined in Task 3 and used only there. `_embed_cloudflare` is defined and used in Task 2.
- Review Focus coverage: auth error (Task 2 test 4), invalid account ID (Task 3 helper test), batch split (Task 2 test 3), custom URL preservation (Task 3 helper test plus the `usesRawUrl` branch), prefix correctness (Task 2 tests 1-2).
- No database migration is planned or needed.
