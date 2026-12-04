import { describe, expect, it } from "vitest";
import { dictionaries } from "./i18n";
import type { Locale } from "./types";

const locales: Locale[] = ["id", "en", "zh-TW"];

describe("translations", () => {
  it("has the same keys in every locale", () => {
    const enKeys = Object.keys(dictionaries.en).sort();
    for (const locale of locales) {
      expect(Object.keys(dictionaries[locale]).sort()).toEqual(enKeys);
    }
  });

  it("contains no em dash in interface copy", () => {
    for (const locale of locales) {
      for (const [key, value] of Object.entries(dictionaries[locale])) {
        expect(value, `${locale} ${key}`).not.toContain("—");
        expect(value, `${locale} ${key}`).not.toContain("--");
      }
    }
  });

  it("has no empty values", () => {
    for (const locale of locales) {
      for (const [key, value] of Object.entries(dictionaries[locale])) {
        expect(value.trim().length, `${locale} ${key}`).toBeGreaterThan(0);
      }
    }
  });
});
