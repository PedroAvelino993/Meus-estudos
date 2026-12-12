/**
 * Motor do jogo: guarda o estado, avança o tempo, executa voos e aplica as ações do jogador.
 * A interface só lê o estado e chama as ações; nada de regra de negócio fica nos componentes.
 */
import { AIRCRAFT, AIRCRAFT_BY_ID, type AircraftModel } from "../data/aircraft";
import { AIRPORTS, AIRPORT_BY_IATA, countryName, type Airport } from "../data/airports";
import { LEVELS, levelFor } from "../data/progression";
import { makeRegistration } from "../data/registration";
import { UPGRADE_BY_ID, emptyUpgrades, type UpgradeId } from "../data/upgrades";
import { buildMarketIndex, compDaily, compMonthly, compWeekly, marketKey, setupCompetitors, type MarketEntry } from "./ai";
import {
  BASE_FUEL_PRICE,
  GAME_MIN_PER_SEC,
  MIN_PER_DAY,
  aircraftValue,
  blockMinutes,
  cargoRevenue,
  dist,
  estimatePax,
  flightCost,
  gameDate,
  gameYear,
  hubCost,
  maintDurationMin,
  routeTier,
  seasonFactor,
  stationDailyCost,
  stationOpenCost,
  turnMinutes,
  usedLease,
  wearPerFlight,
  SALES_COST,
  type PaxEstimate,
  type Rival,
} from "./economy";
import { ACHIEVEMENTS, GOALS, type GoalCtx } from "./goals";
import { rand, randInt } from "./rng";
import type {
  Aircraft,
  DayStat,
  GameState,
  Identity,
  Ledger,
  Notice,
  NoticeKind,
  Route,
  Speed,
  UsedOffer,
} from "./types";

export const SAVE_VERSION = 1;
export const START_TIME = 6 * 60; // 1/1/2027 06:00

export function emptyLedger(): Ledger {
  return { ticket: 0, cargo: 0, fuel: 0, crew: 0, maint: 0, fees: 0, leases: 0, staff: 0, stations: 0, interest: 0, other: 0, bonus: 0, pax: 0, flights: 0, seats: 0, km: 0 };
}

export function ledgerRevenue(l: Ledger): number {
  return l.ticket + l.cargo + l.bonus;
}

export function ledgerCosts(l: Ledger): number {
  return l.fuel + l.crew + l.maint + l.fees + l.leases + l.staff + l.stations + l.interest + l.other;
}

const emptyDay = (): DayStat => ({ pax: 0, seats: 0, flights: 0, revenue: 0, cost: 0 });

export interface Result {
  ok: boolean;
  error?: string;
  id?: string;
}

const fail = (error: string): Result => ({ ok: false, error });

export interface RouteCheck {
  ok: boolean;
  reasons: string[];
}

export interface RouteProjection {
  km: number;
  block: number;
  tier: ReturnType<typeof routeTier>;
  est: PaxEstimate;
  revenue: number;
  cost: number;
  profit: number;
  flightsPerDay: number;
  dailyProfit: number;
  maxFreqPerAircraft: number;
  rivals: { name: string; color: string; freq: number; fareMult: number }[];
}

/** Cria um jogo novo. */
export function newGame(identity: Identity, seed = Date.now() % 2147483647): GameState {
  const s: GameState = {
    version: SAVE_VERSION,
    createdAt: Date.now(),
    seed,
    rng: seed | 0,
    time: START_TIME,
    speed: 1,
    id: identity,
    cash: 6_000_000,
    loans: [],
    xp: 0,
    level: 1,
    reputation: 50,
    fuelPrice: BASE_FUEL_PRICE,
    fleet: [],
    routes: [],
    stations: { [identity.base]: { opened: START_TIME, hub: true } },
    upgrades: emptyUpgrades(),
    competitors: [],
    ledger: emptyLedger(),
    monthLedger: emptyLedger(),
    history: { days: [], months: [] },
    stats: {
      pax: 0, flights: 0, km: 0, revenue: 0, costs: 0, fullFlights: 0, maxRouteKm: 0,
      airportsServed: [], countriesServed: [], continentsServed: [], modelsOwned: [], bestDayProfit: 0, maintDone: 0, peakFleet: 1,
    },
    log: [],
    notices: [],
    achievements: {},
    goal: 0,
    settings: { currency: "USD", brlRate: 5.4, notifyArrivals: false, showCompetitors: true, showAllAirports: true, showLabels: true },
    seq: { aircraft: 0, route: 0, notice: 0, reg: 0, loan: 0, offer: 0 },
    used: [],
    usedRefreshAt: 0,
    events: [],
    flags: { affordable: {}, reach: 0, tutorial: 0, bankruptWarn: 0, gameOver: false },
  };
  s.competitors = setupCompetitors(s);
  const eng = new GameEngine(s);
  eng.addAircraft("atr72-600", "own", 2018, 0, 0, 90);
  eng.refreshUsedMarket();
  eng.notify("info", `Bem-vinda a bordo, ${identity.name}!`, "Você tem um ATR 72-600 e US$ 6 milhões. Escolha o primeiro destino em Rotas → Nova rota e inaugure sua companhia.", { type: "screen", id: "routes" });
  return eng.s;
}

export class GameEngine {
  s: GameState;
  private listeners = new Set<() => void>();
  private toastListeners = new Set<(n: Notice) => void>();
  version = 0;
  /** Marcado quando o jogador começa outro jogo: impede que este estado seja salvo de novo. */
  retired = false;
  private market: Map<string, MarketEntry[]> = new Map();
  private playerFreqCache: Map<string, { freq: number; fareMult: number }> | null = null;
  private homeCount = -1;


  constructor(s: GameState) {
    this.s = s;
    this.rebuildMarket();

  }

  // ───────────────────────── assinaturas ─────────────────────────
  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  onToast(fn: (n: Notice) => void): () => void {
    this.toastListeners.add(fn);
    return () => this.toastListeners.delete(fn);
  }
  emit(): void {
    this.version++;
    for (const l of this.listeners) l();
  }

  rebuildMarket(): void {
    this.market = buildMarketIndex(this.s);
    this.playerFreqCache = null;
  }

  // ───────────────────────── tempo ─────────────────────────
  /** Avança a simulação pelo tempo real decorrido (ms) na velocidade atual. */
  tick(realMs: number): void {
    if (this.s.speed === 0 || this.s.flags.gameOver) return;
    const ms = Math.min(realMs, 250);
    this.advance((ms / 1000) * GAME_MIN_PER_SEC * this.s.speed);
  }

  /** Avança N minutos de jogo em passos curtos (resultado igual em qualquer velocidade). */
  advance(minutes: number): void {
    let left = minutes;
    while (left > 1e-9 && !this.s.flags.gameOver) {
      const step = Math.min(left, 5);
      const before = this.s.time;
      this.s.time += step;
      left -= step;
      for (const ac of this.s.fleet) this.processAircraft(ac);
      const d0 = Math.floor(before / MIN_PER_DAY);
      const d1 = Math.floor(this.s.time / MIN_PER_DAY);
      if (d1 > d0) this.endOfDay(d0);
    }
  }

  setSpeed(speed: Speed): void {
    this.s.speed = speed;
    this.emit();
  }

