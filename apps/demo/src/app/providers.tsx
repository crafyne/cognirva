"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "../components/theme/ThemeProvider";
import { LocaleProvider } from "../components/i18n/LocaleProvider";
import { RoleProvider } from "../components/role/RoleProvider";
import { ToastProvider } from "../components/ui/Toast";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <LocaleProvider>
        <RoleProvider>
          <ToastProvider>{children}</ToastProvider>
        </RoleProvider>
      </LocaleProvider>
    </ThemeProvider>
  );
}
