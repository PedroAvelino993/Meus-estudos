// Menu principal: dois lutadores frente a frente no octógono, com três botões.
import { useEffect, useMemo, useRef } from "react";
import { Play, Plus, Settings } from "lucide-react";
import { DEFAULT_APPEARANCE, type Appearance } from "../art/appearance";
import { POSES } from "../art/poses";
import type { Key } from "../fight/anim";
import { standFrame, Stage } from "../fight/stage";
import { ORGS } from "../game/data";

const SHOW_A: Appearance = { ...DEFAULT_APPEARANCE, skin: 4, hair: 2, beard: 2, shortBase: "#111318", shortAccent: "#c8102e", shortPattern: 1, gloves: "#b81d24", tattoos: ["braco"] };
const SHOW_B: Appearance = { ...DEFAULT_APPEARANCE, skin: 0, hair: 10, hairColor: 7, beard: 3, beardColor: 7, face: 3, nose: 3, shortBase: "#f4f4f4", shortAccent: "#0b3d91", shortPattern: 6, gloves: "#1f4fb8", body: "musculoso", tattoos: ["peito"] };

export default function MenuScreen({ hasSave, playerApp, onNew, onContinue, onSettings }: { hasSave: boolean; playerApp?: Appearance; onNew: () => void; onContinue: () => void; onSettings: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const zen = ORGS[3];
  const stage = useMemo(() => {
    const st = new Stage([playerApp ?? SHOW_A, SHOW_B], { name: zen.name, color: zen.color, accent: zen.accent, tier: 3 }, standFrame(0, 0, 100, POSES.guarda, POSES.guarda));
    st.camMode = "menu";
    st.showRef = false;
    return st;
  }, [playerApp, zen]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let next = 1.5;
    const gap = 100;
    const pick = () => {
      const r = Math.random();
      const base = standFrame(0, 0, gap);
      const k: Key[] = [];
      if (r < 0.3) {
        // jab que passa perto e volta
        const w = Math.random() < 0.5 ? 0 : 1;
        const pL = w === 0 ? POSES.jab : POSES.esquiva;
        const pR = w === 1 ? POSES.jab : POSES.esquiva;
        k.push({ f: standFrame(0, 0, gap - 10, pL, pR), d: 0.16 }, { f: base, d: 0.45 });
      } else if (r < 0.55) {
        // encarada com braços abertos
        const w = Math.random() < 0.5 ? 0 : 1;
        k.push({ f: standFrame(0, 0, gap - 16, w === 0 ? POSES.bracosAbertos : POSES.guarda, w === 1 ? POSES.bracosAbertos : POSES.guarda), d: 0.6 }, { f: base, d: 1.2 }, { f: base, d: 0.6 });
      } else if (r < 0.8) {
        // finta de chute
        const w = Math.random() < 0.5 ? 0 : 1;
        k.push({ f: standFrame(0, 0, gap + 6, w === 0 ? POSES.chuteArma : POSES.guardaBaixa, w === 1 ? POSES.chuteArma : POSES.guardaBaixa), d: 0.25 }, { f: base, d: 0.4 });
      } else {
        // circulam
        k.push({ f: standFrame(0, 18, gap + 8), d: 0.9 }, { f: standFrame(0, -10, gap), d: 0.9 });
      }
      stage.track.cut(k);
    };
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const c = canvas.current;
      if (!c) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = c.clientWidth, h = c.clientHeight;
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      // em telas largas os lutadores ficam à esquerda e os botões à direita
      const t0 = stage.arena.target(stage.liveFrame(), w, h, "menu");
      stage.camOverride = w > 1000 || (w > h * 1.4 && h < 620) ? { x: t0.x + (w * 0.2) / t0.z, y: t0.y, z: t0.z } : null;
      next -= dt;
      if (next <= 0 && !stage.track.busy) {
        pick();
        next = 1.6 + Math.random() * 1.8;
      }
      stage.update(dt);
      const ctx = c.getContext("2d")!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stage.draw(ctx, w, h);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [stage]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-coal-950">
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/85 lg:bg-gradient-to-r lg:from-transparent lg:via-black/10 lg:to-black/80 short:bg-gradient-to-r short:from-transparent short:via-black/10 short:to-black/80" />
      <div className="absolute inset-x-0 top-0 flex flex-col items-center safe-pt pt-6 text-center animate-fade-in lg:inset-x-auto lg:right-[5%] lg:top-[16%] lg:w-[440px] short:inset-x-auto short:right-[3%] short:top-0 short:w-[44%] short:pt-3">
        <div className="font-cond text-[12px] font-bold uppercase tracking-[0.5em] text-blood-400 sm:text-sm">Carreira de MMA</div>
        <h1 className="font-display text-[72px] leading-[0.85] tracking-wide drop-shadow-[0_6px_24px_rgba(0,0,0,.9)] sm:text-[110px] short:!text-[64px]">
          MMA <span className="text-blood-500">LEGACY</span>
        </h1>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 px-6 pb-8 safe-pb animate-slide-up lg:inset-x-auto lg:bottom-[14%] lg:right-[5%] lg:w-[440px] lg:px-0 short:inset-x-auto short:right-[3%] short:bottom-0 short:w-[44%] short:gap-2 short:px-0 short:pb-4">
        <button className={`${hasSave ? "btn-dark" : "btn-red animate-pulseglow"} h-16 w-full max-w-sm text-[28px] short:h-14 short:text-[24px]`} onClick={onNew}>
          <Plus size={28} /> Nova carreira
        </button>
        <button className={`${hasSave ? "btn-red animate-pulseglow" : "btn-dark"} h-16 w-full max-w-sm text-[28px] short:h-14 short:text-[24px]`} onClick={onContinue} disabled={!hasSave}>
          <Play size={26} fill="currentColor" /> Continuar carreira
        </button>
        <button className="btn-dark h-14 w-full max-w-sm text-[22px] short:h-12" onClick={onSettings}>
          <Settings size={22} /> Configurações
        </button>
      </div>
    </div>
  );
}
