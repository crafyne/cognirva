"use client";

import { usePathname } from "next/navigation";
import { Menu, Search } from "lucide-react";
import { useLocale } from "../i18n/LocaleProvider";
import { LocaleSwitcher } from "../i18n/LocaleSwitcher";
import { RoleSwitcher } from "../role/RoleSwitcher";
import { ThemeSwitcher } from "../theme/ThemeSwitcher";
import { IconButton } from "../ui/Button";
import { DemoBadge, Kbd } from "../ui/Misc";
import type { MessageKey } from "../../lib/i18n";

const routeLabels: Record<string, MessageKey> = {
  "/workspace": "nav.workspace",
  "/search": "nav.search",
  "/knowledge": "nav.knowledge",
  "/studio": "nav.studio",
  "/shield": "nav.shield",
  "/insights": "nav.insights",
  "/activity": "nav.activity",
  "/settings": "nav.settings",
};

export function Topbar({ onMenu, onPalette }: { onMenu: () => void; onPalette: () => void }) {
  const pathname = usePathname();
  const { t } = useLocale();
  const root = `/${pathname.split("/").filter(Boolean)[0] ?? "workspace"}`;
  const labelKey = routeLabels[root] ?? "nav.workspace";

  return (
    <header className="flex h-[52px] shrink-0 items-center gap-2 border-b border-line bg-canvas px-2 sm:px-4">
      <IconButton label={t("a11y.menu")} onClick={onMenu} className="lg:hidden" aria-expanded={false}>
        <Menu aria-hidden="true" className="size-5" />
      </IconButton>

      <div className="flex min-w-0 items-center gap-2">
        <span className="hidden text-[12px] text-subtle sm:inline">cognirva.</span>
        <span className="hidden text-[12px] text-subtle sm:inline" aria-hidden="true">
          /
        </span>
        <span className="truncate text-[13px] font-medium">{t(labelKey)}</span>
        <span className="hidden md:inline-flex">
          <DemoBadge label={t("common.simulated")} />
        </span>
      </div>

      <div className="ml-auto flex items-center gap-0.5">
        <button
          type="button"
          onClick={onPalette}
          aria-label={t("topbar.search")}
          aria-keyshortcuts="Meta+K Control+K"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-transparent px-2 text-[12px] text-muted transition-colors hover:border-line hover:bg-raised hover:text-foreground max-sm:min-h-11"
        >
          <Search aria-hidden="true" className="size-4" />
          <span className="hidden md:inline">{t("topbar.search")}</span>
          <span className="hidden md:inline-flex">
            <Kbd>⌘K</Kbd>
          </span>
        </button>
        <span className="mx-1 hidden h-5 w-px bg-[var(--line)] sm:inline" aria-hidden="true" />
        <div className="hidden md:block">
          <RoleSwitcher />
        </div>
        <LocaleSwitcher />
        <ThemeSwitcher />
      </div>
    </header>
  );
}
