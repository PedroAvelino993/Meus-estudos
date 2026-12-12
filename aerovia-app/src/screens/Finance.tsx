import { Banknote, Fuel, Landmark } from "lucide-react";
import { useState } from "react";
import { emptyLedger, ledgerCosts, ledgerRevenue } from "../engine/engine";
import type { Ledger } from "../engine/types";
import { useGame } from "../hooks/game";
import { useUi } from "../hooks/ui";
import { HBars, Lines, PolarityBars, SERIES, Sparkline } from "../ui/Charts";
import { money, monthLabel, num, pct, shortDate } from "../ui/format";
import { failMsg, routeAgg } from "../ui/helpers";
import { KV, Section, Segmented, Stat, cx } from "../ui/kit";

function sum(list: Ledger[]): Ledger {
  const t = emptyLedger();
  for (const l of list) for (const k of Object.keys(t) as (keyof Ledger)[]) t[k] += l[k];
  return t;
}

export function Finance() {
  const { e, s } = useGame();
  const ui = useUi();
  const [range, setRange] = useState<30 | 90>(30);
  const [amount, setAmount] = useState(2_000_000);
  const days = s.history.days.slice(-range);
  const L = sum(days);
  const rev = ledgerRevenue(L);
  const cost = ledgerCosts(L);
  const debt = e.debt();
  const limit = e.loanLimit();
  const rate = e.loanRate();
  const labels = days.map((d) => shortDate(d.day * 1440));
  const routes = s.routes.map((r) => ({ r, a: routeAgg(r, 7) })).filter((x) => x.a.days > 0).sort((x, y) => y.a.profitDay - x.a.profitDay);
  const fuel = s.history.days.slice(-60).map((d) => d.fuelPrice);
  const months = [...s.history.months].reverse().slice(0, 12);

  const borrow = () => {
    const r = e.takeLoan(Math.min(amount, limit));
    if (!r.ok) ui.toast("Empréstimo negado", failMsg(r), "err");
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-2.5 cq:grid-cols-3">
        <Stat label="Caixa" value={money(s.cash)} tone={s.cash < 0 ? "bad" : undefined} sub={s.cash < 0 ? "cheque especial: 0,08%/dia" : "disponível"} />
        <Stat label="Dívida" value={money(debt)} tone={debt > 0 ? "warn" : undefined} sub={`${s.loans.length} empréstimo(s)`} />
        <Stat label="Valor da empresa" value={money(e.companyValue())} sub="caixa + aviões próprios + estações − dívida" />
        <Stat label={`Receita (${range}d)`} value={money(rev)} />
        <Stat label={`Custos (${range}d)`} value={money(cost)} />
        <Stat label={`Lucro (${range}d)`} value={money(rev - cost, { sign: true })} tone={rev - cost >= 0 ? "good" : "bad"} sub={days.length ? `margem ${pct(rev ? (rev - cost) / rev : 0)}` : "sem dias completos"} />
      </div>
      <Segmented
        size="sm"
        value={range}
        onChange={setRange}
        options={[
          { value: 30, label: "30 dias" },
          { value: 90, label: "90 dias" },
        ]}
      />

      {days.length > 1 ? (
        <>
          <Section title="Lucro ou prejuízo por dia">
            <div className="card px-2 py-2">
              <PolarityBars title="Lucro diário" values={days.map((d) => ledgerRevenue(d) - ledgerCosts(d))} labels={labels} format={(v) => money(v)} />
            </div>
          </Section>
          <Section title="Receitas e custos por dia">
            <div className="card px-2 py-2">
              <Lines
                title="Receitas e custos por dia"
                labels={labels}
                format={(v) => money(v)}
                series={[
                  { name: "Receitas", values: days.map((d) => ledgerRevenue(d)), color: SERIES.a },
                  { name: "Custos", values: days.map((d) => ledgerCosts(d)), color: SERIES.b },
                ]}
              />
            </div>
          </Section>
          <Section title="Caixa no fim do dia">
            <div className="card px-2 py-2">
              <Lines title="Caixa" labels={labels} format={(v) => money(v)} series={[{ name: "Caixa", values: days.map((d) => d.cash), color: SERIES.a }]} height={150} />
            </div>
          </Section>
        </>
      ) : (
        <p className="card px-4 py-3 text-sm text-ink-400">Os gráficos aparecem depois do primeiro dia completo de operação.</p>
      )}

      <div className="grid gap-4 cq2:grid-cols-2">
        <Section title={`Para onde vai o dinheiro (${range}d)`}>
          <div className="card px-3 py-3">
            <HBars
              format={(v) => money(v)}
              items={[
                { label: "Combustível", value: L.fuel },
                { label: "Tripulação", value: L.crew },
                { label: "Manutenção", value: L.maint },
                { label: "Taxas aeroportuárias e vendas", value: L.fees },
                { label: "Leasing", value: L.leases },
                { label: "Pessoal de solo e escritório", value: L.staff },
                { label: "Estações (aluguel)", value: L.stations },
                { label: "Juros", value: L.interest },
                { label: "Investimentos (estações, hubs, melhorias)", value: L.other },
              ].sort((a, b) => b.value - a.value)}
            />
          </div>
        </Section>
        <Section title={`De onde vem (${range}d)`}>
          <div className="card px-3.5 py-1">
            <KV k="Passagens" v={money(L.ticket)} hint={`${num(L.pax)} passageiros · tarifa média ${money(L.pax ? L.ticket / L.pax : 0)}`} />
            <KV k="Carga no porão" v={money(L.cargo)} />
            <KV k="Prêmios de metas" v={money(L.bonus)} />
            <KV k="Voos" v={num(L.flights)} hint={`ocupação ${L.seats ? pct(L.pax / L.seats) : "—"}`} />
            <KV k="Resultado médio por voo" v={money(L.flights ? (L.ticket + L.cargo - L.fuel - L.crew - L.maint - L.fees) / L.flights : 0, { sign: true })} hint="só custos variáveis" />
          </div>
        </Section>
      </div>

      <Section title="Combustível">
        <div className="card flex items-center gap-4 px-4 py-3">
          <Fuel size={20} className="text-amber-300" />
          <div>
            <div className="num text-xl font-semibold">US$ {num(s.fuelPrice, 2)}/kg</div>
            <div className="text-xs text-ink-400">≈ US$ {num(s.fuelPrice * 3.0, 2)} por galão · preço do jogo</div>
          </div>
          <div className="min-w-0 flex-1">{fuel.length > 1 && <Sparkline values={fuel} color={SERIES.b} />}</div>
        </div>
        {s.events.length > 0 && (
          <div className="mt-2 space-y-1">
            {s.events.map((ev) => (
              <p key={ev.id} className="text-xs text-ink-300">
                • {ev.title} (até {shortDate(ev.until)})
              </p>
            ))}
          </div>
        )}
      </Section>

      <Section title="Empréstimos">
        <div className="card px-4 py-3.5">
          <div className="mb-3 flex items-center gap-3">
            <Landmark size={20} className="text-cyan-300" />
            <div className="text-sm">
              Limite disponível: <b>{money(limit)}</b> · juros de <b>{pct(rate, 1)} ao ano</b>, cobrados por dia.
            </div>
          </div>
          {limit > 0 && (
            <>
              <input type="range" className="w-full" min={500_000} max={Math.max(500_000, limit)} step={500_000} value={Math.min(amount, limit)} onChange={(ev) => setAmount(Number(ev.target.value))} aria-label="Valor do empréstimo" />
              <div className="mt-2 flex items-center justify-between">
                <span className="num text-lg font-semibold">{money(Math.min(amount, limit))}</span>
                <button className="btn-primary" onClick={borrow}>
                  <Banknote size={15} /> Pegar empréstimo
                </button>
              </div>
            </>
          )}
          {s.loans.length > 0 && (
            <div className="mt-3 divide-y divide-white/5 border-t border-line">
              {s.loans.map((l) => (
                <div key={l.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                  <span>
                    {money(l.principal)} <span className="text-xs text-ink-400">· {pct(l.rate, 1)} a.a. · desde {shortDate(l.takenAt)}</span>
                  </span>
                  <button
                    className="btn-ghost !px-2.5 !py-1 text-xs"
                    onClick={() => {
                      const r = e.repayLoan(l.id, Math.min(l.principal, Math.max(0, s.cash)));
                      if (!r.ok) ui.toast("Não foi possível", failMsg(r), "err");
                    }}
                    disabled={s.cash <= 0}
                  >
                    {s.cash >= l.principal ? "Quitar" : "Amortizar"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </Section>

      {routes.length > 0 && (
        <Section title="Rotas mais e menos lucrativas (7 dias)">
          <div className="card divide-y divide-white/5">
            {[...routes.slice(0, 5), ...(routes.length > 8 ? routes.slice(-3) : [])].map(({ r, a }) => (
              <button key={r.id} onClick={() => ui.select({ type: "route", id: r.id })} className="flex w-full items-center justify-between px-3 py-2 text-sm hover:bg-white/5">
                <span className="font-mono text-cyan-300">
                  {r.a} ⇄ {r.b}
                </span>
                <span className="text-xs text-ink-400">ocupação {pct(a.lf)}</span>
                <span className={cx("num font-semibold", a.profitDay >= 0 ? "text-good" : "text-bad")}>{money(a.profitDay, { sign: true })}/dia</span>
              </button>
            ))}
          </div>
        </Section>
      )}

      {months.length > 0 && (
        <Section title="Meses fechados">
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[420px] text-left text-xs">
              <thead className="bg-night-850 text-ink-400">
                <tr>
                  <th className="px-3 py-2">Mês</th>
                  <th className="px-3 py-2 text-right">Receita</th>
                  <th className="px-3 py-2 text-right">Custos</th>
                  <th className="px-3 py-2 text-right">Lucro</th>
                  <th className="px-3 py-2 text-right">Passageiros</th>
                </tr>
              </thead>
              <tbody>
                {months.map((m) => {
                  const p = ledgerRevenue(m) - ledgerCosts(m);
                  return (
                    <tr key={m.key} className="border-t border-white/5">
                      <td className="px-3 py-1.5">{monthLabel(m.key)}</td>
                      <td className="px-3 py-1.5 text-right">{money(ledgerRevenue(m))}</td>
                      <td className="px-3 py-1.5 text-right">{money(ledgerCosts(m))}</td>
                      <td className={cx("px-3 py-1.5 text-right font-semibold", p >= 0 ? "text-good" : "text-bad")}>{money(p, { sign: true })}</td>
                      <td className="px-3 py-1.5 text-right">{num(m.pax)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Section>
      )}
    </div>
  );
}
