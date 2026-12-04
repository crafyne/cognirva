"use client";

import { FileSearch, LockKeyhole, RotateCcw, TriangleAlert } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button, buttonStyles } from "./Button";

export function LoadingState({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite" className="space-y-4 py-6">
      <p className="text-sm text-muted">{label}</p>
      <div className="space-y-2.5" aria-hidden="true">
        {[88, 72, 94, 60].map((width, index) => (
          <div
            key={index}
            className="h-3 animate-pulse rounded bg-raised"
            style={{ width: `${width}%`, animationDelay: `${index * 90}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-4 flex size-11 items-center justify-center rounded-full border border-line bg-surface text-muted">
        <FileSearch aria-hidden="true" className="size-5" />
      </div>
      <h2 className="text-base font-semibold tracking-[-0.01em]">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted">{body}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  title,
  body,
  retryLabel,
  onRetry,
}: {
  title: string;
  body: string;
  retryLabel: string;
  onRetry?: () => void;
}) {
  return (
    <div role="alert" className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-4 flex size-11 items-center justify-center rounded-full border border-danger/30 bg-danger-soft text-danger">
        <TriangleAlert aria-hidden="true" className="size-5" />
      </div>
      <h2 className="text-base font-semibold tracking-[-0.01em]">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted">{body}</p>
      {onRetry ? (
        <Button variant="secondary" className="mt-5" onClick={onRetry}>
          <RotateCcw aria-hidden="true" className="size-4" />
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}

export function AccessDenied({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-6 py-24 text-center">
      <div className="mb-4 flex size-11 items-center justify-center rounded-full border border-line bg-surface text-muted">
        <LockKeyhole aria-hidden="true" className="size-5" />
      </div>
      <h1 className="text-lg font-semibold tracking-[-0.01em]">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
      {action ? (
        <Link href={action.href} className={buttonStyles("secondary", "sm", "mt-5")}>
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
