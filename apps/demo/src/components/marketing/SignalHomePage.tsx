import Link from "next/link";
import { invitedPilotAppUrl } from "../../lib/pilot-request";
import { SignalPreview } from "./SignalPreview";

const publicDemoUrl = "https://try-cognirva.crafyne.com/";

const railSteps = [
  { title: "Question received", body: "Plain language, no query syntax." },
  { title: "Access boundary checked", body: "Role and document policy are resolved before retrieval." },
  { title: "Sources retrieved", body: "Only authorized passages enter the context." },
  { title: "Citations resolved", body: "Each citation opens a page the viewer may read." },
];

const gapRows = [
  {
    gap: "01",
    breaks: "People search four places before they ask a colleague.",
    changes: "One index over approved sources, with the source and page kept in the answer.",
  },
  {
    gap: "02",
    breaks: "A confident answer cannot be checked.",
    changes: "Each citation resolves to a page the viewer is allowed to open.",
  },
  {
    gap: "03",
    breaks: "Sensitive data reaches a provider before access is checked.",
    changes: "Authorization runs before retrieval, generation, preview, and export.",
  },
];

const productRows = [
  ["01", "Workspace", "Question, answer, attachments, citations, activity."],
  ["02", "Search", "Match reason, source, collection, access filter."],
  ["03", "Knowledge", "Document owner, version, index state, ACL."],
  ["04", "Studio", "Declared sources, tools, timeouts, approval gates."],
  ["05", "Shield", "The policy decision applied on every path."],
  ["06", "Insights", "Retrieval, citations, abstention, latency, budget."],
  ["07", "Activity", "What ran, what failed, what was cited."],
];

const rollout = [
  {
    title: "Scope and access map",
    body: "One use case, an approved corpus, named roles, and the questions the pilot must answer.",
    output: "Output: scope, corpus, roles, success measures",
  },
  {
    title: "Environment and identity",
    body: "Private ingress, TLS, SSO, secrets, storage, and the approved model route.",
    output: "Output: signed-in test users, bounded model route",
  },
  {
    title: "Index and evaluate",
    body: "ACL negative tests, retrieval and citation evaluation, latency, and budget.",
    output: "Output: evaluation record and access test results",
  },
  {
    title: "Pilot and handover",
    body: "Named users, backup drill, runbooks, and an exit plan. Then a pilot decision.",
    output: "Output: runbooks, backup evidence, decision",
  },
];

const faqs = [
  {
    question: "Can we keep data in our own cloud?",
    answer:
      "Private cloud and on-premise are planned deployment options. The region, ingress, model route, and support access are fixed in the signed scope. The current staging deployment uses synthetic data only.",
  },
  {
    question: "How are permissions enforced?",
    answer:
      "Documents carry an access policy. Retrieval prefilters by role, then rechecks the authoritative permission before generation and before a citation opens. The check is server-side; a hidden button is not access control.",
  },
  {
    question: "Which models can we use?",
    answer:
      "The model policy is provider-agnostic and scoped by classification, region, and budget. The approved route is part of deployment. A restricted route does not fall back to an unapproved provider.",
  },
  {
    question: "Can we run it air-gapped?",
    answer:
      "An air-gapped deployment is scoped separately and requires offline packaging plus model validation. It is not the default. A pilot starts with a connected private deployment unless the scope says otherwise.",
  },
  {
    question: "What does a pilot include?",
    answer:
      "One use case, an approved corpus, named users, ACL negative tests, retrieval and citation evaluation, a backup drill, and handover runbooks. It ends with a decision, not an automatic production rollout.",
  },
];

