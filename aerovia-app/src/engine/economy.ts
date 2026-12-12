/**
 * Modelo econômico do jogo (estimativas de balanceamento, não dados reais de mercado).
 * Funções puras: usadas pela simulação, pelo planejador de rotas e pelos testes.
 */
import { AIRCRAFT_BY_ID, type AircraftModel } from "../data/aircraft";
import { AIRPORT_BY_IATA, type Airport } from "../data/airports";
import type { UpgradeId } from "../data/upgrades";
import { distanceKm } from "./geo";

export const START_DATE = Date.UTC(2027, 0, 1, 0, 0, 0);
export const MIN_PER_DAY = 1440;
/** 1x = 10 minutos de jogo por segundo real. */
export const GAME_MIN_PER_SEC = 10;
export const BASE_FUEL_PRICE = 0.8; // US$/kg (≈ US$ 2,40/galão)

export type Upg = Record<UpgradeId, number>;

export function dist(a: string, b: string): number {
  const A = AIRPORT_BY_IATA[a], B = AIRPORT_BY_IATA[b];
  return Math.round(distanceKm(A.lat, A.lon, B.lat, B.lon));
}

/** Tempo de bloco (min): táxi + subida/descida + cruzeiro com fator de rota de 5%. */
export function blockMinutes(km: number, m: AircraftModel): number {
  const overhead = m.family === "turboprop" ? 18 : m.family === "superjumbo" ? 32 : m.family === "widebody" ? 30 : 24;
  return Math.round(overhead + (km * 1.05) / m.game.cruiseKmh * 60);
}

export function turnMinutes(m: AircraftModel, upg: Upg): number {
  return Math.round(m.game.turnMin * (1 - 0.08 * upg.ops));
}

/** Tarifa média de referência (US$, só ida) em função da distância. */
export function baseFare(km: number, international: boolean): number {
  const f = 32 + 0.12 * Math.min(km, 1500) + 0.07 * Math.max(0, km - 1500);
  return f * (international ? 1.1 : 1);
}

/** Fator de demanda pela distância: muito curto perde para carro/ônibus, muito longo tem menos viajantes. */
export function distanceFactor(km: number): number {
  if (km < 120) return 0.15;
  if (km < 300) return 0.35 + ((km - 120) / 180) * 0.6;
  if (km <= 1200) return 1;
  if (km <= 4000) return 1 - ((km - 1200) / 2800) * 0.45;
  if (km <= 9000) return 0.55 - ((km - 4000) / 5000) * 0.25;
  return Math.max(0.2, 0.3 - ((km - 9000) / 8000) * 0.1);
}

export type Tier = "curta" | "media" | "internacional" | "intercontinental";

export function routeTier(a: Airport, b: Airport, km: number): Tier {
  if (a.continent !== b.continent) return "intercontinental";
  if (a.country !== b.country) return "internacional";
  return km < 1000 ? "curta" : "media";
}

export const TIER_LABEL: Record<Tier, string> = {
  curta: "Curta (regional)",
  media: "Média (nacional)",
  internacional: "Internacional",
  intercontinental: "Intercontinental",
};

/** Demanda de mercado (passageiros por dia, em cada sentido) entre dois aeroportos. */
export function marketDemand(a: Airport, b: Airport, km: number): number {
  const pa = a.pax / 1e6, pb = b.pax / 1e6;
  let border = 1;
  if (a.continent !== b.continent) border = 0.75;
  else if (a.country !== b.country) border = 0.7;
  return 52 * Math.sqrt(pa * pb) * distanceFactor(km) * border;
}

/** Cobertura de horários: com poucas frequências o mercado não é todo atendido. */
export function coverage(totalDailyFlights: number): number {
  return 1 - Math.exp(-totalDailyFlights / 2.5);
}

export interface Rival {
  freq: number; // voos por dia por sentido
  fareMult: number;
  reputation: number;
}

export function attractiveness(freq: number, fareMult: number, reputation: number, serviceLvl = 0): number {
  const priceSens = 1.8 * (1 - 0.04 * serviceLvl);
  return Math.pow(Math.max(freq, 0.01), 0.85) * Math.pow(fareMult, -priceSens) * (0.55 + reputation / 100);
}

export interface PaxEstimate {
  market: number; // demanda do mercado por dia/sentido
  share: number; // fatia do jogador
  perFlight: number; // demanda por voo
  loadFactor: number;
  pax: number;
  fare: number;
}

/**
 * Passageiros esperados por voo do jogador numa rota.
 * `playerFreq` = voos por dia em cada sentido.
 */
