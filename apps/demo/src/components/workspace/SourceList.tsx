"use client";

import { FileText } from "lucide-react";
import { canReadDocument } from "../../lib/permissions";
import type { SourceRef } from "../../lib/types";
import { useDocuments } from "../knowledge/DocumentsProvider";
import { useLocale } from "../i18n/LocaleProvider";
import { useRole } from "../role/RoleProvider";
import { ClassificationBadge } from "../ui/Badge";
import { useWorkspace } from "./WorkspaceProvider";

export function SourceList({ sources }: { sources: SourceRef[] }) {
  const { docs } = useDocuments();
  const { role } = useRole();
  const { openPreview } = useWorkspace();
  const { t } = useLocale();

  const unique = sources.filter(
    (source, index) => sources.findIndex((item) => item.docId === source.docId && item.page === source.page) === index,
  );

  if (unique.length === 0) {
    return <p className="px-4 py-6 text-[13px] leading-relaxed text-muted">{t("workspace.noSources")}</p>;
  }

  return (
    <div className="space-y-2 px-3 py-3">
      {unique.map((source, index) => {
        const doc = docs.find((item) => item.id === source.docId);
        const authorized = doc && canReadDocument(role, doc);
        if (!authorized) {
          return (
            <div key={`${source.docId}-${source.page}`} className="rounded-lg border border-line bg-[var(--code-bg)] p-3">
              <p className="flex items-center gap-2 text-[12px] font-medium text-muted">
                <FileText aria-hidden="true" className="size-3.5" />
                {t("workspace.sourceRemoved")}
              </p>
            </div>
          );
        }
        return (
          <button
            key={`${source.docId}-${source.page}`}
            type="button"
            onClick={() => openPreview(doc.id)}
            className="block w-full rounded-lg border border-line bg-surface p-3 text-left transition-colors hover:border-line-strong hover:bg-[var(--code-bg)]"
          >
            <span className="flex items-start justify-between gap-2">
              <span className="min-w-0 text-[12px] font-medium leading-snug">{doc.title}</span>
              <span className="shrink-0 font-mono text-[10px] text-subtle">{index + 1}</span>
            </span>
            <span className="mt-1 block text-[10px] text-muted">
              {t("common.page")} {source.page}
            </span>
            <span className="mt-1.5 line-clamp-2 block text-[11px] leading-relaxed text-muted">{source.excerpt}</span>
            <span className="mt-2 flex items-center gap-2">
              <ClassificationBadge value={doc.classification} label={t(`class.${doc.classification}`)} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
