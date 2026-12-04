import Link from "next/link";
import { DocsArticle } from "@/components/docs/DocsArticle";
import { DocCallout, DocCode, DocList, DocSection, DocSubsection, DocTable } from "@/components/docs/DocsPrimitives";

export const metadata = {
  title: "Self-host operations and backups",
  description: "Health, logs, metrics, PostgreSQL, OpenSearch, object-store backups, restores, upgrades, and incident response.",
};

export default function SelfHostOperationsPage() {
  return (
    <DocsArticle
      slug="/docs/self-host/operations"
      title="Operations and backups"
      description="A self-hosted deployment is not finished when the containers start. It is finished when health, backups, restore, upgrades, and incident ownership are proven."
    >
      <DocSection title="Health and daily smoke">
        <DocCode>{`curl -fsS https://cognirva.example.com/api/health
docker compose -f docker-compose.prod.yml ps
docker compose -f docker-compose.prod.yml logs --tail=100 api_server`}</DocCode>
        <p>
          The health route proves the API is reachable. Check login, one search, one citation preview, and one ACL
          negative result after every deployment or ingress change.
        </p>
      </DocSection>

      <DocSection title="Logs">
        <DocCode>{`docker compose -f docker-compose.prod.yml logs -f api_server
docker compose -f docker-compose.prod.yml logs -f background
docker compose -f docker-compose.prod.yml logs -f nginx`}</DocCode>
        <p>
          Ship logs to your approved platform and set retention. Do not log secrets, document content, full prompts, or
          full retrieved passages. If a debug line needs content, redact it and keep only an identifier.
        </p>
      </DocSection>

      <DocSection title="Metrics">
        <p>
          The upstream application exposes Prometheus metrics. Protect the API and MCP `/metrics` endpoints with
          `METRICS_AUTH_TOKEN`. Worker metrics ports are unauthenticated and must stay inside the private network.
        </p>
        <DocList>
          <li>Watch request latency and 5xx rate by handler.</li>
          <li>Watch database pool checkout timeouts.</li>
          <li>Watch queue depth and failed background tasks.</li>
          <li>Watch OpenSearch disk, heap, search latency, and rejected searches.</li>
          <li>Watch model-provider errors and budget consumption.</li>
          <li>Watch backup age and restore result, not only backup success.</li>
        </DocList>
        <p>
          See the upstream metric names and example alerts in the Onyx monitoring guide. Do not claim an uptime or
          latency target until you have measured it on this deployment.
        </p>
      </DocSection>

      <DocSection title="Backups">
        <DocCallout>
          A backup is not evidence until it restores into an isolated target and a sampled document resolves. Back up
          PostgreSQL, OpenSearch, and the object store together.
        </DocCallout>
        <DocSubsection title="PostgreSQL">
          <DocCode>{`mkdir -p /var/backups/cognirva
docker compose -f docker-compose.prod.yml exec -T relational_db \\
  sh -c 'pg_dump -U "$POSTGRES_USER" -d "\${POSTGRES_DB:-postgres}" -Fc' \\
  > "/var/backups/cognirva/postgres-$(date -u +%Y%m%dT%H%M%SZ).dump"`}</DocCode>
          <p>
            Record the dump size, checksum, image digest, and row counts. Restore into a separate database, compare
            counts, and drop the temporary database only after the check passes.
          </p>
        </DocSubsection>
        <DocSubsection title="OpenSearch">
          <p>
            Register a filesystem or S3 snapshot repository, create a snapshot of the chunk and query indices, and
            verify the snapshot state. Keep a second copy outside the host if the index is large.
          </p>
          <DocCode>{`# example endpoint, using the admin credentials from the deployment secret store
curl -k -u "admin:$OPENSEARCH_ADMIN_PASSWORD" \\
  -X PUT "https://opensearch:9200/_snapshot/cognirva-fs" \\
  -H 'Content-Type: application/json' \\
  -d '{"type":"fs","settings":{"location":"/usr/share/opensearch/backups"}}'

curl -k -u "admin:$OPENSEARCH_ADMIN_PASSWORD" \\
  -X PUT "https://opensearch:9200/_snapshot/cognirva-fs/snapshot-%3Ctimestamp%3E?wait_for_completion=true"`}</DocCode>
          <p>
            The repository path must be mounted persistently. A path inside the container writable layer is lost when
            the container is recreated. A snapshot is not a backup until it is restored and a search is run against the
            restored index.
          </p>
        </DocSubsection>
        <DocSubsection title="Object store">
          <p>
            With external S3, enable bucket versioning, block public access, and replicate to a separate account or
            region. With bundled SeaweedFS, stop the store for a cold volume backup or use a supported snapshot method.
            Uploaded files cannot be rebuilt from the source connectors.
          </p>
        </DocSubsection>
        <DocSubsection title="Redis">
          <p>
            Redis is cache and queue state, not a source of truth. Do not treat a Redis snapshot as the recovery plan.
            A restart can lose queued tasks; make indexing and chat retry-safe.
          </p>
        </DocSubsection>
      </DocSection>

      <DocSection title="Restore order">
        <DocList ordered>
          <li>Provision the target host and the same pinned images.</li>
          <li>Restore PostgreSQL and run migrations with the matching application version.</li>
          <li>Restore the object store and verify the bucket and a sampled file.</li>
          <li>Restore the OpenSearch snapshot and verify a search result.</li>
          <li>Start the app, sign in, open a citation, and run an ACL negative test.</li>
          <li>Record the evidence and keep the restored target isolated until sign-off.</li>
        </DocList>
        <p>
          A coordinated full-stack restore has not been proven by this repository's individual drills. Run one before
          a production launch and record the result.
        </p>
      </DocSection>

      <DocSection title="Upgrades">
        <DocList ordered>
          <li>Read the release notes and the deployment changes since the running version.</li>
          <li>Back up PostgreSQL, OpenSearch, and the object store.</li>
          <li>Stage the new image digests on a copy of the stack.</li>
          <li>Run the migration and the smoke test on the copy.</li>
          <li>Update the pinned digests in `.env` and run `docker compose pull` and `up -d`.</li>
          <li>Watch migrations, health, login, search, citations, ACL, and the model route.</li>
          <li>Keep the previous digests and backups until sign-off.</li>
        </DocList>
        <p>
          A rollback to an older image does not reverse a database migration by itself. Follow the release-specific
          rollback note. A schema downgrade can delete data added by the newer release.
        </p>
      </DocSection>

      <DocSection title="High availability">
        <p>
          Docker Compose on one host is not highly available. For an HA requirement, use Kubernetes or a platform that
          can run multiple replicas, managed PostgreSQL, managed OpenSearch, managed Redis, and durable object storage.
          Keep one scheduler or beat replica. See <Link href="/docs/self-host/kubernetes">Kubernetes and HA</Link>.
        </p>
      </DocSection>

      <DocSection title="Key rotation">
        <DocList>
          <li>Rotate the object-store keys and update the deployment secret.</li>
          <li>Rotate the OIDC or SAML client secret at the identity provider and in the app.</li>
          <li>Rotate SMTP credentials and model-provider keys.</li>
          <li>Rotate the metrics token and update the scraper.</li>
          <li>Rotate the ingress certificate and the tunnel token, if used.</li>
          <li>Record the date, owner, and old-key retirement. Never write the secret into a ticket.</li>
        </DocList>
      </DocSection>

      <DocSection title="Incident response">
        <DocList ordered>
          <li>Stop the exposure: disable the route, revoke the session, or remove the source.</li>
          <li>Preserve the evidence: application logs, access records, and affected document versions.</li>
          <li>Notify the named owner through the agreed channel.</li>
          <li>Fix the cause and add a regression test before restoring service.</li>
          <li>Record the timeline, the affected data, and the residual risk.</li>
        </DocList>
      </DocSection>

      <DocSection title="Runbook minimum">
        <DocTable
          caption="Operational evidence to keep"
          columns={["Item", "Evidence"]}
          rows={[
            ["Backup", "Timestamp, checksum, image digest, row and object counts"],
            ["Restore", "Isolated target, restored counts, sampled document, search result"],
            ["Upgrade", "Old and new digests, migration result, smoke test"],
            ["Rollback", "Reason, target digest, schema action, verification"],
            ["Incident", "Timeline, owner, affected data class, notification"],
          ]}
        />
      </DocSection>

      <p className="sig-fine">
        Next: <Link href="/docs/self-host/kubernetes">Kubernetes and HA</Link>, then{" "}
        <Link href="/docs/self-host/security">Security hardening</Link>.
      </p>
    </DocsArticle>
  );
}
