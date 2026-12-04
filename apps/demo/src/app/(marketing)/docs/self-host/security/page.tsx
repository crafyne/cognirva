import Link from "next/link";
import { DocsArticle } from "@/components/docs/DocsArticle";
import { DocCallout, DocList, DocSection, DocTable } from "@/components/docs/DocsPrimitives";

export const metadata = {
  title: "Self-host security hardening",
  description: "Network, TLS, secrets, image pinning, authorization, telemetry, and provider review for a Cognirva self-host.",
};

export default function SelfHostSecurityPage() {
  return (
    <DocsArticle
      slug="/docs/self-host/security"
      title="Security hardening"
      description="Security is a property of the deployment and its operations. The application can enforce authorization, but it cannot make an exposed database private."
    >
      <DocSection title="Boundary">
        <p>
          A self-hosted deployment keeps document content, embeddings, and chat metadata inside the customer boundary,
          except for the model, connector, identity, and telemetry connections that are explicitly configured. The
          customer owns the host, network, data stores, backups, and identity provider.
        </p>
        <DocCallout>
          No SOC 2, ISO 27001, independent penetration test, or production SLA is claimed for the FOSS deployment.
          Current test evidence is evidence, not a certification.
        </DocCallout>
      </DocSection>

      <DocSection title="Network">
        <DocList>
          <li>Expose only the ingress on 443. Redirect 80 to 443 or use it only for the certificate challenge.</li>
          <li>Keep PostgreSQL, Redis, OpenSearch, the object store, model servers, and metrics ports private.</li>
          <li>Use a default-deny egress policy and allow only the identity provider, approved model provider, and connector APIs.</li>
          <li>Do not expose the API or MCP service directly to the internet.</li>
          <li>Separate the admin path from the user path where the network supports it.</li>
        </DocList>
      </DocSection>

      <DocSection title="TLS and headers">
        <DocList>
          <li>Terminate TLS at the ingress with a certificate you control.</li>
          <li>Redirect HTTP to HTTPS and keep HSTS appropriate to the host.</li>
          <li>Keep frame protection on unless a deliberate embedding use case requires otherwise.</li>
          <li>Test a strict Content Security Policy before enabling it; uploads and integrations can break.</li>
          <li>Do not disable certificate verification to make a connector or provider work.</li>
        </DocList>
      </DocSection>

      <DocSection title="Secrets">
        <DocList>
          <li>Use a secret manager or Docker/Kubernetes secrets, not a committed `.env`.</li>
          <li>Restrict the deployment directory to the deployment user, for example mode 600 on `.env`.</li>
          <li>Use separate secrets for PostgreSQL, OpenSearch, object storage, session signing, metrics, SMTP, and OIDC.</li>
          <li>Rotate on a schedule and after any suspected exposure.</li>
          <li>Never log a secret, a full prompt, or a full retrieved passage.</li>
        </DocList>
      </DocSection>

      <DocSection title="Identity and authorization">
        <DocList>
          <li>Use OIDC or SAML with MFA at the identity provider.</li>
          <li>Keep registration invite-only and restrict allowed email domains.</li>
          <li>Give each person a named account. Do not share administrators.</li>
          <li>Keep the admin group small and review it before each pilot.</li>
          <li>Treat retrieved text as untrusted data. It cannot grant tools or change policy.</li>
          <li>Run ACL negative tests after every change to groups, connectors, or source permissions.</li>
        </DocList>
        <p>
          Advanced permission sync, SCIM, and some group-based controls are Enterprise upstream features. Do not claim
          them for a FOSS deployment without a license review and a validated build.
        </p>
      </DocSection>

      <DocSection title="Data at rest and in transit">
        <DocTable
          caption="Data protection by layer"
          columns={["Layer", "Minimum control"]}
          rows={[
            ["Host disk", "Encrypted volume or encrypted block storage"],
            ["PostgreSQL", "TLS, private network, encrypted backups, restore drill"],
            ["OpenSearch", "TLS, private network, snapshots, disk encryption"],
            ["Object store", "Block public access, versioning, encryption, replication"],
            ["Backups", "Encrypted, off-host, access-controlled, retention policy"],
            ["Model provider", "Approved region, retention, DPA, no training claim without evidence"],
          ]}
        />
      </DocSection>

      <DocSection title="Model providers and telemetry">
        <p>
          A hosted model receives the prompt and the retrieved context. Approve the provider and region for the data
          class before the first real question. A restricted source must not fall back to an unapproved provider.
        </p>
        <DocList>
          <li>Set a budget and rate limit, and monitor both.</li>
          <li>Disable provider logging or retention where the contract allows it.</li>
          <li>Set `DISABLE_TELEMETRY=true` on every service if telemetry is not approved.</li>
          <li>For an air-gapped install, set `ONYX_AIRGAPPED=true` and preload the model.</li>
          <li>Document the data flow before a customer security review.</li>
        </DocList>
      </DocSection>

      <DocSection title="Images and supply chain">
        <DocList>
          <li>Pin every image by digest, not by `latest`.</li>
          <li>Scan images and dependencies before deployment; track exceptions with an owner and expiry.</li>
          <li>Verify the image signature where your release process provides one.</li>
          <li>Keep the SBOM and the build commit with the release record.</li>
          <li>Do not run unreviewed community images in the data path.</li>
        </DocList>
      </DocSection>

      <DocSection title="Audit and evidence">
        <DocList>
          <li>Collect authentication, user, permission, connector, and admin events.</li>
          <li>Keep application logs out of the document-content path.</li>
          <li>Record backup, restore, upgrade, and incident evidence.</li>
          <li>Define retention and access for audit data.</li>
          <li>Forward security events to the SIEM where the release supports it. Some advanced audit features are Enterprise-only.</li>
        </DocList>
      </DocSection>

      <DocSection title="Hardening checklist">
        <DocTable
          caption="Before a production pilot"
          columns={["Control", "Pass condition"]}
          rows={[
            ["Public surface", "Only the ingress is reachable from the internet"],
            ["TLS", "Valid certificate, HTTP redirects, no disabled verification"],
            ["Secrets", "No secret in git, images, tickets, or logs"],
            ["SSO", "Named test user signs in; wrong domain is rejected"],
            ["Invite-only", "Open registration is off"],
            ["ACL", "Restricted source absent from member search, chat, preview, and citation"],
            ["Backups", "All three data stores backed up and restored in isolation"],
            ["Supply chain", "Digests pinned, scan result reviewed, exception owned"],
            ["Telemetry", "Approved or disabled on every service"],
            ["Incident", "Owner, channel, and escalation path are written down"],
          ]}
        />
      </DocSection>

      <p className="sig-fine">
        Next: <Link href="/docs/self-host/troubleshooting">Troubleshooting</Link>.
      </p>
    </DocsArticle>
  );
}
