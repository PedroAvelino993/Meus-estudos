/**
 * Concorrentes controlados pelo jogo. A IA é simples, mas coerente:
 *  - opera rotas a partir do hub com aviões reais adequados à distância e à demanda;
 *  - calcula receita e custo com o MESMO modelo econômico do jogador;
 *  - toda semana corta rotas no prejuízo, aumenta frequência onde lota, abre rotas novas;
 *  - reage ao jogador: baixa tarifas quando perde passageiros e entra em mercados lucrativos.
 */
import { AIRCRAFT, AIRCRAFT_BY_ID, type AircraftModel } from "../data/aircraft";
import { AIRPORTS, AIRPORT_BY_IATA, type Airport } from "../data/airports";
import { COMPETITORS, HOME_RIVAL, type CompetitorDef } from "../data/competitors";
import { emptyUpgrades } from "../data/upgrades";
import {
  blockMinutes,
  cargoRevenue,
  dist,
  estimatePax,
  flightCost,
  marketDemand,
  SALES_COST,
  seasonFactor,
  turnMinutes,
  type Rival,
} from "./economy";
import { rand } from "./rng";
import type { CompRoute, Competitor, GameState } from "./types";

const NO_UPG = emptyUpgrades();

export function marketKey(a: string, b: string): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

/** Modelos que a IA pode usar, conforme o "nível tecnológico" da companhia. */
function aiModels(tech: number): AircraftModel[] {
  return AIRCRAFT.filter((m) => m.game.level <= tech);
}

/** Escolhe o modelo para uma rota: alcance, porte dos aeroportos e tamanho da demanda. */
export function chooseModel(tech: number, a: Airport, b: Airport, km: number, demand: number): AircraftModel | null {
  const ok = aiModels(tech).filter(
    (m) => m.game.rangeKm >= km * 1.02 && m.game.minAirport <= Math.min(a.size, b.size) && m.id !== "e175-e2",
  );
  if (!ok.length) return null;
  // assentos ideais: ~45% da demanda diária dividida em ~3 frequências
  const ideal = Math.max(60, (demand * 0.45) / 3);
  let best = ok[0];
  let bestScore = Infinity;
  for (const m of ok) {
    const sizeFit = Math.abs(Math.log(m.game.seats / ideal));
    const longPenalty = km < 3000 && (m.family === "widebody" || m.family === "superjumbo") ? 2 : 0;
    const shortPenalty = m.family === "turboprop" && km > 700 ? 0.6 : 0;
    const score = sizeFit + longPenalty + shortPenalty;
    if (score < bestScore) {
      bestScore = score;
      best = m;
    }
  }
  return best;
}

export function aircraftNeeded(r: CompRoute): number {
  const m = AIRCRAFT_BY_ID[r.model];
  const km = dist(r.a, r.b);
  const cycle = 2 * (blockMinutes(km, m) + turnMinutes(m, NO_UPG));
  return Math.max(1, Math.ceil((r.freq * cycle) / 1440));
}

export function compFleetSize(c: Competitor): number {
  return c.routes.reduce((s, r) => s + aircraftNeeded(r), 0);
}

function candidateDestinations(s: GameState, c: Competitor, tech: number): { ap: Airport; km: number; demand: number }[] {
  const hub = AIRPORT_BY_IATA[c.hub];
  const served = new Set(c.routes.map((r) => (r.a === c.hub ? r.b : r.a)));
  const maxRange = Math.max(...aiModels(tech).map((m) => m.game.rangeKm));
  const out: { ap: Airport; km: number; demand: number }[] = [];
  for (const ap of AIRPORTS) {
    if (ap.iata === hub.iata || served.has(ap.iata) || ap.size < 1) continue;
    const km = dist(hub.iata, ap.iata);
    if (km < 250 || km > maxRange) continue;
    const demand = marketDemand(hub, ap, km);
    if (demand < 60) continue;
    out.push({ ap, km, demand: demand * (0.75 + rand(s) * 0.5) });
  }
  return out.sort((x, y) => y.demand - x.demand);
}

