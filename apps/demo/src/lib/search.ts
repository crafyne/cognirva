import { canReadDocument } from "./permissions";
import type { KnowledgeDocument, Role } from "./types";

export interface SearchFilters {
  sourceType?: string;
  collection?: string;
  classification?: string;
}

export interface SearchHit {
  doc: KnowledgeDocument;
  score: number;
  excerpt: string;
}

function haystack(doc: KnowledgeDocument) {
  return [doc.title, doc.excerpt, doc.collection, doc.owner, ...doc.sections.flatMap((section) => [section.heading, ...section.paragraphs])]
    .join(" ")
    .toLowerCase();
}

export function visibleDocuments(role: Role, docs: KnowledgeDocument[]) {
  return docs.filter((doc) => canReadDocument(role, doc));
}

export function searchDocuments(
  query: string,
  docs: KnowledgeDocument[],
  role: Role,
  filters: SearchFilters = {},
): SearchHit[] {
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .map((term) => term.replace(/[^\p{L}\p{N}-]/gu, ""))
    .filter((term) => term.length > 1);

  return visibleDocuments(role, docs)
    .filter((doc) => doc.status === "ready")
    .filter((doc) => {
      if (filters.sourceType && doc.sourceType !== filters.sourceType) return false;
      if (filters.collection && doc.collection !== filters.collection) return false;
      if (filters.classification && doc.classification !== filters.classification) return false;
      return true;
    })
    .map((doc) => {
      const body = haystack(doc);
      const title = doc.title.toLowerCase();
      let score = 0;
      for (const term of terms) {
        if (title.includes(term)) score += 4;
        if (doc.collection.toLowerCase().includes(term)) score += 2;
        if (doc.excerpt.toLowerCase().includes(term)) score += 2;
        if (body.includes(term)) score += 1;
      }
      return { doc, score, excerpt: doc.excerpt };
    })
    .filter((hit) => (terms.length === 0 ? true : hit.score > 0))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return Date.parse(b.doc.updatedAt) - Date.parse(a.doc.updatedAt);
    });
}

export function filterOptions(docs: KnowledgeDocument[]) {
  return {
    sources: Array.from(new Set(docs.map((doc) => doc.sourceType))),
    collections: Array.from(new Set(docs.map((doc) => doc.collection))),
    classifications: Array.from(new Set(docs.map((doc) => doc.classification))),
  };
}
