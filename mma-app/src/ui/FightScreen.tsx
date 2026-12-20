// Tela da luta: octógono animado, placar, legendas e as pausas de decisão.
import { useEffect, useMemo, useRef, useState } from "react";
import { FastForward, Volume2, VolumeX } from "lucide-react";
import type { Appearance } from "../art/appearance";
import { flagDataUrl } from "../art/flags";
import { POSES, REF_POSES, walkPose } from "../art/poses";
import type { Frame, Key } from "../fight/anim";
import type { OrgStyle } from "../fight/arena";
import { Director } from "../fight/director";
import { Fight, type Choice, type DecisionReq, type FEv, type FighterIn, type FightResult, type Plan, type Snap } from "../fight/engine";
import { sfx } from "../fight/sfx";
import { standFrame, Stage } from "../fight/stage";
import { Icon } from "./Icon";

export interface FightSide {
  name: string;
  nick: string;
  country: string;
  record: string;
  app: Appearance;
  fin: FighterIn;
  rank?: string;
}
export interface FightSetup {
  sides: [FightSide, FightSide];
  org: OrgStyle;
  rounds: number;
  title: boolean;
  seed: number;
  event: string;
  plan1: Plan;
  recommended: Plan;
}

const PLANS: { id: Plan; label: string; desc: string; icon: string }[] = [
  { id: "equilibrado", label: "Equilibrado", desc: "Lê a luta e reage.", icon: "target" },
  { id: "trocacao", label: "Trocação", desc: "Fica em pé e solta as mãos.", icon: "fist" },
  { id: "pressao", label: "Pressão", desc: "Ritmo alto do início ao fim.", icon: "flame" },
  { id: "contra", label: "Contra-ataque", desc: "Espera o erro e pune.", icon: "shield" },
  { id: "queda", label: "Quedas", desc: "Leva para o chão e controla.", icon: "down" },
  { id: "finalizacao", label: "Finalização", desc: "Caça o pescoço e os braços.", icon: "grab" },
];

