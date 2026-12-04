import Link from "next/link";
import { DocsArticle } from "@/components/docs/DocsArticle";
import { DocCallout, DocCode, DocList, DocSection, DocSubsection, DocTable } from "@/components/docs/DocsPrimitives";

export const metadata = {
  title: "Self-host configuration",
  description: "Cognirva environment variables, secrets, domains, storage, model routes, email, telemetry, and air-gapped settings.",
};

export default function SelfHostConfigurationPage() {
  return (
    <DocsArticle
      slug="/docs/self-host/configuration"
      title="Configuration"
      description="The deployment configuration lives in environment variables and Compose overrides. Application policy lives in the admin panel. Keep those two layers separate."
    >
      <DocSection title="Configuration layers">
        <DocTable
          caption="Where each setting belongs"
          columns={["Layer", "Use it for", "Examples"]}
          rows={[
            ["Compose .env", "Deployment wiring and secrets", "WEB_DOMAIN, database password, image digest, object-store keys"],
            ["Compose override", "Host-specific services and networks", "External load balancer, extra volumes, resource limits"],
            ["Admin panel", "Application policy", "SSO provider, users, connectors, model choice, invite-only"],
            ["Identity provider", "MFA, account lifecycle, group membership", "Okta, Entra ID, Keycloak, Google Workspace"],
            ["Ingress or cloud", "TLS, DNS, WAF, rate limits", "Load balancer, Cloudflare Access, mTLS"],
          ]}
        />
        <p>
          Do not put secrets in the admin panel when they belong in a deployment secret store. Do not put application
          policy in a Compose file when the admin panel owns it.
        </p>
      </DocSection>

      <DocSection title="Required deployment values">
        <DocTable
          caption="Core deployment variables"
          columns={["Variable", "Required", "Notes"]}
          rows={[
            ["WEB_DOMAIN", "Yes", "The public HTTPS origin, for example https://cognirva.example.com"],
            ["USER_AUTH_SECRET", "Yes", "A long random secret. Rotating it invalidates current login state."],
            ["POSTGRES_USER / POSTGRES_PASSWORD", "Yes", "Database credentials. Use a secret manager in production."],
            ["DB_READONLY_USER / DB_READONLY_PASSWORD", "Yes", "Read-only database account."],
            ["OPENSEARCH_ADMIN_PASSWORD", "Yes for bundled OpenSearch", "Long random value; set before the first start."],
            ["S3_ENDPOINT_URL", "Yes", "http://object-store:8333 for bundled SeaweedFS, or the external S3 endpoint"],
            ["S3_AWS_ACCESS_KEY_ID / S3_AWS_SECRET_ACCESS_KEY", "Yes", "Object-store credentials."],
            ["S3_FILE_STORE_BUCKET_NAME", "Yes", "Bucket for uploaded and generated files."],
            ["AUTH_TYPE", "First boot", "basic is the safest first boot; add OIDC or SAML in the admin panel"],
            ["SESSION_EXPIRE_TIME_SECONDS", "Recommended", "Match the session policy; default is 7 days"],
            ["VALID_EMAIL_DOMAINS", "Recommended", "Restrict registration to company domains"],
            ["DISABLE_TELEMETRY", "Policy decision", "Set true on every service when telemetry is not approved"],
          ]}
        />
      </DocSection>

      <DocSection title="Image pinning">
        <p>
          The Compose files accept explicit image overrides. Pin the Cognirva images by digest, not by `latest`:
        </p>
        <DocCode>{`ONYX_BACKEND_IMAGE=ghcr.io/<org>/cognirva-backend@sha256:<digest>
ONYX_WEB_SERVER_IMAGE=ghcr.io/<org>/cognirva-web@sha256:<digest>
ONYX_MODEL_SERVER_IMAGE=ghcr.io/<org>/cognirva-model-server@sha256:<digest>`}</DocCode>
        <p>
          Record the image digests with the deployment record. A floating tag can put a different image on a new replica
          than the one running on the old replica, especially after a restart or scale-up.
        </p>
      </DocSection>

      <DocSection title="External data services">
        <p>
          For production, prefer managed PostgreSQL, OpenSearch, Redis, and object storage. The Compose reference stack
          is a single-host baseline; it is not a high-availability database design.
        </p>
        <DocSubsection title="PostgreSQL">
          <DocCode>{`POSTGRES_HOST=postgres.example.internal
POSTGRES_PORT=5432
POSTGRES_DB=onyx
POSTGRES_USER=onyx
POSTGRES_PASSWORD=<secret>
POSTGRES_SSLMODE=verify-full
POSTGRES_SSLROOTCERT=/etc/ssl/certs/company-ca.pem`}</DocCode>
          <p>
            The application user must be able to create tables because migrations run on API startup. Use a managed
            backup policy, point-in-time recovery where available, and a restore drill.
          </p>
        </DocSubsection>
        <DocSubsection title="Redis">
          <p>
            Redis holds cache and task queues, not the source of truth. Use a single primary endpoint with the default
            16 databases. Redis Cluster shards keys and can break Celery with cross-slot errors. Enable TLS if the
            provider requires it, and set the CA bundle.
          </p>
        </DocSubsection>
        <DocSubsection title="OpenSearch">
          <DocCode>{`OPENSEARCH_HOST=search.example.internal
OPENSEARCH_REST_API_PORT=443
OPENSEARCH_ADMIN_PASSWORD=<secret>`}</DocCode>
          <p>
            Use a host name only, without `https://`. Size the cluster from chunk count and vector dimensions, not from
            source file bytes. Keep 25% disk headroom and test a snapshot restore.
          </p>
        </DocSubsection>
        <DocSubsection title="Object storage">
          <DocCode>{`S3_ENDPOINT_URL=https://s3.example.internal
S3_AWS_ACCESS_KEY_ID=<access-key>
S3_AWS_SECRET_ACCESS_KEY=<secret-key>
S3_FILE_STORE_BUCKET_NAME=cognirva-files`}</DocCode>
          <p>
            Use versioning and a cross-region or off-account backup. Files cannot be rebuilt from the source connectors
            if the bucket is lost. For AWS IAM roles, use the supported IAM path and avoid long-lived keys where the
            deployment supports it.
          </p>
        </DocSubsection>
      </DocSection>

      <DocSection title="Model and embedding routes">
        <p>
          The model route is a deployment and policy decision. Record the provider, model, region, data class, and
          budget before a pilot user sends a question.
        </p>
        <DocList>
          <li>Local model servers keep inference inside the host or cluster, at the cost of CPU and memory.</li>
          <li>An external provider receives prompts and retrieved context. It must be approved for the data class.</li>
          <li>A restricted route must not fall back to an unapproved provider.</li>
          <li>Set a budget and a rate limit that match the pilot, and monitor both.</li>
        </DocList>
        <p>
          The default local embedding model is pinned in the release. If you change it, rebuild the index and keep the
          old index until the new one passes retrieval and citation evaluation.
        </p>
      </DocSection>

      <DocSection title="Email and invitations">
        <p>
          SMTP is optional for a first install, but invitation email needs it. If SMTP is not configured, the admin must
          share the invite link through an approved channel. Do not enable open registration as a workaround.
        </p>
        <DocCode>{`SMTP_SERVER=smtp.example.com
SMTP_PORT=587
SMTP_USER=notifications@example.com
SMTP_PASS=<secret>
SMTP_STARTTLS=true
EMAIL_FROM=notifications@example.com`}</DocCode>
      </DocSection>

      <DocSection title="Telemetry and air-gapped settings">
        <p>
          The upstream baseline can send anonymous fleet telemetry. Set `DISABLE_TELEMETRY=true` on every service when
          the customer has not approved it. For an air-gapped deployment, also set `ONYX_AIRGAPPED=true`, preload the
          embedding model, and provide a local LLM.
        </p>
        <DocCallout>
          Air-gapped operation is a project, not a single environment variable. It requires offline images, preloaded
          model weights, a local model endpoint, an offline license path where applicable, and an update process.
        </DocCallout>
      </DocSection>

      <DocSection title="Security headers and internal controls">
        <DocList>
          <li>Keep `WEB_FRAME_PROTECTION_ENABLED` on unless a deliberate embedding use case requires otherwise.</li>
          <li>Enable `WEB_STRICT_CSP_ENABLED` only after testing the UI, uploads, and any approved integrations.</li>
          <li>Protect `/metrics` with `METRICS_AUTH_TOKEN`; do not disable metrics auth on a reachable network.</li>
          <li>Do not set `ENABLE_PUBLIC_DOCS` unless the API reference is intentionally public.</li>
          <li>Terminate TLS at the ingress and keep data-store ports private.</li>
        </DocList>
      </DocSection>

      <DocSection title="Change management">
        <DocList ordered>
          <li>Record the current image digests, environment, and admin settings.</li>
          <li>Change one layer at a time: deployment config, then app policy, then provider.</li>
          <li>Restart only the services whose environment changed.</li>
          <li>Run the health, login, search, citation, and ACL checks.</li>
          <li>Record the result and rollback value.</li>
        </DocList>
      </DocSection>

      <p className="sig-fine">
        Next: <Link href="/docs/self-host/identity">Identity and access</Link>.
      </p>
    </DocsArticle>
  );
}
