import { PlaneTakeoff, Route as RouteIcon } from "lucide-react";
import { useState } from "react";
import { AIRPORT_BY_IATA } from "../data/airports";
import { TIER_LABEL, routeTier } from "../engine/economy";
import { useGame } from "../hooks/game";
import { useUi } from "../hooks/ui";
import { Sparkline, SERIES } from "../ui/Charts";
import { km, money, num, pct } from "../ui/format";
import { flag, routeAgg } from "../ui/helpers";
import { Empty, Segmented, Stat, Tag, cx } from "../ui/kit";

type Sort = "profit" | "lf" | "dist" | "new";

export function Routes() {
  const { e, s } = useGame();
  const ui = useUi();
  const [sort, setSort] = useState<Sort>("profit");
  const rows = s.routes.map((r) => ({ r, agg: routeAgg(r, 7), acs: e.routeAircraft(r.id).length }));
  rows.sort((x, y) =>
    sort === "profit" ? y.agg.profitDay - x.agg.profitDay : sort === "lf" ? y.agg.lf - x.agg.lf : sort === "dist" ? y.r.dist - x.r.dist : y.r.createdAt - x.r.createdAt,
  );
  const total = rows.reduce((a, x) => a + x.agg.profitDay, 0);
  const seats = rows.reduce((a, x) => a + x.agg.seats, 0);
  const pax = rows.reduce((a, x) => a + x.agg.pax, 0);
  const losing = rows.filter((x) => x.agg.days && x.agg.profitDay < 0).length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Stat label="Rotas" value={s.routes.length} sub={`${Object.keys(s.stations).length} aeroportos`} />
        <Stat label="Lucro/dia (7d)" value={money(total, { sign: true })} tone={total >= 0 ? "good" : "bad"} sub="só os voos" />
        <Stat label="Ocupação (7d)" value={seats ? pct(pax / seats) : "—"} />
        <Stat label="No prejuízo" value={losing} tone={losing ? "bad" : undefined} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button className="btn-primary" onClick={() => ui.openPlanner({})}>
          <PlaneTakeoff size={16} /> Nova rota
        </button>
        <Segmented
          size="sm"
          value={sort}
          onChange={setSort}
          options={[
            { value: "profit", label: "Lucro" },
            { value: "lf", label: "Ocupação" },
            { value: "dist", label: "Distância" },
            { value: "new", label: "Recentes" },
          ]}
        />
      </div>
      {rows.length === 0 && (
        <Empty
          icon={<RouteIcon size={28} />}
          title="Nenhuma rota ainda"
          body="Escolha um destino ao alcance do seu avião. O planejador mostra demanda, concorrência e lucro estimado."
          action={
            <button className="btn-primary" onClick={() => ui.openPlanner({ from: s.id.base })}>
              <PlaneTakeoff size={16} /> Inaugurar a primeira rota
            </button>
          }
        />
      )}
      <div className="space-y-1.5">
        {rows.map(({ r, agg, acs }) => {
          const A = AIRPORT_BY_IATA[r.a], B = AIRPORT_BY_IATA[r.b];
          const tier = routeTier(A, B, r.dist);
          const series = r.days.map((d) => d.revenue - d.cost);
          const sel = ui.sel?.type === "route" && ui.sel.id === r.id;
          return (
            <button key={r.id} onClick={() => ui.select({ type: "route", id: r.id })} className={cx("card card-hover grid w-full grid-cols-[1fr_auto] items-center gap-3 px-3 py-2.5 text-left sm:grid-cols-[1.4fr_0.8fr_0.7fr_auto]", sel && "!border-cyan-400/70")}>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-semibold">
                  <span className="font-mono text-cyan-300">
                    {r.a} ⇄ {r.b}
                  </span>
                  {r.lossDays > 0 && <Tag tone="bad">prejuízo</Tag>}
                  {acs === 0 && <Tag tone="warn">sem avião</Tag>}
                </div>
                <div className="truncate text-xs text-ink-400">
                  {flag(A.country)} {A.city} ⇄ {flag(B.country)} {B.city} · {km(r.dist)} · {TIER_LABEL[tier]}
                </div>
              </div>
              <div className="hidden text-xs text-ink-300 sm:block">
                {num(r.freq, 1)}×/dia · {acs} avião{acs === 1 ? "" : "es"}
                <div className="text-ink-400">ocupação {agg.days ? pct(agg.lf) : "—"}</div>
              </div>
              <div className="hidden sm:block">{series.length > 1 && <Sparkline values={series} color={agg.profitDay >= 0 ? SERIES.a : SERIES.b} height={28} />}</div>
              <div className="text-right">
                <div className={cx("num font-semibold", !agg.days ? "text-ink-400" : agg.profitDay >= 0 ? "text-good" : "text-bad")}>{agg.days ? money(agg.profitDay, { sign: true }) : "novo"}</div>
                <div className="text-[10.5px] text-ink-400">por dia</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
