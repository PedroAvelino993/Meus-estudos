// Janelas da central da carreira.
import { useEffect, useMemo, useRef, useState } from "react";
import { Crown, Heart, Minus, Plus, Trash2 } from "lucide-react";
import { LOGO_SLOTS, type LogoSlot } from "../art/appearance";
import { brandById, drawLogo } from "../art/logos";
import type { DuoName } from "../art/duo";
import type { PoseName } from "../art/poses";
import { ATTR_KEYS, type Attrs } from "../fight/engine";
import {
  acceptOffer,
  advanceWeek,
  ATTR_LABEL,
  declineOffer,
  doTraining,
  fightDayMod,
  fightReady,
  fmtFollowers,
  GYMS,
  money,
  nameOf,
  nickOf,
  player,
  popOf,
  rankings,
  rankLabel,
  rankOf,
  recStr,
  resolveEvent,
  syncLogos,
  trainGain,
  trainingOptions,
  type TrainOpt,
} from "../game/career";
import { DIVISIONS, ORG_DEFAULT_NAMES, ORGS, orgById, styleName } from "../game/data";
import { ROSTER } from "../game/roster";
import { appOf, attrAvg } from "../game/gen";
import type { Career, CareerEvent, Fighter, Settings } from "../game/types";
import FighterCanvas, { type Prop } from "./FighterCanvas";
import { Icon } from "./Icon";
import { Bar, Chip, Confirm, Flag, Sheet, Spark, Stepper, Toggle, cycle } from "./kit";

export type Act = <T>(fn: (c: Career) => T) => T;
type Toast = (t: string, tone?: "ok" | "bad" | "info") => void;

export const ovr = (f: Fighter) => Math.round(attrAvg(f.attrs));

function OrgBadge({ org, small = false }: { org: string; small?: boolean }) {
  const o = orgById(org);
  return (
    <span className={`inline-flex items-center rounded-md font-display tracking-wide ${small ? "px-1.5 text-[13px]" : "px-2 py-0.5 text-[15px]"}`} style={{ background: o.color, color: "#fff" }}>
      {o.short}
    </span>
  );
}

