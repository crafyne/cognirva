"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Send } from "lucide-react";
import { agents as seedAgents, toolCatalog } from "@/lib/data/agents";
import type { MessageKey } from "@/lib/i18n";
import { can } from "@/lib/permissions";
import { buildAnswer } from "@/lib/answer";
import type { Agent, SourceRef } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";
import { useDocuments } from "@/components/knowledge/DocumentsProvider";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { useRole } from "@/components/role/RoleProvider";
import { Badge, ClassificationBadge, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Switch, TextAreaField, TextField } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/Misc";
import { PageContainer } from "@/components/ui/PageContainer";
import { AccessDenied } from "@/components/ui/States";
import { Tabs, TabPanel, type TabItem } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";

export default function StudioPage() {
  const { role } = useRole();
  const { docs } = useDocuments();
  const { t, locale } = useLocale();
  const { toast } = useToast();

  const [agents, setAgents] = useState<Agent[]>(seedAgents);
  const [selectedId, setSelectedId] = useState(seedAgents[0].id);
  const [tab, setTab] = useState("instructions");
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState<{ text: string; sources: SourceRef[] } | null>(null);
  const [testing, setTesting] = useState(false);

  const allowed = can(role, "agents");
  const agent = agents.find((item) => item.id === selectedId) ?? agents[0];

  useEffect(() => {
    setPrompt("");
    setResult(null);
  }, [selectedId]);

  const availableDocs = useMemo(
    () =>
      docs.filter((doc) => {
        if (role === "member") return doc.visibility === "organization";
        if (role === "knowledge_manager") return doc.visibility !== "private";
        return true;
      }),
    [docs, role],
  );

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
    { value: "instructions", label: t("studio.instructions") },
    { value: "sources", label: t("studio.sources"), count: agent.sourceIds.length },
    { value: "modelTools", label: t("studio.modelTools") },
    { value: "playground", label: t("studio.playground") },
  ];

  function update(patch: Partial<Agent>) {
    setAgents((current) => current.map((item) => (item.id === agent.id ? { ...item, ...patch } : item)));
  }

  function newAssistant() {
    const created: Agent = {
      id: `agent-${Date.now()}`,
      name: t("studio.newAgent"),
      purpose: "",
      instructions: "",
      sourceIds: [],
      tools: ["knowledge_search"],
      approvalForWrite: true,
      citationsRequired: true,
      abstainWhenUnsupported: true,
      status: "draft",
      version: 1,
      owner: t(`role.${role}`),
      updatedAt: new Date().toISOString(),
    };
    setAgents((current) => [created, ...current]);
    setSelectedId(created.id);
    setTab("instructions");
  }

  function publish() {
    if (!agent.name.trim()) return;
    update({ status: "published", version: agent.version + 1, updatedAt: new Date().toISOString() });
    toast({ title: t("studio.published"), tone: "success" });
  }

  function runTest() {
    const selected = availableDocs.filter((doc) => agent.sourceIds.includes(doc.id));
    if (!prompt.trim() || selected.length === 0) return;
    setTesting(true);
    setResult(null);
    window.setTimeout(() => {
      const answer = buildAnswer(prompt, selected, role, locale);
      setResult({ text: answer.text, sources: answer.sources });
      setTesting(false);
    }, 650);
  }

  return (
    <PageContainer className="pb-10">
      <PageHeader
        title={t("studio.title")}
        subtitle={t("studio.subtitle")}
        actions={
          <Button variant="primary" onClick={newAssistant}>
            <Plus aria-hidden="true" className="size-4" />
            {t("studio.newAgent")}
          </Button>
        }
      />

      <div className="mt-6 grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside>
          <h2 className="mb-2 text-[11px] font-medium text-muted">{t("studio.library")}</h2>
          <ul className="space-y-1">
            {agents.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  aria-current={item.id === agent.id ? "true" : undefined}
                  className={cn(
                    "w-full rounded-lg border px-3 py-2.5 text-left transition-colors",
                    item.id === agent.id
                      ? "border-line-strong bg-surface"
                      : "border-transparent hover:border-line hover:bg-surface/60",
                  )}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-[13px] font-medium">{item.name}</span>
                    <StatusBadge status={item.status} label={t(`status.${item.status}`)} />
                  </span>
                  <span className="mt-1 line-clamp-2 block text-[11px] leading-relaxed text-muted">{item.purpose}</span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <section className="min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="truncate text-[16px] font-semibold">{agent.name}</h2>
              <p className="mt-0.5 text-[11px] text-muted">
                {t("studio.version")} {agent.version} · {t("studio.owner")} {agent.owner} · {formatDate(agent.updatedAt, locale)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone={agent.status === "published" ? "success" : "neutral"}>{t(`status.${agent.status}`)}</Badge>
              <Button variant="primary" size="sm" onClick={publish} disabled={!agent.name.trim()}>
                {t("studio.publish")}
              </Button>
            </div>
          </div>

          <div className="mt-4">
            <Tabs items={tabs} value={tab} onChange={setTab} label={t("studio.title")} />
          </div>

          <div className="mt-4 rounded-panel border border-line bg-surface p-4 sm:p-5">
            <TabPanel id="instructions" active={tab === "instructions"}>
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField label={t("studio.name")} value={agent.name} onChange={(event) => update({ name: event.target.value })} />
                  <TextField label={t("studio.purpose")} value={agent.purpose} onChange={(event) => update({ purpose: event.target.value })} />
                </div>
                <TextAreaField
                  label={t("studio.instructionsLabel")}
                  hint={t("studio.instructionsHint")}
                  rows={8}
                  value={agent.instructions}
                  onChange={(event) => update({ instructions: event.target.value })}
                />
                <div className="flex items-center gap-2">
                  <Button variant="secondary" onClick={() => toast({ title: t("studio.draft"), tone: "success" })}>
                    {t("common.save")}
                  </Button>
                </div>
              </div>
            </TabPanel>

            <TabPanel id="sources" active={tab === "sources"}>
              <div className="space-y-2">
                <p className="text-[12px] text-muted">{t("studio.allowedSources")}</p>
                <ul className="divide-y divide-[var(--line)]">
                  {availableDocs.map((doc) => (
                    <li key={doc.id} className="flex items-start gap-3 py-2.5">
                      <input
                        id={`source-${doc.id}`}
                        type="checkbox"
                        checked={agent.sourceIds.includes(doc.id)}
                        onChange={(event) =>
                          update({
                            sourceIds: event.target.checked
                              ? [...agent.sourceIds, doc.id]
                              : agent.sourceIds.filter((id) => id !== doc.id),
                          })
                        }
                        className="mt-1 size-4 accent-[var(--accent)]"
                      />
                      <label htmlFor={`source-${doc.id}`} className="min-w-0 flex-1 cursor-pointer">
                        <span className="flex flex-wrap items-center gap-2 text-[13px] font-medium">
                          {doc.title}
                          <ClassificationBadge value={doc.classification} label={t(`class.${doc.classification}`)} />
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-relaxed text-muted">{doc.excerpt}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            </TabPanel>

            <TabPanel id="modelTools" active={tab === "modelTools"}>
              <div className="space-y-5">
                <fieldset>
                  <legend className="text-[13px] font-medium">{t("studio.tools")}</legend>
                  <div className="mt-2 grid gap-1 sm:grid-cols-2">
                    {toolCatalog.map((tool) => (
                      <label key={tool.id} className="flex min-h-10 items-center gap-2 text-[12px]">
                        <input
                          type="checkbox"
                          checked={agent.tools.includes(tool.id)}
                          onChange={(event) =>
                            update({
                              tools: event.target.checked
                                ? [...agent.tools, tool.id]
                                : agent.tools.filter((id) => id !== tool.id),
                            })
                          }
                          className="size-4 accent-[var(--accent)]"
                        />
                        {t(tool.labelKey as MessageKey)}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="divide-y divide-[var(--line)] border-y border-line">
                  <Switch
                    checked={agent.approvalForWrite}
                    onChange={(value) => update({ approvalForWrite: value })}
                    label={t("studio.approval")}
                    description={t("studio.approvalNote")}
                  />
                  <Switch
                    checked={agent.citationsRequired}
                    onChange={(value) => update({ citationsRequired: value })}
                    label={t("studio.citations")}
                  />
                  <Switch
                    checked={agent.abstainWhenUnsupported}
                    onChange={(value) => update({ abstainWhenUnsupported: value })}
                    label={t("studio.abstain")}
                  />
                </div>
                <p className="text-[11px] leading-relaxed text-subtle">{t("studio.policyNote")}</p>
              </div>
            </TabPanel>

            <TabPanel id="playground" active={tab === "playground"}>
              <div className="space-y-3">
                <TextAreaField
                  label={t("studio.testPrompt")}
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  rows={3}
                  placeholder={t("workspace.composerPlaceholder")}
                />
                <div className="flex items-center gap-2">
                  <Button
                    variant="primary"
                    onClick={runTest}
                    disabled={!prompt.trim() || agent.sourceIds.length === 0 || testing}
                  >
                    <Send aria-hidden="true" className="size-4" />
                    {t("studio.runTest")}
                  </Button>
                  {agent.sourceIds.length === 0 ? (
                    <p className="text-[11px] text-warning">{t("studio.noSources")}</p>
                  ) : null}
                </div>

                {testing ? (
                  <div role="status" className="space-y-2 rounded-lg border border-line bg-[var(--code-bg)] p-4">
                    <p className="text-[12px] text-muted">{t("workspace.thinking")}</p>
                    <div className="h-2.5 w-3/4 animate-pulse rounded bg-raised" />
                    <div className="h-2.5 w-1/2 animate-pulse rounded bg-raised" />
                  </div>
                ) : null}

                {result ? (
                  <div className="rounded-lg border border-line bg-[var(--code-bg)] p-4">
                    <h3 className="text-[12px] font-semibold">{t("studio.testResult")}</h3>
                    <p className="mt-2 whitespace-pre-wrap text-[13px] leading-relaxed">{result.text}</p>
                    <p className="mt-3 text-[11px] font-medium text-muted">{t("studio.sources")}</p>
                    <ul className="mt-1 space-y-1">
                      {result.sources.map((source, index) => {
                        const doc = docs.find((item) => item.id === source.docId);
                        return (
                          <li key={`${source.docId}-${source.page}`} className="text-[11px] text-muted">
                            [{index + 1}] {doc?.title ?? source.docId}, {t("common.page")} {source.page}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : null}
              </div>
            </TabPanel>
          </div>
        </section>
      </div>
    </PageContainer>
  );
}
