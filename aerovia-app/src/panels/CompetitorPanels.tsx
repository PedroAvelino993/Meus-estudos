import { PlaneTakeoff, Swords } from "lucide-react";
import { AIRCRAFT_BY_ID } from "../data/aircraft";
import { AIRPORT_BY_IATA, countryName } from "../data/airports";
import { compFleetSize, marketKey } from "../engine/ai";
import { dist } from "../engine/economy";
import { useGame } from "../hooks/game";
import { useUi } from "../hooks/ui";
import { km, money, num, pct, plural } from "../ui/format";
import { flag } from "../ui/helpers";
import { KV, PanelHeader, Section, Stat, Tag, cx } from "../ui/kit";

export function CompetitorPanel({ id, onClose }: { id: string; onClose: () => void }) {
  const { s } = useGame();
  const ui = useUi();
  const c = s.competitors.find((x) => x.id === id);
  if (!c) return <PanelHeader title="Companhia não encontrada" onClose={onClose} />;
  const hub = AIRPORT_BY_IATA[c.hub];
  const mine = new Set(s.routes.map((r) => marketKey(r.a, r.b)));
  const routes = [...c.routes].sort((a, b) => b.paxDay - a.paxDay);
  const shared = routes.filter((r) => mine.has(marketKey(r.a, r.b)));
  return (
    <div className="flex h-full flex-col">
      <PanelHeader
        kicker={
          <span className="inline-flex items-center gap-1.5">
            <Swords size={12} /> Concorrente
          </span>
        }
        title={
          <span className="inline-flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded" style={{ background: c.color }} /> {c.name}
          </span>
        }
        sub={`${c.code} · hub em ${hub.city} (${c.hub}) · ${flag(c.country)} ${countryName(c.country)}`}
        onClose={onClose}
      />
      <div className="scroll-y flex-1 px-4 py-4">
        <p className="mb-4 text-sm italic text-ink-300">“{c.motto}”</p>
        <div className="mb-4 grid grid-cols-2 gap-2">
          <Stat label="Valor da empresa" value={money(c.value)} />
          <Stat label="Reputação" value={num(c.reputation)} />
          <Stat label="Frota (estimada)" value={num(compFleetSize(c))} sub={plural(c.routes.length, "rota", "rotas")} />
          <Stat label="Resultado do mês passado" value={money(c.lastMonthProfit, { sign: true })} tone={c.lastMonthProfit >= 0 ? "good" : "bad"} />
        </div>
        <div className="card mb-4 px-3.5 py-1">
          <KV k="Passageiros (mês passado)" v={num(c.lastMonthPax)} />
          <KV k="Passageiros (total)" v={num(c.paxTotal)} />
          <KV k="Agressividade" v={c.aggression >= 0.6 ? "alta" : c.aggression >= 0.4 ? "média" : "baixa"} hint="chance de entrar nos seus mercados e cortar preços" />
          <KV k="Nível tecnológico" v={c.techLevel} hint="define os aviões que ela pode usar" />
        </div>
        {shared.length > 0 && (
          <Section title={`Disputando seus mercados (${shared.length})`}>
            {shared.map((r) => (
              <button key={r.a + r.b} onClick={() => ui.select({ type: "comproute", id: c.id, a: r.a, b: r.b })} className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-sm hover:bg-white/5">
                <span>
                  {r.a} ⇄ {r.b}
                </span>
                <span className="text-xs text-ink-400">
                  {num(r.freq, 1)}×/dia · tarifa {pct(r.fareMult)}
                </span>
              </button>
            ))}
          </Section>
        )}
        <Section title={`Rotas (${routes.length})`}>
          <div className="space-y-0.5">
            {routes.slice(0, 40).map((r) => (
              <button key={r.a + r.b} onClick={() => ui.select({ type: "comproute", id: c.id, a: r.a, b: r.b })} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-white/5">
                <span className="w-24 font-mono text-xs text-cyan-300">
                  {r.a} ⇄ {r.b}
                </span>
                <span className="min-w-0 flex-1 truncate text-xs text-ink-400">
                  {AIRCRAFT_BY_ID[r.model]?.name} · {num(r.freq, 1)}×/dia
                </span>
                <span className="text-xs text-ink-300">{num(r.paxDay)} pax/dia</span>
              </button>
            ))}
            {routes.length > 40 && <p className="px-2 text-xs text-ink-500">e mais {routes.length - 40} rotas.</p>}
          </div>
        </Section>
      </div>
    </div>
  );
}

