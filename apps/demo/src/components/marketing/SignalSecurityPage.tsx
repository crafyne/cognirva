import Link from "next/link";

const controls = [
  ["ACL", "Server-side authorization before retrieval, generation, preview, and export."],
  ["ROUTE", "No fallback from a restricted data class to an unapproved provider."],
  ["SSO", "OIDC identity for the workspace, with Access as a separate outer gate when required."],
  ["OPS", "Private ingress, signed images, backup and restore drills, and an exit plan."],
];

const faqs = [
  {
    question: "Does Cloudflare Access replace the application authorization?",
    answer:
      "No. Access can be an outer gate, but Cognirva still checks the viewer's role and the document policy on every path. A request that reaches the app must pass both boundaries where Access is used.",
  },
  {
    question: "What happens when access is revoked?",
    answer:
      "The live document, derived index entries, caches, and citations stop resolving for that viewer. An earlier disclosure cannot be undone, so the incident process applies.",
  },
  {
    question: "Can retrieved text change policy or grant tools?",
    answer:
      "No. Retrieved content is treated as untrusted data. It cannot grant tools, change policy, or approve a write. Tool use and approvals are separate from the document text.",
  },
];

export function SignalSecurityPage() {
  return (
    <>
      <section className="sig-hero">
        <div className="sig-wrap">
          <p className="sig-eyebrow">Security / pilot posture</p>
          <h1 className="sig-title">Authorization before the answer exists.</h1>
          <p className="sig-lede">
            The answer cannot be produced from a document the viewer may not read. The same check follows retrieval,
            generation, citations, previews, exports, and background jobs.
          </p>
          <div className="sig-hero-actions">
            <Link className="sig-button sig-button-primary" href="/pilot">
              Request a pilot
            </Link>
            <Link className="sig-button sig-button-secondary" href="/docs/security">
              Read the security guide
            </Link>
          </div>
          <p className="sig-fine">Cognirva is in pilot. No certification, independent penetration test, or production SLA is claimed.</p>
        </div>
      </section>

      <section className="sig-section">
        <div className="sig-wrap">
          <div className="sig-section-head">
            <div>
              <p className="sig-eyebrow">01 / Request path</p>
              <h2 className="sig-h2">Authorization is part of the request path.</h2>
            </div>
            <p>The answer cannot be produced from a document the viewer may not read. The check is server-side, not a hidden button.</p>
          </div>

          <div className="sig-boundary" aria-label="Request path from identity to answer">
            {["Identity", "Access check", "Retrieval", "Model route", "Answer"].map((label, index) => (
              <div className="sig-boundary-node" key={label}>
                <span>Step {index + 1}</span>
                <strong>{label}</strong>
              </div>
            ))}
          </div>

          <div className="sig-security-grid">
            <div>
              <h3>Controls you can test</h3>
              <p className="sig-muted">
                The pilot includes negative tests, not only the happy path. A member request for a restricted document
                must fail on every surface that can expose a source.
              </p>
              <p className="sig-fine">
                We share the current threat model, authorization map, and test evidence during evaluation. Those are
                evidence, not a certification.
              </p>
            </div>
            <ul className="sig-check-list">
              <li>Role-aware retrieval before the model sees context.</li>
              <li>Citation previews resolve against the same permission.</li>
              <li>Restricted data does not fall back to an unapproved provider.</li>
              <li>Revoked access stops resolving in the live index and caches.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="sig-section sig-section-tint">
        <div className="sig-wrap">
          <div className="sig-section-head">
            <div>
              <p className="sig-eyebrow">02 / Control matrix</p>
              <h2 className="sig-h2">The controls, without the ceremony.</h2>
            </div>
            <p>Each control maps to a deployment decision and a test in the pilot. If it cannot be tested, it is not a control.</p>
          </div>

          <div className="sig-two-col">
            <div className="sig-callout">
              <strong>Identity.</strong> OIDC is the workspace identity. Registration is invite-only. Each pilot user
              gets an individual account. Do not share a single demo account.
            </div>
            <div className="sig-callout">
              <strong>Data boundary.</strong> Private cloud and on-premise are planned deployment options. The region,
              ingress, model route, and support access are fixed in the signed scope.
            </div>
          </div>

          <div className="sig-table-scroll sig-table-spaced" tabIndex={0} role="region" aria-label="Security controls table">
            <table className="sig-table">
              <caption className="sr-only">Security controls and their scope</caption>
              <thead>
                <tr>
                  <th scope="col">Control</th>
                  <th scope="col">Scope</th>
                  <th scope="col">Pilot check</th>
                </tr>
              </thead>
              <tbody>
                {controls.map(([control, scope]) => (
                  <tr key={control}>
                    <td data-label="Control">{control}</td>
                    <td data-label="Scope">{scope}</td>
                    <td data-label="Check">Review in pilot</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="sig-section">
        <div className="sig-wrap">
          <div className="sig-section-head">
            <div>
              <p className="sig-eyebrow">03 / Limits</p>
              <h2 className="sig-h2">What is not claimed.</h2>
            </div>
            <p>A security page without limits is a sales page. These are the limits we will repeat in the evaluation.</p>
          </div>

          <div className="sig-two-col">
            <div>
              <p className="sig-muted">
                No SOC 2, ISO 27001, independent penetration test, or production SLA is claimed for the pilot. The
                current deployment is a staging system with synthetic data.
              </p>
              <p className="sig-fine">
                A production deployment requires a separate security review, data-provider approval, and operational
                readiness check.
              </p>
            </div>
            <div className="sig-faq">
              {faqs.map((faq) => (
                <details key={faq.question}>
                  <summary>{faq.question}</summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="sig-cta">
        <div className="sig-wrap sig-cta-grid">
          <div>
            <p className="sig-eyebrow">Pilot</p>
            <h2>Test the boundary, not only the answer.</h2>
            <p>We will scope the negative tests and the evidence your security team needs before the pilot starts.</p>
          </div>
          <div>
            <Link className="sig-button sig-button-primary" href="/pilot">
              Request a pilot
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
