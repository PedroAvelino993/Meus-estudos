/**
 * Física do drone (independente de Three.js, testada em Node).
 *
 * Referencial local: x = leste, y = para cima, z = sul (−z = norte).
 * yaw = rumo em radianos, horário a partir do norte.
 * pitch > 0 = nariz para baixo (acelera para frente); roll > 0 = lado direito para baixo.
 */

export interface V3 {
  x: number;
  y: number;
  z: number;
}

export type PilotMode = "stable" | "cruise";
export type SpeedLevel = "cine" | "normal" | "sport" | "turbo";

export interface SpeedProfile {
  label: string;
  maxSpeed: number; // m/s
  maxTiltDeg: number;
  climb: number; // m/s
  descend: number; // m/s
  yawRateDeg: number; // °/s
}

export const SPEED_LEVELS: Record<SpeedLevel, SpeedProfile> = {
  cine: { label: "Cine", maxSpeed: 6, maxTiltDeg: 15, climb: 3, descend: 2.5, yawRateDeg: 45 },
  normal: { label: "Normal", maxSpeed: 15, maxTiltDeg: 25, climb: 5, descend: 4, yawRateDeg: 90 },
  sport: { label: "Sport", maxSpeed: 28, maxTiltDeg: 35, climb: 8, descend: 6, yawRateDeg: 140 },
  turbo: { label: "Turbo", maxSpeed: 70, maxTiltDeg: 38, climb: 20, descend: 14, yawRateDeg: 110 },
};

export interface FlightConfig {
  level: SpeedLevel;
  mode: PilotMode;
  /** Ligada: solta o comando e o drone para e segura a posição. Desligada: desliza com a inércia. */
  stabilization: boolean;
  /** 0 … 1: agilidade da resposta. */
  response: number;
  /** Altura máxima acima do ponto de decolagem (m). */
  maxAltitude: number;
  /** Bateria descarrega durante o voo. */
  batteryDrain: boolean;
}

export const DEFAULT_FLIGHT: FlightConfig = {
  level: "normal",
  mode: "stable",
  stabilization: true,
  response: 0.55,
  maxAltitude: 500,
  batteryDrain: true,
};

export interface ControlInput {
  /** −1 … 1 */
  fwd: number;
  right: number;
  yaw: number;
  climb: number;
  boost: boolean;
  brake: boolean;
  /** Rumo absoluto desejado (rad), usado no modo de giro absoluto; null = usa yaw como taxa. */
  yawTarget: number | null;
  /** Variação pedida na altitude-alvo (m), vinda do gesto vertical. */
  altDelta: number;
}

export const NO_INPUT: ControlInput = {
  fwd: 0, right: 0, yaw: 0, climb: 0, boost: false, brake: false, yawTarget: null, altDelta: 0,
};

export interface DroneState {
  pos: V3;
  vel: V3;
  yaw: number;
  yawRate: number;
  pitch: number;
  roll: number;
  targetAlt: number;
  landed: boolean;
  /** O piloto pediu para descer até o chão (pouso). */
  landing: boolean;
  /** 0 … 1 */
  battery: number;
  /** Empuxo relativo (1 = pairando). */
  thrust: number;
  cruiseSpeed: number;
  flightTime: number;
}

export interface StepEnv {
  /** Altura do chão logo abaixo do drone (y), ou null se ainda não carregou. */
  groundY: number | null;
  /** y do ponto de decolagem (para o limite de altitude). */
  homeY: number;
}

export interface StepEvents {
  landed?: boolean;
  tookOff?: boolean;
  touchedGround?: boolean;
  altitudeLimit?: boolean;
}

export const GRAVITY = 9.81;
/** Folga entre o chão e o centro do drone quando pousado (m). */
export const CLEARANCE = 0.18;
/** Duração da bateria pairando (s). */
export const BATTERY_SECONDS = 22 * 60;

const D2R = Math.PI / 180;
const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

export function wrapRad(a: number): number {
  const t = Math.PI * 2;
  return ((((a + Math.PI) % t) + t) % t) - Math.PI;
}

export function forwardOf(yaw: number): V3 {
  return { x: Math.sin(yaw), y: 0, z: -Math.cos(yaw) };
}
export function rightOf(yaw: number): V3 {
  return { x: Math.cos(yaw), y: 0, z: Math.sin(yaw) };
}

export function createDrone(pos: V3, yaw = 0): DroneState {
  return {
    pos: { ...pos },
    vel: { x: 0, y: 0, z: 0 },
    yaw,
    yawRate: 0,
    pitch: 0,
    roll: 0,
    targetAlt: pos.y,
    landed: true,
    landing: false,
    battery: 1,
    thrust: 0,
    cruiseSpeed: 0,
    flightTime: 0,
  };
}

export function horizontalSpeed(s: DroneState) {
  return Math.hypot(s.vel.x, s.vel.z);
}

