# Cloudflare Workers AI embeddings (EmbeddingGemma 2)

Date: 2026-11-28
Status: implemented
Scope: add a first-class Cloudflare Workers AI embedding provider with one
selectable model, `@cf/google/embeddinggemma-2`, and switch staging to it after
the admin supplies an API token.

## Why

Operators currently have two ways to use Workers AI embeddings: the generic
OpenAI-Compatible provider, which silently drops the task instruction prefix
that EmbeddingGemma 2 expects, or no option at all. A first-class provider keeps
the model's retrieval quality, gives the provider its own credentials and card,
and makes the choice visible next to the other cloud providers.

## What was verified

- `@cf/google/embeddinggemma-2` returns 768-dimension unit vectors.
  Two test inputs returned norms of 1.000000022 and 1.000000019.
- Context window: 8,192 tokens. Price: $0.0017 per million input tokens.
- Cloudflare documents zero data retention for this model.
- Workers AI exposes an OpenAI-compatible embeddings endpoint at
  `https://api.cloudflare.com/client/v4/accounts/{account_id}/ai/v1`.
- A live token attempt showed that the OpenAI-compatible endpoint rejects
  EmbeddingGemma 2's body with HTTP 400 (`oneOf at '/' not met`). The native
  endpoint, `/ai/run/@cf/google/embeddinggemma-2`, accepts the same `input`
  array and returns 768-dimension vectors. The provider uses the native
  endpoint.
- Cloudflare documents the prefixes `task: search result | query: ...` for
  queries and `title: none | text: ...` for documents.

## Design

### Provider

Add `EmbeddingProvider.CLOUDFLARE = "cloudflare"` to
`backend/shared_configs/enums.py`. The `embedding_provider.provider_type`
column is `varchar(50)`, not a Postgres enum, so no migration is needed.

The stored credentials stay in the existing columns:

- `provider_type`: the API/JSON value is `cloudflare`; SQLAlchemy stores the
  enum name `CLOUDFLARE` in the varchar column
- `api_key`: the Cloudflare API token, encrypted by the existing
  `EncryptedString` column
- `api_url`: `https://api.cloudflare.com/client/v4/accounts/{id}/ai`

Keeping the full base URL in `api_url` means the backend stays generic and a
future AI Gateway preset only changes the URL.

### Model registry

Add one selectable cloud spec:

| Field | Value |
| --- | --- |
| provider | `cloudflare` |
| model | `@cf/google/embeddinggemma-2` |
| dimensions | 768 |
| normalize | false (the provider already returns unit vectors) |
| prefixes | empty in the spec; applied inside the provider call |

Add `cloudflare` to `_REGISTRY_ONLY_CLOUD_PROVIDERS`, so only registry models
are accepted for this provider.

`reduced_dimension` stays unsupported in v1. The model supports 128/256/512/768
Matryoshka sizes, but any size other than 768 needs its own verified re-index
and is not part of this change.

### Request path

In `CloudEmbedding._embed_once`, handle `CLOUDFLARE` before the
`EmbeddingModelTextType.get_type` lookup, which has no entry for this provider:

1. Prefix each text by `text_type`:
   - `QUERY` -> `task: search result | query: {text}`
   - `PASSAGE` -> `title: none | text: {text}`
2. POST `{"input": [...]}` to `{api_url}/run/{model}` through the existing
   `http_client`. The response is `result.data`; sort it by `index`.
3. Cap each request at 100 inputs. Workers AI does not document a batch limit,
   so 100 is a conservative bound.
4. Map 401 and 403 to the provider auth error. Other 4xx responses become
   `EmbeddingRequestRejectedError` without a retry.

`normalize` stays false because the vectors are already unit length.

### Admin UI

Add a `CLOUDFLARE` entry to `web/src/lib/searchSettings/constants.ts`:

- display name "Cloudflare Workers AI"
- the existing `SvgCloudflare` logo
- model `@cf/google/embeddinggemma-2`, 768 dimensions, no prefixes
- docs link to the model page, costs link to Workers AI pricing

Add a `CloudflareProviderModal` with two fields:

- Account ID, validated as 32 lowercase hex characters
- API token, required on connect and optional on edit to keep the stored token