function makeRoute(s: GameState, c: Competitor, ap: Airport, km: number, demand: number): CompRoute | null {
  const hub = AIRPORT_BY_IATA[c.hub];
  const m = chooseModel(c.techLevel, hub, ap, km, demand);
  if (!m) return null;
  const freq = Math.max(1, Math.min(8, Math.round((demand * 0.5) / m.game.seats)));
  return {
    a: c.hub,
    b: ap.iata,
    model: m.id,
    freq,
    fareMult: 0.95 + rand(s) * 0.15,
    since: s.time,
    lossWeeks: 0,
    paxDay: 0,
    profitDay: 0,
    phase: rand(s),
  };
}

function build(s: GameState, def: CompetitorDef, tech: number, startCash: number): Competitor {
  const hub = AIRPORT_BY_IATA[def.hub];
  const c: Competitor = {
    id: def.id,
    name: def.name,
    code: def.code,
    color: def.color,
    hub: def.hub,
    country: hub.country,
    aggression: def.aggression,
    reputation: def.reputation,
    motto: def.motto,
    cash: startCash,
    routes: [],
    paxToday: 0,
    paxMonth: 0,
    paxTotal: 0,
    profitMonth: 0,
    revenueMonth: 0,
    lastMonthProfit: 0,
    lastMonthPax: 0,
    techLevel: tech,
    value: 0,
  };
  const cands = candidateDestinations(s, c, tech);
  // mistura: os maiores mercados + alguns sorteados entre os 60 melhores
  const picked: typeof cands = [];
  for (const x of cands) {
    if (picked.length >= def.startRoutes) break;
    if (picked.length < def.startRoutes * 0.6 || rand(s) < 0.35) picked.push(x);
  }
  for (const x of picked) {
    const r = makeRoute(s, c, x.ap, x.km, x.demand);
    if (r) c.routes.push(r);
  }
  return c;
}

export function setupCompetitors(s: GameState): Competitor[] {
  const list: Competitor[] = [];
  const home = s.id.country;
  for (const def of COMPETITORS) {
    if (def.hub === s.id.base) continue;
    list.push(build(s, def, 10, 300_000_000 + rand(s) * 400_000_000));
  }
  if (!list.some((c) => c.country === home)) {
    // rival doméstico no maior aeroporto do país que não seja a base do jogador
    const cands = AIRPORTS.filter((a) => a.country === home && a.iata !== s.id.base).sort((a, b) => b.pax - a.pax);
    const hub = cands[0] ?? AIRPORT_BY_IATA[s.id.base];
    list.push(build(s, { ...HOME_RIVAL, hub: hub.iata }, 5, 60_000_000));
  }
  for (const c of list) c.value = compValue(c);
  return list;
}

export function compValue(c: Competitor): number {
  let v = c.cash;
  for (const r of c.routes) {
    const m = AIRCRAFT_BY_ID[r.model];
    v += aircraftNeeded(r) * (m.game.priceNew ?? 120_000_000) * 0.55;
  }
  return v;
}

export interface MarketEntry {
  comp: Competitor;
  route: CompRoute;
}

export function buildMarketIndex(s: GameState): Map<string, MarketEntry[]> {
  const idx = new Map<string, MarketEntry[]>();
  for (const comp of s.competitors) {
    for (const route of comp.routes) {
      const k = marketKey(route.a, route.b);
      const arr = idx.get(k);
      if (arr) arr.push({ comp, route });
      else idx.set(k, [{ comp, route }]);
    }
  }
  return idx;
}

