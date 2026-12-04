import Link from "next/link";
import { DocsArticle } from "@/components/docs/DocsArticle";
import { DocCallout, DocCode, DocList, DocSection, DocSubsection, DocTable } from "@/components/docs/DocsPrimitives";

export const metadata = {
  title: "Docker Compose installation",
  description: "Install Docker, configure Cognirva, start the Compose stack, create the first admin, and verify a self-hosted deployment.",
};

export default function DockerComposePage() {
  return (
    <DocsArticle
      slug="/docs/self-host/docker-compose"
      title="Docker Compose installation"
      description="A complete first install on one Linux host, from Docker installation to a verified admin session. This is the reference path for a pilot or a small production deployment."
    >
      <DocCallout>
        Use the Cognirva release bundle. Do not run the upstream Onyx install script, because it pulls Onyx images and
        upstream defaults. The commands below use the Cognirva Compose files and pinned image digests.
      </DocCallout>

      <DocSection title="What you need before the first command">
        <DocList>
          <li>A Linux host with root or sudo access and a public DNS name.</li>
          <li>A TLS plan: bundled Let's Encrypt or an external load balancer.</li>
          <li>An approved model provider and embedding choice.</li>
          <li>An OIDC or SAML identity provider for the pilot users.</li>
          <li>A backup target outside the application host.</li>
          <li>The Cognirva release bundle and its image digests.</li>
        </DocList>
      </DocSection>

      <DocSection title="1. Install Docker and Git">
        <DocSubsection title="Ubuntu 22.04 or 24.04">
          <DocCode>{`sudo apt-get update
sudo apt-get install -y ca-certificates curl gnupg git
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg \\
  | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \\
https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \\
  | sudo tee /etc/apt/sources.list.d/docker.list >/dev/null
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io \\
  docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker
sudo usermod -aG docker "$USER"
newgrp docker`}</DocCode>
          <p>Log out and back in if `docker` still asks for root. Verify the versions:</p>
        </DocSubsection>
        <DocSubsection title="Verify">
          <DocCode>{`docker --version
docker compose version
git --version
openssl version`}</DocCode>
          <p>
            Use Docker Engine 27 or newer. On macOS, Docker Desktop is acceptable for a workstation evaluation, not for
            a production host. On RHEL or Rocky Linux, use the Docker CE repository or Podman with the Compose
            compatibility layer, then run the same verification.
          </p>
        </DocSubsection>
      </DocSection>

      <DocSection title="2. Place the release bundle">
        <p>
          Create a dedicated directory. The release bundle should contain the Compose files, the environment templates,
          and the nginx templates:
        </p>
        <DocCode>{`sudo mkdir -p /opt/cognirva
sudo chown "$USER":"$USER" /opt/cognirva
cd /opt/cognirva
# copy the Cognirva release bundle here
ls deployment/docker_compose`}</DocCode>
        <p>Expected files include `docker-compose.prod.yml`, `env.prod.template`, `env.nginx.template`, and `init-letsencrypt.sh`.</p>
      </DocSection>

      <DocSection title="3. Create the environment files">
        <DocCode>{`cd /opt/cognirva/deployment/docker_compose
cp env.prod.template .env
cp env.nginx.template .env.nginx
chmod 600 .env .env.nginx`}</DocCode>
        <p>
          Generate independent secrets. Do not reuse the example values and do not paste secrets into a ticket or chat.
        </p>
        <DocCode>{`openssl rand -hex 32`}</DocCode>
        <p>Use a separate output for each secret.</p>
        <DocTable
          caption="Required first-install environment values"
          columns={["Variable", "Purpose"]}
          rows={[
            ["WEB_DOMAIN", "The public HTTPS URL, for example https://cognirva.example.com"],
            ["USER_AUTH_SECRET", "Signs login state and password-reset tokens"],
            ["POSTGRES_PASSWORD", "Password for the application database user"],
            ["DB_READONLY_PASSWORD", "Password for the read-only database user"],
            ["OPENSEARCH_ADMIN_PASSWORD", "Admin password for the bundled OpenSearch service"],
            ["S3_AWS_ACCESS_KEY_ID", "Object-store admin access key"],
            ["S3_AWS_SECRET_ACCESS_KEY", "Object-store admin secret"],
            ["S3_ENDPOINT_URL", "http://object-store:8333 for the bundled store"],
            ["ONYX_BACKEND_IMAGE", "Pinned Cognirva backend image digest"],
            ["ONYX_WEB_SERVER_IMAGE", "Pinned Cognirva web image digest"],
            ["ONYX_MODEL_SERVER_IMAGE", "Pinned Cognirva model-server image digest"],
            ["AUTH_TYPE", "basic for the first boot; configure OIDC or SAML in the admin panel"],
            ["SESSION_EXPIRE_TIME_SECONDS", "Session lifetime; use a value that matches your security policy"],
            ["VALID_EMAIL_DOMAINS", "Optional comma-separated company domains"],
            ["DISABLE_TELEMETRY", "true for a strict deployment, if approved"],
          ]}
        />
        <p>Example shape, with placeholders instead of real secrets:</p>
        <DocCode>{`WEB_DOMAIN=https://cognirva.example.com
USER_AUTH_SECRET=<64-hex-character-secret>
POSTGRES_USER=postgres
POSTGRES_PASSWORD=<strong-password>
DB_READONLY_USER=db_readonly_user
DB_READONLY_PASSWORD=<strong-password>
OPENSEARCH_ADMIN_PASSWORD=<strong-password>
S3_ENDPOINT_URL=http://object-store:8333
S3_AWS_ACCESS_KEY_ID=<access-key>
S3_AWS_SECRET_ACCESS_KEY=<secret-key>
S3_FILE_STORE_BUCKET_NAME=onyx-file-store-bucket
AUTH_TYPE=basic
SESSION_EXPIRE_TIME_SECONDS=28800
VALID_EMAIL_DOMAINS=example.com
DISABLE_TELEMETRY=true
ONYX_BACKEND_IMAGE=ghcr.io/<org>/cognirva-backend@sha256:<digest>
ONYX_WEB_SERVER_IMAGE=ghcr.io/<org>/cognirva-web@sha256:<digest>
ONYX_MODEL_SERVER_IMAGE=ghcr.io/<org>/cognirva-model-server@sha256:<digest>`}</DocCode>
        <p>
          If you use an external PostgreSQL, Redis, OpenSearch, or S3 service, set the connection variables and remove
          or override the bundled service. See <Link href="/docs/self-host/configuration">Configuration</Link>.
        </p>
      </DocSection>

      <DocSection title="4. Configure TLS">
        <DocSubsection title="Option A: bundled nginx and Let's Encrypt">
          <p>
            Set the public domain and a real email address in `.env.nginx`. The DNS record must already point at this
            host and port 80 must be reachable from the internet for the HTTP challenge.
          </p>
          <DocCode>{`DOMAIN=cognirva.example.com
EMAIL=platform@example.com`}</DocCode>
          <p>Then run the certificate helper from the Compose directory:</p>
          <DocCode>{`./init-letsencrypt.sh`}</DocCode>
          <p>
            The script creates nginx containers, requests a certificate, and restarts the stack. If it fails, check DNS,
            port 80, and the Certbot logs before retrying. Do not run it repeatedly against the production rate limit.
          </p>
        </DocSubsection>
        <DocSubsection title="Option B: external TLS terminator">
          <p>
            Terminate TLS at your load balancer or ingress, forward HTTP to nginx, and preserve the original host and
            `X-Forwarded-Proto: https` header. Use `docker-compose.prod-no-letsencrypt.yml` instead of the certbot stack.
            Set `WEB_DOMAIN` to the public HTTPS URL.
          </p>
        </DocSubsection>
      </DocSection>

      <DocSection title="5. Start the stack">
        <DocCode>{`docker compose -f docker-compose.prod.yml up -d
docker compose -f docker-compose.prod.yml ps`}</DocCode>
        <p>Follow the API server until migrations finish:</p>
        <DocCode>{`docker compose -f docker-compose.prod.yml logs -f api_server`}</DocCode>
        <p>Wait for the health check before opening the site:</p>
        <DocCode>{`curl -fsS https://cognirva.example.com/api/health`}</DocCode>
        <p>
          A 200 means the route is reachable. It does not prove login, indexing, retrieval, citations, or the model
          route. Continue with the checks below.
        </p>
      </DocSection>

      <DocSection title="6. Create the first admin">
        <DocList ordered>
          <li>Open the public site while it is still restricted to the implementation team.</li>
          <li>Sign up with the named administrator email. The first user becomes the administrator.</li>
          <li>Set a strong password or complete the SSO login, then sign out and back in.</li>
          <li>Turn on invite-only registration in the admin panel.</li>
          <li>Invite a second administrator, so the first account is not the only recovery path.</li>
          <li>If SMTP is not configured, use the invite link instead of email.</li>
        </DocList>
        <DocCallout>
          Do not expose the host to the whole company before invite-only is on and the first admin has a recovery path.
        </DocCallout>
      </DocSection>

      <DocSection title="7. Configure identity and the model route">
        <DocList>
          <li>Add an OIDC or SAML provider in the admin panel. Use the exact redirect URI shown by the provider form.</li>
          <li>Test one identity provider user before enabling it for the pilot group.</li>
          <li>Choose the embedding route. The bundled model server uses the pinned local embedding model; an external embedding API must be approved for the data class.</li>
          <li>Choose the LLM provider and region. Record the provider, model, budget, and retention decision.</li>
          <li>If email is required, configure SMTP. If not, document the manual invite-link process.</li>
        </DocList>
        <p>
          See <Link href="/docs/self-host/identity">Identity and access</Link> and{" "}
          <Link href="/docs/self-host/configuration">Configuration</Link>.
        </p>
      </DocSection>

      <DocSection title="8. Index the first corpus">
        <DocList ordered>
          <li>Add one connector or upload a small approved corpus.</li>
          <li>Wait for the document status to become ready in Knowledge.</li>
          <li>Run a question that has a known answer and open the citation.</li>
          <li>Run an ACL negative test: a member must not receive a restricted title, excerpt, citation, or preview.</li>
          <li>Only then expand the corpus or invite the pilot users.</li>
        </DocList>
      </DocSection>

      <DocSection title="9. Verify the install">
        <DocTable
          caption="First-install verification"
          columns={["Check", "Expected result"]}
          rows={[
            ["Health route", "HTTP 200 from the public host"],
            ["Admin login", "The named admin reaches the workspace"],
            ["Second admin", "A second admin can sign in and recover access"],
            ["Invite-only", "A non-invited email cannot register"],
            ["Connector or upload", "The document reaches a ready index state"],
            ["Search and citation", "A known answer resolves to a page the viewer can open"],
            ["ACL negative", "A restricted source is absent for a member"],
            ["Model route", "The approved provider is used; no unapproved fallback"],
            ["Backup", "PostgreSQL, OpenSearch, and object-store backup exists"],
            ["Restore", "The backup restores into an isolated target"],
            ["Restart", "The stack returns after a controlled restart"],
          ]}
        />
      </DocSection>

      <DocSection title="10. Upgrade and rollback">
        <p>
          Pin image digests. Do not deploy `latest`. Before an upgrade, read the release notes, back up all three data
          stores, and stage the new release on a copy.
        </p>
        <DocCode>{`# after updating the pinned images in .env
docker compose -f docker-compose.prod.yml pull
docker compose -f docker-compose.prod.yml up -d
docker compose -f docker-compose.prod.yml ps`}</DocCode>
        <p>
          Database migrations run when the API server starts. A rollback to an older image does not automatically
          reverse a schema migration. Follow the release-specific rollback note and keep the previous image digests and
          backups. See <Link href="/docs/self-host/operations">Operations and backups</Link>.
        </p>
      </DocSection>

      <DocSection title="Common first-install mistakes">
        <DocTable
          caption="Common first-install failures"
          columns={["Symptom", "Likely cause", "Fix"]}
          rows={[
            ["Containers exit immediately", "Missing USER_AUTH_SECRET or invalid environment", "Check docker compose logs and the .env values"],
            ["nginx returns 502", "api_server or web_server is not healthy", "Wait for migrations and check both health logs"],
            ["Certificate request fails", "DNS or port 80 is not reachable", "Fix DNS and firewall, then retry once"],
            ["OIDC redirect fails", "Redirect URI mismatch or wrong public host", "Copy the exact URI from the provider form"],
            ["Search is empty after upload", "Indexing is still running or the worker failed", "Check Knowledge status and worker logs"],
            ["Model calls fail", "Provider key, region, or budget is wrong", "Test the provider outside the app, then check the route"],
          ]}
        />
      </DocSection>

      <p className="sig-fine">
        Next: <Link href="/docs/self-host/configuration">Configuration</Link>.
      </p>
    </DocsArticle>
  );
}
