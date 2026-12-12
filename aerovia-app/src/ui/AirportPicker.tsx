import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { AIRPORTS, SIZE_SHORT, countryName, type Airport } from "../data/airports";
import { compact } from "./format";
import { flag } from "./helpers";
import { cx } from "./kit";

const norm = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const INDEX = AIRPORTS.map((a) => ({ a, text: norm(`${a.iata} ${a.icao} ${a.city} ${a.name} ${countryName(a.country)}`) }));

/** Busca de aeroportos por IATA, cidade, nome ou país. */
export function AirportPicker({
  onPick,
  placeholder = "Buscar cidade, aeroporto, país ou código IATA",
  filter,
  autoFocus,
  limit = 8,
}: {
  onPick: (a: Airport) => void;
  placeholder?: string;
  filter?: (a: Airport) => boolean;
  autoFocus?: boolean;
  limit?: number;
}) {
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const t = norm(q.trim());
    if (!t) return [];
    const exact = INDEX.filter((x) => x.a.iata.toLowerCase() === t).map((x) => x.a);
    const rest = INDEX.filter((x) => x.text.includes(t) && x.a.iata.toLowerCase() !== t)
      .map((x) => x.a)
      .sort((a, b) => b.pax - a.pax);
    return [...exact, ...rest].filter((a) => !filter || filter(a)).slice(0, limit);
  }, [q, filter, limit]);
  return (
    <div className="relative">
      <div className="relative">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
        <input className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} autoFocus={autoFocus} aria-label="Buscar aeroporto" />
      </div>
      {results.length > 0 && (
        <ul className="mt-1.5 overflow-hidden rounded-lg border border-line bg-night-850">
          {results.map((a) => (
            <li key={a.iata}>
              <button
                className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm hover:bg-white/5"
                onClick={() => {
                  onPick(a);
                  setQ("");
                }}
              >
                <span className="text-base leading-none">{flag(a.country)}</span>
                <span className="w-10 font-mono text-xs font-semibold text-cyan-300">{a.iata}</span>
                <span className="min-w-0 flex-1 truncate">
                  {a.city} <span className="text-ink-400">· {a.name}</span>
                </span>
                <span className={cx("chip", a.size >= 3 && "text-cyan-300")}>{SIZE_SHORT[a.size]}</span>
                <span className="hidden w-16 text-right text-xs text-ink-400 sm:block">{compact(a.pax)} pax</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {q.trim() && results.length === 0 && <p className="mt-2 text-xs text-ink-400">Nenhum aeroporto encontrado.</p>}
    </div>
  );
}
