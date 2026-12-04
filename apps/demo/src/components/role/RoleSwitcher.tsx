"use client";

import { useRole } from "../role/RoleProvider";
import { useLocale } from "../i18n/LocaleProvider";
import { ROLES } from "../../lib/permissions";
import type { Role } from "../../lib/types";

export function RoleSwitcher() {
  const { role, setRole } = useRole();
  const { t } = useLocale();
  return (
    <label className="inline-flex items-center gap-1.5">
      <span className="hidden text-[11px] font-medium text-muted xl:inline">{t("topbar.role")}</span>
      <span className="sr-only">{t("topbar.role")}</span>
      <select
        value={role}
        onChange={(event) => setRole(event.target.value as Role)}
        className="min-h-10 max-w-[150px] rounded-md border border-transparent bg-transparent px-2 text-[12px] font-medium text-foreground hover:border-line hover:bg-raised focus-visible:border-line-strong max-sm:min-h-11 xl:max-w-[190px]"
      >
        {ROLES.map((value) => (
          <option key={value} value={value}>
            {t(`role.${value}`)}
          </option>
        ))}
      </select>
    </label>
  );
}
