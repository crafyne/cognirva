import type { ConnectorJob } from "../types";

export const connectors: ConnectorJob[] = [
  {
    id: "con-upload",
    name: "File upload",
    type: "Upload",
    status: "healthy",
    lastSuccess: "2026-11-26T09:10:00Z",
    lag: "2 minutes",
    detail: "Manual uploads, validated by MIME and size before indexing.",
  },
  {
    id: "con-drive",
    name: "Google Drive / Company docs",
    type: "Google Drive",
    status: "healthy",
    lastSuccess: "2026-11-26T08:45:00Z",
    lag: "28 minutes",
    detail: "Incremental sync with a checkpoint. OAuth token stored as a secret reference.",
  },
  {
    id: "con-sharepoint",
    name: "SharePoint / Quality",
    type: "SharePoint",
    status: "degraded",
    lastSuccess: "2026-11-25T15:30:00Z",
    lag: "18 hours",
    detail: "Permission mapping failed for one library. Content is quarantined until access is resolved.",
  },
  {
    id: "con-postgres",
    name: "PostgreSQL / ERP read replica",
    type: "PostgreSQL",
    status: "healthy",
    lastSuccess: "2026-11-26T09:00:00Z",
    lag: "12 minutes",
    detail: "Read-only views and parameterized queries. No table access for the model.",
  },
];
