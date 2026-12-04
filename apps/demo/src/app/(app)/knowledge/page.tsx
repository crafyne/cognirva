"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronRight, RefreshCw, Search, Upload } from "lucide-react";
import { can } from "@/lib/permissions";
import { attachmentError, formatBytes } from "@/lib/composer";
import { visibleDocuments } from "@/lib/search";
import type { DemoState, KnowledgeDocument } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { connectors as seedConnectors } from "@/lib/data/connectors";
import { statusKey } from "@/lib/status";
import { useDocuments } from "@/components/knowledge/DocumentsProvider";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { useRole } from "@/components/role/RoleProvider";
import { ClassificationBadge, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { DemoStateSelect, PageHeader } from "@/components/ui/Misc";
import { PageContainer } from "@/components/ui/PageContainer";
import { AccessDenied, EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { Table, TBody, TD, TH, THead, TR, TableRegion } from "@/components/ui/Table";
import { Tabs, type TabItem } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";

function UploadDialog({
  open,
  onClose,
  onUploaded,
}: {
  open: boolean;
  onClose: () => void;
  onUploaded: (file: File) => void;
}) {
  const { t } = useLocale();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const timer = useRef<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, []);

  function reset() {
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
    setFile(null);
    setError("");
    setProgress(0);
    setBusy(false);
  }

  function choose(files: FileList | null) {
    const selected = files?.[0];
    if (!selected) return;
    const problem = attachmentError(selected.name, selected.size);
    if (problem === "unsupported") {
      setError(t("workspace.unsupportedFile"));
      return;
    }
    if (problem === "too_large") {
      setError(t("workspace.fileTooLarge"));
      return;
    }
    setError("");
    setFile(selected);
  }

  function start() {
    if (!file || busy) return;
    setBusy(true);
    setProgress(6);
    let value = 6;
    timer.current = window.setInterval(() => {
      value = Math.min(100, value + 8);
      setProgress(value);
      if (value >= 100) {
        if (timer.current) window.clearInterval(timer.current);
        timer.current = null;
        onUploaded(file);
        window.setTimeout(() => {
          reset();
          onClose();
        }, 250);
      }
    }, 90);
  }

  return (
    <Dialog
      open={open}
      onClose={() => {
        if (!busy) {
          reset();
          onClose();
        }
      }}
      title={t("knowledge.uploadTitle")}
      description={t("knowledge.uploadHint")}
      footer={
        <>
          <Button
            variant="ghost"
            onClick={() => {
              reset();
              onClose();
            }}
            disabled={busy}
          >
            {t("common.cancel")}
          </Button>
          <Button variant="primary" onClick={start} disabled={!file || busy}>
            {busy ? t("knowledge.uploading") : t("knowledge.startUpload")}
          </Button>
        </>
      }
    >
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.docx,.txt,.md,.html,.csv"
        className="sr-only"
        aria-label={t("a11y.fileInput")}
        onChange={(event) => choose(event.target.files)}
      />
      {file ? (
        <div className="rounded-lg border border-line bg-[var(--code-bg)] p-3">
          <p className="text-[13px] font-medium">{file.name}</p>
          <p className="mt-1 font-mono text-[11px] text-muted">
            {formatBytes(file.size)} · {file.type || "unknown type"}
          </p>
          {busy ? (
            <div className="mt-3">
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                aria-label={t("knowledge.uploading")}
                className="h-1.5 overflow-hidden rounded-full bg-raised"
              >
                <div className="h-full bg-accent transition-[width] duration-150" style={{ width: `${progress}%` }} />
              </div>
              <p className="mt-1.5 text-[11px] text-muted">
                {progress < 70 ? t("knowledge.uploading") : t("knowledge.indexing")}
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setFile(null)}
              className="mt-3 text-[11px] font-medium text-danger hover:underline"
            >
              {t("a11y.removeFile")}
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex w-full flex-col items-center justify-center rounded-lg border border-dashed border-[var(--control-border)] bg-[var(--code-bg)] px-4 py-8 text-center hover:border-accent"
        >
          <Upload aria-hidden="true" className="size-5 text-muted" />
          <span className="mt-2 text-[13px] font-medium">{t("knowledge.chooseFile")}</span>
          <span className="mt-1 text-[11px] text-muted">{t("knowledge.selectedFile")}</span>
        </button>
      )}
      {error ? (
        <p role="alert" className="mt-3 text-[12px] font-medium text-danger">
          {error}
        </p>
      ) : null}
      {file ? (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="mt-3 text-[11px] font-medium text-accent hover:underline"
        >
          {t("knowledge.chooseFile")}
        </button>
      ) : null}
    </Dialog>
  );
}

function KnowledgeView() {
  const params = useSearchParams();
  const { role } = useRole();
  const { docs, addDocument } = useDocuments();
  const { t, locale } = useLocale();
  const { toast } = useToast();
  const [tab, setTab] = useState("documents");
  const [query, setQuery] = useState("");
  const [collection, setCollection] = useState(params.get("collection") ?? "");
  const [preview, setPreview] = useState<DemoState["state"]>("ready");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [jobs, setJobs] = useState(seedConnectors);
  const initialCollection = params.get("collection") ?? "";

  useEffect(() => {
    if (initialCollection) setCollection(initialCollection);
  }, [initialCollection]);

  const allowed = can(role, "knowledge");
  const visible = useMemo(() => visibleDocuments(role, docs), [docs, role]);
  const collections = useMemo(() => Array.from(new Set(visible.map((doc) => doc.collection))), [visible]);
  const safeCollection = collections.includes(collection) ? collection : "";

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return visible.filter((doc) => {
      if (safeCollection && doc.collection !== safeCollection) return false;
      if (!term) return true;
      return `${doc.title} ${doc.owner} ${doc.collection} ${doc.sourceType}`.toLowerCase().includes(term);
    });
  }, [visible, safeCollection, query]);

  if (!allowed) {
    return (
      <PageContainer>
        <AccessDenied
          title={t("errors.accessTitle")}
          body={t("errors.accessBody")}
          action={{ href: "/insights", label: t("nav.insights") }}
        />
      </PageContainer>
    );
  }

  const tabs: TabItem[] = [
    { value: "documents", label: t("knowledge.documents"), count: visible.length },
    { value: "collections", label: t("knowledge.collections"), count: collections.length },
    { value: "connectors", label: t("knowledge.connectors"), count: jobs.length },
  ];

  const state: DemoState["state"] = preview !== "ready" ? preview : filtered.length ? "ready" : "empty";

  function runSync(id: string) {
    setJobs((current) => current.map((job) => (job.id === id ? { ...job, status: "syncing" } : job)));
    window.setTimeout(() => {
      setJobs((current) =>
        current.map((job) =>
          job.id === id
            ? { ...job, status: "healthy", lastSuccess: new Date().toISOString(), lag: "moments ago" }
            : job,
        ),
      );
      toast({ title: t("status.done"), description: t("activity.jobSync"), tone: "success" });
    }, 1800);
  }

  return (
    <PageContainer>
      <PageHeader
        title={t("knowledge.title")}
        subtitle={t("knowledge.subtitle")}
        actions={
          <>
            {tab === "documents" ? <DemoStateSelect value={preview} onChange={setPreview} /> : null}
            <Button variant="primary" onClick={() => setUploadOpen(true)}>
              <Upload aria-hidden="true" className="size-4" />
              {t("knowledge.upload")}
            </Button>
          </>
        }
      />

      <div className="mt-4">
        <Tabs items={tabs} value={tab} onChange={setTab} label={t("knowledge.title")} />
      </div>

      {tab === "documents" ? (
        <div className="mt-4">
          <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-2 rounded-lg border border-[var(--control-border)] bg-surface px-3 focus-within:border-[var(--focus-ring)]">
              <Search aria-hidden="true" className="size-4 text-muted" />
              <label htmlFor="document-filter" className="sr-only">
                {t("knowledge.filterPlaceholder")}
              </label>
              <input
                id="document-filter"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("knowledge.filterPlaceholder")}
                className="min-h-10 w-full bg-transparent text-[16px] outline-none placeholder:text-muted sm:text-sm"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-[11px] text-muted">
              <span className="sr-only">{t("knowledge.collections")}</span>
              <select
                value={safeCollection}
                onChange={(event) => setCollection(event.target.value)}
                className="control min-h-10 text-[13px]"
                aria-label={t("knowledge.collections")}
              >
                <option value="">{t("common.all")}</option>
                {collections.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {state === "loading" ? <LoadingState label={t("common.loading")} /> : null}
          {state === "error" ? (
            <ErrorState
              title={t("knowledge.errorTitle")}
              body={t("knowledge.errorBody")}
              retryLabel={t("common.retry")}
              onRetry={() => setPreview("ready")}
            />
          ) : null}
          {state === "empty" ? (
            <EmptyState
              title={t("knowledge.emptyTitle")}
              body={t("knowledge.emptyBody")}
              action={
                <Button variant="secondary" onClick={() => { setQuery(""); setCollection(""); setPreview("ready"); }}>
                  {t("common.clear")}
                </Button>
              }
            />
          ) : null}

          {state === "ready" ? (
            <TableRegion label={t("a11y.tableCaption")}>
              <Table>
                <THead>
                  <TR>
                    <TH>{t("knowledge.document")}</TH>
                    <TH>{t("knowledge.collections")}</TH>
                    <TH>{t("common.status")}</TH>
                    <TH>{t("search.classification")}</TH>
                    <TH>{t("knowledge.owner")}</TH>
                    <TH>{t("search.updated")}</TH>
                    <TH>
                      <span className="sr-only">{t("common.actions")}</span>
                    </TH>
                  </TR>
                </THead>
                <TBody>
                  {filtered.map((doc: KnowledgeDocument) => (
                    <TR key={doc.id}>
                      <TD>
                        <Link href={`/knowledge/${doc.id}`} className="font-medium hover:underline">
                          {doc.title}
                        </Link>
                        <p className="mt-0.5 font-mono text-[10px] text-subtle">{doc.sizeLabel}</p>
                      </TD>
                      <TD className="text-muted">{doc.collection}</TD>
                      <TD>
                        <StatusBadge status={doc.status} label={t(`status.${doc.status}`)} />
                      </TD>
                      <TD>
                        <ClassificationBadge value={doc.classification} label={t(`class.${doc.classification}`)} />
                      </TD>
                      <TD className="text-[12px] text-muted">{doc.owner}</TD>
                      <TD className="whitespace-nowrap text-[12px] text-muted">{formatDate(doc.updatedAt, locale)}</TD>
                      <TD>
                        <Link
                          href={`/knowledge/${doc.id}`}
                          aria-label={`${t("common.open")}: ${doc.title}`}
                          className="inline-flex size-8 items-center justify-center rounded-md text-muted hover:bg-raised hover:text-foreground"
                        >
                          <ChevronRight aria-hidden="true" className="size-4" />
                        </Link>
                      </TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </TableRegion>
          ) : null}
        </div>
      ) : null}

      {tab === "collections" ? (
        <div className="mt-4 divide-y divide-[var(--line)] rounded-panel border border-line bg-surface">
          {collections.map((name) => {
            const items = visible.filter((doc) => doc.collection === name);
            const latest = items.reduce((current, doc) => (doc.updatedAt > current ? doc.updatedAt : current), "");
            return (
              <button
                key={name}
                type="button"
                onClick={() => {
                  setCollection(name);
                  setTab("documents");
                }}
                className="flex w-full flex-wrap items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--code-bg)]"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-medium">{name}</span>
                  <span className="mt-0.5 block text-[11px] text-muted">
                    {items.length} {t("knowledge.documents").toLowerCase()}
                  </span>
                </span>
                <span className="text-[11px] text-subtle">{latest ? formatDate(latest, locale) : ""}</span>
                <ChevronRight aria-hidden="true" className="size-4 text-subtle" />
              </button>
            );
          })}
        </div>
      ) : null}

      {tab === "connectors" ? (
        <div className="mt-4">
          <TableRegion label={t("knowledge.connectors")}>
            <Table>
              <THead>
                <TR>
                  <TH>{t("knowledge.source")}</TH>
                  <TH>{t("common.status")}</TH>
                  <TH>{t("search.updated")}</TH>
                  <TH>{t("common.actions")}</TH>
                </TR>
              </THead>
              <TBody>
                {jobs.map((job) => (
                  <TR key={job.id}>
                    <TD>
                      <p className="font-medium">{job.name}</p>
                      <p className="mt-0.5 max-w-[52ch] text-[11px] leading-relaxed text-muted">{job.detail}</p>
                    </TD>
                    <TD>
                      <StatusBadge status={job.status} label={t(statusKey(job.status))} />
                    </TD>
                    <TD className="whitespace-nowrap text-[12px] text-muted">
                      {formatDate(job.lastSuccess, locale)}
                      <span className="block font-mono text-[10px] text-subtle">{job.lag}</span>
                    </TD>
                    <TD>
                      <Button variant="secondary" size="sm" onClick={() => runSync(job.id)} disabled={job.status === "syncing"}>
                        <RefreshCw aria-hidden="true" className={job.status === "syncing" ? "size-3.5 animate-spin" : "size-3.5"} />
                        {t("activity.jobSync")}
                      </Button>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </TableRegion>
          <p className="mt-2 text-[11px] text-subtle">
            {t("marketing.securityPoint1")}
          </p>
        </div>
      ) : null}

      <UploadDialog
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={(file) => {
          addDocument(file);
          toast({ title: t("knowledge.uploadDone"), tone: "success" });
        }}
      />
    </PageContainer>
  );
}

export default function KnowledgePage() {
  return (
    <Suspense fallback={<PageContainer><LoadingState label="Loading knowledge" /></PageContainer>}>
      <KnowledgeView />
    </Suspense>
  );
}
