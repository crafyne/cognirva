export function SignalLegalPage({ kind }: { kind: "privacy" | "terms" }) {
  const isPrivacy = kind === "privacy";
  return (
    <section className="sig-wrap sig-legal-shell">
      <article className="sig-legal-article">
        <p className="sig-eyebrow">Cognirva / legal draft</p>
        <h1>{isPrivacy ? "Privacy notice." : "Pilot terms."}</h1>
        <p className="sig-lede">
          {isPrivacy
            ? "This draft describes the intended privacy posture for the Cognirva website and pilot request."
            : "This draft describes the intended terms for a Cognirva pilot. A signed order or statement of work controls."}
        </p>
        <p className="sig-draft-note">
          <strong>Draft status.</strong> The registered entity, contact details, retention periods, sub-processors, and
          governing law are placeholders. Do not publish this page as final legal text.
        </p>

        {isPrivacy ? (
          <>
            <h2>This site</h2>
            <p>
              The pilot form sends the submitted fields to Cognirva. The separate product workspace uses synthetic data.
            </p>

            <h2>Pilot requests</h2>
            <p>
              The pilot form collects the name, work email, company, team size, use case, deployment preference,
              and consent record. Crafyne uses those fields to review the request, scope the evaluation, and respond to
              the contact.
            </p>

            <h2>Sub-processors and infrastructure</h2>
            <p>
              The pilot request service is designed to store submissions in a private Cloudflare D1 database.
              The Cognirva product deployment is separate and runs in
              infrastructure selected in the signed scope.
            </p>

            <h2>Retention</h2>
            <p>
              Retention periods for pilot requests and evaluation records are not set in this draft. They must be
              agreed with counsel and the pilot owner before the form is enabled for public submissions.
            </p>

            <h2>Contact and rights</h2>
            <p>
              Privacy contact: [to be confirmed]. Data subject rights and the applicable legal basis: [to be confirmed
              under the governing jurisdiction].
            </p>
          </>
        ) : (
          <>
            <h2>Scope</h2>
            <p>
              The pilot covers one use case, an approved corpus, named users, and the evaluation measures recorded in
              the signed order. Anything outside that scope requires a written change.
            </p>

            <h2>No production commitment</h2>
            <p>
              The pilot does not include a production SLA, uptime commitment, certification, or promise of
              availability. Cognirva is in pilot and the security evidence is shared for evaluation.
            </p>

            <h2>Acceptable use</h2>
            <p>
              Do not use the pilot to process data the pilot owner has not approved, to bypass the access boundary, or
              to test with live client data outside the signed scope. Report a suspected access issue before
              continuing.
            </p>

            <h2>Intellectual property</h2>
            <p>
              Cognirva and Crafyne names and marks belong to their respective owners. The upstream Onyx FOSS code
              remains under its MIT license and copyright notices. A commercial license, if required, is separate.
            </p>

            <h2>Confidentiality and governing law</h2>
            <p>
              Confidentiality terms, the contracting entity, and governing law are [to be confirmed]. The registered
              entity is [registered entity].
            </p>
          </>
        )}

        <p className="sig-fine">Last updated: 2026-11-30. This is a draft, not a published legal agreement.</p>
      </article>
    </section>
  );
}
