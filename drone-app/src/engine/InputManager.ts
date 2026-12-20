import { MotionController } from "../sensors/MotionController";
import type { GestureKind } from "../sensors/motionPipeline";
import { CAMERA_DEG_PER_METER, mergeAxes, stickDeadzone, toControl, verticalGainMeters, ZERO_AXES, type Axes } from "../sim/input";
import type { ManeuverKind } from "../sim/maneuvers";
import type { ControlInput } from "../sim/physics";
import type { Settings } from "../lib/settings";

export type InputAction =
  | { type: "maneuver"; kind: ManeuverKind }
  | { type: "camera-next" }
  | { type: "pause" }
  | { type: "rth" }
  | { type: "calibrate" }
  | { type: "takeoff-land" }
  | { type: "speed-next" };

/** Estado dos controles na tela (joysticks e botões), atualizado pela interface. */
export interface TouchControls {
  left: { x: number; y: number }; // x = giro, y = subir/descer (modo 2)
  right: { x: number; y: number }; // x = lateral, y = frente/ré
  up: boolean;
  down: boolean;
  boost: boolean;
  brake: boolean;
  yawL: boolean;
  yawR: boolean;
}

export const IDLE_TOUCH: TouchControls = {
  left: { x: 0, y: 0 },
  right: { x: 0, y: 0 },
  up: false,
  down: false,
  boost: false,
  brake: false,
  yawL: false,
  yawR: false,
};

const GESTURE_TO_MANEUVER: Record<GestureKind, ManeuverKind> = {
  flipF: "flipF",
  flipB: "flipB",
  rollL: "rollL",
  rollR: "rollR",
  spinL: "spinL",
  spinR: "spinR",
};

const KEY_ACTIONS: Record<string, InputAction> = {
  Digit1: { type: "maneuver", kind: "flipF" },
  Digit2: { type: "maneuver", kind: "flipB" },
  Digit3: { type: "maneuver", kind: "rollL" },
  Digit4: { type: "maneuver", kind: "rollR" },
  Digit5: { type: "maneuver", kind: "loop" },
  Digit6: { type: "maneuver", kind: "spinR" },
  Digit7: { type: "maneuver", kind: "orbit" },
  Digit8: { type: "maneuver", kind: "turn180" },
  KeyC: { type: "camera-next" },
  KeyP: { type: "pause" },
  Escape: { type: "pause" },
  KeyH: { type: "rth" },
  KeyK: { type: "calibrate" },
  KeyT: { type: "takeoff-land" },
  KeyV: { type: "speed-next" },
};

// botões do gamepad (mapeamento padrão)
const PAD_ACTIONS: Record<number, InputAction> = {
  0: { type: "maneuver", kind: "flipF" },
  1: { type: "maneuver", kind: "rollR" },
  2: { type: "maneuver", kind: "rollL" },
  3: { type: "maneuver", kind: "loop" },
  4: { type: "maneuver", kind: "spinL" },
  5: { type: "maneuver", kind: "spinR" },
  8: { type: "rth" },
  9: { type: "pause" },
  10: { type: "camera-next" },
  11: { type: "speed-next" },
  14: { type: "maneuver", kind: "turn180" },
  15: { type: "maneuver", kind: "orbit" },
};

export class InputManager {
  motion: MotionController;
  touch: TouchControls = { ...IDLE_TOUCH, left: { x: 0, y: 0 }, right: { x: 0, y: 0 } };
  settings: Settings;
  onAction: ((a: InputAction) => void) | null = null;
  private keys = new Set<string>();
  private padPrev: boolean[] = [];
  private absYawBase: number | null = null;
  gamepadConnected = false;
  lastSource: "motion" | "touch" | "keyboard" | "gamepad" | null = null;

  constructor(settings: Settings, motion: MotionController) {
    this.settings = settings;
    this.motion = motion;
    motion.onGesture = (g) => {
      if (this.motionEnabled && this.settings.tuning.gestures) this.onAction?.({ type: "maneuver", kind: GESTURE_TO_MANEUVER[g] });
    };
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
    window.addEventListener("gamepadconnected", this.onPad);
    window.addEventListener("gamepaddisconnected", this.onPad);
  }

  dispose() {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
    window.removeEventListener("gamepadconnected", this.onPad);
    window.removeEventListener("gamepaddisconnected", this.onPad);
  }

  get motionEnabled() {
    return (
      this.settings.controlMode !== "touch" && this.motion.status === "active" && this.motion.pipeline.calibration !== null
    );
  }

  /** Recomeça o modo de giro absoluto a partir do rumo atual do drone. */
  resetAbsoluteYaw() {
    this.absYawBase = null;
  }

  private onPad = () => {
    this.gamepadConnected = !!navigator.getGamepads?.().some((g) => g);
  };

  private onBlur = () => this.keys.clear();

