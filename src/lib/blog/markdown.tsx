import React from "react";
import Link from "next/link";

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

export function sanitizeMarkdownHref(rawHref: string): string | null {
  const href = rawHref.trim();
  if (!href) return null;
  if (href.startsWith("/") && !href.startsWith("//")) {
    return href;
  }
  if (href.startsWith("#")) {
    return href;
  }
  try {
    const parsed = new URL(href);
    if (parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function extractMarkdownToc(markdown: string): TocItem[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const seen = new Map<string, number>();
  const items: TocItem[] = [];

  for (const line of lines) {
    const match = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
    if (!match) continue;
    const level = match[1].length as 2 | 3;
    const text = match[2].replace(/\*\*/g, "").replace(/`/g, "").trim();
    if (!text) continue;

    const base = slugifyHeading(text) || "section";
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count + 1}`;
    items.push({ id, text, level });
  }

  return items;
}

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  // Matches: [label](href), **bold**, *italic*, `code`
  const tokenRegex = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*]+)\*/g;
  const nodes: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let partIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(text.slice(lastIdx, match.index));
    }

    const key = `${keyPrefix}-${partIdx++}`;
    if (match[1] !== undefined && match[2] !== undefined) {
      const safeHref = sanitizeMarkdownHref(match[2]);
      if (safeHref) {
        if (safeHref.startsWith("/") || safeHref.startsWith("#")) {
          nodes.push(
            <Link
              key={key}
              href={safeHref}
              className="text-[#0D6E6E] font-medium underline underline-offset-2 hover:text-[#094f4f]"
            >
              {match[1]}
            </Link>
          );
        } else {
          nodes.push(
            <a
              key={key}
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="text-[#0D6E6E] font-medium underline underline-offset-2 hover:text-[#094f4f]"
            >
              {match[1]}
            </a>
          );
        }
      } else {
        nodes.push(match[1]);
      }
    } else if (match[3] !== undefined) {
      nodes.push(
        <strong key={key} className="font-semibold text-[#0C1E2E]">
          {match[3]}
        </strong>
      );
    } else if (match[4] !== undefined) {
      nodes.push(
        <code
          key={key}
          className="font-mono text-[0.88em] bg-stone-100 text-[#0C1E2E] px-1.5 py-0.5 rounded"
        >
          {match[4]}
        </code>
      );
    } else if (match[5] !== undefined) {
      nodes.push(
        <em key={key} className="italic">
          {match[5]}
        </em>
      );
    }

    lastIdx = tokenRegex.lastIndex;
  }

  if (lastIdx < text.length) {
    nodes.push(text.slice(lastIdx));
  }
  return nodes;
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  const cells = splitTableRow(line);
  return cells.length >= 2 && cells.every((c) => /^:?-{2,}:?$/.test(c));
}

export function MarkdownContent({ markdown }: { markdown: string }) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  const headingSeen = new Map<string, number>();

  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Headings (## and ###)
    const headingMatch = /^(#{2,3})\s+(.+?)\s*$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length as 2 | 3;
      const rawText = headingMatch[2];
      const cleanText = rawText.replace(/\*\*/g, "").replace(/`/g, "").trim();
      const base = slugifyHeading(cleanText) || "section";
      const count = headingSeen.get(base) ?? 0;
      headingSeen.set(base, count + 1);
      const id = count === 0 ? base : `${base}-${count + 1}`;
      const k = `h-${blockKey++}`;

      if (level === 2) {
        blocks.push(
          <h2
            key={k}
            id={id}
            className="scroll-mt-28 font-heading font-bold text-xl sm:text-2xl text-[#0C1E2E] pt-4 pb-1 border-b border-stone-100"
          >
            {renderInline(rawText, k)}
          </h2>
        );
      } else {
        blocks.push(
          <h3
            key={k}
            id={id}
            className="scroll-mt-28 font-heading font-bold text-base sm:text-lg text-[#0C1E2E] pt-2"
          >
            {renderInline(rawText, k)}
          </h3>
        );
      }
      i += 1;
      continue;
    }

    // Table block
    if (
      trimmed.includes("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = splitTableRow(trimmed);
      i += 2; // skip header + separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes("|") && lines[i].trim().length > 0) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      const k = `tbl-${blockKey++}`;
      blocks.push(
        <div
          key={k}
          className="my-4 overflow-x-auto rounded-xl border border-stone-200 bg-white"
        >
          <table className="w-full text-xs sm:text-sm border-collapse min-w-[480px]">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-stone-200 text-left text-xs font-semibold text-[#0C1E2E]">
                {headers.map((h, colIdx) => (
                  <th key={`${k}-h-${colIdx}`} scope="col" className="py-3 px-4">
                    {renderInline(h, `${k}-h-${colIdx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {rows.map((row, rowIdx) => (
                <tr key={`${k}-r-${rowIdx}`} className="hover:bg-[#FAF8F5]/60">
                  {headers.map((_, colIdx) => (
                    <td
                      key={`${k}-r-${rowIdx}-c-${colIdx}`}
                      className="py-3 px-4 text-slate-700 align-top leading-relaxed tabular-nums"
                    >
                      {renderInline(row[colIdx] ?? "", `${k}-r-${rowIdx}-c-${colIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Blockquote callout
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      const k = `q-${blockKey++}`;
      blocks.push(
        <blockquote
          key={k}
          className="my-4 bg-teal-50/70 border border-teal-200 border-l-4 border-l-[#0D6E6E] rounded-xl px-4 py-3.5 text-sm text-[#0C1E2E] leading-relaxed space-y-2"
        >
          {quoteLines.map((ql, idx) => (
            <p key={`${k}-${idx}`}>{renderInline(ql, `${k}-${idx}`)}</p>
          ))}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i += 1;
      }
      const k = `ul-${blockKey++}`;
      blocks.push(
        <ul key={k} className="list-disc pl-6 space-y-2 text-[15px] text-slate-700 leading-relaxed">
          {items.map((item, idx) => (
            <li key={`${k}-${idx}`}>{renderInline(item, `${k}-${idx}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      const k = `ol-${blockKey++}`;
      blocks.push(
        <ol
          key={k}
          className="list-decimal pl-6 space-y-2 text-[15px] text-slate-700 leading-relaxed"
        >
          {items.map((item, idx) => (
            <li key={`${k}-${idx}`}>{renderInline(item, `${k}-${idx}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph (join consecutive plain lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim().length > 0 &&
      !/^(#{2,3})\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith(">") &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !(
        lines[i].trim().includes("|") &&
        i + 1 < lines.length &&
        isTableSeparator(lines[i + 1])
      )
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    const k = `p-${blockKey++}`;
    blocks.push(
      <p key={k} className="text-[15px] text-slate-700 leading-relaxed">
        {renderInline(paraLines.join(" "), k)}
      </p>
    );
  }

  return <div className="space-y-4">{blocks}</div>;
}
