"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { connectors } from "@/lib/data/connectors";
import type { MessageKey } from "@/lib/i18n";
import { can } from "@/lib/permissions";
import { statusKey } from "@/lib/status";
import { formatDate } from "@/lib/utils";
import { useDocuments } from "@/components/knowledge/DocumentsProvider";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { useRole } from "@/components/role/RoleProvider";
import { StatusBadge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/Misc";
import { PageContainer } from "@/components/ui/PageContainer";
import { AccessDenied, EmptyState } from "@/components/ui/States";
import { Tabs, type TabItem } from "@/components/ui/Tabs";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";

interface JobRow {
  id: string;
  label: string;
  kind: MessageKey;
  status: string;
  at: string;
  detail: string;
}

export default function ActivityPage() {
  const { role } = useRole();
  const { docs } = useDocuments();
  const { sessions, setActive } = useWorkspace();
  const { t, locale } = useLocale();
  const router = useRouter();
  const [tab, setTab] = useState("sessions");

  const allowed = can(role, "chat");

  const jobs = useMemo<JobRow[]>(() => {
    const connectorJobs: JobRow[] = connectors.map((connector) => ({
      id: connector.id,
      label: connector.name,
      kind: "activity.jobSync",
      status: connector.status,
      at: connector.lastSuccess,
      detail: `${connector.detail} ${connector.lag}`,
    }));
    const indexJobs: JobRow[] = docs
      .filter((doc) => doc.status !== "ready")
      .map((doc) => ({
        id: `index-${doc.id}`,
        label: doc.title,
        kind: "activity.jobIndex",
        status: doc.status,
        at: doc.updatedAt,
        detail: t("knowledge.restrictedNote"),
      }));
    return [
      ...connectorJobs,
      ...indexJobs,
      {
        id: "job-backup",
        label: t("activity.jobBackup"),
        kind: "activity.jobBackup",
        status: "done",
        at: "2026-11-26T03:00:00Z",
        detail: t("shield.retentionNote"),
      },
    ];
  }, [docs, t]);

  if (!allowed) {
    return (
      <PageContainer>
        <AccessDenied
          title={t("errors.accessTitle")}
          body={t("activity.accessDenied")}
          action={{ href: "/shield", label: t("nav.shield") }}
        />
      </PageContainer>
    );
  }

  const tabs: TabItem[] = [
    { value: "sessions", label: t("activity.sessions"), count: sessions.length },
    { value: "jobs", label: t("activity.jobs"), count: jobs.length },
  ];

  return (
    <PageContainer>
      <PageHeader title={t("activity.title")} subtitle={t("activity.subtitle")} />
      <div className="mt-4">
        <Tabs items={tabs} value={tab} onChange={setTab} label={t("activity.title")} />
      </div>

      {tab === "sessions" ? (
        <div className="mt-4">
          {sessions.length === 0 ? (
            <EmptyState title={t("activity.emptyTitle")} body={t("activity.emptyBody")} />
          ) : (
            <ul className="divide-y divide-[var(--line)] rounded-panel border border-line bg-surface">
              {sessions.map((session) => (
                <li key={session.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setActive(session.id);
                      router.push("/workspace");
                    }}
                    className="flex w-full flex-wrap items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[var(--code-bg)]"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium">{session.title}</span>
                      <span className="mt-0.5 block text-[11px] text-muted">
                        {formatDate(session.updatedAt, locale)} · {session.messages.length} {t("activity.messages")}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-accent">
                      {t("activity.openSession")}
                      <ArrowRight aria-hidden="true" className="size-3.5" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      {tab === "jobs" ? (
        <div className="mt-4">
          {jobs.length === 0 ? (
            <EmptyState title={t("activity.emptyTitle")} body={t("activity.emptyBody")} />
          ) : (
            <ul className="divide-y divide-[var(--line)] rounded-panel border border-line bg-surface">
              {jobs.map((job) => (
                <li key={job.id} className="flex flex-wrap items-start gap-3 px-4 py-3.5">
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-medium">{job.label}</span>
                      <span className="text-[10px] font-medium text-subtle">{t(job.kind)}</span>
                    </span>
                    <span className="mt-1 block max-w-[70ch] text-[11px] leading-relaxed text-muted">{job.detail}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <StatusBadge status={job.status} label={t(statusKey(job.status))} />
                    <span className="font-mono text-[10px] text-subtle">{formatDate(job.at, locale)}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </PageContainer>
  );
}