  // ───────────────────────── consultas ─────────────────────────
  model(ac: Aircraft): AircraftModel {
    return AIRCRAFT_BY_ID[ac.model];
  }

  year(): number {
    return gameYear(this.s.time);
  }

  ageOf(ac: Aircraft): number {
    return Math.max(0, this.year() - ac.buildYear);
  }

  valueOf(ac: Aircraft): number {
    return aircraftValue(ac.model, ac.buildYear, this.year(), ac.condition);
  }

  debt(): number {
    return this.s.loans.reduce((a, l) => a + l.principal, 0);
  }

  companyValue(): number {
    let v = this.s.cash - this.debt();
    for (const ac of this.s.fleet) if (ac.ownership === "own") v += this.valueOf(ac);
    for (const [iata, st] of Object.entries(this.s.stations)) {
      const ap = AIRPORT_BY_IATA[iata];
      v += stationOpenCost(ap, this.s.id.country) * 0.5 + (st.hub ? hubCost(ap) * 0.5 : 0);
    }
    return v;
  }

  routeAircraft(routeId: string): Aircraft[] {
    return this.s.fleet.filter((a) => a.routeId === routeId);
  }

  routeById(id: string): Route | undefined {
    return this.s.routes.find((r) => r.id === id);
  }

  /** Ciclo mínimo (ida e volta) de um avião na rota, em minutos. */
  minCycle(ac: Aircraft, r: Route): number {
    const m = this.model(ac);
    return 2 * (blockMinutes(r.dist, m) + turnMinutes(m, this.s.upgrades));
  }

  /** Máximo de idas e voltas por dia que a frota designada consegue fazer. */
  maxFreq(r: Route): number {
    return this.routeAircraft(r.id).reduce((s, ac) => s + MIN_PER_DAY / this.minCycle(ac, r), 0);
  }

  /** Idas e voltas por dia realmente operadas (mínimo entre o desejado e a capacidade). */
  effectiveFreq(r: Route): number {
    const acs = this.routeAircraft(r.id).filter((a) => a.phase !== "maint");
    if (!acs.length) return 0;
    const per = r.freq / acs.length;
    return acs.reduce((s, ac) => s + Math.min(per, MIN_PER_DAY / this.minCycle(ac, r)), 0);
  }

  private playerFreq(k: string): { freq: number; fareMult: number } | null {
    if (!this.playerFreqCache) {
      const m = new Map<string, { freq: number; fareMult: number }>();
      for (const r of this.s.routes) m.set(marketKey(r.a, r.b), { freq: this.effectiveFreq(r), fareMult: r.fareMult });
      this.playerFreqCache = m;
    }
    return this.playerFreqCache.get(k) ?? null;
  }

  invalidate(): void {
    this.playerFreqCache = null;
  }

  rivalsOn(a: string, b: string): { name: string; color: string; freq: number; fareMult: number; reputation: number; model: string }[] {
    return (this.market.get(marketKey(a, b)) ?? []).map((e) => ({
      name: e.comp.name,
      color: e.comp.color,
      freq: e.route.freq,
      fareMult: e.route.fareMult,
      reputation: e.comp.reputation,
      model: e.route.model,
    }));
  }

  /** Bônus de demanda por hubs do jogador nas pontas da rota. */
  hubBonus(a: string, b: string): number {
    let bonus = 1;
    for (const x of [a, b]) {
      const st = this.s.stations[x];
      if (st?.hub) {
        const n = this.s.routes.filter((r) => r.a === x || r.b === x).length;
        bonus += 0.12 + 0.01 * Math.min(n, 25);
      }
    }
    return bonus;
  }

  eventDemand(a: Airport, b: Airport): number {
    let m = 1;
    for (const e of this.s.events) if (e.kind === "demand" && (!e.scope || e.scope === a.country || e.scope === b.country)) m *= e.value;
    return m;
  }

  eventFees(): number {
    let m = 1;
    for (const e of this.s.events) if (e.kind === "fees") m *= e.value;
    return m;
  }

  reach(): number {
    const lv = levelFor(this.s.xp);
    let reach: number = lv.reach;
    // país com poucos aeroportos: libera o continente desde o início
    if (reach === 0) {
      if (this.homeCount < 0) this.homeCount = AIRPORTS.filter((a) => a.country === this.s.id.country).length;
      if (this.homeCount < 6) reach = 1;
    }
    return reach;
  }

  hubLimit(): number {
    return levelFor(this.s.xp).hubs;
  }

  /** Verifica se a companhia pode operar a rota (independente do avião). */
  checkRoute(a: string, b: string): RouteCheck {
    const reasons: string[] = [];
    const A = AIRPORT_BY_IATA[a], B = AIRPORT_BY_IATA[b];
    if (!A || !B) return { ok: false, reasons: ["Aeroporto desconhecido."] };
    if (a === b) reasons.push("Origem e destino são iguais.");
    const km = dist(a, b);
    if (km < 120) reasons.push("Distância menor que 120 km: não há demanda aérea relevante.");
    if (this.s.routes.some((r) => marketKey(r.a, r.b) === marketKey(a, b))) reasons.push("Você já opera essa rota.");
    const reach = this.reach();
    const home = this.s.id.country;
    const homeCont = AIRPORT_BY_IATA[this.s.id.base].continent;
    if (reach === 0 && (A.country !== home || B.country !== home)) reasons.push("Rotas internacionais liberam no nível 3.");
    if (reach === 1 && (A.continent !== homeCont || B.continent !== homeCont)) reasons.push("Rotas para outros continentes liberam no nível 6.");
    return { ok: reasons.length === 0, reasons };
  }

  /** Verifica se um modelo pode voar a rota. */
  checkModel(modelId: string, a: string, b: string): RouteCheck {
    const m = AIRCRAFT_BY_ID[modelId];
    const A = AIRPORT_BY_IATA[a], B = AIRPORT_BY_IATA[b];
    const km = dist(a, b);
    const reasons: string[] = [];
    if (km > m.game.rangeKm) reasons.push(`Alcance insuficiente: ${m.name} voa até ${m.game.rangeKm.toLocaleString("pt-BR")} km e a rota tem ${km.toLocaleString("pt-BR")} km.`);
    const minSize = Math.min(A.size, B.size);
    if (minSize < m.game.minAirport) reasons.push(`Aeroporto pequeno demais para o ${m.name} (regra do jogo: exige porte ${["XP", "P", "M", "G", "XG"][m.game.minAirport]} ou maior nas duas pontas).`);
    return { ok: reasons.length === 0, reasons };
  }

