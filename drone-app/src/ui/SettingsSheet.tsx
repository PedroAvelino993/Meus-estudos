import { useState, type ReactNode } from "react";
import { X } from "lucide-react";
import type { CameraMode, ControlMode, Quality, Settings } from "../lib/settings";
import { SPEED_LEVELS, type PilotMode, type SpeedLevel } from "../sim/physics";
import type { MotionController, SensorStatus } from "../sensors/MotionController";
import { CostNotes, KeyForm, KeyGuide } from "./SetupScreen";
import { SensorReadout, sensorStatusText } from "./Calibration";

export type SettingsTab = "controle" | "voo" | "camera" | "graficos" | "mapa";

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="py-2.5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13.5px] font-medium text-ink-100">{label}</span>
        <div className="shrink-0">{children}</div>
      </div>
      {hint && <p className="mt-0.5 text-[11.5px] leading-snug text-ink-400">{hint}</p>}
    </div>
  );
}

function Slider({ label, value, min, max, step, onChange, fmt, hint }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; fmt?: (v: number) => string; hint?: string }) {
  return (
    <div className="py-2">
      <div className="flex items-center justify-between">
        <span className="text-[13.5px] font-medium text-ink-100">{label}</span>
        <span className="text-[12px] text-accent-300 num">{fmt ? fmt(value) : value}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-label={label} />
      {hint && <p className="-mt-0.5 text-[11.5px] leading-snug text-ink-400">{hint}</p>}
    </div>
  );
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-7 w-12 rounded-full transition ${on ? "bg-accent-400" : "bg-white/15"}`}
    >
      <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition ${on ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { v: T; l: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-xl bg-white/8 p-0.5" style={{ background: "rgba(255,255,255,0.08)" }}>
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          onClick={() => onChange(o.v)}
          className={`rounded-[10px] px-2.5 py-1.5 text-[12px] font-semibold transition ${value === o.v ? "bg-accent-400 text-[#06201c]" : "text-ink-200"}`}
        >
          {o.l}
        </button>
      ))}
    </div>
  );
}

export function SettingsSheet({
  settings,
  update,
  onClose,
  motion,
  sensorStatus,
  onStartSensors,
  onCalibrate,
  apiKey,
  onSaveKey,
  onRemoveKey,
  memoryMB,
  initialTab,
}: {
  settings: Settings;
  update: (fn: (s: Settings) => Settings) => void;
  onClose: () => void;
  motion: MotionController;
  sensorStatus: SensorStatus;
  onStartSensors: () => void;
  onCalibrate: () => void;
  apiKey: string;
  onSaveKey: (k: string) => void;
  onRemoveKey: () => void;
  memoryMB: number;
  initialTab?: SettingsTab;
}) {
  const [tab, setTab] = useState<SettingsTab>(initialTab ?? "controle");
  const [showReadout, setShowReadout] = useState(false);
  const t = settings.tuning;
  const f = settings.flight;
  const setTuning = (p: Partial<Settings["tuning"]>) => update((s) => ({ ...s, tuning: { ...s.tuning, ...p } }));
  const setFlight = (p: Partial<Settings["flight"]>) => update((s) => ({ ...s, flight: { ...s.flight, ...p } }));
  const set = (p: Partial<Settings>) => update((s) => ({ ...s, ...p }));
  const st = sensorStatusText(sensorStatus);

  const tabs: { id: SettingsTab; l: string }[] = [
    { id: "controle", l: "Controle" },
    { id: "voo", l: "Voo" },
    { id: "camera", l: "Câmera" },
    { id: "graficos", l: "Gráficos e som" },
    { id: "mapa", l: "Mapa" },
  ];

  return (
    <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px] sm:items-center animate-fade-in" onClick={onClose}>
      <div
        className="glass-strong flex max-h-[92%] w-full max-w-[520px] flex-col rounded-t-3xl sm:rounded-3xl safe-pb animate-slide-up"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Configurações"
      >
        <div className="flex items-center justify-between px-4 pt-4">
          <h2 className="text-lg font-semibold">Configurações</h2>
          <button type="button" className="btn-icon !h-9 !w-9" aria-label="Fechar" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="scroll-y mt-2 flex gap-1.5 overflow-x-auto px-4 pb-2" style={{ touchAction: "pan-x" }}>
          {tabs.map((x) => (
            <button
              key={x.id}
              type="button"
              onClick={() => setTab(x.id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[12.5px] font-semibold ${tab === x.id ? "bg-white text-black" : "bg-white/10 text-ink-200"}`}
            >
              {x.l}
            </button>
          ))}
        </div>
        <div className="scroll-y min-h-0 flex-1 divide-y divide-white/5 px-4 pb-4">
          {tab === "controle" && (
            <>
              <Row label="Modo de controle" hint="Motion: incline e gire o celular. Toque: joysticks na tela. Ambos: os dois somados.">
                <Segmented<ControlMode>
                  value={settings.controlMode}
                  onChange={(v) => set({ controlMode: v })}
                  options={[
                    { v: "motion", l: "Motion" },
                    { v: "touch", l: "Toque" },
                    { v: "both", l: "Ambos" },
                  ]}
                />
              </Row>
              <div className="py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[13.5px] font-medium">Sensores: {st.title}</p>
                    {sensorStatus !== "active" && st.detail && <p className="text-[11.5px] leading-snug text-ink-400">{st.detail}</p>}
                  </div>
                  {sensorStatus === "active" ? (
                    <button type="button" className="btn-ghost !py-1.5" onClick={() => motion.stop()}>
                      Parar
                    </button>
                  ) : (
                    <button type="button" className="btn-ghost !py-1.5" onClick={onStartSensors}>
                      Iniciar
                    </button>
                  )}
                </div>
                <div className="mt-2 flex gap-2">
                  <button type="button" className="btn-primary flex-1 !py-2" onClick={onCalibrate} disabled={sensorStatus !== "active"}>
                    Recalibrar
                  </button>
                  <button type="button" className="btn-ghost flex-1 !py-2" onClick={() => setShowReadout((v) => !v)} disabled={sensorStatus !== "active"}>
                    {showReadout ? "Ocultar teste" : "Testar sensores"}
                  </button>
                </div>
                {showReadout && sensorStatus === "active" && <SensorReadout motion={motion} />}
              </div>
              <Slider label="Sensibilidade" value={t.sensitivity} min={1} max={10} step={1} onChange={(v) => setTuning({ sensitivity: v })} hint={`Inclinação para comando máximo: ${Math.round(40 - ((t.sensitivity - 1) / 9) * 30)}°`} />
              <Slider label="Zona morta" value={t.deadzone} min={0} max={10} step={0.5} onChange={(v) => setTuning({ deadzone: v })} fmt={(v) => `${v}°`} hint="Inclinações menores que isso são ignoradas (evita tremidas)." />
              <Slider label="Suavização" value={t.smoothing} min={0} max={1} step={0.05} onChange={(v) => setTuning({ smoothing: v })} fmt={(v) => `${Math.round(v * 100)}%`} hint="Mais suavização = menos trancos, resposta um pouco mais lenta." />
              <Slider label="Curva (precisão no centro)" value={t.expo} min={0} max={1} step={0.05} onChange={(v) => setTuning({ expo: v })} fmt={(v) => `${Math.round(v * 100)}%`} />
              <Slider label="Velocidade de resposta" value={f.response} min={0} max={1} step={0.05} onChange={(v) => setFlight({ response: v })} fmt={(v) => `${Math.round(v * 100)}%`} hint="Agilidade do drone para seguir o comando." />
              <Row label="Giro do celular">
                <Segmented
                  value={t.yawMode}
                  onChange={(v) => setTuning({ yawMode: v })}
                  options={[
                    { v: "rate", l: "Contínuo" },
                    { v: "absolute", l: "Acompanha" },
                  ]}
                />
              </Row>
              <p className="pb-2 text-[11.5px] leading-snug text-ink-400">
                Contínuo: girou um pouco, o drone continua girando (como uma alavanca). Acompanha: o drone gira exatamente
                quanto você girar o celular.
              </p>
              <Row label="Movimento vertical do celular" hint="Levantar/abaixar o aparelho.">
                <Segmented
                  value={t.verticalTarget}
                  onChange={(v) => setTuning({ verticalTarget: v })}
                  options={[
                    { v: "altitude", l: "Altitude" },
                    { v: "camera", l: "Câmera" },
                    { v: "off", l: "Desl." },
                  ]}
                />
              </Row>
              {t.verticalTarget === "altitude" && (
                <Slider label="Subida por gesto" value={t.verticalGain} min={1} max={10} step={1} onChange={(v) => setTuning({ verticalGain: v })} fmt={(v) => `${Math.round((30 + (v - 1) * 25) / 10)} m por 10 cm`} />
              )}
              <Row label="Inverter frente/trás">
                <Toggle label="Inverter frente/trás" on={t.invertPitch} onChange={(v) => setTuning({ invertPitch: v })} />
              </Row>
              <Row label="Inverter lados">
                <Toggle label="Inverter lados" on={t.invertRoll} onChange={(v) => setTuning({ invertRoll: v })} />
              </Row>
              <Row label="Inverter giro">
                <Toggle label="Inverter giro" on={t.invertYaw} onChange={(v) => setTuning({ invertYaw: v })} />
              </Row>
              <Row label="Manobras por gesto" hint="Piparote rápido do pulso: para frente/trás = flip; para os lados = giro lateral; girar rápido = 360°.">
                <Toggle label="Manobras por gesto" on={t.gestures} onChange={(v) => setTuning({ gestures: v })} />
              </Row>
              {t.gestures && (
                <Row label="Força do gesto">
                  <Segmented
                    value={String(t.gestureStrength)}
                    onChange={(v) => setTuning({ gestureStrength: Number(v) })}
                    options={[
                      { v: "1", l: "Leve" },
                      { v: "2", l: "Médio" },
                      { v: "3", l: "Forte" },
                    ]}
                  />
                </Row>
              )}
              <div className="py-3 text-[11.5px] leading-snug text-ink-400">
                <p className="font-semibold text-ink-300">Teclado</p>
                W/S frente e ré · A/D lados · Q/E ou ←/→ girar · Espaço sobe · Shift desce · X acelera · Z freia · R/F câmera · 1–8 manobras · C câmera · H casa · T decolar/pousar · V velocidade · P pausa.
                <p className="mt-1.5 font-semibold text-ink-300">Gamepad</p>
                Alavanca esquerda: subir e girar · direita: frente e lados · RT acelera · LT freia · A/B/X/Y/LB/RB manobras · Select casa · Start pausa.
              </div>
            </>
          )}

          {tab === "voo" && (
            <>
              <Row label="Modo de pilotagem">
                <Segmented<PilotMode>
                  value={f.mode}
                  onChange={(v) => setFlight({ mode: v })}
                  options={[
                    { v: "stable", l: "Drone" },
                    { v: "cruise", l: "Cruzeiro" },
                  ]}
                />
              </Row>
              <p className="pb-2 text-[11.5px] leading-snug text-ink-400">
                Drone: inclinar move o drone para frente, trás e lados. Cruzeiro: o drone segue em frente; inclinar para
                frente/trás mergulha ou sobe, inclinar para os lados faz curvas (use Acelerar/Frear para a velocidade).
              </p>
              <Row label="Velocidade">
                <Segmented<SpeedLevel>
                  value={f.level}
                  onChange={(v) => setFlight({ level: v })}
                  options={(Object.keys(SPEED_LEVELS) as SpeedLevel[]).map((k) => ({ v: k, l: SPEED_LEVELS[k].label }))}
                />
              </Row>
              <p className="pb-2 text-[11.5px] text-ink-400">
                Máxima: {Math.round(SPEED_LEVELS[f.level].maxSpeed * 3.6)} km/h · inclinação até {SPEED_LEVELS[f.level].maxTiltDeg}°
              </p>
              <Row label="Estabilização" hint="Ligada: ao soltar, o drone freia e segura a posição. Desligada: continua deslizando com a inércia.">
                <Toggle label="Estabilização" on={f.stabilization} onChange={(v) => setFlight({ stabilization: v })} />
              </Row>
              <Row label="Limite de altura">
                <Segmented
                  value={String(f.maxAltitude)}
                  onChange={(v) => setFlight({ maxAltitude: Number(v) })}
                  options={[
                    { v: "120", l: "120 m" },
                    { v: "500", l: "500 m" },
                    { v: "2000", l: "2 km" },
                  ]}
                />
              </Row>
              <Row label="Bateria descarrega" hint="Cerca de 22 minutos pairando; manobras e velocidade gastam mais.">
                <Toggle label="Bateria descarrega" on={f.batteryDrain} onChange={(v) => setFlight({ batteryDrain: v })} />
              </Row>
              <Row label="Colisões com prédios e relevo">
                <Segmented
                  value={settings.collisions}
                  onChange={(v) => set({ collisions: v })}
                  options={[
                    { v: "soft", l: "Ligadas" },
                    { v: "off", l: "Atravessar" },
                  ]}
                />
              </Row>
              <Row label="Unidades">
                <Segmented
                  value={settings.units}
                  onChange={(v) => set({ units: v })}
                  options={[
                    { v: "metric", l: "km/h · m" },
                    { v: "imperial", l: "mph · ft" },
                  ]}
                />
              </Row>
            </>
          )}

          {tab === "camera" && (
            <>
              <Row label="Câmera">
                <Segmented<CameraMode>
                  value={settings.camera}
                  onChange={(v) => set({ camera: v })}
                  options={[
                    { v: "chase", l: "3ª pessoa" },
                    { v: "fpv", l: "FPV" },
                    { v: "cinematic", l: "Cinema" },
                    { v: "free", l: "Livre" },
                  ]}
                />
              </Row>
              <Row label="FPV" hint="Acompanha: a imagem inclina junto com o drone. Estável: horizonte sempre reto (gimbal).">
                <Segmented
                  value={settings.fpvStyle}
                  onChange={(v) => set({ fpvStyle: v })}
                  options={[
                    { v: "follow", l: "Acompanha" },
                    { v: "stable", l: "Estável" },
                  ]}
                />
              </Row>
              <Slider label="Campo de visão" value={settings.fov} min={50} max={100} step={1} onChange={(v) => set({ fov: v })} fmt={(v) => `${v}°`} />
              <Slider label="Tremor da câmera" value={settings.shake} min={0} max={1} step={0.05} onChange={(v) => set({ shake: v })} fmt={(v) => (v === 0 ? "Desligado" : `${Math.round(v * 100)}%`)} />
              <p className="py-2 text-[11.5px] leading-snug text-ink-400">
                Arraste na tela para olhar em volta (3ª pessoa) ou inclinar a câmera (FPV). Pinça ou roda do mouse:
                aproximar/afastar.
              </p>
            </>
          )}

          {tab === "graficos" && (
            <>
              <Row label="Qualidade gráfica" hint="Baixa economiza bateria e memória (recomendado em iPhones antigos).">
                <Segmented<Quality>
                  value={settings.quality}
                  onChange={(v) => set({ quality: v })}
                  options={[
                    { v: "auto", l: "Auto" },
                    { v: "low", l: "Baixa" },
                    { v: "medium", l: "Média" },
                    { v: "high", l: "Alta" },
                  ]}
                />
              </Row>
              <Row label="Mostrar FPS e memória">
                <Toggle label="Mostrar FPS" on={settings.showFps} onChange={(v) => set({ showFps: v })} />
              </Row>
              <p className="py-1 text-[11.5px] text-ink-400">Memória dos blocos 3D agora: {memoryMB} MB</p>
              <Slider label="Volume do motor" value={settings.volume} min={0} max={1} step={0.05} onChange={(v) => set({ volume: v })} fmt={(v) => (v === 0 ? "Mudo" : `${Math.round(v * 100)}%`)} />
            </>
          )}

          {tab === "mapa" && (
            <div className="space-y-4 py-3">
              <KeyForm initial={apiKey} onSave={onSaveKey} onRemove={onRemoveKey} />
              <details className="rounded-2xl bg-white/5 p-3">
                <summary className="cursor-pointer text-[13.5px] font-semibold">Como criar a chave</summary>
                <div className="mt-2">
                  <KeyGuide />
                </div>
              </details>
              <details className="rounded-2xl bg-white/5 p-3">
                <summary className="cursor-pointer text-[13.5px] font-semibold">Custos e limites</summary>
                <div className="mt-2">
                  <CostNotes />
                </div>
              </details>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
