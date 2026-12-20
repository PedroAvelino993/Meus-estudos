import { MotionPipeline, type Calibration, type GestureKind, type MotionTuning } from "./motionPipeline";

/**
 * Liga os sensores do navegador (DeviceOrientation / DeviceMotion) ao MotionPipeline.
 * Cuida da permissão do iOS, da ausência de sensores, da trava de tela e da taxa de leituras.
 */

export type SensorStatus =
  | "idle" // ainda não pedido
  | "requesting"
  | "waiting" // permissão ok, aguardando a primeira leitura
  | "active"
  | "denied"
  | "unsupported" // navegador sem a API
  | "no-data" // API existe, mas nenhum sensor respondeu (computador)
  | "insecure"; // página sem HTTPS

type PermissionFn = () => Promise<"granted" | "denied" | "default">;

interface IOSDeviceOrientationEvent {
  requestPermission?: PermissionFn;
}

function permissionFn(ctor: unknown): PermissionFn | null {
  const c = ctor as IOSDeviceOrientationEvent | undefined;
  return c && typeof c.requestPermission === "function" ? c.requestPermission.bind(c) : null;
}

/** O navegador exige um toque do usuário antes de liberar os sensores (iPhone/iPad). */
export function needsPermissionTap(): boolean {
  if (typeof window === "undefined") return false;
  return !!(permissionFn(window.DeviceOrientationEvent) || permissionFn(window.DeviceMotionEvent));
}

export function hasOrientationApi(): boolean {
  return typeof window !== "undefined" && "DeviceOrientationEvent" in window;
}

/** Aparelho com tela de toque (celular/tablet): decide o modo padrão. */
export function isTouchDevice(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia?.("(pointer: coarse)").matches || navigator.maxTouchPoints > 1;
}

export function currentScreenAngle(): number {
  const so = (screen as Screen & { orientation?: ScreenOrientation }).orientation;
  if (so && typeof so.angle === "number") return ((so.angle % 360) + 360) % 360;
  const wo = (window as unknown as { orientation?: number }).orientation;
  if (typeof wo === "number") return ((wo % 360) + 360) % 360;
  return 0;
}

export class MotionController {
  readonly pipeline: MotionPipeline;
  status: SensorStatus = "idle";
  /** Leituras de orientação por segundo (indicador de sinal). */
  hz = 0;
  hasMotion = false;
  lastOrientation: { alpha: number | null; beta: number; gamma: number } | null = null;

  onStatus: ((s: SensorStatus) => void) | null = null;
  onGesture: ((g: GestureKind) => void) | null = null;

  private count = 0;
  private hzTimer: number | null = null;
  private noDataTimer: number | null = null;
  private wakeLock: { release: () => Promise<void> } | null = null;
  private listening = false;
  private lastEventAt = 0;

  constructor(tuning: MotionTuning, calibration: Calibration | null) {
    this.pipeline = new MotionPipeline(tuning);
    this.pipeline.setCalibration(calibration);
    this.pipeline.onGesture = (g) => this.onGesture?.(g);
  }

  private setStatus(s: SensorStatus) {
    if (this.status === s) return;
    this.status = s;
    this.onStatus?.(s);
  }

  /** Deve ser chamado dentro de um toque (exigência do iOS). */
  async start(): Promise<SensorStatus> {
    if (!window.isSecureContext) {
      this.setStatus("insecure");
      return this.status;
    }
    if (!hasOrientationApi()) {
      this.setStatus("unsupported");
      return this.status;
    }
    this.setStatus("requesting");
    try {
      const askO = permissionFn(window.DeviceOrientationEvent);
      const askM = permissionFn(window.DeviceMotionEvent);
      // Os dois pedidos saem no mesmo toque: o iOS mostra um único aviso.
      const [o, m] = await Promise.all([askO ? askO() : Promise.resolve("granted"), askM ? askM() : Promise.resolve("granted")]);
      if (o !== "granted") {
        this.setStatus("denied");
        return this.status;
      }
      this.hasMotion = m === "granted";
    } catch {
      // Alguns navegadores lançam erro se o pedido não vier de um toque.
      this.setStatus("denied");
      return this.status;
    }
    this.listen();
    this.setStatus("waiting");
    this.noDataTimer = window.setTimeout(() => {
      if (this.status === "waiting") this.setStatus("no-data");
    }, 2500);
    void this.requestWakeLock();
    return this.status;
  }

  stop() {
    if (this.listening) {
      window.removeEventListener("deviceorientation", this.handleOrientation);
      window.removeEventListener("devicemotion", this.handleMotion);
      document.removeEventListener("visibilitychange", this.handleVisibility);
      this.listening = false;
    }
    if (this.hzTimer !== null) window.clearInterval(this.hzTimer);
    if (this.noDataTimer !== null) window.clearTimeout(this.noDataTimer);
    this.hzTimer = this.noDataTimer = null;
    this.hz = 0;
    void this.wakeLock?.release().catch(() => undefined);
    this.wakeLock = null;
    this.setStatus("idle");
  }

  private listen() {
    if (this.listening) return;
    this.listening = true;
    window.addEventListener("deviceorientation", this.handleOrientation);
    window.addEventListener("devicemotion", this.handleMotion);
    document.addEventListener("visibilitychange", this.handleVisibility);
    this.hzTimer = window.setInterval(() => {
      this.hz = this.count;
      this.count = 0;
      if (this.status === "active" && performance.now() - this.lastEventAt > 1500) this.setStatus("no-data");
    }, 1000);
  }

  private handleOrientation = (e: DeviceOrientationEvent) => {
    if (e.beta === null || e.gamma === null) return;
    this.count++;
    this.lastEventAt = performance.now();
    if (this.status !== "active") this.setStatus("active");
    this.lastOrientation = { alpha: e.alpha, beta: e.beta, gamma: e.gamma };
    this.pipeline.screenAngle = currentScreenAngle();
    this.pipeline.pushOrientation({ alpha: e.alpha, beta: e.beta, gamma: e.gamma, t: performance.now() });
  };

  private handleMotion = (e: DeviceMotionEvent) => {
    const a = e.acceleration;
    const g = e.accelerationIncludingGravity;
    const acc = a && a.x !== null && a.y !== null && a.z !== null ? ([a.x, a.y, a.z] as [number, number, number]) : null;
    const accG = g && g.x !== null && g.y !== null && g.z !== null ? ([g.x, g.y, g.z] as [number, number, number]) : null;
    if (!acc && !accG) return;
    this.hasMotion = true;
    this.pipeline.pushMotion({ acc, accG, t: performance.now() });
  };

  private handleVisibility = () => {
    if (document.visibilityState === "visible" && this.listening) void this.requestWakeLock();
  };

  /** Sem toques na tela, o celular apagaria a tela no meio do voo: mantém a tela acesa. */
  private async requestWakeLock() {
    const wl = (navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } })
      .wakeLock;
    if (!wl) return;
    try {
      this.wakeLock = await wl.request("screen");
    } catch {
      /* sem suporte ou bateria fraca: segue sem trava */
    }
  }

  setTuning(t: MotionTuning) {
    this.pipeline.tuning = { ...t };
  }
}
