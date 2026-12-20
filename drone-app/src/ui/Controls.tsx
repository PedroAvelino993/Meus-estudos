import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Camera,
  Gauge,
  Home,
  PlaneLanding,
  PlaneTakeoff,
  RotateCcw,
  RotateCw,
  Sparkles,
  Square,
  Zap,
} from "lucide-react";
import type { Engine, Telemetry } from "../engine/Engine";
import type { TouchControls } from "../engine/InputManager";
import type { CameraMode, Settings } from "../lib/settings";
import { MANEUVER_LABELS, type ManeuverKind } from "../sim/maneuvers";
import { useAnimationFrame } from "./hooks";

/** Alavanca virtual. Escreve em touch.left / touch.right do InputManager. */
export function Joystick({
  engine,
  side,
  label,
  size = 132,
}: {
  engine: Engine;
  side: "left" | "right";
  label: string;
  size?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const pid = useRef<number | null>(null);
  const center = useRef({ x: 0, y: 0 });
  const R = size / 2 - 18;

  const set = (x: number, y: number) => {
    const t = engine.input.touch as TouchControls;
    t[side] = { x, y };
    if (knob.current) knob.current.style.transform = `translate(${x * R}px, ${-y * R}px)`;
  };

  useEffect(() => () => set(0, 0), []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      ref={ref}
      role="application"
      aria-label={label}
      data-stick={side}
      className="relative select-none rounded-full border border-white/15 bg-black/25 backdrop-blur-sm"
      style={{ width: size, height: size, touchAction: "none" }}
      onPointerDown={(e) => {
        if (pid.current !== null) return;
        pid.current = e.pointerId;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        const r = ref.current!.getBoundingClientRect();
        center.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        move(e.clientX, e.clientY);
        engine.audio.unlock();
      }}
      onPointerMove={(e) => {
        if (e.pointerId === pid.current) move(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (e.pointerId === pid.current) {
          pid.current = null;
          set(0, 0);
        }
      }}
      onPointerCancel={() => {
        pid.current = null;
        set(0, 0);
      }}
    >
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="absolute h-px w-3/4 bg-white/10" />
        <div className="absolute h-3/4 w-px bg-white/10" />
      </div>
      <div
        ref={knob}
        className="pointer-events-none absolute left-1/2 top-1/2 -ml-[22px] -mt-[22px] h-11 w-11 rounded-full border border-white/40 bg-white/25 shadow-lg"
      />
      <span className="pointer-events-none absolute -bottom-5 left-0 right-0 text-center text-[9px] font-semibold uppercase tracking-[0.16em] text-white/50">
        {label}
      </span>
    </div>
  );

  function move(cx: number, cy: number) {
    let x = (cx - center.current.x) / R;
    let y = -(cy - center.current.y) / R;
    const m = Math.hypot(x, y);
    if (m > 1) {
      x /= m;
      y /= m;
    }
    set(x, y);
  }
}

/** Botão de "segurar" (ativo enquanto pressionado). */
export function HoldButton({
  engine,
  field,
  children,
  label,
  className = "",
}: {
  engine: Engine;
  field: "up" | "down" | "boost" | "brake" | "yawL" | "yawR";
  children: ReactNode;
  label: string;
  className?: string;
}) {
  const [on, setOn] = useState(false);
  const setVal = (v: boolean) => {
    engine.input.touch[field] = v;
    setOn(v);
  };
  useEffect(() => () => {
    engine.input.touch[field] = false;
  }, [engine, field]);
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`flex select-none items-center justify-center rounded-2xl border text-ink-100 transition ${
        on ? "border-accent-400/70 bg-accent-400/25" : "border-white/15 bg-black/30 backdrop-blur-sm"
      } ${className}`}
      style={{ touchAction: "none" }}
      onPointerDown={(e) => {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        setVal(true);
        engine.audio.unlock();
      }}
      onPointerUp={() => setVal(false)}
      onPointerCancel={() => setVal(false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  );
}

/** Indicador do comando atual vindo do movimento do celular (bolha). */
export function MotionBubble({ engine, size = 64 }: { engine: Engine; size?: number }) {
  const dot = useRef<HTMLDivElement>(null);
  const yawBar = useRef<HTMLDivElement>(null);
  useAnimationFrame(() => {
    const o = engine.input.motion.pipeline.output;
    const r = size / 2 - 7;
    if (dot.current) dot.current.style.transform = `translate(${o.right * r}px, ${-o.fwd * r}px)`;
    if (yawBar.current) {
      const y = engine.settings.tuning.yawMode === "absolute" ? 0 : o.yaw;
      yawBar.current.style.transform = `scaleX(${Math.abs(y)})`;
      yawBar.current.style.transformOrigin = y >= 0 ? "left" : "right";
    }
  });
  return (
    <div className="flex flex-col items-center gap-1" aria-hidden>
      <div className="relative rounded-full border border-white/20 bg-black/20" style={{ width: size, height: size }}>
        <div className="absolute left-1/2 top-0 h-full w-px bg-white/10" />
        <div className="absolute left-0 top-1/2 h-px w-full bg-white/10" />
        <div className="absolute left-1/2 top-1/2 -ml-[6px] -mt-[6px] h-3 w-3 rounded-full bg-accent-400 shadow-[0_0_10px_rgba(94,234,212,0.8)]" ref={dot} />
      </div>
      <div className="relative h-1 w-14 overflow-hidden rounded bg-white/10">
        <div className="absolute left-1/2 top-0 h-full w-1/2 bg-accent-400" ref={yawBar} />
      </div>
    </div>
  );
}

const CAMERA_LABEL: Record<CameraMode, string> = { fpv: "FPV", chase: "3ª pessoa", cinematic: "Cinema", free: "Livre" };
export const CAMERA_ORDER: CameraMode[] = ["chase", "fpv", "cinematic", "free"];

const MANEUVERS: ManeuverKind[] = ["flipF", "flipB", "rollL", "rollR", "loop", "spinL", "spinR", "orbit", "turn180"];

/** Trilho de ações à direita: câmera, manobras, retorno, pouso, velocidade. */
export function ActionRail({
  engine,
  t,
  settings,
  onCamera,
  onSpeed,
  horizontal = false,
}: {
  engine: Engine;
  t: Telemetry;
  settings: Settings;
  onCamera: (m: CameraMode) => void;
  onSpeed: () => void;
  horizontal?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const cam = t.camera;
  return (
    <div className={`pointer-events-auto relative flex gap-2 ${horizontal ? "flex-row items-end" : "flex-col items-end"}`}>
      <RailButton label={`Câmera: ${CAMERA_LABEL[cam]}`} onClick={() => onCamera(CAMERA_ORDER[(CAMERA_ORDER.indexOf(cam) + 1) % CAMERA_ORDER.length])}>
        <Camera size={18} />
        <span className="text-[9px] font-bold uppercase tracking-wide">{CAMERA_LABEL[cam]}</span>
      </RailButton>
      <RailButton label="Manobras" active={open} onClick={() => setOpen((o) => !o)}>
        <Sparkles size={18} />
        <span className="text-[9px] font-bold uppercase tracking-wide">Manobra</span>
      </RailButton>
      <RailButton label={t.rth ? "Cancelar retorno" : "Voltar para casa"} active={t.rth} onClick={() => (t.rth ? engine.cancelRTH() : engine.startRTH())} disabled={t.landed}>
        <Home size={18} />
        <span className="text-[9px] font-bold uppercase tracking-wide">{t.rth ? "Cancelar" : "Casa"}</span>
      </RailButton>
      <RailButton label={t.landed ? "Decolar" : "Pousar"} onClick={() => engine.toggleLand()}>
        {t.landed ? <PlaneTakeoff size={18} /> : <PlaneLanding size={18} />}
        <span className="text-[9px] font-bold uppercase tracking-wide">{t.landed ? "Decolar" : "Pousar"}</span>
      </RailButton>
      <RailButton label="Nível de velocidade" onClick={onSpeed}>
        <Gauge size={18} />
        <span className="text-[9px] font-bold uppercase tracking-wide">{engine.speedLabel(settings.flight.level)}</span>
      </RailButton>
      {open && (
        <div
          className={`glass-strong absolute z-20 grid w-[232px] grid-cols-2 gap-1.5 rounded-2xl p-2 animate-fade-in ${
            horizontal ? "bottom-[62px] left-1/2 -translate-x-1/2" : "right-[64px] top-10"
          }`}
        >
          {MANEUVERS.map((k) => (
            <button
              key={k}
              type="button"
              className="rounded-xl bg-white/5 px-2 py-2.5 text-left text-[12px] font-semibold text-ink-100 active:bg-accent-400/25"
              onClick={() => {
                engine.maneuverRequest(k);
                setOpen(false);
              }}
            >
              {MANEUVER_LABELS[k]}
            </button>
          ))}
          <p className="col-span-2 px-1 pt-1 text-[10.5px] leading-snug text-ink-400">
            {settings.tuning.gestures && settings.controlMode !== "touch"
              ? "Gestos: piparote rápido para frente/trás = flip; para os lados = giro lateral; girar rápido = 360°."
              : "Teclado: 1–8. Gamepad: A, B, X, Y, LB, RB."}
          </p>
        </div>
      )}
    </div>
  );
}

function RailButton({
  children,
  label,
  onClick,
  active,
  disabled,
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-[52px] w-[52px] flex-col items-center justify-center gap-0.5 rounded-2xl border text-ink-100 transition active:scale-95 disabled:opacity-35 ${
        active ? "border-accent-400/70 bg-accent-400/25" : "border-white/12 bg-black/35 backdrop-blur-md"
      }`}
    >
      {children}
    </button>
  );
}

/** Controles de toque. No modo Motion, só os botões discretos de altitude/freio/aceleração. */
export function TouchLayer({ engine, settings, motionActive, landscape }: { engine: Engine; settings: Settings; motionActive: boolean; landscape: boolean }) {
  const showSticks = settings.controlMode !== "motion" || !motionActive;
  const size = landscape ? 128 : 120;
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between safe-pl safe-pr" style={{ paddingBottom: "calc(max(var(--sab), 8px) + 30px)" }}>
      <div className="pointer-events-auto flex items-end gap-3">
        {showSticks ? (
          <Joystick engine={engine} side="left" label="Subir · Girar" size={size} />
        ) : (
          <div className="flex flex-col gap-2">
            <HoldButton engine={engine} field="boost" label="Acelerar" className="h-12 w-14 flex-col text-[9px] font-bold uppercase">
              <Zap size={16} />
              Acel.
            </HoldButton>
            <HoldButton engine={engine} field="brake" label="Frear" className="h-12 w-14 flex-col text-[9px] font-bold uppercase">
              <Square size={14} />
              Freio
            </HoldButton>
          </div>
        )}
        {!showSticks && <MotionBubble engine={engine} />}
      </div>
      <div className="pointer-events-auto flex items-end gap-3">
        {showSticks ? (
          <>
            <div className="mb-1 flex flex-col gap-2">
              <HoldButton engine={engine} field="boost" label="Acelerar" className="h-11 w-11">
                <Zap size={16} />
              </HoldButton>
              <HoldButton engine={engine} field="brake" label="Frear" className="h-11 w-11">
                <Square size={14} />
              </HoldButton>
            </div>
            <Joystick engine={engine} side="right" label="Frente · Lados" size={size} />
          </>
        ) : (
          <div className="flex items-end gap-2">
            <div className="flex flex-col gap-2">
              <HoldButton engine={engine} field="yawL" label="Girar à esquerda" className="h-11 w-11">
                <RotateCcw size={16} />
              </HoldButton>
              <HoldButton engine={engine} field="yawR" label="Girar à direita" className="h-11 w-11">
                <RotateCw size={16} />
              </HoldButton>
            </div>
            <div className="flex flex-col gap-2">
              <HoldButton engine={engine} field="up" label="Subir" className="h-14 w-14">
                <ArrowUp size={20} />
              </HoldButton>
              <HoldButton engine={engine} field="down" label="Descer" className="h-14 w-14">
                <ArrowDown size={20} />
              </HoldButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
