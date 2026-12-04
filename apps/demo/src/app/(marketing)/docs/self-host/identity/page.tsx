import Link from "next/link";
import { DocsArticle } from "@/components/docs/DocsArticle";
import { DocCallout, DocList, DocSection, DocSubsection, DocTable } from "@/components/docs/DocsPrimitives";

export const metadata = {
  title: "Self-host identity and access",
  description: "Invite-only registration, first admin, OIDC, SAML, SCIM boundaries, roles, and Cloudflare Access for Cognirva.",
};

export default function SelfHostIdentityPage() {
  return (
    <DocsArticle
      slug="/docs/self-host/identity"
      title="Identity and access"
      description="The identity provider proves who the user is. Cognirva still decides what the user may read and do. Keep both layers."
    >
      <DocSection title="Invite-only from day one">
        <DocList ordered>
          <li>The first signup becomes the first administrator. Complete it before the host is shared.</li>
          <li>Turn on invite-only registration immediately after the first admin exists.</li>
          <li>Invite a second administrator for recovery.</li>
          <li>Restrict allowed email domains to the company domains.</li>
          <li>If SMTP is not configured, share the invite link through an approved private channel.</li>
        </DocList>
        <p>
          Do not enable open registration to work around missing email. A leaked invite email is enough to create an
          account, so treat the invite link as a credential.
        </p>
      </DocSection>

      <DocSection title="OIDC">
        <p>
          Use OIDC for Okta, Microsoft Entra ID, Auth0, Keycloak, Google Workspace, or another OpenID Connect provider.
          The provider configuration is in the admin panel, not in a new environment variable.
        </p>
        <DocList ordered>
          <li>Create a web application in the identity provider.</li>
          <li>
            Add the redirect URI shown by Cognirva. The shape is
            <code>https://&lt;your-host&gt;/api/auth/oidc/&lt;provider-name&gt;/callback</code>.
          </li>
          <li>Copy the client ID, client secret, and the `.well-known/openid-configuration` URL.</li>
          <li>Add the provider in the admin panel, set the allowed email domains, and save.</li>
          <li>Sign in with a test user before enabling the provider for the pilot group.</li>
        </DocList>
        <p>
          Request `openid email profile` unless your provider needs another scope. If your provider does not send a
          verified email claim, do not require it blindly. Test the claim behavior first.
        </p>
      </DocSection>

      <DocSection title="SAML">
        <p>
          Use SAML 2.0 when the identity provider requires it. Configure the application with:
        </p>
        <DocTable
          caption="SAML service-provider values"
          columns={["Field", "Value"]}
          rows={[
            ["ACS or Reply URL", "https://<your-host>/auth/saml/callback"],
            ["Audience or SP Entity ID", "A stable identifier agreed with the identity provider"],
            ["Name ID format", "EmailAddress or the provider's stable user identifier"],
            ["Email attribute", "The attribute that contains the user's email"],
          ]}
        />
        <p>
          Cognirva starts sign-in from its own button. An identity-provider-initiated sign-in from the provider
          dashboard is not accepted because there is no matching Cognirva request.
        </p>
      </DocSection>

      <DocSection title="SCIM and advanced provisioning">
        <DocCallout>
          SCIM is an Enterprise-licensed upstream feature. It is not part of the FOSS tree used by this deployment.
          Do not promise automatic provisioning, deprovisioning, or group sync without a separate license and a
          validated build.
        </DocCallout>
        <p>
          For the FOSS deployment, manage users and groups in the admin panel or through the supported API. If you
          need SCIM, scope it as a separate enterprise integration with its own security review.
        </p>
      </DocSection>

      <DocSection title="Roles and least privilege">
        <DocList>
          <li>Keep the administrator group small and named.</li>
          <li>Use ordinary member accounts for daily work.</li>
          <li>Use separate accounts for administration and for reading sensitive sources where the workflow allows it.</li>
          <li>Review group membership and document access before the pilot and after any leaver event.</li>
          <li>Do not share a single admin account between people.</li>
        </DocList>
        <p>
          Advanced permission sync and some group-based access controls are Enterprise features upstream. Verify the
          exact role model of the release before writing a customer access matrix.
        </p>
      </DocSection>

      <DocSection title="Cloudflare Access as an outer gate">
        <p>
          Access can protect the public hostname before a request reaches Cognirva. It does not replace the application
          authorization check. Use it when you need a second gate for a staging or pilot host, and keep the Access
          identity aligned with the application identity provider where possible.
        </p>
        <DocList>
          <li>Protect the hostname, not only the login page.</li>
          <li>Keep a break-glass path for the named administrators.</li>
          <li>Do not use Access as the only authorization for document-level access.</li>
          <li>Test the callback path after enabling Access.</li>
        </DocList>
      </DocSection>

      <DocSection title="Email, MFA, and recovery">
        <DocList>
          <li>Enforce MFA at the identity provider, not only in Cognirva.</li>
          <li>Configure SMTP before inviting users if email invitations are required.</li>
          <li>Keep at least two recovery administrators.</li>
          <li>Document what happens when the identity provider is unavailable.</li>
          <li>Remove access on the same day a person leaves the pilot.</li>
        </DocList>
      </DocSection>

      <DocSection title="Identity verification checklist">
        <DocTable
          caption="Identity checks before the pilot"
          columns={["Check", "Expected result"]}
          rows={[
            ["First admin", "Named admin signs in and can manage users"],
            ["Second admin", "Recovery admin signs in independently"],
            ["Invite-only", "A non-invited email is rejected"],
            ["OIDC or SAML", "A test user signs in through the provider"],
            ["Wrong domain", "A user outside allowed domains is rejected"],
            ["Removed user", "The account is deactivated and the session ends"],
            ["MFA", "The identity provider enforces the policy"],
          ]}
        />
      </DocSection>

      <p className="sig-fine">
        Next: <Link href="/docs/self-host/operations">Operations and backups</Link>.
      </p>
    </DocsArticle>
  );
}
