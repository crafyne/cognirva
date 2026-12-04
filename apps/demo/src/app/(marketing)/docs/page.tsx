import Link from "next/link";
import { DocsArticle } from "@/components/docs/DocsArticle";
import { DocCallout, DocList, DocSection } from "@/components/docs/DocsPrimitives";

export const metadata = {
  title: "Documentation",
  description: "Cognirva documentation for deployment, access control, administration, operations, and compatibility.",
};

export default function DocsOverviewPage() {
  return (
    <DocsArticle
      slug="/docs"
      title="Cognirva documentation"
      description="Start with a bounded pilot. Connect one approved corpus, prove the access boundary, measure retrieval and citations, then decide whether to expand."
    >
      <DocCallout>
        This documentation describes the current pilot deployment. It is not a production certification, a
        deployment runbook for every environment, or a promise of availability.
      </DocCallout>

      <DocSection title="What Cognirva is">
        <p>
          Cognirva is a private enterprise knowledge assistant. It connects an approved document set and business
          systems, retrieves passages the viewer may read, and returns an answer with citations. The deployment keeps
          the data boundary, model route, and identity provider under the operator's control.
        </p>
        <p>
          The product is built on the Onyx FOSS baseline. Visible product surfaces use the Cognirva name. Internal
          package names, environment variables, database tables, and API paths keep the upstream Onyx identifiers so
          upgrades and compatibility tests remain possible.
        </p>
      </DocSection>

      <DocSection title="What a first deployment includes">
        <DocList>
          <li>One approved use case and one approved corpus.</li>
          <li>Named pilot users with individual accounts.</li>
          <li>An OIDC identity provider and a private ingress.</li>
          <li>PostgreSQL, OpenSearch, Redis, and object storage.</li>
          <li>An approved model route with a bounded budget.</li>
          <li>ACL negative tests, retrieval and citation evaluation, and a backup drill.</li>
        </DocList>
      </DocSection>

      <DocSection title="Where to go next">
        <DocList>
          <li>
            <Link href="/docs/self-host">Self-host</Link>: the full installation path, tool requirements, Docker Compose,
            configuration, identity, backups, Kubernetes, and security hardening.
          </li>
          <li>
            <Link href="/docs/deployment">Deployment</Link>: the four pilot stages, verification, rollback, and
            troubleshooting.
          </li>
          <li>
            <Link href="/docs/security">Security and access</Link>: the authorization path, ACL behavior, SSO, and the
            pilot limits.
          </li>
          <li>
            <Link href="/docs/administration">Administration</Link>: users, roles, invites, model routes, and backup.
          </li>
          <li>
            <Link href="/docs/operations">Operations</Link>: health, monitoring, upgrades, key rotation, and incidents.
          </li>
          <li>
            <Link href="/docs/api">API and compatibility</Link>: routes, errors, rate limits, and retained upstream
            identifiers.
          </li>
        </DocList>
      </DocSection>

      <DocSection title="Compatibility">
        <p>
          Cognirva keeps the upstream Onyx API paths and environment variable names for compatibility. Public
          documentation uses the Cognirva name without renaming the contract. Renaming internal identifiers is a
          separate migration with deployment and upgrade risk.
        </p>
      </DocSection>

      <DocSection title="Limits">
        <DocList>
          <li>No SOC 2, ISO 27001, independent penetration test, or production SLA is claimed.</li>
          <li>Air-gapped deployment is scoped separately and is not the default.</li>
          <li>Open self-registration is disabled. Registration is invite-only.</li>
          <li>The pilot form on this site does not send or store data.</li>
        </DocList>
      </DocSection>
    </DocsArticle>
  );
}
