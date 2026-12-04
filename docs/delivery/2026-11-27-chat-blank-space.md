# Chat Blank Space and Truncated Answer

Date: 2026-11-27
Status: **Fixed and deployed, including a notice and manual Continue action for
truncated answers. Existing truncated messages are not rewritten.**
Scope: mobile chat layout, Gemma 4 output length, and continuation
Host: `https://demo-cognirva.crafyne.com`
Data: synthetic corpus only
Upstream commits: `b2b5a8c` (blank fill), `233c9a5` (output-limit notice)
Patches: `patches/0005-mobile-chat-blank-fill.patch`,
`patches/0006-output-limit-continuation.patch`
Web image: `sha256:926619bcc81b08095e45ed8f46991d43e52f69a4bcc085af4331128f54c58e6b`
Backend image: `sha256:7265245198321c2cb064849159a2ebb4113b3fcc95199987e7eec9bb69e5e7a0`

## Symptom

- A long empty area appeared below a chat answer on mobile.
- In one screenshot the answer ended mid-word at “NVIDIA H”.
- In another the message area looked completely blank above the composer.

## Root cause

Two separate issues overlapped:

1. **The answer was truncated by the Worker output cap.**
   - Worker `MAX_OUTPUT_TOKENS` was `1024`.
   - Message `339` in chat `d507cf4e-48b0-44bb-b2ac-59d72ede19ab` was
     `4711` characters and ended at “NVIDIA H”.
   - Its saved response item had `stop_reason: "length"`.
   - The model was still generating, but the proxy cut it off.

2. **The latest turn was forced to fill the mobile viewport.**
   - `ChatUI` applied
     `min-h-[calc(100cqh - 3rem - var(--app-composer-height))]` to the latest
     turn at every width.
   - On a 390 × 664 viewport that computed to `390px`. A short or folded turn
     therefore left a large blank block.
   - The composer footer is `150px` and the chat content has `pb-8` (`32px`).
     At the bottom, the last turn ended at `458px` and the composer started at
     `490px`: a visible `32px` clearance, with `150px` behind the composer.

## Change

- Worker output cap: `1024` → `4096`.
- Latest-turn minimum height: applied only from the `md` breakpoint up.
  Mobile now computes `minHeight: auto`.
- The backend maps `finish_reason="length"` to a `length` stop packet for
  live streams, replay, and saved history.
- The latest answer shows “The answer reached the output limit.” with a
  **Continue** button. Continue sends a localized follow-up prompt that asks
  the model to resume without repeating.
- The notice and action are translated in all nine catalogs.
- No database migration or Gateway rate-limit change in this fix.

## Verification

| Check | Result |
|---|---|
| Worker `/health` | `max_output_tokens: 4096` |
| Long completion through Onyx | 8,146 characters |
| Completion tokens | 1,669 |
| Stop reason | `stop` |
| Elapsed | 32.7 s |
| Mobile 390×664: latest-turn min-height | `auto` |
| Mobile: content bottom / composer top | `458px` / `490px` |
| Mobile: visible gap | `32px` |
| Web Jest | 4,947 passed, 467 suites |
| Backend agent tests | 47 passed |
| `tsc --noEmit` | Exit `0` |
| `oxlint` | Exit `0`; pre-existing warnings only |
| Live saved chat | Notice and Continue button visible after reload |
| Deployed images | `sha256:926619…` web, `sha256:726524…` backend |

The answer test used the Onyx provider path, not a direct Worker call. The
`.dev.vars` proxy token is stale and a direct call returned `403`; this does not
affect the Onyx provider key.

## What this fixes

- New answers can exceed 1,024 output tokens and finish instead of stopping
  mid-word.
- A short or folded latest turn no longer reserves a full mobile viewport.
- The remaining visible `32px` above the composer is intentional breathing
  room; the `150px` under it is the composer overlay area, not content.

## What this does not fix

- **Existing truncated messages stay truncated.** The saved message `339`
  ended at “NVIDIA H”; the UI cannot reconstruct the missing text. Regenerate
  or ask again to get a complete answer.
- `4096` is still a finite cap. An extremely long answer can hit `length`
  again. The Continue action is manual; there is no automatic loop.
- The full four-agent Deep Research turn was not rerun end-to-end. The long
  completion test proves the cap, not the exact research flow.
- The Gateway still has a global `180/min` limit and `$5/day`/`$50/month`
  spend caps.
- The mobile layout still leaves the composer clearance; a fully edge-to-edge
  composer would require a larger layout change.

## Rollback

- Set the Worker cap back to `1024` and redeploy the content.
- Revert `b2b5a8c` and `patches/0005-mobile-chat-blank-fill.patch`, then rebuild
  the web image.
- Revert `233c9a5` and `patches/0006-output-limit-continuation.patch`, then
  rebuild the web and backend images.
- No database migration or backend rollback is required.

## Files changed

- `deploy/cloudflare/gemma-proxy/src/index.js`
- `web/src/sections/chat/ChatUI.tsx` (upstream)
- `web/src/lib/timeline/chat/message/messageComponents/AgentMessage.tsx` (upstream)
- `web/src/app/app/services/streamingModels.ts` (upstream)
- `web/src/i18n/messages/*.json` (upstream)
- `backend/onyx/chat/presentation.py` (upstream)
- `backend/onyx/server/query_and_chat/session_loading.py` (upstream)
- `patches/0005-mobile-chat-blank-fill.patch`
- `patches/0006-output-limit-continuation.patch`
- `docs/delivery/2026-11-27-chat-blank-space.md`
- `docs/deployment/cloudflare-gemma4.md`
- `docs/deployment/demo-access-and-budget.md`
- `docs/delivery/2026-11-27-ci-gate.md`
- `docs/upstream/UPSTREAM.md`
- `README.md`
- `docs/blueprint/TRACEABILITY.md`
- This delivery note
