# Production Gates

Date: 2026-11-28 (updated 2026-11-29)
Status: **Not ready for production. Staging is stable and indexing is restored.**
Scope: the release gates that remain between staging and a pilot

## Gate status

| Gate | Status | Evidence or blocker |
|---|---|---|
| EE boundary | Pass | `check-ee-boundary.sh` passes on the patched tree |
| Brand strings | Pass | `check-brand-strings.py` passes on 9 catalogs |
| Web tests | Pass | `4,962 passed`, 472 suites, serial |
| TypeScript | Pass | `tsc --noEmit` exit `0` |
| Backend full unit suite | Pass | Hosted: `17,604 passed`, 24 skipped. One 2.0-second snippet timing check failed once and is fixed in `0014` (4.0 seconds). OIDC passes `14/14` over HTTPS. The sandbox ctime and PPTX flakes did not fail the Ubuntu run |
| E2E | Partial | Manual click-through passed: a chat query cited `security-policy.md`, and `e2e-upload-2026-11-29.txt` was processed and answered with the exact code word. The mobile model selector is moved above the composer in `0015`, and multi-model pills wrap in `0016`. The Playwright suite is not run |
| CVE remediation | **Pass with exception** | 1 critical (`CVE-2026-6653`, libxml2) accepted by Aris Miliyansah until 2026-12-31; Debian trixie marks it `no-dsa` and the fix is only in sid/forky. 217 high across the three images; 24 fixable |
| Image signing | **Pass** | Keyless cosign via GitHub OIDC in run `46202116261`. GHCR: web `7fa63549…`, backend `c3593386…`, model-server `d22bb1f5…`. `cosign verify` passed in the workflow. Signatures are in the public Sigstore log; images stay private in GHCR |
| Cloudflare Access | **Pass** | App `Cognirva staging` (`04a92f56…`) protects `cognirva.crafyne.com` and `demo-cognirva.crafyne.com` with the Google IdP. Admins: `adwim@gmail.com` and `adwim09@gmail.com`; member: `arisdwimiliyansah@gmail.com`; session 24h. Login branding: “Sign in to Cognirva”, Crafyne logo, `#FAFAFA` background |
| Hosted CI | **Pass** | `crafyne/cognirva-ci` run `46202116261`: boundary, web, backend, and images all green with the 16-patch stack, including the mobile model fixes. Image scans upload SARIF and are advisory for the 24 tracked fixable highs; the critical has an accepted exception. The full project root is still local |
| Independent review | Pass with minors | The timezone review found no Critical security defect. The Cloudflare review found one Critical (403 mapping) and three Important issues; all are fixed and covered by tests. Minor items remain deferred |
| Clean-host restore | **Blocked** | No clean host or full-stack restore evidence |
| Cloudflare Workers AI data | **Blocked for production** | Staging probe returned 768, the PRESENT index has 1,493 chunks, and a live query cited the policy document. Production still needs provider approval and a DPA |
| User onboarding | **In progress** | Google People API is active and the Google SSO provider is saved. `adwim09@gmail.com` is active in the Admin group. `arisdwimiliyansah@gmail.com` is still pending. SMTP is not configured, so invite links are shared manually |
| Operations | **Blocked** | No SMTP, monitoring/alerting, backup schedule, or key-rotation plan. Single host with no high availability |
| Website and docs | **Deployed for the demo site** | Live at `https://cognirva-site.crafyne.com` on Cloudflare Workers via vinext. 43 unit tests, 13 Next Playwright tests, axe 0 on 29 desktop routes and 24 public mobile routes, no overflow at 1440, 1024, 768, and 390 px, Next and vinext builds exit 0. Dark English workspace default. The pilot D1 intake code and migration are ready but not deployed; the live form still behaves as a preview. Docs are served at `/docs`, and the in-app `docs.onyx.app` links are unchanged. The root `cognirva.crafyne.com` app host is untouched |
| Source release | **In progress** | Clean 71 MB export at `dist/cognirva-source-2026-11-29.tar.gz`, SHA-256 `d139dc7ea0a7b7eb0dead21d584803261371192e9f4edc5bf9d0ba37553c487f`, 0 Enterprise files, with `NOTICE` and the MIT `LICENSE`. The current root and CI history still contain the 3.5 MB patch `0001`, so publish the export to a fresh repository, never the existing history |
| Legal and privacy | **Blocked** | No public privacy policy, terms, DPA, or production data-provider approval |

