import { useEffect, useRef, useState } from "react";
import { BatteryFull, BatteryLow, BatteryMedium, Crosshair, ExternalLink, Pause, Settings as Gear, Smartphone, Hand, Gamepad2 } from "lucide-react";
import type { Engine, Telemetry } from "../engine/Engine";
import { formatLatLon } from "../engine/geo";
import type { Settings } from "../lib/settings";
import type { SensorStatus } from "../sensors/MotionController";
import { altUnit, fmtAlt, fmtDist, fmtSpeed, fmtTime, speedUnit, useAnimationFrame } from "./hooks";

const R2D = 180 / Math.PI;

/** Fita de bússola no topo (fluida: lê o rumo a cada quadro). */
export function Compass({ engine, t }: { engine: Engine; t: Telemetry }) {
  const tape = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const homeRef = useRef<HTMLDivElement>(null);
  const PX = 2.2; // px por grau
  useAnimationFrame(() => {
    const s = engine.state;
    if (!s) return;
    const hdg = ((s.yaw * R2D) % 360 + 360) % 360;
    if (tape.current) tape.current.style.transform = `translateX(${-hdg * PX}px)`;
    if (label.current) label.current.textContent = String(Math.round(hdg)).padStart(3, "0");
    if (homeRef.current) {
      const b = engine.telemetry.bearingHome;
      const x = Math.max(-80, Math.min(80, b * PX));
      homeRef.current.style.transform = `translateX(${x}px)`;
      homeRef.current.style.opacity = engine.telemetry.distHome > 5 ? "1" : "0";
    }
  });
  const marks = [];
  for (let d = -180; d <= 540; d += 15) {
    const n = ((d % 360) + 360) % 360;
    const card = { 0: "N", 90: "L", 180: "S", 270: "O" }[n as 0 | 90 | 180 | 270];
    marks.push(
      <div key={d} className="absolute top-0 flex -translate-x-1/2 flex-col items-center" style={{ left: d * PX }}>
        <div className={`w-px ${n % 45 === 0 ? "h-2.5 bg-white/80" : "h-1.5 bg-white/40"}`} />
        {card ? (
          <span className={`mt-0.5 text-[10px] font-bold ${card === "N" ? "text-accent-300" : "text-white/85"}`}>{card}</span>
        ) : n % 45 === 0 ? (
          <span className="mt-0.5 text-[9px] text-white/50">{n}</span>
        ) : null}
      </div>,
    );
  }
  return (
    <div className="pointer-events-none flex flex-col items-center" aria-label={`Rumo ${Math.round(t.heading)} graus`}>
      <div className="relative h-7 w-[180px] overflow-hidden" style={{ maskImage: "linear-gradient(90deg, transparent, #000 20%, #000 80%, transparent)" }}>
        <div className="absolute left-1/2 top-0 h-full" ref={tape}>
          {marks}
        </div>
        <div className="absolute left-1/2 top-0 h-full" ref={homeRef}>
          <span className="absolute -translate-x-1/2 text-[9px] font-black text-accent-300" style={{ top: 13 }}>H</span>
        </div>
      </div>
      <div className="-mt-0.5 rounded-md bg-black/45 px-1.5 py-0.5 text-[11px] font-semibold text-white num">
        <span ref={label}>000</span>°
      </div>
    </div>
  );
}

export function BatteryChip({ v, landed }: { v: number; landed: boolean }) {
  const pct = Math.round(v * 100);
  const color = pct <= 10 ? "text-bad" : pct <= 20 ? "text-warn" : "text-ink-100";
  const Icon = pct > 60 ? BatteryFull : pct > 20 ? BatteryMedium : BatteryLow;
  return (
    <div className={`chip glass ${color} ${pct <= 10 && !landed ? "animate-pulse" : ""}`} title="Bateria simulada">
      <Icon size={14} />
      <span className="num">{pct}%</span>
    </div>
  );
}

