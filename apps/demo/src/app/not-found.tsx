import Link from "next/link";
import { SignalShell } from "@/components/marketing/SignalShell";

export default function NotFound() {
  return (
    <SignalShell>
      <section className="sig-section">
        <div className="sig-wrap">
          <p className="sig-eyebrow">404 / outside the trace</p>
          <h1 className="sig-page-title">This page is not in the index.</h1>
          <p className="sig-lede">
            The address does not match a public page. Start from the home page, open the documentation, or return to
            the workspace.
          </p>
          <div className="sig-hero-actions">
            <Link className="sig-button sig-button-primary" href="/">
              Go to the home page
            </Link>
            <Link className="sig-button sig-button-secondary" href="/docs">
              Open documentation
            </Link>
            <Link className="sig-button sig-button-secondary" href="/workspace">
              Open the workspace
            </Link>
          </div>
        </div>
      </section>
    </SignalShell>
  );
}