const fmt = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, "0")}`;

export default function FightScreen({ setup, sound, speed0 = 1, timer = true, onDone }: { setup: FightSetup; sound: boolean; speed0?: 1 | 2; timer?: boolean; onDone: (r: FightResult) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const clockEl = useRef<HTMLDivElement>(null);
  const stage = useMemo(() => new Stage([setup.sides[0].app, setup.sides[1].app], setup.org, standFrame(0, 0, 500, walkPose(0), walkPose(0.5))), [setup]);
  const director = useMemo(() => new Director(stage), [stage]);
  const fightRef = useRef<Fight | null>(null);
  const genRef = useRef<Generator<FEv | DecisionReq, FightResult, string | undefined> | null>(null);
  const answer = useRef<string | undefined>(undefined);
  const [phase, setPhase] = useState<"plano" | "entrada" | "luta" | "fim">("plano");
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const [snap, setSnap] = useState<Snap>({ clock: 300, round: 1, pos: "pe", top: 0, hp: [100, 100], stam: [100, 100] });
  const [caption, setCaption] = useState<{ t: string; k: number; big: boolean } | null>(null);
  const [decision, setDecision] = useState<DecisionReq | null>(null);
  const decisionRef = useRef<DecisionReq | null>(null);
  decisionRef.current = decision;
  const [result, setResult] = useState<FightResult | null>(null);
  const resultPending = useRef<FightResult | null>(null);
  const [speed, setSpeed] = useState<1 | 2>(speed0);
  const [snd, setSnd] = useState(sound);
  const clockTarget = useRef(300);
  const clockShown = useRef(300);
  const fast = useRef(false);
  const [intro, setIntro] = useState(0); // 0 nada, 1 cartão do lutador 0, 2 cartão do 1, 3 encarada

  useEffect(() => {
    sfx.setEnabled(snd);
  }, [snd]);
  useEffect(() => {
    stage.speed = decision ? 0.3 * speed : speed;
  }, [speed, decision, stage]);

  // ---- laço de desenho
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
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
      stage.update(dt);
      const ctx = c.getContext("2d")!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stage.draw(ctx, w, h);
      // relógio suave
      const rem = Math.max(0.25, stage.track.remaining);
      const diff = clockShown.current - clockTarget.current;
      if (diff > 0) clockShown.current -= Math.min(diff, (diff / rem) * dt * stage.speed + dt * 0.5);
      else clockShown.current = clockTarget.current;
      if (clockEl.current) clockEl.current.textContent = fmt(clockShown.current);
      // puxa o próximo evento
      if (phaseRef.current === "luta" && !decisionRef.current && !stage.track.busy && genRef.current) pull();
      if (phaseRef.current === "luta" && resultPending.current && !stage.track.busy) {
        const r = resultPending.current;
        resultPending.current = null;
        setTimeout(() => {
          setResult(r);
          setPhase("fim");
        }, 900);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  useEffect(() => {
    director.onCaption = (t, big) => setCaption({ t, k: Math.random(), big: !!big });
  }, [director]);

  function show(t: string, big = false) {
    setCaption({ t, k: Math.random(), big });
  }

  function pull() {
    const g = genRef.current;
    if (!g) return;
    for (let guard = 0; guard < (fast.current ? 4000 : 1); guard++) {
      const n = g.next(answer.current);
      answer.current = undefined;
      if (n.done) {
        genRef.current = null;
        return;
      }
      const v = n.value;
      if (v.k === "decisao") {
        if (fast.current) {
          answer.current = v.def;
          continue;
        }
        setSnap(v.snap);
        setDecision(v);
        if (v.id !== "corner") sfx.whoosh();
        return;
      }
      clockTarget.current = v.snap.clock;
      if (v.k === "inicioRound") {
        clockShown.current = 300;
        clockTarget.current = 300;
      }
      if (fast.current) {
        if (v.k === "fim") {
          stage.track.snap(stage.track.cur);
          director.play(v);
          setSnap(v.snap);
          resultPending.current = v.result;
          genRef.current = null;
          return;
        }
        continue;
      }
      setSnap(v.snap);
      director.play(v);
      if (v.txt) show(v.txt, v.k === "inicioRound" || v.k === "fimRound" || (v.k === "golpe" && (v.ko || v.down)) || (v.k === "finalizacao" && v.res === "bate") || v.k === "caido");
      if (v.k === "fim") {
        resultPending.current = v.result;
        const r = v.result;
        show(r.winner === null ? "EMPATE" : r.method === "KO" || r.method === "TKO" ? "NOCAUTE!" : r.method === "Finalização" ? "FINALIZOU!" : "DECISÃO DOS JUÍZES", true);
      }
      return;
    }
  }

  // ---- entrada no octógono
  function startEntrance(plan: Plan) {
    fightRef.current = new Fight(setup.sides[0].fin, setup.sides[1].fin, { rounds: setup.rounds, seed: setup.seed, player: 0, plans: [plan, setup.plan1], title: setup.title });
    genRef.current = fightRef.current.run();
    setPhase("entrada");
    sfx.ensure();
    sfx.startCrowd();
    stage.shirts = [true, true];
    stage.camMode = "menu";
    const keys: Key[] = [];
    const n = 18;
    for (let k = 1; k <= n; k++) {
      const t = k / n;
      const x0 = -250 + 190 * t, x1 = 250 - 190 * t;
      const fr: Frame = standFrame(0, 0, 500, walkPose(k * 0.25), walkPose(k * 0.25 + 0.5));
      fr.x = [x0, x1];
      fr.ref = { pose: REF_POSES.pronto, x: 0, face: 1 };
      keys.push({ f: fr, d: 0.15, e: (q) => q });
    }
    keys[2].at = [{ t: 0, fn: () => setIntro(1) }];
    keys[10].at = [{ t: 0, fn: () => setIntro(2) }];
    const pose0 = POSES.bracosAbertos;
    const face: Frame = standFrame(0, 0, 120, pose0, POSES.empe);
    face.ref = { pose: REF_POSES.pronto, x: 0, face: 1 };
    keys.push({ f: face, d: 0.6, at: [{ t: 0.5, fn: () => sfx.cheer(0.8) }] });
    const stare: Frame = standFrame(0, 0, 58, POSES.empe, POSES.empe);
    stare.ref = { pose: REF_POSES.separa, x: 0, face: 1 };
    keys.push({
      f: stare,
      d: 0.7,
      at: [{ t: 0, fn: () => { stage.shirts = [false, false]; setIntro(3); stage.camMode = "close"; } }],
    });
    keys.push({ f: stare, d: 1.3, at: [{ t: 1, fn: () => beginFight() }] });
    stage.track.cut(keys);
  }
  function beginFight() {
    if (phaseRef.current !== "entrada") return;
    setIntro(0);
    stage.shirts = [false, false];
    stage.camMode = "luta";
    stage.track.cut();
    setPhase("luta");
  }

  function choose(c: Choice | string) {
    const id = typeof c === "string" ? c : c.id;
    answer.current = id;
    setDecision(null);
  }

  function simulate() {
    fast.current = true;
    if (decision) choose(decision.def);
  }

  const L = setup.sides[0], Rr = setup.sides[1];
  const winner = result?.winner;

  return (
    <div className="fixed inset-0 bg-black text-white select-none overflow-hidden">
      <canvas ref={canvas} className="absolute inset-0 w-full h-full" />

      {/* placar */}
      {phase !== "plano" && (
        <div className="absolute top-0 inset-x-0 safe-pt px-2 pt-2 pointer-events-none">
          <div className="flex items-start gap-2 max-w-3xl mx-auto">
            <Plate side={L} hp={snap.hp[0]} st={snap.stam[0]} color="#2f6fed" />
            <div className="shrink-0 text-center bg-black/70 rounded-xl px-3 py-1 border border-white/10">
              <div className="font-display text-[11px] tracking-widest text-ink-300 leading-none mt-0.5">{setup.title ? "DISPUTA DE CINTURÃO" : setup.org.name}</div>
              <div ref={clockEl} className="font-display text-3xl leading-none tabular-nums">5:00</div>
              <div className="font-display text-sm text-blood-400 leading-none mb-0.5">ROUND {snap.round}/{setup.rounds}</div>
            </div>
            <Plate side={Rr} hp={snap.hp[1]} st={snap.stam[1]} color="#e62929" right />
          </div>
        </div>
      )}

      {/* legenda */}
      {caption && phase !== "plano" && (
        <div key={caption.k} className="absolute inset-x-0 top-[22%] flex justify-center pointer-events-none">
          <div className={`font-display italic tracking-wide text-center px-4 animate-caption ${caption.big ? "text-5xl sm:text-7xl text-gold-300 drop-shadow-[0_4px_0_rgba(0,0,0,0.8)]" : "text-2xl sm:text-3xl text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.9)]"}`}>{caption.t}</div>
        </div>
      )}

      {/* cartões da entrada */}
      {phase === "entrada" && intro > 0 && intro < 3 && (
        <div key={intro} className={`absolute bottom-[14%] ${intro === 1 ? "left-3" : "right-3"} max-w-[80%] animate-slide-up pointer-events-none`}>
          <div className="text-ink-300 font-cond text-sm uppercase tracking-widest">{intro === 1 ? "Corner azul" : "Corner vermelho"}</div>
          <div className="flex items-center gap-2">
            <img src={flagDataUrl((intro === 1 ? L : Rr).country, 36, 24)} className="w-9 h-6 rounded-sm" alt="" />
            <div className="font-display text-4xl sm:text-5xl leading-none">{(intro === 1 ? L : Rr).name}</div>
          </div>
          {(intro === 1 ? L : Rr).nick && <div className="font-display text-2xl text-gold-300 leading-none">"{(intro === 1 ? L : Rr).nick}"</div>}
          <div className="font-cond text-lg text-ink-200">{(intro === 1 ? L : Rr).record} {(intro === 1 ? L : Rr).rank ? `· ${(intro === 1 ? L : Rr).rank}` : ""}</div>
        </div>
      )}
      {phase === "entrada" && intro === 3 && (
        <div className="absolute inset-x-0 bottom-[12%] text-center pointer-events-none animate-pop">
          <div className="font-display text-5xl sm:text-6xl">{L.name.split(" ").slice(-1)} <span className="text-blood-500">×</span> {Rr.name.split(" ").slice(-1)}</div>
          <div className="font-cond text-ink-300 uppercase tracking-widest">{setup.event}</div>
        </div>
      )}
      {phase === "entrada" && (
        <button className="absolute bottom-4 right-4 safe-pb btn btn-dark text-sm px-4 py-2" onClick={beginFight}>
          Pular
        </button>
      )}

      {/* controles */}
      {phase === "luta" && !decision && (
        <div className="absolute bottom-3 inset-x-3 safe-pb flex justify-between items-end pointer-events-none">
          <div className="flex gap-2 pointer-events-auto">
            <button className="btn btn-dark w-11 h-11 p-0 rounded-full" onClick={() => setSnd(!snd)} aria-label="Som">
              {snd ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </button>
            <button className="btn btn-dark h-11 px-3 rounded-full font-display text-lg" onClick={() => setSpeed(speed === 1 ? 2 : 1)}>
              {speed}×
            </button>
          </div>
          <button className="btn btn-dark h-11 px-4 rounded-full pointer-events-auto flex items-center gap-1.5 text-sm" onClick={simulate}>
            <FastForward size={18} /> Simular
          </button>
        </div>
      )}

      {/* plano de jogo */}
      {phase === "plano" && (
        <div className="absolute inset-0 bg-black/60 flex items-end sm:items-center justify-center p-3 animate-fade-in">
          <div className="card w-full max-w-xl p-4 safe-pb">
            <div className="font-display text-3xl leading-none">PLANO DE JOGO</div>
            <div className="text-ink-300 text-sm mb-3">
              contra <b className="text-white">{Rr.name}</b> · {Rr.record}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {PLANS.map((p) => (
                <button key={p.id} className={`relative text-left rounded-xl p-3 border transition active:scale-[0.98] ${p.id === setup.recommended ? "border-gold-400 bg-gold-400/10" : "border-white/10 bg-white/5 hover:bg-white/10"}`} onClick={() => startEntrance(p.id)}>
                  <div className="flex items-center gap-2">
                    <Icon name={p.icon} size={20} className="text-blood-400" />
                    <span className="font-display text-xl leading-none">{p.label}</span>
                  </div>
                  <div className="text-xs text-ink-300 mt-1">{p.desc}</div>
                  {p.id === setup.recommended && <span className="absolute top-1.5 right-2 text-[10px] font-bold text-gold-300 uppercase">Treinador indica</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* decisão */}
      {decision && <DecisionPanel d={decision} timer={timer && decision.id !== "corner"} onPick={choose} fight={fightRef.current} />}

      {/* resultado */}
      {phase === "fim" && result && (
        <div className="absolute inset-0 bg-black/55 flex items-center justify-center p-4 animate-fade-in">
          <div className="text-center">
            <div className={`font-display text-7xl sm:text-8xl leading-none animate-pop ${winner === 0 ? "text-gold-300" : winner === 1 ? "text-blood-500" : "text-white"}`}>
              {winner === 0 ? "VITÓRIA" : winner === 1 ? "DERROTA" : "EMPATE"}
            </div>
            <div className="font-display text-3xl mt-2">
              {result.method}
              {result.method === "Finalização" || result.method === "KO" || result.method === "TKO" ? ` · ${result.detail}` : ""}
            </div>
            <div className="font-cond text-lg text-ink-200">
              Round {result.round} · {result.time}
            </div>
            {result.cards.length > 0 && <div className="font-cond text-ink-300 mt-1">Juízes: {result.cards.map((c) => `${c[0]}-${c[1]}`).join(" · ")}</div>}
            <button className="btn btn-red text-xl px-10 py-4 mt-6" onClick={() => { sfx.stopCrowd(); onDone(result); }}>
              CONTINUAR
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Plate({ side, hp, st, color, right }: { side: FightSide; hp: number; st: number; color: string; right?: boolean }) {
  return (
    <div className={`flex-1 min-w-0 bg-black/70 rounded-xl px-2 py-1.5 border border-white/10 ${right ? "text-right" : ""}`} style={{ boxShadow: `inset ${right ? "-" : ""}4px 0 0 ${color}` }}>
      <div className={`flex items-center gap-1.5 ${right ? "flex-row-reverse" : ""}`}>
        <img src={flagDataUrl(side.country, 24, 16)} className="w-6 h-4 rounded-[2px] shrink-0" alt="" />
        <div className="font-display text-lg sm:text-xl leading-none truncate">{side.name.split(" ").slice(-1)[0].toUpperCase()}</div>
        <div className="text-[11px] text-ink-300 font-cond shrink-0">{side.record}</div>
      </div>
      <div className={`mt-1 h-2.5 bg-white/10 rounded-full overflow-hidden flex ${right ? "justify-end" : ""}`}>
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${hp}%`, background: hp > 55 ? "linear-gradient(90deg,#7ee081,#36c25b)" : hp > 28 ? "linear-gradient(90deg,#ffd166,#f4a261)" : "linear-gradient(90deg,#ff6b6b,#e62929)" }} />
      </div>
      <div className={`mt-0.5 h-1.5 bg-white/10 rounded-full overflow-hidden flex ${right ? "justify-end" : ""}`}>
        <div className="h-full rounded-full bg-sky-400/90 transition-all duration-500" style={{ width: `${st}%` }} />
      </div>
    </div>
  );
}