  /** Projeção de resultado para o planejador de rotas. */
  project(a: string, b: string, modelId: string, aircraftCount: number, freq: number, fareMult: number): RouteProjection {
    const A = AIRPORT_BY_IATA[a], B = AIRPORT_BY_IATA[b];
    const m = AIRCRAFT_BY_ID[modelId];
    const km = dist(a, b);
    const block = blockMinutes(km, m);
    const cycle = 2 * (block + turnMinutes(m, this.s.upgrades));
    const maxPer = MIN_PER_DAY / cycle;
    const eff = Math.min(freq, maxPer * aircraftCount);
    const rivalsRaw = (this.market.get(marketKey(a, b)) ?? []).map((e) => ({ name: e.comp.name, color: e.comp.color, freq: e.route.freq, fareMult: e.route.fareMult, reputation: e.comp.reputation }));
    const rivals: Rival[] = rivalsRaw.map((r) => ({ freq: r.freq, fareMult: r.fareMult, reputation: r.reputation }));
    const est = estimatePax({
      a: A, b: B, km, seats: m.game.seats, playerFreq: Math.max(eff, 0.01), fareMult, reputation: this.s.reputation, upg: this.s.upgrades, rivals,
      demandMult: this.hubBonus(a, b) * this.eventDemand(A, B),
    });
    const ageYears = 0;
    const cost = flightCost({ m, km, pax: est.pax, from: A, to: B, fuelPrice: this.s.fuelPrice, upg: this.s.upgrades, ageYears, feeMult: this.eventFees() });
    cost.total += est.pax * est.fare * SALES_COST;
    const revenue = est.pax * est.fare + cargoRevenue(m, km, this.s.upgrades);
    const flightsPerDay = eff * 2;
    return {
      km, block, tier: routeTier(A, B, km), est, revenue, cost: cost.total, profit: revenue - cost.total,
      flightsPerDay, dailyProfit: (revenue - cost.total) * flightsPerDay, maxFreqPerAircraft: maxPer,
      rivals: rivalsRaw,
    };
  }

  goalCtx(): GoalCtx {
    const days = this.s.history.days.slice(-30);
    const profit30 = days.reduce((s, d) => s + ledgerRevenue(d) - ledgerCosts(d), 0) + ledgerRevenue(this.s.ledger) - ledgerCosts(this.s.ledger);
    return { companyValue: this.companyValue(), profit30, rank: this.rank() };
  }

  ranking(): { id: string; name: string; code: string; color: string; value: number; fleet: number; routes: number; paxMonth: number; player: boolean }[] {
    const lastMonthPax = this.s.history.days.slice(-30).reduce((a, d) => a + d.pax, 0);
    const list = [
      { id: "player", name: this.s.id.name, code: this.s.id.code, color: this.s.id.color1, value: this.companyValue(), fleet: this.s.fleet.length, routes: this.s.routes.length, paxMonth: lastMonthPax, player: true },
      ...this.s.competitors.map((c) => ({
        id: c.id, name: c.name, code: c.code, color: c.color, value: c.value, fleet: c.routes.reduce((a, r) => a + aircraftNeededFor(r), 0), routes: c.routes.length, paxMonth: c.lastMonthPax || c.paxMonth, player: false,
      })),
    ];
    return list.sort((x, y) => y.value - x.value);
  }

  rank(): number {
    return this.ranking().findIndex((r) => r.player) + 1;
  }

  /** Reputação alvo e seus componentes (a reputação real se aproxima dela dia a dia). */
  reputationTarget(): { total: number; parts: { label: string; value: number }[] } {
    const u = this.s.upgrades;
    const fleet = this.s.fleet;
    const avgAge = fleet.length ? fleet.reduce((s, a) => s + this.ageOf(a), 0) / fleet.length : 0;
    const avgCond = fleet.length ? fleet.reduce((s, a) => s + a.condition, 0) / fleet.length : 100;
    const recent = this.s.history.days.slice(-7);
    const seats = recent.reduce((s, d) => s + d.seats, 0) + this.s.ledger.seats;
    const pax = recent.reduce((s, d) => s + d.pax, 0) + this.s.ledger.pax;
    const lf = seats ? pax / seats : 0.7;
    const delays = fleet.reduce((s, a) => s + a.delayed, 0);
    const parts = [
      { label: "Base", value: 48 },
      { label: "Atendimento ao cliente", value: 3 * u.reputation },
      { label: "Serviço de bordo", value: u.service },
      { label: "Tripulação treinada", value: u.crew },
      { label: "Frota nova", value: Math.max(-6, 6 - avgAge * 0.8) },
      { label: "Conservação da frota", value: (avgCond - 75) / 5 },
      { label: "Atrasos recentes", value: -Math.min(10, delays * 0.5) },
      { label: "Ocupação (conforto a bordo)", value: lf > 0.97 ? -2 : lf < 0.6 ? 1 : 0 },
      { label: "Nível da companhia", value: Math.min(8, this.s.level * 0.7) + (this.s.level >= 11 ? 2 : 0) + (this.s.level >= 12 ? 2 : 0) },
    ];
    const total = Math.max(5, Math.min(99, parts.reduce((s, p) => s + p.value, 0)));
    return { total, parts };
  }

  // ───────────────────────── voos ─────────────────────────
  private processAircraft(ac: Aircraft): void {
    let guard = 0;
    while (ac.nextAt <= this.s.time && guard++ < 12) {
      if (ac.phase === "air") this.arrive(ac);
      else if (ac.phase === "maint") this.finishMaint(ac);
      else this.depart(ac);
    }
  }

  private depart(ac: Aircraft): void {
    const s = this.s;
    const m = this.model(ac);
    if (ac.maintPending || ac.condition < 25 || (ac.autoMaint && ac.condition < 45)) {
      if (ac.condition < 25 && !ac.maintPending && !ac.autoMaint) {
        this.notify("maint", `${ac.reg} parado para manutenção obrigatória`, `A condição do ${m.name} caiu para ${Math.round(ac.condition)}%. A autoridade de aviação exige revisão antes do próximo voo.`, { type: "aircraft", id: ac.id });
      }
      this.startMaint(ac, ac.nextAt);
      return;
    }
    const r = ac.routeId ? this.routeById(ac.routeId) : undefined;
    if (!r) {
      ac.nextAt = Infinity;
      return;
    }
    let to: string;
    let ferry = false;
    if (ac.location === r.a) to = r.b;
    else if (ac.location === r.b) to = r.a;
    else {
      ferry = true;
      to = dist(ac.location, r.a) <= dist(ac.location, r.b) ? r.a : r.b;
    }
    const from = ac.location;
    const A = AIRPORT_BY_IATA[from], B = AIRPORT_BY_IATA[to];
    const km = ferry ? dist(from, to) : r.dist;
    let dep = ac.nextAt;
    // aviões em más condições atrasam
    if (ac.condition < 40 && rand(s) < 0.22) {
      const delay = randInt(s, 45, 180);
      dep += delay;
      ac.delayed++;
    }
    const block = blockMinutes(km, m);
    const age = this.ageOf(ac);
    let pax = 0;
    let fare = 0;
    let revenue = 0;
    let cargo = 0;
    if (!ferry) {
      const est = this.estimateFor(r, m);
      const noise = 0.84 + rand(s) * 0.32;
      pax = Math.max(0, Math.min(m.game.seats, Math.round(est.perFlight * noise)));
      fare = est.fare;
      revenue = pax * fare;
      cargo = cargoRevenue(m, km, s.upgrades) * (0.7 + rand(s) * 0.6);
    }
    const costs = flightCost({ m, km, pax, from: A, to: B, fuelPrice: s.fuelPrice, upg: s.upgrades, ageYears: age, feeMult: this.eventFees() });
    costs.fees += revenue * SALES_COST;
    const dirNum = from === r.a ? r.num : r.num + 1;
    ac.flight = {
      no: ferry ? `${s.id.code}${9000 + (ac.cycles % 999)}` : `${s.id.code}${dirNum}`,
      from, to, dep, arr: dep + block, pax, seats: m.game.seats, fare, ferry, revenue, cargoRevenue: cargo,
      costs: { fuel: costs.fuel, crew: costs.crew, maint: costs.maint, fees: costs.fees },
    };
    ac.phase = "air";
    ac.nextAt = dep + block;
  }

