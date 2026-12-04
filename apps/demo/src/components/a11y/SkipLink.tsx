"use client";

import { useLocale } from "../i18n/LocaleProvider";

function LocalizedSkipLink() {
  const { t } = useLocale();
  return (
    <a href="#main" className="skip-link">
      {t("a11y.skip")}
    </a>
  );
}

export function SkipLink({ label }: { label?: string }) {
  if (label) {
    return (
      <a href="#main" className="skip-link">
        {label}
      </a>
    );
  }

  return <LocalizedSkipLink />;
}
