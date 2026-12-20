// Central da carreira: lutador grande, informações, próxima luta, eventos e as 3 ações principais.
import { useEffect, useState } from "react";
import { ChevronRight, Crown, Settings as Gear, Users } from "lucide-react";
import { fightReady, fmtFollowers, genFightOffers, money, nameOf, nickOf, player, rankLabel, rankOf, recStr, weekOfYear, yearOf } from "../game/career";
import { DIVISIONS, orgById, styleName } from "../game/data";
import { appOf } from "../game/gen";
import type { Career } from "../game/types";
import FighterCanvas from "./FighterCanvas";
import { Icon } from "./Icon";
import { Bar, Flag } from "./kit";
import { EventSheet, FeedSheet, FightSheet, ovr, RankingSheet, SponsorSheet, StatsSheet, TimeSheet, TrainSheet, type Act } from "./Sheets";

type SheetId = null | "luta" | "treino" | "tempo" | "ranking" | "rede" | "patrocinio" | "lutador" | { ev: string };

export default function HubScreen({ c, act, toast, onFight, onSettings, onKit }: { c: Career; act: Act; toast: (t: string, tone?: "ok" | "bad" | "info") => void; onFight: () => void; onSettings: () => void; onKit: () => void }) {
  const [sheet, setSheet] = useState<SheetId>(null);
  const p = player(c);
  const pl = c.player;
  const org = orgById(p.org);
  const rank = rankOf(c, "player");
  const b = pl.booking;
  const opp = b ? c.fighters[b.opp] : null;
  const ready = fightReady(c);
  const fightOffers = c.offers.filter((o) => o.kind === "luta").length;
  const champ = rank === 0;

  useEffect(() => {
    if (!pl.booking && !c.offers.some((o) => o.kind === "luta") && p.injury === 0) act((c) => genFightOffers(c));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.week]);

  const ev = sheet && typeof sheet === "object" ? c.events.find((e) => e.id === sheet.ev) : null;
  const close = () => setSheet(null);

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-coal-900">
      {/* fundo */}
      <div className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(ellipse at 30% 60%, ${org.color}33, transparent 60%), radial-gradient(ellipse at 80% 0%, #e6292914, transparent 50%)` }} />

      {/* barra de cima */}
      <div className="relative z-10 flex items-center gap-2 px-3 pt-2 safe-pt">
        <div className="flex h-11 items-center gap-1.5 rounded-full bg-black/40 px-3.5 font-display text-[22px] text-good">
          <span className="num">{money(pl.money)}</span>
        </div>
        <button className="flex h-11 items-center gap-1.5 rounded-full bg-black/40 px-3.5 font-display text-[22px]" onClick={() => setSheet("rede")}>
          <Users size={18} className="text-gold-400" />
          <span className="num">{fmtFollowers(pl.followers)}</span>
        </button>
        <div className="ml-auto hidden h-11 items-center rounded-full bg-black/40 px-3.5 font-cond text-[15px] font-semibold text-ink-300 sm:flex">
          Semana {weekOfYear(c)} · {yearOf(c)}
        </div>
        <button className="btn-dark ml-auto h-11 w-11 rounded-full sm:ml-0" onClick={onSettings} aria-label="Configurações">
          <Gear size={20} />
        </button>
      </div>

      <div className="relative z-0 flex min-h-0 flex-1 flex-col lg:flex-row short:flex-row">
        {/* lutador */}
        <div className="relative min-h-0 flex-1 lg:flex-[1.05] short:flex-[0.85]">
          <div className="absolute inset-0">
            <FighterCanvas app={appOf(p)} pose={champ ? "comemora" : "guarda"} animate glow={`${org.color}40`} />
          </div>
          <div className="absolute left-3 top-2 flex flex-col gap-1.5 sm:hidden">
            <span className="w-fit rounded-full bg-black/40 px-2.5 py-1 font-cond text-xs font-semibold text-ink-300">
              Sem {weekOfYear(c)} · {yearOf(c)}
            </span>
          </div>
          {/* atalhos */}
          <div className="absolute right-3 top-2 z-10 flex flex-col gap-2 short:right-1 short:top-0 short:gap-1">
            <RoundBtn icon="trophy" label="Ranking" onClick={() => setSheet("ranking")} />
            <RoundBtn icon="chat" label="Rede" onClick={() => setSheet("rede")} badge={c.feed.length ? undefined : undefined} />
            <RoundBtn icon="deal" label="Marcas" onClick={() => setSheet("patrocinio")} />
            <RoundBtn icon="trend" label="Lutador" onClick={() => setSheet("lutador")} />
          </div>
          {/* identidade */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-coal-900 via-coal-900/80 to-transparent px-4 pb-2 pt-16 short:px-3 short:pt-10">
            <div className="flex items-center gap-2">
              <Flag code={p.country} className="h-4 w-6" />
              {nickOf(p) && <span className="font-cond text-sm font-bold uppercase tracking-[0.25em] text-gold-400">"{nickOf(p)}"</span>}
            </div>
            <div className="font-display text-[44px] leading-[0.9] drop-shadow-lg sm:text-[56px] short:!text-[32px]">{nameOf(c, p)}</div>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span className="rounded-md px-2 py-0.5 font-display text-[16px] tracking-wide text-white" style={{ background: org.color }}>
                {org.short}
              </span>
              <InfoChip>{recStr(p)}</InfoChip>
              <InfoChip>{DIVISIONS[p.div].short}</InfoChip>
              <InfoChip className={champ ? "!bg-gold-400 !text-coal-950" : ""}>
                {champ && <Crown size={13} />} {rankLabel(rank)}
              </InfoChip>
              <InfoChip>Geral {ovr(p)}</InfoChip>
              <InfoChip>{p.age} anos</InfoChip>
            </div>
          </div>
        </div>

        {/* painel */}
        <div className="relative z-10 flex shrink-0 flex-col gap-2 px-3 pb-2 lg:w-[46%] lg:justify-end lg:py-4 short:w-[56%] short:justify-end short:gap-1.5 short:pb-1">
          {/* notícias (telas largas) */}
          <div className="card hidden min-h-0 flex-1 flex-col overflow-hidden p-4 lg:flex">
            <div className="mb-2 flex items-center justify-between">
              <span className="label">Notícias da semana</span>
              <button className="font-cond text-sm font-semibold text-ink-400 hover:text-ink-100" onClick={() => setSheet("rede")}>
                Ver rede social ›
              </button>
            </div>
            <div className="min-h-0 flex-1 space-y-2 overflow-hidden">
              {c.news.slice(0, 7).map((n, i) => (
                <div key={i} className="flex gap-3 border-b border-white/[0.05] pb-2 text-[15px] leading-snug last:border-0">
                  <span className="mt-0.5 shrink-0 rounded bg-white/[0.06] px-1.5 font-cond text-[11px] font-bold text-ink-400">S{(n.week % 52) + 1}</span>
                  <span className="text-ink-200">{n.text}</span>
                </div>
              ))}
            </div>
          </div>
          {/* próxima luta */}
          <button onClick={() => setSheet("luta")} className={`card flex w-full items-center gap-3 overflow-hidden p-0 text-left ${ready ? "border-blood-500/70 animate-pulseglow" : ""}`}>
            {opp ? (
              <>
                <div className="relative h-[74px] w-[74px] shrink-0 bg-white/[0.04]">
                  <FighterCanvas app={appOf(opp)} pose="guarda" facing={-1} zoom={2.6} focus={0.78} shadow={false} />
                </div>
                <div className="min-w-0 flex-1 py-2">
                  <div className={`label ${ready ? "!text-blood-400" : ""}`}>{ready ? "Dia de luta!" : `Próxima luta · em ${b!.week - c.week} sem.`}</div>
                  <div className="flex items-center gap-1.5">
                    <Flag code={opp.country} className="h-3.5 w-5" />
                    <span className="truncate font-display text-[23px] leading-none">{nameOf(c, opp)}</span>
                  </div>
                  <div className="truncate text-xs text-ink-400">
                    {recStr(opp)} · {styleName(opp.style)} · {b!.title ? "Cinturão" : b!.event}
                  </div>
                </div>
              </>
            ) : (
              <div className="min-w-0 flex-1 px-4 py-3">
                <div className="label">Próxima luta</div>
                <div className="font-display text-[23px] leading-tight">{p.injury > 0 ? `Lesionado · ${p.injury} sem.` : fightOffers ? `${fightOffers} proposta${fightOffers > 1 ? "s" : ""} na mesa` : "Sem luta marcada"}</div>
              </div>
            )}
            <ChevronRight className="mr-3 shrink-0 text-ink-400" />
          </button>

          {/* cansaço */}
          <div className="flex items-center gap-3 px-1">
            <span className="label w-16 !text-[10px]">Cansaço</span>
            <Bar value={pl.fatigue} color={pl.fatigue > 70 ? "#e62929" : pl.fatigue > 45 ? "#ffb020" : "#3ddc84"} h={6} className="flex-1" />
            <span className="label w-12 !text-[10px]">Moral</span>
            <Bar value={pl.morale} color="#3d8bfd" h={6} className="flex-1" />
          </div>

          {/* eventos */}
          {c.events.length > 0 && (
            <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 pb-0.5">
              {c.events.map((e) => (
                <button key={e.id} onClick={() => setSheet({ ev: e.id })} className={`flex w-[210px] shrink-0 items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left animate-slide-up ${e.info ? "border-white/10 bg-white/[0.05]" : "border-gold-400/40 bg-gold-400/10"}`}>
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${e.info ? "bg-white/10" : "bg-gold-400 text-coal-950"}`}>
                    <Icon name={e.icon} size={18} />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-cond text-[15px] font-bold leading-tight">{e.title}</span>
                    <span className="block truncate text-[11px] text-ink-400">{e.info ? "Toque para ver" : "Toque para decidir"}</span>
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* ações principais */}
          <div className="grid grid-cols-[1.25fr_1fr_1fr] gap-2 safe-pb">
            <BigBtn tone="red" icon="fist" label="Próxima luta" onClick={() => setSheet("luta")} pulse={ready} />
            <BigBtn tone="gold" icon="train" label="Treinar" onClick={() => setSheet("treino")} />
            <BigBtn tone="dark" icon="clock" label="Avançar tempo" onClick={() => setSheet("tempo")} />
          </div>
        </div>
      </div>

      {sheet === "luta" && <FightSheet c={c} act={act} toast={toast} onClose={close} onFight={() => { close(); onFight(); }} onTrain={() => setSheet("treino")} />}
      {sheet === "treino" && <TrainSheet c={c} act={act} onClose={close} />}
      {sheet === "tempo" && <TimeSheet c={c} act={act} toast={toast} onClose={close} />}
      {sheet === "ranking" && <RankingSheet c={c} onClose={close} />}
      {sheet === "rede" && <FeedSheet c={c} onClose={close} />}
      {sheet === "patrocinio" && <SponsorSheet c={c} act={act} toast={toast} onClose={close} onKit={() => { close(); onKit(); }} />}
      {sheet === "lutador" && <StatsSheet c={c} act={act} toast={toast} onClose={close} onKit={() => { close(); onKit(); }} />}
      {ev && <EventSheet c={c} e={ev} act={act} toast={toast} onClose={close} />}
    </div>
  );
}

function InfoChip({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`inline-flex items-center gap-1 rounded-md bg-white/[0.1] px-2 py-0.5 font-cond text-[14px] font-bold ${className}`}>{children}</span>;
}

function RoundBtn({ icon, label, onClick, badge }: { icon: string; label: string; onClick: () => void; badge?: number }) {
  return (
    <button onClick={onClick} className="group relative flex flex-col items-center gap-0.5">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-black/45 backdrop-blur transition active:scale-90 short:h-10 short:w-10">
        <Icon name={icon} size={22} />
      </span>
      <span className="font-cond text-[11px] font-semibold text-ink-300">{label}</span>
      {badge ? <span className="absolute -right-1 -top-1 rounded-full bg-blood-500 px-1.5 text-[11px] font-bold">{badge}</span> : null}
    </button>
  );
}

function BigBtn({ tone, icon, label, onClick, pulse }: { tone: "red" | "gold" | "dark"; icon: string; label: string; onClick: () => void; pulse?: boolean }) {
  return (
    <button onClick={onClick} className={`btn-${tone} h-[76px] flex-col !gap-0.5 px-1 text-[19px] leading-none sm:h-20 sm:text-[22px] short:!h-[60px] short:!text-[18px] ${pulse ? "animate-pulseglow" : ""}`}>
      <Icon name={icon} size={26} />
      <span className="text-center">{label}</span>
    </button>
  );
}
