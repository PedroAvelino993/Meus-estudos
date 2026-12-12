/** Níveis da companhia: XP vem dos passageiros transportados e das metas cumpridas. */
export interface LevelDef {
  level: number;
  xp: number;
  title: string;
  unlocks: string[];
  /** 0 = só voos domésticos, 1 = internacionais no próprio continente, 2 = intercontinentais. */
  reach: 0 | 1 | 2;
  /** Quantos hubs a companhia pode ter. */
  hubs: number;
}

export const LEVELS: LevelDef[] = [
  { level: 1, xp: 0, title: "Startup regional", reach: 0, hubs: 1, unlocks: ["ATR 42-600", "ATR 72-600", "Rotas domésticas curtas"] },
  { level: 2, xp: 25_000, title: "Companhia regional", reach: 0, hubs: 1, unlocks: ["Embraer E175-E2"] },
  { level: 3, xp: 90_000, title: "Regional em expansão", reach: 1, hubs: 1, unlocks: ["Embraer E190-E2", "Rotas internacionais no seu continente"] },
  { level: 4, xp: 260_000, title: "Companhia nacional", reach: 1, hubs: 2, unlocks: ["Airbus A220-300", "Airbus A320neo", "2º hub"] },
  { level: 5, xp: 650_000, title: "Rede nacional", reach: 1, hubs: 2, unlocks: ["Boeing 737 MAX 8"] },
  { level: 6, xp: 1_400_000, title: "Companhia internacional", reach: 2, hubs: 3, unlocks: ["Airbus A321neo", "Rotas intercontinentais", "3º hub"] },
  { level: 7, xp: 2_800_000, title: "Rede continental", reach: 2, hubs: 3, unlocks: ["Airbus A330-900"] },
  { level: 8, xp: 5_000_000, title: "Companhia de longo curso", reach: 2, hubs: 4, unlocks: ["Boeing 787-9", "4º hub"] },
  { level: 9, xp: 8_500_000, title: "Rede intercontinental", reach: 2, hubs: 5, unlocks: ["Airbus A350-900", "5º hub"] },
  { level: 10, xp: 14_000_000, title: "Gigante global", reach: 2, hubs: 6, unlocks: ["Airbus A380-800", "6º hub"] },
  { level: 11, xp: 22_000_000, title: "Potência mundial", reach: 2, hubs: 8, unlocks: ["8 hubs", "+2% de reputação"] },
  { level: 12, xp: 34_000_000, title: "Lenda da aviação", reach: 2, hubs: 10, unlocks: ["10 hubs", "+2% de reputação"] },
];

export function levelFor(xp: number): LevelDef {
  let cur = LEVELS[0];
  for (const l of LEVELS) if (xp >= l.xp) cur = l;
  return cur;
}

export function nextLevel(level: number): LevelDef | null {
  return LEVELS.find((l) => l.level === level + 1) ?? null;
}