export function SignalHomePage({
  publicDemoReady = process.env.NEXT_PUBLIC_COGNIRVA_DEMO_READY === "true",
}: { publicDemoReady?: boolean } = {}) {
  return (
    <>
      <section className="sig-hero">
        <div className="sig-wrap sig-hero-grid">
          <div>
            <p className="sig-eyebrow">Cognirva / knowledge trace</p>
            <h1 className="sig-title">
              Every answer has a <em>trace.</em>
            </h1>
            <p className="sig-lede">
              A private workspace that shows the question, the access boundary, the sources, and the citations
              behind every answer. No black box.
            </p>
            <div className="sig-hero-actions">
              {publicDemoReady ? (
                <a className="sig-button sig-button-primary" href={publicDemoUrl}>Try Cognirva</a>
              ) : null}
              <Link className={`sig-button ${publicDemoReady ? "sig-button-secondary" : "sig-button-primary"}`} href="/pilot">
                Request a pilot
              </Link>
              {!publicDemoReady ? (
                <Link className="sig-button sig-button-secondary" href="/docs/deployment">
                  Read the deployment guide
                </Link>
              ) : null}
            </div>
            <p className="sig-fine">
              Already invited? <a className="sig-pilot-link" href={invitedPilotAppUrl}>Open Cognirva</a>.
            </p>
            <p className="sig-fine">Synthetic interface preview. The trace below is a model of the path, not a live run.</p>
          </div>

          <aside className="sig-rail" aria-label="A request in four checked steps">
            <p className="sig-rail-title">A request, in four checked steps</p>
            <ol>
              {railSteps.map((step, index) => (
                <li key={step.title}>
                  <span className="sig-rail-num">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <strong>{step.title}</strong>
                    <span>{step.body}</span>
                  </div>
                </li>
              ))}
            </ol>
          </aside>
        </div>

        <div className="sig-wrap sig-preview-wrap">
          <SignalPreview />
        </div>
      </section>

      <section className="sig-section" id="gap">
        <div className="sig-wrap">
          <div className="sig-section-head">
            <div>
              <p className="sig-eyebrow">01 / The gap</p>
              <h2 className="sig-h2">The answer is not the only missing piece.</h2>
            </div>
            <p>
              When knowledge moves through four tools and a chat thread, the evidence disappears first. Then the access
              decision.
            </p>
          </div>

          <div className="sig-table-scroll" tabIndex={0} role="region" aria-label="Knowledge gaps table">
            <table className="sig-table">
              <caption className="sr-only">Three knowledge gaps and the Cognirva response</caption>
              <thead>
                <tr>
                  <th scope="col">Gap</th>
                  <th scope="col">What breaks</th>
                  <th scope="col">What Cognirva changes</th>
                </tr>
              </thead>
              <tbody>
                {gapRows.map((row) => (
                  <tr key={row.gap}>
                    <td data-label="Gap">{row.gap}</td>
                    <td data-label="What breaks">{row.breaks}</td>
                    <td data-label="Response">{row.changes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="sig-section sig-section-tint" id="product">
        <div className="sig-wrap">
          <div className="sig-section-head">
            <div>
              <p className="sig-eyebrow">02 / The stack</p>
              <h2 className="sig-h2">Seven layers. One access decision.</h2>
            </div>
            <p>The product is designed as a system, not a collection of features. Every layer leaves something a buyer can inspect.</p>
          </div>

          <div className="sig-table-scroll" tabIndex={0} role="region" aria-label="Product layers table">
            <table className="sig-table">
              <caption className="sr-only">Cognirva product layers and what each one exposes</caption>
              <thead>
                <tr>
                  <th scope="col">Layer</th>
                  <th scope="col">Function</th>
                  <th scope="col">What you can inspect</th>
                </tr>
              </thead>
              <tbody>
                {productRows.map(([layer, name, output]) => (
                  <tr key={layer}>
                    <td data-label="Layer">{layer}</td>
                    <td data-label="Function">{name}</td>
                    <td data-label="Inspect">{output}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="sig-section" id="deployment">
        <div className="sig-wrap">
          <div className="sig-section-head">
            <div>
              <p className="sig-eyebrow">03 / Rollout</p>
              <h2 className="sig-h2">Trace the pilot before you scale it.</h2>
            </div>
            <p>Four stages, each with an output. The next stage does not start until the previous output is reviewable.</p>
          </div>

          <div className="sig-track">
            {rollout.map((step, index) => (
              <div className="sig-track-step" key={step.title}>
                <span className="sig-track-num">{String(index + 1).padStart(2, "0")}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
                <p className="sig-track-output">{step.output}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sig-section sig-section-tint" id="security">
        <div className="sig-wrap">
          <div className="sig-section-head">
            <div>
              <p className="sig-eyebrow">04 / Boundary</p>
              <h2 className="sig-h2">Authorization is part of the request path.</h2>
            </div>
            <p>The answer cannot be produced from a document the viewer may not read. The same check follows every surface that can expose a source.</p>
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
                must fail on every surface.
              </p>
              <p className="sig-fine">
                Cognirva is in pilot. No certification, independent penetration test, or production SLA is claimed.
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

      <section className="sig-section" id="faq">
        <div className="sig-wrap">
          <div className="sig-section-head">
            <div>
              <p className="sig-eyebrow">05 / Questions</p>
              <h2 className="sig-h2">What the evaluation has to answer.</h2>
            </div>
            <p>If a claim cannot be supported with a test, a document, or a signed scope, it does not belong in the sales conversation.</p>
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
      </section>

      <section className="sig-cta">
        <div className="sig-wrap sig-cta-grid">
          <div>
            <p className="sig-eyebrow">Pilot</p>
            <h2>Start with one question that currently takes a meeting.</h2>
            <p>We will scope the corpus, the roles, and the evidence the pilot must produce. The trace is the deliverable.</p>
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
