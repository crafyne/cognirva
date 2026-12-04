"use client";

import { useLocale } from "../i18n/LocaleProvider";
import type { Locale } from "../../lib/types";

const options: Array<{ value: Locale; label: string }> = [
  { value: "id", label: "ID" },
  { value: "en", label: "EN" },
  { value: "zh-TW", label: "繁中" },
];

export function LocaleSwitcher() {
  const { locale, setLocale, t } = useLocale();
  return (
    <label className="inline-flex items-center">
      <span className="sr-only">{t("topbar.language")}</span>
      <select
        value={locale}
        onChange={(event) => setLocale(event.target.value as Locale)}
        className="min-h-10 rounded-md border border-transparent bg-transparent px-2 text-[12px] font-medium text-muted hover:border-line hover:bg-raised focus-visible:border-line-strong max-sm:min-h-11"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
