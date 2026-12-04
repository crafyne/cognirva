"use client";

import type { ReactNode } from "react";
import type { SourceRef } from "../../lib/types";
import { CitationChip } from "./CitationChip";

function InlineText({ text, sources }: { text: string; sources: SourceRef[] }) {
  const parts = text.split(/(\[\d+\])/g);
  return (
    <>
      {parts.map((part, index) => {
        const match = part.match(/^\[(\d+)\]$/);
        if (!match) return <span key={index}>{part}</span>;
        const citation = Number(match[1]);
        const source = sources[citation - 1];
        if (!source) return <span key={index}>{part}</span>;
        return <CitationChip key={index} index={citation} source={source} />;
      })}
    </>
  );
}

function renderTable(lines: string[], sources: SourceRef[], key: string) {
  const rows = lines
    .map((line) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim()))
    .filter((cells) => !cells.every((cell) => /^:?-{2,}:?$/.test(cell)));
  if (rows.length === 0) return null;
  const [head, ...body] = rows;
  return (
    <div key={key} className="my-3 overflow-x-auto">
      <table>
        <thead>
          <tr>
            {head.map((cell, index) => (
              <th key={index}>
                <InlineText text={cell} sources={sources} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((cells, rowIndex) => (
            <tr key={rowIndex}>
              {cells.map((cell, cellIndex) => (
                <td key={cellIndex}>
                  <InlineText text={cell} sources={sources} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function renderBlock(block: string, blockIndex: number, sources: SourceRef[]) {
  const lines = block.split("\n").filter((line) => line.trim().length > 0);
  if (lines.length === 0) return null;

  if (lines.every((line) => /^\|.*\|$/.test(line.trim()))) {
    return renderTable(lines, sources, `table-${blockIndex}`);
  }

  const first = lines[0].trim();
  if (first.startsWith("### ")) {
    return (
      <h3 key={blockIndex}>
        <InlineText text={first.slice(4)} sources={sources} />
      </h3>
    );
  }
  if (first.startsWith("## ")) {
    return (
      <h2 key={blockIndex}>
        <InlineText text={first.slice(3)} sources={sources} />
      </h2>
    );
  }

  if (lines.every((line) => /^[-*]\s+/.test(line.trim()))) {
    return (
      <ul key={blockIndex}>
        {lines.map((line, index) => (
          <li key={index}>
            <InlineText text={line.trim().replace(/^[-*]\s+/, "")} sources={sources} />
          </li>
        ))}
      </ul>
    );
  }

  if (lines.every((line) => /^\d+\.\s+/.test(line.trim()))) {
    return (
      <ol key={blockIndex}>
        {lines.map((line, index) => (
          <li key={index}>
            <InlineText text={line.trim().replace(/^\d+\.\s+/, "")} sources={sources} />
          </li>
        ))}
      </ol>
    );
  }

  return (
    <p key={blockIndex}>
      {lines.map((line, index) => (
        <span key={index}>
          {index > 0 ? <br /> : null}
          <InlineText text={line} sources={sources} />
        </span>
      ))}
    </p>
  );
}

export function AnswerContent({
  text,
  sources,
  className,
}: {
  text: string;
  sources: SourceRef[];
  className?: string;
}): ReactNode {
  const blocks = text.split(/\n{2,}/);
  return <div className={className ?? "prose-answer"}>{blocks.map((block, index) => renderBlock(block, index, sources))}</div>;
}
