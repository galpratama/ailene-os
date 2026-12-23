import { Fragment, type ReactNode } from "react";

type Block =
  | { kind: "paragraph"; lines: string[] }
  | { kind: "quote"; lines: string[] }
  | { kind: "ul" | "ol"; items: string[] };

const UL_ITEM = /^[-*]\s+/;
const OL_ITEM = /^\d+\.\s+/;

function parseBlocks(source: string): Block[] {
  const blocks: Block[] = [];
  for (const chunk of source.replace(/\r\n/g, "\n").split(/\n{2,}/)) {
    const lines = chunk.split("\n").map((line) => line.trim()).filter(Boolean);
    if (lines.length === 0) continue;
    if (lines.every((line) => UL_ITEM.test(line))) {
      blocks.push({ kind: "ul", items: lines.map((line) => line.replace(UL_ITEM, "")) });
    } else if (lines.every((line) => OL_ITEM.test(line))) {
      blocks.push({ kind: "ol", items: lines.map((line) => line.replace(OL_ITEM, "")) });
    } else if (lines.every((line) => line.startsWith(">"))) {
      blocks.push({ kind: "quote", lines: lines.map((line) => line.replace(/^>\s?/, "")) });
    } else {
      blocks.push({ kind: "paragraph", lines });
    }
  }
  return blocks;
}

// Only **bold** and `code`; everything else stays literal text.
function renderInline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={index} className="font-semibold text-biz-forest">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return <code key={index} className="rounded bg-biz-panel-soft px-1.5 py-0.5 text-[0.9em] break-all text-biz-forest">{part.slice(1, -1)}</code>;
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}

function renderLines(lines: string[]) {
  return lines.map((line, index) => (
    <Fragment key={index}>
      {index > 0 && <br />}
      {renderInline(line)}
    </Fragment>
  ));
}

// A small markdown subset rendered as React elements, so stored text never reaches the page as raw HTML.
export default function SimpleMarkdownBIZ({ content, className = "" }: { content: string; className?: string }) {
  return (
    <div className={`space-y-4 text-base leading-[1.75] text-biz-copy ${className}`}>
      {parseBlocks(content).map((block, index) => {
        switch (block.kind) {
          case "ul":
            return <ul key={index} className="list-disc space-y-1.5 pl-5">{block.items.map((item, i) => <li key={i}>{renderInline(item)}</li>)}</ul>;
          case "ol":
            return <ol key={index} className="list-decimal space-y-1.5 pl-5">{block.items.map((item, i) => <li key={i}>{renderInline(item)}</li>)}</ol>;
          case "quote":
            return <blockquote key={index} className="border-l-4 border-biz-lime bg-biz-panel-soft px-4 py-3 text-biz-ink">{renderLines(block.lines)}</blockquote>;
          default:
            return <p key={index}>{renderLines(block.lines)}</p>;
        }
      })}
    </div>
  );
}
