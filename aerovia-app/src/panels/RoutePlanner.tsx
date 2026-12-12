import { AlertTriangle, ArrowRight, Check, MapPin, Plane, PlaneTakeoff, Search, ShoppingCart, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AIRCRAFT_BY_ID } from "../data/aircraft";
import { AIRPORTS, AIRPORT_BY_IATA, SIZE_LABEL, countryName } from "../data/airports";
import { MIN_PER_DAY, TIER_LABEL, blockMinutes, dist, turnMinutes } from "../engine/economy";
import type { GameEngine } from "../engine/engine";
import { useGame } from "../hooks/game";
import { useUi } from "../hooks/ui";
import { AirportPicker } from "../ui/AirportPicker";
import { compact, duration, km, money, num, pct } from "../ui/format";
import { failMsg, flag } from "../ui/helpers";
import { Bar, KV, Segmented, Tag, cx } from "../ui/kit";

/** Capacidade (idas e voltas por dia) de um conjunto de aviões numa distância. */
function capacity(e: GameEngine, ids: string[], km: number): number {
  return ids.reduce((sum, id) => {
    const ac = e.s.fleet.find((a) => a.id === id);
    if (!ac) return sum;
    const m = AIRCRAFT_BY_ID[ac.model];
    return sum + MIN_PER_DAY / (2 * (blockMinutes(km, m) + turnMinutes(m, e.s.upgrades)));
  }, 0);
}

function freqCandidates(cap: number): number[] {
  const c = Math.max(0.5, Math.floor(cap * 2) / 2);
  const set = new Set<number>([c, Math.round(c * 0.75 * 2) / 2, Math.round(c * 0.5 * 2) / 2, Math.round(c * 0.25 * 2) / 2, 1, 0.5]);
  return [...set].filter((f) => f >= 0.5 && f <= c);
}

