# Security Policy

Cognirva handles enterprise knowledge. Treat every report as sensitive until triaged.

## Reporting

Do not open a public issue for a suspected vulnerability. Send a private report to the Crafyne security contact defined in the client contract or internal runbook. Include:

- affected component and version or commit
- reproduction steps or proof of concept
- impact and data exposed
- any mitigation already applied

Do not include real client data, credentials, or document contents in a report. Use synthetic reproductions.

## Scope

In scope once a deployment exists:

- authorization bypass on chat, search, citations, previews, downloads, exports, agents, MCP, and APIs
- cross-tenant or cross-user data access
- prompt injection that changes tool scope or policy
- credential or secret exposure
- parser, file upload, and outbound request vulnerabilities
- supply chain and release artifact integrity

Out of scope until explicitly contracted:

- social engineering
- denial of service against production without a test window
- findings that require a compromised device or browser extension
- third-party services outside Cognirva's control

## Current state

There is no production deployment and no security certification. This repository contains an audit and a synthetic demo. Do not claim that Cognirva is certified, penetration tested, or compliant based on this document.

The draft threat model and high-risk route map are in
`docs/security/threat-model.md` and `docs/security/authorization-map.md`. They
record current controls, residual risks, owners, and test gaps. They are not a
substitute for an independent review.

## Handling

1. Acknowledge the report privately.
2. Reproduce in an isolated environment with synthetic data.
3. Contain the affected route or credential if exposure is suspected.
4. Preserve authorized logs and evidence.
5. Fix, test, and release through the normal review gate.
6. Notify affected parties according to contract and applicable law.
7. Publish a postmortem without client data.

## Secrets

Never commit secrets. Use secret references and environment injection at deploy time. The demo app must run without credentials. If a secret is committed, rotate it first, then remove it from history.
