import { describe, expect, it } from "vitest";
import { can, canReadDocument, canSeeNav, isReadOnlyRole } from "./permissions";
import type { KnowledgeDocument, Role } from "./types";

const doc = (overrides: Partial<KnowledgeDocument>): Pick<KnowledgeDocument, "visibility" | "classification" | "aclGroups"> => ({
  visibility: "organization",
  classification: "internal",
  aclGroups: [],
  ...overrides,
});

describe("role capabilities", () => {
  it("lets owners chat and manage knowledge", () => {
    expect(can("owner", "chat")).toBe(true);
    expect(can("owner", "knowledge")).toBe(true);
    expect(can("owner", "org_delete")).toBe(true);
  });

  it("keeps the auditor out of chat and document access", () => {
    expect(can("auditor", "chat")).toBe(false);
    expect(can("auditor", "audit")).toBe(true);
    expect(canReadDocument("auditor", doc({}))).toBe(false);
    expect(isReadOnlyRole("auditor")).toBe(true);
  });

  it("gives members chat but not knowledge management", () => {
    expect(can("member", "chat")).toBe(true);
    expect(can("member", "knowledge")).toBe(false);
    expect(canSeeNav("member", "knowledge")).toBe(false);
    expect(canSeeNav("member", "search")).toBe(true);
  });

  it("lets knowledge managers manage non-private documents only", () => {
    expect(canReadDocument("knowledge_manager", doc({ visibility: "organization" }))).toBe(true);
    expect(canReadDocument("knowledge_manager", doc({ visibility: "restricted" }))).toBe(true);
    expect(canReadDocument("knowledge_manager", doc({ visibility: "private" }))).toBe(false);
  });
});

describe("document visibility", () => {
  const roles: Role[] = ["owner", "admin", "knowledge_manager", "member", "auditor"];

  it("hides restricted documents from members", () => {
    expect(canReadDocument("member", doc({ visibility: "restricted" }))).toBe(false);
    expect(canReadDocument("member", doc({ classification: "restricted" }))).toBe(false);
    expect(canReadDocument("member", doc({ visibility: "organization", classification: "confidential" }))).toBe(true);
  });

  it("allows owners and admins to read every seeded document", () => {
    for (const role of ["owner", "admin"] as Role[]) {
      expect(canReadDocument(role, doc({ visibility: "private" }))).toBe(true);
      expect(canReadDocument(role, doc({ classification: "restricted" }))).toBe(true);
    }
  });

  it("never grants a document to the auditor", () => {
    for (const visibility of ["organization", "restricted", "private"] as const) {
      expect(canReadDocument("auditor", doc({ visibility }))).toBe(false);
    }
  });

  it("keeps navigation permission-aware", () => {
    expect(roles.filter((role) => canSeeNav(role, "shield"))).toEqual(["owner", "admin", "auditor"]);
    expect(roles.filter((role) => canSeeNav(role, "knowledge"))).toEqual([
      "owner",
      "admin",
      "knowledge_manager",
    ]);
  });
});