  estimateFor(r: Route, m: AircraftModel): PaxEstimate {
    const A = AIRPORT_BY_IATA[r.a], B = AIRPORT_BY_IATA[r.b];
    const rivals: Rival[] = (this.market.get(marketKey(r.a, r.b)) ?? []).map((e) => ({ freq: e.route.freq, fareMult: e.route.fareMult, reputation: e.comp.reputation }));
    const pf = this.playerFreq(marketKey(r.a, r.b));
    return estimatePax({
      a: A, b: B, km: r.dist, seats: m.game.seats, playerFreq: Math.max(pf?.freq ?? 0, 0.01), fareMult: r.fareMult, reputation: this.s.reputation,
      upg: this.s.upgrades, rivals, demandMult: this.hubBonus(r.a, r.b) * seasonFactor(this.s.time) * this.eventDemand(A, B),
    });
  }

  private arrive(ac: Aircraft): void {
    const s = this.s;
    const f = ac.flight!;
    const m = this.model(ac);
    const block = f.arr - f.dep;
    const costTotal = f.costs.fuel + f.costs.crew + f.costs.maint + f.costs.fees;
    const km = dist(f.from, f.to);
    // finanças
    const L = s.ledger;
    L.ticket += f.revenue;
    L.cargo += f.cargoRevenue;
    L.fuel += f.costs.fuel;
    L.crew += f.costs.crew;
    L.maint += f.costs.maint;
    L.fees += f.costs.fees;
    L.km += km;
    if (!f.ferry) {
      L.pax += f.pax;
      L.flights++;
      L.seats += f.seats;
    }
    s.cash += f.revenue + f.cargoRevenue - costTotal;
    // rota
    const r = ac.routeId ? this.routeById(ac.routeId) : undefined;
    if (r && !f.ferry) {
      r.today.pax += f.pax;
      r.today.seats += f.seats;
      r.today.flights++;
      r.today.revenue += f.revenue + f.cargoRevenue;
      r.today.cost += costTotal;
      r.life.pax += f.pax;
      r.life.seats += f.seats;
      r.life.flights++;
      r.life.revenue += f.revenue + f.cargoRevenue;
      r.life.cost += costTotal;
    }
    // avião
    ac.hours += block / 60;
    ac.cycles++;
    ac.condition = Math.max(0, ac.condition - wearPerFlight(m, block, s.upgrades, this.ageOf(ac)));
    ac.lifeRevenue += f.revenue + f.cargoRevenue;
    ac.lifeCost += costTotal;
    ac.lifePax += f.pax;
    if (!f.ferry) ac.lifeFlights++;
    ac.location = f.to;
    // estatísticas
    const st = s.stats;
    st.km += km;
    st.revenue += f.revenue + f.cargoRevenue;
    st.costs += costTotal;
    if (!f.ferry) {
      st.flights++;
      st.pax += f.pax;
      if (f.pax >= f.seats) st.fullFlights++;
      if (r) st.maxRouteKm = Math.max(st.maxRouteKm, r.dist);
      for (const code of [f.from, f.to]) this.markServed(code);
      this.gainXp(f.pax);
    }
    s.log.push({ no: f.no, reg: ac.reg, model: ac.model, from: f.from, to: f.to, dep: f.dep, arr: f.arr, pax: f.pax, seats: f.seats, revenue: f.revenue + f.cargoRevenue, cost: costTotal, ferry: f.ferry });
    if (s.log.length > 250) s.log.splice(0, s.log.length - 250);
    if (s.settings.notifyArrivals && !f.ferry) {
      this.notify("arrival", `${f.no} pousou em ${AIRPORT_BY_IATA[f.to].city}`, `${ac.reg} · ${f.pax}/${f.seats} passageiros · resultado ${fmtUsd(f.revenue + f.cargoRevenue - costTotal)}`, { type: "aircraft", id: ac.id }, true);
    }
    if (ac.condition < 50 && !ac.autoMaint && !ac.warnedMaint) {
      ac.warnedMaint = true;
      this.notify("maint", `Manutenção necessária: ${ac.reg}`, `O ${m.name} está com ${Math.round(ac.condition)}% de condição. Abaixo de 40% começam os atrasos; abaixo de 25% ele fica parado.`, { type: "aircraft", id: ac.id });
    }
    ac.flight = null;
    ac.phase = "ground";
    // próximo voo: tempo de solo + espera para cumprir a frequência escolhida
    let wait = 0;
    if (r) {
      const n = this.routeAircraft(r.id).filter((a) => a.phase !== "maint").length || 1;
      const target = (MIN_PER_DAY * n) / Math.max(r.freq, 0.1);
      wait = Math.max(0, (target - this.minCycle(ac, r)) / 2);
    }
    ac.nextAt = f.arr + turnMinutes(m, s.upgrades) + wait;
  }

  private startMaint(ac: Aircraft, at: number): void {
    const m = this.model(ac);
    const cost = m.game.checkCost * (1 - 0.08 * this.s.upgrades.maint) * (ac.condition < 25 ? 1.5 : 1);
    this.s.cash -= cost;
    this.s.ledger.maint += cost;
    ac.phase = "maint";
    ac.maintPending = false;
    ac.nextAt = Math.max(at, this.s.time) + maintDurationMin(m, this.s.upgrades);
    this.invalidate();
  }

  private finishMaint(ac: Aircraft): void {
    ac.condition = Math.min(100, 100 - Math.max(0, this.ageOf(ac) - 8) * 0.8);
    ac.phase = "ground";
    ac.warnedMaint = false;
    ac.delayed = 0;
    ac.maintCount++;
    this.s.stats.maintDone++;
    ac.nextAt = this.s.time;
    this.invalidate();
  }

  private markServed(code: string): void {
    const st = this.s.stats;
    const ap = AIRPORT_BY_IATA[code];
    if (!st.airportsServed.includes(code)) st.airportsServed.push(code);
    if (!st.countriesServed.includes(ap.country)) st.countriesServed.push(ap.country);
    if (!st.continentsServed.includes(ap.continent)) st.continentsServed.push(ap.continent);
  }

  private gainXp(n: number): void {
    const before = levelFor(this.s.xp).level;
    const reachBefore = this.reach();
    this.s.xp += n;
    const after = levelFor(this.s.xp);
    if (after.level > before) {
      this.s.level = after.level;
      this.notify("level", `Nível ${after.level}: ${after.title}`, `Liberado: ${after.unlocks.join(", ")}.`, { type: "screen", id: "shop" });
      const reachAfter = this.reach();
      if (reachAfter > reachBefore) {
        this.notify(
          "region",
          reachAfter === 1 ? "Nova região desbloqueada: seu continente" : "Novas regiões desbloqueadas: o mundo todo",
          reachAfter === 1 ? "Agora você pode abrir rotas para outros países do seu continente." : "Rotas intercontinentais liberadas. Escolha aviões de longo alcance para cruzar oceanos.",
          { type: "screen", id: "map" },
        );
      }
    }
  }