// ------------------------------------------------------------------ PRÓXIMA LUTA
export function FightSheet({ c, act, toast, onClose, onFight, onTrain }: { c: Career; act: Act; toast: Toast; onClose: () => void; onFight: () => void; onTrain: () => void }) {
  const pl = c.player;
  const p = player(c);
  const b = pl.booking;
  if (b) {
    const opp = c.fighters[b.opp];
    const ready = fightReady(c);
    const left = b.week - c.week;
    const mod = fightDayMod(c);
    return (
      <Sheet title={ready ? "Dia de luta!" : "Próxima luta"} onClose={onClose} wide>
        <Matchup c={c} a={p} b={opp} />
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <OrgBadge org={b.org} />
          <Chip>{b.event}</Chip>
          <Chip>{b.rounds} rounds</Chip>
          {b.title && (
            <Chip className="!bg-gold-400 !text-coal-950">
              <Crown size={14} /> Disputa de cinturão
            </Chip>
          )}
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <Stat label="Bolsa" value={money(b.purse)} />
          <Stat label="Bônus vitória" value={money(b.win)} />
          <Stat label="Preparação" value={`${mod >= 0 ? "+" : ""}${mod}`} tone={mod >= 1 ? "good" : mod < 0 ? "bad" : undefined} />
        </div>
        <div className="mt-3 rounded-2xl bg-white/[0.04] p-3 text-sm text-ink-300">
          <div className="mb-1 flex justify-between">
            <span>Treinos no camp</span>
            <span className="num font-semibold text-ink-100">{b.camp}</span>
          </div>
          <div className="mb-1 flex justify-between">
            <span>Estudo do adversário</span>
            <span className="num font-semibold text-ink-100">{Math.round(b.study * 100)}%</span>
          </div>
          <div className="flex justify-between">
            <span>Cansaço</span>
            <span className={`num font-semibold ${pl.fatigue > 55 ? "text-warn" : "text-ink-100"}`}>{Math.round(pl.fatigue)}%</span>
          </div>
          {!ready && pl.fatigue > 45 && <div className="mt-2 text-warn">Chegue descansado: cansaço alto tira rendimento na luta.</div>}
        </div>
        {ready ? (
          <button className="btn-red mt-4 h-16 w-full text-[30px] animate-pulseglow" onClick={onFight}>
            <Icon name="fist" size={28} /> Ir para a luta
          </button>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button className="btn-gold h-14 text-[22px]" onClick={onTrain}>
              <Icon name="train" size={22} /> Treinar
            </button>
            <button
              className="btn-dark h-14 text-[20px]"
              onClick={() => {
                const n = act((c) => advanceUntil(c, "luta"));
                toast(`${n} semana${n > 1 ? "s" : ""} depois…`, "info");
              }}
            >
              Avançar {left} sem.
            </button>
          </div>
        )}
      </Sheet>
    );
  }
  const fightOffers = c.offers.filter((o) => o.kind === "luta");
  const contracts = c.offers.filter((o) => o.kind === "contrato");
  return (
    <Sheet title="Propostas de luta" onClose={onClose} wide>
      {p.injury > 0 && (
        <div className="mb-3 rounded-2xl border border-warn/30 bg-warn/10 p-3 text-warn">
          Você está lesionado por mais {p.injury} semana{p.injury > 1 ? "s" : ""}. As propostas voltam quando estiver recuperado.
        </div>
      )}
      {contracts.map((o) => {
        const org = orgById(o.org);
        return (
          <div key={o.id} className="card mb-3 p-4" style={{ borderColor: org.color }}>
            <div className="flex items-center gap-2">
              <Icon name="case" size={22} />
              <div className="font-display text-2xl">Contrato com o {org.name}</div>
            </div>
            <div className="mt-1 text-ink-300">
              {o.fights} lutas · {money(o.purse)} por luta + {money(o.win)} por vitória
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button className="btn-dark h-12 text-lg" onClick={() => act((c) => declineOffer(c, o.id))}>
                Recusar
              </button>
              <button className="btn-gold h-12 text-lg" onClick={() => toast(act((c) => acceptOffer(c, o.id)), "ok")}>
                Assinar
              </button>
            </div>
          </div>
        );
      })}
      {fightOffers.length === 0 && p.injury === 0 && <div className="py-8 text-center text-ink-400">Nenhuma proposta agora. Avance o tempo ou treine: novas propostas chegam toda semana.</div>}
      <div className="grid gap-3 sm:grid-cols-2">
        {fightOffers.map((o) => {
          const opp = c.fighters[o.opp];
          const r = rankOf(c, opp.id);
          const diff = ovr(opp) - ovr(p);
          return (
            <div key={o.id} className={`card overflow-hidden ${o.title ? "border-gold-400/60" : ""}`}>
              <div className="relative h-40 bg-[radial-gradient(ellipse_at_50%_90%,rgba(255,255,255,.08),transparent_70%)]">
                <FighterCanvas app={appOf(opp)} pose="guarda" facing={-1} zoom={1.65} focus={0.42} />
                <div className="absolute left-3 top-3 flex flex-col items-start gap-1">
                  {o.title && (
                    <Chip className="!bg-gold-400 !text-coal-950">
                      <Crown size={14} /> Cinturão
                    </Chip>
                  )}
                  {o.short && <Chip className="!bg-blood-600">Substituição</Chip>}
                  <OrgBadge org={o.org} small />
                </div>
                <div className="absolute right-3 top-3 text-right">
                  <div className="label">Geral</div>
                  <div className={`font-display text-4xl leading-none ${diff > 4 ? "text-blood-400" : diff < -4 ? "text-good" : "text-ink-100"}`}>{ovr(opp)}</div>
                </div>
              </div>
              <div className="p-3.5">
                <div className="flex items-center gap-2">
                  <Flag code={opp.country} />
                  <div className="truncate font-display text-[24px] leading-none">{nameOf(c, opp)}</div>
                </div>
                <div className="mt-1 flex flex-wrap gap-x-3 text-sm text-ink-300">
                  <span>{recStr(opp)}</span>
                  <span>{rankLabel(r)}</span>
                  <span>{styleName(opp.style)}</span>
                  <span>{opp.age} anos</span>
                </div>
                <div className="mt-2 text-sm">
                  <span className="text-ink-400">Em {o.weeks} semanas · </span>
                  <span className="font-semibold text-good">{money(o.purse)}</span>
                  <span className="text-ink-400"> + {money(o.win)} se vencer</span>
                </div>
                <div className="mt-3 grid grid-cols-[1fr_1.6fr] gap-2">
                  <button className="btn-dark h-12 text-lg" onClick={() => act((c) => declineOffer(c, o.id))}>
                    Recusar
                  </button>
                  <button className="btn-red h-12 text-xl" onClick={() => toast(act((c) => acceptOffer(c, o.id)), "ok")}>
                    Aceitar
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Sheet>
  );
}

function Matchup({ c, a, b }: { c: Career; a: Fighter; b: Fighter }) {
  return (
    <div className="relative grid grid-cols-2 overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_50%_100%,#3a0d10,#0c0e14_70%)]">
      {[a, b].map((f, i) => (
        <div key={f.id} className="relative h-52">
          <FighterCanvas app={appOf(f)} pose="guarda" facing={i === 0 ? 1 : -1} zoom={1.5} focus={0.35} />
          <div className={`absolute bottom-2 ${i === 0 ? "left-3 text-left" : "right-3 text-right"}`}>
            <div className={`flex items-center gap-1.5 ${i ? "justify-end" : ""}`}>
              <Flag code={f.country} className="h-3.5 w-5" />
              <span className="font-cond text-xs font-semibold uppercase tracking-widest text-gold-300">{nickOf(f) && `"${nickOf(f)}"`}</span>
            </div>
            <div className="font-display text-[24px] leading-none drop-shadow">{nameOf(c, f)}</div>
            <div className="text-xs text-ink-300">
              {recStr(f)} · geral {ovr(f)}
            </div>
          </div>
        </div>
      ))}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-display text-5xl text-blood-500 drop-shadow-[0_4px_12px_rgba(0,0,0,.9)]">X</div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "good" | "bad" }) {
  return (
    <div className="rounded-2xl bg-white/[0.04] px-2 py-2.5">
      <div className="label !text-[10px]">{label}</div>
      <div className={`num font-display text-[22px] leading-tight ${tone === "good" ? "text-good" : tone === "bad" ? "text-blood-400" : ""}`}>{value}</div>
    </div>
  );
}

/** Avança semanas até a luta, um evento importante ou novas propostas. */
export function advanceUntil(c: Career, mode: "luta" | 4 | 1): number {
  let n = 0;
  const startEvents = c.events.filter((e) => !e.info).length;
  const max = mode === "luta" ? 60 : mode;
  while (n < max) {
    advanceWeek(c);
    n++;
    if (fightReady(c)) break;
    if (c.events.filter((e) => !e.info).length > startEvents) break;
    if (mode !== "luta" && !c.player.booking && c.offers.length && n >= 1 && mode !== 4) break;
  }
  return n;
}

// ------------------------------------------------------------------ TREINAR
const ART_DUO: Record<string, DuoName> = { shoot: "shoot", sprawl: "sprawl", armbar: "armbar", clinch: "clinch", triangle: "triangle" };

export function TrainSheet({ c, act, onClose }: { c: Career; act: Act; onClose: () => void }) {
  const pl = c.player;
  const p = player(c);
  const opts = trainingOptions(c);
  const [last, setLast] = useState<{ msg: string; ok: boolean; k: number } | null>(null);
  const app = appOf(p);
  const gym = GYMS[pl.gym];
  return (
    <Sheet title="Treinar" onClose={onClose} wide>
      <div className="mb-3 grid grid-cols-3 gap-2">
        <div className="rounded-2xl bg-white/[0.04] p-2.5">
          <div className="label !text-[10px]">Cansaço</div>
          <Bar value={pl.fatigue} color={pl.fatigue > 70 ? "#e62929" : pl.fatigue > 45 ? "#ffb020" : "#3ddc84"} className="mt-1.5" />
          <div className="num mt-1 text-sm font-semibold">{Math.round(pl.fatigue)}%</div>
        </div>
        <div className="rounded-2xl bg-white/[0.04] p-2.5">
          <div className="label !text-[10px]">Dinheiro</div>
          <div className={`num font-display text-[22px] leading-tight ${pl.money < 0 ? "text-blood-400" : "text-good"}`}>{money(pl.money)}</div>
        </div>
        <div className="rounded-2xl bg-white/[0.04] p-2.5">
          <div className="label !text-[10px]">Academia</div>
          <div className="truncate font-cond text-sm font-bold leading-tight">{gym.name}</div>
          <div className="text-[11px] text-ink-400">Treino ×{gym.mul}</div>
        </div>
      </div>
      {last && (
        <div key={last.k} className={`mb-3 rounded-2xl px-3 py-2.5 text-center font-cond text-[16px] font-semibold animate-pop ${last.ok ? "bg-good/15 text-good" : "bg-blood-600/20 text-blood-400"}`}>
          {last.msg}
        </div>
      )}
      <div className="grid grid-cols-2 gap-2.5">
        {opts.map((o) => (
          <TrainCard
            key={o.id + c.week}
            o={o}
            app={app}
            c={c}
            onPick={() => {
              const r = act((c) => doTraining(c, o.id));
              setLast({ msg: r.ok ? `${o.name}: ${r.msg}` : r.msg, ok: r.ok, k: Math.random() });
            }}
          />
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-ink-400">Cada treino leva 1 semana. Treino cansado rende menos e pode machucar.</p>
    </Sheet>
  );
}

function TrainCard({ o, app, c, onPick }: { o: TrainOpt; app: ReturnType<typeof appOf>; c: Career; onPick: () => void }) {
  const gains = (Object.entries(o.gains) as [keyof Attrs, number][]).filter(([, w]) => w >= 0.4).map(([k, w]) => `+${trainGain(c, k, w).toFixed(1)} ${ATTR_LABEL[k]}`);
  const special = o.id === "recuperacao" || o.id === "estudo" || o.id === "aulas";
  return (
    <button onClick={onPick} className="card group flex flex-col overflow-hidden text-left transition active:scale-[0.98]">
      <div className={`relative h-32 w-full sm:h-40 ${special ? "bg-[radial-gradient(ellipse_at_50%_90%,rgba(61,220,132,.14),transparent_70%)]" : "bg-[radial-gradient(ellipse_at_50%_90%,rgba(247,201,72,.12),transparent_70%)]"}`}>
        <FighterCanvas app={app} pose={(o.art.pose as PoseName) ?? "guarda"} duo={o.art.duo ? ART_DUO[o.art.duo] : undefined} prop={o.art.prop as Prop | undefined} animate={!!o.art.prop && o.art.prop === "corda"} zoom={o.art.duo ? 1 : 1.05} shadow={!o.art.duo} />
      </div>
      <div className="flex flex-1 flex-col p-3">
        <div className="font-display text-[21px] leading-none">{o.name}</div>
        <div className="mt-0.5 text-[12px] leading-snug text-ink-400">{o.desc}</div>
        <div className="mt-1.5 flex-1 text-[12px] font-semibold leading-snug text-gold-300">{o.id === "aulas" ? "Ganha dinheiro" : o.id === "estudo" ? "Bônus na próxima luta" : o.id === "recuperacao" ? `Cansaço ${o.fatigue}` : gains.join(" · ")}</div>
        <div className="mt-2 flex items-center justify-between text-[12px] text-ink-300">
          <span className="num">{o.cost ? money(o.cost) : "Grátis"}</span>
          {o.fatigue > 0 && <span className="num">Cansaço +{o.fatigue}</span>}
        </div>
      </div>
    </button>
  );
}

// ------------------------------------------------------------------ AVANÇAR TEMPO
export function TimeSheet({ c, act, toast, onClose }: { c: Career; act: Act; toast: Toast; onClose: () => void }) {
  const b = c.player.booking;
  const go = (mode: "luta" | 4 | 1) => {
    const before = c.player.money;
    const n = act((c) => advanceUntil(c, mode));
    const delta = c.player.money - before;
    toast(`${n} semana${n > 1 ? "s" : ""} depois… ${delta >= 0 ? "+" : ""}${money(delta)}`, "info");
    onClose();
  };
  return (
    <Sheet title="Avançar o tempo" onClose={onClose}>
      <div className="grid gap-2.5">
        <button className="btn-dark h-16 justify-between px-5 text-[22px]" onClick={() => go(1)}>
          <span>Descansar 1 semana</span>
          <span className="font-cond text-sm text-good">Cansaço −</span>
        </button>
        <button className="btn-dark h-16 justify-between px-5 text-[22px]" onClick={() => go(4)}>
          <span>Avançar 1 mês</span>
          <span className="font-cond text-sm text-ink-400">4 semanas</span>
        </button>
        {b && (
          <button className="btn-red h-16 justify-between px-5 text-[22px]" onClick={() => go("luta")}>
            <span>Até a luta</span>
            <span className="font-cond text-sm">{Math.max(0, b.week - c.week)} semanas</span>
          </button>
        )}
      </div>
      <p className="mt-3 text-center text-xs text-ink-400">O tempo para sozinho quando aparece algo importante. Contas da semana: {money([90, 180, 380, 800][orgById(player(c).org).tier] + c.player.coaches.reduce((s, x) => s + x.weekly, 0))}.</p>
    </Sheet>
  );
}

// ------------------------------------------------------------------ EVENTO
export function EventSheet({ c, e, act, toast, onClose }: { c: Career; e: CareerEvent; act: Act; toast: Toast; onClose: () => void }) {
  const sponsorBrand = e.type === "patrocinio" ? brandById(String(e.data?.brand)) : undefined;
  const fid = (e.data?.f ?? e.data?.opp) as string | undefined;
  const f = fid ? c.fighters[fid] : undefined;
  return (
    <Sheet title={e.title} onClose={onClose}>
      {sponsorBrand && <LogoCanvas brand={sponsorBrand.id} className="mx-auto mb-3 h-20 w-64" />}
      {e.type === "entrevista" && (
        <div className="relative mx-auto mb-3 h-48 w-full overflow-hidden rounded-2xl">
          <PressWall brands={c.player.sponsors.map((s) => s.brand)} org={player(c).org} />
          <div className="absolute inset-0">
            <FighterCanvas app={appOf(player(c))} pose="empe" shirt zoom={2.8} focus={0.69} />
          </div>
          <div className="absolute bottom-0 left-[74%] h-[40%] w-2.5 rounded-t-full bg-gradient-to-b from-zinc-500 to-zinc-800">
            <div className="absolute -left-2 -top-5 h-7 w-7 rounded-full bg-gradient-to-br from-zinc-600 to-black ring-2 ring-zinc-500" />
          </div>
        </div>
      )}
      {f && e.type !== "entrevista" && (
        <div className="relative mx-auto mb-3 h-44 w-full overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_at_50%_100%,#2a1014,#0c0e14_70%)]">
          <FighterCanvas app={appOf(f)} pose={e.type === "provocacao" ? "bracosAbertos" : "empe"} zoom={1.7} focus={0.45} facing={-1} />
        </div>
      )}
      <p className="mb-4 whitespace-pre-line text-[17px] leading-relaxed text-ink-100">{e.text}</p>
      <div className="grid gap-2">
        {e.choices.map((ch, i) => (
          <button
            key={ch.id}
            className={`${i === 0 ? "btn-red" : "btn-dark"} min-h-14 flex-col !gap-0 py-2 text-[22px]`}
            onClick={() => {
              const msg = act((c) => resolveEvent(c, e.id, ch.id));
              onClose();
              if (msg) toast(msg, "ok");
            }}
          >
            {ch.label}
            {ch.hint && <span className="font-cond text-xs font-semibold normal-case tracking-normal opacity-75">{ch.hint}</span>}
          </button>
        ))}
      </div>
    </Sheet>
  );
}

/** Painel de entrevista com os logos dos patrocinadores (ou da organização) repetidos. */
export function PressWall({ brands, org }: { brands: string[]; org: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = brands.join(",") + org;
  useEffect(() => {
    const draw = () => {
      const cv = ref.current;
      if (!cv) return;
      const dpr = 2;
      const w = cv.clientWidth, h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      const ctx = cv.getContext("2d")!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const o = orgById(org);
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#f4f4f6");
      g.addColorStop(1, "#c9ccd4");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      const list = brands.map((b) => brandById(b)).filter(Boolean) as NonNullable<ReturnType<typeof brandById>>[];
      const cw = 96, ch = 46;
      let i = 0;
      for (let y = 0, row = 0; y < h + ch; y += ch, row++) {
        for (let x = (row % 2) * (cw / 2) - cw / 2; x < w + cw; x += cw) {
          const slot = i++ % (list.length + 1);
          if (slot === list.length) {
            ctx.fillStyle = o.color;
            ctx.font = `20px "Bebas Neue", Impact, sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(o.short, x + cw / 2, y + ch / 2);
          } else drawLogo(ctx, list[slot], x + cw / 2, y + ch / 2, cw * 0.78);
        }
      }
      const v = ctx.createRadialGradient(w / 2, h * 0.5, h * 0.2, w / 2, h * 0.5, w * 0.7);
      v.addColorStop(0, "rgba(0,0,0,0)");
      v.addColorStop(1, "rgba(0,0,0,.45)");
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, w, h);
    };
    draw();
    document.fonts?.ready.then(draw);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}

export function LogoCanvas({ brand, className }: { brand: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const draw = () => {
      const cv = ref.current;
      const b = brandById(brand);
      if (!cv || !b) return;
      const dpr = 2;
      const w = cv.clientWidth, h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      const ctx = cv.getContext("2d")!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      drawLogo(ctx, b, w / 2, h / 2, Math.min(w * 0.92, h * 2.7));
    };
    draw();
    document.fonts?.ready.then(draw);
  }, [brand]);
  return <canvas ref={ref} className={className} />;
}

// ------------------------------------------------------------------ RANKING
export function RankingSheet({ c, onClose }: { c: Career; onClose: () => void }) {
  const [org, setOrg] = useState(player(c).org);
  const [sel, setSel] = useState<Fighter | null>(null);
  const champ = c.champs[org] ? c.fighters[c.champs[org]!] : null;
  const list = rankings(c, org).slice(0, org === "zen" ? 15 : 10);
  if (sel) return <FighterSheet c={c} f={sel} onClose={() => setSel(null)} />;
  return (
    <Sheet title={`Ranking · ${DIVISIONS[c.div].name}`} onClose={onClose} wide>
      <div className="no-scrollbar -mx-1 mb-3 flex gap-1.5 overflow-x-auto px-1">
        {ORGS.map((o) => (
          <button key={o.id} onClick={() => setOrg(o.id)} className={`btn h-11 shrink-0 px-3 text-[17px] ${org === o.id ? "text-white" : "bg-white/[0.05] text-ink-300"}`} style={org === o.id ? { background: o.color } : undefined}>
            {o.short}
          </button>
        ))}
      </div>
      {champ && (
        <button onClick={() => setSel(champ)} className={`card mb-2 flex w-full items-center gap-3 overflow-hidden p-0 text-left ${champ.id === "player" ? "ring-2 ring-gold-400" : ""}`}>
          <div className="relative h-24 w-24 shrink-0 bg-gold-400/10">
            <FighterCanvas app={appOf(champ)} pose="guarda" zoom={2.4} focus={0.75} shadow={false} />
          </div>
          <div className="min-w-0 flex-1 py-2 pr-3">
            <div className="flex items-center gap-1.5 text-gold-400">
              <Crown size={16} />
              <span className="font-cond text-xs font-bold uppercase tracking-[0.2em]">Campeão</span>
            </div>
            <div className="flex items-center gap-2">
              <Flag code={champ.country} />
              <span className="truncate font-display text-[26px] leading-none">{nameOf(c, champ)}</span>
            </div>
            <div className="text-sm text-ink-300">
              {recStr(champ)} · {champ.titleDefs ?? 0} defesa{(champ.titleDefs ?? 0) === 1 ? "" : "s"} · geral {ovr(champ)}
            </div>
          </div>
        </button>
      )}
      <div className="divide-y divide-white/[0.05] overflow-hidden rounded-2xl bg-white/[0.03]">
        {list.map((f, i) => (
          <button key={f.id} onClick={() => setSel(f)} className={`flex w-full items-center gap-3 px-3 py-2.5 text-left active:bg-white/5 ${f.id === "player" ? "bg-blood-600/20" : ""}`}>
            <span className="num w-7 text-center font-display text-[22px] text-ink-400">{i + 1}</span>
            <Flag code={f.country} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-cond text-[17px] font-bold leading-tight">
                {nameOf(c, f)} {f.legend && <span className="ml-1 text-[11px] text-gold-400">★</span>}
                {c.player.rivals[f.id] ? <span className="ml-1 text-[11px] text-blood-400">RIVAL</span> : null}
              </span>
              <span className="block text-xs text-ink-400">
                {styleName(f.style)} · {f.age} anos{f.injury > 0 ? " · lesionado" : ""}
              </span>
            </span>
            <span className="num text-right font-cond text-[15px] font-semibold">
              {recStr(f)}
              <span className={`block text-[11px] ${f.streak > 0 ? "text-good" : f.streak < 0 ? "text-blood-400" : "text-ink-500"}`}>{f.streak > 0 ? `${f.streak}V seguidas` : f.streak < 0 ? `${-f.streak}D seguidas` : "—"}</span>
            </span>
          </button>
        ))}
      </div>
    </Sheet>
  );
}

const GROUPS: { name: string; keys: (keyof Attrs)[]; color: string }[] = [
  { name: "Trocação", keys: ["boxe", "muayThai", "kickboxing", "precisao", "potencia", "defesa"], color: "#e62929" },
  { name: "Luta agarrada", keys: ["wrestling", "judo", "jiujitsu", "quedas", "defQuedas", "finalizacoes"], color: "#3d8bfd" },
  { name: "Físico", keys: ["resistencia", "velocidade", "forca", "recuperacao"], color: "#3ddc84" },
];

function AttrBlock({ f }: { f: Fighter }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {GROUPS.map((g) => (
        <div key={g.name} className="rounded-2xl bg-white/[0.04] p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="label" style={{ color: g.color }}>
              {g.name}
            </span>
            <span className="num font-display text-xl">{Math.round(g.keys.reduce((s, k) => s + f.attrs[k], 0) / g.keys.length)}</span>
          </div>
          {g.keys.map((k) => (
            <div key={k} className="mb-1.5">
              <div className="flex justify-between text-[13px]">
                <span className="text-ink-300">{ATTR_LABEL[k]}</span>
                <span className="num font-semibold">{Math.floor(f.attrs[k])}</span>
              </div>
              <Bar value={f.attrs[k]} color={g.color} h={5} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function FighterSheet({ c, f, onClose }: { c: Career; f: Fighter; onClose: () => void }) {
  const r = rankOf(c, f.id);
  return (
    <Sheet title={nameOf(c, f)} onClose={onClose} wide>
      <div className="mb-3 grid grid-cols-[120px_1fr] gap-3 sm:grid-cols-[160px_1fr]">
        <div className="relative h-48 overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_at_50%_100%,rgba(255,255,255,.08),transparent_70%)]">
          <FighterCanvas app={appOf(f)} pose="guarda" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <Flag code={f.country} />
            {nickOf(f) && <span className="font-cond text-sm font-bold uppercase tracking-widest text-gold-400">"{nickOf(f)}"</span>}
          </div>
          <div className="mt-1 flex flex-wrap gap-1.5">
            <OrgBadge org={f.org} small />
            <Chip>{rankLabel(r)}</Chip>
            <Chip>{styleName(f.style)}</Chip>
            <Chip>{f.age} anos</Chip>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <Stat label="Cartel" value={recStr(f)} />
            <Stat label="Geral" value={String(ovr(f))} />
            <Stat label="Nocautes" value={String(f.rec.ko)} />
          </div>
          {f.legend && <div className="mt-2 text-xs text-gold-300">★ Lenda da categoria</div>}
        </div>
      </div>
      <AttrBlock f={f} />
      {f.log.length > 0 && <History c={c} f={f} />}
    </Sheet>
  );
}

function History({ c, f }: { c: Career; f: Fighter }) {
  return (
    <div className="mt-3">
      <div className="label mb-1.5">Últimas lutas</div>
      <div className="divide-y divide-white/[0.05] overflow-hidden rounded-2xl bg-white/[0.03]">
        {f.log.slice(0, 10).map((l, i) => (
          <div key={i} className="flex items-center gap-3 px-3 py-2">
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-display text-lg ${l.win ? "bg-good/20 text-good" : l.win === false ? "bg-blood-600/25 text-blood-400" : "bg-white/10"}`}>{l.win ? "V" : l.win === false ? "D" : "E"}</span>
            <div className="min-w-0 flex-1">
              <div className="truncate font-cond text-[15px] font-bold">
                {c.fighters[l.opp] ? nameOf(c, c.fighters[l.opp]) : l.oppName} {l.title && <Crown size={12} className="inline text-gold-400" />}
              </div>
              <div className="truncate text-xs text-ink-400">
                {l.method}
                {!l.method.startsWith("Decisão") && l.method !== "Empate" && l.detail ? ` (${l.detail})` : ""} · R{l.round} {l.time} · {orgById(l.org).short}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ SEU LUTADOR
export function StatsSheet({ c, act, toast, onClose, onKit }: { c: Career; act: Act; toast: Toast; onClose: () => void; onKit: () => void }) {
  const p = player(c);
  const pl = c.player;
  const hist = pl.attrHistory.map((h) => h.avg);
  const potLabel = p.potential >= 86 ? "Altíssimo" : p.potential >= 80 ? "Alto" : p.potential >= 74 ? "Bom" : "Limitado";
  return (
    <Sheet title="Seu lutador" onClose={onClose} wide>
      <div className="mb-3 grid grid-cols-4 gap-2 text-center">
        <Stat label="Geral" value={String(ovr(p))} />
        <Stat label="Idade" value={`${p.age}`} />
        <Stat label="Potencial" value={potLabel} />
        <Stat label="Moral" value={`${Math.round(pl.morale)}`} tone={pl.morale > 70 ? "good" : pl.morale < 35 ? "bad" : undefined} />
      </div>
      <div className="mb-3 rounded-2xl bg-white/[0.04] p-3">
        <div className="mb-1 flex items-center justify-between">
          <span className="label">Evolução (média dos atributos)</span>
          <span className="num font-display text-lg text-gold-400">{hist.length ? hist[hist.length - 1].toFixed(1) : ovr(p)}</span>
        </div>
        <Spark data={[...hist, attrAvg(p.attrs)]} />
      </div>
      <AttrBlock f={p} />
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-white/[0.04] p-3">
          <div className="label mb-2">Equipe</div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <div>
              <div className="font-cond text-[16px] font-bold">{GYMS[pl.gym].name}</div>
              <div className="text-xs text-ink-400">Treinos ×{GYMS[pl.gym].mul} · {money(GYMS[pl.gym].cost)} por treino</div>
            </div>
            <Icon name="gym" size={22} />
          </div>
          {pl.coaches.length === 0 && <div className="text-sm text-ink-400">Sem treinadores. Convites aparecem como eventos.</div>}
          {pl.coaches.map((k) => (
            <div key={k.id} className="flex items-center justify-between gap-2 border-t border-white/[0.05] py-2">
              <div>
                <div className="font-cond text-[15px] font-bold">{k.name}</div>
                <div className="text-xs text-ink-400">
                  {k.area === "trocacao" ? "Trocação" : k.area === "luta" ? "Luta agarrada" : "Físico"} · nível {k.level} · {money(k.weekly)}/sem
                </div>
              </div>
              <button
                className="btn-dark h-10 px-3 font-cond text-sm"
                onClick={() => {
                  act((c) => (c.player.coaches = c.player.coaches.filter((x) => x.id !== k.id)));
                  toast(`${k.name} foi dispensado.`);
                }}
              >
                Dispensar
              </button>
            </div>
          ))}
        </div>
        <div className="rounded-2xl bg-white/[0.04] p-3">
          <div className="label mb-2">Carreira</div>
          <Row k="Cartel" v={`${recStr(p)} (${p.rec.ko} KO · ${p.rec.sub} fin · ${p.rec.dec} dec)`} />
          <Row k="Contrato" v={pl.contract ? `${orgById(pl.contract.org).short} · ${Math.max(0, pl.contract.fightsLeft)} lutas · ${money(pl.contract.purse)}` : "Sem contrato (circuito regional)"} />
          <Row k="Cinturões" v={`${pl.belts} · ${pl.defenses} defesas`} />
          <Row k="Melhor ranking" v={pl.peakRank === null ? "—" : rankLabel(pl.peakRank)} />
          <Row k="Ganhos na carreira" v={money(pl.earnings)} />
          <button className="btn-dark mt-2 h-11 w-full text-lg" onClick={onKit}>
            Editar uniforme
          </button>
        </div>
      </div>
      {p.log.length > 0 && <History c={c} f={p} />}
    </Sheet>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3 py-1 text-sm">
      <span className="text-ink-400">{k}</span>
      <span className="text-right font-semibold">{v}</span>
    </div>
  );
}

// ------------------------------------------------------------------ REDE SOCIAL
const KIND_COLOR: Record<string, string> = { fa: "#3d8bfd", midia: "#f7c948", rival: "#e62929", voce: "#3ddc84", marca: "#b066ff", hater: "#7a8396" };

export function FeedSheet({ c, onClose }: { c: Career; onClose: () => void }) {
  const [tab, setTab] = useState<"rede" | "noticias">("rede");
  const pl = c.player;
  const pop = popOf(pl.followers);
  return (
    <Sheet title="Rede social" onClose={onClose}>
      <div className="mb-3 flex items-center gap-3 rounded-2xl bg-white/[0.04] p-3">
        <div className="flex-1">
          <div className="label">Seguidores</div>
          <div className="num font-display text-3xl leading-none">{fmtFollowers(pl.followers)}</div>
        </div>
        <div className="w-36">
          <div className="label">Popularidade</div>
          <Bar value={pop} color="#f7c948" className="mt-1.5" />
          <div className="mt-1 text-xs text-ink-400">Mais fama = bolsas e marcas maiores</div>
        </div>
      </div>
      <div className="mb-3 grid grid-cols-2 gap-1.5">
        {(["rede", "noticias"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`btn h-11 text-lg ${tab === t ? "bg-white text-coal-950" : "bg-white/[0.05] text-ink-300"}`}>
            {t === "rede" ? "Posts" : "Notícias"}
          </button>
        ))}
      </div>
      {tab === "rede" ? (
        <div className="space-y-2">
          {c.feed.length === 0 && <div className="py-6 text-center text-ink-400">Ainda sem posts.</div>}
          {c.feed.slice(0, 40).map((p) => (
            <div key={p.id} className="flex gap-3 rounded-2xl bg-white/[0.03] p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-lg text-coal-950" style={{ background: KIND_COLOR[p.kind] }}>
                {p.author.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-1.5">
                  <span className="truncate font-cond text-[15px] font-bold">{p.author}</span>
                  <span className="truncate text-xs text-ink-500">{p.handle}</span>
                  <span className="ml-auto shrink-0 text-[11px] text-ink-500">sem {(p.week % 52) + 1}</span>
                </div>
                <div className="text-[15px] leading-snug text-ink-100">{p.text}</div>
                <div className="mt-1 flex items-center gap-1 text-xs text-ink-400">
                  <Heart size={12} /> {fmtFollowers(p.likes)}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {c.news.map((n, i) => (
            <div key={i} className="flex gap-3 rounded-2xl bg-white/[0.03] p-3">
              <Icon name="news" size={18} />
              <div className="flex-1 text-[15px] leading-snug">{n.text}</div>
              <span className="shrink-0 text-[11px] text-ink-500">sem {(n.week % 52) + 1}</span>
            </div>
          ))}
        </div>
      )}
    </Sheet>
  );
}

// ------------------------------------------------------------------ PATROCÍNIOS E LOGOS NO SHORT
export function SponsorSheet({ c, act, toast, onClose, onKit }: { c: Career; act: Act; toast: Toast; onClose: () => void; onKit: () => void }) {
  const pl = c.player;
  const p = player(c);
  const app = appOf(p);
  const free = pl.sponsors.filter((s) => !pl.kitLogos.some((k) => k.brand === s.brand));
  const editLogo = (brand: string, fn: (k: (typeof pl.kitLogos)[number]) => void) =>
    act((c) => {
      const k = c.player.kitLogos.find((x) => x.brand === brand);
      if (k) fn(k);
      syncLogos(c);
    });
  const slotIdx = (s: LogoSlot) => LOGO_SLOTS.findIndex((x) => x.id === s);
  const moveSlot = (brand: string, d: number) => {
    const k = pl.kitLogos.find((x) => x.brand === brand)!;
    let i = slotIdx(k.slot);
    for (let n = 0; n < 4; n++) {
      i = cycle(i, d, LOGO_SLOTS.length);
      const s = LOGO_SLOTS[i].id;
      if (!pl.kitLogos.some((x) => x.slot === s && x.brand !== brand)) {
        editLogo(brand, (k) => (k.slot = s));
        return;
      }
    }
    toast("Todos os espaços estão ocupados.");
  };
  return (
    <Sheet title="Patrocínios" onClose={onClose} wide>
      <div className="grid gap-3 sm:grid-cols-[220px_1fr]">
        <div className="relative h-64 overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_at_50%_70%,rgba(255,255,255,.08),transparent_70%)] sm:h-full sm:min-h-[300px]">
          <FighterCanvas app={app} pose="empe" zoom={2.1} focus={0.2} />
          <div className="absolute inset-x-0 bottom-2 text-center text-[11px] text-ink-400">Seu short com os logos</div>
        </div>
        <div>
          <div className="label mb-1.5">Logos no short ({pl.kitLogos.length}/4)</div>
          {pl.kitLogos.length === 0 && <div className="mb-2 text-sm text-ink-400">Assine com uma marca para estampar o logo.</div>}
          <div className="space-y-2">
            {pl.kitLogos.map((k) => (
              <div key={k.brand} className="rounded-2xl bg-white/[0.04] p-2">
                <div className="mb-1.5 flex items-center gap-1.5">
                  <LogoCanvas brand={k.brand} className="h-8 w-20 shrink-0" />
                  <span className="min-w-0 flex-1 truncate font-cond text-sm font-bold">{brandById(k.brand)?.name}</span>
                  <button className="btn-dark h-9 w-9 shrink-0 rounded-lg" aria-label="Diminuir logo" onClick={() => editLogo(k.brand, (k) => (k.size = Math.max(0.7, +(k.size - 0.1).toFixed(1))))}>
                    <Minus size={16} />
                  </button>
                  <span className="num w-10 shrink-0 text-center font-cond text-sm font-bold">{Math.round(k.size * 100)}%</span>
                  <button className="btn-dark h-9 w-9 shrink-0 rounded-lg" aria-label="Aumentar logo" onClick={() => editLogo(k.brand, (k) => (k.size = Math.min(1.4, +(k.size + 0.1).toFixed(1))))}>
                    <Plus size={16} />
                  </button>
                  <button className="btn-dark h-9 w-9 shrink-0 rounded-lg" aria-label="Tirar do short" onClick={() => act((c) => { c.player.kitLogos = c.player.kitLogos.filter((x) => x.brand !== k.brand); syncLogos(c); })}>
                    <Trash2 size={16} />
                  </button>
                </div>
                <Stepper label="Posição" value={LOGO_SLOTS[slotIdx(k.slot)].name} onPrev={() => moveSlot(k.brand, -1)} onNext={() => moveSlot(k.brand, 1)} />
              </div>
            ))}
          </div>
          {free.length > 0 && pl.kitLogos.length < 4 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {free.map((s) => (
                <button
                  key={s.brand}
                  className="btn-dark h-11 px-3 font-cond text-sm"
                  onClick={() =>
                    act((c) => {
                      const slot = LOGO_SLOTS.find((x) => !c.player.kitLogos.some((k) => k.slot === x.id))!.id;
                      c.player.kitLogos.push({ brand: s.brand, slot, size: 1 });
                      syncLogos(c);
                    })
                  }
                >
                  <Plus size={16} /> {brandById(s.brand)?.name}
                </button>
              ))}
            </div>
          )}
          <button className="btn-dark mt-3 h-11 w-full text-lg" onClick={onKit}>
            Mudar cores do uniforme
          </button>
        </div>
      </div>
      <div className="label mb-1.5 mt-4">Contratos ativos</div>
      {pl.sponsors.length === 0 && <div className="text-sm text-ink-400">Nenhum ainda. Marcas procuram você conforme sua popularidade cresce (veja os eventos na central).</div>}
      <div className="grid gap-2 sm:grid-cols-2">
        {pl.sponsors.map((s) => (
          <div key={s.brand} className="flex items-center gap-3 rounded-2xl bg-white/[0.04] p-3">
            <LogoCanvas brand={s.brand} className="h-10 w-28 shrink-0" />
            <div className="min-w-0 flex-1 text-sm">
              <div className="font-semibold text-good">{money(s.perFight)}/luta</div>
              <div className="text-xs text-ink-400">
                {s.weeksLeft} semanas{s.exclusive ? " · exclusivo" : ""}
                {s.campaign ? (s.campaignDone ? " · campanha feita" : " · campanha pendente") : ""}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Sheet>
  );
}

// ------------------------------------------------------------------ CONFIGURAÇÕES
export function SettingsSheet({
  settings,
  setSettings,
  c,
  onClose,
  onRetire,
  onDelete,
  onMenu,
}: {
  settings: Settings;
  setSettings: (s: Settings) => void;
  c: Career | null;
  onClose: () => void;
  onRetire?: () => void;
  onDelete?: () => void;
  onMenu?: () => void;
}) {
  const [names, setNames] = useState(false);
  const [confirm, setConfirm] = useState<"retire" | "delete" | null>(null);
  if (names) return <NamesSheet settings={settings} setSettings={setSettings} c={c} onClose={() => setNames(false)} />;
  if (confirm === "retire" && onRetire)
    return <Confirm title="Aposentar?" text="Sua carreira termina agora e você verá o resumo do seu legado. Não dá para voltar." yes="Aposentar" danger onYes={onRetire} onClose={() => setConfirm(null)} />;
  if (confirm === "delete" && onDelete) return <Confirm title="Apagar carreira?" text="O progresso salvo neste aparelho será apagado." yes="Apagar" danger onYes={onDelete} onClose={() => setConfirm(null)} />;
  return (
    <Sheet title="Configurações" onClose={onClose}>
      <div className="space-y-2">
        <Toggle label="Som" sub="Golpes, torcida e sino (gerados no aparelho)" on={settings.sound} onChange={(v) => setSettings({ ...settings, sound: v })} />
        <Toggle label="Lutas em velocidade 2×" sub="Dá para trocar durante a luta" on={settings.speed === 2} onChange={(v) => setSettings({ ...settings, speed: v ? 2 : 1 })} />
        <Toggle label="Tempo para decidir" sub="9 segundos nas pausas da luta; desligado espera você" on={settings.timer} onChange={(v) => setSettings({ ...settings, timer: v })} />
        <button className="btn-dark h-14 w-full justify-between px-4 text-xl" onClick={() => setNames(true)}>
          Editar nomes <span className="font-cond text-sm text-ink-400">lutadores e organizações</span>
        </button>
        {onMenu && (
          <button className="btn-dark h-14 w-full text-xl" onClick={onMenu}>
            Voltar ao menu
          </button>
        )}
        {onRetire && c && !c.finished && (
          <button className="btn-dark h-14 w-full text-xl text-gold-400" onClick={() => setConfirm("retire")}>
            Aposentar
          </button>
        )}
        {onDelete && c && (
          <button className="btn-dark h-14 w-full text-xl text-blood-400" onClick={() => setConfirm("delete")}>
            Apagar carreira
          </button>
        )}
      </div>
      <p className="mt-4 text-center text-xs text-ink-500">Salvamento automático neste aparelho.</p>
    </Sheet>
  );
}

function NamesSheet({ settings, setSettings, c, onClose }: { settings: Settings; setSettings: (s: Settings) => void; c: Career | null; onClose: () => void }) {
  const [draft, setDraft] = useState<Record<string, string>>({ ...settings.names });
  const [orgs, setOrgs] = useState<Record<string, string>>({ ...settings.orgNames });
  const people = useMemo(() => {
    const out: { id: string; first: string; last: string; nick: string; tag: string }[] = [];
    const tagOf = (div: number, rank: number) => `${rank < 0 ? "Lenda" : rank === 0 ? "Campeão" : `#${rank}`} · ${DIVISIONS[div].short}`;
    if (c) {
      // campeões e rivais primeiro, depois o elenco real da categoria da carreira
      const ids = new Set<string>([...Object.values(c.champs).filter(Boolean) as string[], ...Object.keys(c.player.rivals)]);
      for (const id of ids) {
        const f = c.fighters[id];
        if (!f || id === "player") continue;
        out.push({ id, first: f.first, last: f.last, nick: f.nick, tag: c.player.rivals[id] ? "Rival" : `Campeão · ${orgById(f.org).short}` });
      }
      for (const d of ROSTER) {
        const r = d.ranks.find((x) => x.div === c.div);
        if (r && !ids.has(d.id)) out.push({ id: d.id, first: d.first, last: d.last, nick: d.nick, tag: tagOf(r.div, r.rank) });
      }
    } else {
      for (const d of ROSTER) out.push({ id: d.id, first: d.first, last: d.last, nick: d.nick, tag: tagOf(d.ranks[0].div, d.ranks[0].rank) });
    }
    return out;
  }, [c]);
  const get = (id: string, i: 0 | 1, def: string) => {
    const v = draft[id];
    if (v === undefined) return def;
    return v.split("|")[i] ?? def;
  };
  const put = (id: string, i: 0 | 1, val: string, p: { first: string; last: string; nick: string }) => {
    const cur = [get(id, 0, `${p.first} ${p.last}`), get(id, 1, p.nick)];
    cur[i] = val;
    setDraft({ ...draft, [id]: cur.join("|") });
  };
  return (
    <Sheet
      title="Editar nomes"
      onClose={onClose}
      footer={
        <div className="grid grid-cols-2 gap-2">
          <button className="btn-dark h-12 text-lg" onClick={() => { setDraft({}); setOrgs({}); }}>
            Restaurar tudo
          </button>
          <button className="btn-red h-12 text-xl" onClick={() => { setSettings({ ...settings, names: draft, orgNames: orgs }); onClose(); }}>
            Salvar
          </button>
        </div>
      }
    >
      <p className="mb-3 text-sm text-ink-400">A organização principal tem os lutadores reais do UFC (rankings de dezembro de 2026) e as lendas no auge. As organizações e os demais lutadores são fictícios. Aqui você pode trocar qualquer nome, inclusive o da organização (por exemplo, para UFC).</p>
      <div className="label mb-1.5">Organizações</div>
      <div className="mb-4 space-y-2">
        {ORGS.map((o) => (
          <input key={o.id} value={orgs[o.id] ?? ""} placeholder={ORG_DEFAULT_NAMES[o.id].name} onChange={(e) => setOrgs({ ...orgs, [o.id]: e.target.value })} maxLength={22} className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.05] px-3 font-cond text-[17px] font-semibold outline-none placeholder:text-ink-500 focus:border-white/40" />
        ))}
      </div>
      <div className="label mb-1.5">Lutadores</div>
      <div className="space-y-2">
        {people.map((p) => (
          <div key={p.id} className="rounded-2xl bg-white/[0.04] p-2">
            <div className="mb-1 px-1 text-[11px] text-ink-400">{p.tag}</div>
            <div className="grid grid-cols-[1.5fr_1fr] gap-2">
              <input value={get(p.id, 0, `${p.first} ${p.last}`)} onChange={(e) => put(p.id, 0, e.target.value, p)} maxLength={28} className="h-11 rounded-xl border border-white/10 bg-white/[0.05] px-3 font-cond text-[16px] font-semibold outline-none focus:border-white/40" aria-label="Nome" />
              <input value={get(p.id, 1, p.nick)} onChange={(e) => put(p.id, 1, e.target.value, p)} maxLength={20} placeholder="Apelido" className="h-11 rounded-xl border border-white/10 bg-white/[0.05] px-3 font-cond text-[16px] outline-none placeholder:text-ink-500 focus:border-white/40" aria-label="Apelido" />
            </div>
          </div>
        ))}
      </div>
    </Sheet>
  );
}

export { ATTR_KEYS };
