import Link from "next/link";
import { DocsArticle } from "@/components/docs/DocsArticle";
import { DocCallout, DocList, DocSection, DocTable } from "@/components/docs/DocsPrimitives";

export const metadata = {
  title: "Administration",
  description: "Cognirva users, roles, invites, model routes, backup, and the first administrator checklist.",
};

export default function AdministrationDocsPage() {
  return (
    <DocsArticle
      slug="/docs/administration"
      title="Administration"
      description="The first administrator owns the corpus, the roles, and the invite list. Keep the list small until the pilot passes its access tests."
    >
      <DocSection title="Users and roles">
        <p>
          Registration is invite-only. Each pilot user gets an individual account. Do not share a single demo account.
          The exact role map is agreed in the signed pilot scope.
        </p>
        <p>
          The demo workspace shows Owner, Admin, Knowledge manager, Member, and Auditor roles to exercise different
          permissions. Production role names and capabilities follow the deployment's identity and Onyx baseline.
        </p>
        <DocTable
          caption="Demo role map used for permission testing"
          columns={["Role", "Pilot purpose"]}
          rows={[
            ["Owner", "Full workspace access and destructive settings"],
            ["Admin", "Users, connectors, models, and deployment settings"],
            ["Knowledge manager", "Documents, collections, and indexing where granted"],
            ["Member", "Chat and search over authorized sources"],
            ["Auditor", "Read-only oversight where the deployment enables it"],
          ]}
        />
      </DocSection>

      <DocSection title="Invites when SMTP is not configured">
        <p>
          If outbound email is not configured, the admin can share the invite link directly. The invite still
          authorizes the exact email address. Do not enable open registration to work around missing email.
        </p>
        <DocList>
          <li>Invite the exact work email the user will sign in with.</li>
          <li>Send the invite link through the agreed private channel.</li>
          <li>Confirm the user accepted the invite before adding them to a broader role.</li>
          <li>Remove the invite if the pilot user changes.</li>
        </DocList>
      </DocSection>

      <DocSection title="Model route and budget">
        <p>
          The model route is a deployment decision, not a user preference. Keep a bounded budget and a provider that
          matches the data classification. A restricted source must not fall back to an unapproved provider.
        </p>
        <p>
          Record the provider, model, region, and budget owner in the pilot runbook. Review usage after the first week
          and before expanding the corpus.
        </p>
      </DocSection>

      <DocSection title="Backup and restore">
        <p>
          Back up PostgreSQL, OpenSearch, and the object store on the documented schedule. A backup is not evidence
          until it restores into an isolated target and a sampled document resolves.
        </p>
        <p>
          Keep the backup target outside the application host. Test restore before the pilot starts and after any
          schema change.
        </p>
      </DocSection>

      <DocSection title="Removing a user">
        <DocList ordered>
          <li>Deactivate the account and revoke the active session.</li>
          <li>Remove group membership and document access.</li>
          <li>Check shared chats and exports for content the user could still reach.</li>
          <li>Record the removal in the pilot log.</li>
        </DocList>
      </DocSection>

      <DocSection title="First administrator checklist">
        <DocList>
          <li>Confirm the public host, TLS, and private ingress.</li>
          <li>Configure OIDC and sign in with a named admin account.</li>
          <li>Turn off open registration and keep invite-only enabled.</li>
          <li>Approve the corpus and set the exact role map.</li>
          <li>Configure the model route, budget, and provider approval.</li>
          <li>Run an ACL negative test before inviting pilot users.</li>
          <li>Complete a backup restore drill and store the evidence.</li>
        </DocList>
      </DocSection>

      <DocCallout>
        If a setting cannot be tested, it is not ready for the pilot. Record it as blocked rather than assuming it
        works.
      </DocCallout>

      <p className="sig-fine">
        Next: <Link href="/docs/operations">Operations</Link>.
      </p>
    </DocsArticle>
  );
}
