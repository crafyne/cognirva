import Link from "next/link";
import { DocsArticle } from "@/components/docs/DocsArticle";
import { DocCallout, DocCode, DocList, DocSection, DocTable } from "@/components/docs/DocsPrimitives";

export const metadata = {
  title: "Operations",
  description: "Cognirva health checks, monitoring, backups, upgrades, key rotation, incidents, and capacity.",
};

export default function OperationsDocsPage() {
  return (
    <DocsArticle
      slug="/docs/operations"
      title="Operations"
      description="A pilot is operated, not just deployed. These are the checks that keep the access boundary and the evidence intact."
    >
      <DocSection title="Health checks">
        <p>Check the public health route after every deployment and every ingress change.</p>
        <DocCode>{`curl -fsS https://<your-host>/api/health`}</DocCode>
        <p>Then check sign-in, retrieval, a citation preview, and one ACL negative test. A 200 from the health route is not a full smoke test.</p>
      </DocSection>

      <DocSection title="What to monitor">
        <DocTable
          caption="Pilot monitoring signals"
          columns={["Signal", "Why it matters"]}
          rows={[
            ["API health and error rate", "Detects a stopped service or a broken ingress"],
            ["Index state and worker failures", "Detects documents that uploaded but cannot be retrieved"],
            ["Model budget and rate limits", "Prevents an evaluation from exhausting the approved budget"],
            ["Disk and OpenSearch memory", "Prevents a degraded index or a host restart"],
            ["Backup age and restore result", "Proves the recovery path still works"],
            ["Auth failures and access denials", "Surfaces identity or ACL regressions"],
          ]}
        />
        <p>
          Do not invent a target uptime or latency number for the pilot. Record the observed values and the action
          taken when a signal crosses the agreed threshold.
        </p>
      </DocSection>

      <DocSection title="Backups">
        <p>
          Back up PostgreSQL, OpenSearch, and the object store. Keep the backup target outside the application host.
          Restore into an isolated target before the pilot and after any schema change.
        </p>
        <DocList>
          <li>Record the backup time, size, and checksum.</li>
          <li>Restore a sampled document and open it through the application.</li>
          <li>Keep the previous image digests with the backup record.</li>
          <li>Do not treat a completed copy as a successful restore.</li>
        </DocList>
      </DocSection>

      <DocSection title="Upgrades">
        <DocList ordered>
          <li>Read the release notes and the migration notes.</li>
          <li>Back up the database and object store.</li>
          <li>Run the upgrade in a staging copy first.</li>
          <li>Deploy the web and API images together.</li>
          <li>Run the smoke test and one ACL negative test.</li>
          <li>Keep the previous digests until the pilot owner signs off.</li>
        </DocList>
      </DocSection>

      <DocSection title="Key rotation">
        <DocList>
          <li>Rotate the Cloudflare Tunnel token and recreate the connector.</li>
          <li>Rotate the OIDC client secret and update the deployment secret reference.</li>
          <li>Rotate SMTP or email-provider credentials if email is configured.</li>
          <li>Rotate model-provider keys and confirm the approved route still resolves.</li>
          <li>Record the rotation date and the owner. Never write the secret into the repository.</li>
        </DocList>
      </DocSection>

      <DocSection title="Incident response">
        <DocList ordered>
          <li>Stop the exposure: disable the route, revoke the session, or remove the source.</li>
          <li>Preserve the evidence: request logs, access records, and the affected document versions.</li>
          <li>Tell the pilot owner through the agreed channel.</li>
          <li>Fix the cause and add a regression test before restoring service.</li>
          <li>Record the timeline and the residual risk.</li>
        </DocList>
      </DocSection>

      <DocSection title="Capacity">
        <p>
          Size the pilot from measured load, not from a vendor benchmark. Watch OpenSearch memory, disk growth,
          concurrent sessions, ingestion backlog, and model latency. Add capacity before the first user-visible
          timeout, not after.
        </p>
      </DocSection>

      <DocCallout>
        Logs must not contain secrets or document content. If a log line would help debug an issue but includes either,
        redact it and record only the identifier.
      </DocCallout>

      <p className="sig-fine">
        Next: <Link href="/docs/api">API and compatibility</Link>.
      </p>
    </DocsArticle>
  );
}
