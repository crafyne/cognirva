import Link from "next/link";
import { DocsArticle } from "@/components/docs/DocsArticle";
import { DocCallout, DocCode, DocList, DocSection, DocTable } from "@/components/docs/DocsPrimitives";

export const metadata = {
  title: "Self-host troubleshooting",
  description: "Diagnose Cognirva Docker, database, OpenSearch, TLS, OIDC, indexing, model, disk, and restore issues.",
};

export default function SelfHostTroubleshootingPage() {
  return (
    <DocsArticle
      slug="/docs/self-host/troubleshooting"
      title="Troubleshooting"
      description="Start with the health route, then the service logs, then the dependency that the service cannot reach. Do not restart the whole stack before you know which layer failed."
    >
      <DocSection title="First five commands">
        <DocCode>{`docker compose -f docker-compose.prod.yml ps
docker compose -f docker-compose.prod.yml logs --tail=100 api_server
docker compose -f docker-compose.prod.yml logs --tail=100 nginx
curl -fsS https://cognirva.example.com/api/health
df -h`}</DocCode>
        <p>
          Check the service state, the API log, the proxy log, the public health route, and disk. Most install failures
          are one of those five.
        </p>
      </DocSection>

      <DocSection title="Docker and host">
        <DocTable
          caption="Docker failures"
          columns={["Symptom", "Check", "Fix"]}
          rows={[
            ["Cannot connect to the Docker daemon", "systemctl status docker", "Start Docker and add the user to the docker group"],
            ["Permission denied on the Docker socket", "id", "Re-login after the group change, or run with sudo for the diagnosis"],
            ["Port 80 or 443 is already in use", "ss -ltnp", "Stop the other proxy or move the ingress port"],
            ["Container exits immediately", "docker compose logs <service>", "Fix the missing or invalid environment value"],
            ["Host runs out of disk", "df -h and docker system df", "Add disk or prune unused images; do not delete volumes"],
          ]}
        />
      </DocSection>

      <DocSection title="Database and migrations">
        <DocList>
          <li>Check PostgreSQL is healthy and the application password works.</li>
          <li>Watch `api_server` logs for `alembic` and connection errors.</li>
          <li>Do not interrupt a migration because it is slow. Extend the startup timeout instead.</li>
          <li>Do not run a downgrade without reading the release-specific rollback note.</li>
          <li>Restore into a separate database and compare row counts before touching the live one.</li>
        </DocList>
        <DocCode>{`docker compose -f docker-compose.prod.yml exec relational_db \\
  pg_isready -U "$POSTGRES_USER"`}</DocCode>
      </DocSection>

      <DocSection title="OpenSearch">
        <DocList>
          <li>Check cluster health and disk before restarting the container.</li>
          <li>Above 85% disk use, OpenSearch stops placing shards. Add storage or nodes.</li>
          <li>If heap is exhausted, raise memory and the heap together, up to 31 GB.</li>
          <li>If the index is corrupt, restore the snapshot rather than deleting the live index.</li>
          <li>A missing `path.repo` blocks filesystem snapshots; configure it persistently before the next drill.</li>
        </DocList>
      </DocSection>

      <DocSection title="502 and 504 from the ingress">
        <DocList ordered>
          <li>Check the API and web containers are running and healthy.</li>
          <li>Check nginx can resolve `api_server` and `web_server` on the Docker network.</li>
          <li>Check the API is not stuck in a migration.</li>
          <li>For 504, check the nginx read timeout and the long-running stream.</li>
          <li>Only then restart nginx.</li>
        </DocList>
      </DocSection>

      <DocSection title="TLS">
        <DocList>
          <li>Confirm DNS points at the host and port 80 is reachable for the challenge.</li>
          <li>Check the certificate path and the domain in `.env.nginx`.</li>
          <li>Do not use the Let's Encrypt production endpoint repeatedly while debugging. Use staging first.</li>
          <li>If TLS ends at an external load balancer, preserve the host and `X-Forwarded-Proto`.</li>
        </DocList>
      </DocSection>

      <DocSection title="OIDC and SAML">
        <DocTable
          caption="Identity failures"
          columns={["Symptom", "Likely cause", "Fix"]}
          rows={[
            ["Redirect URI mismatch", "The provider callback does not match the public host or provider name", "Copy the exact URI from the Cognirva provider form"],
            ["Email not verified", "The provider does not send email_verified", "Test the claim behavior; do not require it blindly"],
            ["Invite-only rejection", "The email is not invited", "Invite the exact email or use the invite link"],
            ["SAML response rejected", "ACS URL or audience mismatch", "Match the ACS URL and SP Entity ID"],
            ["Admin locked out", "Single admin or wrong provider", "Use the second admin or the documented recovery path"],
          ]}
        />
      </DocSection>

      <DocSection title="Indexing and search">
        <DocList>
          <li>Confirm the document status is ready, not only uploaded.</li>
          <li>Check the background worker logs for connector, parser, or embedding failures.</li>
          <li>If only restricted users see no result, check ACL filtering before blaming search.</li>
          <li>If a reindex is running, wait for it and do not delete the old index.</li>
          <li>If the embedding model changed, rebuild the index and compare retrieval and citations.</li>
        </DocList>
      </DocSection>

      <DocSection title="Model provider">
        <DocTable
          caption="Model failures"
          columns={["Symptom", "Check", "Fix"]}
          rows={[
            ["401 or 403", "Provider key and project", "Rotate the key and update the secret"],
            ["429", "Rate limit or budget", "Back off, raise the approved limit, or reduce concurrency"],
            ["Timeout", "Provider status and network egress", "Check the route, region, and timeout"],
            ["Wrong answer quality", "Embedding or model change", "Compare the evaluation set and rebuild the index if needed"],
            ["Restricted data warning", "Route policy", "Stop and fix the route; do not fall back to an unapproved provider"],
          ]}
        />
      </DocSection>

      <DocSection title="Backups and restores">
        <DocList>
          <li>A dump that exists is not a restore. Restore into an isolated target and compare counts.</li>
          <li>If a restored document is missing, check the object store before re-running the database restore.</li>
          <li>If search is empty after restore, restore the OpenSearch snapshot and verify the index.</li>
          <li>Keep the previous image digest with the backup manifest.</li>
          <li>Do not overwrite the live database during a restore drill.</li>
        </DocList>
      </DocSection>

      <DocSection title="When to stop">
        <DocCallout>
          Stop and escalate when you see data loss, cross-tenant or cross-role exposure, a leaked secret, a suspected
          prompt-injection data exfiltration, or a model route sending restricted data to an unapproved provider. Do
          not keep restarting the stack to make the symptom disappear.
        </DocCallout>
      </DocSection>

      <DocSection title="Related">
        <DocList>
          <li>
            <Link href="/docs/self-host/operations">Operations and backups</Link>
          </li>
          <li>
            <Link href="/docs/self-host/security">Security hardening</Link>
          </li>
          <li>
            <Link href="/docs/self-host/identity">Identity and access</Link>
          </li>
        </DocList>
      </DocSection>
    </DocsArticle>
  );
}
