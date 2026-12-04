import type { ComponentProps, ReactNode } from "react";
import { cn } from "../../lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "md" | "sm" | "icon";

export function buttonStyles(variant: Variant = "secondary", size: Size = "md", className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-[background-color,border-color,color,box-shadow] duration-150 disabled:pointer-events-none disabled:opacity-50",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]",
    variant === "primary" && "bg-primary text-primary-fg hover:brightness-110 active:brightness-95",
    variant === "secondary" &&
      "border border-[var(--control-border)] bg-surface text-foreground hover:bg-raised active:bg-surface-raised",
    variant === "ghost" && "text-muted hover:bg-raised hover:text-foreground active:bg-surface-raised",
    variant === "danger" && "border border-danger/40 bg-danger-soft text-danger hover:bg-danger/15",
    size === "md" && "min-h-10 px-4 text-sm max-sm:min-h-11",
    size === "sm" && "min-h-9 px-3 text-[13px] max-sm:min-h-10",
    size === "icon" && "size-10 shrink-0 max-sm:size-11",
    className,
  );
}

interface ButtonProps extends ComponentProps<"button"> {
  variant?: Variant;
  size?: Size;
}

export function Button({ variant = "secondary", size = "md", className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonStyles(variant, size, className)} {...props} />;
}

interface IconButtonProps extends ComponentProps<"button"> {
  label: string;
  children: ReactNode;
  variant?: Variant;
}

export function IconButton({ label, children, variant = "ghost", className, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={buttonStyles(variant, "icon", className)}
      {...props}
    >
      {children}
    </button>
  );
}
