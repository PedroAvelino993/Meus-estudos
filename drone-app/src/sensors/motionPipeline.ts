import {
  attitudeFrom,
  circularMeanDeg,
  clamp,
  deadzoneNormalize,
  expoCurve,
  lowPassFactor,
  stdDev,
  wrapDeg,
  type Vec3,
} from "./orientationMath";

/** Ajustes do controle por movimento (todos editáveis na tela de configurações). */
export interface MotionTuning {
  /** 1 (suave) … 10 (muito sensível): ângulo necessário para comando máximo. */
  sensitivity: number;
  /** Zona morta em graus. */
  deadzone: number;
  /** 0 … 1: suavização do sinal dos sensores (filtro passa-baixa). */
  smoothing: number;
  /** 0 … 1: curva exponencial (precisão perto do centro). */
  expo: number;
  invertPitch: boolean;
  invertRoll: boolean;
  invertYaw: boolean;
  /** "rate": girar o celular faz o drone girar continuamente; "absolute": o drone copia o giro. */
  yawMode: "rate" | "absolute";
  /** Gestos rápidos (flip, roll, giro) disparam manobras. */
  gestures: boolean;
  /** 1 (gesto leve) … 3 (gesto forte). */
  gestureStrength: number;
  /** O que o movimento vertical do celular controla. */
  verticalTarget: "altitude" | "camera" | "off";
  /** 1 … 10: quanto o drone sobe/desce por centímetro de movimento do celular. */
  verticalGain: number;
}

export const DEFAULT_TUNING: MotionTuning = {
  sensitivity: 5,
  deadzone: 3,
  smoothing: 0.35,
  expo: 0.25,
  invertPitch: false,
  invertRoll: false,
  invertYaw: false,
  yawMode: "rate",
  gestures: true,
  gestureStrength: 2,
  verticalTarget: "altitude",
  verticalGain: 5,
};

export interface Calibration {
  pitch: number;
  roll: number;
  heading: number | null;
  screenAngle: number;
  /** +1 quando o aparelho segue a especificação (gravidade "para cima"), -1 quando inverte (iOS antigo). */
  gravitySign: number;
  at: number;
}

export interface OrientationSample {
  alpha: number | null;
  beta: number;
  gamma: number;
  /** ms */
  t: number;
}

export interface MotionSample {
  /** Aceleração sem gravidade (m/s², referencial do aparelho), se disponível. */
  acc: Vec3 | null;
  /** Aceleração com gravidade (m/s²). */
  accG: Vec3 | null;
  /** ms */
  t: number;
}

export type GestureKind = "flipF" | "flipB" | "rollL" | "rollR" | "spinL" | "spinR";

export interface MotionOutput {
  /** -1 … 1: frente (+) / ré (-). */
  fwd: number;
  /** -1 … 1: direita (+) / esquerda (-). */
  right: number;
  /** -1 … 1: giro para a direita (+). No modo absoluto vale 0 (use yawAbsolute). */
  yaw: number;
  /** Diferença de rumo em relação à calibração (graus), já filtrada e com inversão aplicada. */
  yawAbsolute: number | null;
  /** Ângulos (graus) relativos à calibração, filtrados. */
  pitchDeg: number;
  rollDeg: number;
  /** Velocidades angulares (graus/s) — usadas nos gestos. */
  pitchRate: number;
  rollRate: number;
  yawRate: number;
}

const ZERO_OUT: MotionOutput = {
  fwd: 0, right: 0, yaw: 0, yawAbsolute: null, pitchDeg: 0, rollDeg: 0, pitchRate: 0, rollRate: 0, yawRate: 0,
};

/** Ângulo (graus) que produz comando máximo, a partir da sensibilidade 1…10. */
export function maxAngleFor(sensitivity: number): number {
  const s = clamp((sensitivity - 1) / 9, 0, 1);
  return 40 - s * 30; // 40° (suave) … 10° (muito sensível)
}

