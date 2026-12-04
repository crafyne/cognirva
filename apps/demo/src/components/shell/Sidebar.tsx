"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Folder, PanelLeftClose, PanelLeftOpen, Plus } from "lucide-react";
import type { NavItem } from "../../lib/navigation";
import { navItems, sidebarProjects } from "../../lib/navigation";
import { canSeeNav, ROLES } from "../../lib/permissions";
import type { Role } from "../../lib/types";
import { cn } from "../../lib/utils";
import { useLocale } from "../i18n/LocaleProvider";
import { useRole } from "../role/RoleProvider";
import { useWorkspace } from "../workspace/WorkspaceProvider";
import { Avatar } from "../ui/Misc";
import { buttonStyles } from "../ui/Button";

function NavLink({
  item,
  collapsed,
  onNavigate,
}: {
  item: NavItem;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { t } = useLocale();
  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
  const label = t(`nav.${item.key}`);
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-label={collapsed ? label : undefined}
      aria-current={active ? "page" : undefined}
      title={collapsed ? label : undefined}
      className={cn(
        "group flex min-h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors max-lg:min-h-11",
        collapsed && "justify-center px-0",
        active
          ? "bg-raised text-foreground"
          : "text-muted hover:bg-raised/70 hover:text-foreground",
      )}
    >
      <Icon aria-hidden="true" className={cn("size-[17px] shrink-0", active ? "text-accent" : "text-subtle")} />
      {collapsed ? null : <span className="truncate">{label}</span>}
      {active && collapsed ? <span className="sr-only">{t("a11y.currentPage")}</span> : null}
    </Link>
  );
}

