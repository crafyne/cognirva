import {
  Activity,
  Blocks,
  BookOpen,
  ChartColumn,
  MessageSquare,
  Search,
  Settings,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import type { NavKey } from "./permissions";

export interface NavItem {
  key: NavKey;
  href: string;
  icon: LucideIcon;
  group: "work" | "manage";
}

export const navItems: NavItem[] = [
  { key: "workspace", href: "/workspace", icon: MessageSquare, group: "work" },
  { key: "search", href: "/search", icon: Search, group: "work" },
  { key: "activity", href: "/activity", icon: Activity, group: "work" },
  { key: "knowledge", href: "/knowledge", icon: BookOpen, group: "manage" },
  { key: "studio", href: "/studio", icon: Blocks, group: "manage" },
  { key: "shield", href: "/shield", icon: ShieldCheck, group: "manage" },
  { key: "insights", href: "/insights", icon: ChartColumn, group: "manage" },
];

export const settingsNavItem: NavItem = {
  key: "settings",
  href: "/settings",
  icon: Settings,
  group: "manage",
};

export const sidebarProjects = [
  { id: "company", label: "Company policies", collection: "Company policies" },
  { id: "manufacturing", label: "Manufacturing", collection: "Manufacturing" },
  { id: "it", label: "IT operations", collection: "IT operations" },
];
