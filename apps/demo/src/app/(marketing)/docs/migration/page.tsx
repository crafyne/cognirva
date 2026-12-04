import Link from "next/link";
import { DocsArticle } from "@/components/docs/DocsArticle";
import { DocCallout, DocList, DocSection, DocTable } from "@/components/docs/DocsPrimitives";

export const metadata = {
  title: "Documentation migration",
  description: "Move the in-app documentation links from docs.onyx.app to the Cognirva docs host.",
};

export default function MigrationDocsPage() {
  return (
    <DocsArticle
      slug="/docs/migration"
      title="Documentation migration"
      description="The app still points some admin and connector help links at docs.onyx.app. The replacement is a Cognirva documentation host, not a blind string swap."
    >
      <DocSection title="Current state">
        <p>
          The web app defines a documentation base URL and builds admin and connector help links from it. Upstream
          documentation URLs also remain in translation values and historical delivery notes. The public tree still
          contains upstream references that are intentionally retained for license and compatibility.
        </p>
      </DocSection>

      <DocSection title="Target">
        <p>
          Publish the Cognirva docs host with the overview, deployment, security, administration, operations, API, and
          migration pages. Until a separate host is approved, this app serves the docs at <code>/docs</code>.
        </p>
      </DocSection>

      <DocSection title="Steps">
        <DocList ordered>
          <li>Publish the Cognirva docs host and verify every page.</li>
          <li>Add redirects for the upstream paths the app links to today.</li>
          <li>Change the web app's documentation base URL to the new host.</li>
          <li>Run the link check and the brand-string check.</li>
          <li>Click every admin and connector help link, including the mobile layout.</li>
          <li>Keep the upstream docs available for license and compatibility reference.</li>
        </DocList>
      </DocSection>

      <DocSection title="Redirect map">
        <p>Map each in-app link to the closest Cognirva page. Do not change only the hostname and assume the path exists.</p>
        <DocTable
          caption="Example documentation redirects"
          columns={["Upstream shape", "Cognirva target"]}
          rows={[
            ["Admin connector help", "/docs/administration"],
            ["Deployment and resourcing help", "/docs/deployment"],
            ["Authentication or SSO help", "/docs/security"],
            ["API or integration help", "/docs/api"],
          ]}
        />
      </DocSection>

      <DocSection title="Acceptance criteria">
        <DocList>
          <li>No user-facing help link points at a missing page.</li>
          <li>No visible catalog value contains the upstream product name.</li>
          <li>Every help link resolves on desktop and mobile.</li>
          <li>The docs host has a working 404 page and a search empty state.</li>
          <li>The upstream license and attribution files remain in place.</li>
        </DocList>
      </DocSection>

      <DocSection title="Rollback">
        <p>
          Keep the previous documentation base URL and the redirect map in the deployment record. If the new host
          fails, restore the previous base URL first, then investigate the docs host. Do not remove the upstream
          documentation reference until the Cognirva host has passed its link check.
        </p>
      </DocSection>

      <DocCallout>
        This migration is not complete until the app's documentation base URL points at the Cognirva host and the
        link-and-brand checks pass. Publishing the pages alone is not enough.
      </DocCallout>

      <p className="sig-fine">
        Back to <Link href="/docs">Overview</Link>.
      </p>
    </DocsArticle>
  );
}
