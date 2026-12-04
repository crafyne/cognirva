"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { docsManifest } from "@/lib/docs";

const groups = ["Start here", "Self-host", "Operate", "Reference"] as const;

function SearchField({
  id,
  query,
  onChange,
}: {
  id: string;
  query: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="sig-docs-search">
      <label htmlFor={id}>Search documentation</label>
      <input
        id={id}
        type="search"
        value={query}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Deployment, SSO, ACL..."
      />
      <p className="sig-docs-search-note" aria-live="polite">
        {query ? `${docsManifest.filter((entry) => matches(entry, query)).length} pages match.` : "Filters the page list."}
      </p>
    </div>
  );
}

function matches(entry: (typeof docsManifest)[number], query: string) {
  const value = query.trim().toLowerCase();
  if (!value) return true;
  return `${entry.title} ${entry.description}`.toLowerCase().includes(value);
}

function NavList({ query, pathname }: { query: string; pathname: string }) {
  return (
    <>
      {groups.map((group) => {
        const entries = docsManifest.filter((entry) => entry.group === group && matches(entry, query));
        if (!entries.length) return null;
        return (
          <div className="sig-docs-nav-group" key={group}>
            <p className="sig-docs-nav-label">{group}</p>
            {entries.map((entry) => (
              <Link
                key={entry.href}
                href={entry.href}
                aria-current={pathname === entry.href ? "page" : undefined}
              >
                {entry.title}
              </Link>
            ))}
          </div>
        );
      })}
      {docsManifest.filter((entry) => matches(entry, query)).length === 0 ? (
        <p className="sig-docs-empty" role="status">
          No page matches that search.
        </p>
      ) : null}
    </>
  );
}

export function DocsShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/docs";
  const [query, setQuery] = useState("");

  const filteredCount = useMemo(
    () => docsManifest.filter((entry) => matches(entry, query)).length,
    [query],
  );

  return (
    <div className="sig-wrap sig-docs-shell">
      <aside className="sig-docs-sidebar" aria-label="Documentation sidebar">
        <SearchField id="docs-search" query={query} onChange={setQuery} />
        <p className="sig-docs-sidebar-title">Documentation</p>
        <nav className="sig-docs-nav" aria-label="Documentation pages">
          <NavList query={query} pathname={pathname} />
        </nav>
      </aside>

      <div className="sig-docs-main">
        <details className="sig-docs-mobile-nav">
          <summary>On this page</summary>
          <div className="sig-docs-mobile-body">
            <SearchField id="docs-search-mobile" query={query} onChange={setQuery} />
            <nav className="sig-docs-nav" aria-label="Mobile documentation pages">
              <NavList query={query} pathname={pathname} />
            </nav>
            <p className="sig-docs-count" aria-live="polite">
              {filteredCount} pages
            </p>
          </div>
        </details>
        {children}
      </div>
    </div>
  );
}
