import { it, expect } from "vitest";
import { GameEngine, newGame, fmtUsd, ledgerRevenue, ledgerCosts } from "../engine/engine";
import { botTurn } from "./bot";

declare const process: { env: Record<string, string | undefined> };

const DIAG = !!process.env.DIAG;
const DAYS = Number(process.env.DAYS ?? 240);

it("bot progride do início até rede nacional sem quebrar", () => {
  const base = process.env.BASE ?? "POA";
  const s = newGame({ name: "Bot", code: "BT", color1: "#0ea5e9", color2: "#fff", logo: 0, base, country: "BR" }, Number(process.env.SEED ?? 7));
  const e = new GameEngine(s);
  const levelDays: Record<number, number> = {};
  for (let d = 0; d < DAYS; d++) {
    if (d % 3 === 0) botTurn(e);
    e.advance(1440);
    if (!levelDays[s.level]) levelDays[s.level] = d;
    if (DIAG && d % 30 === 29) {
      const last = s.history.days.slice(-30);
      const rev = last.reduce((a, x) => a + ledgerRevenue(x), 0), cost = last.reduce((a, x) => a + ledgerCosts(x), 0);
      const seats = last.reduce((a, x) => a + x.seats, 0), pax = last.reduce((a, x) => a + x.pax, 0);
      console.log(`d${d + 1} L${s.level} xp ${s.xp} fleet ${s.fleet.length} routes ${s.routes.length} cash ${fmtUsd(s.cash)} value ${fmtUsd(e.companyValue())} 30d rev ${fmtUsd(rev)} cost ${fmtUsd(cost)} LF ${(pax / seats).toFixed(2)} rep ${s.reputation.toFixed(0)} rank ${e.rank()} goal ${s.goal}`);
    }
  }
  if (DIAG) {
    console.log("level days", levelDays, "→ minutos reais a 10x:", Object.fromEntries(Object.entries(levelDays).map(([k, v]) => [k, ((v * 14.4) / 60).toFixed(1)])));
    console.log(s.fleet.reduce((acc: Record<string, number>, a) => ((acc[a.model] = (acc[a.model] ?? 0) + 1), acc), {}));
    console.log(e.ranking().map((r) => `${r.code} ${fmtUsd(r.value)}`).join(" | "));
  }
  expect(s.flags.gameOver).toBe(false);
  expect(s.level).toBeGreaterThanOrEqual(3);
});

it("diagnóstico por modelo", () => {
  if (!DIAG) return;
  const s = newGame({ name: "Bot", code: "BT", color1: "#0ea5e9", color2: "#fff", logo: 0, base: "POA", country: "BR" }, 7);
  const e = new GameEngine(s);
  for (let d = 0; d < Number(process.env.DAYS2 ?? 200); d++) {
    if (d % 3 === 0) botTurn(e);
    e.advance(1440);
  }
  const by: Record<string, { n: number; fl: number; pax: number; seats: number; rev: number; cost: number; lease: number }> = {};
  for (const a of s.fleet) {
    const x = (by[a.model] ??= { n: 0, fl: 0, pax: 0, seats: 0, rev: 0, cost: 0, lease: 0 });
    x.n++; x.fl += a.lifeFlights; x.pax += a.lifePax; x.rev += a.lifeRevenue; x.cost += a.lifeCost; x.lease += a.leaseMonthly;
  }
  for (const [k, x] of Object.entries(by)) console.log(k, "n", x.n, "fl", x.fl, "pax/fl", (x.pax / x.fl).toFixed(0), "rev/fl", (x.rev / x.fl).toFixed(0), "cost/fl", (x.cost / x.fl).toFixed(0), "lease/mo", fmtUsd(x.lease));
  const m = s.history.days.slice(-30).reduce((acc: Record<string, number>, d) => { for (const [k, v] of Object.entries(d)) if (typeof v === "number") acc[k] = (acc[k] ?? 0) + v; return acc; }, {});
  console.log(Object.fromEntries(Object.entries(m).filter(([k]) => !["day", "cash", "value", "fuelPrice"].includes(k)).map(([k, v]) => [k, Math.round(v / 1e3) + "k"])));
  const rs = s.routes.map((r) => ({ r: `${r.a}-${r.b}`, km: r.dist, f: r.fareMult.toFixed(2), lf: (r.days.reduce((a, d) => a + d.pax, 0) / Math.max(1, r.days.reduce((a, d) => a + d.seats, 0))).toFixed(2), p: Math.round(r.days.reduce((a, d) => a + d.revenue - d.cost, 0) / 1e3), riv: e.rivalsOn(r.a, r.b).length, ac: e.routeAircraft(r.id).map((a) => a.model).join(",") }));
  rs.sort((a, b) => a.p - b.p);
  console.log(rs.slice(0, 12));
  console.log(rs.slice(-5));
});
