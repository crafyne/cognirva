"use client";

import { useEffect, useMemo, useRef } from "react";
import { LockKeyhole, RotateCcw, ThumbsDown, ThumbsUp } from "lucide-react";
import { canReadDocument } from "../../lib/permissions";
import type { ChatMessage } from "../../lib/types";
import { formatTime } from "../../lib/utils";
import { useDocuments } from "../knowledge/DocumentsProvider";
import { useLocale } from "../i18n/LocaleProvider";
import { useRole } from "../role/RoleProvider";
import { IconButton } from "../ui/Button";
import { CopyButton } from "../ui/Misc";
import { AnswerContent } from "./AnswerContent";
import { useWorkspace } from "./WorkspaceProvider";

function Working({ label }: { label: string }) {
  return (
    <div role="status" className="space-y-2 py-1">
      <p className="text-[13px] text-muted">{label}</p>
      <div className="space-y-2" aria-hidden="true">
        <div className="h-2.5 w-[84%] animate-pulse rounded bg-raised" />
        <div className="h-2.5 w-[68%] animate-pulse rounded bg-raised" />
        <div className="h-2.5 w-[76%] animate-pulse rounded bg-raised" />
      </div>
    </div>
  );
}

function AssistantActions({ message }: { message: ChatMessage }) {
  const { retry, feedback } = useWorkspace();
  const { t } = useLocale();
  return (
    <div className="mt-2 flex items-center gap-0.5">
      <CopyButton text={message.content} label={t("workspace.copyAnswer")} />
      {message.status === "complete" || message.status === "cancelled" ? (
        <IconButton label={t("workspace.retry")} onClick={() => retry(message.id)}>
          <RotateCcw aria-hidden="true" className="size-4" />
        </IconButton>
      ) : null}
      {message.status === "complete" ? (
        <>
          <IconButton label={t("workspace.helpful")} onClick={() => feedback(true)}>
            <ThumbsUp aria-hidden="true" className="size-4" />
          </IconButton>
          <IconButton label={t("workspace.notHelpful")} onClick={() => feedback(false)}>
            <ThumbsDown aria-hidden="true" className="size-4" />
          </IconButton>
        </>
      ) : null}
    </div>
  );
}

export function MessageList() {
  const { activeSession, activeId, retry } = useWorkspace();
  const { docs } = useDocuments();
  const { role } = useRole();
  const { t, locale } = useLocale();
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);

  const messages = useMemo(() => activeSession?.messages ?? [], [activeSession]);
  const lastAssistant = [...messages].reverse().find((message) => message.role === "assistant");
  const liveText =
    lastAssistant?.status === "complete"
      ? t("workspace.liveComplete")
      : lastAssistant?.status === "cancelled"
        ? t("workspace.liveCancelled")
        : "";

  useEffect(() => {
    pinned.current = true;
  }, [activeId]);

  useEffect(() => {
    if (pinned.current) bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  return (
    <div
      ref={scrollRef}
      onScroll={(event) => {
        const element = event.currentTarget;
        pinned.current = element.scrollHeight - element.scrollTop - element.clientHeight < 72;
      }}
      className="h-full overflow-y-auto"
    >
      <div className="mx-auto w-full max-w-[900px] px-4 py-6 sm:px-6">
        <p className="sr-only" aria-live="polite">
          {liveText}
        </p>
        <div className="space-y-8">
          {messages.map((message) => {
            if (message.role === "user") {
              return (
                <div key={message.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-md bg-raised px-4 py-2.5 text-[14px] leading-relaxed whitespace-pre-wrap">
                    <span className="sr-only">{t("common.you")}: </span>
                    {message.content}
                  </div>
                </div>
              );
            }

            const restricted = message.sources.some((source) => {
              const doc = docs.find((item) => item.id === source.docId);
              return !doc || !canReadDocument(role, doc);
            });
            const working = message.status === "streaming" && message.content.length === 0;

            return (
              <article key={message.id} aria-busy={message.status === "streaming"} className="max-w-[78ch]">
                <div className="mb-1.5 flex items-center gap-2 text-[11px] text-muted">
                  <span className="font-medium text-foreground">{t("workspace.assistant")}</span>
                  <span aria-hidden="true">·</span>
                  <time
                    dateTime={new Date(message.createdAt).toISOString()}
                    className="font-mono text-[10px]"
                    suppressHydrationWarning
                  >
                    {formatTime(message.createdAt, locale)}
                  </time>
                </div>

                {restricted ? (
                  <div className="rounded-lg border border-line bg-[var(--code-bg)] p-4">
                    <p className="flex items-center gap-2 text-[13px] font-medium">
                      <LockKeyhole aria-hidden="true" className="size-4 text-muted" />
                      {t("workspace.historyRestricted")}
                    </p>
                    <p className="mt-1 text-[12px] leading-relaxed text-muted">{t("workspace.historyRestrictedBody")}</p>
                  </div>
                ) : working ? (
                  <Working label={t("workspace.thinking")} />
                ) : (
                  <AnswerContent text={message.content} sources={message.sources} />
                )}

                {message.status === "cancelled" ? (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-warning/30 bg-warning-soft px-3 py-2">
                    <p className="text-[12px] text-warning">{t("workspace.cancelledNote")}</p>
                    <button
                      type="button"
                      onClick={() => retry(message.id)}
                      className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-warning/40 px-2 text-[12px] font-medium text-warning hover:bg-warning/10"
                    >
                      <RotateCcw aria-hidden="true" className="size-3.5" />
                      {t("workspace.retry")}
                    </button>
                  </div>
                ) : null}

                {!restricted && message.content.length > 0 ? (
                  <>
                    <AssistantActions message={message} />
                    {message.status === "complete" ? (
                      <p className="mt-2 text-[11px] leading-relaxed text-subtle">{t("workspace.answerDisclaimer")}</p>
                    ) : null}
                  </>
                ) : null}
              </article>
            );
          })}
        </div>
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
