# ADR-0001: Pin Onyx FOSS and block distribution until the Enterprise boundary is removed

- Status: Accepted; source remediation implemented in `cognirva/ee-remediation` at `1102b8ecf342280e0481853d6ddc2d855e440dd7`; SBOM and legal review pending
- Date: 2026-11-26
- Owner: Architecture
- Supersedes: none

## Context

The blueprint proposes Onyx FOSS as the baseline for Cognirva. The upstream README claims the repository is 100% MIT. Verification at commit `72bf856acf597b14db0561c3ff0a68f0e798c074` found 52 frontend files under the Onyx Enterprise License and 8 core frontend imports of those files. `backend/ee` is stripped, but backend scripts and Alembic helpers still import missing Enterprise modules.

## Decision

1. Pin the commit above as the audit baseline.
2. Do not rebrand, distribute, or deploy this tree commercially until Enterprise paths and imports are removed or a valid Enterprise agreement is in place.
3. Pursue the strip-and-replace path first, because it preserves the MIT posture and avoids dependency on a commercial agreement.
4. Record every upstream change and keep patches minimal.

## Alternatives

- Distribute the current tree with a runtime feature gate. Rejected: a gate does not change the license of shipped source.
- Pull upstream `latest` images. Rejected: provenance is unverified and the main repository is open-core.
- Use an older commit without Enterprise files. Deferred: security and feature cost unknown.
- Obtain an Enterprise license. Kept as a fallback if a client requires those features.

## Consequences

- The first core milestone is a clean build with Enterprise paths removed, not a rebrand.
- Some admin and search features will be unavailable until replaced.
- UI work proceeds independently in a synthetic demo, so design progress does not depend on the license remediation.
- A release is blocked until artifact scans prove no Enterprise code remains.

## Evidence

- `docs/upstream/UPSTREAM.md`
- `docs/upstream/LICENSE-AUDIT.md`
- `docs/delivery/2026-11-27-ee-remediation.md`
- `patches/0001-remove-enterprise-boundary.patch`
- `scripts/audit-ee-boundary.sh`

## Implementation result

The source boundary was removed on the branch above. The web and backend images build from EE-free source. Artifact scans found no `ee` package, no Enterprise License text, and no EE routes in the images. The remaining work is the SBOM, vulnerability scan, image signing, staging run, test-suite cleanup, and legal review.
