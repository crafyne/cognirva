import Link from "next/link";
import { DocsArticle } from "@/components/docs/DocsArticle";
import { DocCallout, DocList, DocSection, DocTable } from "@/components/docs/DocsPrimitives";

export const metadata = {
  title: "Self-host requirements and sizing",
  description: "Host, operating system, Docker, CPU, memory, disk, network, and service requirements for Cognirva self-host.",
};

export default function SelfHostRequirementsPage() {
  return (
    <DocsArticle
      slug="/docs/self-host/requirements"
      title="Requirements and sizing"
      description="Size the deployment from measured load. The table below is a planning baseline, not a benchmark or an uptime promise."
    >
      <DocCallout>
        A full standard stack with local model servers is not a small deployment. If you use an external embedding API
        and a hosted LLM, you can start smaller, but the application, OpenSearch, and background workers still need
        real memory.
      </DocCallout>

      <DocSection title="Host and operating system">
        <DocTable
          caption="Host requirements"
          columns={["Item", "Requirement"]}
          rows={[
            ["Operating system", "Ubuntu 22.04 or 24.04 LTS, Debian 12, or RHEL/Rocky Linux 9 on x86_64 or arm64"],
            ["Docker", "Docker Engine 27 or newer with the Compose v2 plugin"],
            ["Kubernetes", "Kubernetes 1.30 or newer when you use the Helm chart; the chart uses preStop sleep and disruption budgets"],
            ["CPU", "See the sizing table. A full standard stack is about 12 vCPU across containers"],
            ["Memory", "See the sizing table. A full standard stack is about 24 GB across containers"],
            ["Disk", "100 GB SSD for a pilot; plan more for the OpenSearch index and object store"],
            ["Ingress", "A TLS terminator you control, with a hostname that resolves to the ingress"],
            ["Time", "NTP or another accurate clock source on the host and data services"],
          ]}
        />
        <p>
          Do not use Docker Desktop as the production host. It is useful for a workstation evaluation, not for a
          company deployment with backups and a stable network boundary.
        </p>
      </DocSection>

      <DocSection title="Service versions in the reference stack">
        <DocTable
          caption="Pinned service versions in the reference Compose stack"
          columns={["Service", "Reference version", "Note"]}
          rows={[
            ["PostgreSQL", "15.2-alpine", "Metadata, users, chats, connector state, and sessions"],
            ["OpenSearch", "3.6.0", "Chunks, vectors, keyword index, and search"],
            ["Redis", "7.4-alpine", "Cache and task queues; not a durable source of truth"],
            ["SeaweedFS", "4.47 pinned digest", "Bundled S3-compatible object store"],
            ["nginx", "1.30.7-alpine", "Reference reverse proxy"],
          ]}
        />
        <p>
          The release bundle pins the exact images and digests. Do not replace a service image with a newer minor
          version without reading its upgrade notes and running a restore drill.
        </p>
      </DocSection>

      <DocSection title="Component sizing">
        <DocTable
          caption="Reference component requests for a standard stack"
          columns={["Component", "CPU", "Memory", "Notes"]}
          rows={[
            ["api_server", "1", "2 Gi", "Runs migrations on start and serves the API"],
            ["background workers", "2", "8 Gi", "All celery workers combined in a small deployment"],
            ["indexing_model_server", "2", "4 Gi", "Can be smaller with an external embedding API"],
            ["inference_model_server", "2", "4 Gi", "Can be smaller with a hosted LLM"],
            ["PostgreSQL", "2", "2 Gi", "Use a managed service for production HA"],
            ["OpenSearch", "2", "4 Gi", "The component that grows with the corpus"],
            ["nginx", "250m", "128 Mi", "Public ingress in the reference stack"],
          ]}
        />
        <p>
          The total is at least about 12 vCPU and 24 GB of memory for the full standard stack. A pilot that uses an
          external embedding provider and a hosted model can start with less, but monitor OpenSearch memory, worker
          backlog, and API latency before inviting a larger group.
        </p>
      </DocSection>

      <DocSection title="OpenSearch sizing">
        <p>
          OpenSearch stores chunks and vectors. The index can be rebuilt from the source corpus, but that rebuild is
          slow and depends on the connectors. Keep at least 25% free disk on every data node.
        </p>
        <DocList>
          <li>Keep heap at or below 50% of the node memory, and no more than 31 GB.</li>
          <li>Plan for two copies when you change the embedding model or rebuild the index.</li>
          <li>Watch disk use, heap use, search latency, and rejected searches before adding more users.</li>
          <li>Use a managed OpenSearch service for a production HA requirement, or a multi-node cluster you operate.</li>
        </DocList>
      </DocSection>

      <DocSection title="Network and ports">
        <DocTable
          caption="Required network paths"
          columns={["Path", "Port", "Exposure"]}
          rows={[
            ["Browser to ingress", "443", "Public, TLS required"],
            ["Ingress to web_server and api_server", "Internal service ports", "Private network only"],
            ["api_server and workers to PostgreSQL", "5432", "Private network only"],
            ["api_server and workers to Redis", "6379", "Private network only"],
            ["api_server and workers to OpenSearch", "9200 or 443", "Private network only"],
            ["api_server and workers to object storage", "8333 or 443", "Private network only"],
            ["Host to identity provider", "443", "Outbound only"],
            ["Host to approved model provider", "443", "Outbound only, if a hosted provider is approved"],
            ["Host to connector APIs", "443", "Outbound only, allowlisted"],
          ]}
        />
        <p>
          Do not publish PostgreSQL, Redis, OpenSearch, the object store, the model servers, or the API directly to the
          internet. The reference Compose stack binds only nginx to the host.
        </p>
      </DocSection>

      <DocSection title="Identity and model prerequisites">
        <DocList>
          <li>An OIDC or SAML identity provider, with a test tenant and a named application owner.</li>
          <li>A TLS hostname and a DNS owner for the application.</li>
          <li>An approved model provider, region, data classification, and budget.</li>
          <li>An embedding model choice: local model server or an approved API provider.</li>
          <li>An SMTP relay, or an agreed process for sharing invite links manually.</li>
        </DocList>
      </DocSection>

      <DocSection title="Production checklist">
        <DocList>
          <li>Host patching and a maintenance window are owned.</li>
          <li>Ingress and egress rules are written down.</li>
          <li>Backups exist for PostgreSQL, OpenSearch, and the object store.</li>
          <li>A restore into an isolated target has succeeded.</li>
          <li>SSO and MFA are configured at the identity provider.</li>
          <li>Image digests are pinned and scanned.</li>
          <li>Telemetry and model retention are approved.</li>
          <li>An incident owner and escalation path are named.</li>
        </DocList>
      </DocSection>

      <p className="sig-fine">
        Next: <Link href="/docs/self-host/docker-compose">Docker Compose installation</Link>.
      </p>
    </DocsArticle>
  );
}