export function gestureThreshold(strength: number): number {
  return [260, 360, 480][clamp(Math.round(strength), 1, 3) - 1];
}

/**
 * Processa leituras brutas dos sensores e produz comandos suaves e estáveis.
 * Não depende do navegador: é testado em Node.
 */
export class MotionPipeline {
  tuning: MotionTuning;
  calibration: Calibration | null = null;

  private lastT: number | null = null;
  private fPitch = 0;
  private fRoll = 0;
  private fYaw = 0;
  private unwrappedHeading: number | null = null;
  private prevPitch = 0;
  private prevRoll = 0;
  private prevYaw = 0;
  private ratePitch = 0;
  private rateRoll = 0;
  private rateYaw = 0;
  private out: MotionOutput = { ...ZERO_OUT };
  private lastUp: Vec3 = [0, 0, 1];

  private primed = false;

  // gestos
  private gestureCooldownUntil = 0;
  private calmStart: number | null = null;
  private armed = false;

  // gesto vertical
  private vertV = 0;
  private lastMotionT: number | null = null;
  private pendingVertical = 0;
  private quietTime = 0;

  // amostras de calibração
  private calibSamples: { pitch: number; roll: number; e: OrientationSample }[] = [];
  private calibGravity: number[] = [];
  private calibrating = false;
  private calibScreen = 0;

  /** Último giro de tela informado (usado só para começar a calibração). */
  screenAngle = 0;

  onGesture: ((g: GestureKind) => void) | null = null;

  constructor(tuning: MotionTuning = DEFAULT_TUNING) {
    this.tuning = { ...tuning };
  }

  get isCalibrating() {
    return this.calibrating;
  }

  get output(): MotionOutput {
    return this.out;
  }

  /** Inicia a coleta de amostras (o celular deve ficar parado na posição neutra). */
  beginCalibration(screenAngle: number) {
    this.calibrating = true;
    this.out = { ...ZERO_OUT };
    this.calibScreen = screenAngle;
    this.calibSamples = [];
    this.calibGravity = [];
  }

  /**
   * Termina a calibração. Retorna erro se o celular se mexeu demais ou se não houve leituras.
   */
  finishCalibration(now: number): { ok: true; calibration: Calibration } | { ok: false; reason: "no-data" | "moving" } {
    this.calibrating = false;
    const s = this.calibSamples;
    if (s.length < 5) return { ok: false, reason: "no-data" };
    const pitches = s.map((x) => x.pitch);
    const rolls = s.map((x) => x.roll);
    if (stdDev(pitches) > 3 || stdDev(rolls) > 3) return { ok: false, reason: "moving" };
    const pitch0 = circularMeanDeg(pitches);
    const headings = s
      .map((x) => attitudeFrom(x.e.alpha, x.e.beta, x.e.gamma, this.calibScreen, pitch0).heading)
      .filter((h): h is number => h !== null);
    const g = this.calibGravity;
    const gMean = g.length ? g.reduce((a, b) => a + b, 0) / g.length : 9.81;
    const cal: Calibration = {
      pitch: pitch0,
      roll: rolls.reduce((a, b) => a + b, 0) / rolls.length,
      heading: headings.length >= s.length / 2 ? circularMeanDeg(headings) : null,
      screenAngle: this.calibScreen,
      gravitySign: gMean < 0 ? -1 : 1,
      at: now,
    };
    this.setCalibration(cal);
    return { ok: true, calibration: cal };
  }

  setCalibration(cal: Calibration | null) {
    this.calibration = cal;
    this.fPitch = this.fRoll = this.fYaw = 0;
    this.prevPitch = this.prevRoll = this.prevYaw = 0;
    this.ratePitch = this.rateRoll = this.rateYaw = 0;
    this.unwrappedHeading = null;
    this.vertV = 0;
    this.pendingVertical = 0;
    this.out = { ...ZERO_OUT };
    this.lastT = null;
    this.primed = false;
    this.armed = false;
    this.calmStart = null;
  }

