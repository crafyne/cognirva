import Link from "next/link";
import { DocsArticle } from "@/components/docs/DocsArticle";
import { DocCallout, DocCode, DocList, DocSection, DocTable } from "@/components/docs/DocsPrimitives";

export const metadata = {
  title: "Self-host overview",
  description: "Deploy Cognirva inside your own infrastructure with Docker Compose or Kubernetes.",
};

export default function SelfHostOverviewPage() {
  return (
    <DocsArticle
      slug="/docs/self-host"
      title="Self-host Cognirva"
      description="Run Cognirva inside your own infrastructure. You own the host, network, identity, data stores, model route, backups, and upgrade window."
    >
      <DocCallout>
        Cognirva is built on the Onyx FOSS baseline. This guide covers the open-source deployment surface. Enterprise
        features that are not part of the FOSS tree are marked in the relevant pages and must not be promised without a
        separate license review.
      </DocCallout>

      <DocSection title="Who this is for">
        <p>
          Platform, infrastructure, and security teams that need the knowledge workspace inside a private network, with
          a controlled model route and their own identity provider. A self-hosted install is an operational
          responsibility, not only an installation step.
        </p>
      </DocSection>

      <DocSection title="Deployment modes">
        <DocTable
          caption="Supported self-host deployment modes"
          columns={["Mode", "Use it for", "What you give up"]}
          rows={[
            [
              "Docker Compose on one host",
              "Pilot, staging, or a small production team that can accept a single-host failure domain",
              "No built-in high availability. The host is a single point of failure.",
            ],
            [
              "Kubernetes with the upstream Helm chart",
              "Large teams, replica-based availability, managed data services, and platform-standard operations",
              "The chart is an upstream artifact. Cognirva has not yet published a supported chart or completed a Kubernetes validation.",
            ],
          ]}
        />
      </DocSection>

      <DocSection title="Reference architecture">
        <DocCode>{`Browser
  |
  v
TLS ingress or load balancer
  |
  v
nginx / web_server / api_server ---- mcp_server / webhook_server
  |            |            |
  |            |            +---- Redis (cache and queues)
  |            +----------------- PostgreSQL (metadata, users, chats)
  |            +----------------- OpenSearch (chunks, vectors, search)
  |            +----------------- S3-compatible object store (files)
  |
  +---- background workers (connectors, indexing, sync, cleanup)
  |
  +---- approved model provider or local model servers`}</DocCode>
        <p>
          Only the ingress is public. PostgreSQL, Redis, OpenSearch, the object store, the model servers, and the
          internal application ports stay on the private network.
        </p>
      </DocSection>

      <DocSection title="What the FOSS deployment includes">
        <DocList>
          <li>The chat workspace, search, citations, file upload, and activity.</li>
          <li>Connectors and background indexing supported by the FOSS baseline.</li>
          <li>Invite-only registration, user management, and the basic authentication surface.</li>
          <li>OIDC and SAML provider setup through the admin panel, subject to the one-provider limit in the FOSS build.</li>
          <li>An API surface and an optional MCP service.</li>
        </DocList>
      </DocSection>

      <DocSection title="What is not included by default">
        <DocList>
          <li>SCIM provisioning and advanced permission sync. These are Enterprise-licensed upstream features.</li>
          <li>Advanced audit export, SIEM integration, and some enterprise administration surfaces.</li>
          <li>A supported Kubernetes chart or a managed control plane from Crafyne.</li>
          <li>A certification, penetration test, uptime commitment, or production SLA.</li>
          <li>Open self-registration. Keep registration invite-only.</li>
        </DocList>
      </DocSection>

      <DocSection title="Who owns what">
        <DocTable
          caption="Self-host responsibility split"
          columns={["Area", "Cognirva", "Customer"]}
          rows={[
            ["Application code and images", "Builds and publishes release images and checksums", "Pins image digests, scans, and deploys"],
            ["Host and network", "Documents the reference topology", "Patches the host, controls ingress, restricts egress"],
            ["Identity", "Supports OIDC and SAML provider setup", "Runs the IdP, enforces MFA, owns the account lifecycle"],
            ["Data stores", "Documents schemas, backups, and restore boundaries", "Runs PostgreSQL, OpenSearch, Redis, and object storage"],
            ["Model route", "Supports provider configuration", "Approves providers, regions, retention, and budget"],
            ["Backups", "Provides commands and drills", "Schedules, encrypts, stores off-host, and tests restores"],
            ["Incident response", "Provides application guidance", "Owns detection, escalation, containment, and notification"],
          ]}
        />
      </DocSection>

      <DocSection title="Read in this order">
        <DocList ordered>
          <li>
            <Link href="/docs/self-host/requirements">Requirements and sizing</Link>
          </li>
          <li>
            <Link href="/docs/self-host/docker-compose">Docker Compose installation</Link>
          </li>
          <li>
            <Link href="/docs/self-host/configuration">Configuration</Link>
          </li>
          <li>
            <Link href="/docs/self-host/identity">Identity and access</Link>
          </li>
          <li>
            <Link href="/docs/self-host/operations">Operations and backups</Link>
          </li>
          <li>
            <Link href="/docs/self-host/kubernetes">Kubernetes and HA</Link> and{" "}
            <Link href="/docs/self-host/security">Security hardening</Link>
          </li>
        </DocList>
      </DocSection>

      <DocCallout>
        Do not put production client data into a deployment until the access model, backup restore, model-provider
        approval, and incident owner are signed off.
      </DocCallout>
    </DocsArticle>
  );
}
