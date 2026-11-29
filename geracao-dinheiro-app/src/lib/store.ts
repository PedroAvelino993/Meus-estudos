// Progresso de leitura salvo no aparelho (localStorage) + preferências.
import { useEffect, useState, useSyncExternalStore } from "react";

const KEY = "gd:v1";
export interface Saved { done: string[]; last?: { slug: string; y: number }; reading: boolean; introSeen: boolean }
const empty: Saved = { done: [], reading: false, introSeen: false };
let state: Saved = (() => { try { return { ...empty, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return empty; } })();
const subs = new Set<() => void>();
export const getSaved = () => state;
export function setSaved(patch: Partial<Saved> | ((s: Saved) => Partial<Saved>)) {
  const p = typeof patch === "function" ? patch(state) : patch;
  state = { ...state, ...p };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* modo privado */ }
  subs.forEach((f) => f());
}
export const useSaved = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);
export const markDone = (slug: string) => setSaved((s) => (s.done.includes(slug) ? {} : { done: [...s.done, slug] }));
export function resetProgress() { setSaved({ done: [], last: undefined }); }

/** Rota baseada no hash: #/  #/sumario  #/cap/<slug>  #/imprimir */
export function useRoute() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => { const f = () => setHash(location.hash); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  return { page: parts[0] || "", arg: parts[1] || "", sub: parts[2] || "" };
}
export const go = (path: string) => { location.hash = "#/" + path; };
