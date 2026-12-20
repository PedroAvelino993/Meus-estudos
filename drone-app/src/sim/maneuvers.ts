import { CLEARANCE, forwardOf, GRAVITY, rightOf, SPEED_LEVELS, wrapRad, type DroneState, type FlightConfig, type V3 } from "./physics";

export type ManeuverKind =
  | "flipF"
  | "flipB"
  | "rollL"
  | "rollR"
  | "loop"
  | "spinL"
  | "spinR"
  | "orbit"
  | "turn180";

export const MANEUVER_LABELS: Record<ManeuverKind, string> = {
  flipF: "Flip para frente",
  flipB: "Flip para trás",
  rollL: "Giro lateral ←",
  rollR: "Giro lateral →",
  loop: "Looping",
  spinL: "360° ←",
  spinR: "360° →",
  orbit: "Voo circular",
  turn180: "Meia-volta",
};

/** Altura mínima acima do chão para manobras acrobáticas (m). */
export const MIN_AGL_ACRO = 4;

export interface ManeuverState {
  kind: ManeuverKind;
  t: number;
  duration: number;
  dir: 1 | -1;
  yaw0: number;
  pos0: V3;
  vel0: V3;
  radius: number;
  center: V3;
  angle0: number;
  omega: number;
}

export interface ManeuverFrame {
  done: boolean;
  /** Rotação visual extra em torno do eixo "direita" do drone (rad; + = nariz para baixo). */
  extraPitch: number;
  /** Rotação visual extra em torno do eixo "frente" (rad; + = lado direito para baixo). */
  extraRoll: number;
}

const easeInOut = (u: number) => (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u));
const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

export type StartResult = { ok: true; m: ManeuverState } | { ok: false; reason: "landed" | "low" | "battery" };

/** Prepara uma manobra a partir do estado atual. */
export function startManeuver(
  kind: ManeuverKind,
  s: DroneState,
  agl: number | null,
  cfg: FlightConfig,
  dirHint = 1,
): StartResult {
  if (s.landed) return { ok: false, reason: "landed" };
  if (s.battery < 0.05) return { ok: false, reason: "battery" };
  const acro = kind !== "orbit" && kind !== "turn180";
  if (acro && agl !== null && agl < MIN_AGL_ACRO) return { ok: false, reason: "low" };
  const f = forwardOf(s.yaw);
  const vf = s.vel.x * f.x + s.vel.z * f.z;
  const base: ManeuverState = {
    kind,
    t: 0,
    duration: 0.8,
    dir: 1,
    yaw0: s.yaw,
    pos0: { ...s.pos },
    vel0: { ...s.vel },
    radius: 0,
    center: { ...s.pos },
    angle0: 0,
    omega: 0,
  };
  switch (kind) {
    case "flipF":
    case "flipB":
      base.duration = 0.8;
      base.dir = kind === "flipF" ? 1 : -1;
      s.vel.y = Math.max(s.vel.y, 4.2);
      break;
    case "rollL":
    case "rollR": {
      base.duration = 0.75;
      base.dir = kind === "rollR" ? 1 : -1;
      const r = rightOf(s.yaw);
      s.vel.y = Math.max(s.vel.y, 3.6);
      s.vel.x += r.x * base.dir * 2.5;
      s.vel.z += r.z * base.dir * 2.5;
      break;
    }
    case "loop":
      base.radius = clamp(4 + Math.max(0, vf) * 0.35, 5, 16);
      base.duration = 1.4 + base.radius * 0.03;
      break;
    case "spinL":
    case "spinR":
      base.duration = 1.0;
      base.dir = kind === "spinR" ? 1 : -1;
      break;
    case "turn180":
      base.duration = 0.9;
      base.dir = dirHint < 0 ? -1 : 1;
      break;
    case "orbit": {
      base.radius = 18;
      base.dir = dirHint < 0 ? -1 : 1;
      const speed = Math.min(SPEED_LEVELS[cfg.level].maxSpeed * 0.5, 8);
      base.omega = speed / base.radius;
      base.duration = (Math.PI * 2) / base.omega;
      base.center = { x: s.pos.x + f.x * base.radius, y: s.pos.y, z: s.pos.z + f.z * base.radius };
      base.angle0 = s.yaw + Math.PI; // ângulo (rumo) do drone visto do centro
      break;
    }
  }
  return { ok: true, m: base };
}

