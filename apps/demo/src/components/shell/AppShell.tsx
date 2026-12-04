"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { canSeeNav } from "../../lib/permissions";
import { SkipLink } from "../a11y/SkipLink";
import { CommandPalette } from "../command/CommandPalette";
import { DocumentLanguage } from "../i18n/DocumentLanguage";
import { useLocale } from "../i18n/LocaleProvider";
import { useRole } from "../role/RoleProvider";
import { ResizeHandle } from "../ui/ResizeHandle";
import { useWorkspace } from "../workspace/WorkspaceProvider";
import { MobileNav } from "./MobileNav";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

const WIDTH_KEY = "cognirva.sidebarWidth";
const COLLAPSED_KEY = "cognirva.sidebarCollapsed";

export function AppShell({ children }: { children: ReactNode }) {
  const [width, setWidth] = useState(268);
  const [collapsed, setCollapsed] = useState(false);
  const [ready, setReady] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { role } = useRole();
  const { locale } = useLocale();
  const { newSession } = useWorkspace();
  const router = useRouter();

  useEffect(() => {
    try {
      const storedWidth = Number(window.localStorage.getItem(WIDTH_KEY));
      if (Number.isFinite(storedWidth) && storedWidth >= 232 && storedWidth <= 320) {
        setWidth(storedWidth);
      }
      setCollapsed(window.localStorage.getItem(COLLAPSED_KEY) === "true");
    } catch {
      // Defaults are fine.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(WIDTH_KEY, String(width));
      window.localStorage.setItem(COLLAPSED_KEY, String(collapsed));
    } catch {
      // Ignore storage failures.
    }
  }, [width, collapsed, ready]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const modifier = event.metaKey || event.ctrlKey;
      if (!modifier) return;
      if (event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((current) => !current);
        return;
      }
      if (event.shiftKey && event.key.toLowerCase() === "o") {
        if (!canSeeNav(role, "workspace")) return;
        event.preventDefault();
        newSession();
        router.push("/workspace");
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [newSession, role, router]);

  return (
    <div className="flex h-dvh w-full overflow-hidden">
      <DocumentLanguage lang={locale} />
      <SkipLink />
      <Sidebar width={width} collapsed={collapsed} onToggleCollapse={() => setCollapsed((current) => !current)} />
      {!collapsed ? (
        <ResizeHandle
          value={width}
          min={232}
          max={320}
          onChange={setWidth}
          label="Resize sidebar"
          side="right"
        />
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setMobileOpen(true)} onPalette={() => setPaletteOpen(true)} />
        <main id="main" className="min-h-0 flex-1 overflow-hidden">
          {children}
        </main>
      </div>
      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
