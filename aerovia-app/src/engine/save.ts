import { AIRCRAFT_BY_ID } from "../data/aircraft";
import { AIRPORT_BY_IATA } from "../data/airports";
import { emptyUpgrades } from "../data/upgrades";
import { SAVE_VERSION } from "./engine";
import type { GameState } from "./types";

export const SAVE_KEY = "aerovia-save-v1";

export function serialize(s: GameState): string {
  // Infinity não existe em JSON: -1 marca "sem próximo evento"
  return JSON.stringify(s, (_k, v) => (v === Infinity ? -1 : v));
}

export function deserialize(text: string): GameState {
  const s = JSON.parse(text) as GameState;
  if (!s || typeof s !== "object" || !s.id || !Array.isArray(s.fleet)) throw new Error("Arquivo de jogo inválido.");
  if (s.version > SAVE_VERSION) throw new Error("Este jogo foi salvo por uma versão mais nova do AEROVIA.");
  for (const ac of s.fleet) {
    if (ac.nextAt === -1 || ac.nextAt === null) ac.nextAt = Infinity;
    if (!AIRCRAFT_BY_ID[ac.model]) throw new Error(`Modelo desconhecido no save: ${ac.model}`);
    ac.maintPending ??= false;
    ac.delayed ??= 0;
  }
  s.routes = s.routes.filter((r) => AIRPORT_BY_IATA[r.a] && AIRPORT_BY_IATA[r.b]);
  s.upgrades = { ...emptyUpgrades(), ...s.upgrades };
  s.ledger.bonus ??= 0;
  s.monthLedger.bonus ??= 0;
  s.version = SAVE_VERSION;
  return s;
}

export function saveLocal(s: GameState): boolean {
  try {
    localStorage.setItem(SAVE_KEY, serialize(s));
    return true;
  } catch {
    return false;
  }
}

export function loadLocal(): GameState | null {
  try {
    const t = localStorage.getItem(SAVE_KEY);
    return t ? deserialize(t) : null;
  } catch {
    return null;
  }
}

export function clearLocal(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    /* sem armazenamento */
  }
}

export function hasLocal(): boolean {
  try {
    return !!localStorage.getItem(SAVE_KEY);
  } catch {
    return false;
  }
}