export function SidebarContent({
  collapsed,
  onNavigate,
  onToggleCollapse,
  mobile = false,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
  onToggleCollapse?: () => void;
  mobile?: boolean;
}) {
  const { t } = useLocale();
  const { role, setRole } = useRole();
  const { sessions, activeId, setActive, newSession } = useWorkspace();
  const router = useRouter();
  const pathname = usePathname();

  const visible = navItems.filter((item) => canSeeNav(role, item.key));
  const work = visible.filter((item) => item.group === "work");
  const manage = visible.filter((item) => item.group === "manage");
  const recent = sessions.slice(0, 5);

  function openSession(id: string) {
    setActive(id);
    router.push("/workspace");
    onNavigate?.();
  }

  function startSession() {
    newSession();
    router.push("/workspace");
    onNavigate?.();
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className={cn("flex h-[52px] shrink-0 items-center border-b border-[var(--glass-border)] px-3", collapsed && "justify-center px-0")}>
        <Link
          href="/workspace"
          onClick={onNavigate}
          className="truncate text-[15px] font-semibold tracking-[-0.02em]"
          aria-label="Cognirva"
        >
          {collapsed ? "c." : "cognirva."}
        </Link>
      </div>

      <div className={cn("shrink-0 px-2 pt-3", collapsed && "px-1.5")}>
        {canSeeNav(role, "workspace") ? (
          <button
            type="button"
            onClick={startSession}
            className={cn(
              buttonStyles("secondary", collapsed ? "icon" : "md", "w-full justify-start gap-2 border-line bg-surface/70"),
              collapsed && "justify-center",
            )}
            aria-label={collapsed ? t("nav.newSession") : undefined}
            title={collapsed ? t("nav.newSession") : undefined}
          >
            <Plus aria-hidden="true" className="size-4" />
            {collapsed ? null : <span>{t("nav.newSession")}</span>}
          </button>
        ) : null}
      </div>

      <nav aria-label={t("a11y.mainNav")} className="mt-3 min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        {work.length > 0 ? (
          <div className="space-y-0.5">
            {!collapsed ? (
              <p className="px-2.5 pb-1 pt-1 text-[11px] font-medium text-subtle">{t("nav.groupWork")}</p>
            ) : null}
            {work.map((item) => (
              <NavLink key={item.key} item={item} collapsed={collapsed} onNavigate={onNavigate} />
            ))}
          </div>
        ) : null}

        {manage.length > 0 ? (
          <div className="mt-4 space-y-0.5">
            {!collapsed ? (
              <p className="px-2.5 pb-1 pt-1 text-[11px] font-medium text-subtle">{t("nav.groupManage")}</p>
            ) : null}
            {manage.map((item) => (
              <NavLink key={item.key} item={item} collapsed={collapsed} onNavigate={onNavigate} />
            ))}
          </div>
        ) : null}

        {!collapsed && !mobile && canSeeNav(role, "knowledge") ? (
          <div className="mt-4 space-y-0.5">
            <p className="px-2.5 pb-1 pt-1 text-[11px] font-medium text-subtle">{t("nav.projects")}</p>
            {sidebarProjects.map((project) => (
              <Link
                key={project.id}
                href={`/knowledge?collection=${encodeURIComponent(project.collection)}`}
                onClick={onNavigate}
                className="flex min-h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] text-muted transition-colors hover:bg-raised/70 hover:text-foreground max-lg:min-h-11"
              >
                <Folder aria-hidden="true" className="size-[16px] shrink-0 text-subtle" />
                <span className="truncate">{project.label}</span>
              </Link>
            ))}
          </div>
        ) : null}

        {!collapsed && recent.length > 0 && canSeeNav(role, "workspace") ? (
          <div className="mt-4 space-y-0.5">
            <p className="px-2.5 pb-1 pt-1 text-[11px] font-medium text-subtle">{t("nav.recent")}</p>
            {recent.map((session) => {
              const active = session.id === activeId && pathname.startsWith("/workspace");
              return (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => openSession(session.id)}
                  className={cn(
                    "flex min-h-9 w-full items-center gap-2 rounded-lg px-2.5 text-left text-[13px] transition-colors max-lg:min-h-11",
                    active ? "bg-raised text-foreground" : "text-muted hover:bg-raised/70 hover:text-foreground",
                  )}
                >
                  <span className={cn("size-1.5 shrink-0 rounded-full", active ? "bg-accent" : "bg-transparent")} aria-hidden="true" />
                  <span className="truncate">{session.title}</span>
                </button>
              );
            })}
          </div>
        ) : null}
      </nav>

      <div className={cn("shrink-0 border-t border-[var(--glass-border)] p-2", collapsed && "px-1.5")}>
        {mobile ? (
          <label className="mb-2 block">
            <span className="mb-1 block text-[10px] font-medium text-subtle">{t("topbar.role")}</span>
            <select
              value={role}
              onChange={(event) => setRole(event.target.value as Role)}
              className="control min-h-10 w-full text-[12px]"
              aria-label={t("topbar.role")}
            >
              {ROLES.map((value) => (
                <option key={value} value={value}>
                  {t(`role.${value}`)}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {!collapsed ? (
          <div className="mb-2 rounded-lg border border-line bg-surface/50 px-2.5 py-2">
            <p className="text-[10px] font-medium text-subtle">{t("common.simulated")}</p>
            <p className="mt-0.5 text-[11px] leading-snug text-muted">{t("nav.demo")}</p>
          </div>
        ) : null}
        <div className={cn("flex items-center gap-2", collapsed && "flex-col")}>
          <Link
            href="/settings"
            onClick={onNavigate}
            className={cn(
              "flex min-h-9 min-w-0 flex-1 items-center gap-2 rounded-lg px-1.5 py-1 text-left hover:bg-raised max-lg:min-h-11",
              collapsed && "flex-none justify-center",
            )}
            aria-label={t("nav.settings")}
            title={collapsed ? t("nav.settings") : undefined}
          >
            <Avatar name={t(`role.${role}`)} />
            {collapsed ? null : (
              <span className="min-w-0">
                <span className="block truncate text-[12px] font-medium">{t(`role.${role}`)}</span>
                <span className="block truncate text-[11px] text-muted">{t("nav.settings")}</span>
              </span>
            )}
          </Link>
          {onToggleCollapse ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              className={buttonStyles("ghost", "icon", "hidden lg:inline-flex")}
              aria-label={collapsed ? t("nav.expand") : t("nav.collapse")}
              title={collapsed ? t("nav.expand") : t("nav.collapse")}
              aria-expanded={!collapsed}
            >
              {collapsed ? (
                <PanelLeftOpen aria-hidden="true" className="size-4" />
              ) : (
                <PanelLeftClose aria-hidden="true" className="size-4" />
              )}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function Sidebar({ width, collapsed, onToggleCollapse }: { width: number; collapsed: boolean; onToggleCollapse: () => void }) {
  return (
    <aside
      className="glass-sidebar hidden h-dvh shrink-0 border-r lg:block"
      style={{ width: collapsed ? 68 : width }}
    >
      <SidebarContent collapsed={collapsed} onToggleCollapse={onToggleCollapse} />
    </aside>
  );
}
