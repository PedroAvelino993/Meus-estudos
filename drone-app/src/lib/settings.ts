import { DEFAULT_TUNING, type Calibration, type MotionTuning } from "../sensors/motionPipeline";
import { DEFAULT_FLIGHT, type FlightConfig } from "../sim/physics";

export type ControlMode = "motion" | "touch" | "both";
export type CameraMode = "fpv" | "chase" | "cinematic" | "free";
export type FpvStyle = "follow" | "stable";
export type Quality = "auto" | "low" | "medium" | "high";
export type CollisionMode = "soft" | "off";

export interface Settings {
  controlMode: ControlMode;
  tuning: MotionTuning;
  flight: FlightConfig;
  camera: CameraMode;
  fpvStyle: FpvStyle;
  fov: number;
  shake: number; // 0..1
  quality: Quality;
  showFps: boolean;
  volume: number; // 0..1
  collisions: CollisionMode;
  units: "metric" | "imperial";
}

export const DEFAULT_SETTINGS: Settings = {
  controlMode: "motion",
  tuning: DEFAULT_TUNING,
  flight: DEFAULT_FLIGHT,
  camera: "chase",
  fpvStyle: "follow",
  fov: 70,
  shake: 0.35,
  quality: "auto",
  showFps: false,
  volume: 0.6,
  collisions: "soft",
  units: "metric",
};

const KEY_SETTINGS = "wds.settings.v1";
const KEY_CAL = "wds.calibration.v1";
const KEY_API = "wds.googleKey.v1";
const KEY_RECENT = "wds.recent.v1";

function safeGet(k: string): string | null {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}
function safeSet(k: string, v: string | null) {
  try {
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch {
    /* modo privado sem armazenamento */
  }
}

export function loadSettings(): Settings {
  const raw = safeGet(KEY_SETTINGS);
  if (!raw) return structuredClone(DEFAULT_SETTINGS);
  try {
    const p = JSON.parse(raw) as Partial<Settings>;
    return {
      ...DEFAULT_SETTINGS,
      ...p,
      tuning: { ...DEFAULT_SETTINGS.tuning, ...(p.tuning ?? {}) },
      flight: { ...DEFAULT_SETTINGS.flight, ...(p.flight ?? {}) },
    };
  } catch {
    return structuredClone(DEFAULT_SETTINGS);
  }
}

export function saveSettings(s: Settings) {
  safeSet(KEY_SETTINGS, JSON.stringify(s));
}

export function loadCalibration(): Calibration | null {
  const raw = safeGet(KEY_CAL);
  if (!raw) return null;
  try {
    const c = JSON.parse(raw) as Calibration;
    return typeof c.pitch === "number" ? c : null;
  } catch {
    return null;
  }
}
export function saveCalibration(c: Calibration | null) {
  safeSet(KEY_CAL, c ? JSON.stringify(c) : null);
}

/**
 * Chave do Google Maps Platform. Fica só neste navegador (localStorage); nunca vai para o código.
 * Em desenvolvimento, VITE_GOOGLE_MAPS_KEY pode ser usada (arquivo .env.local, fora do Git).
 */
export function loadApiKey(): string {
  return safeGet(KEY_API) ?? (import.meta.env.VITE_GOOGLE_MAPS_KEY as string | undefined) ?? "";
}
export function saveApiKey(k: string | null) {
  safeSet(KEY_API, k ? k.trim() : null);
}

export interface RecentPlace {
  name: string;
  detail: string;
  lat: number;
  lon: number;
}
export function loadRecent(): RecentPlace[] {
  try {
    const r = JSON.parse(safeGet(KEY_RECENT) ?? "[]") as RecentPlace[];
    return Array.isArray(r) ? r.slice(0, 6) : [];
  } catch {
    return [];
  }
}
export function pushRecent(p: RecentPlace) {
  const list = loadRecent().filter((x) => Math.abs(x.lat - p.lat) > 1e-4 || Math.abs(x.lon - p.lon) > 1e-4);
  list.unshift(p);
  safeSet(KEY_RECENT, JSON.stringify(list.slice(0, 6)));
}

/** Formato básico de uma chave de API do Google (não garante que funcione). */
export function looksLikeGoogleKey(k: string): boolean {
  return /^AIza[0-9A-Za-z_-]{35}$/.test(k.trim());
}