export function RoutePlanner() {
  const { e, s } = useGame();
  const ui = useUi();
  const init = ui.planner ?? {};
  const free = s.fleet.filter((a) => !a.routeId);
  const initAc = init.aircraftId ? s.fleet.find((a) => a.id === init.aircraftId) : free[0];
  const [from, setFrom] = useState<string>(init.from ?? (initAc && s.stations[initAc.location] ? initAc.location : s.id.base));
  const [to, setTo] = useState<string | null>(init.to ?? null);
  const [acIds, setAcIds] = useState<string[]>(initAc ? [initAc.id] : []);
  const [freq, setFreq] = useState(1);
  const [fare, setFare] = useState(1);
  const [tab, setTab] = useState<"sug" | "busca">("sug");
  const [pickFrom, setPickFrom] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // clicar num aeroporto do mapa escolhe o destino
  useEffect(() => {
    ui.registerPick((iata) => {
      if (iata !== from) {
        setTo(iata);
        setErr(null);
      }
    });
    return () => ui.registerPick(null);
  }, [from]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    ui.setPreview(to ? { a: from, b: to } : null);
  }, [from, to]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => ui.setPreview(null), []); // eslint-disable-line react-hooks/exhaustive-deps

  const acs = acIds.map((id) => s.fleet.find((a) => a.id === id)).filter(Boolean) as typeof s.fleet;
  const mainModel = acs.length ? acs.reduce((best, a) => (AIRCRAFT_BY_ID[a.model].game.seats > AIRCRAFT_BY_ID[best.model].game.seats ? a : best)).model : null;
  const acKey = acIds.join(",");

  // sugestões: melhores destinos para os aviões escolhidos a partir da origem
  const suggestions = useMemo(() => {
    if (!mainModel) return [];
    const out: { iata: string; km: number; profitDay: number; freq: number; lf: number; demand: number; tier: string }[] = [];
    for (const ap of AIRPORTS) {
      if (ap.iata === from) continue;
      if (!e.checkRoute(from, ap.iata).ok) continue;
      if (acs.some((a) => !e.checkModel(a.model, from, ap.iata).ok)) continue;
      const d = dist(from, ap.iata);
      const cap = capacity(e, acIds, d);
      let best: { f: number; p: ReturnType<GameEngine["project"]> } | null = null;
      for (const f of freqCandidates(cap)) {
        const p = e.project(from, ap.iata, mainModel, acs.length, f, 1);
        if (!best || p.dailyProfit > best.p.dailyProfit) best = { f, p };
      }
      if (best) out.push({ iata: ap.iata, km: d, profitDay: best.p.dailyProfit, freq: best.f, lf: best.p.est.loadFactor, demand: best.p.est.market, tier: TIER_LABEL[best.p.tier] });
    }
    return out.sort((a, b) => b.profitDay - a.profitDay).slice(0, 40);
  }, [from, acKey, mainModel, s.level, s.routes.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const chooseDest = (iata: string) => {
    setTo(iata);
    setErr(null);
    const sug = suggestions.find((x) => x.iata === iata);
    if (sug) setFreq(sug.freq);
    else if (mainModel) setFreq(Math.max(0.5, Math.min(4, Math.floor(capacity(e, acIds, dist(from, iata)) * 2) / 2)));
  };

  const d = to ? dist(from, to) : 0;
  const cap = to ? capacity(e, acIds, d) : 0;
  const maxF = Math.max(0.5, Math.floor(cap * 2) / 2);
  const proj = to && mainModel ? e.project(from, to, mainModel, acs.length, Math.min(freq, Math.max(cap, 0.5)), fare) : null;
  const rc = to ? e.checkRoute(from, to) : { ok: false, reasons: [] };
  const modelReasons = to ? acs.flatMap((a) => e.checkModel(a.model, from, to).reasons.map((r) => `${a.reg}: ${r}`)) : [];
  const stations = to ? e.stationsNeeded(from, to) : [];
  const stationCost = stations.reduce((a, x) => a + x.cost, 0);
  const reasons = [...rc.reasons, ...modelReasons];
  if (to && !acs.length) reasons.push("Escolha pelo menos uma aeronave.");
  if (to && stationCost > s.cash) reasons.push(`Caixa insuficiente para abrir as estações (${money(stationCost)}).`);
  const A = AIRPORT_BY_IATA[from];
  const B = to ? AIRPORT_BY_IATA[to] : null;

  const create = () => {
    if (!to) return;
    const res = e.createRoute(from, to, acIds, Math.min(freq, maxF), fare);
    if (!res.ok) {
      setErr(failMsg(res));
      return;
    }
    const mobile = ui.compact;
    ui.closePlanner();
    ui.go("map");
    if (!mobile) ui.select({ type: "route", id: res.id! });
    const mid = { lon: (A.lon + B!.lon) / 2, lat: (A.lat + B!.lat) / 2 };
    const span = Math.min(140, Math.max(22, Math.abs(A.lon - B!.lon) * 2.4, Math.abs(A.lat - B!.lat) * 2.6));
    // espera o painel fechar para centralizar na área livre do mapa
    if (Math.abs(A.lon - B!.lon) < 180) window.setTimeout(() => ui.focus(mid.lon, mid.lat, span), 80);
  };

  const toggleAc = (id: string) => setAcIds((x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id]));

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 [@media(max-height:499px)]:py-1">
        <div>
          <div className="label text-cyan-300 [@media(max-height:499px)]:hidden">Planejador de rotas</div>
          <h2 className="font-display text-xl font-semibold [@media(max-height:499px)]:text-lg">Nova rota</h2>
        </div>
        <button className="rounded-lg p-2 text-ink-300 hover:bg-white/10 hover:text-white" onClick={ui.closePlanner} aria-label="Fechar planejador">
          <X size={18} />
        </button>
      </header>
      <div className="scroll-y flex-1 space-y-5 px-4 py-4">
        {/* 1. Aeronaves */}
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="label">1 · Aeronaves da rota</h3>
            <button className="text-xs font-semibold text-cyan-300 hover:underline" onClick={() => ui.go("shop")}>
              <ShoppingCart size={12} className="mr-1 inline" />
              Comprar mais
            </button>
          </div>
          <div className="space-y-1.5">
            {s.fleet.map((ac) => {
              const m = AIRCRAFT_BY_ID[ac.model];
              const on = acIds.includes(ac.id);
              const route = ac.routeId ? e.routeById(ac.routeId) : null;
              const bad = to ? e.checkModel(ac.model, from, to) : { ok: true, reasons: [] };
              return (
                <button
                  key={ac.id}
                  onClick={() => toggleAc(ac.id)}
                  className={cx("flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm transition", on ? "border-cyan-400/60 bg-cyan-400/10" : "border-line bg-night-850 hover:border-cyan-400/30")}
                >
                  <span className={cx("flex h-5 w-5 shrink-0 items-center justify-center rounded border", on ? "border-cyan-400 bg-cyan-400 text-night-950" : "border-ink-500")}>{on && <Check size={13} strokeWidth={3} />}</span>
                  <span className="min-w-0 flex-1">
                    <span className="font-semibold">{ac.reg}</span> <span className="text-ink-300">· {m.name}</span>
                    <span className="block truncate text-xs text-ink-400">
                      {route ? `Hoje em ${route.a}–${route.b} (será transferido)` : "Livre"} · em {ac.location} · alcance {km(m.game.rangeKm)} · {m.game.seats} assentos
                    </span>
                  </span>
                  {to && !bad.ok && <Tag tone="bad">não alcança</Tag>}
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Origem */}
        <section>
          <h3 className="label mb-2">2 · Origem</h3>
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip !py-1 !text-sm">
              {flag(A.country)} <b className="font-mono text-cyan-300">{A.iata}</b> {A.city}
            </span>
            {Object.keys(s.stations)
              .filter((x) => x !== from)
              .slice(0, 8)
              .map((x) => (
                <button key={x} className="chip hover:border-cyan-400/40" onClick={() => setFrom(x)}>
                  {x}
                </button>
              ))}
            <button className="chip hover:border-cyan-400/40" onClick={() => setPickFrom((v) => !v)}>
              <Search size={11} /> outra
            </button>
          </div>
          {pickFrom && (
            <div className="mt-2">
              <AirportPicker
                autoFocus
                placeholder="Origem: buscar aeroporto"
                onPick={(a) => {
                  setFrom(a.iata);
                  setPickFrom(false);
                  if (a.iata === to) setTo(null);
                }}
              />
            </div>
          )}
        </section>

        {/* 3. Destino */}
        <section>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="label">3 · Destino</h3>
            <Segmented
              size="sm"
              value={tab}
              onChange={setTab}
              options={[
                { value: "sug", label: "Sugestões" },
                { value: "busca", label: "Buscar" },
              ]}
            />
          </div>
          {B ? (
            <div className="card flex items-center gap-3 px-3 py-2.5">
              <MapPin size={18} className="text-amber-300" />
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">
                  {flag(B.country)} {B.city} <span className="font-mono text-cyan-300">{B.iata}</span>
                </div>
                <div className="truncate text-xs text-ink-400">
                  {B.name} · {countryName(B.country)} · {SIZE_LABEL[B.size]} · {compact(B.pax)} pax/ano
                </div>
              </div>
              <button className="btn-ghost !px-2.5 !py-1 text-xs" onClick={() => setTo(null)}>
                Trocar
              </button>
            </div>
          ) : (
            <p className="mb-2 text-xs text-ink-400">Escolha na lista, busque pelo nome ou clique num aeroporto do mapa.</p>
          )}
          {!B && tab === "busca" && <AirportPicker autoFocus onPick={(a) => chooseDest(a.iata)} filter={(a) => a.iata !== from} />}
          {!B && tab === "sug" && (
            <div className="space-y-1">
              {!mainModel && <p className="text-sm text-ink-400">Escolha uma aeronave para ver as sugestões.</p>}
              {mainModel && suggestions.length === 0 && <p className="text-sm text-ink-400">Nenhum destino disponível para esses aviões a partir de {A.iata}. Tente outra origem ou outro avião.</p>}
              {suggestions.map((x) => {
                const ap = AIRPORT_BY_IATA[x.iata];
                return (
                  <button key={x.iata} onClick={() => chooseDest(x.iata)} className="flex w-full items-center gap-2.5 rounded-lg border border-transparent px-2 py-1.5 text-left text-sm hover:border-line hover:bg-white/5">
                    <span className="text-base">{flag(ap.country)}</span>
                    <span className="w-9 font-mono text-xs font-semibold text-cyan-300">{ap.iata}</span>
                    <span className="min-w-0 flex-1 truncate">
                      {ap.city}
                      <span className="block truncate text-[11px] text-ink-400">
                        {km(x.km)} · {x.tier} · ocupação {pct(x.lf)}
                      </span>
                    </span>
                    <span className={cx("num text-right text-sm font-semibold", x.profitDay >= 0 ? "text-good" : "text-bad")}>
                      {money(x.profitDay, { sign: true })}
                      <span className="block text-[10px] font-normal text-ink-400">por dia (est.)</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {B && proj && (
          <>
            {/* 4. Frequência e tarifa */}
            <section className="card space-y-4 px-3.5 py-3.5">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="text-ink-300">Frequência (idas e voltas por dia)</span>
                  <span className="num text-lg font-semibold">{num(Math.min(freq, maxF), 1)}</span>
                </div>
                <input type="range" className="w-full" min={0.5} max={maxF} step={0.5} value={Math.min(freq, maxF)} onChange={(ev) => setFreq(Number(ev.target.value))} aria-label="Frequência" />
                <div className="mt-1 text-[11px] text-ink-400">
                  Capacidade dos aviões escolhidos: {num(cap, 1)} idas e voltas/dia ({acs.length} avião{acs.length > 1 ? "es" : ""}).
                </div>
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="text-ink-300">Tarifa média</span>
                  <span className="num text-lg font-semibold">
                    {money(proj.est.fare)} <span className="text-xs text-ink-400">({fare < 0.95 ? "promocional" : fare > 1.15 ? "premium" : "padrão"} · {pct(fare)})</span>
                  </span>
                </div>
                <input type="range" className="w-full" min={0.6} max={1.8} step={0.05} value={fare} onChange={(ev) => setFare(Number(ev.target.value))} aria-label="Tarifa" />
                <div className="mt-1 flex justify-between text-[10.5px] text-ink-500">
                  <span>mais passageiros</span>
                  <span>mais receita por assento</span>
                </div>
              </div>
            </section>

            {/* 5. Projeção */}
            <section>
              <h3 className="label mb-2">Projeção (estimativa do jogo)</h3>
              <div className="mb-3 grid grid-cols-2 gap-2">
                <div className="card px-3 py-2.5">
                  <div className="label">Lucro por dia</div>
                  <div className={cx("num text-2xl font-semibold", proj.dailyProfit >= 0 ? "text-good" : "text-bad")}>{money(proj.dailyProfit, { sign: true })}</div>
                  <div className="text-[11px] text-ink-400">antes de leasing e custos fixos</div>
                </div>
                <div className="card px-3 py-2.5">
                  <div className="label">Ocupação</div>
                  <div className="num text-2xl font-semibold">{pct(proj.est.loadFactor)}</div>
                  <Bar value={proj.est.loadFactor} tone={proj.est.loadFactor > 0.6 ? "good" : proj.est.loadFactor > 0.4 ? "warn" : "bad"} className="mt-1.5" />
                </div>
              </div>
              {proj.est.loadFactor >= 0.98 && (
                <p className="mb-3 rounded-lg border border-emerald-400/25 bg-emerald-400/5 px-3 py-2 text-xs text-emerald-200">
                  A demanda passa da capacidade: dá para subir a tarifa sem perder passageiros, ou colocar mais aviões e frequências.
                </p>
              )}
              {proj.est.loadFactor < 0.45 && (
                <p className="mb-3 rounded-lg border border-amber-400/25 bg-amber-400/5 px-3 py-2 text-xs text-amber-200">
                  Ocupação baixa: reduza a frequência, baixe a tarifa ou use um avião menor.
                </p>
              )}
              <div className="card px-3.5 py-1">
                <KV k="Trecho" v={`${A.iata} → ${B.iata} · ${km(d)}`} />
                <KV k="Categoria" v={TIER_LABEL[proj.tier]} />
                <KV k="Duração do voo" v={duration(proj.block)} hint={`${AIRCRAFT_BY_ID[mainModel!].name} a ${AIRCRAFT_BY_ID[mainModel!].game.cruiseKmh} km/h`} />
                <KV k="Demanda do mercado" v={`${num(proj.est.market)} pax/dia por sentido`} />
                <KV k="Sua fatia do mercado" v={pct(proj.est.share)} />
                <KV k="Passageiros por voo" v={`${num(proj.est.pax)} de ${AIRCRAFT_BY_ID[mainModel!].game.seats}`} />
                <KV k="Receita por voo" v={money(proj.revenue)} hint="passagens + carga" />
                <KV k="Custo por voo" v={money(proj.cost)} hint="combustível, tripulação, manutenção, taxas e vendas" />
                <KV k="Resultado por voo" v={<span className={proj.profit >= 0 ? "text-good" : "text-bad"}>{money(proj.profit, { sign: true })}</span>} />
                <KV k="Voos por dia" v={num(proj.flightsPerDay, 1)} />
              </div>
              {proj.rivals.length > 0 && (
                <div className="mt-3">
                  <div className="label mb-1.5">Concorrentes nesta rota</div>
                  <div className="space-y-1">
                    {proj.rivals.map((r) => (
                      <div key={r.name} className="flex items-center gap-2 text-sm">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: r.color }} />
                        <span className="flex-1">{r.name}</span>
                        <span className="text-xs text-ink-400">
                          {num(r.freq, 1)}×/dia · tarifa {pct(r.fareMult)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {stations.length > 0 && (
                <div className="mt-3 rounded-lg border border-cyan-400/20 bg-cyan-400/5 px-3 py-2 text-xs text-ink-200">
                  <Sparkles size={12} className="mr-1 inline text-cyan-300" />
                  Abrir estação em {stations.map((x) => x.iata).join(" e ")}: {money(stationCost)} (uma vez) + aluguel diário.
                </div>
              )}
              {acs.some((a) => a.location !== from && a.location !== to) && (
                <div className="mt-2 rounded-lg border border-line bg-night-850 px-3 py-2 text-xs text-ink-300">
                  <Plane size={12} className="mr-1 inline" />
                  Aviões fora de {from}/{to} farão antes um voo de posicionamento, sem passageiros.
                </div>
              )}
            </section>
          </>
        )}
        {reasons.length > 0 && B && (
          <div className="space-y-1 rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
            {reasons.map((r) => (
              <div key={r} className="flex gap-2">
                <AlertTriangle size={14} className="mt-0.5 shrink-0" /> {r}
              </div>
            ))}
          </div>
        )}
        {err && <div className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">{err}</div>}
      </div>
      <footer className="flex items-center gap-2 border-t border-line px-4 py-3 [@media(max-height:499px)]:py-1.5">
        <div className="min-w-0 flex-1 truncate text-sm text-ink-300">
          {B ? (
            <>
              {A.iata} <ArrowRight size={12} className="inline" /> {B.iata} · {km(d)}
            </>
          ) : (
            "Escolha um destino"
          )}
        </div>
        <button className="btn-primary" disabled={!B || reasons.length > 0} onClick={create}>
          <PlaneTakeoff size={16} /> Inaugurar rota
        </button>
      </footer>
    </div>
  );
}
