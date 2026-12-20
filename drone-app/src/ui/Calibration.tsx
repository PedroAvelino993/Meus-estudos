import { useEffect, useRef, useState } from "react";
import { Check, Smartphone, X, Activity, Power } from "lucide-react";
import type { MotionController, SensorStatus } from "../sensors/MotionController";
import { currentScreenAngle } from "../sensors/MotionController";
import { saveCalibration } from "../lib/settings";
import { useAnimationFrame } from "./hooks";

export function sensorStatusText(s: SensorStatus): { title: string; detail: string } {
  switch (s) {
    case "insecure":
      return { title: "Página sem HTTPS", detail: "Os sensores só funcionam em endereços https://. Abra o simulador pelo link oficial." };
    case "unsupported":
      return { title: "Navegador sem sensores de movimento", detail: "Use o modo Toque (joysticks), teclado ou gamepad." };
    case "denied":
      return {
        title: "Permissão negada",
        detail:
          "No iPhone: feche o Safari por completo, abra de novo e toque em “Ativar sensores”. Se não aparecer o pedido, vá em Ajustes › Safari › Avançado › Dados dos Sites, apague os dados deste site e tente outra vez.",
      };
    case "no-data":
      return { title: "Nenhum sensor respondeu", detail: "Este aparelho não envia dados de movimento (comum em computadores). Use o modo Toque." };
    case "requesting":
      return { title: "Aguardando permissão…", detail: "Toque em “Permitir” no aviso do navegador." };
    case "waiting":
      return { title: "Lendo sensores…", detail: "" };
    case "active":
      return { title: "Sensores ativos", detail: "" };
    default:
      return { title: "Sensores desligados", detail: "Toque em “Ativar sensores” (o iPhone pede permissão)." };
  }
}

type Stage = "intro" | "countdown" | "done" | "error";

/**
 * Calibração: o usuário segura o celular na posição neutra; essa posição vira a referência.
 * Inclui um teste ao vivo dos sensores (bolha e barras) para checar a resposta antes de voar.
 */
export function CalibrationOverlay({
  motion,
  status,
  onStart,
  onClose,
  onUseTouch,
  canSkip,
}: {
  motion: MotionController;
  status: SensorStatus;
  onStart: () => void;
  onClose: (calibrated: boolean) => void;
  onUseTouch: () => void;
  canSkip: boolean;
}) {
  const [stage, setStage] = useState<Stage>("intro");
  const [count, setCount] = useState(3);
  const [err, setErr] = useState("");
  const [showTest, setShowTest] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const calibrate = () => {
    setStage("countdown");
    setCount(3);
    const p = motion.pipeline;
    // 3 s de contagem: no último 1,2 s coleta amostras com o celular parado
    timers.current.push(window.setTimeout(() => setCount(2), 1000));
    timers.current.push(
      window.setTimeout(() => {
        setCount(1);
        p.beginCalibration(currentScreenAngle());
      }, 1800),
    );
    timers.current.push(
      window.setTimeout(() => {
        const r = p.finishCalibration(Date.now());
        if (r.ok) {
          saveCalibration(r.calibration);
          setStage("done");
          if (navigator.vibrate) navigator.vibrate(30);
        } else {
          setErr(
            r.reason === "moving"
              ? "O celular se mexeu durante a calibração. Apoie os cotovelos e tente de novo."
              : "Nenhuma leitura dos sensores. Verifique a permissão.",
          );
          setStage("error");
        }
      }, 3000),
    );
  };

  const active = status === "active";
  const st = sensorStatusText(status);

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm animate-fade-in" role="dialog" aria-label="Calibração dos sensores">
      <div className="glass-strong scroll-y max-h-full w-full max-w-[420px] rounded-3xl p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="label">Controle por movimento</p>
            <h2 className="mt-1 text-xl font-semibold">Calibrar posição neutra</h2>
          </div>
          {canSkip && (
            <button type="button" className="btn-icon !h-9 !w-9" aria-label="Fechar" onClick={() => onClose(false)}>
              <X size={16} />
            </button>
          )}
        </div>

        {!active ? (
          <div className="mt-4 space-y-3">
            <div className="rounded-2xl bg-white/5 p-3">
              <p className="text-sm font-semibold">{st.title}</p>
              {st.detail && <p className="mt-1 text-[13px] leading-snug text-ink-300">{st.detail}</p>}
            </div>
            {(status === "idle" || status === "denied" || status === "no-data") && (
              <button type="button" className="btn-primary w-full" onClick={onStart}>
                <Smartphone size={16} /> Ativar sensores
              </button>
            )}
            {status !== "requesting" && status !== "waiting" && (
              <button type="button" className="btn-ghost w-full" onClick={onUseTouch}>
                Usar modo Toque (joysticks)
              </button>
            )}
          </div>
        ) : (
          <div className="mt-4">
            <div className="flex items-center gap-4">
              <PhoneTilt motion={motion} />
              <div className="flex-1 text-[13px] leading-snug text-ink-200">
                {stage === "intro" && (
                  <>
                    Segure o celular <b>na posição em que vai pilotar</b>, como um controle. Toque em <b>Calibrar</b> e
                    mantenha parado por 3 segundos.
                  </>
                )}
                {stage === "countdown" && (
                  <div className="text-center">
                    <div className="text-5xl font-bold text-accent-300 num animate-pop" key={count}>
                      {count}
                    </div>
                    <p className="mt-1 text-ink-300">Mantenha parado…</p>
                  </div>
                )}
                {stage === "done" && (
                  <>
                    <p className="flex items-center gap-1.5 font-semibold text-good">
                      <Check size={16} /> Calibrado
                    </p>
                    <p className="mt-1 text-ink-300">
                      Incline para frente/trás e para os lados: o ponto se move. Gire o celular na horizontal: a barra
                      mostra o giro.
                    </p>
                  </>
                )}
                {stage === "error" && <p className="text-warn">{err}</p>}
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              {stage === "done" ? (
                <>
                  <button type="button" className="btn-ghost flex-1" onClick={() => setStage("intro")}>
                    Recalibrar
                  </button>
                  <button type="button" className="btn-primary flex-1" onClick={() => onClose(true)}>
                    Voar
                  </button>
                </>
              ) : (
                <button type="button" className="btn-primary flex-1" disabled={stage === "countdown"} onClick={calibrate}>
                  {stage === "error" ? "Tentar de novo" : "Calibrar"}
                </button>
              )}
            </div>
            <div className="mt-3 flex items-center justify-between">
              <button type="button" className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink-300" onClick={() => setShowTest((v) => !v)}>
                <Activity size={14} /> {showTest ? "Ocultar" : "Ver"} leitura dos sensores
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink-400"
                onClick={() => {
                  motion.stop();
                  onUseTouch();
                }}
              >
                <Power size={13} /> Parar sensores
              </button>
            </div>
            {showTest && <SensorReadout motion={motion} />}
          </div>
        )}
      </div>
    </div>
  );
}

