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
import { documents as seedDocuments } from "../../lib/data/documents";
import type { KnowledgeDocument } from "../../lib/types";
import { newId } from "../../lib/utils";

interface DocumentsContextValue {
  docs: KnowledgeDocument[];
  hydrated: boolean;
  addDocument: (file: File) => KnowledgeDocument;
  updateDocument: (id: string, patch: Partial<KnowledgeDocument>) => void;
  deleteDocument: (id: string) => void;
  reindexDocument: (id: string) => void;
}

const DocumentsContext = createContext<DocumentsContextValue | null>(null);
const STORAGE_KEY = "cognirva.documents.v1";

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DocumentsProvider({ children }: { children: ReactNode }) {
  const [docs, setDocs] = useState<KnowledgeDocument[]>(seedDocuments);
  const [hydrated, setHydrated] = useState(false);
  const timers = useRef<Set<number>>(new Set());

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as KnowledgeDocument[];
        if (Array.isArray(parsed) && parsed.length > 0) setDocs(parsed);
      }
    } catch {
      // Ignore corrupt local state and keep the seed corpus.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
    } catch {
      // Ignore storage quota failures.
    }
  }, [docs, hydrated]);

  useEffect(() => {
    const map = timers.current;
    return () => {
      for (const timer of map) window.clearTimeout(timer);
      map.clear();
    };
  }, []);

  const scheduleReady = useCallback((id: string, delay = 2600) => {
    const timer = window.setTimeout(() => {
      setDocs((current) =>
        current.map((doc) => (doc.id === id && doc.status === "indexing" ? { ...doc, status: "ready" } : doc)),
      );
      timers.current.delete(timer);
    }, delay);
    timers.current.add(timer);
  }, []);

  const addDocument = useCallback(
    (file: File) => {
      const baseName = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
      const doc: KnowledgeDocument = {
        id: newId("doc"),
        title: baseName || "Uploaded document",
        collection: "Uploads",
        sourceType: "Upload",
        owner: "Demo Owner",
        classification: "internal",
        visibility: "organization",
        status: "indexing",
        updatedAt: new Date().toISOString(),
        pages: 1,
        version: 1,
        sizeLabel: formatSize(file.size),
        mime: file.type || "application/octet-stream",
        excerpt: "Uploaded in this demo session. Parsing, malware scanning, and extraction are simulated.",
        sections: [
          {
            heading: "Uploaded content",
            paragraphs: [
              `This is a synthetic record for ${file.name}. The demo does not read or store the file contents.`,
              "In production the file would be validated, scanned, parsed in a sandbox, embedded, and checked against its access policy before it becomes searchable.",
            ],
          },
        ],
        aclGroups: [],
        language: "en",
        demo: true,
      };
      setDocs((current) => [doc, ...current]);
      scheduleReady(doc.id);
      return doc;
    },
    [scheduleReady],
  );

  const updateDocument = useCallback((id: string, patch: Partial<KnowledgeDocument>) => {
    setDocs((current) => current.map((doc) => (doc.id === id ? { ...doc, ...patch } : doc)));
  }, []);

  const deleteDocument = useCallback((id: string) => {
    setDocs((current) => current.filter((doc) => doc.id !== id));
  }, []);

  const reindexDocument = useCallback(
    (id: string) => {
      setDocs((current) => current.map((doc) => (doc.id === id ? { ...doc, status: "indexing" } : doc)));
      scheduleReady(id, 1800);
    },
    [scheduleReady],
  );

  const value = useMemo(
    () => ({ docs, hydrated, addDocument, updateDocument, deleteDocument, reindexDocument }),
    [docs, hydrated, addDocument, updateDocument, deleteDocument, reindexDocument],
  );

  return <DocumentsContext.Provider value={value}>{children}</DocumentsContext.Provider>;
}

export function useDocuments() {
  const context = useContext(DocumentsContext);
  if (!context) throw new Error("useDocuments must be used inside DocumentsProvider");
  return context;
}