  // ───────────────────────── fim do dia ─────────────────────────
  private endOfDay(day: number): void {
    const s = this.s;
    const L = s.ledger;
    // custos fixos diários
    let leases = 0;
    for (const ac of s.fleet) if (ac.ownership === "lease") leases += ac.leaseMonthly / 30;
    const seats = s.fleet.reduce((a, ac) => a + AIRCRAFT_BY_ID[ac.model].game.seats, 0);
    const staff = 3000 + 450 * s.fleet.length + 4 * seats;
    let stations = 0;
    for (const [iata, st] of Object.entries(s.stations)) stations += stationDailyCost(AIRPORT_BY_IATA[iata], st.hub, s.upgrades);
    let interest = 0;
    for (const l of s.loans) interest += (l.principal * l.rate) / 365;
    if (s.cash < 0) interest += -s.cash * 0.0008;
    L.leases += leases;
    L.staff += staff;
    L.stations += stations;
    L.interest += interest;
    s.cash -= leases + staff + stations + interest;
    // registros
    const value = this.companyValue();
    s.history.days.push({ ...L, day, cash: s.cash, value, fuelPrice: s.fuelPrice });
    if (s.history.days.length > 400) s.history.days.splice(0, s.history.days.length - 400);
    const profit = ledgerRevenue(L) - ledgerCosts(L);
    s.stats.bestDayProfit = Math.max(s.stats.bestDayProfit, profit);
    const ML = s.monthLedger;
    for (const k of Object.keys(L) as (keyof Ledger)[]) ML[k] += L[k];
    s.ledger = emptyLedger();
    // rotas: histórico de 14 dias e alerta de prejuízo
    for (const r of s.routes) {
      r.days.push(r.today);
      if (r.days.length > 14) r.days.shift();
      r.today = emptyDay();
      const last3 = r.days.slice(-3);
      const p3 = last3.reduce((a, d) => a + d.revenue - d.cost, 0);
      const age = s.time - r.createdAt;
      if (p3 < 0 && last3.length === 3 && age > 3 * MIN_PER_DAY) {
        r.lossDays++;
        if (!r.warnedLoss) {
          r.warnedLoss = true;
          this.notify("loss", `Rota ${r.a}–${r.b} no prejuízo`, `Nos últimos 3 dias a rota perdeu ${fmtUsd(-p3)}. Tente ajustar tarifa e frequência, trocar o avião ou cancelar a rota.`, { type: "route", id: r.id });
        }
      } else if (p3 > 0) {
        r.lossDays = 0;
        r.warnedLoss = false;
      }
    }
    // concorrentes
    compDaily(s, this.market, (k) => this.playerFreq(k));
    const date = gameDate(s.time);
    if ((day + 1) % 7 === 0) this.weekly();
    if (date.getUTCDate() === 1) this.monthly(date);
    // combustível: passeio aleatório que volta à média
    const target = BASE_FUEL_PRICE * this.eventFuel();
    s.fuelPrice = Math.max(0.45, Math.min(1.5, s.fuelPrice + (target - s.fuelPrice) * 0.05 + (rand(s) - 0.5) * 0.024));
    // reputação
    const rt = this.reputationTarget().total;
    s.reputation += (rt - s.reputation) * 0.08;
    for (const ac of s.fleet) ac.delayed = Math.max(0, ac.delayed - 0.15);
    // eventos expiram
    const ended = s.events.filter((e) => e.until <= s.time);
    if (ended.length) s.events = s.events.filter((e) => e.until > s.time);
    // mercado de usados
    if (s.time >= s.usedRefreshAt) this.refreshUsedMarket();
    // aviões que agora cabem no caixa
    this.checkAffordable();
    // metas e conquistas
    this.checkProgress();
    // falência
    if (s.cash < -Math.max(8_000_000, value * 0.25)) {
      s.flags.bankruptWarn++;
      if (s.flags.bankruptWarn === 1 || s.flags.bankruptWarn % 10 === 0) {
        this.notify("finance", "Risco de falência", `O caixa está em ${fmtUsd(s.cash)}. Venda aviões, cancele rotas no prejuízo ou faça um empréstimo. Após 60 dias nessa situação a companhia quebra.`, { type: "screen", id: "finance" });
      }
      if (s.flags.bankruptWarn > 60) {
        s.flags.gameOver = true;
        s.speed = 0;
      }
    } else s.flags.bankruptWarn = 0;

    this.invalidate();
  }

  private eventFuel(): number {
    let m = 1;
    for (const e of this.s.events) if (e.kind === "fuel") m *= e.value;
    return m;
  }

  private weekly(): void {
    const s = this.s;
    const pm = new Map<string, { a: string; b: string; lf: number; share: number; routeId: string }>();
    for (const r of s.routes) {
      const seats = r.days.reduce((a, d) => a + d.seats, 0);
      const pax = r.days.reduce((a, d) => a + d.pax, 0);
      const acs = this.routeAircraft(r.id);
      let share = 0;
      if (acs.length) share = this.estimateFor(r, this.model(acs[0])).share;
      pm.set(marketKey(r.a, r.b), { a: r.a, b: r.b, lf: seats ? pax / seats : 0, share, routeId: r.id });
    }
    const news = compWeekly(s, pm);
    this.rebuildMarket();
    for (const n of news.slice(0, 4)) this.notify("competitor", n.title, n.body, n.route ? { type: "route", id: n.route } : undefined);
  }

