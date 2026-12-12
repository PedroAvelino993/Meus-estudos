import { AlertTriangle, Bell, CircleDollarSign, Flag, Globe2, Info, PlaneLanding, Sparkles, Swords, TrendingDown, Trophy, Wrench, type LucideIcon } from "lucide-react";
import { AIRPORT_BY_IATA, countryName, type Airport } from "../data/airports";
import type { Result } from "../engine/engine";
import type { NoticeKind, Route } from "../engine/types";

/** Emoji da bandeira a partir do código ISO de 2 letras. */
export function flag(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return "🏳️";
  return String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

export function apName(iata: string): string {
  const a = AIRPORT_BY_IATA[iata];
  return a ? a.city : iata;
}

export function apFull(a: Airport): string {
  return `${a.city} (${a.iata}) · ${countryName(a.country)}`;
}

export const NOTICE_ICON: Record<NoticeKind, LucideIcon> = {
  arrival: PlaneLanding,
  loss: TrendingDown,
  maint: Wrench,
  goal: Flag,
  afford: CircleDollarSign,
  region: Globe2,
  level: Sparkles,
  achievement: Trophy,
  competitor: Swords,
  finance: AlertTriangle,
  event: Bell,
  info: Info,
};

export const NOTICE_TONE: Record<NoticeKind, string> = {
  arrival: "text-cyan-300",
  loss: "text-red-300",
  maint: "text-amber-300",
  goal: "text-emerald-300",
  afford: "text-emerald-300",
  region: "text-violet-300",
  level: "text-cyan-300",
  achievement: "text-amber-300",
  competitor: "text-pink-300",
  finance: "text-red-300",
  event: "text-sky-300",
  info: "text-ink-300",
};

export interface RouteAgg {
  days: number;
  pax: number;
  seats: number;
  flights: number;
  revenue: number;
  cost: number;
  profit: number;
  lf: number;
  profitDay: number;
  paxDay: number;
}

/** Agregado dos últimos N dias completos da rota (sem o dia em andamento). */
export function routeAgg(r: Route, n = 7): RouteAgg {
  const d = r.days.slice(-n);
  const days = d.length;
  const pax = d.reduce((a, x) => a + x.pax, 0);
  const seats = d.reduce((a, x) => a + x.seats, 0);
  const flights = d.reduce((a, x) => a + x.flights, 0);
  const revenue = d.reduce((a, x) => a + x.revenue, 0);
  const cost = d.reduce((a, x) => a + x.cost, 0);
  return {
    days,
    pax,
    seats,
    flights,
    revenue,
    cost,
    profit: revenue - cost,
    lf: seats ? pax / seats : 0,
    profitDay: days ? (revenue - cost) / days : 0,
    paxDay: days ? pax / days : 0,
  };
}

export function failMsg(r: Result): string {
  return r.error ?? "Não foi possível concluir a ação.";
}
