import type { ComponentProps, ReactNode } from "react";
import { cn } from "../../lib/utils";

export function TableRegion({
  children,
  label,
  className,
}: {
  children: ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cn("overflow-x-auto rounded-panel border border-line", className)}
    >
      {children}
    </div>
  );
}

export function Table({ children, className }: { children: ReactNode; className?: string }) {
  return <table className={cn("w-full min-w-[680px] border-collapse text-left text-sm", className)}>{children}</table>;
}

export function THead({ children }: { children: ReactNode }) {
  return <thead className="bg-[var(--code-bg)] text-[11px] uppercase tracking-[0.04em] text-muted">{children}</thead>;
}

export function TBody({ children }: { children: ReactNode }) {
  return <tbody className="divide-y divide-[var(--line)]">{children}</tbody>;
}

export function TR({ children, className }: { children: ReactNode; className?: string }) {
  return <tr className={cn("transition-colors hover:bg-[var(--code-bg)]/60", className)}>{children}</tr>;
}

export function TH({ children, className, ...props }: ComponentProps<"th">) {
  return (
    <th scope="col" className={cn("whitespace-nowrap px-3 py-2.5 font-medium", className)} {...props}>
      {children}
    </th>
  );
}

export function TD({ children, className, ...props }: ComponentProps<"td">) {
  return (
    <td className={cn("px-3 py-3 align-middle", className)} {...props}>
      {children}
    </td>
  );
}
