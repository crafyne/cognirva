# Mobile model selector

Date: 2026-11-29
Status: fixed and deployed, pending phone verification

## Symptom

On a phone, the model selector beside the welcome greeting is hidden when the
keyboard opens. The greeting is clipped and the selector cannot be reached
while typing.

## Root cause

The selector lived inside the welcome area (`AppPage.tsx`, `row-start-1` with
`min-h-0 overflow-hidden`). The mobile keyboard shrinks the viewport, the
welcome row loses height, and the overflow clip removes the selector. The
composer row only rendered its own selector when `appPosition.isChat()`, so a
new session had no selector once the welcome area clipped.

## Fix

- Remove the selector from the welcome greeting row.
- Render it above the composer for new sessions, agents, and chats through
  `showComposerModelSelector`.
- Keep the existing search-mode and provider guards.
- The selector now stays visible while typing on every screen size.

The welcome area keeps the logo and greeting. The selector sits above the
composer, the same place a chat already used.

## Multi-model pills

The selected-model row used `shrink-0` with no wrapping. With two or three
long model names, the extra pills overflowed the composer and disappeared on
a phone. The row now wraps (`flex-wrap`, `min-w-0`) and each pill keeps
`shrink-0`, so every selected model is visible on its own line.

Files: `web/src/sections/model-selector/MultiModelSelector.tsx`.

## Verification

- `tsc --noEmit`: exit 0.
- `MultiModelSelector` tests: 35 passed.
- Full web Jest: 4,962 passed in 472 suites.
- Deployed web image: `sha256:40ff8c4dde7049cba78f4227c932637ba82777f62effc376fad40fd785c49b43`.
- Local health: `200`. Public host: `302` to Cloudflare Access.
- The picker popover opens upward (`side="top"`), away from the keyboard.
- Phone check: pending.

## Files

- `web/src/views/AppPage.tsx`
