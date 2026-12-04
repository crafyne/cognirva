# OpenCode Provider Presets Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add `OpenCode Go` and `OpenCode Zen` as first-class provider presets with fixed OpenAI Chat Completions base URLs and admin-supplied API keys.

**Architecture:** Two new provider names reuse Onyx's existing OpenAI-compatible transport. The backend registers the names, surface, provider lists, and a fixed-base model-fetch endpoint; the frontend adds two picker cards and a shared key/model modal. No router, proxy, database migration, or hardcoded key.

**Tech Stack:** FastAPI, SQLAlchemy, LiteLLM/httpx, Next.js/React, next-intl, Jest, pytest.

**Spec:** `docs/superpowers/specs/2026-11-27-opencode-provider-presets-design.md`

> **Endpoint amendment (2026-11-27):** the original `opencode.ai/zen/...`
> bases in this plan are superseded. Use the `inference` bases and
> `x-opencode-session` header in the spec amendment.

## Global Constraints

- Provider names: `opencode_go`, `opencode_zen`.
- Bases: `https://opencode.ai/inference/go/openai/v1`, `https://opencode.ai/inference/openai/v1`.
- Phase 1 supports **OpenAI Chat Completions** models only; the UI must say so.
- No API key in source, tests, logs, errors, or commits.
- Model-fetch URLs are fixed per plan; never accept an arbitrary URL from the client.
- No hardcoded default model; the admin selects visible models.
- All new user-facing text exists in all nine locale catalogs.
- No new dependency.

## Review Focus

- A request with plan `"bad"` must be rejected before any outbound call.
- An invalid/expired key must produce a clean 400 and never echo the key.
- `/models` may return empty, malformed, or non-chat entries; skip bad entries, fail only when no usable model remains.
- Editing a provider sends a masked key; the endpoint must resolve the stored key only when the fixed base URL matches.
- A Zen GPT/Claude model that needs Responses/Anthropic must not be presented as guaranteed; the modal carries the Chat Completions warning.

---

### Task 1: Backend provider registration

**Files:**
- Modify: `backend/onyx/llm/constants.py`
- Modify: `backend/onyx/llm/well_known_providers/constants.py`
- Modify: `backend/onyx/llm/well_known_providers/llm_provider_options.py`
- Modify: `backend/onyx/llm/api_surfaces.py`
- Test: `backend/tests/unit/onyx/llm/test_opencode_providers.py`

**Interfaces:**
- Produces: `LlmProviderNames.OPENCODE_GO`, `LlmProviderNames.OPENCODE_ZEN`; `OPENCODE_GO_DEFAULT_API_BASE`, `OPENCODE_ZEN_DEFAULT_API_BASE`; both visible in `WELL_KNOWN_PROVIDER_NAMES`; both resolve to `LlmApiSurface.OPENAI_CHAT_COMPLETIONS`.

- [ ] **Step 1: Write the failing test**

```python
from onyx.llm.api_surfaces import LlmApiSurface, resolve_api_surface
from onyx.llm.constants import WELL_KNOWN_PROVIDER_NAMES, LlmProviderNames
from onyx.llm.well_known_providers.constants import (
    OPENCODE_GO_DEFAULT_API_BASE,
    OPENCODE_ZEN_DEFAULT_API_BASE,
)
from onyx.llm.well_known_providers.llm_provider_options import (
    fetch_models_for_provider,
    get_provider_display_name,
)


def test_opencode_providers_are_registered() -> None:
    assert LlmProviderNames.OPENCODE_GO.value == "opencode_go"
    assert LlmProviderNames.OPENCODE_ZEN.value == "opencode_zen"
    assert LlmProviderNames.OPENCODE_GO in WELL_KNOWN_PROVIDER_NAMES
    assert LlmProviderNames.OPENCODE_ZEN in WELL_KNOWN_PROVIDER_NAMES
    assert get_provider_display_name("opencode_go") == "OpenCode Go"
    assert get_provider_display_name("opencode_zen") == "OpenCode Zen"
    assert OPENCODE_GO_DEFAULT_API_BASE == "https://opencode.ai/inference/go/openai/v1"
    assert OPENCODE_ZEN_DEFAULT_API_BASE == "https://opencode.ai/inference/openai/v1"
    assert fetch_models_for_provider("opencode_go") == []
    assert fetch_models_for_provider("opencode_zen") == []
    assert (
        resolve_api_surface("opencode_go", None)
        is LlmApiSurface.OPENAI_CHAT_COMPLETIONS
    )
    assert (
        resolve_api_surface("opencode_zen", None)
        is LlmApiSurface.OPENAI_CHAT_COMPLETIONS
    )
```

