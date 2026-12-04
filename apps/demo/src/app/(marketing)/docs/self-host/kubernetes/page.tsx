import Link from "next/link";
import { DocsArticle } from "@/components/docs/DocsArticle";
import { DocCallout, DocCode, DocList, DocSection, DocSubsection, DocTable } from "@/components/docs/DocsPrimitives";

export const metadata = {
  title: "Self-host Kubernetes and HA",
  description: "Use the upstream Helm chart, external services, replicas, probes, disruption budgets, and the current Cognirva validation boundary.",
};

export default function SelfHostKubernetesPage() {
  return (
    <DocsArticle
      slug="/docs/self-host/kubernetes"
      title="Kubernetes and HA"
      description="Kubernetes is the path for a large company that needs replicas, managed data services, and platform-standard operations. This page is a design reference, not a claim that Cognirva has completed a Kubernetes validation."
    >
      <DocCallout>
        The upstream Onyx Helm chart is present in the FOSS tree, but Cognirva has not yet published a supported chart,
        a tested values file, or a Kubernetes pilot. Do not present this as a validated deployment until that work is
        done.
      </DocCallout>

      <DocSection title="What the chart contains">
        <p>
          The upstream chart packages the API, web server, PostgreSQL, Redis, OpenSearch, object store, workers, and
          optional services. For production, disable the bundled stateful services and connect managed PostgreSQL,
          Redis, OpenSearch, and object storage.
        </p>
        <DocTable
          caption="Upstream chart toggles to review"
          columns={["Key", "Bundled default", "Production direction"]}
          rows={[
            ["postgresql.enabled", "true", "false with managed PostgreSQL"],
            ["redis.enabled", "true", "false with managed Redis"],
            ["opensearch.enabled", "true", "false with managed OpenSearch"],
            ["minio.enabled", "true upstream", "false; use SeaweedFS or external S3"],
            ["objectStore.enabled", "follows object store", "false with external S3"],
            ["nginx.enabled", "true", "use your ingress controller"],
            ["codeInterpreter.enabled", "true", "disable if the pilot does not need it"],
          ]}
        />
      </DocSection>

      <DocSection title="Preparing the values file">
        <DocList ordered>
          <li>Copy the chart's `values.yaml` and keep your overrides in a separate file.</li>
          <li>Set the image repository and digest for the Cognirva backend, web, and model server. Do not rely on the upstream Onyx image defaults.</li>
          <li>Set `WEB_DOMAIN` to the public HTTPS host.</li>
          <li>Create Kubernetes Secrets for PostgreSQL, Redis, OpenSearch, object storage, session signing, and metrics.</li>
          <li>Point the chart at the Secrets with `existingSecret` where supported.</li>
          <li>Disable each bundled data service only after the external service is reachable from the pods.</li>
        </DocList>
        <p>
          The chart values change between upstream releases. Read the chart's own `values.yaml` and README for the
          exact key names before applying a values file from a blog post or an older release.
        </p>
      </DocSection>

      <DocSection title="Install shape">
        <DocCode>{`helm repo add onyx https://onyx-dot-app.github.io/onyx/
helm repo update
kubectl create namespace cognirva
helm install cognirva onyx/onyx \\
  --namespace cognirva \\
  --values cognirva-values.yaml`}</DocCode>
        <p>
          This command installs the upstream chart. A Cognirva release must override the images, tags, and any
          deployment-specific values. Validate the rendered manifests before applying them to a production cluster.
        </p>
      </DocSection>

      <DocSection title="High availability">
        <DocList>
          <li>Run at least two replicas of the API and web server.</li>
          <li>Keep the scheduler or beat at one replica.</li>
          <li>Use managed PostgreSQL, Redis, OpenSearch, and object storage for the stateful layer.</li>
          <li>Use pod disruption budgets and topology spread constraints for the stateless services.</li>
          <li>Make startup probes longer than the longest database migration.</li>
          <li>Use readiness on `/health/ready` only with more than one API replica.</li>
          <li>Set a termination grace period longer than the longest chat stream you intend to support.</li>
        </DocList>
        <p>
          Long chat streams run on the pod that receives them. There is no durable chat-request queue. Size the API
          replicas and threadpool for the real concurrency, and test a pod restart during a stream.
        </p>
      </DocSection>

      <DocSection title="Ingress">
        <DocList>
          <li>Terminate TLS at a supported ingress controller or load balancer.</li>
          <li>Preserve the public host and the `X-Forwarded-Proto` header.</li>
          <li>Route `/api` to the API service and `/` to the web service, or keep the bundled nginx routing.</li>
          <li>Allow large uploads only up to the limit you have tested.</li>
          <li>Do not expose the data stores, model servers, or internal metrics ports.</li>
        </DocList>
      </DocSection>

      <DocSection title="Security baseline">
        <DocList>
          <li>Pin images by digest and scan them before rollout.</li>
          <li>Use Kubernetes Secrets or an external secret operator; never put secrets in a ConfigMap.</li>
          <li>Drop Linux capabilities and apply a seccomp profile.</li>
          <li>Test non-root execution before enforcing it; the upstream backend image defaults may need adjustment.</li>
          <li>Apply NetworkPolicies that deny by default and allow only the required flows.</li>
          <li>Keep the ingress controller patched and HTTP/2 disabled if your controller version requires it.</li>
        </DocList>
      </DocSection>

      <DocSection title="Operations">
        <DocTable
          caption="Kubernetes operations checklist"
          columns={["Area", "Evidence"]}
          rows={[
            ["Migrations", "API startup migration completes before readiness"],
            ["Rollout", "Old and new pods coexist without schema errors"],
            ["Rollback", "Previous ReplicaSet and database backup are available"],
            ["Backup", "Managed database, search, and object-store restore tested"],
            ["Observability", "Metrics, logs, alerts, and an incident owner"],
            ["Capacity", "OpenSearch disk and vector memory measured"],
          ]}
        />
      </DocSection>

      <DocSection title="Validation boundary">
        <p>
          Before Cognirva can call Kubernetes supported, complete a pilot that covers install, SSO, indexing, search,
          citations, ACL negative tests, upgrade, backup restore, pod disruption, and an ingress failover. Record the
          chart version, values file, image digests, and cluster version.
        </p>
        <p>
          Until then, use Kubernetes as a platform design and run a proof of concept with the customer's platform team.
          Do not claim a production SLA or a certified deployment.
        </p>
      </DocSection>

      <p className="sig-fine">
        Next: <Link href="/docs/self-host/security">Security hardening</Link>.
      </p>
    </DocsArticle>
  );
}