  /** Alimenta uma leitura de orientação. */
  pushOrientation(s: OrientationSample) {
    const screen = this.calibrating ? this.calibScreen : this.calibration?.screenAngle ?? this.screenAngle;
    const att = attitudeFrom(s.alpha, s.beta, s.gamma, screen, this.calibrating ? undefined : this.calibration?.pitch);
    this.lastUp = att.up;

    if (this.calibrating) {
      this.calibSamples.push({ pitch: att.pitch, roll: att.roll, e: s });
      return;
    }
    const cal = this.calibration;
    if (!cal) return;

    const dt = this.lastT === null ? 1 / 60 : clamp((s.t - this.lastT) / 1000, 1 / 400, 0.25);
    this.lastT = s.t;
    const k = lowPassFactor(dt, this.tuning.smoothing * 0.22);

    const dPitch = att.pitchRel;
    const dRoll = att.roll - cal.roll;
    let dYaw = 0;
    if (att.heading !== null && cal.heading !== null) {
      // desembrulha o rumo para não "pular" de 180 para -180
      const rel = wrapDeg(att.heading - cal.heading);
      if (this.unwrappedHeading === null) this.unwrappedHeading = rel;
      else this.unwrappedHeading += wrapDeg(rel - this.unwrappedHeading);
      dYaw = this.unwrappedHeading;
    }

    const first = !this.primed;
    this.primed = true;
    if (first) {
      this.fPitch = dPitch;
      this.fRoll = dRoll;
      this.fYaw = dYaw;
    } else {
      this.fPitch += (dPitch - this.fPitch) * k;
      this.fRoll += (dRoll - this.fRoll) * k;
      this.fYaw += (dYaw - this.fYaw) * k;
    }

    // velocidades angulares (com filtro leve próprio, independente da suavização)
    const kr = lowPassFactor(dt, 0.03);
    const rp = (dPitch - this.prevPitch) / dt;
    const rr = (dRoll - this.prevRoll) / dt;
    const ry = (dYaw - this.prevYaw) / dt;
    this.prevPitch = dPitch;
    this.prevRoll = dRoll;
    this.prevYaw = dYaw;
    if (!first) {
      this.ratePitch += (rp - this.ratePitch) * kr;
      this.rateRoll += (rr - this.rateRoll) * kr;
      this.rateYaw += (ry - this.rateYaw) * kr;
    }

    const t = this.tuning;
    const maxA = maxAngleFor(t.sensitivity);
    const dz = clamp(t.deadzone, 0, maxA * 0.6);
    const sp = t.invertPitch ? -1 : 1;
    const sr = t.invertRoll ? -1 : 1;
    const sy = t.invertYaw ? -1 : 1;

    const fwd = expoCurve(deadzoneNormalize(this.fPitch * sp, dz, maxA), t.expo);
    const right = expoCurve(deadzoneNormalize(this.fRoll * sr, dz, maxA), t.expo);
    const yawRateCmd =
      t.yawMode === "rate" && cal.heading !== null
        ? expoCurve(deadzoneNormalize(this.fYaw * sy, dz * 1.5, maxA * 1.6), t.expo)
        : 0;

    this.out = {
      fwd,
      right,
      yaw: yawRateCmd,
      yawAbsolute: cal.heading !== null ? this.fYaw * sy : null,
      pitchDeg: this.fPitch,
      rollDeg: this.fRoll,
      pitchRate: this.ratePitch,
      rollRate: this.rateRoll,
      yawRate: this.rateYaw,
    };

    this.detectGesture(s.t);
  }

