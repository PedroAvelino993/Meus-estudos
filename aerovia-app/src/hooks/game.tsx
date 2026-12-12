import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import type { GameEngine } from "../engine/engine";
import { saveLocal } from "../engine/save";
import { setCurrency } from "../ui/format";

const GameCtx = createContext<GameEngine | null>(null);

/** Roda o laço do jogo (requestAnimationFrame), atualiza a interface ~4x/s e salva sozinho. */
export function GameProvider({ engine, children }: { engine: GameEngine; children: ReactNode }) {
  useEffect(() => {
    (window as unknown as { aerovia?: GameEngine }).aerovia = engine;
    let last = performance.now();
    let raf = 0;
    const loop = (t: number) => {
      engine.tick(t - last);
      last = t;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const ui = window.setInterval(() => {
      if (engine.s.speed > 0) engine.emit();
    }, 260);
    const save = () => {
      if (!engine.retired) saveLocal(engine.s);
    };
    const auto = window.setInterval(save, 12_000);
    const onVis = () => {
      if (document.visibilityState === "hidden") save();
      last = performance.now();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", save);
    window.addEventListener("beforeunload", save);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(ui);
      clearInterval(auto);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", save);
      window.removeEventListener("beforeunload", save);
      save();
    };
  }, [engine]);
  return <GameCtx.Provider value={engine}>{children}</GameCtx.Provider>;
}

export function useEngine(): GameEngine {
  const e = useContext(GameCtx);
  if (!e) throw new Error("GameProvider ausente");
  return e;
}

/** Lê o estado e re-renderiza quando o motor emite mudanças. */
export function useGame() {
  const e = useEngine();
  const v = useSyncExternalStore(
    (cb) => e.subscribe(cb),
    () => e.version,
  );
  setCurrency(e.s.settings.currency, e.s.settings.brlRate);
  return { e, s: e.s, v };
}
