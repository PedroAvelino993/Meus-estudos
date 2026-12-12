import { AlertTriangle, ArrowRight, Building2, Flag, Gauge, Plane, PlaneTakeoff, Route as RouteIcon, ShoppingCart, Star, TrendingUp, Users, Wallet, Wrench } from "lucide-react";
import { AIRPORT_BY_IATA } from "../data/airports";
import { LEVELS } from "../data/progression";
import { ledgerCosts, ledgerRevenue } from "../engine/engine";
import { GOALS } from "../engine/goals";
import { useGame } from "../hooks/game";
import { useUi } from "../hooks/ui";
import { PolarityBars } from "../ui/Charts";
import { compact, dateStr, money, num, plural, shortDate } from "../ui/format";
import { routeAgg } from "../ui/helpers";
import { Bar, Section, Stat, Tag } from "../ui/kit";
import { Logo } from "../ui/Brand";

export function Overview() {
  const { e, s } = useGame();
  const ui = useUi();
  const info = e.levelInfo();
  const goal = GOALS[s.goal];
  const ctx = e.goalCtx();
  const [gv, gmax] = goal ? goal.progress(s, ctx) : [1, 1];
  const days = s.history.days.slice(-30);
  const today = ledgerRevenue(s.ledger) - ledgerCosts(s.ledger);
  const value = e.companyValue();
  const idle = s.fleet.filter((a) => !a.routeId);
  const loss = s.routes.filter((r) => r.lossDays > 0);
  const maint = s.fleet.filter((a) => a.condition < 50 && a.phase !== "maint" && !a.autoMaint);
  const flying = s.fleet.filter((a) => a.phase === "air").length;
  const rank = e.rank();
  const base = AIRPORT_BY_IATA[s.id.base];
  const nextLv = LEVELS.find((l) => l.level === info.lv.level + 1);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Logo logo={s.id.logo} c1={s.id.color1} c2={s.id.color2} size={52} />
        <div className="min-w-0">
          <h1 className="truncate font-display text-2xl font-semibold leading-tight">{s.id.name}</h1>
          <div className="text-sm text-ink-400">
            {s.id.code} · base em {base.city} ({base.iata}) · {dateStr(s.time, true)}
          </div>
        </div>
      </div>

      {s.routes.length === 0 && (
        <div className="relative overflow-hidden rounded-2xl border border-cyan-400/40 bg-gradient-to-br from-cyan-500/20 via-night-700 to-night-800 p-5 shadow-glow">
          <div className="label text-cyan-300">Primeiro passo</div>
          <h2 className="mt-1 font-display text-2xl font-semibold">Inaugure sua primeira rota</h2>
          <p className="mt-1 max-w-md text-sm text-ink-200">
            Seu ATR 72-600 está em {base.city}. Escolha um destino ao alcance dele (até 1.404 km). O planejador mostra a demanda, a concorrência e o lucro estimado de cada destino.
          </p>
          <button className="btn-primary mt-4" onClick={() => ui.openPlanner({ from: s.id.base })}>
            <PlaneTakeoff size={16} /> Escolher o primeiro destino
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        <Stat label="Caixa" icon={<Wallet size={12} />} value={money(s.cash)} tone={s.cash < 0 ? "bad" : undefined} sub={`hoje: ${money(today, { sign: true })}`} />
        <Stat label="Valor da empresa" icon={<TrendingUp size={12} />} value={money(value)} sub={`${rank}º no ranking mundial`} />
        <Stat label="Lucro em 30 dias" icon={<Gauge size={12} />} value={money(ctx.profit30, { sign: true })} tone={ctx.profit30 >= 0 ? "good" : "bad"} sub="inclui custos fixos" />
        <Stat label="Passageiros" icon={<Users size={12} />} value={compact(s.stats.pax)} sub={`ontem: ${num(days[days.length - 1]?.pax ?? 0)}`} />
        <Stat label="Frota" icon={<Plane size={12} />} value={s.fleet.length} sub={flying === 1 ? "1 voando agora" : `${flying} voando agora`} />
        <Stat label="Rotas" icon={<RouteIcon size={12} />} value={s.routes.length} sub={`${plural(Object.keys(s.stations).length, "aeroporto", "aeroportos")} · ${plural(s.stats.countriesServed.length, "país", "países")}`} />
      </div>

      <div className="card px-4 py-3.5">
        <div className="flex items-center justify-between">
          <div>
            <div className="label">Nível {info.lv.level}</div>
            <div className="font-display text-lg font-semibold">{info.lv.title}</div>
          </div>
          <Tag tone="cyan">
            <Star size={11} /> reputação {num(s.reputation)}
          </Tag>
        </div>
        <Bar value={info.progress} className="mt-2.5" />
        <div className="mt-1.5 flex justify-between text-xs text-ink-400">
          <span>{compact(s.xp)} XP</span>
          {info.next ? <span>nível {info.next.level} em {compact(info.next.xp)} XP</span> : <span>nível máximo</span>}
        </div>
        {nextLv && <p className="mt-2 text-xs text-ink-300">Próximo nível libera: {nextLv.unlocks.join(", ")}.</p>}
      </div>

      {goal && (
        <div className="card border-emerald-400/25 px-4 py-3.5">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-emerald-400/15 p-2 text-emerald-300">
              <Flag size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="label">
                Meta {s.goal + 1} de {GOALS.length}
              </div>
              <div className="font-semibold">{goal.title}</div>
              <p className="mt-0.5 text-xs text-ink-400">{goal.hint}</p>
              <Bar value={gv / gmax} tone="good" className="mt-2" />
              <div className="mt-1 flex justify-between text-xs text-ink-400">
                <span>
                  {gmax > 100 ? compact(gv) : num(gv)} / {gmax > 100 ? compact(gmax) : num(gmax)}
                </span>
                <span className="text-emerald-300">
                  prêmio {money(goal.reward)} + {compact(goal.xp)} XP
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {(idle.length > 0 || loss.length > 0 || maint.length > 0 || s.cash < 0 || s.events.length > 0) && (
        <Section title="Atenção">
          <div className="space-y-1.5">
            {s.cash < 0 && (
              <Alert tone="bad" icon={<AlertTriangle size={15} />} onClick={() => ui.go("finance")}>
                Caixa negativo: juros de cheque especial todo dia. Veja Finanças.
              </Alert>
            )}
            {idle.length > 0 && (
              <Alert tone="warn" icon={<Plane size={15} />} onClick={() => ui.openPlanner({ aircraftId: idle[0].id })}>
                {idle.length === 1 ? `${idle[0].reg} está parado sem rota.` : `${idle.length} aviões estão parados sem rota.`} Crie uma rota.
              </Alert>
            )}
            {loss.map((r) => (
              <Alert key={r.id} tone="bad" icon={<RouteIcon size={15} />} onClick={() => ui.select({ type: "route", id: r.id })}>
                {r.a}–{r.b} está no prejuízo ({money(routeAgg(r, 3).profitDay, { sign: true })}/dia).
              </Alert>
            ))}
            {maint.map((a) => (
              <Alert key={a.id} tone="warn" icon={<Wrench size={15} />} onClick={() => ui.select({ type: "aircraft", id: a.id })}>
                {a.reg} precisa de manutenção ({Math.round(a.condition)}%).
              </Alert>
            ))}
            {s.events.map((ev) => (
              <Alert key={ev.id} tone="info" icon={<Building2 size={15} />}>
                {ev.title} — até {shortDate(ev.until)}.
              </Alert>
            ))}
          </div>
        </Section>
      )}

      {days.length > 1 && (
        <Section
          title="Resultado diário"
          right={
            <button className="text-xs font-semibold text-cyan-300 hover:underline" onClick={() => ui.go("finance")}>
              Finanças <ArrowRight size={11} className="inline" />
            </button>
          }
        >
          <div className="card px-2 py-2">
            <PolarityBars title="Lucro ou prejuízo por dia" values={days.map((d) => ledgerRevenue(d) - ledgerCosts(d))} labels={days.map((d) => shortDate(d.day * 1440))} format={(v) => money(v)} height={150} />
          </div>
        </Section>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button className="btn-primary" onClick={() => ui.openPlanner({})}>
          <PlaneTakeoff size={16} /> Nova rota
        </button>
        <button className="btn-ghost" onClick={() => ui.go("shop")}>
          <ShoppingCart size={16} /> Comprar avião
        </button>
      </div>
    </div>
  );
}

function Alert({ tone, icon, children, onClick }: { tone: "bad" | "warn" | "info"; icon: React.ReactNode; children: React.ReactNode; onClick?: () => void }) {
  const cls = { bad: "border-red-400/30 bg-red-500/10 text-red-200", warn: "border-amber-400/30 bg-amber-400/10 text-amber-100", info: "border-sky-400/25 bg-sky-400/10 text-sky-100" }[tone];
  return (
    <button onClick={onClick} disabled={!onClick} className={`flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-sm ${cls} ${onClick ? "hover:brightness-125" : "cursor-default"}`}>
      {icon}
      <span className="flex-1">{children}</span>
      {onClick && <ArrowRight size={13} className="opacity-60" />}
    </button>
  );
}