  private detectGesture(now: number) {
    if (!this.tuning.gestures || !this.onGesture) return;
    const thr = gestureThreshold(this.tuning.gestureStrength);
    const { ratePitch: p, rateRoll: r, rateYaw: y } = this;
    const ap = Math.abs(p), ar = Math.abs(r), ay = Math.abs(y);
    // Só aceita um gesto depois de 100 ms de calma: o "retorno" do pulso não dispara outra manobra.
    const calm = Math.max(ap, ar, ay * 0.8) < thr * 0.35;
    if (calm) {
      if (this.calmStart === null) this.calmStart = now;
      if (now - this.calmStart >= 100 && now >= this.gestureCooldownUntil) this.armed = true;
      return;
    }
    this.calmStart = null;
    if (!this.armed) return;
    const sp = this.tuning.invertPitch ? -1 : 1;
    const sr = this.tuning.invertRoll ? -1 : 1;
    const sy = this.tuning.invertYaw ? -1 : 1;
    let g: GestureKind | null = null;
    if (ap > thr && ap >= ar && ap >= ay) g = p * sp > 0 ? "flipF" : "flipB";
    else if (ar > thr && ar >= ay) g = r * sr > 0 ? "rollR" : "rollL";
    else if (ay > thr * 1.25) g = y * sy > 0 ? "spinR" : "spinL";
    if (g) {
      this.armed = false;
      this.gestureCooldownUntil = now + 900;
      this.onGesture(g);
    }
  }

  /**
   * Alimenta uma leitura do acelerômetro. Retorna nada; o deslocamento vertical estimado
   * se acumula e é lido com takeVertical().
   */
  pushMotion(m: MotionSample) {
    const up = this.lastUp;
    if (this.calibrating) {
      if (m.accG) this.calibGravity.push(m.accG[0] * up[0] + m.accG[1] * up[1] + m.accG[2] * up[2]);
      return;
    }
    const cal = this.calibration;
    if (!cal || this.tuning.verticalTarget === "off") return;
    const dt = this.lastMotionT === null ? 1 / 60 : clamp((m.t - this.lastMotionT) / 1000, 1 / 400, 0.2);
    this.lastMotionT = m.t;

    let aUp: number | null = null;
    if (m.acc) aUp = cal.gravitySign * (m.acc[0] * up[0] + m.acc[1] * up[1] + m.acc[2] * up[2]);
    else if (m.accG) aUp = cal.gravitySign * (m.accG[0] * up[0] + m.accG[1] * up[1] + m.accG[2] * up[2]) - 9.81;
    if (aUp === null || !Number.isFinite(aUp)) return;

    // Ruído do acelerômetro: abaixo disso, o celular está parado ou em velocidade constante.
    if (Math.abs(aUp) < 0.35) {
      aUp = 0;
      this.quietTime += dt;
    } else this.quietTime = 0;
    // Integra a velocidade durante o gesto; depois de 0,2 s sem aceleração, zera
    // (o celular parou) — assim a estimativa não deriva nem "volta" sozinha.
    this.vertV = (this.vertV + aUp * dt) * Math.exp(-dt / 1.5);
    if (this.quietTime > 0.2) this.vertV = 0;
    // Girar o pulso também acelera o aparelho: ignora enquanto o celular gira rápido.
    const spin = Math.max(Math.abs(this.ratePitch), Math.abs(this.rateRoll));
    if (spin > 70) this.vertV = 0;
    if (Math.abs(this.vertV) > 0.05) this.pendingVertical += this.vertV * dt;
  }

  /** Deslocamento vertical do celular (metros, estimado) desde a última leitura. */
  takeVertical(): number {
    const v = this.pendingVertical;
    this.pendingVertical = 0;
    return v;
  }

  /** Para testes e para a tela de teste dos sensores. */
  get verticalVelocity() {
    return this.vertV;
  }
}

/** Rumo absoluto aproximado (graus) — usado só para exibir na tela de teste. */
export function headingToCompass(deg: number): string {
  const dirs = ["N", "NE", "L", "SE", "S", "SO", "O", "NO"];
  return dirs[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}
