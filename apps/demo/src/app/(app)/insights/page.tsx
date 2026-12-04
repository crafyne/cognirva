"use client";

import { useMemo, useState } from "react";
import { can } from "@/lib/permissions";
import { evaluationRuns, usageRecords } from "@/lib/data/usage";
import type { DemoState, UsageRecord } from "@/lib/types";
import { formatDate, formatNumber } from "@/lib/utils";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { useRole } from "@/components/role/RoleProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataDefinitionList, DemoStateSelect, Metric, PageHeader } from "@/components/ui/Misc";
import { PageContainer } from "@/components/ui/PageContainer";
import { AccessDenied, EmptyState, ErrorState, LoadingState } from "@/components/ui/States";
import { Table, TBody, TD, TH, THead, TR, TableRegion } from "@/components/ui/Table";

type Range = 7 | 30 | 90;

function SessionsChart({ records, label }: { records: UsageRecord[]; label: string }) {
  const width = 760;
  const height = 230;
  const padX = 36;
  const padY = 26;
  const max = Math.max(...records.map((record) => record.sessions), 1);
  const step = records.length > 1 ? (width - padX * 2) / (records.length - 1) : 0;
  const points = records.map((record, index) => {
    const x = padX + index * step;
    const y = height - padY - (record.sessions / max) * (height - padY * 2);
    return { x, y, record };
  });
  const line = points.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
  const area = `${padX},${height - padY} ${line} ${width - padX},${height - padY}`;

  return (
    <div className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full min-w-[560px]"
        role="img"
        aria-label={label}
      >
        <title>{label}</title>
        {[0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = height - padY - ratio * (height - padY * 2);
          return (
            <g key={ratio}>
              <line x1={padX} x2={width - padX} y1={y} y2={y} stroke="var(--line)" strokeWidth="1" />
              <text x={4} y={y + 4} fill="var(--subtle)" fontSize="10" fontFamily="var(--font-geist-mono)">
                {Math.round(max * ratio)}
              </text>
            </g>
          );
        })}
        <polygon points={area} fill="var(--accent-soft)" />
        <polyline points={line} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" />
        {points.map((point, index) =>
          index === 0 || index === points.length - 1 ? (
            <g key={point.record.date}>
              <circle cx={point.x} cy={point.y} r="3" fill="var(--accent)" />
              <text
                x={point.x}
                y={height - 6}
                textAnchor={index === 0 ? "start" : "end"}
                fill="var(--subtle)"
                fontSize="10"
                fontFamily="var(--font-geist-mono)"
              >
                {point.record.date.slice(5)}
              </text>
            </g>
          ) : null,
        )}
      </svg>
    </div>
  );
}