- [ ] **Step 2: Run test to verify it fails**

Run the backend test container (see Task 2 command) for
`tests/unit/onyx/llm/test_opencode_providers.py::test_opencode_providers_are_registered`.
Expected: FAIL on missing enum members/imports.

- [ ] **Step 3: Implement registration**

Add the enum members and display names. Add the base URL constants. Add both
to `WELL_KNOWN_PROVIDER_NAMES`, `AGGREGATOR_PROVIDERS`, `DYNAMIC_LLM_PROVIDERS`,
the provider-to-model map (empty list, dynamic), `get_provider_display_name`,
and `_STATIC_SURFACES` as `LlmApiSurface.OPENAI_CHAT_COMPLETIONS`.

- [ ] **Step 4: Run test to verify it passes**

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add backend/onyx/llm backend/tests/unit/onyx/llm/test_opencode_providers.py
git commit -m "feat: register opencode provider presets"
```

---

### Task 2: Fixed-base OpenCode model discovery

**Files:**
- Modify: `backend/onyx/server/manage/llm/models.py`
- Modify: `backend/onyx/server/manage/llm/api.py`
- Test: `backend/tests/unit/onyx/llm/test_opencode_providers.py`

**Interfaces:**
- Produces: `OpenCodeModelsRequest(plan: Literal["go","zen"], api_key: str | None, provider_id: int | None)`; `fetch_opencode_models(plan: str, api_key: str | None) -> list[OpenAICompatibleFinalModelResponse]`; `POST /api/admin/llm/opencode/available-models`.
- Consumes: base constants and surface registration from Task 1.

- [ ] **Step 1: Write failing tests**

```python
import httpx
import pytest

from onyx.error_handling.exceptions import OnyxError
from onyx.server.manage.llm import api


def test_opencode_go_model_fetch_uses_fixed_url(monkeypatch) -> None:
    captured = {}

    def fake_get(url, headers, timeout):
        captured["url"] = url
        captured["headers"] = headers
        return httpx.Response(
            200,
            json={
                "data": [
                    {
                        "id": "deepseek-v4.1-flash",
                        "name": "DeepSeek V4.1 Flash",
                        "context_length": 128000,
                    }
                ]
            },
        )

    monkeypatch.setattr(api.httpx, "get", fake_get)
    models = api.fetch_opencode_models("go", "secret-key")
    assert captured["url"] == "https://opencode.ai/inference/go/v1/models"
    assert captured["headers"]["Authorization"] == "Bearer secret-key"
    assert "Mozilla" in captured["headers"]["User-Agent"]
    assert models[0].name == "deepseek-v4.1-flash"
    assert "secret-key" not in str(models)


def test_opencode_rejects_unknown_plan() -> None:
    with pytest.raises(OnyxError):
        api.fetch_opencode_models("bad", "secret-key")


def test_opencode_auth_error_does_not_echo_key(monkeypatch) -> None:
    def fake_get(url, headers, timeout):
        return httpx.Response(401, json={"error": "invalid"})

    monkeypatch.setattr(api.httpx, "get", fake_get)
    with pytest.raises(OnyxError) as error:
        api.fetch_opencode_models("zen", "secret-key")
    assert "secret-key" not in str(error.value)


