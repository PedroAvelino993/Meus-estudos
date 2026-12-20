// Rota de teste: ?luta abre uma luta de exemplo.
import FightScreen, { type FightSetup } from "./FightScreen";
import { appOf, fighterIn, genFighter } from "../game/gen";
import { orgById } from "../game/data";
import { realById, realFighter, ROSTER } from "../game/roster";

// ?real=r-islam-makhachev escolhe o adversário (padrão: Khabib)
const devReal = (id: string | null) => {
  const d = (id && realById(id)) || ROSTER[0];
  return realFighter(d, d.ranks[0].div);
};

export default function DevFight() {
  const q = new URLSearchParams(location.search);
  const seed = Number(q.get("seed") ?? 5);
  const a = genFighter("a", seed, 3, 70, "zen", 27);
  const b = devReal(q.get("real"));
  const org = orgById(q.get("org") ?? "zen");
  const setup: FightSetup = {
    sides: [
      { name: `${a.first} ${a.last}`, nick: a.nick, country: a.country, record: `${a.rec.w}-${a.rec.l}-${a.rec.d}`, app: appOf(a), fin: fighterIn(a) },
      { name: `${b.first} ${b.last}`, nick: b.nick, country: b.country, record: `${b.rec.w}-${b.rec.l}-${b.rec.d}`, app: appOf(b), fin: fighterIn(b), rank: "Campeão" },
    ],
    org: { name: org.name, color: org.color, accent: org.accent, tier: org.tier },
    rounds: 3,
    title: false,
    seed,
    event: `${org.name} 212`,
    plan1: "equilibrado",
    recommended: "trocacao",
  };
  return <FightScreen setup={setup} sound={false} onDone={(r) => console.log("fim", r)} />;
}

// ?dir : roteiro fixo de eventos para conferir as animações
import { useEffect, useRef } from "react";
import { Stage } from "../fight/stage";
import { Director } from "../fight/director";
import type { FEv, Snap } from "../fight/engine";

export function DevDirector() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const a = genFighter("a", 5, 3, 70, "zen", 27);
    const b = devReal(null);
    const org = orgById("zen");
    const st = new Stage([appOf(a), appOf(b)], { name: org.name, color: org.color, accent: org.accent, tier: org.tier });
    const dir = new Director(st);
    const S = (pos: Snap["pos"], top: 0 | 1 = 0): Snap => ({ clock: 200, round: 1, pos, top, hp: [80, 70], stam: [70, 60] });
    const evs: FEv[] = [
      { k: "inicioRound", snap: S("pe"), dt: 0 },
      { k: "golpe", who: 0, s: "direto", res: "acerta", dmg: 5, zone: "cabeca", big: true, rocked: false, down: false, ko: false, snap: S("pe"), dt: 1 },
      { k: "golpe", who: 1, s: "chuteMedio", res: "bloqueia", dmg: 0, zone: "corpo", big: false, rocked: false, down: false, ko: false, snap: S("pe"), dt: 1 },
      { k: "clinch", who: 0, ok: true, snap: S("clinch", 0), dt: 3 },
      { k: "golpe", who: 0, s: "joelhada", res: "acerta", dmg: 4, zone: "corpo", big: false, rocked: false, down: false, ko: false, snap: S("clinch", 0), dt: 1 },
      { k: "queda", who: 0, res: "sucesso", to: "guarda", via: "clinch", snap: S("guarda", 0), dt: 3 },
      { k: "golpe", who: 0, s: "gnp", res: "acerta", dmg: 4, zone: "cabeca", big: false, rocked: false, down: false, ko: false, snap: S("guarda", 0), dt: 1 },
      { k: "passagem", who: 0, ok: true, to: "montada", snap: S("montada", 0), dt: 3 },
      { k: "golpe", who: 0, s: "gnp", res: "acerta", dmg: 4, zone: "cabeca", big: false, rocked: false, down: false, ko: false, snap: S("montada", 0), dt: 1 },
      { k: "passagem", who: 0, ok: true, to: "costas", snap: S("costas", 0), dt: 3 },
      { k: "finalizacao", who: 0, sub: "mataLeao", stage: 0, res: "encaixa", snap: S("costas", 0), dt: 3 },
      { k: "finalizacao", who: 0, sub: "mataLeao", stage: 1, res: "aperta", snap: S("costas", 0), dt: 3 },
      { k: "finalizacao", who: 0, sub: "mataLeao", stage: 2, res: "escapa", snap: S("guarda", 1), dt: 3 },
      { k: "finalizacao", who: 0, sub: "triangulo", stage: 0, res: "encaixa", snap: S("guarda", 1), dt: 3 },
      { k: "finalizacao", who: 0, sub: "triangulo", stage: 3, res: "bate", snap: S("guarda", 1), dt: 3 },
    ];
    let i = 0;
    let raf = 0, last = performance.now();
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const c = ref.current!;
      const w = c.clientWidth, h = c.clientHeight;
      if (c.width !== w) (c.width = w), (c.height = h);
      st.update(dt);
      if (!st.track.busy && i < evs.length) {
        dir.play(evs[i]);
        (window as unknown as { __ev: string }).__ev = evs[i].k + i;
        i++;
      }
      st.draw(c.getContext("2d")!, w, h);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} className="fixed inset-0 w-full h-full" />;
}
