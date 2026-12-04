"use client";

import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import type { MessageKey } from "../../lib/i18n";
import { useTheme, type ThemeMode } from "./ThemeProvider";
import { useLocale } from "../i18n/LocaleProvider";
import { IconButton } from "../ui/Button";

const themeKeys: Record<ThemeMode, MessageKey> = {
  light: "theme.light",
  dark: "theme.dark",
  system: "theme.system",
};

export function ThemeSwitcher() {
  const { mode, setMode } = useTheme();
  const { t } = useLocale();
  const next: ThemeMode = mode === "light" ? "dark" : mode === "dark" ? "system" : "light";
  const Icon: LucideIcon = mode === "system" ? Monitor : mode === "dark" ? Moon : Sun;

  return (
    <IconButton label={`${t("topbar.theme")}: ${t(themeKeys[mode])}`} onClick={() => setMode(next)} className="text-muted">
      <Icon aria-hidden="true" className="size-[18px]" />
    </IconButton>
  );
}