/** Desenho do celular inclinando ao vivo + ponto do comando. */
function PhoneTilt({ motion }: { motion: MotionController }) {
  const phone = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  useAnimationFrame(() => {
    const o = motion.pipeline.output;
    const cal = motion.pipeline.calibration;
    if (phone.current) {
      const p = cal ? o.pitchDeg : 0;
      const r = cal ? o.rollDeg : 0;
      phone.current.style.transform = `perspective(300px) rotateX(${-p}deg) rotateY(${r}deg) rotateZ(${cal && o.yawAbsolute !== null ? -o.yawAbsolute * 0.5 : 0}deg)`;
    }
    if (dot.current) dot.current.style.transform = `translate(${o.right * 34}px, ${-o.fwd * 34}px)`;
  });
  return (
    <div className="relative flex h-[104px] w-[104px] shrink-0 items-center justify-center rounded-full border border-white/15 bg-black/30">
      <div ref={phone} className="h-[62px] w-[34px] rounded-[9px] border-2 border-white/60 bg-white/5" />
      <div ref={dot} className="absolute left-1/2 top-1/2 -ml-[6px] -mt-[6px] h-3 w-3 rounded-full bg-accent-400 shadow-[0_0_10px_rgba(94,234,212,0.9)]" />
    </div>
  );
}

/** Teste dos sensores: valores brutos, taxa de leituras e saída processada. */
export function SensorReadout({ motion }: { motion: MotionController }) {
  const box = useRef<HTMLPreElement>(null);
  const bars = useRef<(HTMLDivElement | null)[]>([]);
  const [gesture, setGesture] = useState<string>("—");
  useEffect(() => {
    const prev = motion.pipeline.onGesture;
    motion.pipeline.onGesture = (g) => {
      setGesture(`${g} às ${new Date().toLocaleTimeString()}`);
      prev?.(g);
    };
    return () => {
      motion.pipeline.onGesture = prev;
    };
  }, [motion]);
  useAnimationFrame(() => {
    const raw = motion.lastOrientation;
    const o = motion.pipeline.output;
    if (box.current)
      box.current.textContent =
        `leituras/s  ${motion.hz}\n` +
        `tela        ${currentScreenAngle()}°\n` +
        `α β γ       ${raw ? `${(raw.alpha ?? NaN).toFixed(1)}  ${raw.beta.toFixed(1)}  ${raw.gamma.toFixed(1)}` : "—"}\n` +
        `frente/ré   ${o.pitchDeg.toFixed(1)}°\n` +
        `lados       ${o.rollDeg.toFixed(1)}°\n` +
        `giro        ${o.yawAbsolute === null ? "—" : `${o.yawAbsolute.toFixed(1)}°`}\n` +
        `vertical    ${motion.pipeline.verticalVelocity.toFixed(2)} m/s\n` +
        `acelerômetro ${motion.hasMotion ? "sim" : "não"}`;
    [o.fwd, o.right, o.yaw].forEach((v, i) => {
      const b = bars.current[i];
      if (b) {
        b.style.transform = `scaleX(${Math.abs(v)})`;
        b.style.transformOrigin = v >= 0 ? "left" : "right";
      }
    });
  });
  return (
    <div className="mt-3 rounded-2xl bg-black/35 p-3">
      <pre ref={box} className="whitespace-pre text-[11px] leading-[1.45] text-ink-200 num" />
      <div className="mt-2 space-y-1.5">
        {["Frente", "Lados", "Giro"].map((l, i) => (
          <div key={l} className="flex items-center gap-2 text-[10px] text-ink-300">
            <span className="w-11">{l}</span>
            <div className="relative h-1.5 flex-1 overflow-hidden rounded bg-white/10">
              <div className="absolute left-1/2 top-0 h-full w-1/2 bg-accent-400" ref={(el) => (bars.current[i] = el)} />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[10.5px] text-ink-400">Último gesto: {gesture}</p>
    </div>
  );
}