/** Avança a manobra. Altera posição/velocidade/rumo do drone. */
export function stepManeuver(m: ManeuverState, s: DroneState, dt: number, groundY: number | null): ManeuverFrame {
  m.t += dt;
  const u = clamp(m.t / m.duration, 0, 1);
  const e = easeInOut(u);
  const out: ManeuverFrame = { done: u >= 1, extraPitch: 0, extraRoll: 0 };
  const prev = { ...s.pos };

  switch (m.kind) {
    case "flipF":
    case "flipB":
    case "rollL":
    case "rollR": {
      // balístico: sobe com o impulso inicial e o motor quase desligado no meio da manobra
      s.vel.y -= GRAVITY * 0.78 * dt;
      s.vel.x *= Math.exp(-dt * 0.4);
      s.vel.z *= Math.exp(-dt * 0.4);
      s.pos.x += s.vel.x * dt;
      s.pos.y += s.vel.y * dt;
      s.pos.z += s.vel.z * dt;
      if (m.kind === "flipF" || m.kind === "flipB") out.extraPitch = m.dir * Math.PI * 2 * e;
      else out.extraRoll = m.dir * Math.PI * 2 * e;
      s.thrust = 0.35 + 0.65 * Math.abs(Math.cos(Math.PI * 2 * e));
      break;
    }
    case "loop": {
      const f = forwardOf(m.yaw0);
      const vf0 = Math.max(0, m.vel0.x * f.x + m.vel0.z * f.z);
      const th = Math.PI * 2 * e;
      const along = m.radius * Math.sin(th) + vf0 * m.t * 0.6;
      s.pos.x = m.pos0.x + f.x * along;
      s.pos.z = m.pos0.z + f.z * along;
      s.pos.y = m.pos0.y + m.radius * (1 - Math.cos(th));
      out.extraPitch = -th;
      s.thrust = 1.6;
      break;
    }
    case "spinL":
    case "spinR": {
      s.yaw = wrapRad(m.yaw0 + m.dir * Math.PI * 2 * e);
      s.vel.x *= Math.exp(-dt * 1.5);
      s.vel.z *= Math.exp(-dt * 1.5);
      s.vel.y *= Math.exp(-dt * 3);
      s.pos.x += s.vel.x * dt;
      s.pos.y += s.vel.y * dt;
      s.pos.z += s.vel.z * dt;
      s.thrust = 1.15;
      break;
    }
    case "turn180": {
      const a = m.dir * Math.PI * e;
      s.yaw = wrapRad(m.yaw0 + a);
      // a velocidade gira junto com o drone (perde um pouco na curva)
      const c = Math.cos(a), sn = Math.sin(a);
      const k = 1 - 0.15 * e;
      s.vel.x = (m.vel0.x * c - m.vel0.z * sn) * k;
      s.vel.z = (m.vel0.x * sn + m.vel0.z * c) * k;
      s.vel.y *= Math.exp(-dt * 3);
      s.pos.x += s.vel.x * dt;
      s.pos.y += s.vel.y * dt;
      s.pos.z += s.vel.z * dt;
      out.extraRoll = m.dir * 0.6 * Math.sin(Math.PI * u);
      s.thrust = 1.3;
      break;
    }
    case "orbit": {
      const a = m.angle0 + m.dir * m.omega * m.t;
      s.pos.x = m.center.x + Math.sin(a) * m.radius;
      s.pos.z = m.center.z - Math.cos(a) * m.radius;
      s.pos.y += (m.center.y - s.pos.y) * (1 - Math.exp(-dt * 2));
      s.yaw = wrapRad(a + Math.PI); // olhando para o centro
      out.extraRoll = -m.dir * Math.atan((m.omega * m.omega * m.radius) / GRAVITY);
      s.thrust = 1.05;
      break;
    }
  }

  if (m.kind === "loop" || m.kind === "orbit") {
    // velocidade coerente com o caminho, para a física continuar sem tranco ao terminar
    if (dt > 0) {
      s.vel.x = (s.pos.x - prev.x) / dt;
      s.vel.y = (s.pos.y - prev.y) / dt;
      s.vel.z = (s.pos.z - prev.z) / dt;
    }
  }

  if (groundY !== null && s.pos.y < groundY + CLEARANCE) {
    s.pos.y = groundY + CLEARANCE;
    if (s.vel.y < 0) s.vel.y = 0;
    out.done = true;
  }
  if (out.done) {
    s.targetAlt = s.pos.y;
    s.yawRate = 0;
    if (m.kind === "loop") {
      s.vel.x = m.vel0.x;
      s.vel.z = m.vel0.z;
      s.vel.y = 0;
    }
  }
  s.battery = Math.max(0, s.battery - dt / 900);
  return out;
}