def test_opencode_empty_catalog_is_rejected(monkeypatch) -> None:
    def fake_get(url, headers, timeout):
        return httpx.Response(200, json={"data": []})

    monkeypatch.setattr(api.httpx, "get", fake_get)
    with pytest.raises(OnyxError):
        api.fetch_opencode_models("zen", "secret-key")
```

- [ ] **Step 2: Run tests to verify they fail**

Expected: FAIL because `fetch_opencode_models` and the request model do not exist.

- [ ] **Step 3: Implement minimal fetch path**

Add `OpenCodeModelsRequest`. Add fixed plan-to-base mapping and
`fetch_opencode_models`. Add an optional `user_agent` parameter to
`_get_openai_compatible_models_response`; pass a browser-like UA for OpenCode.
Filter non-chat models; raise `VALIDATION_ERROR` when none remain. Add the
admin endpoint, resolve masked keys with `_resolve_api_key` using the fixed
base, and reuse `_sync_fetched_models` when `provider_id` is present.

- [ ] **Step 4: Run tests to verify they pass**

Expected: PASS, including the 401/no-key-leak test.

- [ ] **Step 5: Commit**

```bash
git add backend/onyx/server/manage/llm backend/tests/unit/onyx/llm/test_opencode_providers.py
git commit -m "feat: add opencode model discovery"
```

---

### Task 3: Frontend provider cards and setup modal

**Files:**
- Modify: `web/src/lib/languageModels/types.ts`
- Modify: `web/src/lib/languageModels/constants.ts`
- Modify: `web/src/views/admin/LanguageModelsPage.tsx`
- Modify: `web/src/lib/languageModels/svc.ts`
- Create: `web/src/sections/modals/languageModels/OpenCodeModal.tsx`
- Modify: `web/src/i18n/messages/{ar,de,en,es,fr,ja,ko,pt,zh}.json`
- Test: `web/src/lib/languageModels/constants.test.ts`
- Test: `web/src/lib/languageModels/svc.test.ts`

**Interfaces:**
- Produces: `LLMProviderName.OPENCODE_GO`, `LLMProviderName.OPENCODE_ZEN`; `OPENCODE_PROVIDER_BASES`; `OpenCodeGoModal`, `OpenCodeZenModal`; `fetchOpenCodeModels({ plan, api_key, provider_id, signal })`.
- Consumes: the endpoint from Task 2.

- [ ] **Step 1: Write failing tests**

```typescript
// constants.test.ts
import {
  AGGREGATOR_PROVIDERS,
  OPENCODE_PROVIDER_BASES,
  PROVIDERS,
} from "@/lib/languageModels/constants";
import { LLMProviderName } from "@/lib/languageModels/types";

test("opencode presets are gateway providers", () => {
  expect(PROVIDERS[LLMProviderName.OPENCODE_GO]?.productName).toBe(
    "OpenCode Go"
  );
  expect(PROVIDERS[LLMProviderName.OPENCODE_ZEN]?.productName).toBe(
    "OpenCode Zen"
  );
  expect(AGGREGATOR_PROVIDERS.has(LLMProviderName.OPENCODE_GO)).toBe(true);
  expect(AGGREGATOR_PROVIDERS.has(LLMProviderName.OPENCODE_ZEN)).toBe(true);
  expect(OPENCODE_PROVIDER_BASES.go).toBe(
    "https://opencode.ai/inference/go/openai/v1"
  );
  expect(OPENCODE_PROVIDER_BASES.zen).toBe("https://opencode.ai/inference/openai/v1");
});
```

```typescript
// svc.test.ts (add to the file's existing fetch mock style)
import { fetchOpenCodeModels } from "@/lib/languageModels/svc";

