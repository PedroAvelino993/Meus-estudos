// Renderização dos blocos editoriais (dicas, ferramentas, passo a passo, mensagens, tabelas, gráficos…).
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { animate, motion, useInView } from "framer-motion";
import { AlertTriangle, ArrowRight, BadgeCheck, Check, Copy, ExternalLink, FileText, Info, Instagram, Lightbulb, Mail, MessageCircle, Quote, Scale, Wallet, FlaskConical, Link2 } from "lucide-react";
import type { Block } from "../lib/parse";
import { Rich } from "./Rich";
import { COMPARE, chapterBySlug } from "../content/chapters";
import { go } from "../lib/store";
import { usePhoto } from "../lib/photos";

/** Desliga animações (modo leitura e impressão). */
export const StaticCtx = createContext(false);
const useStatic = () => useContext(StaticCtx);

function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const still = useStatic();
  if (still) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

export function Counter({ value, prefix = "", suffix = "", decimals = 0 }: { value: number; prefix?: string; suffix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const still = useStatic();
  const [v, setV] = useState(still ? value : 0);
  useEffect(() => {
    if (still || !inView) return;
    const c = animate(0, value, { duration: 1.6, ease: [0.16, 1, 0.3, 1], onUpdate: setV });
    return () => c.stop();
  }, [inView, value, still]);
  return <span ref={ref}>{prefix}{v.toLocaleString("pt-BR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}</span>;
}

const CALLOUT: Record<string, { icon: typeof Info; label: string; cls: string }> = {
  tip: { icon: Lightbulb, label: "Dica", cls: "border-emerald-500/30 bg-emerald-500/[.06] text-emerald-300" },
  pro: { icon: BadgeCheck, label: "Dica profissional", cls: "border-lime-400/30 bg-lime-400/[.06] text-lime-400" },
  warn: { icon: AlertTriangle, label: "Atenção", cls: "border-amber-400/30 bg-amber-400/[.06] text-amber-300" },
  info: { icon: Info, label: "Para saber", cls: "border-sky-400/25 bg-sky-400/[.05] text-sky-300" },
  legal: { icon: Scale, label: "O que diz a lei", cls: "border-violet-400/25 bg-violet-400/[.05] text-violet-300" },
  money: { icon: Wallet, label: "Dinheiro", cls: "border-lime-400/30 bg-lime-400/[.06] text-lime-400" },
};

function CheckItem({ text, id }: { text: string; id: string }) {
  const key = "gd:chk:" + id;
  const [on, setOn] = useState(() => localStorage.getItem(key) === "1");
  return (
    <li>
      <button onClick={() => { setOn(!on); localStorage.setItem(key, on ? "0" : "1"); }} className="group flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-white/[.03]">
        <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${on ? "border-lime-400 bg-lime-400 text-ink-950" : "border-white/20 group-hover:border-lime-400/60"}`}>{on && <Check size={14} strokeWidth={3} />}</span>
        <span className={`transition ${on ? "text-mist-400 line-through decoration-lime-400/50" : ""}`}><Rich text={text} /></span>
      </button>
    </li>
  );
}

function CopyBtn({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button className="no-print inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1 text-xs font-medium text-mist-300 transition hover:border-lime-400/50 hover:text-lime-400 active:scale-95"
      onClick={() => { navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1600); }); }}>
      {ok ? <Check size={13} /> : <Copy size={13} />}{ok ? "Copiado!" : "Copiar"}
    </button>
  );
}

const CH: Record<string, { icon: typeof Mail; color: string }> = { WhatsApp: { icon: MessageCircle, color: "text-emerald-400" }, Instagram: { icon: Instagram, color: "text-pink-400" }, "E-mail": { icon: Mail, color: "text-sky-300" } };

function Dots({ n, max = 5 }: { n: number; max?: number }) {
  return <span className="inline-flex gap-1">{Array.from({ length: max }, (_, i) => <span key={i} className={`h-1.5 w-4 rounded-full ${i < n ? "bg-gradient-to-r from-emerald-400 to-lime-400" : "bg-white/10"}`} />)}</span>;
}

function CompareBoard() {
  const [sort, setSort] = useState<"ordem" | "dificuldade" | "recorrencia" | "crescimento">("ordem");
  const rows = [...COMPARE].sort((a, b) => sort === "ordem" ? 0 : sort === "dificuldade" ? a.dificuldade - b.dificuldade : (b as any)[sort] - (a as any)[sort]);
  const btn = (k: typeof sort, l: string) => <button onClick={() => setSort(k)} className={`no-print rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${sort === k ? "bg-lime-400 text-ink-950" : "border border-white/10 text-mist-300 hover:border-lime-400/50"}`}>{l}</button>;
  return (
    <div className="my-8">
      <div className="mb-4 flex flex-wrap gap-2">{btn("ordem", "Ordem do livro")}{btn("dificuldade", "Mais fácil primeiro")}{btn("recorrencia", "Mais recorrente")}{btn("crescimento", "Maior crescimento")}</div>
      <div className="grid gap-3 md:grid-cols-2">
        {rows.map((r, i) => {
          const c = chapterBySlug(r.slug)!;
          return (
            <Reveal key={r.slug} delay={Math.min(i * 0.04, 0.3)}>
              <button onClick={() => go("cap/" + r.slug)} className="card print-avoid group w-full p-5 text-left transition hover:-translate-y-0.5 hover:border-lime-400/30">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-mono text-xs text-lime-400">{c.label.toUpperCase()}</span>
                  <span className="font-mono text-xs text-mist-400">{r.custo}</span>
                </div>
                <div className="ink-title mt-1 font-display text-[1.05rem] font-bold leading-snug text-white">{c.title}</div>
                <div className="mt-4 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 text-[.8rem] text-mist-300">
                  <span className="muted">Dificuldade</span><Dots n={r.dificuldade} />
                  <span className="muted">Receita recorrente</span><Dots n={r.recorrencia} />
                  <span className="muted">Crescimento</span><Dots n={r.crescimento} />
                  <span className="muted">Preparo</span><span>{r.preparo}</span>
                  <span className="muted">Equipamento</span><span>{r.equipamento}</span>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 opacity-80 transition group-hover:gap-2 group-hover:opacity-100">Ler capítulo <ArrowRight size={13} /></span>
              </button>
            </Reveal>
          );
        })}
      </div>
      <p className="muted mt-4 text-xs text-mist-400">Notas de 1 a 5 e custos são estimativas ilustrativas do autor para comparar caminhos — não são promessa de resultado nem de renda.</p>
    </div>
  );
}

export function BlockView({ b, idx, sectionNo, chapterSlug }: { b: Block; idx: number; sectionNo?: number; chapterSlug: string }) {
  const photo = usePhoto();
  switch (b.t) {
    case "section":
      return (
        <Reveal className="print-avoid print-keep">
          <div id={b.id} className="print-tight scroll-mt-28 pt-16">
            <div className="flex items-center gap-3 font-mono text-xs tracking-[.2em] text-lime-400">
              <span>{String(sectionNo ?? 0).padStart(2, "0")}</span><span className="h-px w-10 bg-lime-400/50" />
            </div>
            <h2 className="ink-title mt-3 font-display text-[1.9rem] font-extrabold leading-tight tracking-tight text-white md:text-[2.3rem]">{b.title}</h2>
          </div>
        </Reveal>
      );
    case "h3": return <Reveal className="print-keep"><h3 className="ink-title mt-9 font-display text-xl font-bold text-white"><Rich text={b.text} /></h3></Reveal>;
    case "p": return <Reveal><p className="mt-5"><Rich text={b.text} /></p></Reveal>;
    case "list":
      return (
        <Reveal>
          <ul className="mt-5 space-y-2.5">
            {b.items.map((it, i) => (
              <li key={i} className="flex gap-3">
                {b.ordered ? <span className="mt-[.35em] font-mono text-xs font-bold text-lime-400">{String(i + 1).padStart(2, "0")}</span> : <span className="mt-[.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />}
                <span><Rich text={it} /></span>
              </li>
            ))}
          </ul>
        </Reveal>
      );
    case "photo":
      return (
        <Reveal>
          <figure className="print-avoid mt-10">
            <div className="relative overflow-hidden rounded-3xl border border-white/10">
              <img src={photo(b.key)} alt={b.caption} loading="lazy" className="aspect-[16/9] w-full object-cover" />
              <div className="deco pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/50 via-transparent to-transparent" />
            </div>
            {b.caption && <figcaption className="muted mt-3 text-sm text-mist-400"><Rich text={b.caption} /></figcaption>}
          </figure>
        </Reveal>
      );
    case "checklist":
      return (
        <Reveal>
          <div className="card print-avoid mt-6 p-2 md:p-3">
            <div className="px-3 pb-1 pt-2 font-mono text-[.7rem] tracking-[.18em] text-lime-400">CHECKLIST · TOQUE PARA MARCAR</div>
            {b.title && <div className="ink-title px-3 pb-1 font-display text-lg font-bold text-white">{b.title}</div>}
            <ul>{b.items.map((it, i) => <CheckItem key={i} text={it} id={`${chapterSlug}:${idx}:${i}`} />)}</ul>
          </div>
        </Reveal>
      );
    case "quote":
      return (
        <Reveal>
          <figure className="print-avoid my-14 border-y border-white/10 py-10 text-center hairline">
            <Quote className="mx-auto mb-4 text-lime-400" size={28} />
            <blockquote className="ink-title mx-auto max-w-2xl font-serif text-[1.9rem] italic leading-snug text-white md:text-[2.3rem]"><Rich text={b.text} /></blockquote>
          </figure>
        </Reveal>
      );
    case "hook":
      return (
        <Reveal>
          <div id={sectionNo ? "o-gancho" : undefined} className="hook-card print-avoid relative mt-2 scroll-mt-24 overflow-hidden rounded-3xl border border-lime-400/20 bg-gradient-to-br from-emerald-500/[.12] via-transparent to-lime-400/[.06] p-7 md:p-10">
            <div className="font-mono text-[.7rem] tracking-[.22em] text-lime-400">{sectionNo ? `${String(sectionNo).padStart(2, "0")} · ` : ""}O GANCHO</div>
            <p className="ink-title mt-3 font-serif text-[1.65rem] italic leading-snug text-white md:text-[2rem]"><Rich text={b.text} /></p>
          </div>
        </Reveal>
      );
    case "callout": {
      const c = CALLOUT[b.kind] ?? CALLOUT.tip;
      const I = c.icon;
      return (
        <Reveal>
          <aside className={`print-avoid mt-7 rounded-2xl border p-5 md:p-6 ${c.cls}`}>
            <div className="flex items-center gap-2 font-display text-sm font-bold"><I size={17} />{b.title || c.label}</div>
            <div className="prose-gd -mt-2 text-[.98rem]">{b.body.map((x, i) => <BlockView key={i} b={x} idx={i} chapterSlug={chapterSlug} />)}</div>
          </aside>
        </Reveal>
      );
    }
    case "tools":
      return (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {b.items.map((t, i) => (
            <Reveal key={i} delay={Math.min(i * 0.05, 0.25)}>
              <div className="card print-avoid h-full p-5 transition hover:-translate-y-0.5 hover:border-emerald-400/30">
                <div className="flex items-center justify-between gap-2">
                  <a href={t.url} target="_blank" rel="noopener noreferrer" className="ink-title font-display text-lg font-bold text-white no-underline hover:text-lime-400">{t.name}</a>
                  {t.url && <a href={t.url} target="_blank" rel="noopener noreferrer" className="text-mist-400 hover:text-lime-400" aria-label={`Abrir ${t.name}`}><ExternalLink size={15} /></a>}
                </div>
                <p className="mt-2 text-[.93rem] leading-relaxed"><span className="font-semibold text-emerald-400">Para que serve: </span><Rich text={t.what} /></p>
                {t.how && <p className="mt-2 text-[.93rem] leading-relaxed"><span className="font-semibold text-lime-400">Como usar: </span><Rich text={t.how} /></p>}
              </div>
            </Reveal>
          ))}
        </div>
      );
    case "steps":
      return (
        <ol className="relative mt-7 space-y-1 border-l border-white/10 pl-7 hairline">
          {b.items.map((s, i) => (
            <Reveal key={i} delay={Math.min(i * 0.03, 0.2)}>
              <li className="print-avoid relative pb-5">
                <span className="absolute -left-[2.35rem] flex h-8 w-8 items-center justify-center rounded-full border border-lime-400/40 bg-ink-900 font-mono text-xs font-bold text-lime-400">{i + 1}</span>
                <div className="ink-title font-display text-[1.05rem] font-bold text-white"><Rich text={s.title} /></div>
                <p className="mt-1"><Rich text={s.text} /></p>
              </li>
            </Reveal>
          ))}
        </ol>
      );
    case "flow":
      return (
        <Reveal>
          <div className="print-avoid my-8 flex flex-wrap items-center gap-2">
            {b.items.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="rounded-xl border border-emerald-400/25 bg-emerald-400/[.06] px-3.5 py-2 text-sm font-semibold text-emerald-300"><span className="mr-1.5 font-mono text-xs text-lime-400">{i + 1}</span><Rich text={s} /></div>
                {i < b.items.length - 1 && <ArrowRight size={16} className="text-mist-500" />}
              </div>
            ))}
          </div>
        </Reveal>
      );
    case "days":
      return (
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {b.items.map((d, i) => (
            <Reveal key={i} delay={Math.min(i * 0.04, 0.3)}>
              <div className="card print-avoid h-full p-4">
                <div className="font-mono text-xs font-bold tracking-[.15em] text-lime-400">{d.day.toUpperCase()}</div>
                <p className="mt-1.5 text-[.95rem] leading-relaxed"><Rich text={d.task} /></p>
              </div>
            </Reveal>
          ))}
        </div>
      );
    case "msg": {
      const c = CH[b.channel] ?? CH.WhatsApp;
      const I = c.icon;
      return (
        <Reveal>
          <div className="card print-avoid mt-6 overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-white/[.06] px-5 py-3 hairline">
              <div className="flex items-center gap-2 text-sm font-semibold"><I size={16} className={c.color} /><span className="ink-title text-white">{b.channel}</span>{b.title && <span className="muted text-mist-400">· {b.title}</span>}</div>
              <CopyBtn text={b.text} />
            </div>
            <div className="p-5">
              <div className="max-w-xl whitespace-pre-line rounded-2xl rounded-tl-md bg-emerald-500/[.10] px-4 py-3 text-[.95rem] leading-relaxed">{b.text}</div>
            </div>
          </div>
        </Reveal>
      );
    }
    case "case":
      return (
        <Reveal>
          <div className="print-avoid mt-8 rounded-3xl border border-white/10 bg-gradient-to-b from-white/[.04] to-transparent p-6 md:p-8 hairline">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-400/10 px-3 py-1 font-mono text-[.68rem] font-bold tracking-[.15em] text-lime-400"><FlaskConical size={12} />CASO HIPOTÉTICO</span>
              <span className="ink-title font-display text-lg font-bold text-white">{b.title}</span>
            </div>
            <div className="prose-gd">{b.body.map((x, i) => <BlockView key={i} b={x} idx={i} chapterSlug={chapterSlug} />)}</div>
          </div>
        </Reveal>
      );
    case "proposal":
      return (
        <Reveal>
          <div className="print-avoid mt-8 rounded-2xl border border-white/10 bg-[#0e1210] p-6 font-[450] md:p-8 hairline">
            <div className="flex items-center gap-2 font-mono text-[.7rem] font-bold tracking-[.18em] text-emerald-400"><FileText size={14} />MODELO · {b.title.toUpperCase()}</div>
            <div className="prose-gd text-[.97rem]">{b.body.map((x, i) => <BlockView key={i} b={x} idx={i} chapterSlug={chapterSlug} />)}</div>
          </div>
        </Reveal>
      );
    case "price":
      return (
        <div className="mt-7">
          <div className="grid gap-3 md:grid-cols-3">
            {b.items.map((p, i) => (
              <Reveal key={i} delay={i * 0.07}>
                <div className={`card print-avoid relative h-full p-5 ${p.tag ? "border-lime-400/40 shadow-glow" : ""}`}>
                  {p.tag && <span className="absolute -top-2.5 right-4 rounded-full bg-lime-400 px-2.5 py-0.5 text-[.68rem] font-bold text-ink-950">{p.tag}</span>}
                  <div className="font-mono text-xs tracking-[.15em] text-emerald-400">{p.name.toUpperCase()}</div>
                  <div className="ink-title mt-2 font-display text-[1.6rem] font-extrabold text-white">{p.price}</div>
                  <p className="mt-2 text-[.92rem] leading-relaxed"><Rich text={p.desc} /></p>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="muted mt-3 text-xs text-mist-400">{b.note ?? "Valores ilustrativos para referência — ajuste à sua região, experiência e escopo. Não são valores comprovados de mercado."}</p>
        </div>
      );
    case "table":
      return (
        <Reveal>
          <div className="print-avoid mt-7 overflow-x-auto rounded-2xl border border-white/10 hairline">
            <table className="w-full min-w-[520px] border-collapse text-left text-[.92rem]">
              <thead><tr className="bg-white/[.04]">{b.head.map((h, i) => <th key={i} className="ink-title px-4 py-3 font-display text-[.8rem] font-bold uppercase tracking-wider text-white"><Rich text={h} /></th>)}</tr></thead>
              <tbody>{b.rows.map((r, i) => <tr key={i} className="border-t border-white/[.06] align-top hairline">{r.map((c, j) => <td key={j} className={`px-4 py-3 ${j === 0 ? "font-semibold text-mist-100" : ""}`}><Rich text={c} /></td>)}</tr>)}</tbody>
            </table>
            {b.caption && <div className="muted border-t border-white/[.06] px-4 py-2.5 text-xs text-mist-400 hairline"><Rich text={b.caption} /></div>}
          </div>
        </Reveal>
      );
    case "chart": {
      const max = Math.max(...b.items.map((x) => x.value), 1);
      return <ChartBars title={b.title} items={b.items} max={max} note={b.note} />;
    }
    case "stats":
      return (
        <div className="my-10 grid grid-cols-2 gap-3 md:grid-cols-4">
          {b.items.map((s, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <div className="card print-avoid p-5">
                <div className="ink-title font-display text-[2.2rem] font-extrabold leading-none text-white"><span className="text-gradient"><Counter value={s.value} prefix={s.prefix} suffix={s.suffix} /></span></div>
                <div className="muted mt-2 text-sm text-mist-400">{s.label}</div>
              </div>
            </Reveal>
          ))}
        </div>
      );
    case "compare": return <CompareBoard />;
    case "sources":
      return (
        <Reveal>
          <div className="card print-avoid mt-7 p-5">
            <div className="mb-2 flex items-center gap-2 font-mono text-[.7rem] font-bold tracking-[.18em] text-emerald-400"><Link2 size={14} />FONTES OFICIAIS</div>
            <ul className="space-y-2.5 text-[.95rem]">{b.items.map((s, i) => <li key={i}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a>{s.note && <span className="muted text-mist-400"> — <Rich text={s.note} /></span>}</li>)}</ul>
          </div>
        </Reveal>
      );
  }
}

function ChartBars({ title, items, max, note }: { title: string; items: { label: string; value: number; display: string }[]; max: number; note?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const still = useStatic();
  const show = still || inView;
  return (
    <div ref={ref} className="card print-avoid mt-7 p-5 md:p-6">
      <div className="ink-title font-display text-[1.02rem] font-bold text-white">{title}</div>
      <div className="mt-4 space-y-3">
        {items.map((it, i) => (
          <div key={i}>
            <div className="mb-1 flex justify-between gap-3 text-[.85rem]"><span className="text-mist-300 muted">{it.label}</span><span className="font-mono font-semibold text-lime-400">{it.display}</span></div>
            <div className="h-2.5 overflow-hidden rounded-full bg-white/[.06]">
              <div className="print-keep-grad h-full rounded-full bg-gradient-to-r from-emerald-500 to-lime-400" style={{ width: show ? `${(it.value / max) * 100}%` : "0%", transition: still ? "none" : `width 1.2s cubic-bezier(.16,1,.3,1) ${i * 0.08}s` }} />
            </div>
          </div>
        ))}
      </div>
      {note && <p className="muted mt-4 text-xs text-mist-400"><Rich text={note} /></p>}
    </div>
  );
}
