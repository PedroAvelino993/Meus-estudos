import { gameDate } from "../engine/economy";
import type { Currency } from "../engine/types";

let currency: Currency = "USD";
let rate = 5.4;

export function setCurrency(c: Currency, r: number): void {
  currency = c;
  rate = r;
}

export function getCurrency(): Currency {
  return currency;
}

/** Valor monetário curto (mil, mi, bi) na moeda escolhida. Os cálculos do jogo são em US$. */
export function money(usd: number, opts: { full?: boolean; sign?: boolean } = {}): string {
  const v = currency === "BRL" ? usd * rate : usd;
  const sym = currency === "BRL" ? "R$" : "US$";
  const abs = Math.abs(v);
  const neg = v < 0 ? "−" : opts.sign && v > 0 ? "+" : "";
  if (opts.full || abs < 10_000) return `${neg}${sym} ${Math.round(abs).toLocaleString("pt-BR")}`;
  if (abs >= 1e9) return `${neg}${sym} ${(abs / 1e9).toLocaleString("pt-BR", { maximumFractionDigits: 2 })} bi`;
  if (abs >= 1e6) return `${neg}${sym} ${(abs / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: abs >= 1e8 ? 0 : abs >= 1e7 ? 1 : 2 })} mi`;
  return `${neg}${sym} ${(abs / 1e3).toLocaleString("pt-BR", { maximumFractionDigits: 0 })} mil`;
}

export function num(v: number, digits = 0): string {
  return v.toLocaleString("pt-BR", { maximumFractionDigits: digits, minimumFractionDigits: digits });
}

export function compact(v: number): string {
  const abs = Math.abs(v);
  if (abs >= 1e9) return `${(v / 1e9).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} bi`;
  if (abs >= 1e6) return `${(v / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mi`;
  if (abs >= 1e4) return `${(v / 1e3).toLocaleString("pt-BR", { maximumFractionDigits: 0 })} mil`;
  return v.toLocaleString("pt-BR", { maximumFractionDigits: 0 });
}

export function pct(v: number, digits = 0): string {
  return `${(v * 100).toLocaleString("pt-BR", { maximumFractionDigits: digits, minimumFractionDigits: digits })}%`;
}

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const DAYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

export function dateStr(time: number, withWeekday = false): string {
  const d = gameDate(time);
  const base = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  return withWeekday ? `${DAYS[d.getUTCDay()]}, ${base}` : base;
}

export function clock(time: number): string {
  const d = gameDate(time);
  return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
}

export function dateTime(time: number): string {
  return `${dateStr(time)} · ${clock(time)}`;
}

export function shortDate(time: number): string {
  const d = gameDate(time);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

export function monthLabel(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return `${MONTHS[m - 1]}/${String(y).slice(2)}`;
}

export function duration(min: number): string {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return h ? `${h} h ${String(m).padStart(2, "0")}` : `${m} min`;
}

export function km(v: number): string {
  return `${Math.round(v).toLocaleString("pt-BR")} km`;
}

/** "1 país", "2 países" — escolhe singular/plural pelo número. */
export function plural(n: number, one: string, many: string): string {
  return `${n.toLocaleString("pt-BR")} ${Math.abs(n) === 1 ? one : many}`;
}
