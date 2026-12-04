import Link from "next/link";

const prerequisites = [
  "A Linux host or Kubernetes cluster with enough memory for OpenSearch and the application services.",
  "A private ingress and a TLS certificate for the application host.",
  "PostgreSQL, OpenSearch, Redis, and an S3-compatible object store.",
  "An OIDC identity provider and an approved model provider.",
  "A backup target and a named owner for the pilot.",
];

const stages = [
  {
    title: "Scope and access map",
    body: "Choose one use case, approve the document set, define roles, and write the questions the pilot must answer.",
    output: "Approved use case, corpus, roles, success measures",
  },
  {
    title: "Environment and identity",
    body: "Provision the host, private ingress, TLS, secrets, storage, and the approved model route. Configure OIDC.",
    output: "Signed-in test users and a bounded model route",
  },
  {
    title: "Index and evaluate",
    body: "Connect the approved sources. Run ACL negative tests, then measure retrieval, citations, abstention, latency, and budget.",
    output: "Evaluation record and access test results",
  },
  {
    title: "Pilot and handover",
    body: "Invite named users, drill backup and restore, hand over runbooks, and agree on the exit plan.",
    output: "Runbooks, backup evidence, pilot decision",
  },
];

const verification = [
  ["Health endpoint", "HTTP 200 from the API health route", "Response code and timestamp"],
  ["OIDC sign-in", "A named test user reaches the workspace", "Identity provider log and app session"],
  ["ACL negative test", "A member cannot retrieve or preview a restricted source", "Request result and source absent from citations"],
  ["Citation resolution", "Every citation opens a page the viewer may read", "Source, page, and access record"],
  ["Backup restore", "The database and object store restore into an isolated target", "Restore log and sampled document"],
];

export function SignalDeploymentPage() {
  return (
    <>
      <section className="sig-hero">
        <div className="sig-wrap">
          <p className="sig-eyebrow">Deployment / bounded pilot</p>
          <h1 className="sig-title">Deploy in four bounded stages.</h1>
          <p className="sig-lede">
            The first deployment is a scoped pilot, not a company-wide launch. Each stage has an output you can inspect
            before the next one starts.
          </p>
          <div className="sig-hero-actions">
            <Link className="sig-button sig-button-primary" href="/pilot">
              Request a pilot
            </Link>
            <Link className="sig-button sig-button-secondary" href="/docs/deployment">
              Open the deployment guide
            </Link>
          </div>
          <p className="sig-fine">No production deploy is performed by this page. The guide describes the reviewable path.</p>
        </div>
      </section>

      <section className="sig-section">
        <div className="sig-wrap">
          <div className="sig-section-head">
            <div>
              <p className="sig-eyebrow">01 / Prerequisites</p>
              <h2 className="sig-h2">Before the first stage.</h2>
            </div>
            <p>The deployment needs an owner, a private boundary, and a backup target before it needs a demo.</p>
          </div>
          <ul className="sig-prereq">
            {prerequisites.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sig-section sig-section-tint">
        <div className="sig-wrap">
          <div className="sig-section-head">
            <div>
              <p className="sig-eyebrow">02 / Stages</p>
              <h2 className="sig-h2">Four stages. One reviewable output.</h2>
            </div>
            <p>The next stage does not start until the previous output is reviewable. The pilot ends with a decision.</p>
          </div>

          <ol className="sig-stage-list">
            {stages.map((stage, index) => (
              <li className="sig-stage-row" key={stage.title}>
                <span className="sig-stage-num">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{stage.title}</h3>
                  <p>{stage.body}</p>
                </div>
                <span className="sig-stage-output">{stage.output}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sig-section">
        <div className="sig-wrap">
          <div className="sig-section-head">
            <div>
              <p className="sig-eyebrow">03 / Verification</p>
              <h2 className="sig-h2">What counts as done.</h2>
            </div>
            <p>A happy-path demo is not a deployment. These checks produce evidence the pilot owner can review.</p>
          </div>

          <div className="sig-table-scroll" tabIndex={0} role="region" aria-label="Deployment verification table">
            <table className="sig-table">
              <caption className="sr-only">Deployment verification checks</caption>
              <thead>
                <tr>
                  <th scope="col">Check</th>
                  <th scope="col">Expected result</th>
                  <th scope="col">Evidence</th>
                </tr>
              </thead>
              <tbody>
                {verification.map(([check, expected, evidence]) => (
                  <tr key={check}>
                    <td data-label="Check">{check}</td>
                    <td data-label="Expected">{expected}</td>
                    <td data-label="Evidence">{evidence}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="sig-callout sig-callout-spaced">
            <strong>Rollback.</strong> Keep the previous image digests, the database backup, and the object-store backup
            until the pilot is signed off. Roll back the web and API images together. Do not roll back a schema without
            the application version that matches it.
          </div>

          <p className="sig-fine">
            Read the full <Link href="/docs/deployment">deployment guide</Link> for prerequisites, verification,
            rollback, and the health check.
          </p>
        </div>
      </section>

      <section className="sig-cta">
        <div className="sig-wrap sig-cta-grid">
          <div>
            <p className="sig-eyebrow">Pilot</p>
            <h2>Scope the first deployment.</h2>
            <p>We will agree on the corpus, the access boundary, and the evidence the pilot must produce.</p>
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
