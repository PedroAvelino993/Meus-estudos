// Formato próprio do conteúdo (Markdown simplificado + blocos ":::tipo").
// O conteúdo editorial fica em src/content/*.md e é transformado em blocos tipados.

export type Inline = string; // texto com **negrito**, *itálico*, `código` e [links](url)

export type Block =
  | { t: "section"; id: string; title: string }
  | { t: "h3"; text: Inline }
  | { t: "p"; text: Inline }
  | { t: "list"; items: Inline[]; ordered: boolean }
  | { t: "checklist"; items: Inline[]; title?: string }
  | { t: "photo"; key: string; caption: string }
  | { t: "quote"; text: Inline }
  | { t: "hook"; text: Inline }
  | { t: "callout"; kind: string; title: string; body: Block[] }
  | { t: "tools"; items: { name: string; url: string; what: Inline; how: Inline }[] }
  | { t: "steps"; items: { title: Inline; text: Inline }[] }
  | { t: "flow"; items: Inline[] }
  | { t: "days"; items: { day: string; task: Inline }[] }
  | { t: "msg"; channel: string; title: string; text: string }
  | { t: "case"; title: string; body: Block[] }
  | { t: "price"; items: { name: string; desc: Inline; price: string; tag?: string }[]; note?: string }
  | { t: "table"; head: Inline[]; rows: Inline[][]; caption?: string }
  | { t: "chart"; title: string; unit: string; items: { label: string; value: number; display: string }[]; note?: string }
  | { t: "stats"; items: { value: number; prefix: string; suffix: string; label: string }[] }
  | { t: "compare" }
  | { t: "proposal"; title: string; body: Block[] }
  | { t: "sources"; items: { name: string; url: string; note: Inline }[] };

export const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const splitPipes = (l: string) => l.split("|").map((x) => x.trim());

function parseTable(lines: string[]): { head: string[]; rows: string[][] } {
  const rows = lines.filter((l) => l.trim().startsWith("|")).map((l) => splitPipes(l.trim().replace(/^\||\|$/g, "")));
  const head = rows[0] ?? [];
  const body = rows.slice(1).filter((r) => !r.every((c) => /^:?-{2,}:?$/.test(c)));
  return { head, rows: body };
}