The modal builds `https://api.cloudflare.com/client/v4/accounts/{id}/ai`
and sends it as `apiUrl`. On edit, the account ID is parsed back from the stored
URL. If the stored URL is not a Workers AI URL, the modal shows the raw base URL
field instead, so an AI Gateway URL is never silently rewritten.

Until a token is entered the card shows the existing `unconnected` state; an
admin clicks it, enters the account ID and token, and the probe validates the
dimension before anything is staged.

### i18n

Add the provider, modal, validation, and model-description strings to all nine
catalogs (`ar`, `de`, `en`, `es`, `fr`, `ja`, `ko`, `pt`, `zh`). The catalog
test enforces key and ICU parity.

## Result

Patch: `patches/0012-cloudflare-embedding.patch`. Tree
`cb11e4a53800ac1b00fe8991978db6599c61e5f2` matches `227b161`.

| Check | Result |
| --- | --- |
| Registry parity, backend | 1 passed |
| Cloudflare request path | 6 passed |
| Existing embedding regression | 57 passed |
| Cloudflare helper tests | 4 passed |
| Credentials modal render | 2 passed; mutation checks failed first |
| Search Settings, Index Settings, catalog | 55 passed |
| Full web Jest | 4,962 passed in 472 suites |
| Targeted backend files | 75 passed on the affected files |
| `tsc --noEmit` | exit 0 |
| `ruff check` and `ruff format --check` | pass |
| `oxlint` on changed web files | pass |
| Patch stack on clean `72bf856` | 16 patches; tree matches `fa0d30d` |
| Deployed images | Web `sha256:40ff8c4d…`, backend `sha256:c027277c…` |
| Public host and health | `200` and `200` |
| Admin card and connect modal | Card lists the model; modal shows Account ID and API Key; no console errors |
| Live probe, switch, re-index | Pass: probe returned 768; PRESENT index has 1,493 chunks; a live query cited `security-policy.md` and `company-handbook.md` |

## Security and licensing

- The token is stored only in the encrypted `api_key` column and is never
  logged. The existing sanitizer masks it in provider errors.
- The default destination is `api.cloudflare.com`. A stored custom base URL
  must use HTTPS, and the modal preserves it instead of rewriting it.
- Cloudflare documents zero data retention for this model. Production use still
  needs provider approval and a DPA; this change targets the synthetic staging
  corpus only.
- No Enterprise code is copied. The change is an upstream patch `0012` and
  keeps upstream notices intact.

## Verification

Backend:

- unit test that a query and a passage get the documented prefixes
- unit test that the provider batches at 100 inputs on the native endpoint
- unit test that 401, 403, and a rejected body map to the right error
- unit test that a 768-dimension response is accepted and a different dimension
  is rejected by the probe
- registry parity test with the web constants
- targeted pytest for search settings and the embedding provider API

Web:

- modal validation: account ID shape, token required on connect only
- registry parity with the backend
- catalog key and ICU parity
- full Jest, `tsc --noEmit`

Live (blocked until a token is entered):

- connect the provider, run the probe
- switch the PRESENT embedding model and re-index the six staging documents
- confirm search, citations, and the index status page

## Review fixes

The independent review found one Critical and three Important issues. All are
fixed, each with a test that failed first:

- A 403 from a token without Workers AI permission now raises the provider
  authentication error, not a generic failure. `openai.PermissionDeniedError`
  and HTTP 403 are mapped with the 401 case.
- The probe rejects a dimension that differs from the selectable registry spec,
  so a gateway returning 512 dimensions cannot be saved as a 768-dimension
  provider.
- After the review, a live token attempt showed the OpenAI-compatible endpoint
  rejects EmbeddingGemma 2's body. The request path now uses the native
  `/ai/run/{model}` endpoint, and the tests run against a mock Workers AI
  transport.
- The custom-URL parser is anchored to
  `https://api.cloudflare.com/client/v4/accounts/{id}/ai/v1`. A proxy URL that
  mirrors that path is preserved, and custom URLs must use HTTPS.
- The tests now assert the model, key, omitted dimensions, total result count,
  `alwaysTest`, and the no-call state while the form is invalid.

Minor review items fixed: the registry guard comment, the provider-order test
name, and the `provider_type` wording. Deferred: none.

## Live evidence

- The rebuilt web image serves `/admin/index-settings`. The Cloud-based tab lists
  **Cloudflare Workers AI** with `@cf/google/embeddinggemma-2` and the 768-dimension
  description.
