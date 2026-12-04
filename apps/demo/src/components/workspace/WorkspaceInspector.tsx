"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { canReadDocument } from "../../lib/permissions";
import { formatDate } from "../../lib/utils";
import { useDocuments } from "../knowledge/DocumentsProvider";
import { useLocale } from "../i18n/LocaleProvider";
import { useRole } from "../role/RoleProvider";
import { ClassificationBadge, StatusBadge } from "../ui/Badge";
import { IconButton } from "../ui/Button";
import { CopyButton, DemoBadge } from "../ui/Misc";
import { ResizeHandle } from "../ui/ResizeHandle";
import { Tabs } from "../ui/Tabs";
import { ActivityTimeline } from "./ActivityTimeline";
import { SourceList } from "./SourceList";
import { useWorkspace, type InspectorTab } from "./WorkspaceProvider";

function PreviewPane() {
  const { previewDocId, setInspectorTab, closePreview } = useWorkspace();
  const { docs } = useDocuments();
  const { role } = useRole();
  const { t, locale } = useLocale();

  if (!previewDocId) {
    return <p className="px-4 py-6 text-[13px] leading-relaxed text-muted">{t("workspace.previewEmpty")}</p>;
  }

  const doc = docs.find((item) => item.id === previewDocId);
  if (!doc || !canReadDocument(role, doc)) {
    return (
      <div className="px-4 py-6">
        <p className="text-[13px] font-medium">{t("knowledge.accessDeniedTitle")}</p>
        <p className="mt-1 text-[12px] leading-relaxed text-muted">{t("knowledge.accessDeniedBody")}</p>
        <button
          type="button"
          onClick={() => setInspectorTab("sources")}
          className="mt-3 inline-flex min-h-9 items-center rounded-md border border-line px-2.5 text-[12px] font-medium hover:bg-raised"
        >
          {t("common.back")}
        </button>
      </div>
    );
  }

  return (
    <div className="px-4 py-4">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-[14px] font-semibold leading-snug">{doc.title}</h3>
        <CopyButton text={`${doc.title}, ${t("common.page")} 1`} label={t("common.copy")} />
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <ClassificationBadge value={doc.classification} label={t(`class.${doc.classification}`)} />
        <StatusBadge status={doc.status} label={t(`status.${doc.status}`)} />
        <DemoBadge label={t("common.simulated")} />
      </div>
      <dl className="mt-4 space-y-2 border-y border-line py-3 text-[11px]">
        <div className="flex justify-between gap-3">
          <dt className="text-muted">{t("knowledge.source")}</dt>
          <dd className="text-right">{doc.sourceType}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted">{t("search.updated")}</dt>
          <dd className="text-right">{formatDate(doc.updatedAt, locale)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted">{t("knowledge.versions")}</dt>
          <dd className="text-right font-mono">v{doc.version}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted">{t("knowledge.language")}</dt>
          <dd className="text-right font-mono">{doc.language}</dd>
        </div>
      </dl>
      <blockquote className="mt-4 border-l-2 border-line-strong pl-3 text-[12px] leading-relaxed text-muted">
        {doc.excerpt}
      </blockquote>
      <div className="mt-4 space-y-4">
        {doc.sections.slice(0, 2).map((section) => (
          <section key={section.heading}>
            <h4 className="text-[12px] font-semibold">{section.heading}</h4>
            {section.paragraphs.map((paragraph, index) => (
              <p key={index} className="mt-1.5 text-[12px] leading-relaxed text-muted">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Link
          href={`/knowledge/${doc.id}`}
          className="inline-flex min-h-9 items-center rounded-md bg-primary px-3 text-[12px] font-medium text-primary-fg hover:brightness-110"
        >
          {t("common.open")} {t("knowledge.document")}
        </Link>
        <button
          type="button"
          onClick={closePreview}
          className="inline-flex min-h-9 items-center rounded-md border border-line px-3 text-[12px] font-medium hover:bg-raised"
        >
          {t("common.back")}
        </button>
      </div>
    </div>
  );
}

export function InspectorContent({ onClose }: { onClose: () => void }) {
  const { inspectorTab, setInspectorTab, activities, activeSession } = useWorkspace();
  const { t } = useLocale();

  const sources = (activeSession?.messages ?? []).flatMap((message) => message.sources);
  const uniqueSources = sources.filter(
    (source, index) => sources.findIndex((item) => item.docId === source.docId && item.page === source.page) === index,
  );

  const tabs: Array<{ value: InspectorTab; label: string; count?: number }> = [
    { value: "activity", label: t("workspace.activityTab"), count: activities.length },
    { value: "sources", label: t("workspace.sourcesTab"), count: uniqueSources.length },
    { value: "preview", label: t("workspace.previewTab") },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface">
      <div className="flex h-[52px] shrink-0 items-center justify-between border-b border-line px-3">
        <h2 className="text-[13px] font-semibold">{t("workspace.inspectorTitle")}</h2>
        <IconButton label={t("common.close")} onClick={onClose}>
          <X aria-hidden="true" className="size-4" />
        </IconButton>
      </div>
      <div className="shrink-0 px-2 pt-1">
        <Tabs
          items={tabs}
          value={inspectorTab}
          onChange={(value) => setInspectorTab(value as InspectorTab)}
          label={t("workspace.inspectorTitle")}
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {inspectorTab === "activity" ? (
          <ActivityTimeline events={activities} hasMessages={Boolean(activeSession?.messages.length)} />
        ) : null}
        {inspectorTab === "sources" ? <SourceList sources={uniqueSources} /> : null}
        {inspectorTab === "preview" ? <PreviewPane /> : null}
      </div>
    </div>
  );
}

export function WorkspaceAside({
  open,
  width,
  onWidth,
  onClose,
}: {
  open: boolean;
  width: number;
  onWidth: (value: number) => void;
  onClose: () => void;
}) {
  const { t } = useLocale();
  if (!open) return null;
  return (
    <>
      <ResizeHandle
        value={width}
        min={300}
        max={420}
        onChange={onWidth}
        label={t("a11y.resizeInspector")}
        side="left"
        className="lg:hidden xl:block"
      />
      <aside className="hidden h-full shrink-0 border-l border-line xl:flex" style={{ width }}>
        <InspectorContent onClose={onClose} />
      </aside>
    </>
  );
}

export function InspectorSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useLocale();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={t("workspace.inspectorTitle")}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className="m-0 ml-auto h-dvh max-h-dvh w-[min(92vw,380px)] rounded-none border-0 border-l border-line p-0 text-foreground shadow-[-24px_0_80px_-40px_var(--shadow-color)] xl:hidden"
    >
      <InspectorContent onClose={onClose} />
    </dialog>
  );
}
