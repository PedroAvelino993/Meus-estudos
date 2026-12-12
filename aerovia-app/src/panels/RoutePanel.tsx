import { Plane, Plus, Route as RouteIcon, Trash2, X } from "lucide-react";
import { useState } from "react";
import { AIRCRAFT_BY_ID } from "../data/aircraft";
import { AIRPORT_BY_IATA, countryName } from "../data/airports";
import { TIER_LABEL, blockMinutes, routeTier } from "../engine/economy";
import { useGame } from "../hooks/game";
import { useUi } from "../hooks/ui";
import { PolarityBars } from "../ui/Charts";
import { duration, km, money, num, pct, shortDate } from "../ui/format";
import { failMsg, flag, routeAgg } from "../ui/helpers";
import { Bar, Confirm, KV, PanelHeader, Section, Stat, Tag, conditionTone, cx } from "../ui/kit";

export function RoutePanel({ id, onClose }: { id: string; onClose: () => void }) {
  const { e, s } = useGame();
  const ui = useUi();
  const r = e.routeById(id);
  const [confirm, setConfirm] = useState(false);
  const [adding, setAdding] = useState(false);
  if (!r) {
    return (
      <div className="flex h-full flex-col">
        <PanelHeader title="Rota cancelada" onClose={onClose} />
        <p className="p-4 text-sm text-ink-400">Esta rota não existe mais.</p>
      </div>
    );
  }
  const A = AIRPORT_BY_IATA[r.a], B = AIRPORT_BY_IATA[r.b];
  const acs = e.routeAircraft(r.id);
  const agg = routeAgg(r, 7);
  const main = acs.length ? acs.reduce((b, a) => (AIRCRAFT_BY_ID[a.model].game.seats > AIRCRAFT_BY_ID[b.model].game.seats ? a : b)).model : null;
  const cap = e.maxFreq(r);
  const maxF = Math.max(0.5, Math.floor(cap * 2) / 2);
  const proj = main ? e.project(r.a, r.b, main, acs.length, Math.min(r.freq, Math.max(cap, 0.5)), r.fareMult) : null;
  const rivals = e.rivalsOn(r.a, r.b);
  const leaseDay = acs.reduce((a, ac) => a + (ac.ownership === "lease" ? ac.leaseMonthly / 30 : 0), 0);
  const free = s.fleet.filter((a) => a.routeId !== r.id && e.checkModel(a.model, r.a, r.b).ok);
  const days = r.days.slice(-14);
  const tier = routeTier(A, B, r.dist);

  const assign = (acId: string, routeId: string | null) => {
    const res = e.assign(acId, routeId);
    if (!res.ok) ui.toast("Não foi possível", failMsg(res), "err");
  };

  return (
    <div className="flex h-full flex-col">
      <PanelHeader
        kicker={
          <span className="inline-flex items-center gap-1.5">
            <RouteIcon size={12} /> Rota {s.id.code}
            {r.num}/{r.num + 1}
          </span>
        }
        title={
          <>
            {r.a} ⇄ {r.b}
          </>
        }
        sub={`${flag(A.country)} ${A.city} ⇄ ${flag(B.country)} ${B.city}${A.country !== B.country ? ` · ${countryName(A.country)}–${countryName(B.country)}` : ""}`}
        onClose={onClose}
      />
      <div className="scroll-y flex-1 px-4 py-4">
        <div className="mb-3 flex flex-wrap gap-1.5">
          <Tag tone={tier === "intercontinental" ? "violet" : tier === "internacional" ? "cyan" : "plain"}>{TIER_LABEL[tier]}</Tag>
          <Tag>{km(r.dist)}</Tag>
          {main && <Tag>{duration(blockMinutes(r.dist, AIRCRAFT_BY_ID[main]))} de voo</Tag>}
          {r.lossDays > 0 && <Tag tone="bad">No prejuízo</Tag>}
          {!acs.length && <Tag tone="warn">Sem aeronave</Tag>}
        </div>

        <div className="mb-4 grid grid-cols-2 gap-2">
          <Stat label="Lucro/dia (7 dias)" value={agg.days ? money(agg.profitDay, { sign: true }) : "—"} tone={agg.days ? (agg.profitDay >= 0 ? "good" : "bad") : undefined} sub={agg.days ? `${agg.days} dia(s) completos` : "disponível amanhã"} />
          <Stat label="Ocupação (7 dias)" value={agg.days ? pct(agg.lf) : "—"} sub={agg.days ? `${num(agg.paxDay)} pax/dia` : `hoje: ${r.today.pax} pax`} />
        </div>

        {days.length > 1 && (
          <Section title="Resultado diário dos voos">
            <div className="card px-2 py-2">
              <PolarityBars title="Resultado diário da rota" values={days.map((d) => d.revenue - d.cost)} labels={days.map((_, i) => shortDate(s.time - (days.length - i) * 1440))} format={(v) => money(v)} height={140} />
            </div>
          </Section>
        )}

        <Section title="Ajustes">
          <div className="card space-y-4 px-3.5 py-3.5">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="text-ink-300">Frequência (idas e voltas/dia)</span>
                <span className="num text-lg font-semibold">{num(r.freq, 1)}</span>
              </div>
              <input type="range" className="w-full" min={0.5} max={Math.max(maxF, r.freq)} step={0.5} value={r.freq} onChange={(ev) => e.updateRoute(r.id, { freq: Number(ev.target.value) })} aria-label="Frequência" />
              <div className={cx("mt-1 text-[11px]", r.freq > cap + 0.01 ? "text-amber-300" : "text-ink-400")}>
                {r.freq > cap + 0.01 ? `A frota da rota só consegue ${num(cap, 1)} idas e voltas/dia. Adicione aviões para cumprir a frequência.` : `Capacidade da frota designada: ${num(cap, 1)} idas e voltas/dia.`}
              </div>
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="text-ink-300">Tarifa</span>
                <span className="num text-lg font-semibold">
                  {proj ? money(proj.est.fare) : pct(r.fareMult)} <span className="text-xs text-ink-400">({pct(r.fareMult)})</span>
                </span>
              </div>
              <input type="range" className="w-full" min={0.6} max={1.8} step={0.05} value={r.fareMult} onChange={(ev) => e.updateRoute(r.id, { fareMult: Number(ev.target.value) })} aria-label="Tarifa" />
            </div>
            {proj && (
              <div className="grid grid-cols-3 gap-2 border-t border-line pt-3 text-center">
                <div>
                  <div className="label">Ocupação</div>
                  <div className="num text-base font-semibold">{pct(proj.est.loadFactor)}</div>
                </div>
                <div>
                  <div className="label">Por voo</div>
                  <div className={cx("num text-base font-semibold", proj.profit >= 0 ? "text-good" : "text-bad")}>{money(proj.profit, { sign: true })}</div>
                </div>
                <div>
                  <div className="label">Por dia</div>
                  <div className={cx("num text-base font-semibold", proj.dailyProfit >= 0 ? "text-good" : "text-bad")}>{money(proj.dailyProfit, { sign: true })}</div>
                </div>
                <div className="col-span-3 text-[11px] text-ink-500">Projeção com os ajustes atuais (estimativa do jogo, média do ano).</div>
              </div>
            )}
          </div>
        </Section>

        <Section
          title={`Aeronaves (${acs.length})`}
          right={
            <button className="text-xs font-semibold text-cyan-300 hover:underline" onClick={() => setAdding((v) => !v)}>
              <Plus size={12} className="mr-0.5 inline" /> Adicionar
            </button>
          }
        >
          {adding && (
            <div className="mb-2 rounded-lg border border-line bg-night-850 p-2">
              {free.length === 0 && (
                <p className="px-1 py-1 text-xs text-ink-400">
                  Nenhum avião da frota alcança esta rota.{" "}
                  <button className="text-cyan-300 hover:underline" onClick={() => ui.go("shop")}>
                    Comprar aeronave
                  </button>
                </p>
              )}
              {free.map((ac) => (
                <button
                  key={ac.id}
                  className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm hover:bg-white/5"
                  onClick={() => {
                    assign(ac.id, r.id);
                    setAdding(false);
                  }}
                >
                  <span>
                    {ac.reg} · {AIRCRAFT_BY_ID[ac.model].name}
                  </span>
                  <span className="text-xs text-ink-400">{ac.routeId ? `sai de ${e.routeById(ac.routeId)?.a}–${e.routeById(ac.routeId)?.b}` : "livre"}</span>
                </button>
              ))}
            </div>
          )}
          <div className="space-y-1.5">
            {acs.map((ac) => {
              const m = AIRCRAFT_BY_ID[ac.model];
              return (
                <div key={ac.id} className="card flex items-center gap-3 px-3 py-2">
                  <Plane size={15} className={ac.phase === "air" ? "text-cyan-300" : ac.phase === "maint" ? "text-amber-300" : "text-ink-400"} />
                  <button className="min-w-0 flex-1 text-left" onClick={() => ui.select({ type: "aircraft", id: ac.id })}>
                    <div className="truncate text-sm font-semibold">
                      {ac.reg} <span className="font-normal text-ink-300">· {m.name}</span>
                    </div>
                    <div className="text-[11px] text-ink-400">{ac.phase === "air" && ac.flight ? `voando ${ac.flight.from}→${ac.flight.to}` : ac.phase === "maint" ? "em manutenção" : `no solo em ${ac.location}`}</div>
                    <Bar value={ac.condition / 100} tone={conditionTone(ac.condition)} className="mt-1" />
                  </button>
                  <button className="rounded-md p-1.5 text-ink-400 hover:bg-white/10 hover:text-white" onClick={() => assign(ac.id, null)} title="Tirar da rota" aria-label="Tirar da rota">
                    <X size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        </Section>

        {rivals.length > 0 && (
          <Section title="Concorrência">
            {rivals.map((x) => (
              <div key={x.name} className="flex items-center gap-2 py-1 text-sm">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: x.color }} />
                <span className="flex-1">{x.name}</span>
                <span className="text-xs text-ink-400">
                  {num(x.freq, 1)}×/dia · tarifa {pct(x.fareMult)} · {AIRCRAFT_BY_ID[x.model]?.name}
                </span>
              </div>
            ))}
            {proj && <p className="mt-1 text-xs text-ink-400">Sua fatia estimada do mercado: {pct(proj.est.share)}.</p>}
          </Section>
        )}

        <Section title="Desde a inauguração">
          <div className="card px-3.5 py-1">
            <KV k="Inaugurada em" v={shortDate(r.createdAt)} />
            <KV k="Voos" v={num(r.life.flights)} />
            <KV k="Passageiros" v={num(r.life.pax)} hint={r.life.seats ? `ocupação média ${pct(r.life.pax / r.life.seats)}` : undefined} />
            <KV k="Receita" v={money(r.life.revenue)} />
            <KV k="Custos dos voos" v={money(r.life.cost)} />
            <KV k="Resultado dos voos" v={<span className={r.life.revenue - r.life.cost >= 0 ? "text-good" : "text-bad"}>{money(r.life.revenue - r.life.cost, { sign: true })}</span>} />
            {leaseDay > 0 && <KV k="Leasing dos aviões da rota" v={`${money(leaseDay)}/dia`} hint="cobrado à parte, como custo fixo" />}
          </div>
        </Section>

        <button className="btn-danger w-full" onClick={() => setConfirm(true)}>
          <Trash2 size={15} /> Cancelar rota
        </button>
      </div>
      {confirm && (
        <Confirm
          title={`Cancelar ${r.a} ⇄ ${r.b}?`}
          tone="danger"
          confirmLabel="Cancelar rota"
          onClose={() => setConfirm(false)}
          onConfirm={() => {
            const res = e.deleteRoute(r.id);
            if (res.ok) onClose();
          }}
        >
          Os aviões terminam o voo atual e ficam livres para outras rotas. As estações continuam abertas.
        </Confirm>
      )}
    </div>
  );
}