- **Connect** opens the setup modal with **Account ID** (32-character hint) and
  **API Key**. The form has no console errors and the Connect button stays disabled
  until both fields are valid.
- The background supervisor runs nine programs, OpenSearch has zero restarts and no
  OOM kill, and the public host returns `200`.
- The admin entered an Account ID and API token. The probe returned 768, and
  the model became PRESENT in `danswer_chunk_@cf_google_embeddinggemma_2__danswer_alt_index`.
- The index holds 1,493 chunks from six documents; `master.pdf` supplies 1,488.
- A live query, "What does the security policy say about data retention?",
  answered with the four retention periods and cited `security-policy.md` and
  `company-handbook.md`. No console errors.
- Query embedding latency is high and variable: the API log shows 2.5 to 25
  seconds per query embedding, and the live answer took about 90 seconds
  end-to-end. Correctness is verified; latency is a production risk.
- A token attempt on the old OpenAI-compatible path returned HTTP 400. The
  provider now calls the native `/ai/run/{model}` endpoint, which the live
  probe and query confirm.

## Delivery Gate

- R-02 PASS: no em dash in the new UI copy.
- R-03 not verified: the modal uses the shared Opal `Modal.Content width="md"`.
  The desktop viewport has no overflow; a mobile viewport was not available in
  this browser.
- R-17, R-18, R-36 PASS: no statistics, testimonials, or performance claims.
- R-23 PASS: no new asset. The card reuses `SvgCloudflare` from Opal.
- R-24 PASS: no navigation change.
- R-25 PASS: existing text and surface tokens; no new color.
- R-26 PASS: the card opens the modal; Cancel and Escape close it; Connect
  submits only when the form is valid.
- R-27 PASS: the card has unconnected, connected, current, and selected states;
  the modal has inline validation and an error toast.
- R-28 PASS: no FAQ.
- R-32 PASS: native Opal inputs and buttons; Escape closes the modal.
- R-33 PASS: no script patching.
- R-34 PASS: the modal renders with the same structure, labels, and contrast
  in light and dark. Screenshots:
  `docs/evidence/staging/cloudflare-embedding.jpeg` (dark) and
  `docs/evidence/staging/cloudflare-embedding-light.jpeg` (light).
- R-35 PASS: built and deployed. Cloud-based to Cloudflare Workers AI to Connect
  opened the modal with Account ID and API Key; Escape closed it; no console
  errors. Screenshots: `docs/evidence/staging/cloudflare-embedding.jpeg`
  (dark) and `docs/evidence/staging/cloudflare-embedding-light.jpeg` (light).
- R-37 PASS: the Frosted Intelligence direction applies; no new visual language.
- R-38 PASS: no fabricated content; the live probe is marked blocked.
- R-39 PASS: visible labels, native controls, and the existing Opal card button.
- R-40 PASS: no media, no third-party script, no performance claim.

Purpose-Gate: no new gradient, icon, typography, background, badge, glass,
shadow, glow, card layout, or motion. The card and modal reuse the existing
provider pattern. Liveliness: the existing dials apply; this change adds no new
section, palette, or motion.

## Rollout

1. Merge the patch and deploy the web and backend images.
2. In Admin -> Index Settings -> Cloudflare Workers AI, enter the account ID
   and API token. The probe must return 768.
3. Switch the embedding model and re-index the six staging documents.
4. Record the result in `docs/delivery/2026-11-28-cloudflare-embedding.md`.

## Rollback

Switch the embedding model back to
`ibm-granite/granite-embedding-97m-multilingual-r2` and re-index. The
Cloudflare provider row can stay connected; disconnecting it is optional.

## Risks

- **Batch limit.** 100 is conservative, not verified. If Workers AI rejects it,
  the probe or the first index attempt fails loudly before data is written.
- **Prefix quality.** The prefixes are the ones Cloudflare documents. Any change
  needs a new re-index, not an in-place edit.
- **Third-party data.** Staging uses synthetic documents. Production needs the
  provider approval described above.
- **Token scope.** A token with Workers AI Read is enough. A broader token would
  work but violates least privilege.

## Not in scope

- multimodal (image, video, audio) embeddings
- AI Gateway routing, caching, or logging
- reduced output dimensions
- other Workers AI embedding models
- changing the default self-hosted model