export function parse(src: string): Block[] {
  const lines = src.replace(/\r/g, "").split("\n");
  const out: Block[] = [];
  let i = 0;
  let para: string[] = [];
  const flush = () => { if (para.length) { out.push({ t: "p", text: para.join(" ") }); para = []; } };

  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trim();
    // bloco :::tipo argumentos ... :::
    if (line.startsWith(":::")) {
      flush();
      const head = line.slice(3).trim();
      const [kind, ...rest] = head.split(/\s+/);
      const arg = rest.join(" ");
      const body: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ":::") { body.push(lines[i]); i++; }
      i++;
      const items = body.map((l) => l.trim()).filter(Boolean);
      const bullets = items.filter((l) => /^(-|\d+\.)\s/.test(l)).map((l) => l.replace(/^(-|\d+\.)\s+/, ""));
      switch (kind) {
        case "hook": out.push({ t: "hook", text: items.join(" ") }); break;
        case "tip": case "warn": case "info": case "pro": case "legal": case "money":
          out.push({ t: "callout", kind, title: arg, body: parse(body.join("\n")) }); break;
        case "tools": out.push({ t: "tools", items: bullets.map((b) => { const [link, what = "", how = ""] = splitPipes(b); const m = link.match(/\[(.+?)\]\((.+?)\)/); return { name: m ? m[1] : link, url: m ? m[2] : "", what, how }; }) }); break;
        case "steps": out.push({ t: "steps", items: bullets.map((b) => { const [title, ...txt] = splitPipes(b); return { title, text: txt.join(" | ") }; }) }); break;
        case "flow": out.push({ t: "flow", items: bullets }); break;
        case "days": out.push({ t: "days", items: bullets.map((b) => { const [day, ...txt] = splitPipes(b); return { day, task: txt.join(" | ") }; }) }); break;
        case "msg": { const [channel, ...tt] = arg.split(" "); out.push({ t: "msg", channel, title: tt.join(" "), text: body.join("\n").trim() }); break; }
        case "case": out.push({ t: "case", title: arg, body: parse(body.join("\n")) }); break;
        case "proposal": out.push({ t: "proposal", title: arg, body: parse(body.join("\n")) }); break;
        case "price": {
          const note = items.find((l) => l.startsWith("> "));
          out.push({ t: "price", note: note?.slice(2), items: bullets.map((b) => { const [name, desc = "", price = "", tag] = splitPipes(b); return { name, desc, price, tag }; }) }); break;
        }
        case "table": { const tb = parseTable(items); out.push({ t: "table", head: tb.head, rows: tb.rows, caption: arg || undefined }); break; }
        case "chart": {
          const [unit, ...tt] = arg.split(" ");
          const note = items.find((l) => l.startsWith("> "));
          out.push({ t: "chart", unit, title: tt.join(" "), note: note?.slice(2), items: bullets.map((b) => { const [label, v, display] = splitPipes(b); return { label, value: Number(v), display: display ?? v }; }) }); break;
        }
        case "stats": out.push({ t: "stats", items: bullets.map((b) => { const [v, label] = splitPipes(b); const m = v.match(/^([^\d]*)([\d.,]+)(.*)$/); return { prefix: m?.[1] ?? "", value: Number((m?.[2] ?? "0").replace(/\./g, "").replace(",", ".")), suffix: m?.[3] ?? "", label }; }) }); break;
        case "checklist": out.push({ t: "checklist", title: arg || undefined, items: items.map((l) => l.replace(/^-\s+(\[ \]\s+)?/, "")) }); break;
        case "foto": { const [key, ...cap] = arg.split(" "); out.push({ t: "photo", key, caption: cap.join(" ") }); break; }
        case "compare": out.push({ t: "compare" }); break;
        case "sources": out.push({ t: "sources", items: bullets.map((b) => { const [link, note = ""] = splitPipes(b); const m = link.match(/\[(.+?)\]\((.+?)\)/); return { name: m ? m[1] : link, url: m ? m[2] : "", note }; }) }); break;
        default: out.push({ t: "p", text: items.join(" ") });
      }
      continue;
    }
    if (!line) { flush(); i++; continue; }
    if (line.startsWith("## ")) { flush(); const title = line.slice(3).trim(); out.push({ t: "section", id: slugify(title), title }); i++; continue; }
    if (line.startsWith("### ")) { flush(); out.push({ t: "h3", text: line.slice(4).trim() }); i++; continue; }
    if (line.startsWith("> ")) { flush(); out.push({ t: "quote", text: line.slice(2).trim() }); i++; continue; }
    if (line.startsWith("|")) {
      flush(); const tl: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) { tl.push(lines[i]); i++; }
      const tb = parseTable(tl); out.push({ t: "table", head: tb.head, rows: tb.rows }); continue;
    }
    if (/^- \[ \]\s/.test(line)) {
      flush(); const items: string[] = [];
      while (i < lines.length && /^- \[ \]\s/.test(lines[i].trim())) { items.push(lines[i].trim().slice(6)); i++; }
      out.push({ t: "checklist", items }); continue;
    }
    if (/^(-|\d+\.)\s/.test(line)) {
      flush(); const ordered = /^\d+\./.test(line); const items: string[] = [];
      while (i < lines.length && /^(-|\d+\.)\s/.test(lines[i].trim())) { items.push(lines[i].trim().replace(/^(-|\d+\.)\s+/, "")); i++; }
      out.push({ t: "list", items, ordered }); continue;
    }
    para.push(line); i++;
  }
  flush();
  return out;
}

/** Contagem aproximada de palavras (para o tempo de leitura). */
export const wordCount = (src: string) => src.replace(/[:#>|*\[\]()`-]/g, " ").split(/\s+/).filter((w) => w.length > 1).length;
