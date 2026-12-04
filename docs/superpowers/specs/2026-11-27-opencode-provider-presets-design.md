# OpenCode Provider Presets (Plan A) — Design

Date: 2026-11-27
Status: **Approved and implemented. See the endpoint amendment below.**
Approach chosen: two first-class provider presets, `OpenCode Go` and
`OpenCode Zen`.

## Amendment 2026-11-27: Console endpoints

OpenCode moved Go and Console (the pay-as-you-go plan shown as Zen) to
`opencode.ai/inference`. The implemented presets use:

- Go chat: `https://opencode.ai/inference/go/openai/v1`
- Go models: `https://opencode.ai/inference/go/v1/models`
- Console chat: `https://opencode.ai/inference/openai/v1`
- Console models: `https://opencode.ai/inference/v1/models`

Go requires a stable conversation ID in `x-opencode-session`. The backend
sends `ses_<chat_session_id>` on chat-turn requests, generates a one-off ID
for a request outside a chat turn, and strips the header for every other
provider.

## Intent

Admins can add either OpenCode plan from the normal provider picker, enter an
API key, fetch the available models, choose which models are visible, and use
them for chat and retrieval. Keys are per provider and supplied by the admin;
no key is committed or shared by the code.

## Goals

- Two cards in the admin provider picker (current endpoints in the
  amendment above):
  - `OpenCode Go` → `https://opencode.ai/inference/go/openai/v1`
  - `OpenCode Zen` → `https://opencode.ai/inference/openai/v1`
- The setup form is prefilled with the plan's fixed base URL; the admin enters
  only the API key plus normal display/access settings.
- Fetch models from the selected endpoint after the key is entered.
- Create and edit providers through the existing encrypted provider storage.
- Chat, streaming, citations, and model visibility use the existing
  OpenAI-compatible path.
- Labels and errors exist in all nine locale catalogs.
- No API key in the repository, logs, test fixtures, or error messages.

## Non-goals

- No shared router/proxy that merges Go and Zen into one base URL.
- No built-in OpenCode billing, subscription validation, or key sharing.
- No automatic default model; the admin chooses.
- No support for every OpenCode surface in phase 1. Only models that accept
  OpenAI **Chat Completions** are in scope.
- No custom per-model base URLs.

## Findings and constraints

- Onyx stores one `api_base` per provider, so Go and Zen must be two providers.
- OpenCode Go and Zen use different base URLs and billing models.
- Onyx's existing OpenAI-compatible path maps a provider to one API surface.
  Adding the two presets to that surface is enough for LiteLLM client
  construction; no new transport is needed.
- **Zen model coverage is the important limit.** OpenCode documents that some
  Zen models use OpenAI Chat Completions, while GPT models use the Responses
  API and Claude models use an Anthropic-compatible path. This preset only
  guarantees Chat Completions models. A Zen premium model that needs another
  surface may fail until that surface is added separately. The setup modal
  will say this plainly.
- `/models` does not say which wire surface a model uses, so the UI cannot
  reliably filter by surface. The admin must select models they have tested.
- The local `opencode-go` auth key was rejected with `401 Invalid credential`
  when tested against both endpoints. It is not used by this design; each
  provider gets a fresh key from the admin.

## Approaches considered

1. **Two presets (chosen).** Separate cards, fixed base URLs, clear billing,
   simple model cache per plan.
2. **One preset with a Go/Zen selector.** One card, but the stored base URL
   changes with a form field, model caches are per plan, and billing is less
   obvious. Rejected.
3. **Document the generic OpenAI-Compatible provider.** No code, but it is not
   a preset and asks the admin to know the base URLs. Rejected by the request.

## Design

### Backend

- Add `OPENCODE_GO` and `OPENCODE_ZEN` to `LlmProviderNames`, provider display
  names, and the well-known provider list.
- Add constants for both names and fixed default base URLs.
- Register both in the OpenAI Chat Completions surface so LiteLLM receives
  `custom_llm_provider="openai"` and the stored base URL.
- Register both as dynamic/aggregator providers so their model lists come from
  `/models`, not a hardcoded catalog.
- Send `x-opencode-session: ses_<chat_session_id>` on OpenCode chat
  requests, and only those requests.
- Add a provider-specific model-fetch endpoint
  (`POST /api/admin/llm/opencode/available-models`) that:
  - accepts the plan/provider and API key;
  - uses only the fixed base URL for that plan (no arbitrary URL from the
    client, avoiding SSRF);
  - calls `/models` with a browser-like User-Agent;
  - skips obvious non-chat models;
  - returns model names, display names, context length, and capability hints;
  - never logs the key.
- Persist the provider with the existing encrypted API-key storage and existing
  model-configuration sync.
- Validation: only the two known plans; reject unknown plan strings; keep
  masked-key update behavior consistent with other providers.

### Frontend

- Add both enum values and provider entries to the language-model constants.
- Place both cards in the existing **Gateways** group.
- Use a shared `OpenCodeModal` component with a `plan` prop:
  - read-only/prefilled API base;
  - API key field with a link to `https://opencode.ai/auth`;
  - “Fetch models” action;
  - model selection, display name, and access settings;
  - clear note that phase 1 supports Chat Completions models.
- Add a generic provider icon (plug/CPU) or a dedicated OpenCode asset if one
  is supplied. No fabricated brand asset.
- Add locale keys for names, descriptions, errors, and the Chat Completions
  note in all nine catalogs.

### Tests

Backend:

- Both providers appear in the well-known provider listing with the correct
  base URL and display name.
- Both resolve to the OpenAI Chat Completions surface.
- Model fetch uses the fixed plan URL and mock `/models` data; a key is sent
  only in the Authorization header; no key appears in logs.
- Invalid/expired key returns a clean error.
- Unknown plan is rejected.

Frontend:

- Provider picker shows `OpenCode Go` and `OpenCode Zen`.
- The modal starts with the right base URL for each card.
- Submitting sends the right provider name and key.
- Fetched models render and can be selected.
- i18n key parity test passes.

Manual:

- Add each provider with a valid key, fetch models, select one, set visibility,
  save, and send a chat.
- Edit the provider without retyping the key; delete it.
- Confirm no key appears in the UI after save, logs, or git.

## Acceptance criteria

- An admin can add either plan from the picker in under a minute after obtaining
  a key.
- The provider is usable in chat with a compatible model.
- A failed key shows a useful error and does not save a broken provider.
- No secret is committed.
- Web Jest, backend tests, typecheck, Ruff, and the build pass.

## Rollback

Remove the two presets, their model-fetch route, frontend entries/modal, and
locale keys. Existing custom OpenAI-Compatible providers remain untouched.
No database migration is needed.

## Open question for approval

Phase 1 is **OpenAI Chat Completions only**. Do you approve that scope, or do
you also need a separate Responses/Anthropic surface so Zen GPT/Claude models
work? That decision changes the size and risk of the work.
