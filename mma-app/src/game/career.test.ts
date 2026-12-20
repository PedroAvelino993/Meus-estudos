import { describe, expect, it } from "vitest";
import { DEFAULT_APPEARANCE } from "../art/appearance";
import { simulateFight } from "../fight/engine";
import {
  acceptOffer,
  advanceWeek,
  aiPlan,
  applyFightResult,
  doTraining,
  fightDayMod,
  fightReady,
  legacy,
  newCareer,
  player,
  rankings,
  rankOf,
  recommendPlan,
  resolveEvent,
  trainingOptions,
} from "./career";
import { fighterIn } from "./gen";
import { ROSTER, rosterFor } from "./roster";
import { COUNTRIES } from "../art/flags";
import type { Career } from "./types";

/** Joga uma carreira inteira com decisões automáticas razoáveis. */
function bot(seed: number, years: number, age = 21) {
  const c = newCareer({ first: "Teste", last: "Silva", nick: "Robô", country: "BR", age, div: 3, style: "completo", app: DEFAULT_APPEARANCE }, seed);
  const orgs: string[] = [];
  let fights = 0;
  let guard = 0;
  while (c.week < years * 52 && guard++ < 5000) {
    // eventos: aceita tudo o que for bom
    for (const e of c.events.slice()) {
      let ids = ["aceitar", "assinar", "mudar", "gravar", "humilde", "responder", "ok"];
      if (e.type === "treinador" && c.player.money > 20000) ids = ["contratar"];
      const ch = e.choices.find((x) => ids.includes(x.id)) ?? e.choices[e.choices.length - 1];
      resolveEvent(c, e.id, ch.id);
    }
    if (fightReady(c)) {
      const b = c.player.booking!;
      const opp = c.fighters[b.opp];
      const r = simulateFight(fighterIn(player(c), fightDayMod(c)), fighterIn(opp), {
        rounds: b.rounds,
        seed: seed + c.week,
        plans: [recommendPlan(c, opp.id), aiPlan(opp.style)],
      });
      applyFightResult(c, r);
      fights++;
      if (!orgs.includes(player(c).org)) orgs.push(player(c).org);
      advanceWeek(c);
      continue;
    }
    if (!c.player.booking && player(c).injury === 0) {
      const o = c.offers.find((x) => x.kind === "contrato") ?? c.offers.find((x) => x.kind === "luta");
      if (o) acceptOffer(c, o.id);
    }
    const opts = trainingOptions(c);
    const p = c.player;
    const want = opts.find((o) => o.id === "aulas") ?? (p.fatigue > 55 || player(c).injury > 0 ? opts.find((o) => o.id === "recuperacao" || o.id === "estudo") : opts[0]);
    if (want && p.money > want.cost + 500) doTraining(c, want.id);
    else advanceWeek(c);
  }
  return { c, orgs, fights };
}

function noNaN(c: Career) {
  const bad: string[] = [];
  for (const f of Object.values(c.fighters)) {
    if (!Number.isFinite(f.rating)) bad.push(`${f.id} rating`);
    for (const [k, v] of Object.entries(f.attrs)) if (!Number.isFinite(v)) bad.push(`${f.id} ${k}`);
  }
  if (!Number.isFinite(c.player.money)) bad.push("money");
  if (!Number.isFinite(c.player.followers)) bad.push("followers");
  return bad;
}

describe("carreira", () => {
  it("cria o mundo com campeões e ranking", () => {
    const c = newCareer({ first: "A", last: "B", nick: "", country: "BR", age: 22, div: 4, style: "wrestler", app: DEFAULT_APPEARANCE }, 7);
    for (const o of ["reg", "iron", "gcs", "zen"]) {
      expect(c.champs[o]).toBeTruthy();
      expect(rankings(c, o).length).toBeGreaterThan(8);
    }
    expect(player(c).org).toBe("reg");
    expect(c.offers.some((o) => o.kind === "luta")).toBe(true);
    expect(trainingOptions(c).length).toBe(4);
  });

  it("a organização principal começa com o elenco real do UFC", () => {
    const ids = new Set(ROSTER.map((d) => d.id));
    expect(ids.size).toBe(ROSTER.length);
    for (let div = 0; div < 8; div++) {
      const list = rosterFor(div);
      expect(list.filter((x) => x.rank === 0).length).toBe(1);
      expect(list.filter((x) => x.rank > 0).length).toBeGreaterThanOrEqual(15);
      expect(list.some((x) => x.rank < 0)).toBe(true);
    }
    // toda bandeira usada existe
    for (const d of ROSTER) expect(COUNTRIES.some((k) => k.code === d.country)).toBe(true);
    const c = newCareer({ first: "A", last: "B", nick: "", country: "BR", age: 22, div: 3, style: "completo", app: DEFAULT_APPEARANCE }, 9);
    expect(c.champs.zen).toBe("r-justin-gaethje");
    const zen = rankings(c, "zen").map((f) => f.id);
    for (const id of ["r-ilia-topuria", "r-charles-oliveira", "r-max-holloway", "r-khabib-nurmagomedov", "r-conor-mcgregor"]) expect(zen).toContain(id);
    expect(c.fighters["r-khabib-nurmagomedov"].legend).toBe(true);
    expect(Object.values(c.fighters).filter((f) => f.org !== "zen" && f.real).length).toBeGreaterThan(30);
    expect(Object.values(c.fighters).filter((f) => f.org === "zen").length).toBe(18);
  });

  it("uma carreira longa progride, mantém números válidos e termina com um legado", () => {
    let climbed = 0;
    let champs = 0;
    for (const seed of [11, 22, 33, 44, 55, 66]) {
      const { c, orgs, fights } = bot(seed, 12);
      expect(noNaN(c)).toEqual([]);
      expect(fights).toBeGreaterThan(20);
      if (orgs.includes("zen") || orgs.includes("gcs")) climbed++;
      if (c.player.belts > 0) champs++;
      const L = legacy(c);
      expect(L.title.length).toBeGreaterThan(3);
      // o mundo continua cheio
      for (const o of ["reg", "iron", "gcs", "zen"]) expect(rankings(c, o).length).toBeGreaterThan(8);
      const p = player(c);
      // eslint-disable-next-line no-console
      console.log(
        `seed ${seed}: ${p.rec.w}-${p.rec.l}-${p.rec.d} (${p.rec.ko} KO, ${p.rec.sub} fin) idade ${p.age} org ${p.org} rank ${rankOf(c, "player")} cintos ${c.player.belts} def ${c.player.defenses} $${Math.round(c.player.money)} seg ${c.player.followers} orgs ${orgs.join(">")} legado: ${L.title} (${L.score}) patroc ${c.player.sponsors.length} gym ${c.player.gym} coaches ${c.player.coaches.length} avg ${c.player.attrHistory[c.player.attrHistory.length - 1]?.avg.toFixed(1)}`,
      );
    }
    expect(climbed).toBeGreaterThanOrEqual(3);
    expect(champs).toBeGreaterThanOrEqual(1);
  });

  it("salvar e carregar mantém a carreira", () => {
    const c = newCareer({ first: "A", last: "B", nick: "", country: "US", age: 25, div: 2, style: "bjj", app: DEFAULT_APPEARANCE }, 3);
    for (let i = 0; i < 30; i++) advanceWeek(c);
    const back = JSON.parse(JSON.stringify(c)) as Career;
    expect(back.week).toBe(30);
    expect(Object.keys(back.fighters).length).toBe(Object.keys(c.fighters).length);
  });
});
