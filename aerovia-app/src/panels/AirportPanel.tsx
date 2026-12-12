import { Building2, ExternalLink, PlaneLanding, PlaneTakeoff, Star, Store } from "lucide-react";
import { useMemo, useState } from "react";
import { AIRCRAFT, AIRCRAFT_BY_ID } from "../data/aircraft";
import { AIRPORTS, AIRPORT_BY_IATA, CONTINENT_LABEL, SIZE_LABEL, SIZE_SHORT, countryName, wikiUrl } from "../data/airports";
import { MIN_PER_DAY, blockMinutes, dist, hubCost, marketDemand, stationDailyCost, stationOpenCost, turnMinutes } from "../engine/economy";
import { useGame } from "../hooks/game";
import { useUi } from "../hooks/ui";
import { compact, km, money, num } from "../ui/format";
import { failMsg, flag } from "../ui/helpers";
import { Confirm, KV, PanelHeader, Section, Tag, cx } from "../ui/kit";

export function AirportPanel({ iata, onClose }: { iata: string; onClose: () => void }) {
  const { e, s } = useGame();
  const ui = useUi();
  const ap = AIRPORT_BY_IATA[iata];
  const st = s.stations[iata];
  const [confirm, setConfirm] = useState<null | "station" | "hub" | "close">(null);
  const reach = e.reach();
  const home = AIRPORT_BY_IATA[s.id.base];
  const inReach = reach >= 2 || (reach === 1 ? ap.continent === home.continent : ap.country === s.id.country);

  // modelo de referência: o avião que o jogador mais usa; se não houver, o ATR 72-600
  const refModel = useMemo(() => {
    const count = new Map<string, number>();
    for (const a of s.fleet) count.set(a.model, (count.get(a.model) ?? 0) + 1);
    const best = [...count.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    return AIRCRAFT_BY_ID[best ?? "atr72-600"];
  }, [s.fleet.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // potencial de lucro: melhores rotas a partir/para este aeroporto (1 avião do modelo de referência)
  const potential = useMemo(() => {
    const cands = new Set<string>([...Object.keys(s.stations), ...[...AIRPORTS].sort((a, b) => b.pax - a.pax).slice(0, 220).map((a) => a.iata)]);
    cands.delete(iata);
    const out: { to: string; km: number; demand: number; profit: number; freq: number; model: string }[] = [];
    for (const to of cands) {
      if (!e.checkRoute(iata, to).ok) continue;
      // escolhe o modelo: o de referência, ou o maior liberado que alcance
      let m = refModel;
      if (!e.checkModel(m.id, iata, to).ok) {
        const alt = AIRCRAFT.filter((x) => x.game.level <= s.level && e.checkModel(x.id, iata, to).ok).sort((a, b) => b.game.seats - a.game.seats)[0];
        if (!alt) continue;
        m = alt;
      }
      const d = dist(iata, to);
      const cap = MIN_PER_DAY / (2 * (blockMinutes(d, m) + turnMinutes(m, s.upgrades)));
      let best: { f: number; p: number } | null = null;
      for (const f of [Math.max(0.5, Math.floor(cap * 2) / 2), Math.max(0.5, Math.round(cap)), 1, 0.5]) {
        if (f > Math.max(0.5, cap)) continue;
        const p = e.project(iata, to, m.id, 1, f, 1).dailyProfit;
        if (!best || p > best.p) best = { f, p };
      }
      if (best) out.push({ to, km: d, demand: marketDemand(ap, AIRPORT_BY_IATA[to], d), profit: best.p, freq: best.f, model: m.name });
    }
    return out.sort((a, b) => b.profit - a.profit).slice(0, 8);
  }, [iata, refModel, s.level, s.routes.length, Object.keys(s.stations).length]); // eslint-disable-line react-hooks/exhaustive-deps

  const myRoutes = s.routes.filter((r) => r.a === iata || r.b === iata);
  const rivals = s.competitors.flatMap((c) => c.routes.filter((r) => r.a === iata || r.b === iata).map((r) => ({ c, r })));
  const rivalHubs = s.competitors.filter((c) => c.hub === iata);
  const stations = Object.keys(s.stations).filter((x) => x !== iata);
  const toStations = stations.map((x) => ({ x, km: dist(iata, x) })).sort((a, b) => a.km - b.km).slice(0, 6);
  const openCost = stationOpenCost(ap, s.id.country);
  const hc = hubCost(ap);
  const hubs = Object.values(s.stations).filter((x) => x.hub).length;
  const wiki = wikiUrl(ap);

  const act = (fn: () => { ok: boolean; error?: string }, ok: string) => {
    const r = fn();
    if (!r.ok) ui.toast("Não foi possível", failMsg(r), "err");
    else ui.toast(ok, undefined, "ok");
  };

  return (
    <div className="flex h-full flex-col">
      <PanelHeader
        kicker={
          <span className="inline-flex items-center gap-1.5">
            <Building2 size={12} /> Aeroporto
          </span>
        }
        title={
          <>
            {flag(ap.country)} {ap.city} <span className="font-mono text-cyan-300">{ap.iata}</span>
          </>
        }
        sub={ap.name}
        onClose={onClose}
      />
      <div className="scroll-y flex-1 px-4 py-4">
        <div className="mb-4 flex flex-wrap gap-1.5">
          {st ? st.hub ? <Tag tone="cyan"><Star size={11} /> Seu hub</Tag> : <Tag tone="good">Sua estação</Tag> : inReach ? <Tag>Disponível</Tag> : <Tag tone="warn">Bloqueado no seu nível</Tag>}
          <Tag>Porte {SIZE_SHORT[ap.size]} · {SIZE_LABEL[ap.size]}</Tag>
          {iata === s.id.base && <Tag tone="violet">Base principal</Tag>}
          {rivalHubs.map((c) => (
            <Tag key={c.id} tone="bad">Hub da {c.name}</Tag>
          ))}
        </div>

        <div className="card mb-4 px-3.5 py-1">
          <KV k="Código IATA / ICAO" v={<span className="font-mono">{ap.iata} / {ap.icao}</span>} />
          <KV k="Cidade" v={ap.city} />
          <KV k="País" v={`${flag(ap.country)} ${countryName(ap.country)}`} hint={CONTINENT_LABEL[ap.continent]} />
          <KV
            k="Passageiros por ano"
            v={ap.paxEstimated ? <span className="text-amber-300">≈ {compact(ap.pax)} (estimativa)</span> : `${num(ap.pax)}${ap.paxYear ? ` (${ap.paxYear})` : ""}`}
            hint={ap.paxEstimated ? "número não encontrado na Wikipédia; o jogo usa uma estimativa" : "fonte: infobox do artigo na Wikipédia"}
          />
          <KV k="Coordenadas" v={`${ap.lat.toFixed(3)}°, ${ap.lon.toFixed(3)}°`} hint="OurAirports" />
          {iata !== s.id.base && <KV k={`Distância até ${s.id.base}`} v={km(dist(iata, s.id.base))} hint={`demanda estimada: ${num(marketDemand(ap, home, dist(iata, s.id.base)))} pax/dia por sentido`} />}
          {wiki && (
            <KV
              k="Mais informações"
              v={
                <a className="inline-flex items-center gap-1 text-cyan-300 hover:underline" href={wiki} target="_blank" rel="noreferrer">
                  Wikipédia <ExternalLink size={11} />
                </a>
              }
            />
          )}
        </div>

        <div className="mb-5 grid grid-cols-2 gap-2">
          <button className="btn-primary" onClick={() => ui.openPlanner({ from: st ? iata : s.id.base, to: st ? undefined : iata })} disabled={!inReach && !st}>
            <PlaneTakeoff size={15} /> {st ? "Rota daqui" : "Voar para cá"}
          </button>
          {!st ? (
            <button className="btn-ghost" onClick={() => setConfirm("station")} disabled={!inReach}>
              <Store size={15} /> Abrir estação
            </button>
          ) : !st.hub ? (
            <button className="btn-ghost" onClick={() => setConfirm("hub")} disabled={ap.size < 2}>
              <Star size={15} /> Construir hub
            </button>
          ) : (
            <button className="btn-ghost" onClick={() => ui.go("routes")}>
              <PlaneLanding size={15} /> Minhas rotas
            </button>
          )}
        </div>
        {st && !st.hub && ap.size < 2 && <p className="-mt-3 mb-4 text-xs text-ink-400">Hubs exigem aeroporto de porte médio ou maior.</p>}
        {st && (
          <p className="-mt-3 mb-4 text-xs text-ink-400">
            Aluguel da estação: {money(stationDailyCost(ap, st.hub, s.upgrades))}/dia.{" "}
            {iata !== s.id.base && !myRoutes.length && (
              <button className="text-red-300 hover:underline" onClick={() => setConfirm("close")}>
                Fechar estação
              </button>
            )}
          </p>
        )}

        <Section title="Potencial de lucro">
          <p className="mb-2 text-xs text-ink-400">Estimativa com 1 avião ({refModel.name} ou o maior liberado que alcance), tarifa padrão e a melhor frequência.</p>
          {potential.length === 0 && <p className="text-sm text-ink-400">Nenhuma rota disponível a partir daqui no seu nível.</p>}
          <div className="space-y-1">
            {potential.map((p) => {
              const b = AIRPORT_BY_IATA[p.to];
              return (
                <button key={p.to} onClick={() => ui.openPlanner({ from: iata, to: p.to })} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-white/5">
                  <span>{flag(b.country)}</span>
                  <span className="w-9 font-mono text-xs font-semibold text-cyan-300">{b.iata}</span>
                  <span className="min-w-0 flex-1 truncate">
                    {b.city}
                    <span className="block truncate text-[11px] text-ink-400">
                      {km(p.km)} · {num(p.demand)} pax/dia · {p.model} {num(p.freq, 1)}×/dia
                    </span>
                  </span>
                  <span className={cx("num font-semibold", p.profit >= 0 ? "text-good" : "text-bad")}>{money(p.profit, { sign: true })}/dia</span>
                </button>
              );
            })}
          </div>
        </Section>

        {toStations.length > 0 && (
          <Section title="Distância até suas estações">
            <div className="grid grid-cols-2 gap-1.5 text-sm">
              {toStations.map((x) => (
                <div key={x.x} className="card flex justify-between px-2.5 py-1.5">
                  <span className="font-mono text-cyan-300">{x.x}</span>
                  <span className="text-ink-200">{km(x.km)}</span>
                </div>
              ))}
            </div>
          </Section>
        )}

        <Section title={`Suas rotas aqui (${myRoutes.length})`}>
          {myRoutes.length === 0 && <p className="text-sm text-ink-400">Você ainda não voa para cá.</p>}
          {myRoutes.map((r) => (
            <button key={r.id} onClick={() => ui.select({ type: "route", id: r.id })} className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-sm hover:bg-white/5">
              <span>
                {r.a} ⇄ {r.b}
              </span>
              <span className="text-ink-400">{num(r.freq, 1)}×/dia</span>
            </button>
          ))}
        </Section>

        <Section title={`Concorrentes aqui (${rivals.length} rotas)`}>
          {rivals.length === 0 && <p className="text-sm text-ink-400">Nenhuma companhia rival opera neste aeroporto.</p>}
          {rivals.slice(0, 12).map(({ c, r }) => (
            <button key={c.id + r.a + r.b} onClick={() => ui.select({ type: "comproute", id: c.id, a: r.a, b: r.b })} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-white/5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
              <span className="flex-1 truncate">
                {c.name} · {r.a} ⇄ {r.b}
              </span>
              <span className="text-xs text-ink-400">{num(r.freq, 1)}×/dia</span>
            </button>
          ))}
          {rivals.length > 12 && <p className="px-2 text-xs text-ink-500">e mais {rivals.length - 12} rotas.</p>}
        </Section>
      </div>
      {confirm === "station" && (
        <Confirm title="Abrir estação" confirmLabel={`Abrir por ${money(openCost)}`} onClose={() => setConfirm(null)} onConfirm={() => act(() => e.openStation(iata), `Estação aberta em ${ap.city}`)}>
          Uma estação permite operar voos em {ap.city}. Custa {money(openCost)} uma vez{ap.country !== s.id.country ? " (exterior: +50%)" : ""} e {money(stationDailyCost(ap, false, s.upgrades))} por dia. Ao criar uma rota, a estação é aberta automaticamente.
        </Confirm>
      )}
      {confirm === "hub" && (
        <Confirm title="Construir hub" confirmLabel={`Construir por ${money(hc)}`} onClose={() => setConfirm(null)} onConfirm={() => act(() => e.makeHub(iata), `Hub inaugurado em ${ap.city}`)}>
          Um hub cria conexões: todas as rotas que passam por {ap.city} ganham demanda extra (+12% e mais 1% por rota no hub, até +37%). Seu nível permite {e.hubLimit()} hub(s); você tem {hubs}.
        </Confirm>
      )}
      {confirm === "close" && (
        <Confirm title="Fechar estação" tone="danger" confirmLabel="Fechar estação" onClose={() => setConfirm(null)} onConfirm={() => act(() => e.closeStation(iata), "Estação fechada")}>
          O investimento de abertura não é devolvido.
        </Confirm>
      )}
    </div>
  );
}
