export interface DocEntry {
  href: string;
  title: string;
  description: string;
  group: "Start here" | "Self-host" | "Operate" | "Reference";
}

export const docsManifest: DocEntry[] = [
  {
    href: "/docs",
    title: "Overview",
    description: "What Cognirva is, what a first deployment includes, and the limits of the pilot.",
    group: "Start here",
  },
  {
    href: "/docs/deployment",
    title: "Deployment",
    description: "Prerequisites, four stages, verification, rollback, health checks, and troubleshooting.",
    group: "Start here",
  },
  {
    href: "/docs/self-host",
    title: "Self-host overview",
    description: "Architecture, deployment modes, the FOSS boundary, and who owns each part of a self-hosted install.",
    group: "Self-host",
  },
  {
    href: "/docs/self-host/requirements",
    title: "Requirements and sizing",
    description: "Host, OS, Docker, CPU, memory, disk, network, service versions, and sizing guidance.",
    group: "Self-host",
  },
  {
    href: "/docs/self-host/docker-compose",
    title: "Docker Compose installation",
    description: "Install Docker, prepare secrets, configure TLS, start the stack, create the first admin, and verify.",
    group: "Self-host",
  },
  {
    href: "/docs/self-host/configuration",
    title: "Configuration",
    description: "Environment variables, secrets, domains, storage, model providers, email, telemetry, and air-gapped settings.",
    group: "Self-host",
  },
  {
    href: "/docs/self-host/identity",
    title: "Identity and access",
    description: "Invite-only registration, first admin, OIDC, SAML, SCIM boundaries, roles, and Cloudflare Access.",
    group: "Self-host",
  },
  {
    href: "/docs/self-host/operations",
    title: "Operations and backups",
    description: "Health, logs, metrics, PostgreSQL, OpenSearch, object-store backups, restores, upgrades, and incidents.",
    group: "Self-host",
  },
  {
    href: "/docs/self-host/kubernetes",
    title: "Kubernetes and HA",
    description: "Helm, external services, replicas, probes, disruption budgets, and the current validation boundary.",
    group: "Self-host",
  },
  {
    href: "/docs/self-host/security",
    title: "Security hardening",
    description: "Network boundaries, TLS, secrets, image pinning, authorization, telemetry, and provider review.",
    group: "Self-host",
  },
  {
    href: "/docs/self-host/troubleshooting",
    title: "Troubleshooting",
    description: "Diagnose Docker, database, OpenSearch, TLS, OIDC, indexing, model, and disk issues.",
    group: "Self-host",
  },
  {
    href: "/docs/security",
    title: "Security and access",
    description: "Authorization path, ACL behavior, SSO, untrusted content, and the pilot security limits.",
    group: "Operate",
  },
  {
    href: "/docs/administration",
    title: "Administration",
    description: "Users, roles, invites, model routes, backup, and the first administrator checklist.",
    group: "Operate",
  },
  {
    href: "/docs/operations",
    title: "Operations",
    description: "Health, monitoring, backups, upgrades, key rotation, incident response, and capacity.",
    group: "Operate",
  },
  {
    href: "/docs/api",
    title: "API and compatibility",
    description: "Routes, errors, rate limits, and the upstream identifiers that remain.",
    group: "Reference",
  },
  {
    href: "/docs/migration",
    title: "Documentation migration",
    description: "Redirects, docs base URL changes, link checks, brand checks, and rollback.",
    group: "Reference",
  },
];

export function getDocNeighbors(href: string) {
  const index = docsManifest.findIndex((entry) => entry.href === href);
  return {
    previous: index > 0 ? docsManifest[index - 1] : null,
    next: index >= 0 && index < docsManifest.length - 1 ? docsManifest[index + 1] : null,
  };
}
