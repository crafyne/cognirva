import type { ReactNode } from "react";

export function DocSection({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section className="sig-docs-section" id={id}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function DocSubsection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="sig-docs-subsection">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

export function DocCallout({ children }: { children: ReactNode }) {
  return <div className="sig-docs-callout">{children}</div>;
}

export function DocList({ children, ordered = false }: { children: ReactNode; ordered?: boolean }) {
  const Tag = ordered ? "ol" : "ul";
  return <Tag className="sig-docs-list">{children}</Tag>;
}

export function DocTable({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: string[];
  rows: ReactNode[][];
}) {
  return (
    <div className="sig-table-scroll sig-docs-table-wrap" tabIndex={0} role="region" aria-label={caption}>
      <table className="sig-table sig-docs-table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} data-label={columns[cellIndex]}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DocCode({ children }: { children: string }) {
  return (
    <pre className="sig-docs-code" tabIndex={0}>
      <code>{children}</code>
    </pre>
  );
}
