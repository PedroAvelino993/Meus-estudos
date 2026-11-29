// Capa: composição editorial com profundidade sutil (parallax no mouse / giroscópio).
import { useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, BookOpen, Download, ListTree, RotateCcw } from "lucide-react";
import { CHAPTERS, IDEAS } from "../content/chapters";
import { go, useSaved } from "../lib/store";
import { Icon } from "./icons";
import { Counter } from "./Blocks";
import { photo } from "../lib/photos";

export function Cover() {
  const saved = useSaved();
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 20 }), sy = useSpring(my, { stiffness: 60, damping: 20 });
  const tx1 = useTransform(sx, (v) => v * 18), ty1 = useTransform(sy, (v) => v * 18);
  const tx2 = useTransform(sx, (v) => v * -10), ty2 = useTransform(sy, (v) => v * -10);
  useEffect(() => {
    const f = (e: PointerEvent) => { mx.set(e.clientX / innerWidth - 0.5); my.set(e.clientY / innerHeight - 0.5); };
    addEventListener("pointermove", f); return () => removeEventListener("pointermove", f);
  }, [mx, my]);
  const last = saved.last && CHAPTERS.find((c) => c.slug === saved.last!.slug);
  const pct = Math.round((saved.done.length / CHAPTERS.length) * 100);
  const words = CHAPTERS.reduce((a, c) => a + c.minutes, 0);

  return (
    <div className="glow-bg relative min-h-[100svh] overflow-hidden">
      {/* moldura editorial */}
      <div className="deco pointer-events-none absolute inset-4 rounded-[2rem] border border-white/[.06] md:inset-6" />
      <motion.div style={{ x: tx2, y: ty2 }} className="deco pointer-events-none absolute -right-40 top-10 h-[38rem] w-[38rem] rounded-full border border-emerald-400/10" />
      <motion.div style={{ x: tx1, y: ty1 }} className="deco pointer-events-none absolute -right-20 top-32 h-[26rem] w-[26rem] rounded-full border border-lime-400/10" />

      <div className="relative mx-auto flex min-h-[100svh] max-w-6xl flex-col px-6 pb-10 pt-10 md:px-12">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-400 text-ink-950"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 17l5-5 4 4 7-8" /></svg></div>
            <div className="leading-tight"><div className="font-display text-sm font-extrabold tracking-wide">GERAÇÃO DO DINHEIRO</div><div className="font-mono text-[.65rem] tracking-[.25em] text-mist-400">EDIÇÃO 2026 · E-BOOK INTERATIVO</div></div>
          </div>
          <button onClick={() => go("sumario")} className="hidden items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-mist-200 transition hover:border-lime-400/50 hover:text-lime-400 sm:flex"><ListTree size={16} />Sumário</button>
        </header>

        <div className="grid flex-1 items-center gap-12 py-12 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="inline-flex items-center gap-2 rounded-full border border-lime-400/25 bg-lime-400/[.06] px-3.5 py-1.5 font-mono text-[.7rem] tracking-[.2em] text-lime-400">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-lime-400" />MANUAL DE NEGÓCIOS PARA JOVENS
            </motion.div>
            <h1 className="mt-6 font-display font-extrabold leading-[.88] tracking-tight">
              <motion.span className="block text-[17vw] sm:text-[6.8rem] lg:text-[7.6rem]" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>A GERAÇÃO</motion.span>
              <motion.span className="block font-serif text-[15vw] font-normal italic leading-[1] text-gradient sm:text-[6.2rem] lg:text-[7rem]" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}>do dinheiro</motion.span>
            </h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-7 max-w-xl text-lg leading-relaxed text-mist-200 md:text-xl">
              <strong className="text-white">10 maneiras inteligentes de ganhar dinheiro sendo adolescente em 2026</strong> — com planos de negócio simplificados, ferramentas reais, preços, roteiros de abordagem e um plano de 30 dias.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }} className="mt-9 flex flex-wrap gap-3">
              {last ? (
                <button onClick={() => go("cap/" + last.slug)} className="group inline-flex items-center gap-2 rounded-full bg-lime-400 px-6 py-3.5 font-display font-bold text-ink-950 transition hover:shadow-[0_0_40px_-6px_rgba(198,241,53,.7)] active:scale-[.98]">
                  <BookOpen size={18} />Continuar: {last.label}<ArrowRight size={18} className="transition group-hover:translate-x-1" />
                </button>
              ) : (
                <button onClick={() => go("cap/introducao")} className="group inline-flex items-center gap-2 rounded-full bg-lime-400 px-6 py-3.5 font-display font-bold text-ink-950 transition hover:shadow-[0_0_40px_-6px_rgba(198,241,53,.7)] active:scale-[.98]">
                  Começar a leitura<ArrowRight size={18} className="transition group-hover:translate-x-1" />
                </button>
              )}
              <button onClick={() => go("sumario")} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3.5 font-display font-semibold text-white transition hover:border-lime-400/50 hover:text-lime-400"><ListTree size={18} />Sumário</button>
              <a href="./a-geracao-do-dinheiro.pdf" download className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3.5 font-display font-semibold text-white transition hover:border-lime-400/50 hover:text-lime-400"><Download size={18} />PDF</a>
            </motion.div>
            {saved.done.length > 0 && <div className="mt-5 flex items-center gap-3 text-sm text-mist-400"><div className="h-1.5 w-40 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-gradient-to-r from-emerald-500 to-lime-400" style={{ width: pct + "%" }} /></div>{pct}% lido <button onClick={() => go("cap/introducao")} className="inline-flex items-center gap-1 hover:text-lime-400"><RotateCcw size={13} />recomeçar</button></div>}
          </div>

          {/* composição: cartões das 10 ideias com profundidade */}
          <motion.div style={{ x: tx1, y: ty1 }} className="relative hidden h-[30rem] lg:block">
            {IDEAS.map((c, i) => {
              const a = (i / IDEAS.length) * Math.PI * 2 - Math.PI / 2, r = 175;
              return (
                <motion.button key={c.slug} onClick={() => go("cap/" + c.slug)} title={c.title}
                  className="absolute left-1/2 top-1/2 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-ink-800/80 text-emerald-300 backdrop-blur transition hover:border-lime-400/60 hover:text-lime-400"
                  style={{ marginLeft: Math.cos(a) * r - 28, marginTop: Math.sin(a) * r - 28 }}
                  initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1, y: [0, -6, 0] }}
                  transition={{ delay: 0.4 + i * 0.06, y: { duration: 4 + (i % 3), repeat: Infinity, ease: "easeInOut", delay: i * 0.2 } }}>
                  <Icon name={c.icon} size={22} />
                </motion.button>
              );
            })}
            <div className="absolute left-1/2 top-1/2 flex h-56 w-56 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center overflow-hidden rounded-full border border-lime-400/30 text-center shadow-glow">
              <img src={photo("capa")} alt="" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-b from-ink-950/30 via-ink-950/55 to-emerald-900/70" />
              <div className="relative font-display text-6xl font-extrabold text-white"><Counter value={10} /></div>
              <div className="relative font-mono text-[.65rem] tracking-[.25em] text-lime-400">OPORTUNIDADES</div>
            </div>
          </motion.div>
        </div>

        {/* vitrine de fotos das 10 ideias */}
        <div className="-mx-6 mb-8 md:-mx-12">
          <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-3 [scrollbar-width:none] md:px-12">
            {IDEAS.map((c, i) => (
              <motion.button key={c.slug} onClick={() => go("cap/" + c.slug)} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 + i * 0.06, duration: 0.6 }}
                className="group relative h-44 w-40 shrink-0 snap-start overflow-hidden rounded-2xl border border-white/10 text-left md:h-52 md:w-48">
                <img src={photo(c.slug)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-transparent" />
                <div className="absolute inset-x-3 bottom-3">
                  <div className="font-mono text-[.6rem] tracking-[.2em] text-lime-400">{c.label.toUpperCase()}</div>
                  <div className="mt-1 line-clamp-3 font-display text-[.85rem] font-bold leading-tight text-white">{c.title}</div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-white/[.07] pt-6 sm:grid-cols-4">
          {[["10", "planos de negócio"], ["12", "etapas por capítulo"], ["30", "dias de plano de ação"], [String(words), "minutos de leitura"]].map(([v, l], i) => (
            <div key={i}><div className="font-display text-3xl font-extrabold text-white"><Counter value={Number(v)} /></div><div className="text-sm text-mist-400">{l}</div></div>
          ))}
        </div>
      </div>
    </div>
  );
}
