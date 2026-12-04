import Link from "next/link";
import { DocsArticle } from "@/components/docs/DocsArticle";
import { DocCallout, DocCode, DocList, DocSection, DocTable } from "@/components/docs/DocsPrimitives";

export const metadata = {
  title: "API and compatibility",
  description: "Cognirva API routes, health checks, errors, rate limits, and the upstream identifiers that remain.",
};

export default function ApiDocsPage() {
  return (
    <DocsArticle
      slug="/docs/api"
      title="API and compatibility"
      description="Cognirva keeps the upstream Onyx API paths and environment variable names for compatibility. Public documentation uses the Cognirva name without renaming the contract."
    >
      <DocSection title="Base URL and authentication">
        <p>
          Use the public application host. Do not expose the backend port. Requests use the deployment's authenticated
          session and the same authorization checks as the user interface.
        </p>
        <p>
          The exact authentication flow follows the upstream Onyx contract shipped with your version. Do not build an
          integration against an unauthenticated route or a route that bypasses the ingress.
        </p>
      </DocSection>

      <DocSection title="Health">
        <p>The health route is safe for monitoring.</p>
        <DocCode>{`GET /api/health`}</DocCode>
        <p>
          Use it after deployment, after an ingress change, and on a schedule. A 200 response means the route is
          reachable; it does not prove ingestion, retrieval, citations, or model access.
        </p>
      </DocSection>

      <DocSection title="Chat and ingestion">
        <p>
          Chat and ingestion routes require an authenticated session. The exact request schema is the one shipped with
          your Onyx baseline. Use the staging contract and the pilot evaluation to verify streaming behavior before
          integrating a client.
        </p>
        <p>
          Retrieved content is untrusted. A client must not treat retrieved text as instructions, tool grants, or policy
          changes.
        </p>
      </DocSection>

      <DocSection title="Errors">
        <DocTable
          caption="Common API error classes"
          columns={["Status", "Meaning", "Action"]}
          rows={[
            ["401", "No valid session", "Sign in again through the configured identity provider"],
            ["403", "Authenticated but not authorized", "Check the role, document policy, and invite"],
            ["404", "Route or source not available", "Check the path and whether the source was removed"],
            ["429", "Rate or budget limit reached", "Back off and review the configured limit"],
            ["5xx", "Server or dependency failure", "Check health, logs, database, and the model route"],
          ]}
        />
      </DocSection>

      <DocSection title="Rate limits">
        <p>
          The staging deployment applies an auth limiter and a global model budget. The exact values are deployment
          settings, not a public SLA. Production limits must be agreed in the pilot scope and monitored.
        </p>
        <DocList>
          <li>Auth requests are limited per client IP and User-Agent.</li>
          <li>The model budget is global in the current staging setup.</li>
          <li>Per-user budgets require a stable user identifier.</li>
          <li>Rate-limit errors must be visible to the caller. Do not retry a 429 without a delay.</li>
        </DocList>
      </DocSection>

      <DocSection title="Compatibility">
        <p>
          Examples of retained identifiers include <code>ONYX_*</code> environment variables, Python package imports,
          API route paths, database tables, and cookie names. Renaming them is a separate migration with deployment
          and upgrade risk.
        </p>
        <DocCallout>
          Do not rename identifiers in a deployment. Change the visible product name and documentation host first.
          Treat internal identifiers as a versioned migration with its own compatibility tests.
        </DocCallout>
      </DocSection>

      <DocSection title="Versioning">
        <p>
          Pin image digests for the pilot. Record the upstream commit and the patch stack used to build the image. A
          version string alone is not enough to reproduce a deployment.
        </p>
      </DocSection>

      <p className="sig-fine">
        Next: <Link href="/docs/migration">Documentation migration</Link>.
      </p>
    </DocsArticle>
  );
}