/** Resultado diário de cada concorrente (mesma economia do jogador). */
export function compDaily(
  s: GameState,
  idx: Map<string, MarketEntry[]>,
  playerFreq: (k: string) => { freq: number; fareMult: number } | null,
): void {
  const season = seasonFactor(s.time);
  for (const c of s.competitors) {
    let pax = 0;
    let profit = 0;
    let revenue = 0;
    for (const r of c.routes) {
      const a = AIRPORT_BY_IATA[r.a], b = AIRPORT_BY_IATA[r.b];
      const m = AIRCRAFT_BY_ID[r.model];
      const km = dist(r.a, r.b);
      const k = marketKey(r.a, r.b);
      const rivals: Rival[] = [];
      for (const e of idx.get(k) ?? []) if (e.route !== r) rivals.push({ freq: e.route.freq, fareMult: e.route.fareMult, reputation: e.comp.reputation });
      const p = playerFreq(k);
      if (p && p.freq > 0) rivals.push({ freq: p.freq, fareMult: p.fareMult, reputation: s.reputation });
      const est = estimatePax({ a, b, km, seats: m.game.seats, playerFreq: r.freq, fareMult: r.fareMult, reputation: c.reputation, upg: NO_UPG, rivals, demandMult: season });
      const flights = r.freq * 2;
      const cost = flightCost({ m, km, pax: est.pax, from: a, to: b, fuelPrice: s.fuelPrice, upg: NO_UPG, ageYears: 5 }).total + est.pax * est.fare * SALES_COST;
      const rev = est.pax * est.fare + cargoRevenue(m, km, NO_UPG);
      const ownership = (m.game.leaseNew / 30) * aircraftNeeded(r);
      r.paxDay = Math.round(est.pax * flights);
      r.profitDay = (rev - cost) * flights - ownership;
      pax += r.paxDay;
      profit += r.profitDay;
      revenue += rev * flights;
    }
    const overhead = 3000 + 450 * compFleetSize(c) + 4 * c.routes.reduce((a, r) => a + AIRCRAFT_BY_ID[r.model].game.seats * aircraftNeeded(r), 0);
    profit -= overhead;
    // parte do lucro vai para acionistas (dividendos): o caixa cresce mais devagar
    c.cash += profit > 0 ? profit * 0.3 : profit;
    c.paxToday = pax;
    c.paxMonth += pax;
    c.paxTotal += pax;
    c.profitMonth += profit;
    c.revenueMonth += revenue;
  }
}

export interface AiNews {
  title: string;
  body: string;
  route?: string;
}

/**
 * Decisões semanais. `playerMarkets` traz os mercados do jogador com ocupação e fatia.
 * Retorna as notícias relevantes para o jogador.
 */
