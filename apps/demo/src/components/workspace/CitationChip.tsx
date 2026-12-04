"use client";

import { canReadDocument } from "../../lib/permissions";
import type { SourceRef } from "../../lib/types";
import { useDocuments } from "../knowledge/DocumentsProvider";
import { useLocale } from "../i18n/LocaleProvider";
import { useRole } from "../role/RoleProvider";
import { useWorkspace } from "./WorkspaceProvider";

export function CitationChip({ index, source }: { index: number; source: SourceRef }) {
  const { docs } = useDocuments();
  const { role } = useRole();
  const { openPreview } = useWorkspace();
  const { t } = useLocale();
  const doc = docs.find((item) => item.id === source.docId);

  if (!doc || !canReadDocument(role, doc)) {
    return (
      <span
        title={t("workspace.sourceRemoved")}
        className="mx-0.5 inline-flex items-baseline rounded bg-raised px-1 font-mono text-[11px] text-muted"
      >
        [{index}]
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => openPreview(doc.id)}
      aria-label={`${t("workspace.citation")}: ${doc.title}, ${t("common.page")} ${source.page}`}
      title={`${doc.title}, ${t("common.page")} ${source.page}`}
      className="mx-0.5 inline-flex items-baseline rounded bg-accent-soft px-1 font-mono text-[11px] font-medium text-accent transition-colors hover:bg-accent/20"
    >
      [{index}]
    </button>
  );
}
