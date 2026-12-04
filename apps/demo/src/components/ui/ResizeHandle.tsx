"use client";

import { useCallback, useRef } from "react";
import { clamp, cn } from "../../lib/utils";

interface ResizeHandleProps {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
  side: "left" | "right";
  className?: string;
}

export function ResizeHandle({ value, min, max, onChange, label, side, className }: ResizeHandleProps) {
  const drag = useRef<{ startX: number; startValue: number } | null>(null);

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = { startX: event.clientX, startValue: value };
    },
    [value],
  );

  const onPointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!drag.current) return;
      const delta = event.clientX - drag.current.startX;
      const next = side === "right" ? drag.current.startValue + delta : drag.current.startValue - delta;
      onChange(clamp(Math.round(next), min, max));
    },
    [max, min, onChange, side],
  );

  const stop = useCallback(() => {
    drag.current = null;
  }, []);

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={stop}
      onPointerCancel={stop}
      onKeyDown={(event) => {
        const step = event.shiftKey ? 32 : 12;
        let next = value;
        if (event.key === "ArrowLeft") next = value - step;
        else if (event.key === "ArrowRight") next = value + step;
        else if (event.key === "Home") next = min;
        else if (event.key === "End") next = max;
        else return;
        event.preventDefault();
        onChange(clamp(next, min, max));
      }}
      className={cn(
        "group relative hidden w-1.5 shrink-0 cursor-col-resize touch-none lg:block",
        className,
      )}
    >
      <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[var(--line)] transition-colors group-hover:bg-accent group-focus-visible:bg-accent" />
    </div>
  );
}
