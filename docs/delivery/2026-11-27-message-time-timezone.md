# Message Time Consistency

Date: 2026-11-28
Status: **Fixed, deployed, and verified.**
Scope: timezone source for chat message timestamps and other Intl surfaces

## Problem

The API returns `time_sent` in UTC, for example
`2026-11-27T15:35:27.901890Z`. The server formatted timestamps in UTC while
the browser day label used local time. In Asia/Taipei the message showed
`Yesterday at 3:35 PM` instead of `Yesterday at 11:35 PM`.

## Fix

The timezone is now stored once and used by both sides:

- `onyx_timezone` cookie, set by `TimeZoneSync` from
  `Intl.DateTimeFormat().resolvedOptions().timeZone`.
- `getRequestConfig` returns that timezone, so server formatting uses it.
- `NextIntlClientProvider` receives the same timezone, so client formatting
  uses it.
- `TimeZoneSync` refreshes once after setting the cookie. After that, server
  and client render the same zone.
- `MessageTime` goes back to the shared formatter, so there is one source of
  truth.

The cookie lasts one year. Unknown or missing values fall back to UTC.
Existing stored timestamps are unchanged.

## Verification

| Check | Result |
|---|---|
| `tsc --noEmit` | Exit `0` |
| Web Jest | `4,954 passed`, 469 suites |
| TimeZoneSync tests | 4 passed, including detached-method regression |
| Live browser zone | `Asia/Taipei` |
| Cookie | `onyx_timezone=Asia%2FTaipei` |
| Stored timestamp | `2026-11-27 15:35:27+00` |
| Rendered timestamp | `Yesterday at 11:35 PM` |
| Browser console errors | None |
| Patch stack on clean `72bf856` | 9 patches applied; tree `389d54c9c453e1e536633654f337b34d31011952` matches `2ab6cd2` |
| Web image | `sha256:b2e2c3ab77f8959951a79e550e1a83279e198248fd728294ea870aeea9e2cbdf` |

Screenshot: `docs/evidence/staging/message-time-local.jpeg`.

## Rollback

Revert `patches/0009-message-time-timezone.patch`. The cookie is ignored and
timestamps return to server-zone formatting.

## Remaining risks

- The first visit sets the cookie and refreshes once. Until that refresh, the
  server fallback is UTC.
- A user who changes the operating-system timezone gets the new zone on the
  next page load; the cookie is refreshed then.
- Other date surfaces now inherit the same timezone through next-intl, which
  is the intended consistency change.
