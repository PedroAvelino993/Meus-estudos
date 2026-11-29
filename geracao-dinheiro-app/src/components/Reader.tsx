// Leitor: barra superior com progresso, sumário lateral, capítulo e navegação anterior/próximo.
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowLeft, ArrowRight, BookOpen, Check, Home, Menu, Moon, Printer, Sun, X, ArrowUp, Clock } from "lucide-react";
import { CHAPTERS, type Chapter } from "../content/chapters";
import { go, markDone, setSaved, useSaved } from "../lib/store";
import { BlockView, StaticCtx } from "./Blocks";
import { Icon } from "./icons";
import { photo } from "../lib/photos";

export function TocList({ current, onPick }: { current?: string; onPick?: () => void }) {
  const saved = useSaved();
  const groups: [string, Chapter[]][] = [
    ["Começo", CHAPTERS.filter((c) => c.kind === "intro" || c.kind === "map")],
    ["As 10 oportunidades", CHAPTERS.filter((c) => c.kind === "idea")],
    ["Capítulos extras", CHAPTERS.filter((c) => c.kind === "extra" || c.kind === "special")],
    ["Plano e referências", CHAPTERS.filter((c) => c.kind === "plan" || c.kind === "ref")],
  ];
  return (
    <div className="space-y-7">
      {groups.map(([g, list]) => (
        <div key={g}>
          <div className="mb-2 px-3 font-mono text-[.68rem] tracking-[.22em] text-mist-500">{g.toUpperCase()}</div>
          {list.map((c) => {
            const done = saved.done.includes(c.slug);
            return (
              <button key={c.slug} onClick={() => { go("cap/" + c.slug); onPick?.(); }}
                className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${current === c.slug ? "bg-lime-400/10 text-white" : "text-mist-300 hover:bg-white/[.04] hover:text-white"}`}>
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${current === c.slug ? "border-lime-400/50 text-lime-400" : "border-white/10 text-emerald-400"}`}><Icon name={c.icon} size={16} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-[.65rem] tracking-[.15em] text-mist-500">{c.label.toUpperCase()}</span>
                  <span className="block truncate text-[.9rem] font-semibold">{c.title}</span>
                </span>
                {done && <Check size={15} className="shrink-0 text-lime-400" />}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function Sumario() {
  const saved = useSaved();
  return (
    <div className="glow-bg min-h-[100svh] px-5 pb-24 pt-8 md:px-10">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between">
          <button onClick={() => go("")} className="inline-flex items-center gap-2 text-sm font-semibold text-mist-300 hover:text-lime-400"><ArrowLeft size={16} />Capa</button>
          <span className="font-mono text-xs text-mist-400">{saved.done.length}/{CHAPTERS.length} capítulos lidos</span>
        </div>
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-10 font-display text-5xl font-extrabold tracking-tight md:text-7xl">Sumário<span className="font-serif font-normal italic text-gradient"> interativo</span></motion.h1>
        <p className="mt-4 max-w-2xl text-mist-300">Toque em qualquer capítulo para ir direto a ele. Os capítulos concluídos ganham um ✓ — seu progresso fica salvo neste aparelho.</p>
        <div className="mt-12 grid gap-3 md:grid-cols-2">
          {CHAPTERS.map((c, i) => {
            const done = saved.done.includes(c.slug);
            return (
              <motion.button key={c.slug} onClick={() => go("cap/" + c.slug)} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.035, 0.5) }} whileTap={{ scale: 0.985 }}
                className={`card group flex items-start gap-4 p-5 text-left transition hover:-translate-y-0.5 hover:border-lime-400/30 ${c.kind === "idea" ? "" : "bg-white/[.02]"}`}>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 text-emerald-400 transition group-hover:border-lime-400/50 group-hover:text-lime-400"><Icon name={c.icon} size={20} /></span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 font-mono text-[.68rem] tracking-[.18em] text-lime-400">{c.label.toUpperCase()}<span className="text-mist-500">· {c.minutes} MIN</span>{done && <Check size={13} />}</span>
                  <span className="mt-1 block font-display text-lg font-bold leading-snug text-white">{c.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-mist-400">{c.subtitle}</span>
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ChapterHero({ c, idx }: { c: Chapter; idx: number }) {
  return (
    <header className="relative pt-28 md:pt-36">
      <div className="deco pointer-events-none absolute -right-10 top-16 select-none font-display text-[10rem] font-extrabold leading-none text-white/[.035] md:text-[16rem]">{c.ideaNo ? String(c.ideaNo).padStart(2, "0") : String(idx + 1).padStart(2, "0")}</div>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-lime-400/30 bg-lime-400/10 text-lime-400"><Icon name={c.icon} size={19} /></span>
        <span className="font-mono text-xs tracking-[.22em] text-lime-400">{c.label.toUpperCase()}</span>
        <span className="muted inline-flex items-center gap-1 font-mono text-xs text-mist-500"><Clock size={12} />{c.minutes} min</span>
      </motion.div>
      <motion.h1 initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.08, ease: [0.16, 1, 0.3, 1] }} className="ink-title relative mt-6 font-display text-[2.4rem] font-extrabold leading-[1.02] tracking-tight text-white md:text-[3.6rem]">{c.title}</motion.h1>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="muted relative mt-5 max-w-2xl font-serif text-[1.45rem] italic leading-snug text-mist-300 md:text-[1.7rem]">{c.subtitle}</motion.p>
      <motion.div initial={{ width: 0 }} animate={{ width: 96 }} transition={{ delay: 0.4, duration: 0.8 }} className="mt-8 h-[3px] rounded bg-gradient-to-r from-emerald-500 to-lime-400" />
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.9, ease: [0.16, 1, 0.3, 1] }} className="relative mb-6 mt-10 overflow-hidden rounded-[1.75rem] border border-white/10">
        <motion.img src={photo(c.slug)} alt="" initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }} className="aspect-[16/9] w-full object-cover md:aspect-[21/9]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/10 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-transparent to-lime-400/10 mix-blend-overlay" />
        <div className="absolute bottom-4 left-5 flex items-center gap-2 font-mono text-[.65rem] tracking-[.22em] text-white/80 md:bottom-6 md:left-7"><span className="h-1.5 w-1.5 rounded-full bg-lime-400" />{c.label.toUpperCase()}</div>
      </motion.div>
    </header>
  );
}

export function ChapterBody({ c }: { c: Chapter }) {
  // Nos capítulos de ideia, o gancho é a etapa 01 e as seções seguem de 02 a 12.
  const hookFirst = c.kind === "idea" && c.blocks[0]?.t === "hook";
  let sec = hookFirst ? 1 : 0;
  return <div className="prose-gd">{c.blocks.map((b, i) => <BlockView key={i} b={b} idx={i} sectionNo={b.t === "section" ? ++sec : b.t === "hook" && hookFirst && i === 0 ? 1 : undefined} chapterSlug={c.slug} />)}</div>;
}

export function Reader({ slug }: { slug: string }) {
  const saved = useSaved();
  const idx = Math.max(0, CHAPTERS.findIndex((c) => c.slug === slug));
  const c = CHAPTERS[idx];
  const prev = CHAPTERS[idx - 1], next = CHAPTERS[idx + 1];
  const [menu, setMenu] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const sections = useMemo(() => {
    const list = c.blocks.filter((b) => b.t === "section") as { id: string; title: string }[];
    return c.kind === "idea" && c.blocks[0]?.t === "hook" ? [{ id: "o-gancho", title: "O gancho" }, ...list] : list;
  }, [c]);
  const restored = useRef(false);

  // posição salva / topo ao trocar de capítulo
  useEffect(() => {
    const y = saved.last?.slug === slug && !restored.current ? saved.last.y : 0;
    restored.current = true;
    requestAnimationFrame(() => window.scrollTo({ top: y }));
    setMenu(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);
  useEffect(() => {
    let t = 0;
    const f = () => {
      setShowTop(scrollY > 900);
      clearTimeout(t);
      t = window.setTimeout(() => {
        setSaved({ last: { slug, y: Math.round(scrollY) } });
        const p = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
        if (p > 0.92) markDone(slug);
      }, 250);
    };
    addEventListener("scroll", f, { passive: true }); return () => { removeEventListener("scroll", f); clearTimeout(t); };
  }, [slug]);
  // teclado: ← →
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.target instanceof HTMLInputElement) return; if (e.key === "ArrowRight" && next) go("cap/" + next.slug); if (e.key === "ArrowLeft" && prev) go("cap/" + prev.slug); };
    addEventListener("keydown", f); return () => removeEventListener("keydown", f);
  }, [next, prev]);

  const overall = (saved.done.length + (saved.done.includes(slug) ? 0 : 0)) / CHAPTERS.length;

  return (
    <StaticCtx.Provider value={saved.reading}>
      <div className="reader-surface glow-bg min-h-[100svh]">
        {/* barra superior */}
        <div className="topbar no-print fixed inset-x-0 top-0 z-40 border-b border-white/[.06] bg-ink-950/75 backdrop-blur-xl hairline">
          <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-3 md:px-6">
            <button onClick={() => setMenu(true)} className="flex h-10 w-10 items-center justify-center rounded-xl text-mist-200 hover:bg-white/5 hover:text-lime-400" aria-label="Sumário"><Menu size={20} /></button>
            <button onClick={() => go("")} className="hidden h-10 w-10 items-center justify-center rounded-xl text-mist-200 hover:bg-white/5 hover:text-lime-400 sm:flex" aria-label="Capa"><Home size={18} /></button>
            <div className="min-w-0 flex-1 px-1">
              <div className="truncate font-mono text-[.65rem] tracking-[.2em] text-lime-400">{c.label.toUpperCase()}</div>
              <div className="ink-title truncate text-sm font-semibold text-white">{c.title}</div>
            </div>
            <div className="hidden items-center gap-2 font-mono text-xs text-mist-400 md:flex"><BookOpen size={14} />{Math.round(overall * 100)}% do livro</div>
            <button onClick={() => setSaved({ reading: !saved.reading })} className="flex h-10 items-center gap-1.5 rounded-xl px-2.5 text-sm text-mist-200 hover:bg-white/5 hover:text-lime-400" title="Modo leitura">{saved.reading ? <Moon size={18} /> : <Sun size={18} />}<span className="hidden sm:inline">{saved.reading ? "Modo escuro" : "Modo leitura"}</span></button>
            <button onClick={() => go("imprimir")} className="flex h-10 w-10 items-center justify-center rounded-xl text-mist-200 hover:bg-white/5 hover:text-lime-400" title="Imprimir / PDF"><Printer size={18} /></button>
          </div>
          <motion.div className="h-[3px] origin-left bg-gradient-to-r from-emerald-500 to-lime-400" style={{ scaleX: bar }} />
        </div>

        {/* gaveta do sumário */}
        <AnimatePresence>
          {menu && (
            <>
              <motion.div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenu(false)} />
              <motion.aside className="fixed inset-y-0 left-0 z-50 w-[min(380px,88vw)] overflow-y-auto border-r border-white/10 bg-ink-900 p-4" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", stiffness: 320, damping: 34 }}>
                <div className="mb-5 flex items-center justify-between px-2">
                  <button onClick={() => go("sumario")} className="font-display text-lg font-extrabold text-white hover:text-lime-400">Sumário</button>
                  <button onClick={() => setMenu(false)} className="flex h-9 w-9 items-center justify-center rounded-lg text-mist-300 hover:bg-white/5"><X size={18} /></button>
                </div>
                <div className="mb-5 px-3"><div className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-gradient-to-r from-emerald-500 to-lime-400" style={{ width: overall * 100 + "%" }} /></div><div className="mt-1.5 font-mono text-[.68rem] text-mist-500">{saved.done.length} de {CHAPTERS.length} capítulos concluídos</div></div>
                <TocList current={slug} onPick={() => setMenu(false)} />
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.main key={slug} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto grid max-w-6xl gap-10 px-5 pb-28 md:px-8 lg:grid-cols-[minmax(0,1fr)_220px]">
            <article className="min-w-0 max-w-[46rem]">
              <ChapterHero c={c} idx={idx} />
              {sections.length > 2 && (
                <nav className="no-print mt-8 flex flex-wrap gap-2 lg:hidden">
                  {sections.map((s, i) => <a key={s.id} href={"#/cap/" + slug} onClick={(e) => { e.preventDefault(); document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth" }); }} className="rounded-full border border-white/10 px-3 py-1 text-xs text-mist-300 hover:border-lime-400/50 hover:text-lime-400">{String(i + 1).padStart(2, "0")} {s.title}</a>)}
                </nav>
              )}
              <ChapterBody c={c} />

              {/* navegação entre capítulos */}
              <div className="no-print mt-20 grid gap-3 sm:grid-cols-2">
                {prev ? <button onClick={() => go("cap/" + prev.slug)} className="card group p-5 text-left transition hover:border-lime-400/30"><span className="inline-flex items-center gap-1.5 font-mono text-xs text-mist-400 group-hover:text-lime-400"><ArrowLeft size={14} />ANTERIOR</span><span className="ink-title mt-1 block font-display font-bold text-white">{prev.title}</span></button> : <span />}
                {next && <button onClick={() => { markDone(slug); go("cap/" + next.slug); }} className="group rounded-[1.25rem] bg-lime-400 p-5 text-left text-ink-950 transition hover:shadow-[0_0_40px_-8px_rgba(198,241,53,.7)] active:scale-[.99]"><span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold">PRÓXIMO CAPÍTULO<ArrowRight size={14} className="transition group-hover:translate-x-1" /></span><span className="mt-1 block font-display font-extrabold">{next.title}</span></button>}
                {!next && <button onClick={() => { markDone(slug); go(""); }} className="rounded-[1.25rem] bg-lime-400 p-5 text-left font-display font-extrabold text-ink-950">Fim do livro — voltar à capa</button>}
              </div>
            </article>
            {/* índice do capítulo (desktop) */}
            {sections.length > 2 && (
              <aside className="no-print hidden lg:block">
                <div className="sticky top-24 pt-36">
                  <div className="mb-3 font-mono text-[.65rem] tracking-[.22em] text-mist-500">NESTE CAPÍTULO</div>
                  <SectionSpy sections={sections} />
                </div>
              </aside>
            )}
          </motion.main>
        </AnimatePresence>

        <AnimatePresence>
          {showTop && (
            <motion.button className="no-print fixed bottom-5 right-5 z-30 flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-ink-800/90 text-lime-400 shadow-lg backdrop-blur hover:border-lime-400/50"
              initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} onClick={() => scrollTo({ top: 0, behavior: "smooth" })} aria-label="Voltar ao topo"><ArrowUp size={20} /></motion.button>
          )}
        </AnimatePresence>
      </div>
    </StaticCtx.Provider>
  );
}

function SectionSpy({ sections, offset = 0 }: { sections: { id: string; title: string }[]; offset?: number }) {
  const [active, setActive] = useState(sections[0]?.id);
  useEffect(() => {
    const io = new IntersectionObserver((es) => { const v = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]; if (v) setActive(v.target.id); }, { rootMargin: "-20% 0px -70% 0px" });
    sections.forEach((s) => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [sections]);
  return (
    <ul className="space-y-0.5 border-l border-white/10 hairline">
      {sections.map((s, i) => (
        <li key={s.id}>
          <button onClick={() => document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth" })} className={`-ml-px block border-l-2 py-1.5 pl-3 text-left text-[.8rem] leading-snug transition ${active === s.id ? "border-lime-400 text-white" : "border-transparent text-mist-400 hover:text-mist-200"}`}>
            <span className="mr-1.5 font-mono text-[.65rem] text-lime-400/80">{String(i + 1 + offset).padStart(2, "0")}</span>{s.title}
          </button>
        </li>
      ))}
    </ul>
  );
}
