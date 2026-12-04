"use client";

import { useEffect, useState } from "react";
import { PanelRight, Pencil, Trash2 } from "lucide-react";
import { can } from "@/lib/permissions";
import { visibleDocuments } from "@/lib/search";
import { useDocuments } from "@/components/knowledge/DocumentsProvider";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { useRole } from "@/components/role/RoleProvider";
import { Button, IconButton } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { TextField } from "@/components/ui/Field";
import { DemoBadge } from "@/components/ui/Misc";
import { AccessDenied } from "@/components/ui/States";
import { Composer } from "@/components/workspace/Composer";
import { MessageList } from "@/components/workspace/MessageList";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import { InspectorSheet, WorkspaceAside } from "@/components/workspace/WorkspaceInspector";

const INSPECTOR_KEY = "cognirva.inspectorOpen";
const INSPECTOR_WIDTH = "cognirva.inspectorWidth";

export default function WorkspacePage() {
  const { role } = useRole();
  const { t } = useLocale();
  const { docs } = useDocuments();
  const { activeSession, activeId, renameSession, deleteSession, send, previewDocId } = useWorkspace();

  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [inspectorWidth, setInspectorWidth] = useState(336);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setInspectorOpen(window.localStorage.getItem(INSPECTOR_KEY) !== "false");
      const stored = Number(window.localStorage.getItem(INSPECTOR_WIDTH));
      if (Number.isFinite(stored) && stored >= 300 && stored <= 420) setInspectorWidth(stored);
    } catch {
      // Defaults are fine.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(INSPECTOR_KEY, String(inspectorOpen));
      window.localStorage.setItem(INSPECTOR_WIDTH, String(inspectorWidth));
    } catch {
      // Ignore storage failures.
    }
  }, [inspectorOpen, inspectorWidth, ready]);

  useEffect(() => {
    if (!previewDocId) return;
    if (window.matchMedia("(min-width: 1280px)").matches) setInspectorOpen(true);
    else setSheetOpen(true);
  }, [previewDocId]);

  const allowed = can(role, "chat");

  if (!allowed) {
    return (
      <div className="h-full overflow-y-auto">
        <AccessDenied
          title={t("errors.accessTitle")}
          body={t("errors.accessBody")}
          action={{ href: "/insights", label: t("nav.insights") }}
        />
      </div>
    );
  }

  const authorizedCount = visibleDocuments(role, docs).length;
  const messages = activeSession?.messages ?? [];
  const suggestions = [
    t("workspace.suggestion1"),
    t("workspace.suggestion2"),
    t("workspace.suggestion3"),
  ];

  function openRename() {
    setTitle(activeSession?.title ?? "");
    setRenameOpen(true);
  }

  return (
    <div className="flex h-full min-h-0">
      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[52px] shrink-0 items-center border-b border-line px-3 sm:px-5">
          <div className="mx-auto flex w-full max-w-[980px] items-center gap-2">
            <h1 className="min-w-0 truncate text-[14px] font-semibold">{activeSession?.title ?? t("workspace.untitled")}</h1>
            <span className="hidden sm:inline-flex">
              <DemoBadge label={t("common.simulated")} />
            </span>
            <div className="ml-auto flex items-center gap-0.5">
              <IconButton label={t("workspace.rename")} onClick={openRename}>
                <Pencil aria-hidden="true" className="size-4" />
              </IconButton>
              <IconButton label={t("common.delete")} onClick={() => setDeleteOpen(true)}>
                <Trash2 aria-hidden="true" className="size-4" />
              </IconButton>
              <span className="mx-1 h-5 w-px bg-[var(--line)]" aria-hidden="true" />
              <IconButton
                label={t("topbar.inspector")}
                onClick={() => setInspectorOpen((current) => !current)}
                aria-expanded={inspectorOpen}
                className="hidden xl:inline-flex"
              >
                <PanelRight aria-hidden="true" className="size-4" />
              </IconButton>
              <IconButton
                label={t("a11y.inspector")}
                onClick={() => setSheetOpen(true)}
                aria-expanded={sheetOpen}
                className="xl:hidden"
              >
                <PanelRight aria-hidden="true" className="size-4" />
              </IconButton>
            </div>
          </div>
        </header>

        <div className="min-h-0 flex-1">
          {messages.length === 0 ? (
            <div className="h-full overflow-y-auto">
              <div className="mx-auto flex min-h-full w-full max-w-[780px] flex-col justify-center px-5 py-10 text-center sm:py-16">
                <p className="text-[11px] font-medium text-subtle">{t("nav.demo")}</p>
                <h2 className="mt-2 text-[26px] font-semibold leading-tight tracking-[-0.025em] sm:text-[30px]">
                  {t("workspace.emptyTitle")}
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{t("workspace.emptySubtitle")}</p>
                <div className="mx-auto mt-7 grid w-full max-w-[560px] gap-2">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => send(suggestion)}
                      className="rounded-lg border border-line bg-surface px-4 py-3 text-left text-[13px] text-foreground transition-colors hover:border-line-strong hover:bg-[var(--code-bg)]"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
                <p className="mx-auto mt-7 max-w-md text-[11px] leading-relaxed text-subtle">{t("workspace.demoBanner")}</p>
              </div>
            </div>
          ) : (
            <MessageList />
          )}
        </div>

        <div className="shrink-0 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 sm:px-6">
          <div className="mx-auto max-w-[900px]">
            <Composer />
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1 text-[10.5px] text-subtle">
              <span>{t("workspace.authorizedDocs", { count: authorizedCount })}</span>
              <span className="hidden sm:inline">{t("workspace.modelNote")}</span>
            </div>
          </div>
        </div>
      </section>

      <WorkspaceAside
        open={inspectorOpen}
        width={inspectorWidth}
        onWidth={setInspectorWidth}
        onClose={() => setInspectorOpen(false)}
      />
      <InspectorSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />

      <Dialog
        open={renameOpen}
        onClose={() => setRenameOpen(false)}
        title={t("workspace.renameTitle")}
        footer={
          <>
            <Button variant="ghost" onClick={() => setRenameOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (activeId) renameSession(activeId, title);
                setRenameOpen(false);
              }}
            >
              {t("common.save")}
            </Button>
          </>
        }
      >
        <TextField
          label={t("workspace.renameLabel")}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          autoFocus
          maxLength={80}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              if (activeId) renameSession(activeId, title);
              setRenameOpen(false);
            }
          }}
        />
      </Dialog>

      <Dialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={t("workspace.deleteTitle")}
        description={t("workspace.deleteBody")}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (activeId) deleteSession(activeId);
                setDeleteOpen(false);
              }}
            >
              {t("common.delete")}
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">{activeSession?.title}</p>
      </Dialog>
    </div>
  );
}
