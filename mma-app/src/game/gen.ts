// Geração de lutadores: nomes, aparência coerente com o país, atributos por estilo e nível.
import { bodyScaleForDivision, DEFAULT_APPEARANCE, KIT_COLORS, GLOVE_COLORS, type Appearance, type BodyType } from "../art/appearance";
import { ATTR_KEYS, mulberry, type Attrs, type FighterIn, type Style } from "../fight/engine";
import { COUNTRY_WEIGHTS, NAMES, NICKS, STYLE_PROFILE, type LegendDef } from "./data";
import type { Fighter } from "./types";

export type Rng = () => number;
export const rng = mulberry;
export const pick = <T,>(r: Rng, a: readonly T[]) => a[Math.floor(r() * a.length)];
export const randInt = (r: Rng, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

function pickWeighted<T>(r: Rng, list: [T, number][]): T {
  const tot = list.reduce((s, x) => s + x[1], 0);
  let k = r() * tot;
  for (const [v, w] of list) {
    k -= w;
    if (k <= 0) return v;
  }
  return list[list.length - 1][0];
}

// tons de pele mais prováveis por país (índices de SKIN_TONES)
const SKIN_BY_COUNTRY: Record<string, number[]> = {
  BR: [1, 2, 3, 3, 4, 4, 5, 5, 6, 7],
  US: [0, 1, 1, 2, 3, 5, 6, 6, 7],
  RU: [0, 0, 1, 1, 2],
  IE: [0, 0, 0, 1],
  GE: [1, 1, 2],
  MX: [2, 3, 3, 4],
  JP: [1, 1, 2],
  PL: [0, 0, 1],
  NG: [6, 7, 7],
  FR: [0, 1, 2, 5, 6],
  PT: [1, 1, 2, 3],
  AR: [1, 1, 2, 3],
  CA: [0, 0, 1, 2],
  AU: [0, 1, 1, 2],
  GB: [0, 0, 1, 6],
  NL: [0, 0, 1],
  KZ: [1, 2, 2],
  CN: [1, 1, 2],
  KR: [1, 1, 2],
  CU: [3, 4, 5, 6],
  ES: [1, 2, 2],
  IT: [1, 2, 2],
  DE: [0, 0, 1],
  SE: [0, 0],
  NZ: [2, 3, 4],
  CM: [6, 7],
  CL: [2, 3],
  CO: [2, 3, 4],
  PE: [3, 4],
  AO: [6, 7],
};

export function genAppearance(seed: number, country: string, div: number, style: Style): Appearance {
  const r = rng(seed * 7919 + 13);
  const skin = pick(r, SKIN_BY_COUNTRY[country] ?? [1, 2, 3]);
  const dark = skin >= 5;
  const light = skin <= 1;
  const hairOpts = dark ? [0, 1, 2, 4, 5, 8, 9, 9, 3] : [0, 1, 2, 2, 3, 3, 6, 7, 8, 10, 11, 1];
  const hair = pick(r, hairOpts);
  const hairColor = dark ? 0 : light ? pick(r, [0, 1, 2, 3, 5, 7]) : pick(r, [0, 0, 1, 1, 2]);
  const body: BodyType = div >= 7 ? pick(r, ["pesado", "musculoso", "atletico"] as BodyType[]) : div <= 1 ? pick(r, ["magro", "atletico", "atletico"] as BodyType[]) : pick(r, ["atletico", "atletico", "musculoso", "magro"] as BodyType[]);
  const sc = bodyScaleForDivision(div);
  const base = pick(r, KIT_COLORS);
  let acc = pick(r, KIT_COLORS);
  if (acc === base) acc = base === "#111318" ? "#c8102e" : "#111318";
  const tattoos: string[] = [];
  for (const t of ["braco", "antebraco", "ombro", "peito", "costela", "perna"]) if (r() < 0.16) tattoos.push(t);
  const pattern = r() < 0.18 ? 2 : pick(r, [0, 1, 1, 3, 4, 5, 6, 7]);
  return {
    ...DEFAULT_APPEARANCE,
    skin,
    body,
    height: sc.height * (0.97 + r() * 0.06),
    bulk: sc.bulk * (0.96 + r() * 0.08),
    face: randInt(r, 0, 4),
    nose: r() < 0.25 ? 3 : randInt(r, 0, 4),
    eyes: randInt(r, 0, 3),
    brows: r() < 0.12 ? 3 : randInt(r, 0, 2),
    hair,
    hairColor,
    beard: r() < 0.3 ? 0 : randInt(r, 1, 6),
    mustache: r() < 0.85 ? 0 : randInt(r, 1, 3),
    beardColor: hairColor,
    tattoos,
    cauliflower: (style === "wrestler" || style === "bjj" || style === "sambo") && r() < 0.5,
    shortBase: base,
    shortAccent: acc,
    shortPattern: pattern,
    flag: country,
    gloves: r() < 0.7 ? "#141414" : pick(r, GLOVE_COLORS),
    walkout: { kind: r() < 0.5 ? "camiseta" : "moletom", color: base },
    logos: [],
  };
}

/** Atributos para um estilo e nível médio desejado. */
export function genAttrs(r: Rng, style: Style, level: number, extra: Partial<Attrs> = {}): Attrs {
  const prof = STYLE_PROFILE[style];
  const a = {} as Attrs;
  for (const k of ATTR_KEYS) {
    const v = level + (prof[k] ?? 0) + (extra[k] ?? 0) + (r() - 0.5) * 12;
    a[k] = Math.round(clamp(v, 15, 99));
  }
  return a;
}

export const attrAvg = (a: Attrs) => ATTR_KEYS.reduce((s, k) => s + a[k], 0) / ATTR_KEYS.length;

export function genName(r: Rng, country: string) {
  const n = NAMES[country] ?? NAMES.US;
  return { first: pick(r, n.first), last: pick(r, n.last) };
}

export function genFighter(id: string, seed: number, div: number, level: number, org: string, age?: number): Fighter {
  const r = rng(seed);
  const country = pickWeighted(r, COUNTRY_WEIGHTS);
  const style = pick(r, ["completo", "boxeador", "kickboxer", "muaythai", "wrestler", "bjj", "sambo", "trocador", "completo", "wrestler", "trocador"] as Style[]);
  const nm = genName(r, country);
  const ag = age ?? randInt(r, 21, 34);
  const attrs = genAttrs(r, style, level);
  const potential = clamp(level + (ag < 25 ? 8 + r() * 18 : ag < 29 ? 3 + r() * 10 : r() * 4), 40, 95);
  const w = Math.max(0, Math.round((level - 35) / 4 + r() * 6 + (ag - 21) * 0.6));
  const l = Math.max(0, Math.round(r() * 4 + (ag - 21) * 0.25));
  const ko = Math.round(w * (style === "trocador" || style === "kickboxer" ? 0.55 : 0.3));
  const sub = Math.round(w * (style === "bjj" ? 0.55 : style === "sambo" ? 0.3 : 0.12));
  return {
    id,
    first: nm.first,
    last: nm.last,
    nick: r() < 0.55 ? pick(r, NICKS) : "",
    country,
    age: ag,
    div,
    style,
    attrs,
    chin: Math.round(clamp(50 + (r() - 0.4) * 40, 30, 92)),
    potential,
    appSeed: seed,
    rec: { w, l, d: r() < 0.1 ? 1 : 0, ko: Math.min(ko, w), sub: Math.min(sub, w - Math.min(ko, w)), dec: Math.max(0, w - Math.min(ko, w) - Math.min(sub, w - Math.min(ko, w))) },
    org,
    rating: 1000 + (level - 50) * 14 + w * 4 - l * 6,
    pop: clamp(Math.round((level - 40) * 1.3 + r() * 10), 1, 60),
    streak: 0,
    lastWeek: -randInt(r, 2, 16),
    injury: 0,
    log: [],
  };
}

export function legendFighter(id: string, L: LegendDef): Fighter {
  const r = rng(L.first.length * 977 + L.last.length * 31 + L.div);
  const attrs = genAttrs(r, L.style, L.level, L.extra);
  const sc = bodyScaleForDivision(L.div);
  const app: Appearance = {
    ...DEFAULT_APPEARANCE,
    skin: L.look.skin,
    hair: L.look.hair,
    beard: L.look.beard,
    hairColor: L.look.hairColor ?? 0,
    beardColor: L.look.beardColor ?? L.look.hairColor ?? 0,
    body: L.look.body ?? "atletico",
    tattoos: L.look.tattoos ?? [],
    shortBase: L.look.shortBase,
    shortAccent: L.look.shortAccent,
    shortPattern: L.look.pattern,
    flag: L.country,
    height: sc.height,
    bulk: sc.bulk,
    face: (L.first.length + L.last.length) % 5,
    nose: L.style === "boxeador" || L.style === "trocador" ? 3 : L.last.length % 5,
    eyes: L.last.length % 4,
    brows: L.style === "wrestler" ? 3 : 1,
    cauliflower: L.style === "wrestler" || L.style === "sambo" || L.style === "bjj",
    walkout: { kind: "moletom", color: L.look.shortBase },
  };
  const w = Math.round(14 + (L.level - 80) * 1.2 + (L.age - 26) * 1.1);
  const l = Math.max(0, Math.round((L.age - 26) * 0.35));
  const ko = Math.round(w * (L.style === "trocador" || L.style === "kickboxer" || L.style === "muaythai" ? 0.55 : 0.25));
  const sub = Math.round(w * (L.style === "bjj" ? 0.6 : L.style === "sambo" ? 0.35 : 0.1));
  return {
    id,
    first: L.first,
    last: L.last,
    nick: L.nick,
    country: L.country,
    age: L.age,
    div: L.div,
    style: L.style,
    attrs,
    chin: L.chin,
    potential: L.level + 2,
    appSeed: 0,
    app,
    rec: { w, l, d: 0, ko, sub, dec: Math.max(0, w - ko - sub) },
    org: "zen",
    rating: 1000 + (L.level - 50) * 14 + w * 4 + 120,
    pop: clamp(Math.round(55 + (L.level - 80) * 3 + (L.trash ? 10 : 0)), 40, 98),
    streak: 3,
    lastWeek: -4,
    injury: 0,
    legend: true,
    trash: L.trash,
    log: [],
  };
}

export function appOf(f: Fighter): Appearance {
  return f.app ?? genAppearance(f.appSeed, f.country, f.div, f.style);
}

export function fighterIn(f: Fighter, bonus = 0): FighterIn {
  const attrs = { ...f.attrs };
  if (bonus) for (const k of ATTR_KEYS) attrs[k] = clamp(attrs[k] + bonus, 1, 99);
  return { name: `${f.first} ${f.last}`, attrs, style: f.style, chin: f.chin };
}
