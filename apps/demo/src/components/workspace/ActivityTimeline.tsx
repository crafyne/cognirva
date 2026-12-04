"use client";

import { CheckCircle2, Circle, Loader2, XCircle } from "lucide-react";
import type { MessageKey } from "../../lib/i18n";
import type { ActivityEvent, ActivityKind, ActivityState } from "../../lib/types";
import { formatTime } from "../../lib/utils";
import { useLocale } from "../i18n/LocaleProvider";

const activityKeys: Record<ActivityKind, MessageKey> = {
  "request.accepted": "activity.request_accepted",
  "authorization.checked": "activity.authorization_checked",
  "retrieval.started": "activity.retrieval_started",
  "retrieval.completed": "activity.retrieval_completed",
  "rerank.completed": "activity.rerank_completed",
  "tool.approval": "activity.tool_approval",
  "response.streaming": "activity.response_streaming",
  "response.completed": "activity.response_completed",
  "response.cancelled": "activity.response_cancelled",
  "response.error": "activity.response_error",
  "job.started": "activity.job_started",
  "job.completed": "activity.job_completed",
};

const stateLabel: Record<ActivityState, "status.running" | "status.done" | "status.error" | "status.cancelled"> = {
  running: "status.running",
  done: "status.done",
  error: "status.error",
  cancelled: "status.cancelled",
};

function StateIcon({ state }: { state: ActivityState }) {
  if (state === "running") return <Loader2 aria-hidden="true" className="size-3.5 animate-spin text-accent" />;
  if (state === "done") return <CheckCircle2 aria-hidden="true" className="size-3.5 text-success" />;
  if (state === "cancelled" || state === "error") {
    return <XCircle aria-hidden="true" className={state === "error" ? "size-3.5 text-danger" : "size-3.5 text-muted"} />;
  }
  return <Circle aria-hidden="true" className="size-3.5 text-muted" />;
}

export function ActivityTimeline({ events, hasMessages = false }: { events: ActivityEvent[]; hasMessages?: boolean }) {
  const { locale, t } = useLocale();

  if (events.length === 0) {
    return (
      <p className="px-4 py-6 text-[13px] leading-relaxed text-muted">
        {hasMessages ? t("workspace.inspectorHistoryEmpty") : t("workspace.inspectorEmpty")}
      </p>
    );
  }

  return (
    <div aria-live="polite" className="px-4 py-3">
      <ol className="relative space-y-0 border-l border-line">
        {events.map((event) => (
          <li key={event.id} className="relative pb-4 pl-5 last:pb-0">
            <span className="absolute -left-[7px] top-1 flex size-3.5 items-center justify-center rounded-full bg-surface">
              <StateIcon state={event.state} />
            </span>
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-[13px] font-medium leading-snug">{t(activityKeys[event.kind])}</p>
              <time
                dateTime={new Date(event.at).toISOString()}
                className="shrink-0 font-mono text-[10px] tabular-nums text-subtle"
                suppressHydrationWarning
              >
                {formatTime(event.at, locale)}
              </time>
            </div>
            {event.detail ? <p className="mt-0.5 text-[12px] leading-relaxed text-muted">{event.detail}</p> : null}
            {event.state !== "done" ? (
              <p className="mt-0.5 text-[10px] font-medium text-subtle">{t(stateLabel[event.state])}</p>
            ) : null}
          </li>
        ))}
      </ol>
      <p className="mt-4 border-t border-line pt-3 text-[11px] leading-relaxed text-subtle">{t("activity.simulatedNote")}</p>
    </div>
  );
}
