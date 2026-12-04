import type { Agent } from "../types";

export const agents: Agent[] = [
  {
    id: "agent-factory",
    name: "Factory assistant",
    purpose: "Answer maintenance and safety questions from approved manufacturing sources.",
    instructions:
      "Use only the allowed manufacturing sources. Always cite the document and page. Refuse to give a safety instruction without naming the source. Abstain when the source does not cover the question. A write action needs human approval.",
    sourceIds: ["doc-sop-line2", "doc-safety", "doc-supplier"],
    tools: ["knowledge_search", "read_only_erp"],
    approvalForWrite: true,
    citationsRequired: true,
    abstainWhenUnsupported: true,
    status: "published",
    version: 3,
    owner: "Demo Knowledge Manager",
    updatedAt: "2026-11-24T09:10:00Z",
  },
  {
    id: "agent-hr",
    name: "HR policy assistant",
    purpose: "Explain approved HR policies and onboarding steps without exposing payroll data.",
    instructions:
      "Use the handbook, leave policy, and onboarding guide. Do not retrieve payroll, medical, or individual employee records. Cite the policy and page. Tell the user to contact the people team for case-specific decisions.",
    sourceIds: ["doc-handbook", "doc-leave", "doc-onboarding"],
    tools: ["knowledge_search"],
    approvalForWrite: true,
    citationsRequired: true,
    abstainWhenUnsupported: true,
    status: "published",
    version: 2,
    owner: "Demo People team",
    updatedAt: "2026-11-20T15:00:00Z",
  },
  {
    id: "agent-it",
    name: "IT support assistant",
    purpose: "Guide common IT issues and route unresolved cases to the service desk.",
    instructions:
      "Use the troubleshooting guide and the security policy. Never ask for a password or a one-time code. If the issue is not covered, create a ticket summary and stop.",
    sourceIds: ["doc-it", "doc-security"],
    tools: ["knowledge_search"],
    approvalForWrite: false,
    citationsRequired: true,
    abstainWhenUnsupported: true,
    status: "draft",
    version: 1,
    owner: "Demo IT team",
    updatedAt: "2026-11-22T12:20:00Z",
  },
];

export const toolCatalog = [
  { id: "knowledge_search", labelKey: "studio.toolKnowledge" },
  { id: "read_only_erp", labelKey: "studio.toolErp" },
  { id: "external_web", labelKey: "studio.toolWeb" },
  { id: "send_email", labelKey: "studio.toolEmail" },
] as const;
