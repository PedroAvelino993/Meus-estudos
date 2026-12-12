import type { GameState } from "./types";

/** Gerador pseudoaleatório (mulberry32) com estado salvo no jogo: a simulação é reproduzível. */
export function rand(s: { rng: number }): number {
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = s.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function randInt(s: GameState | { rng: number }, min: number, max: number): number {
  return Math.floor(min + rand(s) * (max - min + 1));
}

export function pick<T>(s: { rng: number }, arr: T[]): T {
  return arr[Math.floor(rand(s) * arr.length)];
}
