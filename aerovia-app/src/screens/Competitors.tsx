import { Crown, Eye, EyeOff } from "lucide-react";
import { AIRPORT_BY_IATA } from "../data/airports";
import { marketKey } from "../engine/ai";
import { useGame } from "../hooks/game";
import { useUi } from "../hooks/ui";
import { compact, money, num, pct } from "../ui/format";
import { flag } from "../ui/helpers";
import { Section, cx } from "../ui/kit";
import { Logo } from "../ui/Brand";

export function Competitors() {
  const { e, s } = useGame();
  const ui = useUi();
  const ranking = e.ranking();
  const mine = new Map(s.routes.map((r) => [marketKey(r.a, r.b), r]));
  const contested = s.competitors.flatMap((c) => c.routes.filter((r) => mine.has(marketKey(r.a, r.b))).map((r) => ({ c, r, my: mine.get(marketKey(r.a, r.b))! })));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-ink-300">Companhias fictícias controladas pelo computador. Elas abrem e fecham rotas, disputam passageiros e reagem quando você entra nos mercados delas.</p>
        <button className="btn-ghost shrink-0 !px-2.5 text-xs" onClick={() => e.setSettings({ showCompetitors: !s.settings.showCompetitors })}>
          {s.settings.showCompetitors ? <EyeOff size={14} /> : <Eye size={14} />} {s.settings.showCompetitors ? "Ocultar no mapa" : "Mostrar no mapa"}
        </button>
      </div>
      <Section title="Ranking mundial (valor da empresa)">
        <div className="card divide-y divide-white/5">
          {ranking.map((r, i) => {
            const comp = s.competitors.find((c) => c.id === r.id);
            return (
              <button
                key={r.id}
                onClick={() => (r.player ? ui.go("overview") : ui.select({ type: "competitor", id: r.id }))}
                className={cx("grid w-full grid-cols-[28px_1fr_auto] items-center gap-2.5 px-3 py-2 text-left text-sm hover:bg-white/5 sm:grid-cols-[28px_1fr_90px_90px_110px]", r.player && "bg-cyan-400/10")}
              >
                <span className={cx("num text-center text-base font-semibold", i === 0 ? "text-amber-300" : "text-ink-400")}>{i === 0 ? <Crown size={16} className="mx-auto" /> : i + 1}</span>
                <span className="flex min-w-0 items-center gap-2">
                  {r.player ? <Logo logo={s.id.logo} c1={s.id.color1} c2={s.id.color2} size={22} /> : <span className="h-3 w-3 shrink-0 rounded" style={{ background: r.color }} />}
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">
                      {r.name} {r.player && <span className="text-xs font-normal text-cyan-300">(você)</span>}
                    </span>
                    <span className="block truncate text-[11px] text-ink-400">{comp ? `${flag(comp.country)} hub ${comp.hub} · ${AIRPORT_BY_IATA[comp.hub]?.city}` : `${flag(s.id.country)} base ${s.id.base}`}</span>
                  </span>
                </span>
                <span className="hidden text-right text-xs text-ink-300 sm:block">{r.fleet} aviões</span>
                <span className="hidden text-right text-xs text-ink-300 sm:block">{r.routes} rota{r.routes === 1 ? "" : "s"}</span>
                <span className="num text-right font-semibold">{money(r.value)}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-[11px] text-ink-500">Frota das concorrentes = aviões necessários para as frequências que elas operam.</p>
      </Section>

      <Section title={`Disputa nas suas rotas (${contested.length})`}>
        {contested.length === 0 && <p className="text-sm text-ink-400">Nenhuma concorrente voa nas suas rotas agora. Aproveite: sem concorrência, você pode cobrar mais.</p>}
        <div className="space-y-1.5">
          {contested.map(({ c, r, my }) => (
            <button key={c.id + r.a + r.b} onClick={() => ui.select({ type: "comproute", id: c.id, a: r.a, b: r.b })} className="card card-hover flex w-full items-center gap-3 px-3 py-2 text-left text-sm">
              <span className="h-3 w-3 rounded" style={{ background: c.color }} />
              <span className="min-w-0 flex-1">
                <span className="font-mono text-cyan-300">
                  {r.a} ⇄ {r.b}
                </span>{" "}
                · {c.name}
                <span className="block text-[11px] text-ink-400">
                  Ela: {num(r.freq, 1)}×/dia, tarifa {pct(r.fareMult)} · Você: {num(my.freq, 1)}×/dia, tarifa {pct(my.fareMult)}
                </span>
              </span>
            </button>
          ))}
        </div>
      </Section>

      <Section title="Concorrentes">
        <div className="grid gap-2 sm:grid-cols-2">
          {s.competitors.map((c) => (
            <button key={c.id} onClick={() => ui.select({ type: "competitor", id: c.id })} className="card card-hover px-3 py-2.5 text-left">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded" style={{ background: c.color }} />
                <span className="font-semibold">{c.name}</span>
                <span className="ml-auto text-xs text-ink-400">{c.code}</span>
              </div>
              <div className="mt-1 text-xs text-ink-400">
                {flag(c.country)} hub {c.hub} · {c.routes.length} rotas · {compact(c.lastMonthPax)} pax/mês · reputação {num(c.reputation)}
              </div>
            </button>
          ))}
        </div>
      </Section>
    </div>
  );
}
