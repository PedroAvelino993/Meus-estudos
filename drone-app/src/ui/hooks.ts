import { useCallback, useEffect, useRef, useState } from "react";
import type { Engine, Telemetry } from "../engine/Engine";
import { loadSettings, saveSettings, type Settings } from "../lib/settings";
import { isTouchDevice } from "../sensors/MotionController";

/** Configurações persistidas no aparelho. */
export function useSettings(): [Settings, (fn: (s: Settings) => Settings) => void] {
  const [s, setS] = useState<Settings>(() => {
    const loaded = loadSettings();
    // primeira vez num computador: começa no modo toque/teclado (não há sensores)
    try {
      if (!localStorage.getItem("wds.settings.v1") && !isTouchDevice()) loaded.controlMode = "touch";
    } catch {
      /* ignore */
    }
    return loaded;
  });
  const update = useCallback((fn: (s: Settings) => Settings) => {
    setS((prev) => {
      const next = fn(prev);
      saveSettings(next);
      return next;
    });
  }, []);
  return [s, update];
}

/** Lê a telemetria do motor 10 vezes por segundo (sem re-renderizar a cada quadro). */
export function useTelemetry(engine: Engine | null): Telemetry | null {
  const [t, setT] = useState<Telemetry | null>(null);
  useEffect(() => {
    if (!engine) return;
    const id = window.setInterval(() => setT({ ...engine.telemetry }), 100);
    return () => window.clearInterval(id);
  }, [engine]);
  return t;
}

/** Executa fn a cada quadro de animação (para indicadores que precisam ser fluidos). */
export function useAnimationFrame(fn: (dt: number) => void, active = true) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      ref.current((now - last) / 1000);
      last = now;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);
}

export function useViewport() {
  const read = () => ({ w: window.innerWidth, h: window.innerHeight });
  const [v, setV] = useState(read);
  useEffect(() => {
    const on = () => setV(read());
    window.addEventListener("resize", on);
    window.visualViewport?.addEventListener("resize", on);
    return () => {
      window.removeEventListener("resize", on);
      window.visualViewport?.removeEventListener("resize", on);
    };
  }, []);
  return { ...v, landscape: v.w > v.h, compact: Math.min(v.w, v.h) < 500 };
}

export function fmtSpeed(ms: number, units: "metric" | "imperial") {
  return units === "metric" ? `${Math.round(ms * 3.6)}` : `${Math.round(ms * 2.23694)}`;
}
export function speedUnit(units: "metric" | "imperial") {
  return units === "metric" ? "km/h" : "mph";
}
export function fmtDist(m: number, units: "metric" | "imperial") {
  if (units === "imperial") {
    const ft = m * 3.28084;
    return ft < 3000 ? `${Math.round(ft)} ft` : `${(m / 1609.34).toFixed(1)} mi`;
  }
  return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(m < 10000 ? 2 : 1)} km`;
}
export function fmtAlt(m: number, units: "metric" | "imperial") {
  return units === "metric" ? `${m.toFixed(Math.abs(m) < 10 ? 1 : 0)}` : `${Math.round(m * 3.28084)}`;
}
export function altUnit(units: "metric" | "imperial") {
  return units === "metric" ? "m" : "ft";
}
export function fmtTime(s: number) {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, "0")}`;
}
