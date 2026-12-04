# Workspace Timezone for Admin and User Surfaces

Date: 2026-11-28
Status: **Built, deployed, and verified.**
Scope: workspace timezone setting, admin display, user fallback

## What changed

- `Settings.default_timezone` (IANA zone, default `Asia/Jakarta`) with a
  `ZoneInfo` validator and the `settings.default_timezone_change` audit event.
- Admin **Chat Preferences** now has:
  - **Workspace Time Zone** searchable selector.
  - **Admin Time Display** selector: workspace zone or UTC.
- `AdminSSChrome` wraps admin pages in a `NextIntlClientProvider` using the
  workspace zone, or UTC when `onyx_admin_timezone=UTC` is set. It ignores the
  user browser cookie, so two admins compare the same timeline.
- User surfaces keep the `onyx_timezone` browser cookie. When it is absent,
  `getRequestConfig` and the root provider fall back to the workspace zone
  instead of UTC.
- Audit exports and stored timestamps remain UTC. Only display changes.

## Verification

| Check | Result |
|---|---|
| Backend settings tests | `5 passed` |
| Full web Jest | `4,956 passed`, 470 suites, serial (current branch total) |
| `tsc --noEmit` | Exit `0` |
| Admin page | `Workspace Time Zone` = `Asia/Jakarta`; `Admin Time Display` = `Workspace time zone (Asia/Jakarta)` |
| UTC toggle | Cookie `onyx_admin_timezone=UTC`; selector shows `UTC`; removing the cookie returns to the workspace zone |
| Workspace setting API | `Asia/Makassar` accepted, then `Asia/Jakarta` restored |
| User fallback | With no `onyx_timezone` cookie, server HTML carries `Asia/Jakarta` |
| Browser console errors | None |
| Patch stack on clean `72bf856` | 11 patches applied; tree `db348b40646ca63f95c1b50723c0260b52e50896` matches `3ba29a8` |
| Web image | `sha256:66b2c02ed3204fe3ef493b414c0bd43c75fb9400758d54a5fd85c0b5999b9d9c` |
| Backend image | `sha256:ea3e0d08484dfa6dc16924262b1f4d9bfafd278823b492f9da95a0ef3bc42a55` |

## Review fixes

- Re-picking the current workspace zone is a no-op, not an empty PATCH.
- Re-picking the current admin display option is a no-op, not a silent reset.
- `getWorkspaceSettings` is wrapped in React `cache()`, so a request reads
  settings once. The root layout skips the read when the cookie is valid.
- The admin provider passes only `timeZone`; next-intl inherits locale and
  messages from the root provider, so the catalog is not serialized twice.
- The settings test remains lint-clean, and the staging docs match the restored
  indexing server and expanded worker profile.

## Why this split

- Users want their own clock for chat.
- Admins need one comparable timeline across users, connectors, jobs, and
  logs.
- UTC remains the canonical storage and export format.

## Rollback

Revert `patches/0010-workspace-timezone.patch`. The `default_timezone` field
falls back to the model default and admin pages use the root provider again.

## Remaining risks

- The admin display choice is per browser cookie, not per admin account.
- A user's first visit still sets the browser cookie and refreshes once.
- Changing the workspace zone does not rewrite stored timestamps; it only
  changes display.