/** Avança a simulação em dt segundos. Mutável (chamado 120 vezes por segundo). */
export function stepDrone(s: DroneState, inp: ControlInput, cfg: FlightConfig, env: StepEnv, dt: number): StepEvents {
  const ev: StepEvents = {};
  dt = clamp(dt, 0, 0.05);
  if (dt === 0) return ev;
  const L = SPEED_LEVELS[cfg.level];
  const g = GRAVITY;
  const resp = 0.6 + clamp(cfg.response, 0, 1) * 1.4;
  const minY = env.groundY !== null ? env.groundY + CLEARANCE : -Infinity;

  // ---------- pousado ----------
  if (s.landed) {
    s.vel.x = s.vel.y = s.vel.z = 0;
    s.pitch *= 0.8;
    s.roll *= 0.8;
    s.yawRate = 0;
    s.thrust = Math.max(0, s.thrust - dt * 2);
    s.cruiseSpeed = 0;
    if (env.groundY !== null) s.pos.y = minY;
    const wantsUp = inp.climb > 0.25 || inp.altDelta > 0.03 || (cfg.mode === "cruise" && inp.boost);
    if (!wantsUp || s.battery <= 0) return ev;
    s.landed = false;
    s.landing = false;
    s.targetAlt = (env.groundY !== null ? minY : s.pos.y) + 1.6;
    s.vel.y = 1.2;
    ev.tookOff = true;
  }

  // ---------- giro (yaw) ----------
  const yawMax = L.yawRateDeg * D2R;
  let yawCmd = inp.yaw * yawMax;
  if (inp.yawTarget !== null) yawCmd = clamp(wrapRad(inp.yawTarget - s.yaw) * 4, -yawMax, yawMax);
  if (cfg.mode === "cruise") yawCmd += inp.right * yawMax * 0.7;
  s.yawRate += (yawCmd - s.yawRate) * (1 - Math.exp(-dt * 6 * resp));
  s.yaw = wrapRad(s.yaw + s.yawRate * dt);

  const f = forwardOf(s.yaw);
  const r = rightOf(s.yaw);
  let vf = s.vel.x * f.x + s.vel.z * f.z;
  let vr = s.vel.x * r.x + s.vel.z * r.z;
  const vh = Math.hypot(vf, vr);

  // ---------- horizontal ----------
  const boost = inp.boost && cfg.mode === "stable";
  const tiltMax = L.maxTiltDeg * D2R * (boost ? 1.15 : 1);
  const vmax = L.maxSpeed * (boost ? 1.5 : 1);
  const aMax = g * Math.tan(tiltMax);
  // arrasto quadrático: na velocidade máxima consome ~55% da inclinação máxima
  const dragK = (0.55 * g * Math.tan(L.maxTiltDeg * D2R)) / (L.maxSpeed * L.maxSpeed);
  const dragF = -dragK * vf * vh;
  const dragR = -dragK * vr * vh;

  let pitchT: number;
  let rollT: number;
  if (cfg.mode === "cruise") {
    if (inp.boost) s.cruiseSpeed = Math.min(L.maxSpeed * 1.3, s.cruiseSpeed + 6 * dt);
    if (inp.brake) s.cruiseSpeed = Math.max(0, s.cruiseSpeed - 9 * dt);
    const kv = 1.4 * resp;
    let af = (s.cruiseSpeed - vf) * kv - dragF;
    let ar = (0 - vr) * 3 * resp - dragR; // sem derrapagem: a curva vira inclinação lateral
    const m = Math.hypot(af, ar);
    const lim = g * Math.tan(Math.max(tiltMax, 45 * D2R));
    if (m > lim) {
      af *= lim / m;
      ar *= lim / m;
    }
    pitchT = Math.atan(af / g);
    rollT = Math.atan(ar / g);
  } else if (cfg.stabilization || inp.brake) {
    const vfDes = inp.brake ? 0 : clamp(inp.fwd, -1, 1) * vmax;
    const vrDes = inp.brake ? 0 : clamp(inp.right, -1, 1) * vmax;
    const kv = (inp.brake ? 2.6 : 1.6) * resp;
    let af = (vfDes - vf) * kv - dragF;
    let ar = (vrDes - vr) * kv - dragR;
    const m = Math.hypot(af, ar);
    const lim = aMax * (inp.brake ? 1.3 : 1);
    if (m > lim) {
      af *= lim / m;
      ar *= lim / m;
    }
    pitchT = Math.atan(af / g);
    rollT = Math.atan(ar / g);
  } else {
    // sem estabilização: o comando vira inclinação; solta e ele segue deslizando
    pitchT = clamp(inp.fwd, -1, 1) * tiltMax;
    rollT = clamp(inp.right, -1, 1) * tiltMax;
  }
  const kt = 1 - Math.exp(-dt * 9 * resp);
  s.pitch += (pitchT - s.pitch) * kt;
  s.roll += (rollT - s.roll) * kt;

  // a aceleração real segue a inclinação real (dá o atraso natural de um drone)
  const accF = g * Math.tan(s.pitch) + dragF;
  const accR = g * Math.tan(s.roll) + dragR;
  vf += accF * dt;
  vr += accR * dt;
  s.vel.x = f.x * vf + r.x * vr;
  s.vel.z = f.z * vf + r.z * vr;

  // ---------- vertical ----------
  let vzDes: number;
  if (cfg.mode === "cruise") {
    // inclinar para frente = mergulhar; para trás = subir (direção do voo)
    const pathRate = Math.max(L.climb, Math.min(L.climb * 2.5, Math.abs(vf) * 0.7));
    vzDes = -clamp(inp.fwd, -1, 1) * pathRate;
    if (Math.abs(inp.climb) > 0.05) vzDes += inp.climb > 0 ? inp.climb * L.climb : inp.climb * L.descend;
    s.targetAlt = s.pos.y;
    if (Math.abs(vzDes) < 0.05) vzDes = 0;
  } else if (Math.abs(inp.climb) > 0.05) {
    vzDes = inp.climb > 0 ? inp.climb * L.climb : inp.climb * L.descend;
    s.targetAlt = s.pos.y;
  } else {
    // altitude-alvo: o gesto vertical sobe/desce; mais baixo que o chão = pousar
    if (inp.altDelta < 0 && s.targetAlt + inp.altDelta < minY + 0.3) s.landing = true;
    if (inp.altDelta > 0) s.landing = false;
    s.targetAlt += inp.altDelta;
    if (s.landing) s.targetAlt = Math.min(s.targetAlt, minY - 0.5);
    else if (s.targetAlt < minY + 0.3) s.targetAlt = minY + 0.3; // terreno subindo: acompanha
    vzDes = clamp((s.targetAlt - s.pos.y) * 1.1, -L.descend, L.climb);
  }
  if (inp.climb > 0.05) s.landing = false;
  if (inp.climb < -0.3 && env.groundY !== null && s.pos.y - minY < 1.5) s.landing = true;
  const azMax = cfg.mode === "cruise" ? 14 : 7;
  const az = clamp((vzDes - s.vel.y) * (cfg.mode === "cruise" ? 4 : 3) * resp, -azMax, azMax);
  s.vel.y += az * dt;

  // ---------- integra ----------
  s.pos.x += s.vel.x * dt;
  s.pos.y += s.vel.y * dt;
  s.pos.z += s.vel.z * dt;

  const ceiling = env.homeY + cfg.maxAltitude;
  if (s.pos.y > ceiling) {
    s.pos.y = ceiling;
    if (s.vel.y > 0) s.vel.y = 0;
    s.targetAlt = Math.min(s.targetAlt, ceiling);
    ev.altitudeLimit = true;
  }
  if (s.targetAlt > ceiling) s.targetAlt = ceiling;

  if (s.pos.y < minY) {
    s.pos.y = minY;
    if (s.vel.y < 0) s.vel.y = 0;
    ev.touchedGround = true;
    if (s.landing && Math.hypot(s.vel.x, s.vel.z) < 1.5) {
      s.landed = true;
      s.landing = false;
      s.vel.x = s.vel.y = s.vel.z = 0;
      s.targetAlt = minY;
      ev.landed = true;
    }
  }

  // ---------- energia ----------
  const ah = Math.hypot(accF, accR);
  s.thrust = Math.sqrt((ah / g) ** 2 + (1 + az / g) ** 2);
  if (cfg.batteryDrain) s.battery = Math.max(0, s.battery - (dt / BATTERY_SECONDS) * (0.55 + 0.45 * s.thrust * s.thrust));
  s.flightTime += dt;
  return ev;
}

/**
 * Colisão com uma superfície (prédio, árvore, morro): tira a velocidade que entra na superfície,
 * devolve um pouco (quique) e empurra o drone para fora. Retorna a velocidade do impacto.
 */
export function resolveCollision(s: DroneState, normal: V3, penetration: number, bounce = 0.25): number {
  const vn = s.vel.x * normal.x + s.vel.y * normal.y + s.vel.z * normal.z;
  if (penetration > 0) {
    s.pos.x += normal.x * penetration;
    s.pos.y += normal.y * penetration;
    s.pos.z += normal.z * penetration;
  }
  if (vn >= 0) return 0;
  const k = -(1 + bounce) * vn;
  s.vel.x += normal.x * k;
  s.vel.y += normal.y * k;
  s.vel.z += normal.z * k;
  // atrito na superfície
  s.vel.x *= 0.7;
  s.vel.z *= 0.7;
  if (normal.y < 0.5) s.targetAlt = s.pos.y;
  return -vn;
}
