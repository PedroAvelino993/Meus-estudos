// Texto com marcação simples: **negrito**, *itálico*, `código` e [link](url).
import { Fragment, type ReactNode } from "react";
const RE = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
export function Rich({ text }: { text: string }) {
  const parts = text.split(RE).filter((p) => p !== "");
  return <>{parts.map((p, i) => {
    let n: ReactNode = p;
    const link = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) { const ext = /^https?:/.test(link[2]); n = <a href={link[2]} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{link[1]}</a>; }
    else if (p.startsWith("**")) n = <strong>{p.slice(2, -2)}</strong>;
    else if (p.startsWith("`")) n = <code>{p.slice(1, -1)}</code>;
    else if (p.startsWith("*") && p.length > 2) n = <em>{p.slice(1, -1)}</em>;
    return <Fragment key={i}>{n}</Fragment>;
  })}</>;
}
