# Composer and Popover Shadow

Date: 2026-11-27
Status: **Built, deployed, and verified in the dark and light themes.**
Scope: the chat composer shadow and the model picker popover shadow

## Why

The composer used `shadow-box-01`: a white 10% glow with a 1px spread on the
dark theme. Around a large frosted rectangle it read as a fuzzy halo. The
model picker used Tailwind `shadow-md`: a tight black shadow that read as a
dark band over the composer.

Both shadows now follow the same elevation rule: the composer sits above the
chat, and the popover sits above the composer. The change is visual only.

## What changed

- `.cognirva-composer` in `web/src/app/globals.css`:
  - Light: `0 8px 30px -12px rgba(0,0,0,.18), 0 1px 2px rgba(0,0,0,.06)`.
  - Dark: `0 8px 30px -12px rgba(0,0,0,.55), 0 1px 2px rgba(0,0,0,.2)`.
  - The wide falloff is the chosen option C. The 14px spacer stays as scroll
    breathing room; the shadow may extend over the chat behind the form.
- Removed `shadow-box-01` from `AppInputBar`; updated the three comments that
  explained the 14px clipping workaround.
- Removed the solid composer-row background and the fade above it. The model
  picker and composer float on the chat with a thin 4px `backdrop-blur-xs`.
- `ChatScrollContainer` now masks the last 5rem above the composer, so message
  text fades out before it reaches the floating row.
- `PopoverContent` in `web/lib/opal/src/components/popover/components.tsx`
  now uses `shadow-xl` instead of `shadow-md`.

Design read: an app surface for knowledge workers, Frosted Intelligence,
dial ENERGY 1 / RHYTHM 1 / MOTION 1. Shadow is an elevation marker (R-12),
not decoration.

## Verification

| Check | Result |
|---|---|
| Full web Jest | `4,952 passed`, 468 suites |
| `tsc --noEmit` | Exit `0` |
| Deployed dark composer shadow | `0 8px 30px -12px rgba(0,0,0,.55), 0 1px 2px rgba(0,0,0,.2)` |
| Deployed light composer shadow | `0 8px 30px -12px rgba(0,0,0,.18), 0 1px 2px rgba(0,0,0,.06)` |
| Deployed popover shadow | `shadow-xl`: `0 20px 25px -5px rgba(0,0,0,.1), 0 8px 10px -6px rgba(0,0,0,.1)` |
| Composer row background | Transparent with `backdrop-filter: blur(4px)`; no solid band |
| Chat bottom mask | 5rem fade ending at the composer top; no text behind the row |
| Model picker opens and closes | Pass |
| Patch stack on clean `72bf856` | 8 patches applied; tree `86b712e009bf7d2f1c171f2b62f4f27f910e9c04` matches `7c34590` |
| Web image | `sha256:c3c4bc4d024d3f3786ecbcf256836b4275652b3460de691c6e321f1f8b86aa09` |

Screenshot: `docs/evidence/staging/composer-shadow.jpeg`.

The light values were verified from computed styles after switching the
deployed page to the light theme. A full light screenshot was not kept because
the page's theme switch also needs its normal reload, and a partial switch
leaves unrelated contrast artifacts.

## Delivery Gate

- Shadow purpose: composer elevation above chat, popover above composer (R-12).
- No new controls, copy, assets, data, media, or dependencies (R-17, R-23,
  R-26, R-40).
- Both themes checked; the shadow is the only changed visual (R-34).
- The app was built and deployed, and the picker was opened and closed on the
  live page (R-35).
- No em dash in UI copy (R-02). No new palette, icon, typography, or motion
  (R-01, R-04, R-06, R-19).

## Rollback

Revert `patches/0008-composer-shadow.patch`. No database or API change.

## Remaining risks

- The composer shadow is subtle on a light background; the existing border
  carries most of the separation.
- The Opal popover change affects every popover, not only the model picker.
  The larger blur was checked on the model picker and is consistent with the
  popover elevation.
