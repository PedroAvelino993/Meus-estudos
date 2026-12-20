import type { ControlInput } from "./physics";

export interface Axes {
  fwd: number;
  right: number;
  yaw: number;
  climb: number;
}

export const ZERO_AXES: Axes = { fwd: 0, right: 0, yaw: 0, climb: 0 };

const clamp1 = (v: number) => (v < -1 ? -1 : v > 1 ? 1 : v);

/** Zona morta circular para alavancas (joystick virtual ou gamepad). */
export function stickDeadzone(x: number, y: number, dz: number): [number, number] {
  const m = Math.hypot(x, y);
  if (m <= dz) return [0, 0];
  const k = Math.min(1, (m - dz) / (1 - dz)) / m;
  return [x * k, y * k];
}

/**
 * Soma as fontes de comando (movimento do celular, toque, teclado, gamepad, botões)
 * e limita cada eixo a −1…1. Fontes diferentes podem ser usadas ao mesmo tempo.
 */
export function mergeAxes(...sources: Axes[]): Axes {
  const out = { ...ZERO_AXES };
  for (const s of sources) {
    out.fwd += s.fwd;
    out.right += s.right;
    out.yaw += s.yaw;
    out.climb += s.climb;
  }
  out.fwd = clamp1(out.fwd);
  out.right = clamp1(out.right);
  out.yaw = clamp1(out.yaw);
  out.climb = clamp1(out.climb);
  return out;
}

export function toControl(a: Axes, extra: Partial<ControlInput> = {}): ControlInput {
  return {
    fwd: a.fwd,
    right: a.right,
    yaw: a.yaw,
    climb: a.climb,
    boost: false,
    brake: false,
    yawTarget: null,
    altDelta: 0,
    ...extra,
  };
}

/** Metros de subida do drone por metro de movimento vertical do celular (ganho 1…10). */
export function verticalGainMeters(gain: number): number {
  const g = Math.min(10, Math.max(1, gain));
  return 30 + (g - 1) * 25;
}

/** Graus de inclinação da câmera por metro de movimento vertical do celular. */
export const CAMERA_DEG_PER_METER = 220;
