import raw from "./airports.json";

/**
 * Aeroportos reais com voos regulares.
 * - Coordenadas, códigos IATA/ICAO, cidade e país: OurAirports (domínio público).
 * - Movimento anual de passageiros: infobox da Wikipédia (en) de cada aeroporto, com o ano.
 * - Quando a Wikipédia não traz o número, o aeroporto recebe uma estimativa (marcada como tal).
 */
export interface Airport {
  iata: string;
  icao: string;
  name: string;
  city: string;
  country: string; // ISO 3166-1 alfa-2
  continent: Continent;
  lat: number;
  lon: number;
  pax: number; // passageiros por ano
  paxYear: number | null;
  paxEstimated: boolean;
  wiki: string | null;
  size: number; // 0 = XP, 1 = P, 2 = M, 3 = G, 4 = XG
}

export type Continent = "AF" | "AN" | "AS" | "EU" | "NA" | "OC" | "SA";

interface Raw { i: string; c: string; n: string; m: string; k: string; t: string; y: number; x: number; p: number; py: number | null; e: number; w: string | null }

export function sizeOf(pax: number): number {
  if (pax >= 30_000_000) return 4;
  if (pax >= 10_000_000) return 3;
  if (pax >= 3_000_000) return 2;
  if (pax >= 1_000_000) return 1;
  return 0;
}

export const SIZE_LABEL = ["Muito pequeno", "Pequeno", "Médio", "Grande", "Muito grande"];
export const SIZE_SHORT = ["XP", "P", "M", "G", "XG"];

export const AIRPORTS: Airport[] = (raw as Raw[]).map((a) => ({
  iata: a.i,
  icao: a.c,
  name: a.n,
  city: a.m || a.n,
  country: a.k,
  continent: a.t as Continent,
  lat: a.y,
  lon: a.x,
  pax: a.p,
  paxYear: a.py,
  paxEstimated: a.e === 1,
  wiki: a.w,
  size: sizeOf(a.p),
}));

export const AIRPORT_BY_IATA: Record<string, Airport> = Object.fromEntries(AIRPORTS.map((a) => [a.iata, a]));

export const CONTINENT_LABEL: Record<Continent, string> = {
  AF: "África",
  AN: "Antártida",
  AS: "Ásia",
  EU: "Europa",
  NA: "América do Norte e Central",
  OC: "Oceania",
  SA: "América do Sul",
};

let regionNames: Intl.DisplayNames | null = null;
try {
  regionNames = new Intl.DisplayNames(["pt-BR"], { type: "region" });
} catch {
  regionNames = null;
}

export function countryName(code: string): string {
  if (code === "XK") return "Kosovo";
  try {
    return regionNames?.of(code) ?? code;
  } catch {
    return code;
  }
}

export function airportLabel(a: Airport): string {
  return `${a.city} (${a.iata})`;
}

export function wikiUrl(a: Airport): string | null {
  return a.wiki ? `https://en.wikipedia.org/wiki/${encodeURIComponent(a.wiki.replace(/ /g, "_"))}` : null;
}

/** Aeroportos sugeridos como base inicial (os maiores de cada país têm prioridade). */
export function suggestedBases(): Airport[] {
  const preferred = ["GRU", "GIG", "BSB", "CNF", "REC", "POA", "SSA", "FOR", "CWB", "LIS", "MAD", "MEX", "BOG", "SCL", "EZE", "LIM", "JFK", "LHR", "CDG", "FRA", "DXB", "SIN", "NRT", "SYD", "JNB"];
  return preferred.map((c) => AIRPORT_BY_IATA[c]).filter(Boolean);
}