/** Indicador do sinal dos sensores (taxa de leituras). */
export function SensorChip({ status, hz, mode, lastSource }: { status: SensorStatus; hz: number; mode: Settings["controlMode"]; lastSource: string | null }) {
  const motionMode = mode !== "touch";
  const bars = status !== "active" ? 0 : hz >= 50 ? 4 : hz >= 30 ? 3 : hz >= 15 ? 2 : 1;
  const label = motionMode
    ? status === "active"
      ? mode === "both"
        ? "Motion + Toque"
        : "Motion"
      : status === "waiting" || status === "requesting"
        ? "Sensores…"
        : "Sem sensores"
    : "Toque";
  const Icon = lastSource === "gamepad" ? Gamepad2 : motionMode ? Smartphone : Hand;
  return (
    <div className={`chip glass ${motionMode && status !== "active" ? "text-warn" : "text-ink-100"}`} title={motionMode ? `Sensores: ${hz} leituras/s` : "Modo toque"}>
      <Icon size={13} />
      <span>{label}</span>
      {motionMode && (
        <span className="ml-0.5 flex items-end gap-[2px]" aria-label={`${bars} de 4`}>
          {[1, 2, 3, 4].map((i) => (
            <span key={i} className={`w-[3px] rounded-sm ${i <= bars ? "bg-accent-400" : "bg-white/20"}`} style={{ height: 3 + i * 2 }} />
          ))}
        </span>
      )}
    </div>
  );
}

/** Telemetria principal (canto superior esquerdo). */
export function TelemetryPanel({ t, units }: { t: Telemetry; units: Settings["units"] }) {
  return (
    <div className="glass pointer-events-none rounded-2xl px-3 py-2">
      <div className="flex items-baseline gap-1">
        <span className="text-[26px] font-semibold leading-none num">{fmtSpeed(t.speed, units)}</span>
        <span className="text-[10px] font-semibold text-ink-300">{speedUnit(units)}</span>
      </div>
      <div className="mt-1.5 grid grid-cols-[auto_auto] gap-x-3 gap-y-0.5 text-[11px]">
        <span className="label !text-[9px]">Alt</span>
        <span className="num text-ink-100">
          {fmtAlt(t.altHome, units)} {altUnit(units)}
        </span>
        <span className="label !text-[9px]">Solo</span>
        <span className="num text-ink-100">{t.agl === null ? "—" : `${fmtAlt(t.agl, units)} ${altUnit(units)}`}</span>
        <span className="label !text-[9px]">V/S</span>
        <span className="num text-ink-100">{t.vspeed >= 0 ? "+" : ""}{t.vspeed.toFixed(1)} m/s</span>
        <span className="label !text-[9px]">Casa</span>
        <span className="num text-ink-100">{fmtDist(t.distHome, units)}</span>
        <span className="label !text-[9px]">Voo</span>
        <span className="num text-ink-100">{fmtTime(t.flightTime)}</span>
      </div>
    </div>
  );
}

