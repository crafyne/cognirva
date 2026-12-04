import Link from "next/link";

const layers = [
  {
    name: "Workspace",
    body: "Ask, follow up, attach a file, and keep the answer, citations, and activity in one session.",
    inspect: "Question, answer, attachments, citations, and activity.",
  },
  {
    name: "Search",
    body: "Keyword, semantic, and hybrid search across connected sources, filtered by the viewer's access.",
    inspect: "Match reason, source, collection, and access filter.",
  },
  {
    name: "Knowledge",
    body: "Documents, collections, indexing state, and permission sync in one place.",
    inspect: "Owner, version, index state, and ACL for each document.",
  },
  {
    name: "Studio",
    body: "Assistants declare their sources, tools, timeouts, and when a human must approve a write.",
    inspect: "Declared sources, tools, timeouts, and approval gates.",
  },
  {
    name: "Shield",
    body: "The same authorization decision follows chat, citations, previews, exports, and background jobs.",
    inspect: "The policy decision applied on every surface.",
  },
  {
    name: "Insights",
    body: "See what was asked, what was cited, what failed, and whether retrieval still holds.",
    inspect: "Retrieval, citation, abstention, latency, and budget records.",
  },
  {
    name: "Activity",
    body: "Operational events show what the system actually did. A step that did not happen is not shown.",
    inspect: "What ran, what failed, and what was cited.",
  },
];

const matrix = [
  ["01", "Workspace", "Question, answer, citations, activity"],
  ["02", "Search", "Match reason, source, access filter"],
  ["03", "Knowledge", "Owner, version, index state, ACL"],
  ["04", "Studio", "Sources, tools, timeouts, approvals"],
  ["05", "Shield", "Policy decision on every path"],
  ["06", "Insights", "Retrieval, citations, abstention, budget"],
  ["07", "Activity", "What ran, what failed, what was cited"],
];

export function SignalProductPage() {
  return (
    <>
      <section className="sig-hero">
        <div className="sig-wrap">
          <p className="sig-eyebrow">Product / seven layers</p>
          <h1 className="sig-title">A system of record for the answer.</h1>
          <p className="sig-lede">
            Cognirva is not a search box bolted onto a chat window. Every layer leaves an output a buyer can inspect,
            and the same access decision follows the question to the citation.
          </p>
          <div className="sig-hero-actions">
            <Link className="sig-button sig-button-primary" href="/pilot">
              Request a pilot
            </Link>
            <Link className="sig-button sig-button-secondary" href="/docs/deployment">
              Read the deployment guide
            </Link>
          </div>
          <p className="sig-fine">Synthetic product preview. No customer data or production claim is shown.</p>
        </div>
      </section>

      <section className="sig-section">
        <div className="sig-wrap">
          <div className="sig-section-head">
            <div>
              <p className="sig-eyebrow">01 / The stack</p>
              <h2 className="sig-h2">Seven layers. One access decision.</h2>
            </div>
            <p>The table is the product, not a feature list. Each row is a place where evidence can be inspected or lost.</p>
          </div>

          <div className="sig-table-scroll" tabIndex={0} role="region" aria-label="Product layers table">
            <table className="sig-table">
              <caption className="sr-only">Cognirva product layers and outputs</caption>
              <thead>
                <tr>
                  <th scope="col">Layer</th>
                  <th scope="col">Function</th>
                  <th scope="col">What you can inspect</th>
                </tr>
              </thead>
              <tbody>
                {matrix.map(([layer, name, output]) => (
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

      <section className="sig-section sig-section-tint">
        <div className="sig-wrap">
          <div className="sig-section-head">
            <div>
              <p className="sig-eyebrow">02 / The detail</p>
              <h2 className="sig-h2">What each layer leaves behind.</h2>
            </div>
            <p>If a layer cannot produce a checkable output, it is decoration. These are the outputs the pilot reviews.</p>
          </div>

          <div className="sig-detail-list">
            {layers.map((layer, index) => (
              <article className="sig-detail-row" key={layer.name}>
                <span className="sig-detail-num">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{layer.name}</h3>
                  <p>{layer.body}</p>
                  <p className="sig-detail-inspect">Inspect: {layer.inspect}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sig-cta">
        <div className="sig-wrap sig-cta-grid">
          <div>
            <p className="sig-eyebrow">Pilot</p>
            <h2>Put one real question through the stack.</h2>
            <p>We will scope the corpus, the roles, and the evidence the pilot must produce.</p>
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
