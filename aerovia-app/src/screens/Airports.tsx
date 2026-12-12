import { Star } from "lucide-react";
import { useMemo, useState } from "react";
import { AIRPORTS, AIRPORT_BY_IATA, CONTINENT_LABEL, SIZE_SHORT, countryName, type Continent } from "../data/airports";
import { dist } from "../engine/economy";
import { useGame } from "../hooks/game";
import { useUi } from "../hooks/ui";
import { compact, km } from "../ui/format";
import { flag } from "../ui/helpers";
import { Segmented, Stat, Tag, cx } from "../ui/kit";

type Scope = "mine" | "reach" | "all";
const norm = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function Airports() {
  const { e, s } = useGame();
  const ui = useUi();
  const [scope, setScope] = useState<Scope>(Object.keys(s.stations).length > 1 ? "mine" : "reach");
  const [q, setQ] = useState("");
  const [cont, setCont] = useState<Continent | "all">("all");
  const [limit, setLimit] = useState(60);
  const reach = e.reach();
  const home = AIRPORT_BY_IATA[s.id.base];
  const inReach = (c: string, k: string) => reach >= 2 || (reach === 1 ? k === home.continent : c === s.id.country);
  const list = useMemo(() => {
    const t = norm(q.trim());
    return AIRPORTS.filter((a) => {
      if (scope === "mine" && !s.stations[a.iata]) return false;
      if (scope === "reach" && !inReach(a.country, a.continent)) return false;
      if (cont !== "all" && a.continent !== cont) return false;
      if (t && !norm(`${a.iata} ${a.city} ${a.name} ${countryName(a.country)}`).includes(t)) return false;
      return true;
    }).sort((a, b) => b.pax - a.pax);
  }, [scope, q, cont, Object.keys(s.stations).length, reach]); // eslint-disable-line react-hooks/exhaustive-deps
  const hubs = Object.values(s.stations).filter((x) => x.hub).length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2.5">
        <Stat label="Estações" value={Object.keys(s.stations).length} />
        <Stat label="Hubs" value={`${hubs}/${e.hubLimit()}`} sub="limite do nível" />
        <Stat label="Alcance" value={["Doméstico", "Continente", "Mundo"][reach]} />
      </div>
      <input className="input" placeholder="Buscar por cidade, nome, país ou IATA" value={q} onChange={(ev) => setQ(ev.target.value)} aria-label="Buscar aeroportos" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          size="sm"
          value={scope}
          onChange={setScope}
          options={[
            { value: "mine", label: "Minhas estações" },
            { value: "reach", label: "Disponíveis" },
            { value: "all", label: "Todos" },
          ]}
        />
        <select className="input !w-auto !py-1 text-xs" value={cont} onChange={(ev) => setCont(ev.target.value as Continent | "all")} aria-label="Continente">
          <option value="all">Todos os continentes</option>
          {(Object.keys(CONTINENT_LABEL) as Continent[])
            .filter((c) => c !== "AN")
            .map((c) => (
              <option key={c} value={c}>
                {CONTINENT_LABEL[c]}
              </option>
            ))}
        </select>
      </div>
      <p className="text-xs text-ink-400">
        {list.length.toLocaleString("pt-BR")} aeroportos · dados: OurAirports (coordenadas e códigos) e Wikipédia (passageiros por ano).
      </p>
      <div className="card divide-y divide-white/5">
        {list.slice(0, limit).map((a) => {
          const st = s.stations[a.iata];
          const ok = inReach(a.country, a.continent);
          const sel = ui.sel?.type === "airport" && ui.sel.id === a.iata;
          return (
            <button
              key={a.iata}
              onClick={() => {
                ui.select({ type: "airport", id: a.iata });
                ui.focus(a.lon, a.lat);
              }}
              className={cx("flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm hover:bg-white/5", sel && "bg-cyan-400/10")}
            >
              <span className="text-base">{flag(a.country)}</span>
              <span className="w-10 font-mono text-xs font-semibold text-cyan-300">{a.iata}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate">{a.city}</span>
                <span className="block truncate text-[11px] text-ink-400">{a.name}</span>
              </span>
              {st ? st.hub ? <Tag tone="cyan"><Star size={10} /> hub</Tag> : <Tag tone="good">estação</Tag> : !ok ? <Tag tone="warn">bloqueado</Tag> : null}
              <span className="hidden w-16 text-right text-xs text-ink-400 sm:block">{a.iata !== s.id.base ? km(dist(a.iata, s.id.base)) : "base"}</span>
              <span className="chip w-8 justify-center">{SIZE_SHORT[a.size]}</span>
              <span className={cx("w-16 text-right text-xs", a.paxEstimated ? "text-amber-300/80" : "text-ink-300")}>
                {a.paxEstimated ? "≈" : ""}
                {compact(a.pax)}
              </span>
            </button>
          );
        })}
      </div>
      {list.length > limit && (
        <button className="btn-ghost w-full" onClick={() => setLimit((l) => l + 120)}>
          Mostrar mais ({list.length - limit})
        </button>
      )}
    </div>
  );
}
