/** Bot simples usado nos testes de balanceamento: expande a companhia de forma gananciosa. */
import { AIRCRAFT, AIRCRAFT_BY_ID } from "../data/aircraft";
import { AIRPORTS, AIRPORT_BY_IATA } from "../data/airports";
import { dist } from "../engine/economy";
import type { GameEngine } from "../engine/engine";

export function bestRouteFor(e: GameEngine, modelId: string, origins: string[]) {
  const m = AIRCRAFT_BY_ID[modelId];
  let best: { a: string; b: string; daily: number; freq: number } | null = null;
  for (const a of origins) {
    for (const ap of AIRPORTS) {
      if (ap.iata === a) continue;
      const km = dist(a, ap.iata);
      if (km > m.game.rangeKm || km < 150) continue;
      if (!e.checkRoute(a, ap.iata).ok || !e.checkModel(modelId, a, ap.iata).ok) continue;
      const p0 = e.project(a, ap.iata, modelId, 1, 1, 1);
      const freq = Math.max(1, Math.floor(p0.maxFreqPerAircraft));
      const p = e.project(a, ap.iata, modelId, 1, freq, 1.05);
      const daily = p.dailyProfit - m.game.leaseNew / 30;
      if (!best || daily > best.daily) best = { a, b: ap.iata, daily, freq };
    }
  }
  return best;
}

export function botTurn(e: GameEngine): void {
  const s = e.s;
  // 1) aviões livres → melhor rota
  for (const ac of s.fleet.filter((a) => !a.routeId && a.phase !== "air")) {
    const origins = [ac.location, ...Object.keys(s.stations)].filter((v, i, arr) => arr.indexOf(v) === i).slice(0, 6);
    const best = bestRouteFor(e, ac.model, origins);
    if (best && best.daily > 0) e.createRoute(best.a, best.b, [ac.id], best.freq, 1.05);
  }
  // 2) ajuste de tarifa pela ocupação
  for (const r of s.routes) {
    const seats = r.days.slice(-5).reduce((a, d) => a + d.seats, 0);
    const pax = r.days.slice(-5).reduce((a, d) => a + d.pax, 0);
    if (!seats) continue;
    const lf = pax / seats;
    if (lf > 0.95) e.updateRoute(r.id, { fareMult: r.fareMult + 0.05 });
    else if (lf < 0.65) e.updateRoute(r.id, { fareMult: r.fareMult - 0.05 });
    const prof = r.days.slice(-7).reduce((a, d) => a + d.revenue - d.cost, 0);
    if (r.days.length >= 7 && prof < 0 && r.fareMult <= 0.7) e.deleteRoute(r.id);
  }
  // 3) comprar/arrendar: maior modelo liberado com boa rota
  const models = AIRCRAFT.filter((m) => m.game.level <= s.level && m.game.priceNew).sort((a, b) => b.game.level - a.game.level);
  for (const m of models.slice(0, 2)) {
    const buffer = 1_500_000 + s.fleet.length * 150_000;
    if (m.game.priceNew && s.cash > m.game.priceNew * 1.3 + buffer) e.buyNew(m.id, "buy");
    else if (s.cash > m.game.leaseNew * 2 + buffer) e.buyNew(m.id, "lease");
    else continue;
    break;
  }
  // 4) melhorias baratas
  for (const id of ["marketing", "fuel", "ops", "airport", "maint", "revenue", "service", "crew", "reputation", "infra", "cargo"] as const) {
    if (s.cash > 20_000_000) e.buyUpgrade(id);
  }
  // 5) hubs
  const stations = Object.keys(s.stations).map((c) => AIRPORT_BY_IATA[c]).sort((a, b) => b.pax - a.pax);
  for (const ap of stations) if (s.cash > 30_000_000) e.makeHub(ap.iata);
}