export function CompRoutePanel({ id, a, b, onClose }: { id: string; a: string; b: string; onClose: () => void }) {
  const { e, s } = useGame();
  const ui = useUi();
  const c = s.competitors.find((x) => x.id === id);
  const r = c?.routes.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
  const A = AIRPORT_BY_IATA[a], B = AIRPORT_BY_IATA[b];
  const mine = s.routes.find((x) => marketKey(x.a, x.b) === marketKey(a, b));
  const others = e.rivalsOn(a, b);
  const from = s.stations[a] ? a : s.stations[b] ? b : s.id.base;
  const to = from === a ? b : from === b ? a : a;
  const chk = e.checkRoute(from, to);
  return (
    <div className="flex h-full flex-col">
      <PanelHeader
        kicker={
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: c?.color }} /> {c?.name ?? "Concorrente"}
          </span>
        }
        title={
          <>
            {a} ⇄ {b}
          </>
        }
        sub={`${flag(A.country)} ${A.city} ⇄ ${flag(B.country)} ${B.city} · ${km(dist(a, b))}`}
        onClose={onClose}
      />
      <div className="scroll-y flex-1 px-4 py-4">
        {!r ? (
          <p className="text-sm text-ink-400">A {c?.name} não opera mais esta rota.</p>
        ) : (
          <div className="card mb-4 px-3.5 py-1">
            <KV k="Aeronave" v={AIRCRAFT_BY_ID[r.model]?.name} />
            <KV k="Frequência" v={`${num(r.freq, 1)} idas e voltas/dia`} />
            <KV k="Tarifa" v={pct(r.fareMult)} hint="em relação à tarifa padrão do jogo" />
            <KV k="Passageiros por dia (estimado)" v={num(r.paxDay)} />
            <KV k="Resultado por dia (estimado)" v={<span className={cx(r.profitDay >= 0 ? "text-good" : "text-bad")}>{money(r.profitDay, { sign: true })}</span>} />
            <KV k="Opera desde" v={`dia ${Math.floor(r.since / 1440) + 1}`} />
          </div>
        )}
        {others.length > 1 && (
          <Section title="Todas as concorrentes neste mercado">
            {others.map((o) => (
              <div key={o.name} className="flex items-center gap-2 py-1 text-sm">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: o.color }} />
                <span className="flex-1">{o.name}</span>
                <span className="text-xs text-ink-400">{num(o.freq, 1)}×/dia</span>
              </div>
            ))}
          </Section>
        )}
        {mine ? (
          <div className="flex flex-col gap-2">
            <Tag tone="cyan">Você também opera esta rota</Tag>
            <button className="btn-ghost" onClick={() => ui.select({ type: "route", id: mine.id })}>
              Ver sua rota
            </button>
          </div>
        ) : (
          <>
            <button className="btn-primary w-full" disabled={!chk.ok} onClick={() => ui.openPlanner({ from, to })}>
              <PlaneTakeoff size={15} /> Concorrer nesta rota
            </button>
            {!chk.ok && <p className="mt-2 text-xs text-amber-300">{chk.reasons[0]}</p>}
          </>
        )}
        {c && (
          <button className="btn-ghost mt-2 w-full" onClick={() => ui.select({ type: "competitor", id: c.id })}>
            Ver a {c.name}
          </button>
        )}
      </div>
    </div>
  );
}