  private monthly(date: Date): void {
    const s = this.s;
    const prev = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() - 1, 1));
    const key = `${prev.getUTCFullYear()}-${String(prev.getUTCMonth() + 1).padStart(2, "0")}`;
    s.history.months.push({ ...s.monthLedger, key, cash: s.cash, value: this.companyValue() });
    if (s.history.months.length > 120) s.history.months.shift();
    s.monthLedger = emptyLedger();
    compMonthly(s);
    // eventos de mercado
    if (rand(s) < 0.45) this.randomEvent();
  }

  private randomEvent(): void {
    const s = this.s;
    const r = rand(s);
    const until = s.time + randInt(s, 10, 30) * MIN_PER_DAY;
    const id = `ev${s.time}`;
    if (r < 0.3) {
      const up = rand(s) < 0.55;
      const v = up ? 1.25 + rand(s) * 0.2 : 0.75 + rand(s) * 0.1;
      s.events.push({ id, kind: "fuel", value: v, until, title: up ? "Alta do petróleo" : "Queda do petróleo", body: up ? "Tensões no mercado de petróleo elevam o querosene de aviação." : "Oferta abundante derruba o preço do querosene de aviação." });
      this.notify("event", up ? "Alta do petróleo" : "Queda do petróleo", `O preço do combustível tende a ${up ? "subir" : "cair"} cerca de ${Math.round(Math.abs(v - 1) * 100)}% nas próximas semanas.`, { type: "screen", id: "finance" });
    } else if (r < 0.7) {
      const countries = Array.from(new Set(s.routes.flatMap((x) => [AIRPORT_BY_IATA[x.a].country, AIRPORT_BY_IATA[x.b].country])));
      const scope = countries.length ? countries[Math.floor(rand(s) * countries.length)] : s.id.country;
      const boom = rand(s) < 0.65;
      const v = boom ? 1.15 + rand(s) * 0.15 : 0.8 + rand(s) * 0.08;
      const name = countryName(scope);
      s.events.push({ id, kind: "demand", value: v, until, scope, title: boom ? `Alta temporada: ${name}` : `Demanda fraca: ${name}`, body: "" });
      this.notify("event", boom ? `Alta temporada: ${name}` : `Demanda fraca: ${name}`, boom ? `Feriados e eventos aumentam a procura por voos em ${name} (+${Math.round((v - 1) * 100)}%).` : `A economia desacelerou e a procura por voos em ${name} caiu ${Math.round((1 - v) * 100)}%.`);
    } else {
      const v = 1.12;
      s.events.push({ id, kind: "fees", value: v, until, title: "Reajuste de taxas aeroportuárias", body: "" });
      this.notify("event", "Reajuste de taxas aeroportuárias", "As tarifas de pouso e navegação subiram 12% temporariamente.", { type: "screen", id: "finance" });
    }
  }

  private checkAffordable(): void {
    const s = this.s;
    for (const m of AIRCRAFT) {
      if (m.game.level > s.level || !m.game.priceNew) continue;
      const can = s.cash >= m.game.priceNew;
      if (can && !s.flags.affordable[m.id]) {
        s.flags.affordable[m.id] = true;
        this.notify("afford", `Agora você pode comprar um ${m.name}`, `Seu caixa já cobre o preço de um ${m.name} novo (${fmtUsd(m.game.priceNew)}).`, { type: "screen", id: "shop" });
      } else if (!can && s.cash < m.game.priceNew * 0.7) s.flags.affordable[m.id] = false;
    }
  }

  checkProgress(): void {
    const s = this.s;
    const ctx = this.goalCtx();
    let guard = 0;
    while (s.goal < GOALS.length && guard++ < 5) {
      const g = GOALS[s.goal];
      const [v, max] = g.progress(s, ctx);
      if (v < max) break;
      s.cash += g.reward;
      s.ledger.bonus += g.reward; // prêmio entra como receita extraordinária
      s.goal++;
      this.notify("goal", `Meta cumprida: ${g.title}`, `Prêmio: ${fmtUsd(g.reward)} e ${g.xp.toLocaleString("pt-BR")} XP.`, { type: "screen", id: "overview" });
      this.gainXp(g.xp);
    }
    for (const a of ACHIEVEMENTS) {
      if (s.achievements[a.id]) continue;
      if (a.test(s, ctx)) {
        s.achievements[a.id] = s.time;
        this.notify("achievement", `Conquista: ${a.title}`, a.desc, { type: "screen", id: "stats" });
      }
    }
    s.stats.peakFleet = Math.max(s.stats.peakFleet, s.fleet.length);
    for (const ac of s.fleet) if (!s.stats.modelsOwned.includes(ac.model)) s.stats.modelsOwned.push(ac.model);
  }

  // ───────────────────────── notificações ─────────────────────────
  notify(kind: NoticeKind, title: string, body: string, target?: Notice["target"], quiet = false): void {
    const n: Notice = { id: ++this.s.seq.notice, at: this.s.time, kind, title, body, read: false, target };
    this.s.notices.push(n);
    if (this.s.notices.length > 120) this.s.notices.splice(0, this.s.notices.length - 120);
    if (!quiet || this.s.settings.notifyArrivals) for (const l of this.toastListeners) l(n);
  }

  markAllRead(): void {
    for (const n of this.s.notices) n.read = true;
    this.emit();
  }

  // ───────────────────────── frota ─────────────────────────
  private nextReg(): string {
    const used = new Set(this.s.fleet.map((a) => a.reg));
    let reg = "";
    for (let i = 0; i < 50; i++) {
      reg = makeRegistration(this.s.id.country, ++this.s.seq.reg, this.s.id.code);
      if (!used.has(reg)) break;
    }
    return reg;
  }

  addAircraft(modelId: string, ownership: "own" | "lease", buildYear: number, price: number, lease: number, condition = 100, hours = 0): Aircraft {
    const ac: Aircraft = {
      id: `ac${++this.s.seq.aircraft}`,
      model: modelId,
      reg: this.nextReg(),
      nick: "",
      ownership,
      buildYear,
      acquiredAt: this.s.time,
      price,
      leaseMonthly: lease,
      condition,
      hours,
      cycles: Math.round(hours / 1.6),
      location: this.s.id.base,
      routeId: null,
      phase: "ground",
      nextAt: Infinity,
      flight: null,
      autoMaint: true,
      maintCount: 0,
      lifeRevenue: 0,
      lifeCost: 0,
      lifePax: 0,
      lifeFlights: 0,
      warnedMaint: false,
      maintPending: false,
      delayed: 0,
    };
    this.s.fleet.push(ac);
    if (!this.s.stats.modelsOwned.includes(modelId)) this.s.stats.modelsOwned.push(modelId);
    this.invalidate();
    return ac;
  }

  canBuyModel(modelId: string): RouteCheck {
    const m = AIRCRAFT_BY_ID[modelId];
    const reasons: string[] = [];
    if (m.game.level > this.s.level) reasons.push(`Liberado no nível ${m.game.level}.`);
    return { ok: !reasons.length, reasons };
  }

  buyNew(modelId: string, mode: "buy" | "lease"): Result {
    const m = AIRCRAFT_BY_ID[modelId];
    const chk = this.canBuyModel(modelId);
    if (!chk.ok) return fail(chk.reasons[0]);
    if (mode === "buy") {
      if (!m.game.priceNew) return fail("Este modelo não é mais fabricado: procure aeronaves usadas.");
      if (this.s.cash < m.game.priceNew) return fail("Caixa insuficiente para a compra à vista.");
      this.s.cash -= m.game.priceNew;
      const ac = this.addAircraft(modelId, "own", this.year(), m.game.priceNew, 0);
      this.notify("info", `${m.name} entregue`, `Matrícula ${ac.reg}. Ele está em ${AIRPORT_BY_IATA[ac.location].city}, pronto para ser designado a uma rota.`, { type: "aircraft", id: ac.id });
      this.afterChange();
      return { ok: true, id: ac.id };
    }
    if (!m.game.priceNew) return fail("Sem leasing de aeronaves novas para este modelo: procure usadas.");
    const deposit = m.game.leaseNew * 2;
    if (this.s.cash < deposit) return fail(`O leasing exige um depósito de 2 meses (${fmtUsd(deposit)}).`);
    this.s.cash -= deposit;
    this.s.ledger.leases += deposit;
    const ac = this.addAircraft(modelId, "lease", this.year(), 0, m.game.leaseNew);
    this.notify("info", `${m.name} em leasing entregue`, `Matrícula ${ac.reg}. Aluguel de ${fmtUsd(m.game.leaseNew)} por mês.`, { type: "aircraft", id: ac.id });
    this.afterChange();
    return { ok: true, id: ac.id };
  }

  refreshUsedMarket(): void {
    const s = this.s;
    const year = this.year();
    const sellers = ["Arrendadora Atlas", "Skyline Leasing", "Aerocapital", "Nimbus Aviation", "Horizon Asset Partners", "Companhia em reestruturação"];
    const offers: UsedOffer[] = [];
    for (const m of AIRCRAFT) {
      if (!m.game.usedMaxAge) continue;
      const maxAge = Math.min(m.game.usedMaxAge, year - m.game.firstYear);
      if (maxAge < 1) continue;
      const n = m.game.level <= s.level + 1 ? randInt(s, 1, 3) : 1;
      for (let i = 0; i < n; i++) {
        const age = randInt(s, 1, maxAge);
        const cond = randInt(s, 58, 94);
        const buildYear = year - age;
        const price = Math.round(aircraftValue(m.id, buildYear, year, cond) * (0.9 + rand(s) * 0.15) / 10_000) * 10_000;
        const perYear = m.category === "longo" ? 4200 : m.family === "turboprop" ? 2300 : 3000;
        offers.push({ id: `of${++s.seq.offer}`, model: m.id, buildYear, condition: cond, hours: Math.round(age * perYear * (0.8 + rand(s) * 0.4)), price, lease: usedLease(price), seller: sellers[Math.floor(rand(s) * sellers.length)] });
      }
    }
    s.used = offers;
    s.usedRefreshAt = s.time + 7 * MIN_PER_DAY;
  }

  buyUsed(offerId: string, mode: "buy" | "lease"): Result {
    const s = this.s;
    const o = s.used.find((x) => x.id === offerId);
    if (!o) return fail("Oferta não está mais disponível.");
    const chk = this.canBuyModel(o.model);
    if (!chk.ok) return fail(chk.reasons[0]);
    const m = AIRCRAFT_BY_ID[o.model];
    if (mode === "buy") {
      if (s.cash < o.price) return fail("Caixa insuficiente.");
      s.cash -= o.price;
      const ac = this.addAircraft(o.model, "own", o.buildYear, o.price, 0, o.condition, o.hours);
      s.used = s.used.filter((x) => x !== o);
      this.notify("info", `${m.name} usado comprado`, `Matrícula ${ac.reg}, fabricado em ${o.buildYear}.`, { type: "aircraft", id: ac.id });
      this.afterChange();
      return { ok: true, id: ac.id };
    }
    const deposit = o.lease * 2;
    if (s.cash < deposit) return fail(`O leasing exige um depósito de 2 meses (${fmtUsd(deposit)}).`);
    s.cash -= deposit;
    s.ledger.leases += deposit;
    const ac = this.addAircraft(o.model, "lease", o.buildYear, 0, o.lease, o.condition, o.hours);
    s.used = s.used.filter((x) => x !== o);
    this.notify("info", `${m.name} usado em leasing`, `Matrícula ${ac.reg}. Aluguel de ${fmtUsd(o.lease)} por mês.`, { type: "aircraft", id: ac.id });
    this.afterChange();
    return { ok: true, id: ac.id };
  }

  /** Valor recebido ao vender (próprio) ou multa ao devolver (leasing). */
  disposeQuote(ac: Aircraft): { amount: number; label: string } {
    if (ac.ownership === "own") return { amount: Math.round(this.valueOf(ac) * 0.95), label: "Valor de venda" };
    return { amount: -ac.leaseMonthly * 2, label: "Multa de devolução (2 meses)" };
  }

  dispose(acId: string): Result {
    const s = this.s;
    const ac = s.fleet.find((a) => a.id === acId);
    if (!ac) return fail("Aeronave não encontrada.");
    if (ac.phase === "air") return fail("Aguarde o pouso para vender ou devolver a aeronave.");
    if (s.fleet.length === 1) return fail("Você não pode ficar sem aeronaves.");
    const q = this.disposeQuote(ac);
    s.cash += q.amount;
    if (q.amount < 0) s.ledger.leases += -q.amount;
    s.fleet = s.fleet.filter((a) => a !== ac);
    this.notify("info", ac.ownership === "own" ? `${ac.reg} vendido` : `${ac.reg} devolvido`, `${q.label}: ${fmtUsd(Math.abs(q.amount))}.`);
    this.afterChange();
    return { ok: true };
  }

  assign(acId: string, routeId: string | null): Result {
    const s = this.s;
    const ac = s.fleet.find((a) => a.id === acId);
    if (!ac) return fail("Aeronave não encontrada.");
    if (routeId) {
      const r = this.routeById(routeId);
      if (!r) return fail("Rota não encontrada.");
      const chk = this.checkModel(ac.model, r.a, r.b);
      if (!chk.ok) return fail(chk.reasons[0]);
    }
    ac.routeId = routeId;
    if (ac.phase === "ground" && ac.nextAt === Infinity) ac.nextAt = s.time;
    if (ac.phase === "ground" && !routeId) ac.nextAt = Infinity;
    this.afterChange();
    return { ok: true };
  }

  requestMaintenance(acId: string): Result {
    const ac = this.s.fleet.find((a) => a.id === acId);
    if (!ac) return fail("Aeronave não encontrada.");
    if (ac.phase === "maint") return fail("A aeronave já está em manutenção.");
    if (ac.phase === "air") {
      ac.maintPending = true;
      this.emit();
      return { ok: true };
    }
    this.startMaint(ac, this.s.time);
    this.afterChange();
    return { ok: true };
  }

  setAutoMaint(acId: string, v: boolean): void {
    const ac = this.s.fleet.find((a) => a.id === acId);
    if (ac) ac.autoMaint = v;
    this.emit();
  }

  rename(acId: string, nick: string): void {
    const ac = this.s.fleet.find((a) => a.id === acId);
    if (ac) ac.nick = nick.slice(0, 24);
    this.emit();
  }

  // ───────────────────────── rotas e estações ─────────────────────────
  stationsNeeded(a: string, b: string): { iata: string; cost: number }[] {
    return [a, b].filter((x) => !this.s.stations[x]).map((x) => ({ iata: x, cost: stationOpenCost(AIRPORT_BY_IATA[x], this.s.id.country) }));
  }

  openStation(iata: string): Result {
    if (this.s.stations[iata]) return fail("Estação já aberta.");
    const cost = stationOpenCost(AIRPORT_BY_IATA[iata], this.s.id.country);
    if (this.s.cash < cost) return fail(`Abrir a estação custa ${fmtUsd(cost)}.`);
    this.s.cash -= cost;
    this.s.ledger.other += cost;
    this.s.stations[iata] = { opened: this.s.time, hub: false };
    this.afterChange();
    return { ok: true };
  }

  closeStation(iata: string): Result {
    if (iata === this.s.id.base) return fail("A base principal não pode ser fechada.");
    if (this.s.routes.some((r) => r.a === iata || r.b === iata)) return fail("Cancele antes as rotas que usam este aeroporto.");
    if (this.s.fleet.some((a) => a.location === iata && a.phase !== "air" && !a.routeId)) return fail("Há aeronaves paradas neste aeroporto. Designe-as a uma rota primeiro.");
    delete this.s.stations[iata];
    this.afterChange();
    return { ok: true };
  }

  makeHub(iata: string): Result {
    const st = this.s.stations[iata];
    const ap = AIRPORT_BY_IATA[iata];
    if (!st) return fail("Abra uma estação antes.");
    if (st.hub) return fail("Já é um hub.");
    if (ap.size < 2) return fail("Hubs exigem aeroporto de porte médio ou maior.");
    const hubs = Object.values(this.s.stations).filter((x) => x.hub).length;
    if (hubs >= this.hubLimit()) return fail(`Seu nível permite ${this.hubLimit()} hub(s). Suba de nível para ter mais.`);
    const cost = hubCost(ap);
    if (this.s.cash < cost) return fail(`Construir o hub custa ${fmtUsd(cost)}.`);
    this.s.cash -= cost;
    this.s.ledger.other += cost;
    st.hub = true;
    this.notify("info", `Hub inaugurado em ${ap.city}`, "Rotas que passam por este hub ganham demanda extra (conexões), que cresce com o número de rotas no hub.", { type: "airport", id: iata });
    this.afterChange();
    return { ok: true };
  }

  createRoute(a: string, b: string, acIds: string[], freq: number, fareMult: number): Result {
    const s = this.s;
    const chk = this.checkRoute(a, b);
    if (!chk.ok) return fail(chk.reasons[0]);
    if (!acIds.length) return fail("Escolha pelo menos uma aeronave para a rota.");
    for (const id of acIds) {
      const ac = s.fleet.find((x) => x.id === id);
      if (!ac) return fail("Aeronave não encontrada.");
      const mc = this.checkModel(ac.model, a, b);
      if (!mc.ok) return fail(`${ac.reg}: ${mc.reasons[0]}`);
    }
    const need = this.stationsNeeded(a, b);
    const total = need.reduce((x, n) => x + n.cost, 0);
    if (s.cash < total) return fail(`Você precisa de ${fmtUsd(total)} para abrir as estações desta rota.`);
    for (const n of need) {
      s.cash -= n.cost;
      s.ledger.other += n.cost;
      s.stations[n.iata] = { opened: s.time, hub: false };
    }
    const num = 100 + (++s.seq.route) * 2;
    const r: Route = {
      id: `r${s.seq.route}`, a, b, dist: dist(a, b), num, freq: Math.max(0.5, freq), fareMult: clampFare(fareMult), createdAt: s.time,
      life: emptyDay(), today: emptyDay(), days: [], lossDays: 0, warnedLoss: false,
    };
    s.routes.push(r);
    for (const id of acIds) {
      const ac = s.fleet.find((x) => x.id === id)!;
      ac.routeId = r.id;
      if (ac.phase === "ground" && ac.nextAt === Infinity) ac.nextAt = s.time;
    }
    const A = AIRPORT_BY_IATA[a], B = AIRPORT_BY_IATA[b];
    this.notify("info", `Rota inaugurada: ${A.city} ⇄ ${B.city}`, `Voos ${s.id.code}${num}/${s.id.code}${num + 1} · ${r.dist.toLocaleString("pt-BR")} km · ${routeTier(A, B, r.dist) === "intercontinental" ? "intercontinental" : "boa viagem!"}`, { type: "route", id: r.id });
    this.afterChange();
    return { ok: true, id: r.id };
  }

  updateRoute(id: string, patch: { freq?: number; fareMult?: number }): void {
    const r = this.routeById(id);
    if (!r) return;
    if (patch.freq !== undefined) r.freq = Math.max(0.5, Math.min(60, patch.freq));
    if (patch.fareMult !== undefined) r.fareMult = clampFare(patch.fareMult);
    this.afterChange();
  }

  deleteRoute(id: string): Result {
    const r = this.routeById(id);
    if (!r) return fail("Rota não encontrada.");
    for (const ac of this.routeAircraft(id)) {
      ac.routeId = null;
      if (ac.phase === "ground") ac.nextAt = Infinity;
    }
    this.s.routes = this.s.routes.filter((x) => x !== r);
    this.notify("info", `Rota ${r.a}–${r.b} cancelada`, "As aeronaves ficaram livres para outras rotas.");
    this.afterChange();
    return { ok: true };
  }

  // ───────────────────────── melhorias e finanças ─────────────────────────
  buyUpgrade(id: UpgradeId): Result {
    const def = UPGRADE_BY_ID[id];
    const lvl = this.s.upgrades[id];
    if (lvl >= def.maxLevel) return fail("Nível máximo.");
    if (this.s.level < def.minCompanyLevel) return fail(`Disponível a partir do nível ${def.minCompanyLevel}.`);
    const cost = def.cost(lvl + 1);
    if (this.s.cash < cost) return fail(`Custa ${fmtUsd(cost)}.`);
    this.s.cash -= cost;
    this.s.ledger.other += cost;
    this.s.upgrades[id] = lvl + 1;
    this.notify("info", `${def.name}: nível ${lvl + 1}`, def.effect(lvl + 1));
    this.afterChange();
    return { ok: true };
  }

  loanLimit(): number {
    return Math.max(0, Math.max(4_000_000, this.companyValue() * 0.5) - this.debt());
  }

  loanRate(): number {
    const v = Math.max(1, this.companyValue());
    return 0.065 + Math.min(0.08, (this.debt() / v) * 0.1);
  }

  takeLoan(amount: number): Result {
    amount = Math.round(amount);
    if (amount <= 0) return fail("Valor inválido.");
    if (amount > this.loanLimit()) return fail(`O banco libera no máximo ${fmtUsd(this.loanLimit())}.`);
    const rate = this.loanRate();
    this.s.loans.push({ id: `l${++this.s.seq.loan}`, principal: amount, rate, takenAt: this.s.time });
    this.s.cash += amount;
    this.notify("finance", "Empréstimo aprovado", `${fmtUsd(amount)} a ${(rate * 100).toFixed(1)}% ao ano. Os juros são cobrados todo dia; quite quando quiser.`, { type: "screen", id: "finance" });
    this.afterChange();
    return { ok: true };
  }

  repayLoan(id: string, amount?: number): Result {
    const l = this.s.loans.find((x) => x.id === id);
    if (!l) return fail("Empréstimo não encontrado.");
    const pay = Math.min(l.principal, amount ?? l.principal);
    if (this.s.cash < pay) return fail("Caixa insuficiente.");
    this.s.cash -= pay;
    l.principal -= pay;
    if (l.principal <= 1) this.s.loans = this.s.loans.filter((x) => x !== l);
    this.afterChange();
    return { ok: true };
  }

  setSettings(patch: Partial<GameState["settings"]>): void {
    Object.assign(this.s.settings, patch);
    this.emit();
  }

  afterChange(): void {
    this.invalidate();
    this.checkProgress();
    this.emit();
  }

  levelInfo() {
    const lv = levelFor(this.s.xp);
    const next = LEVELS.find((l) => l.level === lv.level + 1) ?? null;
    return { lv, next, progress: next ? (this.s.xp - lv.xp) / (next.xp - lv.xp) : 1 };
  }
}

function aircraftNeededFor(r: { a: string; b: string; model: string; freq: number }): number {
  const m = AIRCRAFT_BY_ID[r.model];
  const km = dist(r.a, r.b);
  const cycle = 2 * (blockMinutes(km, m) + m.game.turnMin);
  return Math.max(1, Math.ceil((r.freq * cycle) / 1440));
}

function clampFare(v: number): number {
  return Math.max(0.6, Math.min(1.8, v));
}

export function fmtUsd(v: number): string {
  const abs = Math.abs(v);
  const sign = v < 0 ? "−" : "";
  if (abs >= 1e9) return `${sign}US$ ${(abs / 1e9).toFixed(2).replace(".", ",")} bi`;
  if (abs >= 1e6) return `${sign}US$ ${(abs / 1e6).toFixed(abs >= 1e8 ? 0 : 1).replace(".", ",")} mi`;
  if (abs >= 1e4) return `${sign}US$ ${Math.round(abs / 1e3).toLocaleString("pt-BR")} mil`;
  return `${sign}US$ ${Math.round(abs).toLocaleString("pt-BR")}`;
}
