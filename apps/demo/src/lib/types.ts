export type Locale = "id" | "en" | "zh-TW";

export type Role = "owner" | "admin" | "knowledge_manager" | "member" | "auditor";

export type Capability =
  | "settings"
  | "users"
  | "models"
  | "connectors"
  | "knowledge"
  | "acl"
  | "agents"
  | "chat"
  | "usage"
  | "audit"
  | "org_delete";

export type Classification = "public" | "internal" | "confidential" | "restricted";

export type DocumentVisibility = "organization" | "restricted" | "private";

export type DocumentStatus = "ready" | "indexing" | "failed" | "quarantined";

export type ActivityKind =
  | "request.accepted"
  | "authorization.checked"
  | "retrieval.started"
  | "retrieval.completed"
  | "rerank.completed"
  | "tool.approval"
  | "response.streaming"
  | "response.completed"
  | "response.cancelled"
  | "response.error"
  | "job.started"
  | "job.completed";

export type ActivityState = "running" | "done" | "error" | "cancelled";

export interface ActivityEvent {
  id: string;
  sessionId: string;
  at: number;
  kind: ActivityKind;
  state: ActivityState;
  detail?: string;
}

export interface DocumentSection {
  heading: string;
  paragraphs: string[];
}

export interface KnowledgeDocument {
  id: string;
  title: string;
  collection: string;
  sourceType: "Upload" | "Google Drive" | "SharePoint" | "Confluence" | "PostgreSQL" | "Web";
  owner: string;
  classification: Classification;
  visibility: DocumentVisibility;
  status: DocumentStatus;
  updatedAt: string;
  pages: number;
  version: number;
  sizeLabel: string;
  mime: string;
  excerpt: string;
  sections: DocumentSection[];
  aclGroups: string[];
  language: Locale;
  demo: true;
}

export interface SourceRef {
  docId: string;
  page: number;
  excerpt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  status: "complete" | "streaming" | "cancelled" | "error";
  createdAt: number;
  sources: SourceRef[];
}

export interface Session {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

export interface Member {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: "active" | "invited" | "suspended";
  groups: string[];
  lastActive: string;
}

export interface Agent {
  id: string;
  name: string;
  purpose: string;
  instructions: string;
  sourceIds: string[];
  tools: string[];
  approvalForWrite: boolean;
  citationsRequired: boolean;
  abstainWhenUnsupported: boolean;
  status: "draft" | "published";
  version: number;
  owner: string;
  updatedAt: string;
}

export interface AuditEvent {
  id: string;
  at: string;
  actor: string;
  action: string;
  target: string;
  result: "allowed" | "denied" | "changed";
}

export interface UsageRecord {
  date: string;
  sessions: number;
  messages: number;
  citations: number;
  tokens: number;
  costMinor: number;
}

export interface EvaluationRun {
  id: string;
  label: string;
  citationAccuracy: number;
  groundedness: number;
  recallAt10: number;
  noAnswerAccuracy: number;
  role: "authorized" | "unauthorized";
  at: string;
}

export interface ConnectorJob {
  id: string;
  name: string;
  type: "Upload" | "Google Drive" | "SharePoint" | "PostgreSQL";
  status: "healthy" | "syncing" | "degraded" | "auth expired" | "paused" | "failed";
  lastSuccess: string;
  lag: string;
  detail: string;
}

export interface DemoState {
  state: "ready" | "loading" | "empty" | "error";
}
