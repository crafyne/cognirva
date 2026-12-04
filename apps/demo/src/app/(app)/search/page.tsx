"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronRight, Search, X } from "lucide-react";
import { can } from "@/lib/permissions";
import { filterOptions, searchDocuments, visibleDocuments } from "@/lib/search";
import { statusKey } from "@/lib/status";
import type { DemoState } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { useDocuments } from "@/components/knowledge/DocumentsProvider";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { useRole } from "@/components/role/RoleProvider";
import { ClassificationBadge, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DemoStateSelect, PageHeader } from "@/components/ui/Misc";
import { PageContainer } from "@/components/ui/PageContainer";
import { AccessDenied, EmptyState, ErrorState, LoadingState } from "@/components/ui/States";

function SearchView() {
  const params = useSearchParams();
  const { role } = useRole();
  const { docs } = useDocuments();
  const { t, locale } = useLocale();

  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({
    sourceType: "",
    collection: params.get("collection") ?? "",
    classification: "",
  });
  const [preview, setPreview] = useState<DemoState["state"]>("ready");
  const [pending, setPending] = useState(false);

  const allowed = can(role, "chat");
  const visible = useMemo(() => visibleDocuments(role, docs), [docs, role]);
  const options = useMemo(() => filterOptions(visible), [visible]);

  const safeFilters = useMemo(
    () => ({
      sourceType: new Set<string>(options.sources).has(filters.sourceType) ? filters.sourceType : "",
      collection: options.collections.includes(filters.collection) ? filters.collection : "",
      classification: new Set<string>(options.classifications).has(filters.classification) ? filters.classification : "",
    }),
    [filters, options],
  );

  const results = useMemo(() => searchDocuments(query, docs, role, safeFilters), [query, docs, role, safeFilters]);

  useEffect(() => {
    setPending(true);
    const timer = window.setTimeout(() => setPending(false), 260);
    return () => window.clearTimeout(timer);
  }, [query, filters.sourceType, filters.collection, filters.classification]);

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

  const effectiveState: DemoState["state"] =
    preview !== "ready" ? preview : pending ? "loading" : results.length > 0 ? "ready" : "empty";

  const hasFilters = Boolean(query.trim() || safeFilters.sourceType || safeFilters.collection || safeFilters.classification);

  function clearAll() {
    setQuery("");
    setFilters({ sourceType: "", collection: "", classification: "" });
    setPreview("ready");
  }

  return (
    <PageContainer>
      <PageHeader
        title={t("search.title")}
        subtitle={t("search.subtitle")}
        actions={<DemoStateSelect value={preview} onChange={setPreview} />}
      />

      <form role="search" onSubmit={(event) => event.preventDefault()} className="mt-6">
        <div className="flex items-center gap-2 rounded-lg border border-[var(--control-border)] bg-surface px-3 focus-within:border-[var(--focus-ring)]">
          <Search aria-hidden="true" className="size-4 shrink-0 text-muted" />
          <label htmlFor="knowledge-search" className="sr-only">
            {t("search.placeholder")}
          </label>
          <input
            id="knowledge-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("search.placeholder")}
            className="min-h-11 w-full bg-transparent text-[16px] outline-none placeholder:text-muted sm:text-sm"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={t("common.clear")}
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted hover:bg-raised hover:text-foreground"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          ) : null}
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <label className="space-y-1">
            <span className="block text-[11px] font-medium text-muted">{t("search.source")}</span>
            <select
              value={safeFilters.sourceType}
              onChange={(event) => setFilters((current) => ({ ...current, sourceType: event.target.value }))}
              className="control w-full text-[13px]"
            >
              <option value="">{t("common.all")}</option>
              {options.sources.map((source) => (
                <option key={source} value={source}>
                  {source}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-[11px] font-medium text-muted">{t("search.collection")}</span>
            <select
              value={safeFilters.collection}
              onChange={(event) => setFilters((current) => ({ ...current, collection: event.target.value }))}
              className="control w-full text-[13px]"
            >
              <option value="">{t("common.all")}</option>
              {options.collections.map((collection) => (
                <option key={collection} value={collection}>
                  {collection}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-[11px] font-medium text-muted">{t("search.classification")}</span>
            <select
              value={safeFilters.classification}
              onChange={(event) => setFilters((current) => ({ ...current, classification: event.target.value }))}
              className="control w-full text-[13px]"
            >
              <option value="">{t("common.all")}</option>
              {options.classifications.map((classification) => (
                <option key={classification} value={classification}>
                  {t(`class.${classification}`)}
                </option>
              ))}
            </select>
          </label>
        </div>

        {hasFilters ? (
          <div className="mt-2 flex justify-end">
            <Button variant="ghost" size="sm" onClick={clearAll}>
              <X aria-hidden="true" className="size-3.5" />
              {t("common.clear")}
            </Button>
          </div>
        ) : null}
      </form>

      <div className="mt-6 border-t border-line pt-4">
        <div className="mb-2 flex items-center justify-between gap-3">
          <p className="text-[11px] font-medium text-muted">
            {query.trim() || hasFilters
              ? t("search.resultCount", { count: results.length })
              : t("search.allAuthorized")}
          </p>
          <p className="text-[10px] text-subtle">{t("common.demoData")}</p>
        </div>

        {effectiveState === "loading" ? <LoadingState label={t("search.searching")} /> : null}

        {effectiveState === "error" ? (
          <ErrorState
            title={t("search.errorTitle")}
            body={t("search.errorBody")}
            retryLabel={t("common.retry")}
            onRetry={() => setPreview("ready")}
          />
        ) : null}

        {effectiveState === "empty" ? (
          <EmptyState
            title={t("search.noResultsTitle")}
            body={t("search.noResultsBody")}
            action={
              hasFilters ? (
                <Button variant="secondary" onClick={clearAll}>
                  {t("common.clear")}
                </Button>
              ) : undefined
            }
          />
        ) : null}

        {effectiveState === "ready" ? (
          <ul className="divide-y divide-[var(--line)]">
            {results.map(({ doc }) => (
              <li key={doc.id}>
                <Link
                  href={`/knowledge/${doc.id}`}
                  className="group flex items-start gap-3 rounded-lg px-1 py-4 transition-colors hover:bg-[var(--code-bg)] sm:px-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[14px] font-medium leading-snug group-hover:underline">{doc.title}</h2>
                      <ClassificationBadge value={doc.classification} label={t(`class.${doc.classification}`)} />
                      {doc.status !== "ready" ? <StatusBadge status={doc.status} label={t(statusKey(doc.status))} /> : null}
                    </div>
                    <p className="mt-1 line-clamp-2 max-w-[72ch] text-[13px] leading-relaxed text-muted">{doc.excerpt}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-subtle">
                      <span>{doc.sourceType}</span>
                      <span aria-hidden="true">·</span>
                      <span>{doc.collection}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {t("search.updated")} {formatDate(doc.updatedAt, locale)}
                      </span>
                    </div>
                  </div>
                  <ChevronRight aria-hidden="true" className="mt-1 size-4 shrink-0 text-subtle" />
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </PageContainer>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<PageContainer><LoadingState label="Loading search" /></PageContainer>}>
      <SearchView />
    </Suspense>
  );
}