test("opencode model fetch posts the plan", async () => {
  const fetchMock = jest.spyOn(global, "fetch").mockResolvedValue(
    new Response(
      JSON.stringify([
        {
          name: "deepseek-v4.1-flash",
          display_name: "DeepSeek V4.1 Flash",
          max_input_tokens: 128000,
          supports_image_input: false,
          supports_reasoning: false,
        },
      ]),
      { status: 200 }
    )
  );
  const result = await fetchOpenCodeModels({
    plan: "go",
    api_key: "secret",
  });
  expect(fetchMock).toHaveBeenCalledWith(
    "/api/admin/llm/opencode/available-models",
    expect.objectContaining({
      method: "POST",
      body: expect.stringContaining('"plan":"go"'),
    })
  );
  expect(result.models[0].name).toBe("deepseek-v4.1-flash");
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run:
`node node_modules/jest/bin/jest.js src/lib/languageModels/constants.test.ts src/lib/languageModels/svc.test.ts --ci --runInBand`
Expected: FAIL on missing enum/provider/fetch function.

- [ ] **Step 3: Implement frontend**

Add enum values, `PROVIDERS` entries (gateway icon `SvgPlug`), aggregator set,
model icon map, and the two names to the Gateways group in
`LanguageModelsPage`. Create a shared `OpenCodeModal` with a `plan` prop:
prefilled read-only-looking base, `APIKeyField` for `OpenCode Go/Zen`, a
Chat-Completions-only note, model selection with
`fetchOpenCodeModels`, display name, and access. Export
`OpenCodeGoModal`/`OpenCodeZenModal` wrappers for `PROVIDERS`. Add
`fetchOpenCodeModels` and a `fetchModelsForProvider` case. Add
`openCode.chatCompletionsNote` to all nine catalogs.

- [ ] **Step 4: Run tests to verify they pass**

Run the two Jest files, `tsc --noEmit`, and the nine-locale catalog test.
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add web/src/lib/languageModels web/src/views/admin/LanguageModelsPage.tsx \
  web/src/sections/modals/languageModels/OpenCodeModal.tsx \
  web/src/i18n/messages
git commit -m "feat: add opencode provider picker"
```

---

### Task 4: Build, deploy, document, and verify

**Files:**
- Modify: `docs/upstream/UPSTREAM.md`
- Modify: `README.md`
- Modify: `docs/blueprint/TRACEABILITY.md`
- Modify: `docs/delivery/2026-11-27-ci-gate.md`
- Add: `patches/0007-opencode-provider-presets.patch`
- Add: `docs/delivery/2026-11-27-opencode-provider-presets.md`

- [ ] **Step 1: Commit the upstream implementation**

Commit the backend and frontend changes from Tasks 1–3 in the upstream tree
before generating the patch:

```bash
git add backend web
git commit -m "feat: add opencode provider presets"
```

- [ ] **Step 2: Run full gates**

Run full web Jest, backend `test_opencode_providers.py`, `tsc --noEmit`,
Ruff on changed Python files, and `actionlint` if the workflow is touched.
Expected: all pass; record exact counts.

- [ ] **Step 3: Build and deploy**

Build backend and web images with the existing buildx commands. Stop the heavy
staging services during the web build if Colima OOMs. Recreate
`api_server`, `background`, `mcp_server`, `webhook_server`, and `web_server`;
restart nginx. Verify `/api/health`, login, and page title.

- [ ] **Step 4: Verify the picker**

Open `/admin/language-models` (or the current admin route) and confirm
`OpenCode Go` and `OpenCode Zen` appear in Gateways. Open each modal, confirm
the base URL, key field, and Chat Completions note. Do not save a fake key.

- [ ] **Step 5: Verify with a real key if available**

If the user supplies a valid OpenCode key, add one provider, fetch models,
select a model, save, and send a chat. If no key is available, mark this step
**blocked** and do not claim chat verification.

- [ ] **Step 6: Document and commit**

Update the current image digests, test counts, patch list/tree hash, and the
delivery note. Generate `patches/0007-opencode-provider-presets.patch` from the
upstream commit. Commit the root docs. State honestly whether live provider
creation/chat is passed or blocked.