## Critical CVE

`CVE-2026-6653` is a use-after-free denial of service in
`xmlParseInternalSubset` (`libxml2` 2.9.11 to 2.11.0). The backend image
carries `2.12.7+dfsg+really2.9.14-2.1+deb13u3` because Debian reverted the
source to 2.9.14.

Debian's tracker (checked 2026-11-29):

- trixie: `no-dsa`, minor issue, no fixed package.
- bookworm: vulnerable and postponed.
- forky and sid: `2.15.4+dfsg-1`, fixed.

Exposure on this deployment:

- `saml` and `sso_provider` have zero rows. No SAML XML endpoint is enabled.
- The backend is behind nginx and is not published directly.
- Connectors and uploads are authenticated and admin-controlled.
- The process runs as the non-root `onyx` user.

Temporary acceptance draft:

| Field | Value |
| --- | --- |
| Owner | Aris Miliyansah |
| Expiry | 2026-12-31, or earlier when Debian trixie ships a fixed libxml2 |
| Scope | Backend image `cognirva-backend:ee-remediation` |
| Compensating controls | SAML off, invite-only auth, admin-only connectors, no direct public backend |
| Review | Re-run Trivy on every image build; re-check the Debian tracker monthly |
| Approval | 2026-11-29, Aris Miliyansah |

The owner signed this acceptance on 2026-11-29. It expires on 2026-12-31 or
earlier when Debian trixie ships a fixed libxml2. The alternative is a
base-image change to a distribution with libxml2 >= 2.14.5, which needs a full
rebuild and regression run.

## Cloudflare Access

The public hosts now require Cloudflare Access:

- Application: `Cognirva staging` (`04a92f56-e243-47b4-ad08-a1df8b1d3f97`).
- Hostnames: `cognirva.crafyne.com` and `demo-cognirva.crafyne.com`.
- Identity provider: One-time PIN.
- Admin policy: `adwim@gmail.com` and `adwim09@gmail.com`.
- Member policy: `arisdwimiliyansah@gmail.com`.
- Session: 24 hours.
- Both hosts return `302` to `crafyne.cloudflareaccess.com`.

Access gates the host. Cognirva's own roles still decide who can open the
admin panel. `adwim09@gmail.com` is included because it owns the existing
Cloudflare app; remove it if the new admin address is the only intended one.
Any non-browser client needs an Access service token; Slack and Discord are
off on staging.

The login branding is organization-wide, so the older `admin.zeptill.com`
application shows the same header. Cloudflare supports name, logo, header,
footer, and colors here, not a full HTML login page.

## Hosted CI and signing

Both need a remote repository and registry. The next sequence is:

1. A private CI mirror exists at `crafyne/cognirva-ci` with the workflow,
   scripts, and patches. The full project root is still local.
2. The first `Cognirva CI` run is triggered by the push to `main`. Check
   https://github.com/crafyne/cognirva-ci/actions.
3. Fix the hosted failures. Expect the six known backend unit failures and
   the 24 fixable Trivy highs, because the image job runs with `--exit-code 1`.
4. The images job pushes to GHCR and signs keyless with the workflow OIDC identity.
5. `cosign verify` runs in the same job. Digests are recorded in this document.

## What is already true

- Public staging is reachable over HTTP/2.
- OpenSearch is stable at a 512 MiB heap.
- The minimal worker profile restores indexing without OOM.
- Workspace timezone and admin UTC display work.
- Cloudflare Workers AI embeddings are live on staging with 768-dimension vectors.
- Hosted CI is green on the private mirror.
- The three images are signed keyless and verified in CI.
- Cloudflare Access protects both public hostnames with One-time PIN.
- OpenCode Go chat reached a real model response.

## What cannot be claimed yet

- Production readiness.
- A clean-host recovery.
- A passing CVE gate.
- Independent security sign-off.
