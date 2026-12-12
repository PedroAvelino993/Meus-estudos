import { Plane, PlaneTakeoff, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { AIRCRAFT_BY_ID, CATEGORY_LABEL, type Category } from "../data/aircraft";
import { useGame } from "../hooks/game";
import { useUi } from "../hooks/ui";
import { AircraftPhoto } from "../ui/AircraftPhoto";
import { money, num } from "../ui/format";
import { Bar, Empty, Segmented, Stat, Tag, conditionTone, cx } from "../ui/kit";

type Filter = "all" | "idle" | "air" | "maint";

export function Fleet() {
  const { e, s } = useGame();
  const ui = useUi();
  const [filter, setFilter] = useState<Filter>("all");
  const [cat, setCat] = useState<Category | "all">("all");
  const list = s.fleet.filter(
    (a) =>
      (filter === "all" || (filter === "idle" ? !a.routeId : a.phase === filter)) && (cat === "all" || AIRCRAFT_BY_ID[a.model].category === cat),
  );
  const seats = s.fleet.reduce((x, a) => x + AIRCRAFT_BY_ID[a.model].game.seats, 0);
  const avgAge = s.fleet.length ? s.fleet.reduce((x, a) => x + e.ageOf(a), 0) / s.fleet.length : 0;
  const avgCond = s.fleet.length ? s.fleet.reduce((x, a) => x + a.condition, 0) / s.fleet.length : 0;
  const leases = s.fleet.reduce((x, a) => x + (a.ownership === "lease" ? a.leaseMonthly : 0), 0);
  const owned = s.fleet.filter((a) => a.ownership === "own").reduce((x, a) => x + e.valueOf(a), 0);
  const idle = s.fleet.filter((a) => !a.routeId).length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Stat label="Aeronaves" value={s.fleet.length} sub={`${seats.toLocaleString("pt-BR")} assentos`} />
        <Stat label="Idade média" value={`${num(avgAge, 1)} anos`} sub={`condição média ${num(avgCond)}%`} />
        <Stat label="Leasing" value={`${money(leases)}/mês`} sub={`${s.fleet.filter((a) => a.ownership === "lease").length} em leasing`} />
        <Stat label="Frota própria" value={money(owned)} sub="valor estimado" />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          size="sm"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: `Todas (${s.fleet.length})` },
            { value: "idle", label: `Sem rota (${idle})` },
            { value: "air", label: "Voando" },
            { value: "maint", label: "Manutenção" },
          ]}
        />
        <Segmented
          size="sm"
          value={cat}
          onChange={setCat}
          options={[
            { value: "all", label: "Todas" },
            ...(["regional", "medio", "longo"] as Category[]).map((c) => ({ value: c, label: CATEGORY_LABEL[c] })),
          ]}
        />
      </div>
      {list.length === 0 && (
        <Empty
          icon={<Plane size={28} />}
          title="Nenhuma aeronave neste filtro"
          action={
            <button className="btn-primary" onClick={() => ui.go("shop")}>
              <ShoppingCart size={15} /> Comprar aeronaves
            </button>
          }
        />
      )}
      <div className="grid gap-2.5 sm:grid-cols-2">
        {list.map((ac) => {
          const m = AIRCRAFT_BY_ID[ac.model];
          const r = ac.routeId ? e.routeById(ac.routeId) : null;
          const sel = ui.sel?.type === "aircraft" && ui.sel.id === ac.id;
          return (
            <button key={ac.id} onClick={() => ui.select({ type: "aircraft", id: ac.id })} className={cx("card card-hover overflow-hidden text-left", sel && "!border-cyan-400/70")}>
              <AircraftPhoto model={m} credit="none" className="aspect-[16/7] w-full" c1={s.id.color2} c2={s.id.color1} />
              <div className="px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-lg font-semibold">{ac.reg}</span>
                  {ac.phase === "air" ? <Tag tone="cyan">{ac.flight?.from}→{ac.flight?.to}</Tag> : ac.phase === "maint" ? <Tag tone="warn">Manutenção</Tag> : r ? <Tag>Solo · {ac.location}</Tag> : <Tag tone="warn">Sem rota</Tag>}
                </div>
                <div className="truncate text-xs text-ink-400">
                  {m.name} {ac.nick && `· “${ac.nick}”`} · {ac.buildYear} · {ac.ownership === "own" ? "próprio" : "leasing"}
                </div>
                <div className="mt-1 truncate text-xs text-ink-300">{r ? `Rota ${r.a} ⇄ ${r.b}` : "Parado — designe a uma rota"}</div>
                <div className="mt-2 flex items-center gap-2">
                  <Bar value={ac.condition / 100} tone={conditionTone(ac.condition)} />
                  <span className="w-9 text-right text-[11px] text-ink-400">{Math.round(ac.condition)}%</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
      {idle > 0 && (
        <button className="btn-primary w-full" onClick={() => ui.openPlanner({ aircraftId: s.fleet.find((a) => !a.routeId)!.id })}>
          <PlaneTakeoff size={16} /> Criar rota para os aviões parados
        </button>
      )}
    </div>
  );
}
