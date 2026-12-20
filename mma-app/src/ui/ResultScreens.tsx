// Tela pós-luta e resumo cinematográfico da aposentadoria.
import { useEffect, useState } from "react";
import { Crown, TrendingDown, TrendingUp } from "lucide-react";
import { fmtFollowers, legacy, money, nameOf, player, rankLabel, recStr } from "../game/career";
import { orgById } from "../game/data";
import { appOf } from "../game/gen";
import type { Career, PostFight } from "../game/types";
import FighterCanvas from "./FighterCanvas";
import { Flag } from "./kit";

export function PostFightScreen({ c, pf, onContinue }: { c: Career; pf: PostFight; onContinue: () => void }) {
  const p = player(c);
  const opp = c.fighters[pf.oppId];
  const r = pf.result;
  const win = r.winner === null ? null : r.winner === 0;
  const total = pf.purse + pf.winBonus + pf.perf + pf.sponsorPay;
  const color = win ? "#f7c948" : win === false ? "#e62929" : "#a6aebd";
  const posts = c.feed.slice(0, 3);
  const rankUp = pf.rankAfter !== null && (pf.rankBefore === null || pf.rankAfter < pf.rankBefore);
  const rankDown = pf.rankBefore !== null && (pf.rankAfter === null || pf.rankAfter > pf.rankBefore);
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-coal-950">
      <div className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(ellipse at 50% 30%, ${color}30, transparent 60%)` }} />
      <div className="scroll-y relative flex-1 px-4 pb-4 safe-pt">
        <div className="mx-auto max-w-3xl">
          <div className="pt-4 text-center animate-pop">
            <div className="font-cond text-xs font-bold uppercase tracking-[0.4em] text-ink-400">{orgById(c.player.booking?.org ?? p.org).name}</div>
            <div className="font-display text-[84px] leading-[0.85] sm:text-[110px]" style={{ color }}>
              {pf.becameChamp ? "CAMPEÃO!" : win ? "VITÓRIA" : win === false ? "DERROTA" : "EMPATE"}
            </div>
            <div className="mt-1 font-cond text-xl font-bold">
              {r.method}
              {r.detail && !r.method.startsWith("Decisão") ? ` · ${r.detail}` : ""}
            </div>
            <div className="text-ink-400">
              Round {r.round} · {r.time}
            </div>
          </div>
          <div className="relative mt-2 grid h-56 grid-cols-2 sm:h-72">
            <div className="relative">
              <FighterCanvas app={appOf(p)} pose={win ? "comemora" : win === false ? "ajoelhado" : "empe"} facing={1} glow={win ? "rgba(247,201,72,.22)" : undefined} />
              <div className="absolute bottom-0 left-2 font-display text-xl">{nameOf(c, p)}</div>
            </div>
            <div className="relative opacity-90">
              <FighterCanvas app={appOf(opp)} pose={win ? "ajoelhado" : win === false ? "comemora" : "empe"} facing={-1} />
              <div className="absolute bottom-0 right-2 flex items-center gap-1.5 font-display text-xl">
                <Flag code={opp.country} className="h-3.5 w-5" /> {nameOf(c, opp)}
              </div>
            </div>
          </div>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            <div className="card p-4 animate-slide-up">
              <div className="label mb-2">Dinheiro</div>
              <Line k="Bolsa" v={money(pf.purse)} />
              {pf.winBonus > 0 && <Line k="Bônus de vitória" v={money(pf.winBonus)} />}
              {pf.perf > 0 && <Line k="Bônus de performance" v={money(pf.perf)} gold />}
              {pf.sponsorPay > 0 && <Line k="Patrocinadores" v={money(pf.sponsorPay)} />}
              <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2">
                <span className="font-cond font-bold">Total</span>
                <span className="num font-display text-3xl text-good">{money(total)}</span>
              </div>
            </div>
            <div className="card p-4 animate-slide-up [animation-delay:.08s]">
              <div className="label mb-2">Carreira</div>
              <Line k="Cartel" v={recStr(p)} />
              <div className="flex items-center justify-between py-1">
                <span className="text-ink-400">Ranking</span>
                <span className={`flex items-center gap-1.5 font-semibold ${rankUp ? "text-good" : rankDown ? "text-blood-400" : ""}`}>
                  {rankUp && <TrendingUp size={16} />}
                  {rankDown && <TrendingDown size={16} />}
                  {rankLabel(pf.rankBefore)} → {pf.rankAfter === 0 && <Crown size={14} className="text-gold-400" />}
                  {rankLabel(pf.rankAfter)}
                </span>
              </div>
              <Line k="Seguidores" v={`+${fmtFollowers(pf.followersDelta)} (${fmtFollowers(c.player.followers)})`} />
              <Line k="Estatísticas" v={`${r.stats[0].sig} golpes · ${r.stats[0].td} quedas`} />
              {r.cards.length > 0 && !r.detail.includes("Nocaute") && r.method.startsWith("Decisão") && (
                <div className="mt-1 text-xs text-ink-400">
                  Juízes: {r.cards.map((k) => `${k[0]}-${k[1]}`).join(" · ")}
                </div>
              )}
            </div>
          </div>
          <div className="card mt-2.5 p-4 animate-slide-up [animation-delay:.16s]">
            <div className="label mb-2">Repercussão</div>
            {pf.headlines.map((h, i) => (
              <div key={i} className="mb-1 font-cond text-[17px] font-bold leading-snug">
                {h}
              </div>
            ))}
            <div className="mt-2 space-y-1.5">
              {posts.map((x) => (
                <div key={x.id} className="rounded-xl bg-white/[0.04] px-3 py-2 text-sm">
                  <span className="font-semibold">{x.author}</span> <span className="text-ink-500">{x.handle}</span>
                  <div className="text-ink-200">{x.text}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="relative border-t border-white/[0.06] p-3 safe-pb">
        <button className="btn-red mx-auto flex h-16 w-full max-w-md text-[28px]" onClick={onContinue}>
          Continuar
        </button>
      </div>
    </div>
  );
}

function Line({ k, v, gold }: { k: string; v: string; gold?: boolean }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-ink-400">{k}</span>
      <span className={`num font-semibold ${gold ? "text-gold-400" : ""}`}>{v}</span>
    </div>
  );
}

// ------------------------------------------------------------------ aposentadoria
export function RetireScreen({ c, onNew, onMenu }: { c: Career; onNew: () => void; onMenu: () => void }) {
  const p = player(c);
  const L = legacy(c);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const ts = [600, 1400, 2200, 3200, 4300].map((ms, i) => setTimeout(() => setStep(i + 1), ms));
    return () => ts.forEach(clearTimeout);
  }, []);
  const tierColor = L.title.startsWith("Um dos") ? "#f7c948" : L.title === "Lenda" ? "#ffe08a" : L.title === "Campeão" ? "#c0c4cc" : "#a6aebd";
  const app = { ...appOf(p), walkout: { kind: "moletom" as const, color: appOf(p).walkout.color } };
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-black">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,.16),transparent_55%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-full w-[60%] bg-[linear-gradient(180deg,rgba(255,240,200,.12),transparent_70%)] [clip-path:polygon(40%_0,60%_0,100%_100%,0_100%)]" />
      <div className="scroll-y relative flex-1 px-4 safe-pt">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <div className="pt-6 font-cond text-xs font-bold uppercase tracking-[0.5em] text-ink-400 animate-fade-in">Fim de carreira</div>
          <div className="font-display text-[54px] leading-[0.9] animate-fade-in sm:text-[76px]">{nameOf(c, p)}</div>
          <div className="relative h-64 w-full sm:h-80">
            <FighterCanvas app={app} pose={L.belts > 0 ? "comemora" : "empe"} shirt animate glow="rgba(255,230,170,.16)" />
          </div>
          <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4">
            <Big show={step >= 1} label="Cartel" value={`${L.wins}-${L.losses}-${L.draws}`} />
            <Big show={step >= 1} label="Nocautes / fin." value={`${L.ko} / ${L.sub}`} />
            <Big show={step >= 2} label="Cinturões" value={`${L.belts}`} sub={`${L.defenses} defesas`} />
            <Big show={step >= 2} label="Anos de carreira" value={`${L.years}`} sub={`aposentou aos ${p.age}`} />
            <Big show={step >= 3} label="Ganhos" value={money(L.earnings)} />
            <Big show={step >= 3} label="Vitórias no topo" value={`${L.topOrgWins}`} sub={orgById("zen").short} />
            <Big show={step >= 3} label="Fama máxima" value={`${Math.round(L.peakPop)}/100`} />
            <Big show={step >= 3} label="Maior rival" value={L.rival ?? "—"} small />
          </div>
          <div className={`mt-6 transition-all duration-1000 ${step >= 4 ? "scale-100 opacity-100" : "scale-75 opacity-0"}`}>
            <div className="label">Legado</div>
            <div className="font-display text-[52px] leading-[0.95] sm:text-[72px]" style={{ color: tierColor, textShadow: `0 0 40px ${tierColor}55` }}>
              {L.title}
            </div>
            <div className="text-sm text-ink-400">Pontuação de legado: {L.score}</div>
          </div>
        </div>
      </div>
      <div className={`relative grid grid-cols-2 gap-3 p-3 safe-pb transition-opacity duration-700 ${step >= 5 ? "opacity-100" : "opacity-0"}`}>
        <button className="btn-dark h-14 text-xl" onClick={onMenu}>
          Menu
        </button>
        <button className="btn-red h-14 text-xl" onClick={onNew}>
          Nova carreira
        </button>
      </div>
    </div>
  );
}

function Big({ show, label, value, sub, small }: { show: boolean; label: string; value: string; sub?: string; small?: boolean }) {
  return (
    <div className={`rounded-2xl border border-white/10 bg-white/[0.04] px-2 py-3 transition-all duration-700 ${show ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}>
      <div className="label !text-[10px]">{label}</div>
      <div className={`num font-display leading-tight ${small ? "truncate text-[20px]" : "text-[28px]"}`}>{value}</div>
      {sub && <div className="text-[11px] text-ink-400">{sub}</div>}
    </div>
  );
}
