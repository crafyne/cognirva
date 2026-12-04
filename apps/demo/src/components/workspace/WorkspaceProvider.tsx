"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { buildAnswer } from "../../lib/answer";
import { can } from "../../lib/permissions";
import type { ActivityEvent, ActivityKind, ActivityState, ChatMessage, Session } from "../../lib/types";
import { newId } from "../../lib/utils";
import { useDocuments } from "../knowledge/DocumentsProvider";
import { useLocale } from "../i18n/LocaleProvider";
import { useRole } from "../role/RoleProvider";
import { useToast } from "../ui/Toast";
import { initialSessions } from "../../lib/data/sessions";

export interface Attachment {
  id: string;
  name: string;
  size: number;
}

export type InspectorTab = "activity" | "sources" | "preview";

interface WorkspaceContextValue {
  sessions: Session[];
  activeId: string;
  activeSession: Session | undefined;
  draft: string;
  setDraft: (value: string) => void;
  hydrated: boolean;
  running: boolean;
  activities: ActivityEvent[];
  attachments: Attachment[];
  addAttachment: (file: File) => void;
  removeAttachment: (id: string) => void;
  inspectorTab: InspectorTab;
  setInspectorTab: (tab: InspectorTab) => void;
  previewDocId: string | null;
  openPreview: (docId: string) => void;
  closePreview: () => void;
  knowledgeEnabled: boolean;
  setKnowledgeEnabled: (value: boolean) => void;
  context: string;
  setContext: (value: string) => void;
  newSession: () => void;
  setActive: (id: string) => void;
  renameSession: (id: string, title: string) => void;
  deleteSession: (id: string) => void;
  send: (text?: string) => void;
  stop: () => void;
  retry: (messageId: string) => void;
  feedback: (helpful: boolean) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);
const STORAGE_KEY = "cognirva.workspace.v1";

interface StoredWorkspace {
  sessions: Session[];
  activeId: string;
  draft: string;
}

