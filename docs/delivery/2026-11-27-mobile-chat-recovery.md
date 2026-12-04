# Mobile Chat Stream Recovery

Date: 2026-11-27
Status: **Fixed, tested, built, and deployed.**
Scope: web chat stream recovery after a mobile tab is hidden or the network
drops
Host: `https://demo-cognirva.crafyne.com`
Data: synthetic corpus only
Upstream commit: `9e7335b`
Patch: `patches/0004-mobile-chat-recovery.patch`
Web image: `sha256:4dd5b8534a3f63eba6c7ce293aab815d7319692f616700cef4d17e8023aa95a4`

## Symptom

On mobile, leaving the chat page while an answer is running showed:

- `Error: network error` on the answer row.
- `Could not confirm that the response finished. Check again before sending
  another message.`
- The input stayed blocked.
- The answer was still running on the server, and a full refresh displayed
  the continuation.

## Root cause

- A hidden or backgrounded mobile tab can suspend or abort the streaming
  `fetch`. The browser also aborts the stream when the chat page unmounts.
- The stream reader writes a network error, then `settleChatSession` tries to
  confirm completion. If the status or history read also fails, it saves
  `chatState: "unconfirmed"`.
- Recovery existed only on a component mount or chat-id change. A page that
  stayed mounted while hidden had no `visibilitychange`, `pageshow`, or
  `online` handler, so it never retried. Refreshing remounted the page and
  triggered the existing recovery.
- Server-side evidence from the affected synthetic session
  (`15092d99-b595-41cc-a18d-5eefe4df62d3`):
  - Assistant message `249` was `response_status=running` with the reserved
    placeholder text.
  - Redis still held the `chatstream_…_249` buffer with a TTL.
  - The response had four `research_agent` calls; the run was still working.

## Change

`web/src/hooks/useChatSessionController.ts` now listens for
`visibilitychange`, `pageshow`, and `online`. When the page is visible and the
current session is either:

- `unconfirmed`, or
- `streaming` with an aborted controller,

it calls the existing `settleChatSession({ mode: "recovery" })` path. That
path reattaches the current stream when it can, waits for the server to finish,
and reloads the saved history when it cannot.

A second check runs 500 ms later to catch a stream error delivered just after
the tab becomes visible. An in-flight guard prevents duplicate automatic
recoveries for the same session.

No backend, database, or Gateway change.

## Files changed

Upstream:

- `web/src/hooks/useChatSessionController.ts`
- `web/src/hooks/useChatSessionController.test.tsx`

Cognirva repository:

- `patches/0004-mobile-chat-recovery.patch`
- `docs/delivery/2026-11-27-mobile-chat-recovery.md`
- `docs/upstream/UPSTREAM.md`
- `README.md`
- `docs/blueprint/TRACEABILITY.md`

## Upstream compatibility

Additive patch on top of `0001`–`0003`. The four-patch stack applies to a clean
`72bf856…` checkout; the resulting tree hash matched `9e7335b` during patch
validation. No Enterprise code, migration, or dependency change.

## Verification

| Check | Result |
|---|---|
| New tests | 4: `visibilitychange`, `pageshow`, `online`, and aborted `streaming` |
| Controller test file | 36 passed |
| Full web Jest | 4,946 passed, 467 suites |
| `tsc --noEmit` | Exit `0` |
| `oxlint` on changed files | Exit `0` |
| Web image build | `sha256:4dd5b853…`, 124,359,322 bytes |
| Deployed image | `onyx-web_server-1` runs `sha256:4dd5b853…` |
| API / web after deploy | `200` / `200` |
| Page title / favicon | `Cognirva` / `/cognirva.ico` `200` |
| Live mobile viewport | iPhone 13 emulation: send, interrupt network, dispatch recovery, answer visible, no `Could not confirm`, no `network error`, no reload |

The live harness used Chromium with the iPhone 13 viewport and user agent. It
did not reproduce the exact iOS Safari suspension, so the unit tests are the
primary proof of the state transition. The live run confirms the deployed
image still answers and recovers without a page reload.

## Deployment notes

- Built with `SKIP_TYPE_CHECK=1`; type checking was run separately.
- The Colima VM needed the API, OpenSearch, background worker, model servers,
  MCP, webhook, and object store stopped during the Next build to avoid an
  out-of-memory kill. The stack was restarted after the build.
- Only `web_server` was recreated; nginx was restarted.
- Three test chats created by the live harness were deleted.

## Remaining risks

- The AI Gateway returned `2003` rate-limit errors during long Deep Research or
  context-selection runs at the time of this fix. The Gateway was later raised
  from `60` to `180` requests/minute; the `$5/day` and `$50/month` spend caps
  stayed. The UI fix still matters because it shows the eventual result or error
  without a refresh. See `docs/delivery/2026-11-27-gateway-rate-limit.md`.
- A real iOS Safari background/foreground cycle was not run on a physical
  device. The event handlers are standard, but device testing is still needed.
- If the recovery status read itself fails repeatedly, the user may still need
  `Check again` or a refresh.
- The 500 ms second check is a heuristic, not a guarantee.
- The live harness did not force the `unconfirmed` state before recovery; it
  verified the deployed answer path, not the exact failure state.

## Rollback

Revert `9e7335b` and remove `patches/0004-mobile-chat-recovery.patch`, or
rebuild from the previous web image if it is still present locally. No database
or backend rollback is required.
