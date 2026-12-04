"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { SidebarContent } from "./Sidebar";
import { useLocale } from "../i18n/LocaleProvider";
import { IconButton } from "../ui/Button";

export function MobileNav({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useLocale();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={t("a11y.mainNav")}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className="m-0 h-dvh max-h-dvh w-[86vw] max-w-[320px] rounded-none border-0 border-r border-line bg-surface p-0 text-foreground shadow-[24px_0_80px_-40px_var(--shadow-color)] lg:hidden"
    >
      <div className="relative h-full">
        <div className="absolute right-1 top-1 z-10">
          <IconButton label={t("a11y.closeDialog")} onClick={onClose}>
            <X aria-hidden="true" className="size-4" />
          </IconButton>
        </div>
        <SidebarContent collapsed={false} onNavigate={onClose} mobile />
      </div>
    </dialog>
  );
}
