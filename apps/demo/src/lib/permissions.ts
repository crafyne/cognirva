import type { Capability, KnowledgeDocument, Role } from "./types";

export const ROLES: Role[] = ["owner", "admin", "knowledge_manager", "member", "auditor"];

const capabilities: Record<Role, Capability[]> = {
  owner: [
    "settings",
    "users",
    "models",
    "connectors",
    "knowledge",
    "acl",
    "agents",
    "chat",
    "usage",
    "audit",
    "org_delete",
  ],
  admin: [
    "settings",
    "users",
    "models",
    "connectors",
    "knowledge",
    "acl",
    "agents",
    "chat",
    "usage",
    "audit",
  ],
  knowledge_manager: ["connectors", "knowledge", "acl", "agents", "chat", "usage"],
  member: ["chat", "usage"],
  auditor: ["usage", "audit"],
};

export function can(role: Role, capability: Capability) {
  return capabilities[role].includes(capability);
}

export function canReadDocument(role: Role, doc: Pick<KnowledgeDocument, "visibility" | "classification" | "aclGroups">) {
  if (role === "auditor") return false;
  if (role === "member") {
    return doc.visibility === "organization" && doc.classification !== "restricted";
  }
  if (role === "knowledge_manager") {
    return doc.visibility !== "private";
  }
  return true;
}

export function canManageDocument(role: Role) {
  return can(role, "knowledge") && can(role, "acl");
}

export type NavKey = "workspace" | "search" | "knowledge" | "studio" | "shield" | "insights" | "activity" | "settings";

export function canSeeNav(role: Role, key: NavKey) {
  switch (key) {
    case "workspace":
    case "search":
    case "activity":
      return can(role, "chat");
    case "knowledge":
      return can(role, "knowledge");
    case "studio":
      return can(role, "agents");
    case "shield":
      return can(role, "users") || can(role, "audit");
    case "insights":
      return can(role, "usage");
    case "settings":
      return true;
  }
}

export function isReadOnlyRole(role: Role) {
  return role === "auditor" || role === "member";
}
