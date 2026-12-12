import type { UpgradeId } from "../data/upgrades";

export type Speed = 0 | 1 | 2 | 5 | 10;
export type Currency = "USD" | "BRL";

export interface Identity {
  name: string;
  code: string; // sigla (2–3 letras)
  color1: string;
  color2: string;
  logo: number; // índice do emblema
  base: string; // IATA
  country: string;
}

export interface FlightInfo {
  no: string;
  from: string;
  to: string;
  dep: number;
  arr: number;
  pax: number;
  seats: number;
  fare: number;
  ferry: boolean;
  revenue: number;
  cargoRevenue: number;
  costs: CostBreakdown;
}

export interface CostBreakdown {
  fuel: number;
  crew: number;
  maint: number;
  fees: number;
}

export type AcPhase = "ground" | "air" | "maint";

export interface Aircraft {
  id: string;
  model: string;
  reg: string;
  nick: string;
  ownership: "own" | "lease";
  buildYear: number;
  acquiredAt: number;
  price: number; // pago (0 para leasing)
  leaseMonthly: number;
  condition: number; // 0–100
  hours: number;
  cycles: number;
  location: string;
  routeId: string | null;
  phase: AcPhase;
  nextAt: number;
  flight: FlightInfo | null;
  autoMaint: boolean;
  maintCount: number;
  lifeRevenue: number;
  lifeCost: number;
  lifePax: number;
  lifeFlights: number;
  warnedMaint: boolean;
  maintPending: boolean;
  delayed: number;
}

export interface DayStat {
  pax: number;
  seats: number;
  flights: number;
  revenue: number;
  cost: number;
}

export interface Route {
  id: string;
  a: string;
  b: string;
  dist: number;
  num: number; // número base do voo
  freq: number; // ida e volta por dia desejadas
  fareMult: number;
  createdAt: number;
  life: DayStat;
  today: DayStat;
  days: DayStat[]; // últimos 14 dias
  lossDays: number;
  warnedLoss: boolean;
}

export interface Station {
  opened: number;
  hub: boolean;
}

export interface Loan {
  id: string;
  principal: number;
  rate: number; // ao ano
  takenAt: number;
}

export interface Ledger {
  ticket: number;
  cargo: number;
  fuel: number;
  crew: number;
  maint: number;
  fees: number;
  leases: number;
  staff: number;
  stations: number;
  interest: number;
  other: number;
  bonus: number;
  pax: number;
  flights: number;
  seats: number;
  km: number;
}

export interface DayRecord extends Ledger {
  day: number;
  cash: number;
  value: number;
  fuelPrice: number;
}

export interface MonthRecord extends Ledger {
  key: string; // AAAA-MM
  cash: number;
  value: number;
}

export interface CompRoute {
  a: string;
  b: string;
  model: string;
  freq: number;
  fareMult: number;
  since: number;
  lossWeeks: number;
  paxDay: number;
  profitDay: number;
  phase: number; // deslocamento da animação
}

export interface Competitor {
  id: string;
  name: string;
  code: string;
  color: string;
  hub: string;
  country: string;
  aggression: number;
  reputation: number;
  motto: string;
  cash: number;
  routes: CompRoute[];
  paxToday: number;
  paxMonth: number;
  paxTotal: number;
  profitMonth: number;
  revenueMonth: number;
  lastMonthProfit: number;
  lastMonthPax: number;
  techLevel: number;
  value: number;
}

export type NoticeKind =
  | "arrival"
  | "loss"
  | "maint"
  | "goal"
  | "afford"
  | "region"
  | "level"
  | "achievement"
  | "competitor"
  | "finance"
  | "event"
  | "info";

export interface Notice {
  id: number;
  at: number;
  kind: NoticeKind;
  title: string;
  body: string;
  read: boolean;
  target?: { type: "aircraft" | "route" | "airport" | "screen"; id: string };
}

export interface FlightRecord {
  no: string;
  reg: string;
  model: string;
  from: string;
  to: string;
  dep: number;
  arr: number;
  pax: number;
  seats: number;
  revenue: number;
  cost: number;
  ferry: boolean;
}

export interface UsedOffer {
  id: string;
  model: string;
  buildYear: number;
  condition: number;
  hours: number;
  price: number;
  lease: number;
  seller: string;
}

export interface MarketEvent {
  id: string;
  title: string;
  body: string;
  until: number;
  kind: "fuel" | "demand" | "fees";
  value: number;
  scope?: string; // país afetado
}

export interface Settings {
  currency: Currency;
  brlRate: number;
  notifyArrivals: boolean;
  showCompetitors: boolean;
  showAllAirports: boolean;
  showLabels: boolean;
}

export interface Stats {
  pax: number;
  flights: number;
  km: number;
  revenue: number;
  costs: number;
  fullFlights: number;
  maxRouteKm: number;
  airportsServed: string[];
  countriesServed: string[];
  continentsServed: string[];
  modelsOwned: string[];
  bestDayProfit: number;
  maintDone: number;
  peakFleet: number;
}

export interface GameState {
  version: number;
  createdAt: number; // timestamp real
  seed: number;
  rng: number;
  time: number; // minutos de jogo desde 1/1/2027 00:00
  speed: Speed;
  id: Identity;
  cash: number;
  loans: Loan[];
  xp: number;
  level: number;
  reputation: number;
  fuelPrice: number;
  fleet: Aircraft[];
  routes: Route[];
  stations: Record<string, Station>;
  upgrades: Record<UpgradeId, number>;
  competitors: Competitor[];
  ledger: Ledger;
  monthLedger: Ledger;
  history: { days: DayRecord[]; months: MonthRecord[] };
  stats: Stats;
  log: FlightRecord[];
  notices: Notice[];
  achievements: Record<string, number>;
  goal: number;
  settings: Settings;
  seq: { aircraft: number; route: number; notice: number; reg: number; loan: number; offer: number };
  used: UsedOffer[];
  usedRefreshAt: number;
  events: MarketEvent[];
  flags: { affordable: Record<string, boolean>; reach: number; tutorial: number; bankruptWarn: number; gameOver: boolean };
}