function makeSession(title: string): Session {
  const now = Date.now();
  return { id: newId("ses"), title, createdAt: now, updatedAt: now, messages: [] };
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { docs } = useDocuments();
  const { locale, t } = useLocale();
  const { role } = useRole();
  const { toast } = useToast();

  const [sessions, setSessions] = useState<Session[]>(initialSessions);
  const [activeId, setActiveId] = useState(initialSessions[0].id);
  const [draft, setDraftState] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [running, setRunning] = useState<Record<string, boolean>>({});
  const [activities, setActivities] = useState<Record<string, ActivityEvent[]>>({});
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("activity");
  const [previewDocId, setPreviewDocId] = useState<string | null>(null);
  const [knowledgeEnabled, setKnowledgeEnabled] = useState(true);
  const [context, setContext] = useState("all");

  const timers = useRef<Map<string, Set<number>>>(new Map());
  const docsRef = useRef(docs);
  const roleRef = useRef(role);
  const localeRef = useRef(locale);
  const knowledgeRef = useRef(knowledgeEnabled);
  const contextRef = useRef(context);

  useEffect(() => {
    docsRef.current = docs;
  }, [docs]);
  useEffect(() => {
    roleRef.current = role;
  }, [role]);
  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);
  useEffect(() => {
    knowledgeRef.current = knowledgeEnabled;
  }, [knowledgeEnabled]);
  useEffect(() => {
    contextRef.current = context;
  }, [context]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const stored = JSON.parse(raw) as StoredWorkspace;
        if (Array.isArray(stored.sessions) && stored.sessions.length > 0) {
          const normalized = stored.sessions.map((session) => ({
            ...session,
            messages: session.messages.map((message) =>
              message.status === "streaming" ? { ...message, status: "cancelled" as const } : message,
            ),
          }));
          setSessions(normalized);
          setActiveId(
            stored.activeId && normalized.some((session) => session.id === stored.activeId)
              ? stored.activeId
              : normalized[0].id,
          );
          setDraftState(stored.draft ?? "");
        }
      }
    } catch {
      // Keep the fixture workspace when local state is unreadable.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ sessions, activeId, draft }));
      } catch {
        // Ignore storage failures.
      }
    }, 500);
    return () => window.clearTimeout(timer);
  }, [sessions, activeId, draft, hydrated]);

  const clearTimers = useCallback((sessionId: string) => {
    const set = timers.current.get(sessionId);
    if (!set) return;
    for (const id of set) window.clearTimeout(id);
    set.clear();
  }, []);

  useEffect(() => {
    const map = timers.current;
    return () => {
      for (const set of map.values()) {
        for (const id of set) window.clearTimeout(id);
      }
      map.clear();
    };
  }, []);

  const later = useCallback((sessionId: string, fn: () => void, delay: number) => {
    const id = window.setTimeout(() => {
      timers.current.get(sessionId)?.delete(id);
      fn();
    }, delay);
    const set = timers.current.get(sessionId) ?? new Set<number>();
    set.add(id);
    timers.current.set(sessionId, set);
  }, []);

  const addActivity = useCallback(
    (sessionId: string, kind: ActivityKind, state: ActivityState, detail?: string) => {
      const event: ActivityEvent = {
        id: newId("evt"),
        sessionId,
        at: Date.now(),
        kind,
        state,
        detail,
      };
      setActivities((current) => ({
        ...current,
        [sessionId]: [...(current[sessionId] ?? []), event].slice(-60),
      }));
    },
    [],
  );

  const finishActivity = useCallback((sessionId: string, kind: ActivityKind, state: ActivityState) => {
    setActivities((current) => {
      const list = current[sessionId] ?? [];
      let index = -1;
      for (let i = list.length - 1; i >= 0; i -= 1) {
        if (list[i].kind === kind) {
          index = i;
          break;
        }
      }
      if (index < 0) return current;
      const next = [...list];
      next[index] = { ...next[index], state };
      return { ...current, [sessionId]: next };
    });
  }, []);

  const updateMessage = useCallback(
    (sessionId: string, messageId: string, updater: (message: ChatMessage) => ChatMessage) => {
      setSessions((current) =>
        current.map((session) =>
          session.id !== sessionId
            ? session
            : {
                ...session,
                updatedAt: Date.now(),
                messages: session.messages.map((message) => (message.id === messageId ? updater(message) : message)),
              },
        ),
      );
    },
    [],
  );

  const runSimulation = useCallback(
    (sessionId: string, prompt: string, assistantId: string) => {
      clearTimers(sessionId);
      setRunning((current) => ({ ...current, [sessionId]: true }));
      addActivity(sessionId, "request.accepted", "done");
      setInspectorTab("activity");

      later(
        sessionId,
        () => addActivity(sessionId, "authorization.checked", "done", t("workspace.accessChecked")),
        260,
      );
      later(sessionId, () => addActivity(sessionId, "retrieval.started", "running", t("workspace.searchStarted")), 560);

      later(
        sessionId,
        () => {
          const sourceDocs = knowledgeRef.current
            ? docsRef.current.filter((doc) => contextRef.current === "all" || doc.collection === contextRef.current)
            : [];
          const answer = buildAnswer(prompt, sourceDocs, roleRef.current, localeRef.current);
          updateMessage(sessionId, assistantId, (message) => ({
            ...message,
            content: "",
            sources: answer.sources,
            status: "streaming",
          }));
          finishActivity(sessionId, "retrieval.started", "done");
          addActivity(
            sessionId,
            "retrieval.completed",
            "done",
            answer.sources.length > 0
              ? t("workspace.foundSources", { count: answer.sources.length })
              : t("workspace.noSources"),
          );
          addActivity(sessionId, "rerank.completed", "done");
          addActivity(sessionId, "response.streaming", "running");

          const tokens = answer.text.match(/\S+\s*/g) ?? [answer.text];
          let index = 0;

          const step = () => {
            index = Math.min(tokens.length, index + 2);
            updateMessage(sessionId, assistantId, (message) => ({
              ...message,
              content: tokens.slice(0, index).join(""),
              status: "streaming",
            }));
            if (index < tokens.length) {
              later(sessionId, step, 28);
              return;
            }
            updateMessage(sessionId, assistantId, (message) => ({ ...message, status: "complete" }));
            finishActivity(sessionId, "response.streaming", "done");
            addActivity(sessionId, "response.completed", "done");
            setRunning((current) => ({ ...current, [sessionId]: false }));
          };

          later(sessionId, step, 220);
        },
        1100,
      );
    },
    [addActivity, clearTimers, finishActivity, later, t, updateMessage],
  );

  const send = useCallback(
    (text?: string) => {
      const prompt = (text ?? draft).trim();
      if (!prompt) return;
      if (!can(roleRef.current, "chat")) {
        toast({ title: t("errors.accessTitle"), description: t("errors.accessBody"), tone: "warning" });
        return;
      }
      if (running[activeId]) return;

      const now = Date.now();
      const userMessage: ChatMessage = {
        id: newId("msg"),
        role: "user",
        content: prompt,
        status: "complete",
        createdAt: now,
        sources: [],
      };
      const assistantMessage: ChatMessage = {
        id: newId("msg"),
        role: "assistant",
        content: "",
        status: "streaming",
        createdAt: now + 1,
        sources: [],
      };

      setSessions((current) =>
        current.map((session) =>
          session.id !== activeId
            ? session
            : {
                ...session,
                title: session.messages.length === 0 ? prompt.slice(0, 56) : session.title,
                updatedAt: now,
                messages: [...session.messages, userMessage, assistantMessage],
              },
        ),
      );
      setDraftState("");
      setAttachments([]);
      runSimulation(activeId, prompt, assistantMessage.id);
    },
    [activeId, draft, runSimulation, running, t, toast],
  );

  const stop = useCallback(() => {
    const sessionId = activeId;
    clearTimers(sessionId);
    setRunning((current) => ({ ...current, [sessionId]: false }));
    setSessions((current) =>
      current.map((session) =>
        session.id !== sessionId
          ? session
          : {
              ...session,
              messages: session.messages.map((message) =>
                message.status === "streaming" ? { ...message, status: "cancelled" } : message,
              ),
            },
      ),
    );
    finishActivity(sessionId, "response.streaming", "cancelled");
    addActivity(sessionId, "response.cancelled", "cancelled");
  }, [activeId, addActivity, clearTimers, finishActivity]);

  const retry = useCallback(
    (messageId: string) => {
      const session = sessions.find((item) => item.id === activeId);
      if (!session) return;
      const index = session.messages.findIndex((message) => message.id === messageId);
      if (index < 1) return;
      const user = [...session.messages.slice(0, index)].reverse().find((message) => message.role === "user");
      if (!user) return;
      updateMessage(activeId, messageId, (message) => ({
        ...message,
        content: "",
        sources: [],
        status: "streaming",
      }));
      runSimulation(activeId, user.content, messageId);
    },
    [activeId, runSimulation, sessions, updateMessage],
  );

  const newSession = useCallback(() => {
    const session = makeSession(t("workspace.newTitle"));
    setSessions((current) => [session, ...current]);
    setActiveId(session.id);
    setDraftState("");
    setAttachments([]);
    setPreviewDocId(null);
    setInspectorTab("activity");
  }, [t]);

  const setActive = useCallback((id: string) => {
    setActiveId(id);
    setPreviewDocId(null);
    setInspectorTab("activity");
  }, []);

  const renameSession = useCallback((id: string, title: string) => {
    const next = title.trim();
    if (!next) return;
    setSessions((current) =>
      current.map((session) => (session.id === id ? { ...session, title: next, updatedAt: Date.now() } : session)),
    );
  }, []);

  const deleteSession = useCallback(
    (id: string) => {
      clearTimers(id);
      const remaining = sessions.filter((session) => session.id !== id);
      if (remaining.length === 0) {
        const session = makeSession(t("workspace.newTitle"));
        setSessions([session]);
        setActiveId(session.id);
      } else {
        setSessions(remaining);
        if (id === activeId) setActiveId(remaining[0].id);
      }
      setActivities((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      });
      toast({ title: t("workspace.deleted"), tone: "success" });
    },
    [activeId, clearTimers, sessions, t, toast],
  );

  const addAttachment = useCallback((file: File) => {
    setAttachments((current) => [...current, { id: newId("att"), name: file.name, size: file.size }]);
  }, []);

  const removeAttachment = useCallback((id: string) => {
    setAttachments((current) => current.filter((item) => item.id !== id));
  }, []);

  const openPreview = useCallback((docId: string) => {
    setPreviewDocId(docId);
    setInspectorTab("preview");
  }, []);

  const closePreview = useCallback(() => {
    setPreviewDocId(null);
    setInspectorTab("sources");
  }, []);

  const feedback = useCallback(() => {
    toast({ title: t("workspace.feedbackThanks"), tone: "success" });
  }, [t, toast]);

  const activeSession = sessions.find((session) => session.id === activeId);
  const activeActivities = useMemo(() => activities[activeId] ?? [], [activities, activeId]);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      sessions,
      activeId,
      activeSession,
      draft,
      setDraft: setDraftState,
      hydrated,
      running: Boolean(running[activeId]),
      activities: activeActivities,
      attachments,
      addAttachment,
      removeAttachment,
      inspectorTab,
      setInspectorTab,
      previewDocId,
      openPreview,
      closePreview,
      knowledgeEnabled,
      setKnowledgeEnabled,
      context,
      setContext,
      newSession,
      setActive,
      renameSession,
      deleteSession,
      send,
      stop,
      retry,
      feedback,
    }),
    [
      sessions,
      activeId,
      activeSession,
      draft,
      hydrated,
      running,
      activeActivities,
      attachments,
      addAttachment,
      removeAttachment,
      inspectorTab,
      previewDocId,
      openPreview,
      closePreview,
      knowledgeEnabled,
      context,
      newSession,
      setActive,
      renameSession,
      deleteSession,
      send,
      stop,
      retry,
      feedback,
    ],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return context;
}
