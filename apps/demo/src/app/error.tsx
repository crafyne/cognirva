"use client";

import Link from "next/link";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { Button, buttonStyles } from "@/components/ui/Button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useLocale();
  return (
    <main id="main" className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-[12px] text-danger">Error</p>
      <h1 className="mt-3 text-2xl font-semibold tracking-[-0.02em]">{t("errors.errorTitle")}</h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{t("errors.errorBody")}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button variant="primary" onClick={reset}>
          {t("common.retry")}
        </Button>
        <Link href="/workspace" className={buttonStyles("secondary")}>
          {t("nav.workspace")}
        </Link>
      </div>
    </main>
  );
}