function DecisionPanel({ d, timer, onPick, fight }: { d: DecisionReq; timer: boolean; onPick: (c: Choice | string) => void; fight: Fight | null }) {
  const SECS = 9;
  useEffect(() => {
    if (!timer) return;
    const t = setTimeout(() => onPick(d.def), SECS * 1000);
    return () => clearTimeout(t);
  }, [d, timer, onPick]);
  const rs = fight && d.id === "corner" ? [0, 1].map((i) => fight.s[i].rs[fight.round - 1]) : null;
  return (
    <div data-decision className="absolute inset-x-0 bottom-0 p-3 safe-pb flex justify-center animate-slide-up">
      <div className="w-full max-w-xl rounded-2xl bg-coal-900/95 border border-white/10 shadow-2xl overflow-hidden">
        {timer && (
          <div className="h-1.5 bg-white/10">
            <div className="h-full bg-blood-500 origin-left" style={{ animation: `shrink ${SECS}s linear forwards` }} />
          </div>
        )}
        <div className="p-3">
          <div className="font-display text-3xl leading-none text-gold-300">{d.title}</div>
          <div className="text-sm text-ink-200 mb-2">{d.sub}</div>
          {rs && rs[0] && rs[1] && (
            <div className="grid grid-cols-3 text-center text-xs font-cond bg-white/5 rounded-lg py-1.5 mb-2">
              <div>
                <b className="text-base text-white">{rs[0].sig}</b> × {rs[1].sig}
                <div className="text-ink-300">golpes</div>
              </div>
              <div>
                <b className="text-base text-white">{rs[0].td}</b> × {rs[1].td}
                <div className="text-ink-300">quedas</div>
              </div>
              <div>
                <b className="text-base text-white">{Math.round(rs[0].ctrl)}s</b> × {Math.round(rs[1].ctrl)}s
                <div className="text-ink-300">controle</div>
              </div>
            </div>
          )}
          <div className={`grid gap-2 ${d.options.length > 4 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2"}`}>
            {d.options.map((o) => (
              <button key={o.id} onClick={() => onPick(o)} className="relative text-left rounded-xl p-2.5 bg-white/5 border border-white/10 hover:bg-white/10 active:scale-[0.97] transition">
                <div className="flex items-center gap-1.5 pr-10">
                  <Icon name={o.icon} size={18} className="text-blood-400 shrink-0" />
                  <span className="font-display text-xl leading-none">{o.label}</span>
                </div>
                <div className="text-[11px] text-ink-300 leading-tight mt-1">{o.desc}</div>
                {o.chance !== null && (
                  <span className={`absolute top-2 right-2 text-xs font-bold px-1.5 py-0.5 rounded-md ${o.chance >= 0.6 ? "bg-good/20 text-good" : o.chance >= 0.35 ? "bg-warn/20 text-warn" : "bg-blood-500/20 text-blood-400"}`}>
                    {Math.round(o.chance * 100)}%
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
