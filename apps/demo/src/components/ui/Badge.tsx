import type { ReactNode } from "react";
import { cn } from "../../lib/utils";
import type { Classification, DocumentStatus } from "../../lib/types";

type Tone = "neutral" | "accent" | "success" | "warning" | "danger";

const toneClass: Record<Tone, string> = {
  neutral: "border-line bg-raised text-muted",
  accent: "border-accent/30 bg-accent-soft text-accent",
  success: "border-success/30 bg-success-soft text-success",
  warning: "border-warning/30 bg-warning-soft text-warning",
  danger: "border-danger/30 bg-danger-soft text-danger",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap",
        toneClass[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const statusTone: Record<string, Tone> = {
  ready: "success",
  active: "success",
  healthy: "success",
  published: "success",
  allowed: "success",
  done: "success",
  complete: "success",
  indexing: "accent",
  syncing: "accent",
  running: "accent",
  streaming: "accent",
  invited: "warning",
  degraded: "warning",
  paused: "warning",
  draft: "neutral",
  changed: "warning",
  failed: "danger",
  quarantined: "danger",
  suspended: "danger",
  error: "danger",
  denied: "danger",
  auth_expired: "danger",
  cancelled: "neutral",
};

export function StatusBadge({ status, label }: { status: DocumentStatus | string; label: string }) {
  return <Badge tone={statusTone[status] ?? "neutral"}>{label}</Badge>;
}

const classificationTone: Record<Classification, Tone> = {
  public: "success",
  internal: "neutral",
  confidential: "warning",
  restricted: "danger",
};

export function ClassificationBadge({ value, label }: { value: Classification; label: string }) {
  return <Badge tone={classificationTone[value]}>{label}</Badge>;
}