export function estimatePax(opts: {
  a: Airport;
  b: Airport;
  km: number;
  seats: number;
  playerFreq: number;
  fareMult: number;
  reputation: number;
  upg: Upg;
  rivals: Rival[];
  demandMult: number; // hubs, eventos, sazonalidade
}): PaxEstimate {
  const { a, b, km, seats, playerFreq, fareMult, reputation, upg, rivals, demandMult } = opts;
  const base = marketDemand(a, b, km) * demandMult * (1 + 0.05 * upg.marketing);
  const totalFreq = playerFreq + rivals.reduce((s, r) => s + r.freq, 0);
  const elasticity = 1.05 * (1 - 0.04 * upg.service);
  const market = base * coverage(totalFreq) * Math.pow(fareMult, -elasticity);
  const mine = attractiveness(playerFreq, fareMult, reputation, upg.service);
  const theirs = rivals.reduce((s, r) => s + attractiveness(r.freq, r.fareMult, r.reputation), 0);
  const share = mine / (mine + theirs || 1);
  const perFlight = playerFreq > 0 ? (market * share) / playerFreq : 0;
  const pax = Math.min(seats, perFlight);
  const intl = a.country !== b.country;
  return {
    market,
    share,
    perFlight,
    loadFactor: seats ? pax / seats : 0,
    pax,
    fare: baseFare(km, intl) * fareMult * (1 + 0.035 * upg.revenue),
  };
}

export interface FlightCost {
  fuel: number;
  crew: number;
  maint: number;
  fees: number;
  total: number;
  fuelKg: number;
}

export function flightCost(opts: {
  m: AircraftModel;
  km: number;
  pax: number;
  from: Airport;
  to: Airport;
  fuelPrice: number;
  upg: Upg;
  ageYears: number;
  feeMult?: number;
}): FlightCost {
  const { m, km, pax, from, to, fuelPrice, upg, ageYears } = opts;
  const block = blockMinutes(km, m) / 60;
  const fuelKg = (m.game.burnKgKm * km * (1 - 0.03 * upg.fuel) + m.game.ltoKg) * (1 + 0.004 * ageYears);
  const fuel = fuelKg * fuelPrice;
  const crew = m.game.crewHr * block * (1 - 0.05 * upg.crew);
  const maint = m.game.maintHr * block * (1 - 0.08 * upg.maint) * (1 + 0.025 * ageYears);
  const mtow = m.facts.mtowT.value;
  const sizeMult = (s: number) => 0.75 + 0.12 * s;
  const fees =
    (mtow * 6.5 * sizeMult(to.size) + pax * 5.5 * sizeMult(from.size) + km * 0.28 * Math.sqrt(mtow / 50)) *
    (1 - 0.07 * upg.airport) *
    (opts.feeMult ?? 1);
  return { fuel, crew, maint, fees, total: fuel + crew + maint + fees, fuelKg };
}

/** Custo de vendas e distribuição (comissões, reservas, cartões) sobre a receita de passagens. */
export const SALES_COST = 0.07;

export function cargoRevenue(m: AircraftModel, km: number, upg: Upg): number {
  const kg = m.game.cargoT * 1000 * 0.55;
  return kg * (0.18 + 0.00022 * km) * (1 + 0.25 * upg.cargo);
}

/** Valor de mercado de uma aeronave (estimativa do jogo). */
export function aircraftValue(modelId: string, buildYear: number, currentYear: number, condition: number): number {
  const m = AIRCRAFT_BY_ID[modelId];
  const base = m.game.priceNew ?? 230_000_000; // A380: referência fictícia, pois não há mais produção
  const age = Math.max(0, currentYear - buildYear);
  return base * Math.pow(0.93, age) * (0.8 + 0.2 * (condition / 100));
}

export function usedLease(price: number): number {
  return Math.round((price * 0.0075) / 1000) * 1000;
}

/** Custo para abrir uma estação (operação própria num aeroporto). */
export function stationOpenCost(a: Airport, home: string): number {
  const bySize = [60_000, 140_000, 320_000, 700_000, 1_400_000][a.size];
  return Math.round(bySize * (a.country === home ? 1 : 1.5));
}

/** Aluguel diário da estação (balcões, salas, equipe de solo). */
export function stationDailyCost(a: Airport, hub: boolean, upg: Upg): number {
  const bySize = [250, 500, 1000, 2000, 3600][a.size];
  return bySize * (hub ? 3 : 1) * (1 - 0.1 * upg.infra);
}

export function hubCost(a: Airport): number {
  return [1_500_000, 2_500_000, 4_000_000, 7_000_000, 12_000_000][a.size];
}

export function seasonFactor(time: number): number {
  const d = new Date(START_DATE + time * 60_000);
  const month = [1.1, 1.0, 0.95, 0.96, 0.95, 1.0, 1.12, 1.05, 0.93, 0.96, 0.97, 1.12][d.getUTCMonth()];
  const dow = [1.06, 0.98, 0.92, 0.93, 1.0, 1.08, 0.96][d.getUTCDay()];
  return month * dow;
}

export function gameDate(time: number): Date {
  return new Date(START_DATE + time * 60_000);
}

export function gameYear(time: number): number {
  return gameDate(time).getUTCFullYear();
}

export function maintDurationMin(m: AircraftModel, upg: Upg): number {
  const h = m.family === "turboprop" ? 8 : m.family === "regionaljet" ? 10 : m.family === "narrowbody" ? 14 : m.family === "widebody" ? 22 : 30;
  return Math.round(h * 60 * (1 - 0.12 * upg.infra));
}

/** Desgaste (pontos de condição) por voo: parte por ciclo (pouso/decolagem) e parte por hora de voo. */
export function wearPerFlight(m: AircraftModel, blockMin: number, upg: Upg, ageYears: number): number {
  void m;
  return (0.12 + (0.09 * blockMin) / 60) * (1 - 0.1 * upg.maint) * (1 + 0.02 * ageYears);
}
