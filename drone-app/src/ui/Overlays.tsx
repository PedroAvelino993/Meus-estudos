import { AlertTriangle, BatteryCharging, Crosshair, Loader2, MapPin, Play, RotateCcw, Search, Settings as Gear, Smartphone, PlaneTakeoff } from "lucide-react";
import type { Telemetry, ToastTone } from "../engine/Engine";
import type { TilesErrorInfo } from "../engine/TilesLayer";

export interface ToastItem {
  id: number;
  text: string;
  tone: ToastTone;
}

export function Toasts({ items }: { items: ToastItem[] }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 z-40 flex flex-col items-center gap-1.5" style={{ top: "calc(max(var(--sat), 10px) + 64px)" }} aria-live="polite">
      {items.map((t) => (
        <div
          key={t.id}
          className={`glass-strong rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold animate-slide-up ${
            t.tone === "bad" ? "text-bad" : t.tone === "warn" ? "text-warn" : t.tone === "good" ? "text-good" : "text-ink-100"
          }`}
        >
          {t.text}
        </div>
      ))}
    </div>
  );
}

/** Barra de posicionamento: escolher o ponto de decolagem. */
export function PlacingBar({
  t,
  onTakeoff,
  onSearch,
  needsSensors,
}: {
  t: Telemetry | null;
  onTakeoff: () => void;
  onSearch: () => void;
  needsSensors: boolean;
}) {
  const ready = !!t?.groundFound;
  return (
    <div className="pointer-events-none absolute inset-x-0 z-30 flex justify-center px-3" style={{ bottom: "calc(max(var(--sab), 8px) + 30px)" }}>
      <div className="glass-strong pointer-events-auto w-full max-w-[460px] rounded-3xl p-3.5 animate-slide-up">
        <div className="flex items-start gap-3">
          <MapPin size={18} className="mt-0.5 shrink-0 text-accent-300" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold">{t?.placeName || "Local escolhido"}</p>
            <p className="text-[12px] leading-snug text-ink-300">
              {ready ? (
                <>
                  <Crosshair size={11} className="mr-1 inline" />
                  Toque no mapa para escolher outro ponto de decolagem. Arraste para girar, pinça para aproximar.
                </>
              ) : (
                <>
                  <Loader2 size={11} className="mr-1 inline animate-spin" />
                  Carregando o relevo 3D… {t && t.tilesLoading > 0 ? `(${t.tilesLoading} blocos)` : ""}
                </>
              )}
            </p>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <button type="button" className="btn-ghost" onClick={onSearch} aria-label="Buscar outro lugar">
            <Search size={16} />
          </button>
          <button type="button" className="btn-primary flex-1" disabled={!ready} onClick={onTakeoff}>
            {needsSensors ? <Smartphone size={16} /> : <PlaneTakeoff size={16} />}
            {needsSensors ? "Ativar sensores e decolar" : "Decolar daqui"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function PauseMenu({
  t,
  onResume,
  onCalibrate,
  onSettings,
  onSearch,
  onSwapBattery,
  motionMode,
}: {
  t: Telemetry | null;
  onResume: () => void;
  onCalibrate: () => void;
  onSettings: () => void;
  onSearch: () => void;
  onSwapBattery: () => void;
  motionMode: boolean;
}) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm animate-fade-in" role="dialog" aria-label="Pausado">
      <div className="glass-strong w-full max-w-[340px] rounded-3xl p-4">
        <p className="label">Pausado</p>
        <h2 className="mt-1 truncate text-lg font-semibold">{t?.placeName}</h2>
        <div className="mt-4 grid gap-2">
          <button type="button" className="btn-primary" onClick={onResume}>
            <Play size={16} /> Continuar
          </button>
          {motionMode && (
            <button type="button" className="btn-ghost" onClick={onCalibrate}>
              <RotateCcw size={16} /> Recalibrar sensores
            </button>
          )}
          {t?.landed && (t?.battery ?? 1) < 1 && (
            <button type="button" className="btn-ghost" onClick={onSwapBattery}>
              <BatteryCharging size={16} /> Trocar bateria
            </button>
          )}
          <button type="button" className="btn-ghost" onClick={onSettings}>
            <Gear size={16} /> Configurações
          </button>
          <button type="button" className="btn-ghost" onClick={onSearch}>
            <Search size={16} /> Voar em outro lugar
          </button>
        </div>
      </div>
    </div>
  );
}

export function TilesErrorPanel({ info, onFixKey, onRetry, onSensorsOnly }: { info: TilesErrorInfo; onFixKey: () => void; onRetry: () => void; onSensorsOnly: () => void }) {
  const keyProblem = ["invalid-key", "referrer", "api-disabled", "billing", "forbidden"].includes(info.code);
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" role="alertdialog" aria-label="Erro do mapa 3D">
      <div className="glass-strong w-full max-w-[420px] rounded-3xl p-5">
        <div className="flex items-center gap-2 text-warn">
          <AlertTriangle size={18} />
          <p className="text-[12px] font-semibold uppercase tracking-wider">Mapa 3D indisponível</p>
        </div>
        <h2 className="mt-2 text-lg font-semibold">{info.title}</h2>
        {info.detail && <p className="mt-1 text-[13px] leading-snug text-ink-300">{info.detail}</p>}
        {info.status > 0 && <p className="mt-2 text-[11px] text-ink-500 num">HTTP {info.status}</p>}
        <div className="mt-4 grid gap-2">
          {keyProblem && (
            <button type="button" className="btn-primary" onClick={onFixKey}>
              Corrigir a chave
            </button>
          )}
          <button type="button" className={keyProblem ? "btn-ghost" : "btn-primary"} onClick={onRetry}>
            Tentar de novo
          </button>
          <button type="button" className="btn-ghost" onClick={onSensorsOnly}>
            Testar sensores sem o mapa
          </button>
        </div>
      </div>
    </div>
  );
}

export function LandedBar({ t, onSwap }: { t: Telemetry; onSwap: () => void }) {
  if (!t.landed || t.battery >= 0.999) return null;
  return (
    <div className="pointer-events-none absolute inset-x-0 z-30 flex justify-center" style={{ bottom: "calc(max(var(--sab), 8px) + 182px)" }}>
      <button type="button" className="glass-strong pointer-events-auto inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold" onClick={onSwap}>
        <BatteryCharging size={16} className="text-good" /> Trocar bateria ({Math.round(t.battery * 100)}%)
      </button>
    </div>
  );
}
