# Website Concepts

Date: 2026-11-29 (updated 2026-11-30)
Status: **Signal selected and implemented in `apps/demo`. See `docs/delivery/2026-11-30-signal-website.md`.**
Scope: public website concept, Cognirva documentation structure, pilot request path, and legal drafts
Location: `mockups/cognirva-site/` (concept), `apps/demo/` (working site)

## Why this exists

The app still points some help links at `docs.onyx.app`, and the public site has no settled direction. This concept gives the owner three distinct positions to choose from before any production page is built. It also shows the documentation, pilot request, legal, and deployment paths that the chosen direction must carry.

## What was built

- `index.html`: direction selector, reference board, shared page links, and review criteria.
- `ledger.html`: warm editorial direction with a source-ledger product preview, light and dark themes.
- `signal.html`: dark technical direction with an inspectable request trace.
- `atlas.html`: ivory and navy institutional direction with a fact sheet, product table, and schedule.
- `docs.html`: Cognirva documentation home and a deployment guide that replaces the upstream documentation path.
- `pilot.html`: pilot request form with validation, loading, success, and a visible preview-only notice.
- `legal.html`: privacy and terms drafts with explicit placeholders for counsel review.

## Direction and references

| Direction | References | Dials | Positioning |
|---|---|---|---|
| Ledger | Stripe Press, Ramp, Sourcegraph | ENERGY 1 / RHYTHM 2 / MOTION 1 | Editorial, citation-led, for operations and knowledge leaders |
| Signal | Tailscale, Datadog, Cloudflare | ENERGY 2 / RHYTHM 2 / MOTION 1 | Technical, trace-led, for infrastructure and security buyers |
| Atlas | IBM, Palantir, Bloomberg | ENERGY 1 / RHYTHM 3 / MOTION 1 | Institutional, document-led, for enterprise evaluation |

The references informed composition, tone, and information density. No layout or copy was copied. The reference board on `index.html` records what was borrowed and what was deliberately not copied.

## Content position

- Product previews are labeled synthetic.
- There are no customer logos, testimonials, named customers, certifications, uptime figures, benchmarks, or prices.
- The security copy states the pilot limits: no SOC 2, ISO 27001, independent penetration test, or production SLA.
- The pilot form does not send or store data. The legal pages are drafts, not published terms.
- The docs page explains what keeps the upstream Onyx identifiers and what public documentation calls Cognirva.

## Verification

Command:

```bash
node mockups/cognirva-site/scripts/verify.cjs
```

Result: `pass: true`, `issues: []`.

| Check | Result |
|---|---|
| HTML link, anchor, duplicate ID, alt text, and button type check | 0 problems across 7 pages |
| Playwright at 1440, 1024, 768, and 390 px | 0 horizontal overflow, 0 broken images, 0 console errors |
| Axe at 1440 and 390 px on all pages | 0 violations |
| Ledger dark theme at 1440 and 390 px | 0 violations |
| Mobile menu | Opens, closes with Escape, focus returns to the trigger |
| Theme toggle | Applies dark theme and updates its accessible label |
| Pilot form, empty submit | Error summary visible, 5 fields marked invalid, focus moves to the first field |
| Pilot form, valid submit | Form hides, success state appears, heading receives focus |
| Docs search | `backup` returns one card; `zzzz` shows the empty state |

Visual evidence: `mockups/cognirva-site/assets/previews/`, including `index-full.png`, `ledger.png`, `signal.png`, `atlas.png`, `ledger-dark.png`, and the mobile set.

## Open decisions

1. **Direction.** Ledger is the recommended start because the citation idea is clearest and the docs surface is easiest to read.
2. **Host split.** Recommended: marketing on `cognirva.crafyne.com`, app on `app.cognirva.crafyne.com`, docs on `docs.cognirva.crafyne.com`. Lower risk: marketing on `www.cognirva.crafyne.com` and the app stays on the root. The chosen split changes `WEB_DOMAIN`, the Google OAuth redirect URI, Cloudflare Access, and the app links.
3. **Docs host.** The in-app `docs.onyx.app` links should move to the chosen Cognirva docs host after redirects and content are live.
4. **Pilot form backend.** The concept is local only. A production form needs a destination, a privacy notice, and a retention decision.
5. **Localization.** The concept is English only. Indonesian and Traditional Chinese follow the direction choice, with text-expansion tests.

## Next

1. Pick a direction.
2. Pick the host split and docs host.
3. Write the implementation plan for `apps/demo`, the docs migration, and the deployment cutover.
4. Build the chosen direction, then run the demo typecheck, unit, build, and Playwright suites.
5. Replace the in-app documentation base URL and run the link and brand checks.
6. Publish the docs host before removing the upstream links.

## Limits and rollback

- No upstream Onyx file was changed by this concept.
- No DNS, Cloudflare Access, OAuth, SMTP, or production deployment was changed.
- The form is not connected to a backend.
- The documentation migration is not started.
- The legal pages are drafts and require counsel review.
- Rollback is deleting `mockups/cognirva-site/` and this delivery note. The production app is unaffected.

## License and security impact

- No new secret or production credential is present.
- Fonts are SIL Open Font License 1.1; see `mockups/cognirva-site/FONT-LICENSES.md`.
- The Cognirva mark is the existing provisional mark from the repository.
- The concept uses no third-party scripts, analytics, or remote assets at runtime.
- External reference links are inert links in the review page, not loaded resources.
