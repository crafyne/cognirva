"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, BookOpen, Cpu, FolderOpen, Paperclip, Square, X } from "lucide-react";
import { attachmentError, formatBytes, shouldSendOnEnter } from "@/lib/composer";
import { cn } from "@/lib/utils";
import { useDocuments } from "../knowledge/DocumentsProvider";
import { useLocale } from "../i18n/LocaleProvider";
import { useToast } from "../ui/Toast";
import { useWorkspace } from "./WorkspaceProvider";

type ModelChoice = "auto" | "fast" | "advanced" | "private";

export function Composer() {
  const {
    draft,
    setDraft,
    send,
    stop,
    running,
    attachments,
    addAttachment,
    removeAttachment,
    knowledgeEnabled,
    setKnowledgeEnabled,
    context,
    setContext,
  } = useWorkspace();
  const { docs } = useDocuments();
  const { t } = useLocale();
  const { toast } = useToast();
  const [model, setModel] = useState<ModelChoice>("auto");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const collections = Array.from(new Set(docs.map((doc) => doc.collection))).sort();

  useEffect(() => {
    const element = textareaRef.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, 200)}px`;
  }, [draft]);

  function onFiles(files: FileList | null) {
    if (!files) return;
    for (const file of Array.from(files)) {
      const problem = attachmentError(file.name, file.size);
      if (problem === "unsupported") {
        toast({ title: t("workspace.unsupportedFile"), tone: "warning" });
        continue;
      }
      if (problem === "too_large") {
        toast({ title: t("workspace.fileTooLarge"), tone: "warning" });
        continue;
      }
      addAttachment(file);
    }
  }

  return (
    <div className="glass-composer rounded-composer border px-2.5 pb-2 pt-2.5 shadow-[0_16px_42px_-28px_var(--shadow-color)] focus-within:border-[var(--focus-ring)]">
      {attachments.length > 0 ? (
        <ul className="mb-2 flex flex-wrap gap-1.5" aria-label={t("workspace.attachments")}>
          {attachments.map((file) => (
            <li
              key={file.id}
              className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2 py-1 text-[11px]"
            >
              <Paperclip aria-hidden="true" className="size-3 text-muted" />
              <span className="max-w-[180px] truncate">{file.name}</span>
              <span className="font-mono text-[10px] text-subtle">{formatBytes(file.size)}</span>
              <button
                type="button"
                onClick={() => removeAttachment(file.id)}
                aria-label={`${t("workspace.removeAttachment")}: ${file.name}`}
                className="-mr-1 inline-flex size-6 items-center justify-center rounded text-muted hover:bg-raised hover:text-foreground"
              >
                <X aria-hidden="true" className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <label htmlFor="workspace-composer" className="sr-only">
        {t("workspace.composerPlaceholder")}
      </label>
      <textarea
        ref={textareaRef}
        id="workspace-composer"
        rows={1}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (shouldSendOnEnter(event.key, event.shiftKey, event.nativeEvent.isComposing)) {
            event.preventDefault();
            if (!running) send();
          }
        }}
        placeholder={t("workspace.composerPlaceholder")}
        className="max-h-[200px] w-full resize-none bg-transparent px-1.5 py-1 text-[16px] leading-relaxed outline-none placeholder:text-muted sm:text-[14.5px]"
      />

      <div className="mt-1.5 flex flex-wrap items-center gap-1">
        <input
          ref={fileRef}
          type="file"
          multiple
          accept=".pdf,.docx,.txt,.md,.html,.csv"
          className="sr-only"
          aria-label={t("a11y.fileInput")}
          onChange={(event) => {
            onFiles(event.target.files);
            event.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          aria-label={t("workspace.attach")}
          title={t("workspace.attach")}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 text-[12px] text-muted hover:bg-raised hover:text-foreground max-sm:min-h-11"
        >
          <Paperclip aria-hidden="true" className="size-4" />
          <span className="hidden sm:inline">{t("workspace.attach")}</span>
        </button>

        <button
          type="button"
          onClick={() => setKnowledgeEnabled(!knowledgeEnabled)}
          aria-pressed={knowledgeEnabled}
          aria-label={t("workspace.knowledge")}
          className={cn(
            "inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 text-[12px] transition-colors max-sm:min-h-11",
            knowledgeEnabled ? "bg-accent-soft text-accent" : "text-muted hover:bg-raised hover:text-foreground",
          )}
        >
          <BookOpen aria-hidden="true" className="size-4" />
          <span className="hidden sm:inline">{t("workspace.knowledge")}</span>
          <span className="sr-only">{knowledgeEnabled ? t("status.active") : t("status.paused")}</span>
        </button>

        <label className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-1 text-[12px] text-muted hover:bg-raised max-sm:min-h-11">
          <FolderOpen aria-hidden="true" className="size-4" />
          <span className="sr-only">{t("workspace.context")}</span>
          <select
            value={context}
            onChange={(event) => setContext(event.target.value)}
            aria-label={t("workspace.context")}
            className="max-w-[132px] bg-transparent py-1 text-[12px] text-foreground outline-none"
          >
            <option value="all">{t("workspace.contextAll")}</option>
            {collections.map((collection) => (
              <option key={collection} value={collection}>
                {collection}
              </option>
            ))}
          </select>
        </label>

        <div className="ml-auto flex items-center gap-1">
          <label className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-1 text-[12px] text-muted hover:bg-raised max-sm:min-h-11">
            <Cpu aria-hidden="true" className="size-4" />
            <span className="sr-only">{t("workspace.model")}</span>
            <select
              value={model}
              onChange={(event) => {
                const next = event.target.value as ModelChoice;
                setModel(next);
                if (next === "private") {
                  toast({ title: t("workspace.model"), description: t("workspace.privateRoute") });
                }
              }}
              aria-label={t("workspace.model")}
              className="bg-transparent py-1 text-[12px] text-foreground outline-none"
            >
              <option value="auto">{t("workspace.auto")}</option>
              <option value="fast">{t("workspace.fast")}</option>
              <option value="advanced">{t("workspace.advanced")}</option>
              <option value="private">{t("workspace.private")}</option>
            </select>
          </label>

          {running ? (
            <button
              type="button"
              onClick={stop}
              aria-label={t("workspace.stop")}
              title={t("workspace.stop")}
              className="inline-flex size-9 items-center justify-center rounded-lg border border-danger/40 bg-danger-soft text-danger transition-colors hover:bg-danger/15 max-sm:size-11"
            >
              <Square aria-hidden="true" className="size-3.5 fill-current" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => send()}
              disabled={!draft.trim()}
              aria-label={t("workspace.send")}
              title={t("workspace.send")}
              className="inline-flex size-9 items-center justify-center rounded-lg bg-primary text-primary-fg transition-[filter] hover:brightness-110 disabled:opacity-40 max-sm:size-11"
            >
              <ArrowUp aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
