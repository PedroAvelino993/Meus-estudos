import { Check, Lock } from "lucide-react";
import { useState } from "react";
import { AIRCRAFT_BY_ID } from "../data/aircraft";
import { CONTINENT_LABEL, countryName, type Continent } from "../data/airports";
import { LEVELS } from "../data/progression";
import { ACHIEVEMENTS, GOALS } from "../engine/goals";
import { useGame } from "../hooks/game";
import { clock, compact, km, money, num, pct, plural, shortDate } from "../ui/format";
import { flag } from "../ui/helpers";
import { iconFor } from "../ui/icons";
import { Section, Segmented, Stat, cx } from "../ui/kit";

export function Stats() {
  const { s } = useGame();
  const [tab, setTab] = useState<"geral" | "metas" | "voos">("geral");
  const st = s.stats;
  return (
    <div className="space-y-4">
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: "geral", label: "Geral" },
          { value: "metas", label: "Metas e conquistas" },
          { value: "voos", label: "Histórico de voos" },
        ]}
      />
      {tab === "geral" && (
        <>
          <div className="grid grid-cols-2 gap-2.5 cq:grid-cols-3">
            <Stat label="Passageiros" value={compact(st.pax)} />
            <Stat label="Voos" value={num(st.flights)} sub={`${num(st.fullFlights)} lotados`} />
            <Stat label="Km voados" value={compact(st.km)} sub={`${num(st.km / 40075, 1)} voltas na Terra`} />
            <Stat label="Aeroportos atendidos" value={st.airportsServed.length} />
            <Stat label="Países" value={st.countriesServed.length} />
            <Stat label="Continentes" value={st.continentsServed.length} />
            <Stat label="Receita total" value={money(st.revenue)} />
            <Stat label="Melhor dia" value={money(st.bestDayProfit, { sign: true })} tone="good" />
            <Stat label="Maior frota" value={st.peakFleet} sub={`${plural(st.modelsOwned.length, "modelo já operado", "modelos já operados")}`} />
          </div>
          <Section title="Países atendidos">
            <div className="flex flex-wrap gap-1.5">
              {st.countriesServed.length === 0 && <p className="text-sm text-ink-400">Nenhum ainda.</p>}
              {st.countriesServed.map((c) => (
                <span key={c} className="chip">
                  {flag(c)} {countryName(c)}
                </span>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {st.continentsServed.map((c) => (
                <span key={c} className="chip !text-cyan-200">
                  {CONTINENT_LABEL[c as Continent]}
                </span>
              ))}
            </div>
          </Section>
          <Section title="Modelos operados">
            <div className="flex flex-wrap gap-1.5">
              {st.modelsOwned.map((m) => (
                <span key={m} className="chip">
                  {AIRCRAFT_BY_ID[m]?.name}
                </span>
              ))}
            </div>
          </Section>
          <Section title="Árvore de progressão">
            <div className="space-y-1.5">
              {LEVELS.map((l) => {
                const done = s.level >= l.level;
                return (
                  <div key={l.level} className={cx("card flex items-start gap-3 px-3 py-2", s.level === l.level && "!border-cyan-400/60")}>
                    <span className={cx("num flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold", done ? "bg-cyan-400 text-night-950" : "bg-white/10 text-ink-400")}>{l.level}</span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold">
                        {l.title} <span className="text-xs font-normal text-ink-400">· {compact(l.xp)} XP</span>
                      </div>
                      <div className="text-xs text-ink-400">{l.unlocks.join(" · ")}</div>
                    </div>
                    {done ? <Check size={15} className="text-good" /> : <Lock size={14} className="text-ink-500" />}
                  </div>
                );
              })}
            </div>
          </Section>
        </>
      )}
      {tab === "metas" && (
        <>
          <Section title={`Metas de expansão (${s.goal}/${GOALS.length})`}>
            <div className="space-y-1">
              {GOALS.map((g, i) => (
                <div key={g.id} className={cx("flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm", i === s.goal && "bg-emerald-400/10")}>
                  {i < s.goal ? <Check size={15} className="text-good" /> : i === s.goal ? <span className="h-2 w-2 rounded-full bg-emerald-300" /> : <Lock size={13} className="text-ink-500" />}
                  <span className={cx("flex-1", i > s.goal && "text-ink-500")}>{g.title}</span>
                  <span className="text-xs text-ink-400">{money(g.reward)}</span>
                </div>
              ))}
            </div>
          </Section>
          <Section title={`Conquistas (${Object.keys(s.achievements).length}/${ACHIEVEMENTS.length})`}>
            <div className="grid grid-cols-2 gap-2 cq:grid-cols-3">
              {ACHIEVEMENTS.map((a) => {
                const got = s.achievements[a.id];
                const Icon = iconFor(a.icon);
                return (
                  <div key={a.id} className={cx("card px-3 py-2.5", !got && "opacity-50")}>
                    <Icon size={18} className={got ? "text-amber-300" : "text-ink-500"} />
                    <div className="mt-1 text-sm font-semibold">{a.title}</div>
                    <div className="text-[11px] text-ink-400">{a.desc}</div>
                    {got !== undefined && <div className="mt-1 text-[10.5px] text-amber-300/80">{shortDate(got)}</div>}
                  </div>
                );
              })}
            </div>
          </Section>
        </>
      )}
      {tab === "voos" && (
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[560px] text-left text-xs">
            <thead className="bg-night-850 text-ink-400">
              <tr>
                <th className="px-3 py-2">Voo</th>
                <th className="px-3 py-2">Avião</th>
                <th className="px-3 py-2">Trecho</th>
                <th className="px-3 py-2">Partida</th>
                <th className="px-3 py-2 text-right">Passageiros</th>
                <th className="px-3 py-2 text-right">Resultado</th>
              </tr>
            </thead>
            <tbody>
              {[...s.log]
                .reverse()
                .slice(0, 150)
                .map((f, i) => (
                  <tr key={i} className="border-t border-white/5">
                    <td className="px-3 py-1.5 font-mono text-cyan-300">{f.no}</td>
                    <td className="px-3 py-1.5">
                      {f.reg} <span className="text-ink-500">{AIRCRAFT_BY_ID[f.model]?.name}</span>
                    </td>
                    <td className="px-3 py-1.5">
                      {f.from} → {f.to}
                    </td>
                    <td className="px-3 py-1.5 text-ink-300">
                      {shortDate(f.dep)} {clock(f.dep)}
                    </td>
                    <td className="px-3 py-1.5 text-right">{f.ferry ? "posicionamento" : `${f.pax}/${f.seats} (${pct(f.pax / f.seats)})`}</td>
                    <td className={cx("px-3 py-1.5 text-right font-semibold", f.revenue - f.cost >= 0 ? "text-good" : "text-bad")}>{money(f.revenue - f.cost, { sign: true })}</td>
                  </tr>
                ))}
            </tbody>
          </table>
          {s.log.length === 0 && <p className="px-3 py-4 text-sm text-ink-400">Nenhum voo concluído ainda.</p>}
        </div>
      )}
      <p className="text-[11px] text-ink-500">Distância total: {km(st.km)}.</p>
    </div>
  );
}