  private onKeyDown = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Tab"].includes(e.code)) e.preventDefault();
    if (!e.repeat && KEY_ACTIONS[e.code]) this.onAction?.(KEY_ACTIONS[e.code]);
    this.keys.add(e.code);
    this.lastSource = "keyboard";
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private keyboardAxes(): Axes {
    const k = this.keys;
    const a = (pos: string[], neg: string[]) => (pos.some((c) => k.has(c)) ? 1 : 0) - (neg.some((c) => k.has(c)) ? 1 : 0);
    return {
      fwd: a(["KeyW", "ArrowUp"], ["KeyS", "ArrowDown"]),
      right: a(["KeyD"], ["KeyA"]),
      yaw: a(["KeyE", "ArrowRight"], ["KeyQ", "ArrowLeft"]),
      climb: a(["Space"], ["ShiftLeft", "ShiftRight"]),
    };
  }

  private gamepadAxes(): { axes: Axes; boost: boolean; brake: boolean; tilt: number } {
    const pads = navigator.getGamepads?.() ?? [];
    const p = Array.from(pads).find((g) => g && g.connected);
    if (!p) return { axes: ZERO_AXES, boost: false, brake: false, tilt: 0 };
    const [lx, ly] = stickDeadzone(p.axes[0] ?? 0, p.axes[1] ?? 0, 0.14);
    const [rx, ry] = stickDeadzone(p.axes[2] ?? 0, p.axes[3] ?? 0, 0.14);
    const pressed = p.buttons.map((b) => b.pressed);
    pressed.forEach((v, i) => {
      if (v && !this.padPrev[i] && PAD_ACTIONS[i]) this.onAction?.(PAD_ACTIONS[i]);
    });
    this.padPrev = pressed;
    const axes = { fwd: -ry, right: rx, yaw: lx, climb: -ly };
    if (Math.abs(lx) + Math.abs(ly) + Math.abs(rx) + Math.abs(ry) > 0.1) this.lastSource = "gamepad";
    const tilt = (pressed[12] ? 1 : 0) - (pressed[13] ? 1 : 0);
    return { axes, boost: (p.buttons[7]?.value ?? 0) > 0.3, brake: (p.buttons[6]?.value ?? 0) > 0.3, tilt };
  }

  /**
   * Lê todos os comandos.
   * @returns comando do drone e variação de inclinação da câmera (rad, + = olhar para baixo)
   */
  read(dt: number, droneYaw: number): { input: ControlInput; gimbalDelta: number } {
    const s = this.settings;
    let motionAxes: Axes = ZERO_AXES;
    let yawTarget: number | null = null;
    let altDelta = 0;
    let gimbalDelta = 0;

    if (this.motionEnabled) {
      const o = this.motion.pipeline.output;
      motionAxes = { fwd: o.fwd, right: o.right, yaw: o.yaw, climb: 0 };
      if (s.tuning.yawMode === "absolute" && o.yawAbsolute !== null) {
        if (this.absYawBase === null) this.absYawBase = droneYaw - (o.yawAbsolute * Math.PI) / 180;
        yawTarget = this.absYawBase + (o.yawAbsolute * Math.PI) / 180;
      } else this.absYawBase = null;
      const v = this.motion.pipeline.takeVertical();
      if (s.tuning.verticalTarget === "altitude") altDelta = v * verticalGainMeters(s.tuning.verticalGain);
      else if (s.tuning.verticalTarget === "camera") gimbalDelta -= ((v * CAMERA_DEG_PER_METER) / 180) * Math.PI;
      if (Math.abs(o.fwd) + Math.abs(o.right) + Math.abs(o.yaw) > 0.05) this.lastSource = "motion";
    } else {
      this.motion.pipeline.takeVertical();
      this.absYawBase = null;
    }

    const t = this.touch;
    const touchEnabled = s.controlMode !== "motion" || !this.motionEnabled;
    const [lx, ly] = stickDeadzone(t.left.x, t.left.y, 0.08);
    const [rx, ry] = stickDeadzone(t.right.x, t.right.y, 0.08);
    const touchAxes: Axes = touchEnabled
      ? { fwd: ry, right: rx, yaw: lx, climb: ly }
      : ZERO_AXES;
    // botões sempre ativos (subir/descer, giro fino)
    const buttons: Axes = { fwd: 0, right: 0, yaw: (t.yawR ? 1 : 0) - (t.yawL ? 1 : 0), climb: (t.up ? 1 : 0) - (t.down ? 1 : 0) };
    if (Math.abs(lx) + Math.abs(ly) + Math.abs(rx) + Math.abs(ry) > 0.05) this.lastSource = "touch";

    const kb = this.keyboardAxes();
    const pad = this.gamepadAxes();

    const kbTilt = (this.keys.has("KeyF") ? 1 : 0) - (this.keys.has("KeyR") ? 1 : 0);
    gimbalDelta += (kbTilt - pad.tilt) * dt * 1.2;

    // qualquer outro comando de giro suspende o giro absoluto (retoma do rumo atual ao soltar)
    const otherYaw = touchAxes.yaw + buttons.yaw + kb.yaw + pad.axes.yaw;
    if (Math.abs(otherYaw) > 0.05) {
      yawTarget = null;
      this.absYawBase = null;
    }
    const axes = mergeAxes(motionAxes, touchAxes, buttons, kb, pad.axes);
    const boost = t.boost || pad.boost || this.keys.has("KeyX");
    const brake = t.brake || pad.brake || this.keys.has("KeyZ");
    return { input: toControl(axes, { boost, brake, yawTarget, altDelta }), gimbalDelta };
  }
}
