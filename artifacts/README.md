# Artifacts

Generated evidence for the EE-free images.

| Directory | Contents |
|---|---|
| `sbom/` | Syft CycloneDX SBOMs for the web, backend, and model server images |
| `security/` | Trivy JSON reports for HIGH and CRITICAL findings, plus secret scan results |
| `images/` | Temporary OCI archives used to generate SBOMs; empty after cleanup |

Generated: 2026-11-27.
Tools: Syft 1.57.2, Trivy 0.76.2.
Images: `cognirva-web:ee-remediation`, `cognirva-backend:ee-remediation`, `cognirva-model-server:ee-remediation`.

The image IDs and the open critical finding are recorded in
`docs/delivery/2026-11-27-security-artifacts.md`. These artifacts are not signed
and do not constitute release approval.