export default function InsightsPage() {
  const { role } = useRole();
  const { t, locale } = useLocale();
  const [range, setRange] = useState<Range>(30);
  const [preview, setPreview] = useState<DemoState["state"]>("ready");
  const [showTable, setShowTable] = useState(false);

  const allowed = can(role, "usage");

  const records = useMemo(() => {
    const slice = usageRecords.slice(-range);
    if (role !== "member") return slice;
    return slice.map((record) => ({
      ...record,
      sessions: Math.max(1, Math.round(record.sessions / 9)),
      messages: Math.max(1, Math.round(record.messages / 9)),
      citations: Math.max(1, Math.round(record.citations / 9)),
      tokens: Math.max(120, Math.round(record.tokens / 9)),
      costMinor: Math.max(1, Math.round(record.costMinor / 9)),
    }));
  }, [range, role]);

  const totals = useMemo(
    () =>
      records.reduce(
        (current, record) => ({
          sessions: current.sessions + record.sessions,
          messages: current.messages + record.messages,
          citations: current.citations + record.citations,
          tokens: current.tokens + record.tokens,
          costMinor: current.costMinor + record.costMinor,
        }),
        { sessions: 0, messages: 0, citations: 0, tokens: 0, costMinor: 0 },
      ),
    [records],
  );

  const latestEval = evaluationRuns.filter((run) => run.role === "authorized").at(-1) ?? evaluationRuns[0];

  if (!allowed) {
    return (
      <PageContainer>
        <AccessDenied title={t("errors.accessTitle")} body={t("errors.accessBody")} />
      </PageContainer>
    );
  }

  const state: DemoState["state"] = preview !== "ready" ? preview : records.length > 0 ? "ready" : "empty";

  return (
    <PageContainer>
      <PageHeader
        title={t("insights.title")}
        subtitle={t("insights.subtitle")}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <DemoStateSelect value={preview} onChange={setPreview} />
            <label className="inline-flex items-center gap-2 text-[11px] text-muted">
              <span>{t("insights.range")}</span>
              <select
                value={range}
                onChange={(event) => setRange(Number(event.target.value) as Range)}
                className="control min-h-9 text-[12px]"
                aria-label={t("insights.range")}
              >
                <option value={7}>{t("insights.last7")}</option>
                <option value={30}>{t("insights.last30")}</option>
                <option value={90}>{t("insights.last90")}</option>
              </select>
            </label>
          </div>
        }
      />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Badge tone="warning">{t("common.demoData")}</Badge>
        <p className="text-[11px] text-muted">{t("insights.demoNote")}</p>
      </div>

      {state === "loading" ? <LoadingState label={t("common.loading")} /> : null}
      {state === "error" ? (
        <ErrorState
          title={t("common.error")}
          body={t("insights.demoNote")}
          retryLabel={t("common.retry")}
          onRetry={() => setPreview("ready")}
        />
      ) : null}
      {state === "empty" ? <EmptyState title={t("insights.noData")} body={t("insights.demoNote")} /> : null}

      {state === "ready" ? (
        <>
          <section className="mt-6 rounded-panel border border-line bg-surface p-5">
            <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] sm:items-end">
              <Metric
                label={t("insights.primaryLabel")}
                value={formatNumber(totals.sessions, locale)}
                hint={`${formatNumber(totals.messages, locale)} ${t("insights.messages").toLowerCase()} · ${formatNumber(totals.citations, locale)} ${t("insights.citations").toLowerCase()}`}
                emphasis
              />
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
                <div>
                  <dt className="text-[11px] text-muted">{t("insights.tokens")}</dt>
                  <dd className="mt-0.5 font-mono text-[15px] tabular-nums">{formatNumber(totals.tokens, locale)}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-muted">{t("insights.cost")}</dt>
                  <dd className="mt-0.5 font-mono text-[15px] tabular-nums">
                    {formatNumber(totals.costMinor, locale)} <span className="text-[10px] text-subtle">{t("insights.units")}</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-muted">{t("insights.messages")}</dt>
                  <dd className="mt-0.5 font-mono text-[15px] tabular-nums">{formatNumber(totals.messages, locale)}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-muted">{t("insights.citations")}</dt>
                  <dd className="mt-0.5 font-mono text-[15px] tabular-nums">{formatNumber(totals.citations, locale)}</dd>
                </div>
              </dl>
            </div>
          </section>

          <section className="mt-5 rounded-panel border border-line bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[13px] font-semibold">{t("insights.chartTitle")}</h2>
              <Button variant="ghost" size="sm" onClick={() => setShowTable((current) => !current)} aria-pressed={showTable}>
                {showTable ? t("insights.chartToggle") : t("insights.tableToggle")}
              </Button>
            </div>
            <div className="mt-3">
              {showTable ? (
                <TableRegion label={t("insights.chartTitle")}>
                  <Table className="min-w-[560px]">
                    <THead>
                      <TR>
                        <TH>{t("search.updated")}</TH>
                        <TH>{t("insights.sessions")}</TH>
                        <TH>{t("insights.messages")}</TH>
                        <TH>{t("insights.tokens")}</TH>
                      </TR>
                    </THead>
                    <TBody>
                      {records.map((record) => (
                        <TR key={record.date}>
                          <TD className="font-mono text-[12px]">{record.date}</TD>
                          <TD className="font-mono tabular-nums">{formatNumber(record.sessions, locale)}</TD>
                          <TD className="font-mono tabular-nums">{formatNumber(record.messages, locale)}</TD>
                          <TD className="font-mono tabular-nums">{formatNumber(record.tokens, locale)}</TD>
                        </TR>
                      ))}
                    </TBody>
                  </Table>
                </TableRegion>
              ) : (
                <SessionsChart records={records} label={t("insights.chartTitle")} />
              )}
            </div>
          </section>

          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <section className="rounded-panel border border-line bg-surface p-5">
              <h2 className="text-[13px] font-semibold">{t("insights.evaluation")}</h2>
              <dl className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-[11px] text-muted">{t("insights.citationAccuracy")}</dt>
                  <dd className="mt-0.5 font-mono text-xl tabular-nums">{Math.round(latestEval.citationAccuracy * 100)}%</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-muted">{t("insights.groundedness")}</dt>
                  <dd className="mt-0.5 font-mono text-xl tabular-nums">{Math.round(latestEval.groundedness * 100)}%</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-muted">{t("insights.recall")}</dt>
                  <dd className="mt-0.5 font-mono text-xl tabular-nums">{Math.round(latestEval.recallAt10 * 100)}%</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-muted">{t("insights.noAnswer")}</dt>
                  <dd className="mt-0.5 font-mono text-xl tabular-nums">{Math.round(latestEval.noAnswerAccuracy * 100)}%</dd>
                </div>
              </dl>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Badge tone="success">{t("insights.zeroFailures")}</Badge>
                <span className="text-[11px] text-muted">{t("insights.authTest")}</span>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-subtle">
                {t("insights.demoNote")} {formatDate(latestEval.at, locale)}
              </p>
            </section>

            <section className="rounded-panel border border-line bg-surface p-5">
              <h2 className="text-[13px] font-semibold">{t("insights.definitions")}</h2>
              <div className="mt-2">
                <DataDefinitionList
                  items={[
                    { term: t("insights.citationAccuracy"), detail: t("insights.defCitation") },
                    { term: t("insights.groundedness"), detail: t("insights.defGrounded") },
                    { term: t("insights.recall"), detail: t("insights.defRecall") },
                    { term: t("insights.noAnswer"), detail: t("insights.defNoAnswer") },
                  ]}
                />
              </div>
              <p className="mt-3 text-[11px] text-subtle">{t("insights.costUnit")}</p>
            </section>
          </div>
        </>
      ) : null}
    </PageContainer>
  );
}