export function compWeekly(
  s: GameState,
  playerMarkets: Map<string, { a: string; b: string; lf: number; share: number; routeId: string }>,
): AiNews[] {
  const news: AiNews[] = [];
  for (const c of s.competitors) {
    // 1) revisão das rotas existentes
    for (const r of [...c.routes]) {
      const m = AIRCRAFT_BY_ID[r.model];
      const k = marketKey(r.a, r.b);
      const pm = playerMarkets.get(k);
      if (r.profitDay < 0) {
        r.lossWeeks++;
        if (r.lossWeeks >= 3) {
          if (r.freq > 1) {
            r.freq--;
            r.lossWeeks = 0;
          } else {
            c.routes.splice(c.routes.indexOf(r), 1);
            if (pm) news.push({ title: `${c.name} saiu de um mercado seu`, body: `A concorrente abandonou a rota ${r.a}–${r.b}. Menos concorrência para você.`, route: pm.routeId });
            continue;
          }
        }
      } else {
        r.lossWeeks = 0;
        const lf = r.paxDay / (r.freq * 2 * m.game.seats);
        if (lf > 0.86 && r.freq < 14 && c.cash > 0) r.freq++;
      }
      // guerra de preços contra o jogador
      if (pm && pm.share > 0.35 && rand(s) < c.aggression * 0.6 && r.fareMult > 0.8) {
        r.fareMult = Math.max(0.78, r.fareMult - 0.05);
        news.push({ title: `${c.name} baixou as tarifas`, body: `Para disputar passageiros, a ${c.name} reduziu os preços na rota ${r.a}–${r.b}.`, route: pm.routeId });
      } else if (!pm && r.fareMult < 1) {
        r.fareMult = Math.min(1.05, r.fareMult + 0.02);
      }
    }
    if (c.cash < -50_000_000) continue;
    // 2) expansão a partir do hub
    if (rand(s) < 0.22 + c.aggression * 0.25) {
      const cands = candidateDestinations(s, c, c.techLevel).slice(0, 40);
      if (cands.length) {
        const x = cands[Math.floor(rand(s) * Math.min(cands.length, 12))];
        const r = makeRoute(s, c, x.ap, x.km, x.demand);
        if (r) {
          c.routes.push(r);
          const pm = playerMarkets.get(marketKey(r.a, r.b));
          if (pm) news.push({ title: `${c.name} entrou na sua rota`, body: `A ${c.name} começou a voar ${r.a}–${r.b} com ${AIRCRAFT_BY_ID[r.model].name}.`, route: pm.routeId });
        }
      }
    }
    // 3) ataque: entra em mercado lucrativo do jogador que toque o hub ou fique no país da concorrente
    if (rand(s) < c.aggression * 0.22) {
      const targets = [...playerMarkets.values()].filter((pm) => {
        if (pm.lf < 0.78) return false;
        if (c.routes.some((r) => marketKey(r.a, r.b) === marketKey(pm.a, pm.b))) return false;
        const A = AIRPORT_BY_IATA[pm.a], B = AIRPORT_BY_IATA[pm.b];
        return pm.a === c.hub || pm.b === c.hub || (A.country === c.country && B.country === c.country);
      });
      if (targets.length) {
        const t = targets[Math.floor(rand(s) * targets.length)];
        const A = AIRPORT_BY_IATA[t.a], B = AIRPORT_BY_IATA[t.b];
        const km = dist(t.a, t.b);
        const m = chooseModel(c.techLevel, A, B, km, marketDemand(A, B, km));
        if (m) {
          c.routes.push({ a: t.a, b: t.b, model: m.id, freq: 2, fareMult: 0.9, since: s.time, lossWeeks: 0, paxDay: 0, profitDay: 0, phase: rand(s) });
          news.push({ title: `${c.name} atacou seu mercado`, body: `A ${c.name} abriu voos ${t.a}–${t.b} com tarifas 10% abaixo da média para tirar passageiros de você.`, route: t.routeId });
        }
      }
    }
    // 4) reputação evolui devagar
    c.reputation = Math.max(40, Math.min(90, c.reputation + (rand(s) - 0.48) * 0.6));
    c.value = compValue(c);
  }
  return news;
}

export function compMonthly(s: GameState): void {
  for (const c of s.competitors) {
    c.lastMonthProfit = c.profitMonth;
    c.lastMonthPax = c.paxMonth;
    c.profitMonth = 0;
    c.paxMonth = 0;
    c.revenueMonth = 0;
    if (c.techLevel < 10 && c.lastMonthProfit > 0 && rand(s) < 0.3) c.techLevel++;
  }
}

/** Posição (para o mapa) dos aviões de uma rota de concorrente. */
export function compPlanePositions(r: CompRoute, time: number): { t: number; forward: boolean }[] {
  const m = AIRCRAFT_BY_ID[r.model];
  const km = dist(r.a, r.b);
  const block = blockMinutes(km, m);
  const turn = turnMinutes(m, NO_UPG);
  const cycle = 2 * (block + turn);
  const n = Math.min(aircraftNeeded(r), 4);
  const out: { t: number; forward: boolean }[] = [];
  for (let i = 0; i < n; i++) {
    const tt = (((time + r.phase * cycle + (i * cycle) / n) % cycle) + cycle) % cycle;
    if (tt < block) out.push({ t: tt / block, forward: true });
    else if (tt >= block + turn && tt < 2 * block + turn) out.push({ t: (tt - block - turn) / block, forward: false });
  }
  return out;
}
