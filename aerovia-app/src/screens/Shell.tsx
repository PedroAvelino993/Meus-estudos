import {
  BarChart3,
  Bell,
  CircleArrowUp,
  LayoutDashboard,
  Map as MapIcon,
  MoreHorizontal,
  Pause,
  Plane,
  Route as RouteIcon,
  Settings as SettingsIcon,
  ShoppingCart,
  Swords,
  TowerControl,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AIRPORT_BY_IATA } from "../data/airports";
import { useViewport } from "../ui/layout";
import { ledgerCosts, ledgerRevenue } from "../engine/engine";
import type { Notice, Speed } from "../engine/types";
import { useEngine, useGame } from "../hooks/game";
import { UiCtx, type PlannerInit, type Screen, type Selection, type UiApi } from "../hooks/ui";
import { WorldMap } from "../map/WorldMap";
import { mapApi } from "../map/mapApi";
import { AircraftPanel } from "../panels/AircraftPanel";
import { AirportPanel } from "../panels/AirportPanel";
import { CompRoutePanel, CompetitorPanel } from "../panels/CompetitorPanels";
import { ModelPanel } from "../panels/ModelPanel";
import { RoutePanel } from "../panels/RoutePanel";
import { RoutePlanner } from "../panels/RoutePlanner";
import { Logo } from "../ui/Brand";
import { clock, dateStr, money, shortDate } from "../ui/format";
import { NOTICE_ICON, NOTICE_TONE } from "../ui/helpers";
import { cx } from "../ui/kit";
import { Airports } from "./Airports";
import { Competitors } from "./Competitors";
import { Finance } from "./Finance";
import { Fleet } from "./Fleet";
import { GameOver, SettingsModal } from "./Settings";
import { Overview } from "./Overview";
import { Routes } from "./Routes";
import { Shop } from "./Shop";
import { Stats } from "./Stats";
import { Upgrades } from "./Upgrades";

interface NavItem {
  id: Screen;
  label: string;
  title: string;
  icon: LucideIcon;
}

export const NAV: NavItem[] = [
  { id: "overview", label: "Visão geral", title: "Visão geral", icon: LayoutDashboard },
  { id: "map", label: "Mapa", title: "Mapa", icon: MapIcon },
  { id: "fleet", label: "Frota", title: "Frota", icon: Plane },
  { id: "shop", label: "Comprar", title: "Comprar aeronaves", icon: ShoppingCart },
  { id: "routes", label: "Rotas", title: "Rotas", icon: RouteIcon },
  { id: "airports", label: "Aeroportos", title: "Aeroportos", icon: TowerControl },
  { id: "finance", label: "Finanças", title: "Finanças", icon: Wallet },
  { id: "upgrades", label: "Melhorias", title: "Melhorias", icon: CircleArrowUp },
  { id: "competitors", label: "Rivais", title: "Concorrentes", icon: Swords },
  { id: "stats", label: "Estatísticas", title: "Estatísticas", icon: BarChart3 },
];

const PANEL_W: Record<Screen, number> = { overview: 440, map: 0, fleet: 600, shop: 720, routes: 600, airports: 540, finance: 720, upgrades: 640, competitors: 600, stats: 640 };
const PLANNER_W = 470;
const RAIL_W = 76;

interface ToastItem {
  id: number;
  title: string;
  body?: string;
  tone: "ok" | "err" | "info";
  notice?: Notice;
}

const SCREENS: Record<Exclude<Screen, "map">, () => JSX.Element> = {
  overview: Overview,
  fleet: Fleet,
  shop: Shop,
  routes: Routes,
  airports: Airports,
  finance: Finance,
  upgrades: Upgrades,
  competitors: Competitors,
  stats: Stats,
};

