import { createContext, useContext } from "react";

export type Screen = "overview" | "map" | "fleet" | "shop" | "routes" | "airports" | "finance" | "upgrades" | "competitors" | "stats";

export type Selection =
  | { type: "airport"; id: string }
  | { type: "route"; id: string }
  | { type: "aircraft"; id: string }
  | { type: "model"; id: string }
  | { type: "competitor"; id: string }
  | { type: "comproute"; id: string; a: string; b: string };

export interface PlannerInit {
  from?: string;
  to?: string;
  aircraftId?: string;
}

export interface UiApi {
  screen: Screen;
  go: (s: Screen) => void;
  sel: Selection | null;
  select: (s: Selection | null) => void;
  planner: PlannerInit | null;
  openPlanner: (p?: PlannerInit) => void;
  closePlanner: () => void;
  focus: (lon: number, lat: number, zoom?: number) => void;
  toast: (title: string, body?: string, tone?: "ok" | "err" | "info") => void;
  settings: boolean;
  setSettings: (v: boolean) => void;
  /** Rota em planejamento, desenhada tracejada no mapa. */
  preview: { a: string; b: string } | null;
  setPreview: (p: { a: string; b: string } | null) => void;
  /** Largura (px) coberta pelo painel lateral no desktop, para centralizar o mapa na área livre. */
  panelInset: number;
  /** Layout compacto (celular/tablet): abas embaixo e painéis em tela cheia. */
  compact: boolean;
  /** Enquanto o planejador está aberto, clicar num aeroporto do mapa escolhe o destino. */
  registerPick: (fn: ((iata: string) => void) | null) => void;
  /** Navega até o alvo de uma notificação. */
  open: (target: { type: "aircraft" | "route" | "airport" | "screen"; id: string } | undefined) => void;
}

export interface AppActions {
  newGame: () => void;
  load: (text: string) => string | null;
}

export const AppCtx = createContext<AppActions | null>(null);

export function useApp(): AppActions {
  const a = useContext(AppCtx);
  if (!a) throw new Error("AppCtx ausente");
  return a;
}

export const UiCtx = createContext<UiApi | null>(null);

export function useUi(): UiApi {
  const u = useContext(UiCtx);
  if (!u) throw new Error("UiCtx ausente");
  return u;
}
