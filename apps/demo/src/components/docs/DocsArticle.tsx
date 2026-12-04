import Link from "next/link";
import type { ReactNode } from "react";
import { getDocNeighbors } from "@/lib/docs";

export function DocsArticle({
  slug,
  title,
  description,
  children,
}: {
  slug: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  const { previous, next } = getDocNeighbors(slug);

  return (
    <article className="sig-docs-article">
      <p className="sig-eyebrow">Documentation / updated 2026-11-30</p>
      <h1>{title}</h1>
      <p className="sig-docs-lead">{description}</p>
      {children}
      <nav className="sig-docs-pager" aria-label="Documentation pagination">
        {previous ? (
          <Link href={previous.href}>
            <span>Previous</span>
            {previous.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={next.href}>
            <span>Next</span>
            {next.title}
          </Link>
        ) : null}
      </nav>
    </article>
  );
}
