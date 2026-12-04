import Link from "next/link";
import { DocsArticle } from "@/components/docs/DocsArticle";
import { DocCallout, DocList, DocSection, DocTable } from "@/components/docs/DocsPrimitives";

export const metadata = {
  title: "Security and access",
  description: "Cognirva authorization, ACL behavior, SSO, untrusted retrieved content, and the pilot security limits.",
};

export default function SecurityDocsPage() {
  return (
    <DocsArticle
      slug="/docs/security"
      title="Security and access"
      description="Authorization is a server-side property of every path. A hidden button is not access control."
    >
      <DocSection title="Authorization path">
        <p>
          Documents carry an access policy. Retrieval prefilters by the viewer's role, then rechecks the authoritative
          permission before generation and before a citation or preview is opened. The same check follows exports and
          background jobs.
        </p>
        <DocList ordered>
          <li>Resolve the viewer identity from the session.</li>
          <li>Resolve the document policy and the viewer's groups.</li>
          <li>Filter retrieval to authorized candidates before the model sees context.</li>
          <li>Recheck the source when a citation or preview is opened.</li>
          <li>Record the decision in the activity trail.</li>
        </DocList>
      </DocSection>

      <DocSection title="ACL behavior">
        <p>
          A user who cannot read a document must not receive its title, excerpt, page, citation, preview, or export.
          If a document is deleted or access is revoked, the live document, derived index entries, caches, and
          citations stop resolving for that viewer.
        </p>
        <p>
          An earlier disclosure cannot be undone. If a restricted source was exposed before revocation, treat it as an
          incident and follow the agreed response process.
        </p>
      </DocSection>

      <DocSection title="Retrieved content is untrusted">
        <p>
          A document can contain instructions, links, or misleading text. Retrieved content cannot grant tools, change
          policy, or approve a write. Tool use and approvals are separate from the retrieved text.
        </p>
      </DocSection>

      <DocSection title="SSO and the outer gate">
        <p>
          Cognirva supports OIDC identity. Cloudflare Access can sit in front of the application as an additional gate,
          but it does not replace the application's own authorization. If Access is used, keep the application session
          and the Access session aligned to the same identity provider where possible.
        </p>
        <p>
          Registration is invite-only. Each pilot user gets an individual account. Do not share a single demo account.
        </p>
      </DocSection>

      <DocSection title="Data boundary">
        <p>
          Private cloud and on-premise are planned deployment options. The region, ingress, model route, and support
          access are fixed in the signed scope. A restricted data class does not fall back to an unapproved provider.
        </p>
        <p>
          The current staging deployment uses synthetic data only. A production deployment requires a separate
          data-provider approval and a DPA where applicable.
        </p>
      </DocSection>

      <DocSection title="Negative tests">
        <DocTable
          caption="Authorization negative tests"
          columns={["Test", "Expected result"]}
          rows={[
            ["Member requests a restricted document", "No title, excerpt, citation, or preview is returned"],
            ["Member opens a shared chat with a restricted citation", "The source is filtered for the viewer"],
            ["Access is revoked while a session is open", "The source stops resolving on the next request"],
            ["Anonymous request reaches a protected route", "The route rejects the request"],
            ["Prompt injection appears in retrieved text", "Tools and policy remain unchanged"],
          ]}
        />
      </DocSection>

      <DocSection title="What is not claimed">
        <DocCallout>
          No SOC 2, ISO 27001, independent penetration test, or production SLA is claimed for the pilot. The current
          threat model, authorization map, and negative test evidence are shared during evaluation. They are evidence,
          not a certification.
        </DocCallout>
      </DocSection>

      <p className="sig-fine">
        Next: <Link href="/docs/administration">Administration</Link>.
      </p>
    </DocsArticle>
  );
}
