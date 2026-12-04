"use client";

import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export function PageContainer({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("h-full overflow-y-auto", className)}>
      <div className="mx-auto w-full max-w-[1180px] px-4 pb-20 pt-6 sm:px-6 lg:px-8">{children}</div>
    </div>
  );
}
