import { it } from "vitest";
import { GameEngine, newGame, ledgerRevenue, ledgerCosts, fmtUsd } from "../engine/engine";
import { AIRPORTS, AIRPORT_BY_IATA } from "../data/airports";
import { dist } from "../engine/economy";

it("probe", () => {
  const s = newGame({ name: "Teste", code: "TS", color1: "#0ea5e9", color2: "#fff", logo: 0, base: "POA", country: "BR" }, 42);
  const e = new GameEngine(s);
  const ac = s.fleet[0];
  // destinos candidatos
  const cands = AIRPORTS.filter((a) => a.country === "BR" && a.iata !== "POA").map((a) => ({ a, km: dist("POA", a.iata) })).filter((x) => x.km <= 1404 && x.km >= 120);
  const proj = cands.map((x) => ({ iata: x.a.iata, km: x.km, p: e.project("POA", x.a.iata, "atr72-600", 1, 6, 1) })).sort((a, b) => b.p.dailyProfit - a.p.dailyProfit);
  for (const p of proj.slice(0, 8)) console.log(p.iata, p.km, "lf", p.p.est.loadFactor.toFixed(2), "pax", p.p.est.pax.toFixed(0), "fare", p.p.est.fare.toFixed(0), "rev", p.p.revenue.toFixed(0), "cost", p.p.cost.toFixed(0), "day", p.p.dailyProfit.toFixed(0), "maxF", p.p.maxFreqPerAircraft.toFixed(1), "rivals", p.p.rivals.length);
  const best = proj[0];
  const r = e.createRoute("POA", best.iata, [ac.id], Math.floor(best.p.maxFreqPerAircraft), 1);
  console.log(r);
  for (let d = 0; d < 30; d++) {
    e.advance(1440);
  }
  const days = s.history.days;
  for (const d of days.slice(-5)) console.log("day", d.day, "pax", d.pax, "flights", d.flights, "rev", ledgerRevenue(d).toFixed(0), "cost", ledgerCosts(d).toFixed(0), "cash", fmtUsd(d.cash));
  console.log("xp", s.xp, "level", s.level, "rep", s.reputation.toFixed(1), "cond", ac.condition.toFixed(1), "goal", s.goal, "notices", s.notices.map((n) => n.title).slice(-8));
  console.log("comps", s.competitors.map((c) => `${c.code}@${c.hub}:${c.routes.length}r ${fmtUsd(c.value)} pax/d ${c.paxToday}`).join(" | "));
  void AIRPORT_BY_IATA;
});
