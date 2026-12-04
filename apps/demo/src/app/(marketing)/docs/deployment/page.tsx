import Link from "next/link";
import { DocsArticle } from "@/components/docs/DocsArticle";
import { DocCallout, DocCode, DocList, DocSection, DocSubsection, DocTable } from "@/components/docs/DocsPrimitives";

export const metadata = {
  title: "Deployment",
  description: "Deploy Cognirva in four reviewable stages with prerequisites, verification, rollback, and troubleshooting.",
};

export default function DeploymentDocsPage() {
  return (
    <DocsArticle
      slug="/docs/deployment"
      title="Deploy Cognirva"
      description="The deployment is a sequence of reviewable stages. Do not start with a company-wide index. Start with one use case and a corpus the pilot owner can approve."
    >
      <DocCallout>
        This page is the pilot-stage overview. For the complete self-host installation, including Docker, secrets,
        TLS, identity, backups, and Kubernetes, start with <Link href="/docs/self-host">Self-host Cognirva</Link>.
      </DocCallout>

      <DocSection title="Before you start">
        <DocList>
          <li>A Linux host or Kubernetes cluster with enough memory for OpenSearch and the application services.</li>
          <li>A private ingress and a TLS certificate for the application host.</li>
          <li>PostgreSQL, OpenSearch, Redis, and an S3-compatible object store.</li>
          <li>An OIDC identity provider and an approved model provider.</li>
          <li>A backup target and a named owner for the pilot.</li>
        </DocList>
      </DocSection>

      <DocSection title="Stage 1: Scope and access map">
        <p>
          Choose one use case, approve the document set, define the roles, and write the questions the pilot must
          answer. Record the success measures before anyone sees a demo.
        </p>
        <p>
          <strong>Output:</strong> scope, corpus, roles, and success measures.
        </p>
      </DocSection>

      <DocSection title="Stage 2: Environment and identity">
        <p>
          Provision the host, private ingress, TLS, secrets, storage, and the approved model route. Configure OIDC and
          keep the origin reachable only through the ingress.
        </p>
        <p>
          <strong>Output:</strong> signed-in test users and a bounded model route.
        </p>
      </DocSection>

      <DocSection title="Stage 3: Index and evaluate">
        <p>
          Connect the approved sources. Run ACL negative tests, then measure retrieval, citation resolution,
          abstention, latency, and budget. A happy-path demo is not an evaluation.
        </p>
        <p>
          <strong>Output:</strong> an evaluation record and access test results.
        </p>
      </DocSection>

      <DocSection title="Stage 4: Pilot and handover">
        <p>
          Invite named users, drill backup and restore, hand over runbooks, and agree on the exit plan. The pilot ends
          with a decision, not an automatic production rollout.
        </p>
        <p>
          <strong>Output:</strong> runbooks, backup evidence, and a pilot decision.
        </p>
      </DocSection>

      <DocSection title="Verification">
        <DocTable
          caption="Deployment verification checks"
          columns={["Check", "Expected result", "Evidence"]}
          rows={[
            ["Health endpoint", "HTTP 200 from the API health route", "Response code and timestamp"],
            ["OIDC sign-in", "A named test user reaches the workspace", "Identity provider log and app session"],
            [
              "ACL negative test",
              "A member cannot retrieve or preview a restricted source",
              "Request result and source absent from citations",
            ],
            [
              "Citation resolution",
              "Every citation opens a page the viewer may read",
              "Source, page, and access record",
            ],
            [
              "Backup restore",
              "The database and object store restore into an isolated target",
              "Restore log and sampled document",
            ],
          ]}
        />
      </DocSection>

      <DocSection title="Health check">
        <p>Use the health route after every deployment and after every ingress change.</p>
        <DocCode>{`curl -fsS https://<your-host>/api/health`}</DocCode>
        <p>
          The health route is safe for monitoring. Do not expose the backend port directly. If the route fails, check
          the ingress, the API container, and the database connection before changing application code.
        </p>
      </DocSection>

      <DocSection title="Rollback">
        <p>
          Keep the previous image digests, the database backup, and the object-store backup until the pilot is signed
          off. Roll back the web and API images together. Do not roll back a schema without the application version
          that matches it.
        </p>
        <DocList>
          <li>If identity or ingress is broken, keep the application running and restore the previous configuration.</li>
          <li>If data integrity is in question, stop ingestion before restoring.</li>
          <li>Record the rollback reason and the evidence in the pilot log.</li>
        </DocList>
      </DocSection>

      <DocSection title="Troubleshooting">
        <DocSubsection title="The host returns 502">
          <p>Check the tunnel or ingress connector, then the nginx target and the web container. A stopped origin produces the same page as a broken tunnel.</p>
        </DocSubsection>
        <DocSubsection title="OIDC redirects fail">
          <p>Confirm the redirect URI registered with the identity provider matches the public application host exactly. Check the secure cookie settings and the callback path.</p>
        </DocSubsection>
        <DocSubsection title="Documents upload but search returns nothing">
          <p>Check the document status, the index worker, and the embedding provider. Do not assume the document is searchable until the index state is ready.</p>
        </DocSubsection>
      </DocSection>

      <p className="sig-fine">
        Next: <Link href="/docs/security">Security and access</Link>.
      </p>
    </DocsArticle>
  );
}
