"use client";

import { Check, Copy } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn, initials } from "../../lib/utils";
import { useLocale } from "../i18n/LocaleProvider";
import { useToast } from "./Toast";
import { IconButton } from "./Button";

export function PageHeader({
  title,
  subtitle,
  actions,
  className,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        <h1 className="text-[22px] font-semibold leading-tight tracking-[-0.02em]">{title}</h1>
        {subtitle ? <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-[13px] font-semibold text-foreground">{children}</h2>
      {action}
    </div>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border border-line bg-raised px-1.5 py-0.5 font-mono text-[10px] leading-4 text-muted">
      {children}
    </kbd>
  );
}

export function CopyButton({ text, label }: { text: string; label?: string }) {
  const { t } = useLocale();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast({ title: t("common.copied"), tone: "success" });
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast({ title: t("common.error"), description: t("common.retry"), tone: "warning" });
    }
  }

  return (
    <IconButton label={label ?? t("common.copy")} onClick={copy} variant="ghost">
      {copied ? <Check aria-hidden="true" className="size-4 text-success" /> : <Copy aria-hidden="true" className="size-4" />}
    </IconButton>
  );
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-line bg-raised font-sans text-[11px] font-medium text-muted",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

export function DemoBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-md border border-line bg-raised px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.05em] text-muted">
      {label}
    </span>
  );
}

export function Metric({
  label,
  value,
  hint,
  emphasis = false,
}: {
  label: string;
  value: string;
  hint?: string;
  emphasis?: boolean;
}) {
  return (
    <div className={cn("min-w-0", emphasis && "sm:col-span-2")}>
      <p className="text-xs font-medium text-muted">{label}</p>
      <p
        className={cn(
          "mt-1 font-mono tabular-nums tracking-[-0.02em]",
          emphasis ? "text-3xl font-medium" : "text-xl font-medium",
        )}
      >
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs leading-relaxed text-muted">{hint}</p> : null}
    </div>
  );
}

export function DataDefinitionList({ items }: { items: Array<{ term: string; detail: string }> }) {
  return (
    <dl className="divide-y divide-[var(--line)]">
      {items.map((item) => (
        <div key={item.term} className="grid gap-1 py-3 sm:grid-cols-[180px_1fr] sm:gap-6">
          <dt className="text-[13px] font-medium">{item.term}</dt>
          <dd className="text-[13px] leading-relaxed text-muted">{item.detail}</dd>
        </div>
      ))}
    </dl>
  );
}

export function DemoStateSelect({
  value,
  onChange,
}: {
  value: "ready" | "loading" | "empty" | "error";
  onChange: (value: "ready" | "loading" | "empty" | "error") => void;
}) {
  const { t } = useLocale();
  return (
    <label className="inline-flex items-center gap-2 text-[11px] text-muted">
      <span>{t("search.statePreview")}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as "ready" | "loading" | "empty" | "error")}
        className="min-h-9 rounded-md border border-line bg-surface px-2 text-[12px] text-foreground"
      >
        <option value="ready">{t("search.state.ready")}</option>
        <option value="loading">{t("search.state.loading")}</option>
        <option value="empty">{t("search.state.empty")}</option>
        <option value="error">{t("search.state.error")}</option>
      </select>
    </label>
  );
}
