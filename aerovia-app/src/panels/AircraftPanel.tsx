import { BadgeDollarSign, FileText, Pencil, PlaneTakeoff, Wrench } from "lucide-react";
import { useState } from "react";
import { AIRCRAFT_BY_ID, CATEGORY_LABEL } from "../data/aircraft";
import { AIRPORT_BY_IATA } from "../data/airports";
import { maintDurationMin } from "../engine/economy";
import { useGame } from "../hooks/game";
import { useUi } from "../hooks/ui";
import { AircraftPhoto } from "../ui/AircraftPhoto";
import { clock, dateTime, duration, money, num, pct, shortDate } from "../ui/format";
import { failMsg } from "../ui/helpers";
import { Bar, Confirm, KV, PanelHeader, Section, Tag, conditionTone, cx } from "../ui/kit";

export function AircraftPanel({ id, onClose }: { id: string; onClose: () => void }) {
  const { e, s } = useGame();
  const ui = useUi();
  const ac = s.fleet.find((a) => a.id === id);
  const [confirm, setConfirm] = useState(false);
  const [editing, setEditing] = useState(false);
  const [nick, setNick] = useState(ac?.nick ?? "");
  if (!ac) {
    return (
      <div className="flex h-full flex-col">
        <PanelHeader title="Aeronave fora da frota" onClose={onClose} />
        <p className="p-4 text-sm text-ink-400">Esta aeronave foi vendida ou devolvida.</p>
      </div>
    );
  }
  const m = AIRCRAFT_BY_ID[ac.model];
  const route = ac.routeId ? e.routeById(ac.routeId) : null;
  const q = e.disposeQuote(ac);
  const age = e.ageOf(ac);
  const compatible = s.routes.filter((r) => e.checkModel(ac.model, r.a, r.b).ok);
  const log = s.log.filter((f) => f.reg === ac.reg).slice(-12).reverse();
  const f = ac.flight;
  const progress = f && s.time >= f.dep ? Math.min(1, (s.time - f.dep) / (f.arr - f.dep)) : 0;

  const res = (r: { ok: boolean; error?: string }, ok?: string) => {
    if (!r.ok) ui.toast("Não foi possível", failMsg(r), "err");
    else if (ok) ui.toast(ok, undefined, "ok");
  };

  return (
    <div className="flex h-full flex-col">
      <PanelHeader
        kicker={`${CATEGORY_LABEL[m.category]} · ${ac.ownership === "own" ? "próprio" : "leasing"}`}
        title={
          <>
            {ac.reg}
            {ac.nick && <span className="ml-2 text-base font-normal text-ink-300">“{ac.nick}”</span>}
          </>
        }
        sub={m.name}
        onClose={onClose}
      />
      <div className="scroll-y flex-1">
        <AircraftPhoto model={m} className="aspect-[16/9] max-h-[34vh] w-full" c1={s.id.color2} c2={s.id.color1} />
        <div className="px-4 py-4">
          <div className="mb-4 flex flex-wrap gap-1.5">
            {ac.phase === "air" && <Tag tone="cyan">Voando</Tag>}
            {ac.phase === "maint" && <Tag tone="warn">Em manutenção</Tag>}
            {ac.phase === "ground" && <Tag>{route ? "No solo (escala)" : "Parado"}</Tag>}
            {!route && <Tag tone="warn">Sem rota</Tag>}
            {ac.maintPending && <Tag tone="warn">Revisão após o pouso</Tag>}
            {ac.delayed >= 1 && <Tag tone="bad">Atrasos recentes</Tag>}
          </div>

          {f && ac.phase === "air" && (
            <div className="card mb-4 px-3.5 py-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-mono font-semibold text-cyan-300">{f.no}</span>
                <span className="text-ink-400">
                  {f.ferry ? "posicionamento (sem passageiros)" : `${f.pax}/${f.seats} passageiros`}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2 text-sm">
                <div>
                  <div className="font-mono text-base font-semibold">{f.from}</div>
                  <div className="text-[11px] text-ink-400">{clock(f.dep)}</div>
                </div>
                <div className="flex-1">
                  <Bar value={progress} />
                  <div className="mt-1 text-center text-[11px] text-ink-400">{s.time < f.dep ? `atrasado: parte às ${clock(f.dep)}` : `${pct(progress)} · chega em ${duration(Math.max(0, f.arr - s.time))}`}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-base font-semibold">{f.to}</div>
                  <div className="text-[11px] text-ink-400">{clock(f.arr)}</div>
                </div>
              </div>
              {!f.ferry && (
                <div className="mt-2 grid grid-cols-3 gap-2 border-t border-line pt-2 text-center text-xs">
                  <div>
                    <div className="text-ink-400">Receita</div>
                    <div className="num text-sm text-ink-100">{money(f.revenue + f.cargoRevenue)}</div>
                  </div>
                  <div>
                    <div className="text-ink-400">Custos</div>
                    <div className="num text-sm text-ink-100">{money(f.costs.fuel + f.costs.crew + f.costs.maint + f.costs.fees)}</div>
                  </div>
                  <div>
                    <div className="text-ink-400">Resultado</div>
                    <div className={cx("num text-sm", f.revenue + f.cargoRevenue - (f.costs.fuel + f.costs.crew + f.costs.maint + f.costs.fees) >= 0 ? "text-good" : "text-bad")}>
                      {money(f.revenue + f.cargoRevenue - (f.costs.fuel + f.costs.crew + f.costs.maint + f.costs.fees), { sign: true })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          {ac.phase === "maint" && (
            <div className="card mb-4 px-3.5 py-3 text-sm">
              <Wrench size={14} className="mr-1.5 inline text-amber-300" />
              Revisão em {AIRPORT_BY_IATA[ac.location]?.city ?? ac.location}: volta a voar em {dateTime(ac.nextAt)}.
            </div>
          )}

          <Section title="Rota">
            <select
              className="input"
              value={ac.routeId ?? ""}
              onChange={(ev) => res(e.assign(ac.id, ev.target.value || null), ev.target.value ? "Aeronave designada" : "Aeronave retirada da rota")}
              aria-label="Rota da aeronave"
            >
              <option value="">Sem rota (parado em {ac.location})</option>
              {compatible.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.a} ⇄ {r.b} · {num(r.dist)} km · {num(r.freq, 1)}×/dia
                </option>
              ))}
            </select>
            <div className="mt-2 flex gap-2">
              {route && (
                <button className="btn-ghost flex-1 text-xs" onClick={() => ui.select({ type: "route", id: route.id })}>
                  Ver rota
                </button>
              )}
              <button className="btn-primary flex-1 text-xs" onClick={() => ui.openPlanner({ aircraftId: ac.id, from: s.stations[ac.location] ? ac.location : s.id.base })}>
                <PlaneTakeoff size={14} /> Nova rota com este avião
              </button>
            </div>
          </Section>

          <Section title="Condição e manutenção">
            <div className="card px-3.5 py-3">
              <div className="mb-1 flex justify-between text-sm">
                <span className="text-ink-300">Condição</span>
                <span className={cx("num font-semibold", ac.condition >= 60 ? "text-good" : ac.condition >= 40 ? "text-amber-300" : "text-bad")}>{num(ac.condition, 0)}%</span>
              </div>
              <Bar value={ac.condition / 100} tone={conditionTone(ac.condition)} />
              <p className="mt-2 text-[11px] text-ink-400">Abaixo de 40%: atrasos e reputação menor. Abaixo de 25%: parada obrigatória com custo 50% maior.</p>
              <label className="mt-3 flex items-center justify-between gap-3 text-sm">
                <span>
                  Revisão automática
                  <span className="block text-[11px] text-ink-400">Faz a revisão sozinho quando a condição cai abaixo de 45%.</span>
                </span>
                <input type="checkbox" className="h-5 w-5 accent-cyan-400" checked={ac.autoMaint} onChange={(ev) => e.setAutoMaint(ac.id, ev.target.checked)} />
              </label>
              <button className="btn-ghost mt-3 w-full" disabled={ac.phase === "maint" || ac.maintPending} onClick={() => res(e.requestMaintenance(ac.id), ac.phase === "air" ? "Revisão agendada para depois do pouso" : "Revisão iniciada")}>
                <Wrench size={14} /> Revisão agora · {money(m.game.checkCost * (1 - 0.08 * s.upgrades.maint) * (ac.condition < 25 ? 1.5 : 1))} · {duration(maintDurationMin(m, s.upgrades))}
              </button>
            </div>
          </Section>

          <Section title="Dados da aeronave">
            <div className="card px-3.5 py-1">
              <KV
                k="Apelido"
                v={
                  editing ? (
                    <form
                      className="flex gap-1"
                      onSubmit={(ev) => {
                        ev.preventDefault();
                        e.rename(ac.id, nick);
                        setEditing(false);
                      }}
                    >
                      <input className="input !py-1 text-xs" value={nick} maxLength={24} onChange={(ev) => setNick(ev.target.value)} autoFocus />
                      <button className="btn-primary !px-2 !py-1 text-xs">OK</button>
                    </form>
                  ) : (
                    <button className="inline-flex items-center gap-1 text-cyan-300 hover:underline" onClick={() => setEditing(true)}>
                      {ac.nick || "dar um nome"} <Pencil size={11} />
                    </button>
                  )
                }
              />
              <KV k="Modelo" v={<button className="text-cyan-300 hover:underline" onClick={() => ui.select({ type: "model", id: m.id })}>{m.name} <FileText size={11} className="inline" /></button>} />
              <KV k="Fabricação" v={`${ac.buildYear} (${age} ano${age === 1 ? "" : "s"})`} />
              <KV k="Na frota desde" v={shortDate(ac.acquiredAt)} />
              <KV k="Assentos" v={m.game.seats} />
              <KV k="Horas / ciclos" v={`${num(ac.hours)} h · ${num(ac.cycles)}`} />
              <KV k="Revisões feitas" v={ac.maintCount} />
              <KV k="Contrato" v={ac.ownership === "own" ? `Próprio (pago ${ac.price ? money(ac.price) : "—"})` : `Leasing ${money(ac.leaseMonthly)}/mês`} />
              {ac.ownership === "own" && <KV k="Valor estimado hoje" v={money(e.valueOf(ac))} hint="estimativa do jogo (idade e condição)" />}
              <KV k="Passageiros transportados" v={num(ac.lifePax)} />
              <KV k="Resultado acumulado dos voos" v={<span className={ac.lifeRevenue - ac.lifeCost >= 0 ? "text-good" : "text-bad"}>{money(ac.lifeRevenue - ac.lifeCost, { sign: true })}</span>} />
            </div>
          </Section>

          {log.length > 0 && (
            <Section title="Últimos voos">
              <div className="card divide-y divide-white/5 text-xs">
                {log.map((l, i) => (
                  <div key={i} className="flex items-center gap-2 px-3 py-1.5">
                    <span className="w-14 font-mono text-cyan-300">{l.no}</span>
                    <span className="w-20">
                      {l.from}→{l.to}
                    </span>
                    <span className="flex-1 text-ink-400">{shortDate(l.dep)} {clock(l.dep)}</span>
                    <span className="w-14 text-right text-ink-300">{l.ferry ? "vazio" : `${l.pax} pax`}</span>
                    <span className={cx("num w-20 text-right", l.revenue - l.cost >= 0 ? "text-good" : "text-bad")}>{money(l.revenue - l.cost, { sign: true })}</span>
                  </div>
                ))}
              </div>
            </Section>
          )}

          <button className="btn-danger w-full" onClick={() => setConfirm(true)} disabled={ac.phase === "air" || s.fleet.length === 1}>
            <BadgeDollarSign size={15} /> {ac.ownership === "own" ? `Vender por ${money(q.amount)}` : `Devolver (multa ${money(-q.amount)})`}
          </button>
          {ac.phase === "air" && <p className="mt-1 text-center text-[11px] text-ink-500">Disponível após o pouso.</p>}
        </div>
      </div>
      {confirm && (
        <Confirm
          title={ac.ownership === "own" ? `Vender ${ac.reg}?` : `Devolver ${ac.reg}?`}
          tone="danger"
          confirmLabel={ac.ownership === "own" ? "Vender" : "Devolver"}
          onClose={() => setConfirm(false)}
          onConfirm={() => {
            const r = e.dispose(ac.id);
            if (!r.ok) ui.toast("Não foi possível", failMsg(r), "err");
            else onClose();
          }}
        >
          {ac.ownership === "own"
            ? `Você recebe ${money(q.amount)} (95% do valor estimado do avião usado). A aeronave sai da frota e da rota.`
            : `A arrendadora cobra ${money(-q.amount)} (2 meses de aluguel) pela devolução antecipada.`}
        </Confirm>
      )}
    </div>
  );
}
