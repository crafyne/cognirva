import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const localeMap = {
  id: "id-ID",
  en: "en-US",
  "zh-TW": "zh-TW",
} as const;

export function formatDate(
  value: string | number | Date,
  locale: keyof typeof localeMap,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" },
) {
  return new Intl.DateTimeFormat(localeMap[locale], options).format(new Date(value));
}

export function formatTime(value: string | number | Date, locale: keyof typeof localeMap) {
  return new Intl.DateTimeFormat(localeMap[locale], {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatNumber(value: number, locale: keyof typeof localeMap) {
  return new Intl.NumberFormat(localeMap[locale]).format(value);
}

export function newId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function initials(label: string) {
  return label
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
