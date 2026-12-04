"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, RefreshCw, Trash2 } from "lucide-react";
import { canManageDocument, canReadDocument } from "@/lib/permissions";
import { formatDate, formatNumber } from "@/lib/utils";
import { useDocuments } from "@/components/knowledge/DocumentsProvider";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { useRole } from "@/components/role/RoleProvider";
import { ClassificationBadge, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { SelectField } from "@/components/ui/Field";
import { DemoBadge, PageHeader } from "@/components/ui/Misc";
import { PageContainer } from "@/components/ui/PageContainer";
import { AccessDenied, EmptyState } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";

const ALL_GROUPS = [
  "maintenance",
  "engineering",
  "safety",
  "hr",
  "finance",
  "security",
  "leadership",
  "it",
  "production",
  "support",
  "compliance",
];

export function DocumentDetail({ id }: { id: string }) {
  const router = useRouter();
  const { docs, updateDocument, deleteDocument, reindexDocument } = useDocuments();
  const { role } = useRole();
  const { t, locale } = useLocale();
  const { toast } = useToast();

  const doc = docs.find((item) => item.id === id);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [visibility, setVisibility] = useState(doc?.visibility ?? "organization");
  const [groups, setGroups] = useState<string[]>(doc?.aclGroups ?? []);

  const allowed = doc ? canReadDocument(role, doc) : false;
  const manage = canManageDocument(role);

  const versions = useMemo(() => {
    if (!doc) return [];
    return Array.from({ length: Math.min(3, doc.version) }, (_, index) => {
      const number = doc.version - index;
      const date = new Date(Date.parse(doc.updatedAt) - index * 32 * 86_400_000);
      return { number, date: date.toISOString(), current: index === 0 };
    });
  }, [doc]);

  if (!doc) {
    return (
      <PageContainer>
        <EmptyState
          title={t("knowledge.emptyTitle")}
          body={t("knowledge.emptyBody")}
          action={
            <Link
              href="/knowledge"
              className="inline-flex min-h-10 items-center rounded-md border border-line px-3 text-sm font-medium hover:bg-raised"
            >
              {t("common.back")}
            </Link>
          }
        />
      </PageContainer>
    );
  }

  if (!allowed) {
    return (
      <PageContainer>
        <AccessDenied
          title={t("knowledge.accessDeniedTitle")}
          body={t("knowledge.accessDeniedBody")}
          action={{ href: "/insights", label: t("nav.insights") }}
        />
      </PageContainer>
    );
  }

  function saveAcl() {
    if (!doc) return;
    updateDocument(doc.id, {
      visibility,
      aclGroups: visibility === "restricted" ? groups : [],
    });
    toast({ title: t("knowledge.aclSaved"), tone: "success" });
  }

  return (
    <PageContainer>
      <Link href="/knowledge" className="mb-4 inline-flex items-center gap-1.5 text-[12px] font-medium text-muted hover:text-foreground">
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        {t("knowledge.title")}
      </Link>

      <PageHeader
        title={doc.title}
        subtitle={doc.excerpt}
        actions={
          manage ? (
            <>
              <Button
                variant="secondary"
                onClick={() => {
                  reindexDocument(doc.id);
                  toast({ title: t("knowledge.reindexed"), tone: "success" });
                }}
                disabled={doc.status === "indexing"}
              >
                <RefreshCw aria-hidden="true" className={doc.status === "indexing" ? "size-4 animate-spin" : "size-4"} />
                {t("knowledge.reindex")}
              </Button>
              <Button variant="danger" onClick={() => setDeleteOpen(true)}>
                <Trash2 aria-hidden="true" className="size-4" />
                {t("common.delete")}
              </Button>
            </>
          ) : null
        }
      />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <ClassificationBadge value={doc.classification} label={t(`class.${doc.classification}`)} />
        <StatusBadge status={doc.status} label={t(`status.${doc.status}`)} />
        <DemoBadge label={t("common.demoData")} />
        <span className="text-[11px] text-subtle">
          {t("knowledge.versions")} v{doc.version}
        </span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <section className="rounded-panel border border-line bg-surface p-5">
            <h2 className="text-[13px] font-semibold">{t("knowledge.summary")}</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">{doc.excerpt}</p>
          </section>

          <section className="rounded-panel border border-line bg-surface p-5 sm:p-6">
            <h2 className="text-[13px] font-semibold">{t("knowledge.content")}</h2>
            <div className="mt-4 space-y-6">
              {doc.sections.map((section) => (
                <section key={section.heading}>
                  <h3 className="text-[14px] font-semibold">{section.heading}</h3>
                  {section.paragraphs.map((paragraph, index) => (
                    <p key={index} className="mt-2 max-w-[74ch] text-[13.5px] leading-[1.75] text-foreground/90">
                      {paragraph}
                    </p>
                  ))}
                </section>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="rounded-panel border border-line bg-surface p-4">
            <h2 className="text-[13px] font-semibold">{t("knowledge.metadata")}</h2>
            <dl className="mt-3 space-y-2.5 text-[12px]">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{t("knowledge.source")}</dt>
                <dd className="text-right">{doc.sourceType}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{t("knowledge.collections")}</dt>
                <dd className="text-right">{doc.collection}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{t("knowledge.owner")}</dt>
                <dd className="text-right">{doc.owner}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{t("knowledge.pages")}</dt>
                <dd className="text-right font-mono">{formatNumber(doc.pages, locale)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{t("knowledge.size")}</dt>
                <dd className="text-right font-mono">{doc.sizeLabel}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{t("knowledge.language")}</dt>
                <dd className="text-right font-mono">{doc.language}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{t("search.updated")}</dt>
                <dd className="text-right">{formatDate(doc.updatedAt, locale)}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-panel border border-line bg-surface p-4">
            <h2 className="text-[13px] font-semibold">{t("knowledge.versionHistory")}</h2>
            <ul className="mt-3 space-y-2.5">
              {versions.map((version) => (
                <li key={version.number} className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="font-mono">v{version.number}</span>
                  <span className="text-muted">{formatDate(version.date, locale)}</span>
                  {version.current ? (
                    <span className="text-[10px] font-medium text-success">{t("knowledge.current")}</span>
                  ) : (
                    <span className="text-[10px] text-subtle">{t("common.readOnly")}</span>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-panel border border-line bg-surface p-4">
            <h2 className="text-[13px] font-semibold">{t("knowledge.aclTitle")}</h2>
            {manage ? (
              <div className="mt-3 space-y-3">
                <SelectField
                  label={t("knowledge.visibility")}
                  hint={t("knowledge.visibilityHint")}
                  value={visibility}
                  onChange={(event) => setVisibility(event.target.value as typeof visibility)}
                >
                  <option value="organization">{t("visibility.organization")}</option>
                  <option value="restricted">{t("visibility.restricted")}</option>
                  <option value="private">{t("visibility.private")}</option>
                </SelectField>
                {visibility === "restricted" ? (
                  <fieldset>
                    <legend className="text-[12px] font-medium">{t("knowledge.groups")}</legend>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{t("knowledge.groupsHint")}</p>
                    <div className="mt-2 grid grid-cols-2 gap-1">
                      {ALL_GROUPS.map((group) => (
                        <label key={group} className="flex min-h-9 items-center gap-2 text-[12px]">
                          <input
                            type="checkbox"
                            checked={groups.includes(group)}
                            onChange={(event) =>
                              setGroups((current) =>
                                event.target.checked ? [...current, group] : current.filter((item) => item !== group),
                              )
                            }
                            className="size-4 accent-[var(--accent)]"
                          />
                          {group}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ) : null}
                <p className="text-[11px] leading-relaxed text-subtle">{t("knowledge.restrictedNote")}</p>
                <Button variant="primary" size="sm" onClick={saveAcl}>
                  {t("knowledge.saveAcl")}
                </Button>
              </div>
            ) : (
              <div className="mt-2 space-y-2 text-[12px]">
                <p className="flex items-center justify-between gap-2">
                  <span className="text-muted">{t("visibility.organization")}</span>
                  <span>{t(`visibility.${doc.visibility}`)}</span>
                </p>
                <p className="text-[11px] leading-relaxed text-subtle">{t("common.readOnly")}</p>
              </div>
            )}
          </section>
        </aside>
      </div>

      <Dialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={t("knowledge.deleteTitle")}
        description={t("knowledge.deleteBody")}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                deleteDocument(doc.id);
                toast({ title: t("knowledge.deleted"), tone: "success" });
                router.push("/knowledge");
              }}
            >
              {t("common.delete")}
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">{doc.title}</p>
      </Dialog>
    </PageContainer>
  );
}