export function Shell({ fresh, loaded }: { fresh: boolean; loaded: boolean }) {
  const engine = useEngine();
  const vp = useViewport();
  const mobile = vp.compact;
  const [screen, setScreen] = useState<Screen>(fresh ? "overview" : mobile ? "map" : "overview");
  const [sel, setSel] = useState<Selection | null>(null);
  const [planner, setPlanner] = useState<PlannerInit | null>(fresh ? { from: engine.s.id.base } : null);
  const [preview, setPreview] = useState<{ a: string; b: string } | null>(null);
  const [settings, setSettings] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [more, setMore] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const pickRef = useRef<((iata: string) => void) | null>(null);
  const toastSeq = useRef(0);

  const toast = useCallback((title: string, body?: string, tone: ToastItem["tone"] = "info", notice?: Notice) => {
    const id = ++toastSeq.current;
    setToasts((t) => [...t.slice(-2), { id, title, body, tone, notice }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), tone === "err" ? 6500 : 5200);
  }, []);

  useEffect(() => engine.onToast((n) => toast(n.title, n.body, n.kind === "loss" || n.kind === "finance" ? "err" : n.kind === "goal" || n.kind === "level" || n.kind === "achievement" || n.kind === "afford" ? "ok" : "info", n)), [engine, toast]);
  useEffect(() => {
    if (loaded) toast("Jogo carregado", "O tempo está pausado. Aperte ▶ (ou a barra de espaço) para continuar.", "info");
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const panelOpen = !!planner || screen !== "map";
  const panelW = planner ? PLANNER_W : PANEL_W[screen];
  // No desktop o painel nunca passa da tela nem fica embaixo do painel de detalhes (direita).
  const panelRoom = vp.w - (RAIL_W + 8) - 12 - (sel ? 412 : 0);
  const panelWEff = Math.round(Math.max(Math.min(360, vp.w - RAIL_W - 24), Math.min(panelW, panelRoom)));
  const panelInset = mobile ? 0 : RAIL_W + (panelOpen ? panelWEff + 12 : 0);

  const ui: UiApi = useMemo(
    () => ({
      screen,
      go: (s: Screen) => {
        setScreen(s);
        setMore(false);
        if (mobile) setSel(null);
      },
      sel,
      select: (s: Selection | null) => {
        if (s?.type === "airport" && pickRef.current) {
          pickRef.current(s.id);
          return;
        }
        setSel(s);
      },
      planner,
      openPlanner: (p?: PlannerInit) => {
        setPlanner(p ?? {});
        if (mobile) setSel(null);
      },
      closePlanner: () => setPlanner(null),
      focus: (lon: number, lat: number, zoom?: number) => mapApi.flyTo?.(lon, lat, zoom),
      toast: (t: string, b?: string, tone?: "ok" | "err" | "info") => toast(t, b, tone),
      settings,
      setSettings,
      preview,
      setPreview,
      panelInset,
      compact: mobile,
      registerPick: (fn) => {
        pickRef.current = fn;
      },
      open: (target) => {
        if (!target) return;
        if (target.type === "screen") {
          setScreen(target.id as Screen);
          setMore(false);
          return;
        }
        if (target.type === "aircraft" && !engine.s.fleet.some((a) => a.id === target.id)) return;
        if (target.type === "route") {
          const r = engine.routeById(target.id);
          if (!r) return;
          const A = AIRPORT_BY_IATA[r.a], B = AIRPORT_BY_IATA[r.b];
          if (Math.abs(A.lon - B.lon) < 180) mapApi.flyTo?.((A.lon + B.lon) / 2, (A.lat + B.lat) / 2, Math.min(120, Math.max(14, Math.abs(A.lon - B.lon) * 1.7, Math.abs(A.lat - B.lat) * 2.2)));
        }
        if (target.type === "airport") {
          const a = AIRPORT_BY_IATA[target.id];
          if (a) mapApi.flyTo?.(a.lon, a.lat);
        }
        setSel({ type: target.type, id: target.id } as Selection);
      },
    }),
    [screen, sel, planner, settings, preview, panelInset, mobile, toast, engine],
  );

  // atalhos de teclado
  const lastSpeed = useRef<Speed>(1);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      const s = engine.s;
      if (e.code === "Space") {
        e.preventDefault();
        if (s.speed === 0) engine.setSpeed(lastSpeed.current || 1);
        else {
          lastSpeed.current = s.speed;
          engine.setSpeed(0);
        }
      } else if (["Digit1", "Digit2", "Digit3", "Digit4"].includes(e.code)) {
        engine.setSpeed(([1, 2, 5, 10] as Speed[])[Number(e.code.slice(5)) - 1]);
      } else if (e.code === "Digit0") engine.setSpeed(0);
      else if (e.key === "Escape") {
        if (sel) setSel(null);
        else if (planner) setPlanner(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [engine, sel, planner]);

  const Current = screen !== "map" ? SCREENS[screen] : null;
  const title = NAV.find((n) => n.id === screen)?.title ?? "";

  return (
    <UiCtx.Provider value={ui}>
      <div className="relative h-full w-full overflow-hidden overflow-clip" onScroll={(e) => { const t = e.currentTarget; if (t.scrollTop || t.scrollLeft) t.scrollTo(0, 0); }}>
        <WorldMap />
        <TopBar onSettings={() => setSettings(true)} notifOpen={notifOpen} setNotifOpen={setNotifOpen} mobile={mobile} narrow={mobile && vp.w < 400} />

        {!mobile && <NavRail />}

        {/* painel da tela atual (ou planejador) */}
        {panelOpen && (
          <div
            className={cx(
              "glass cq absolute z-20 flex flex-col overflow-hidden animate-slide-in",
              mobile ? "inset-x-0 bottom-[calc(var(--tabs-h)+env(safe-area-inset-bottom))] top-[calc(var(--bar-h)+env(safe-area-inset-top))] rounded-none border-x-0" : "bottom-3 top-[68px] rounded-2xl",
            )}
            style={mobile ? undefined : { left: RAIL_W + 8, width: panelWEff }}
            key={planner ? "planner" : screen}
          >
            {planner ? (
              <RoutePlanner key={JSON.stringify(planner)} />
            ) : (
              Current && (
                <>
                  <div className="flex items-center justify-between border-b border-line px-4 py-2.5 [@media(max-height:499px)]:py-1">
                    <h2 className="font-display text-xl font-semibold [@media(max-height:499px)]:text-lg">{title}</h2>
                    <button className="rounded-lg p-2 text-ink-300 hover:bg-white/10 hover:text-white" onClick={() => setScreen("map")} aria-label="Fechar painel e ver o mapa" title="Ver o mapa">
                      <X size={18} />
                    </button>
                  </div>
                  <div className="scroll-y flex-1 px-4 py-4 [@media(max-height:499px)]:py-3">
                    <Current />
                  </div>
                </>
              )
            )}
          </div>
        )}

        {/* painel de detalhes da seleção */}
        {sel && (
          <div
            className={cx(
              "glass cq z-40 flex flex-col overflow-hidden",
              mobile ? "fixed inset-x-0 bottom-[calc(var(--tabs-h)+env(safe-area-inset-bottom))] top-[max(14dvh,calc(var(--bar-h)+env(safe-area-inset-top)))] rounded-t-2xl animate-slide-up" : "absolute bottom-3 right-3 top-[68px] w-[400px] max-w-[calc(100vw-100px)] rounded-2xl animate-slide-in",
            )}
            key={sel.type + sel.id + (sel.type === "comproute" ? sel.a + sel.b : "")}
          >
            {mobile && <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-white/25 [@media(max-height:499px)]:hidden" />}
            <SelectionPanel sel={sel} onClose={() => setSel(null)} />
          </div>
        )}

        {mobile && <BottomTabs more={more} setMore={setMore} onSettings={() => setSettings(true)} />}

        <Toasts toasts={toasts} dismiss={(id) => setToasts((t) => t.filter((x) => x.id !== id))} place={mobile ? undefined : toastPlace(panelInset, !!sel, vp.w)} max={vp.h < 500 ? 1 : mobile ? 2 : 3} />
        {settings && <SettingsModal onClose={() => setSettings(false)} />}
        <GameOver />
      </div>
    </UiCtx.Provider>
  );
}

function SelectionPanel({ sel, onClose }: { sel: Selection; onClose: () => void }) {
  switch (sel.type) {
    case "airport":
      return <AirportPanel iata={sel.id} onClose={onClose} />;
    case "route":
      return <RoutePanel id={sel.id} onClose={onClose} />;
    case "aircraft":
      return <AircraftPanel id={sel.id} onClose={onClose} />;
    case "model":
      return <ModelPanel id={sel.id} onClose={onClose} />;
    case "competitor":
      return <CompetitorPanel id={sel.id} onClose={onClose} />;
    case "comproute":
      return <CompRoutePanel id={sel.id} a={sel.a} b={sel.b} onClose={onClose} />;
  }
}

// ───────────────────────── barra superior ─────────────────────────
const SPEEDS: { v: Speed; label: ReactNode; title: string }[] = [
  { v: 0, label: <Pause size={14} />, title: "Pausar (barra de espaço)" },
  { v: 1, label: "1x", title: "Velocidade 1x (tecla 1)" },
  { v: 2, label: "2x", title: "Velocidade 2x (tecla 2)" },
  { v: 5, label: "5x", title: "Velocidade 5x (tecla 3)" },
  { v: 10, label: "10x", title: "Velocidade 10x (tecla 4)" },
];

function SpeedControl({ compact, narrow }: { compact?: boolean; narrow?: boolean }) {
  const { e, s } = useGame();
  return (
    <div className="flex items-center rounded-lg border border-line bg-night-850 p-0.5" role="group" aria-label="Velocidade do jogo">
      {SPEEDS.map((x) => (
        <button
          key={x.v}
          title={x.title}
          aria-label={x.title}
          aria-pressed={s.speed === x.v}
          onClick={() => e.setSpeed(x.v)}
          className={cx(
            "flex items-center justify-center rounded-md font-mono font-semibold transition",
            narrow ? "h-7 min-w-[25px] px-0.5 text-[11px]" : compact ? "h-7 min-w-[28px] px-1 text-[11px]" : "h-8 min-w-[36px] px-1.5 text-xs",
            s.speed === x.v ? (x.v === 0 ? "bg-amber-400 text-night-950" : "bg-cyan-400 text-night-950") : "text-ink-300 hover:bg-white/10 hover:text-white",
          )}
        >
          {x.label}
        </button>
      ))}
    </div>
  );
}

function TopBar({ onSettings, notifOpen, setNotifOpen, mobile, narrow }: { onSettings: () => void; notifOpen: boolean; setNotifOpen: (v: boolean) => void; mobile: boolean; narrow: boolean }) {
  const { e, s } = useGame();
  const info = e.levelInfo();
  const today = ledgerRevenue(s.ledger) - ledgerCosts(s.ledger);
  const unread = s.notices.filter((n) => !n.read).length;
  const ui = useUiSafe();
  return (
    <>
      <header className={cx("glass safe-top absolute inset-x-0 top-0 z-30 flex items-center overflow-hidden whitespace-nowrap rounded-none border-x-0 border-t-0", mobile ? "h-[calc(var(--bar-h)+env(safe-area-inset-top))] px-2" : "h-14 gap-3 px-3", narrow ? "gap-1.5" : "gap-2")}>
        <button className={cx("min-w-0 items-center gap-2", narrow ? "hidden" : "flex")} onClick={() => ui?.go("overview")} aria-label="Visão geral">
          <Logo logo={s.id.logo} c1={s.id.color1} c2={s.id.color2} size={mobile ? 30 : 36} />
          {!mobile && (
            <div className="min-w-0 text-left">
              <div className="max-w-[180px] truncate font-display text-[15px] font-semibold leading-tight">{s.id.name}</div>
              <div className="text-[11px] text-ink-400">
                {s.id.code} · nível {info.lv.level} · {Math.round(s.reputation)} rep.
              </div>
            </div>
          )}
        </button>
        <div className={cx("flex items-center", narrow ? "gap-1.5" : "gap-2", mobile ? (narrow ? "" : "ml-auto") : "ml-4")}>
          <div className="text-right leading-tight">
            <div className={cx("font-mono font-semibold", mobile ? "text-[15px]" : "text-base")}>{clock(s.time)}</div>
            <div className="text-[10.5px] text-ink-400">{mobile ? shortDate(s.time) : dateStr(s.time, true)}</div>
          </div>
          <SpeedControl compact={mobile} narrow={narrow} />
        </div>
        <div className={cx("flex items-center", narrow ? "ml-auto gap-1" : "gap-2", !mobile && "ml-auto")}>
          <button className="text-right leading-tight" onClick={() => ui?.go("finance")} aria-label="Finanças">
            <div className={cx("num font-semibold", mobile ? "text-[15px]" : "text-lg", s.cash < 0 && "text-bad")}>{money(s.cash)}</div>
            <div className={cx("text-[10.5px]", today >= 0 ? "text-emerald-300/90" : "text-red-300/90")}>{mobile ? money(today, { sign: true }) : `hoje ${money(today, { sign: true })}`}</div>
          </button>
          {!mobile && (
            <div className="w-28" title={`${Math.round(info.progress * 100)}% para o próximo nível`}>
              <div className="flex justify-between text-[11px]">
                <span className="font-semibold text-cyan-300">Nível {info.lv.level}</span>
                <span className="text-ink-400">{Math.round(info.progress * 100)}%</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-cyan-400 transition-[width] duration-500" style={{ width: `${info.progress * 100}%` }} />
              </div>
            </div>
          )}
          <button className={cx("relative rounded-lg text-ink-200 hover:bg-white/10", narrow ? "p-1.5" : "p-2")} onClick={() => setNotifOpen(!notifOpen)} aria-label={`Notificações (${unread} novas)`}>
            <Bell size={18} />
            {unread > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-night-950">{unread > 99 ? "99+" : unread}</span>}
          </button>
          {!mobile && (
            <button className="rounded-lg p-2 text-ink-200 hover:bg-white/10" onClick={onSettings} aria-label="Configurações">
              <SettingsIcon size={18} />
            </button>
          )}
        </div>
      </header>
      {notifOpen && <Notifications onClose={() => setNotifOpen(false)} mobile={mobile} />}
    </>
  );
}

function useUiSafe() {
  return useContext(UiCtx);
}

function Notifications({ onClose, mobile }: { onClose: () => void; mobile: boolean }) {
  const { e, s } = useGame();
  const ui = useUiSafe();
  const list = [...s.notices].reverse().slice(0, 80);
  return (
    <>
      <div className="fixed inset-0 z-40" onPointerDown={onClose} />
      <div className={cx("glass fixed z-50 flex flex-col overflow-hidden animate-fade-in", mobile ? "inset-x-2 bottom-[calc(var(--tabs-h)+4px+env(safe-area-inset-bottom))] top-[calc(var(--bar-h)+4px+env(safe-area-inset-top))] rounded-2xl" : "right-3 top-[64px] max-h-[72vh] w-[400px] rounded-2xl")}>
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
          <h3 className="font-display text-lg font-semibold">Notificações</h3>
          <div className="flex items-center gap-1">
            <button className="text-xs font-semibold text-cyan-300 hover:underline" onClick={() => e.markAllRead()}>
              Marcar como lidas
            </button>
            <button className="rounded-lg p-1.5 text-ink-300 hover:bg-white/10" onClick={onClose} aria-label="Fechar notificações">
              <X size={16} />
            </button>
          </div>
        </div>
        <div className="scroll-y flex-1">
          {list.length === 0 && <p className="p-4 text-sm text-ink-400">Nada por aqui ainda.</p>}
          {list.map((n) => {
            const Icon = NOTICE_ICON[n.kind];
            return (
              <button
                key={n.id}
                className={cx("flex w-full gap-3 border-b border-white/5 px-4 py-2.5 text-left hover:bg-white/5", !n.read && "bg-cyan-400/5")}
                onClick={() => {
                  n.read = true;
                  ui?.open(n.target);
                  e.emit();
                  onClose();
                }}
              >
                <Icon size={16} className={cx("mt-0.5 shrink-0", NOTICE_TONE[n.kind])} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className={cx("text-sm", !n.read ? "font-semibold text-ink-100" : "text-ink-200")}>{n.title}</span>
                    <span className="shrink-0 text-[10.5px] text-ink-500">
                      {shortDate(n.at)} {clock(n.at)}
                    </span>
                  </span>
                  <span className="block text-xs text-ink-400">{n.body}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

// ───────────────────────── navegação ─────────────────────────
function useBadges(): Partial<Record<Screen, number>> {
  const { s } = useGame();
  return {
    fleet: s.fleet.filter((a) => !a.routeId).length,
    routes: s.routes.filter((r) => r.lossDays > 0).length,
  };
}

function NavRail() {
  const ui = useUiSafe()!;
  const badges = useBadges();
  return (
    <nav className="glass no-scrollbar absolute bottom-3 left-2 top-[68px] z-30 flex w-[68px] flex-col items-center gap-0.5 overflow-y-auto rounded-2xl py-2" aria-label="Menu principal">
      {NAV.map((n) => {
        const on = ui.screen === n.id && !ui.planner;
        const b = badges[n.id];
        return (
          <button
            key={n.id}
            onClick={() => {
              ui.closePlanner();
              ui.go(n.id);
            }}
            className={cx("relative flex w-[60px] shrink-0 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium transition [@media(max-height:639px)]:py-2", on ? "bg-cyan-400/15 text-cyan-300" : "text-ink-300 hover:bg-white/5 hover:text-white")}
            aria-current={on ? "page" : undefined}
            title={n.title}
          >
            <n.icon size={19} />
            <span className="w-full truncate px-0.5 text-center [@media(max-height:639px)]:hidden">{n.label}</span>
            {!!b && <span className="absolute right-2 top-1 h-2 w-2 rounded-full bg-amber-400" />}
          </button>
        );
      })}
    </nav>
  );
}

function BottomTabs({ more, setMore, onSettings }: { more: boolean; setMore: (v: boolean) => void; onSettings: () => void }) {
  const ui = useUiSafe()!;
  const badges = useBadges();
  const main: Screen[] = ["overview", "map", "fleet", "routes"];
  const rest = NAV.filter((n) => !main.includes(n.id));
  return (
    <>
      {more && (
        <>
          <div className="fixed inset-0 z-40 bg-black/50" onPointerDown={() => setMore(false)} />
          <div className="glass fixed inset-x-2 bottom-[calc(var(--tabs-h)+6px+env(safe-area-inset-bottom))] z-50 grid grid-cols-3 gap-1.5 rounded-2xl p-2 animate-slide-up [@media(max-height:499px)]:grid-cols-7">
            {rest.map((n) => (
              <button
                key={n.id}
                onClick={() => {
                  ui.closePlanner();
                  ui.go(n.id);
                }}
                className={cx("flex flex-col items-center gap-1 rounded-xl px-1 py-3 text-xs [@media(max-height:499px)]:py-2", ui.screen === n.id ? "bg-cyan-400/15 text-cyan-300" : "text-ink-200 hover:bg-white/5")}
              >
                <n.icon size={20} />
                {n.title}
              </button>
            ))}
            <button
              onClick={() => {
                setMore(false);
                onSettings();
              }}
              className="flex flex-col items-center gap-1 rounded-xl px-1 py-3 text-xs text-ink-200 hover:bg-white/5 [@media(max-height:499px)]:py-2"
            >
              <SettingsIcon size={20} />
              Configurações
            </button>
          </div>
        </>
      )}
      <nav className="glass safe-bottom safe-x fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 rounded-none border-x-0 border-b-0" aria-label="Menu principal">
        {main.map((id) => {
          const n = NAV.find((x) => x.id === id)!;
          const on = ui.screen === id && !ui.planner && !more;
          return (
            <button
              key={id}
              onClick={() => {
                ui.closePlanner();
                ui.go(id);
              }}
              className={cx("relative flex h-[var(--tabs-h)] flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium [@media(max-height:499px)]:flex-row [@media(max-height:499px)]:gap-2 [@media(max-height:499px)]:text-xs", on ? "text-cyan-300" : "text-ink-300")}
            >
              <n.icon size={20} />
              {n.label}
              {!!badges[id] && <span className="absolute right-[30%] top-2 h-2 w-2 rounded-full bg-amber-400" />}
            </button>
          );
        })}
        <button onClick={() => setMore(!more)} className={cx("flex h-[var(--tabs-h)] flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium [@media(max-height:499px)]:flex-row [@media(max-height:499px)]:gap-2 [@media(max-height:499px)]:text-xs", more || !main.includes(ui.screen) ? "text-cyan-300" : "text-ink-300")}>
          <MoreHorizontal size={20} />
          Mais
        </button>
      </nav>
    </>
  );
}

// ───────────────────────── avisos rápidos ─────────────────────────
/** Posição dos avisos no desktop: na área livre do mapa; se ela for estreita, sobre o painel da esquerda. */
function toastPlace(panelInset: number, drawer: boolean, vw: number): { left: number; width: number } {
  const free = vw - panelInset - (drawer ? 412 : 0) - 24;
  if (free >= 300) return { left: panelInset + 12, width: Math.min(360, free) };
  return { left: RAIL_W + 20, width: 340 };
}

function Toasts({ toasts, dismiss, place, max = 3 }: { toasts: ToastItem[]; dismiss: (id: number) => void; place?: { left: number; width: number }; max?: number }) {
  const ui = useUiSafe();
  if (!toasts.length) return null;
  return (
    <div className={cx("pointer-events-none fixed z-[70] flex flex-col gap-2", !place ? "inset-x-2 top-[calc(var(--bar-h)+6px+env(safe-area-inset-top))] sm:right-auto sm:w-[400px]" : "bottom-4")} style={place} aria-live="polite">
      {toasts.slice(-max).map((t) => {
        const Icon = t.notice ? NOTICE_ICON[t.notice.kind] : null;
        return (
          <button
            key={t.id}
            className={cx(
              "glass pointer-events-auto flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-left animate-slide-up",
              t.tone === "err" ? "!border-red-400/40" : t.tone === "ok" ? "!border-emerald-400/40" : "!border-cyan-400/25",
            )}
            onClick={() => {
              if (t.notice) {
                t.notice.read = true;
                ui?.open(t.notice.target);
              }
              dismiss(t.id);
            }}
          >
            {Icon && <Icon size={16} className={cx("mt-0.5 shrink-0", NOTICE_TONE[t.notice!.kind])} />}
            <span className="min-w-0">
              <span className="block text-sm font-semibold">{t.title}</span>
              {t.body && <span className="block text-xs text-ink-300">{t.body}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
