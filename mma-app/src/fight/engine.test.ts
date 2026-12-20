import { describe, expect, it } from "vitest";
import { Fight, simulateFight, type Attrs, type FighterIn, type Style } from "./engine";

const A = (o: Partial<Attrs> = {}, base = 60): Attrs => ({
  boxe: base, muayThai: base, kickboxing: base, precisao: base, potencia: base, defesa: base,
  wrestling: base, judo: base, jiujitsu: base, quedas: base, defQuedas: base, finalizacoes: base,
  resistencia: base, velocidade: base, forca: base, recuperacao: base, ...o,
});
const F = (name: string, style: Style, o: Partial<Attrs> = {}, base = 60, chin = 60): FighterIn => ({ name, style, attrs: A(o, base), chin });

const striker = F("Striker", "kickboxer", { boxe: 82, kickboxing: 85, muayThai: 75, potencia: 80, precisao: 78, quedas: 40, wrestling: 45, jiujitsu: 45, finalizacoes: 40 });
const wrestler = F("Wrestler", "wrestler", { wrestling: 88, quedas: 86, defQuedas: 85, forca: 80, boxe: 55, kickboxing: 40, muayThai: 45, jiujitsu: 62 });
const bjj = F("BJJ", "bjj", { jiujitsu: 90, finalizacoes: 88, judo: 70, boxe: 50, kickboxing: 40, quedas: 62, wrestling: 58 });

function dist(a: FighterIn, b: FighterIn, n = 300) {
  const m: Record<string, number> = {};
  let wa = 0;
  let evs = 0;
  for (let i = 0; i < n; i++) {
    const r = simulateFight(a, b, { rounds: 3, seed: 1000 + i, plans: ["equilibrado", "equilibrado"] });
    const key = r.method.startsWith("Decisão") ? "Decisão" : r.method;
    m[key] = (m[key] ?? 0) + 1;
    if (r.winner === 0) wa++;
  }
  // eventos por round
  const f = new Fight(a, b, { rounds: 3, seed: 7, player: null, plans: ["equilibrado", "equilibrado"] });
  const g = f.run();
  let x = g.next();
  while (!x.done) {
    evs++;
    x = g.next(undefined);
  }
  return { m, wa: wa / n, evs };
}

describe("motor de luta", () => {
  it("lutas iguais variam o método de vitória", () => {
    const d = dist(F("A", "completo"), F("B", "completo"));
    console.log("iguais", d);
    expect(d.wa).toBeGreaterThan(0.3);
    expect(d.wa).toBeLessThan(0.7);
    expect(Object.keys(d.m).length).toBeGreaterThanOrEqual(3);
  });
  it("estilos produzem resultados diferentes", () => {
    const sw = dist(striker, wrestler);
    const sb = dist(striker, bjj);
    const wb = dist(wrestler, bjj);
    console.log("striker x wrestler", sw, "\nstriker x bjj", sb, "\nwrestler x bjj", wb);
    expect((sb.m["Finalização"] ?? 0) + (wb.m["Finalização"] ?? 0)).toBeGreaterThan(20);
    expect((sw.m["KO"] ?? 0) + (sw.m["TKO"] ?? 0)).toBeGreaterThan(20);
  });
  it("o melhor lutador vence na maioria", () => {
    const d = dist(F("Bom", "completo", {}, 80, 70), F("Fraco", "completo", {}, 50, 55));
    console.log("80 x 50", d);
    expect(d.wa).toBeGreaterThan(0.85);
  });
  it("pede decisões ao jogador e aceita escolhas", () => {
    const f = new Fight(striker, wrestler, { rounds: 3, seed: 3, player: 0, plans: ["equilibrado", "equilibrado"] });
    const g = f.run();
    let x = g.next();
    let asks = 0;
    let n = 0;
    while (!x.done && n++ < 4000) {
      if ("k" in x.value && x.value.k === "decisao") {
        asks++;
        expect(x.value.options.length).toBeGreaterThanOrEqual(2);
        x = g.next(x.value.options[0].id);
      } else x = g.next(undefined);
    }
    console.log("decisões pedidas", asks, x.done ? (x.value as { method: string }).method : "?");
    expect(x.done).toBe(true);
    expect(asks).toBeGreaterThan(0);
  });
});