/** Radar de localização: casa, rastro e direção (gira com o drone). */
export function MiniMap({ t, expanded, onToggle }: { t: Telemetry; expanded: boolean; onToggle: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const size = expanded ? 168 : 92;
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = size * dpr;
    c.height = size * dpr;
    const g = c.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, size, size);
    const cx = size / 2;
    // escala automática: mostra a casa dentro do radar
    const dHome = Math.hypot(t.homeX - t.posX, t.homeZ - t.posZ);
    const range = Math.max(100, Math.min(20000, dHome * 1.3));
    const ppm = (size / 2 - 8) / range;
    if (Math.abs(scale - range) > 1) setScale(range);
    const rot = -t.yaw; // o nariz do drone aponta para cima
    const toScreen = (x: number, z: number) => {
      const dx = x - t.posX;
      const dz = z - t.posZ;
      const rx = dx * Math.cos(rot) - dz * Math.sin(rot);
      const rz = dx * Math.sin(rot) + dz * Math.cos(rot);
      return [cx + rx * ppm, cx + rz * ppm];
    };
    g.save();
    g.beginPath();
    g.arc(cx, cx, size / 2 - 1, 0, Math.PI * 2);
    g.clip();
    g.fillStyle = "rgba(8,12,20,0.55)";
    g.fill();
    g.strokeStyle = "rgba(255,255,255,0.08)";
    for (const k of [0.33, 0.66]) {
      g.beginPath();
      g.arc(cx, cx, (size / 2) * k, 0, Math.PI * 2);
      g.stroke();
    }
    // rastro
    if (t.trail.length > 1) {
      g.strokeStyle = "rgba(94,234,212,0.55)";
      g.lineWidth = 1.5;
      g.beginPath();
      t.trail.forEach((p, i) => {
        const [x, y] = toScreen(p.x, p.z);
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      });
      const [lx, ly] = toScreen(t.posX, t.posZ);
      g.lineTo(lx, ly);
      g.stroke();
    }
    // casa
    const [hx, hy] = toScreen(t.homeX, t.homeZ);
    g.fillStyle = "#5eead4";
    g.font = "bold 10px system-ui";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.beginPath();
    g.arc(hx, hy, 6, 0, Math.PI * 2);
    g.fillStyle = "rgba(94,234,212,0.25)";
    g.fill();
    g.fillStyle = "#5eead4";
    g.fillText("H", hx, hy + 0.5);
    // norte
    const nAng = rot;
    const nx = cx + Math.sin(-nAng) * (size / 2 - 8);
    const ny = cx - Math.cos(-nAng) * (size / 2 - 8);
    g.fillStyle = "#f87171";
    g.font = "bold 9px system-ui";
    g.fillText("N", nx, ny);
    g.restore();
    // drone
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.moveTo(cx, cx - 7);
    g.lineTo(cx + 5, cx + 5);
    g.lineTo(cx, cx + 2);
    g.lineTo(cx - 5, cx + 5);
    g.closePath();
    g.fill();
  }, [t, size, scale]);
  return (
    <button type="button" onClick={onToggle} className="pointer-events-auto block rounded-full" aria-label="Mapa de localização (toque para ampliar)">
      <canvas ref={ref} style={{ width: size, height: size }} className="rounded-full border border-white/15" />
      <span className="mt-0.5 block text-center text-[9px] text-white/60 num">{fmtDist(scale, "metric")}</span>
    </button>
  );
}

export function CoordsLine({ t }: { t: Telemetry }) {
  return (
    <a
      className="pointer-events-auto inline-flex items-center gap-1 rounded-md bg-black/35 px-1.5 py-0.5 text-[10px] text-white/75 num"
      href={`https://www.google.com/maps/@${t.lat.toFixed(6)},${t.lon.toFixed(6)},18z`}
      target="_blank"
      rel="noreferrer"
      title="Abrir no Google Maps"
    >
      <Crosshair size={10} />
      {formatLatLon(t.lat, t.lon)}
      <ExternalLink size={9} className="opacity-60" />
    </a>
  );
}

export function TopRightButtons({ onPause, onSettings }: { onPause: () => void; onSettings: () => void }) {
  return (
    <div className="pointer-events-auto flex gap-2">
      <button type="button" className="btn-icon" aria-label="Pausar" onClick={onPause}>
        <Pause size={18} />
      </button>
      <button type="button" className="btn-icon" aria-label="Configurações" onClick={onSettings}>
        <Gear size={18} />
      </button>
    </div>
  );
}

/** Atribuição obrigatória do Google: logotipo + créditos dos dados visíveis. */
export function Attribution({ text, google, osm }: { text: string; google: boolean; osm?: boolean }) {
  const [open, setOpen] = useState(false);
  if (!google && !osm) return null;
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-end justify-between gap-3 safe-pl safe-pr safe-pb" data-testid="attribution">
      {google ? (
        <img src="./google-logo-white.png" alt="Google" width={59} height={18} className="pointer-events-none h-[18px] w-auto drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]" />
      ) : (
        <span />
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`pointer-events-auto max-w-[62%] text-right text-[9.5px] leading-tight text-white/85 drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)] ${open ? "" : "truncate"}`}
        title="Créditos dos dados"
      >
        {google ? text || "Dados do mapa: Google" : "© colaboradores do OpenStreetMap"}
      </button>
    </div>
  );
}
