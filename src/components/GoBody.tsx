import React from "react";
import { linkifyText } from "@/lib/linkify";
import { parseGoBody } from "@/lib/go-page-model";

const INLINE = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(((?:https?:\/\/|\/)[^)\s]*)\)/g;

function inline(text: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let cursor = 0;
  let key = 0;
  for (const m of text.matchAll(INLINE)) {
    const start = m.index ?? 0;
    if (start > cursor) out.push(<React.Fragment key={key++}>{linkifyText(text.slice(cursor, start), false, true)}</React.Fragment>);
    if (m[1]) out.push(<strong key={key++} className="font-semibold text-foreground">{m[1]}</strong>);
    else if (m[3]?.startsWith("/")) out.push(<a key={key++} href={m[3]} className="text-primary underline underline-offset-2 hover:opacity-80">{m[2]}</a>);
    else out.push(<a key={key++} href={m[3]} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2 hover:opacity-80">{m[2]}</a>);
    cursor = start + m[0].length;
  }
  if (cursor < text.length) out.push(<React.Fragment key={key++}>{linkifyText(text.slice(cursor), false, true)}</React.Fragment>);
  return out;
}

/** Renders the editable plain-text page format without interpreting raw HTML. */
export function GoBody({ text }: { text: string }) {
  return <div className="break-words">
    {parseGoBody(text).map((block, i) => {
      switch (block.type) {
        case "h2": return <h2 key={i} className="mt-8 mb-3 text-2xl font-bold">{inline(block.text)}</h2>;
        case "h3": return <h3 key={i} className="mt-5 mb-1 text-lg font-semibold">{inline(block.text)}</h3>;
        case "ul": return <ul key={i} className="mb-4 list-disc space-y-1 pl-6 text-muted-foreground marker:text-primary">{block.items.map((item, j) => <li key={j}>{inline(item)}</li>)}</ul>;
        case "ol": return <ol key={i} className="mb-4 list-decimal space-y-1 pl-6 text-muted-foreground marker:font-semibold marker:text-primary">{block.items.map((item, j) => <li key={j}>{inline(item)}</li>)}</ol>;
        case "hr": return <hr key={i} className="my-8 border-border" />;
        default: return <p key={i} className="mb-4 whitespace-pre-line text-muted-foreground">{inline(block.text)}</p>;
      }
    })}
  </div>;
}
