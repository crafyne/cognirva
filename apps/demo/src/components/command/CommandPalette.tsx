"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, Plus, Search, Sun, type LucideIcon } from "lucide-react";
import { canSeeNav } from "../../lib/permissions";
import { navItems } from "../../lib/navigation";
import { cn } from "../../lib/utils";
import { useLocale } from "../i18n/LocaleProvider";
import { useRole } from "../role/RoleProvider";
import { useTheme } from "../theme/ThemeProvider";
import { useWorkspace } from "../workspace/WorkspaceProvider";
import { Kbd } from "../ui/Misc";

interface PaletteItem {
  id: string;
  label: string;
  group: "pages" | "actions" | "sessions";
  icon: LucideIcon;
  hint?: string;
  run: () => void;
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const { t } = useLocale();
  const { role } = useRole();
  const { mode, setMode } = useTheme();
  const { sessions, setActive: setActiveSession, newSession } = useWorkspace();
  const router = useRouter();

  const items = useMemo<PaletteItem[]>(() => {
    const pages = navItems
      .filter((item) => canSeeNav(role, item.key))
      .map<PaletteItem>((item) => ({
        id: `page-${item.key}`,
        label: t(`nav.${item.key}`),
        group: "pages",
        icon: item.icon,
        run: () => router.push(item.href),
      }));

    const actions: PaletteItem[] = [
      {
        id: "action-theme",
        label: t("palette.toggleTheme"),
        group: "actions",
        icon: Sun,
        run: () => setMode(mode === "dark" ? "light" : "dark"),
      },
    ];

    if (canSeeNav(role, "workspace")) {
      actions.unshift({
        id: "action-new-session",
        label: t("nav.newSession"),
        group: "actions",
        icon: Plus,
        run: () => {
          newSession();
          router.push("/workspace");
        },
      });
    }

    const sessionItems: PaletteItem[] = canSeeNav(role, "workspace")
      ? sessions.slice(0, 5).map((session) => ({
          id: `session-${session.id}`,
          label: session.title,
          group: "sessions",
          icon: MessageSquare,
          hint: t("nav.workspace"),
          run: () => {
            setActiveSession(session.id);
            router.push("/workspace");
          },
        }))
      : [];

    return [...pages, ...actions, ...sessionItems];
  }, [mode, newSession, role, router, sessions, setActiveSession, setMode, t]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return items;
    return items.filter((item) => `${item.label} ${item.hint ?? ""}`.toLowerCase().includes(term));
  }, [items, query]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      setQuery("");
      setActive(0);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    list.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, filtered]);

  const groups: Array<{ key: PaletteItem["group"]; label: string }> = [
    { key: "pages", label: t("palette.pages") },
    { key: "actions", label: t("palette.actions") },
    { key: "sessions", label: t("palette.sessions") },
  ];

  return (
    <dialog
      ref={dialogRef}
      aria-label={t("a11y.commandInput")}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      className="m-auto mt-[10vh] w-[min(92vw,620px)] max-h-[84dvh] rounded-dialog border border-line bg-surface p-0 text-foreground shadow-[0_30px_90px_-30px_var(--shadow-color)]"
    >
      <div className="flex items-center gap-2 border-b border-line px-3 focus-within:border-[var(--focus-ring)] focus-within:ring-2 focus-within:ring-inset focus-within:ring-[var(--focus-ring)]">
        <Search aria-hidden="true" className="size-4 shrink-0 text-muted" />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActive((current) => (filtered.length === 0 ? 0 : (current + 1) % filtered.length));
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setActive((current) => (filtered.length === 0 ? 0 : (current - 1 + filtered.length) % filtered.length));
            } else if (event.key === "Enter") {
              event.preventDefault();
              filtered[active]?.run();
              onClose();
            }
          }}
          placeholder={t("a11y.commandInput")}
          aria-label={t("a11y.commandInput")}
          className="min-h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted focus-visible:outline-none"
        />
        <Kbd>Esc</Kbd>
      </div>

      <div ref={listRef} className="max-h-[64dvh] overflow-y-auto p-2">
        {filtered.length === 0 ? (
          <p className="px-3 py-8 text-center text-sm text-muted">{t("palette.empty")}</p>
        ) : (
          groups.map((group) => {
            const groupItems = filtered.filter((item) => item.group === group.key);
            if (groupItems.length === 0) return null;
            return (
              <div key={group.key} className="mb-2 last:mb-0">
                <p className="px-2 pb-1 pt-2 text-[11px] font-medium text-subtle">{group.label}</p>
                <div role="group" aria-label={group.label}>
                  {groupItems.map((item) => {
                    const index = filtered.indexOf(item);
                    const selected = index === active;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-index={index}
                        onClick={() => {
                          item.run();
                          onClose();
                        }}
                        onMouseEnter={() => setActive(index)}
                        className={cn(
                          "flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] transition-colors max-sm:min-h-11",
                          selected ? "bg-raised text-foreground" : "text-muted hover:bg-raised/70 hover:text-foreground",
                        )}
                      >
                        <Icon aria-hidden="true" className={cn("size-4 shrink-0", selected ? "text-accent" : "text-subtle")} />
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        {item.hint ? <span className="text-[11px] text-subtle">{item.hint}</span> : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line px-3 py-2 text-[11px] text-muted">
        <span className="inline-flex items-center gap-1">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd>
          {t("palette.navigate")}
        </span>
        <span className="inline-flex items-center gap-1">
          <Kbd>Enter</Kbd>
          {t("common.open")}
        </span>
        <span className="inline-flex items-center gap-1">
          <Kbd>Esc</Kbd>
          {t("common.close")}
        </span>
      </div>
    </dialog>
  );
}
