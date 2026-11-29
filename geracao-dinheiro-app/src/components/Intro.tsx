// Abertura cinematográfica (≈4 s, pode pular). Toca uma vez por sessão.
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const WORDS = ["habilidade", "oferta", "cliente", "renda"];

export function Intro({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [year, setYear] = useState(2016);
  useEffect(() => {
    const t: number[] = [];
    t.push(window.setTimeout(() => setStep(1), 350));
    WORDS.forEach((_, i) => t.push(window.setTimeout(() => setStep(2 + i), 900 + i * 380)));
    t.push(window.setTimeout(() => setStep(6), 2550));
    t.push(window.setTimeout(() => setStep(7), 4100));
    t.push(window.setTimeout(onDone, 4700));
    let y = 2016; const iv = window.setInterval(() => { y += 1; setYear(Math.min(y, 2026)); if (y >= 2026) clearInterval(iv); }, 70);
    return () => { t.forEach(clearTimeout); clearInterval(iv); };
  }, [onDone]);

  return (
    <AnimatePresence>
      {step < 7 && (
        <motion.div key="intro" className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-ink-950" exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
          {/* grade e brilho */}
          <motion.div className="absolute inset-0 opacity-[.18]" style={{ backgroundImage: "linear-gradient(rgba(198,241,53,.25) 1px, transparent 1px), linear-gradient(90deg, rgba(198,241,53,.25) 1px, transparent 1px)", backgroundSize: "64px 64px", maskImage: "radial-gradient(circle at 50% 50%, black, transparent 70%)" }}
            initial={{ scale: 1.25, opacity: 0 }} animate={{ scale: 1, opacity: 0.18 }} transition={{ duration: 3.5, ease: "easeOut" }} />
          <motion.div className="absolute h-[60vmax] w-[60vmax] rounded-full" style={{ background: "radial-gradient(circle, rgba(16,185,129,.35), transparent 60%)" }} initial={{ scale: 0.2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 2.6, ease: [0.16, 1, 0.3, 1] }} />
          {/* linha de crescimento sendo desenhada */}
          <svg className="absolute inset-x-0 bottom-[18%] mx-auto w-[min(860px,92vw)]" viewBox="0 0 860 220" fill="none">
            <motion.path d="M10 200 L150 170 L250 182 L380 120 L470 138 L600 70 L700 84 L850 14" stroke="url(#g)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
              initial={{ pathLength: 0 } as any} animate={{ pathLength: step >= 1 ? 1 : 0 } as any} transition={{ duration: 2.2, ease: [0.65, 0, 0.35, 1] }} />
            <defs><linearGradient id="g" x1="0" x2="1"><stop stopColor="#10b981" /><stop offset="1" stopColor="#c6f135" /></linearGradient></defs>
          </svg>
          <div className="relative text-center">
            <motion.div className="font-mono text-sm tracking-[.5em] text-lime-400" initial={{ opacity: 0 }} animate={{ opacity: step >= 1 ? 1 : 0 }}>{year}</motion.div>
            <div className="relative mt-6 h-[1.3em] font-serif text-5xl italic text-white md:text-7xl">
              <AnimatePresence mode="wait">
                {step >= 2 && step < 6 && (
                  <motion.span key={step} className="absolute inset-x-0" initial={{ opacity: 0, y: 24, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -24, filter: "blur(8px)" }} transition={{ duration: 0.3 }}>
                    {WORDS[step - 2]}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
            {step >= 6 && (
              <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} className="-mt-[1.3em]">
                <div className="font-display text-[11vw] font-extrabold leading-[.9] tracking-tight text-white md:text-8xl">A GERAÇÃO</div>
                <div className="font-serif text-[9vw] italic leading-[1] text-gradient md:text-7xl">do dinheiro</div>
                <motion.div className="mx-auto mt-6 h-px bg-lime-400/60" initial={{ width: 0 }} animate={{ width: 220 }} transition={{ duration: 1, delay: 0.3 }} />
              </motion.div>
            )}
          </div>
          <button onClick={onDone} className="absolute bottom-6 right-6 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-mist-300 transition hover:border-lime-400/60 hover:text-lime-400">Pular abertura</button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
