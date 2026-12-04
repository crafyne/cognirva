export function SignalPreview() {
  return (
    <div className="sig-preview" aria-label="Product preview with synthetic data">
      <div className="sig-preview-bar">
        <strong>cognirva.</strong>
        <span>/ Workspace</span>
        <span className="sig-preview-tag">Synthetic preview</span>
      </div>
      <div className="sig-ui">
        <aside className="sig-ui-nav" aria-label="Workspace navigation preview">
          <p className="sig-ui-label">Workspace</p>
          <ul>
            <li>New session</li>
            <li>Search</li>
            <li>Knowledge</li>
            <li>Studio</li>
            <li>Shield</li>
            <li>Insights</li>
          </ul>
        </aside>

        <div className="sig-ui-main">
          <p className="sig-ui-label">Question</p>
          <p className="sig-ui-question">How many days of annual leave can I request without manager approval?</p>
          <div className="sig-ui-answer">
            <p>
              The policy allows up to <strong>18 working days</strong> of annual leave. Requests longer than five
              consecutive days need manager approval before they are booked.
            </p>
            <p>
              The request also needs coverage for the team's on-call rotation. <span className="sig-cite">1</span>{" "}
              <span className="sig-cite">2</span>
            </p>
          </div>
          <div className="sig-ui-composer">
            <span>Ask a follow-up</span>
            <span className="sig-preview-only">Preview only</span>
          </div>
        </div>

        <aside className="sig-ui-trace" aria-label="Trace preview">
          <p className="sig-ui-label">Trace</p>
          <div className="sig-trace-step">
            <strong>Role checked</strong>
            <span>Member / HR policy allowed</span>
          </div>
          <div className="sig-trace-step">
            <strong>Sources</strong>
            <span>4 authorized passages</span>
          </div>
          <div className="sig-trace-step">
            <strong>Citations</strong>
            <span>2 of 2 resolved</span>
          </div>
          <div className="sig-trace-step">
            <strong>Answer</strong>
            <span>Complete with sources</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
