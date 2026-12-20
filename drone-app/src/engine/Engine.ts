import {
  BackSide,
  Color,
  DirectionalLight,
  Fog,
  HemisphereLight,
  Mesh,
  PerspectiveCamera,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Object3D,
} from "three";
import { DroneAudio } from "../audio/DroneAudio";
import type { CameraMode, Quality, Settings } from "../lib/settings";
import type { MotionController } from "../sensors/MotionController";
import { MANEUVER_LABELS, startManeuver, stepManeuver, type ManeuverKind, type ManeuverState } from "../sim/maneuvers";
import {
  CLEARANCE,
  createDrone,
  NO_INPUT,
  resolveCollision,
  SPEED_LEVELS,
  stepDrone,
  wrapRad,
  type ControlInput,
  type DroneState,
  type FlightConfig,
  type SpeedLevel,
} from "../sim/physics";
import { CameraRig } from "./CameraRig";
import { createBlobShadow, createHomeMarker, createPickMarker, DroneModel } from "./DroneModel";
import { GeoFrame, haversine } from "./geo";
import { InputManager, type InputAction } from "./InputManager";
import { TilesLayer, type QualityPreset, type TilesErrorInfo, type TilesSource } from "./TilesLayer";

export type Phase = "idle" | "placing" | "flying";
export type ToastTone = "info" | "warn" | "bad" | "good";

export interface Telemetry {
  phase: Phase;
  placeName: string;
  speed: number;
  vspeed: number;
  agl: number | null;
  altHome: number;
  lat: number;
  lon: number;
  heading: number;
  battery: number;
  landed: boolean;
  flightTime: number;
  distHome: number;
  /** Direção da casa em relação ao nariz do drone (graus, + = à direita). */
  bearingHome: number;
  rth: boolean;
  landing: boolean;
  maneuver: string | null;
  tilesLoading: number;
  tilesReady: boolean;
  memoryMB: number;
  fps: number;
  groundFound: boolean;
  gimbalDeg: number;
  paused: boolean;
  speedLevel: SpeedLevel;
  camera: CameraMode;
  posX: number;
  posZ: number;
  homeX: number;
  homeZ: number;
  yaw: number;
  trail: { x: number; z: number }[];
  noGround: boolean;
}

export interface EngineCallbacks {
  onToast: (text: string, tone?: ToastTone) => void;
  onTilesError: (info: TilesErrorInfo, fatal: boolean) => void;
  onAttribution: (text: string) => void;
  onPhase: (p: Phase) => void;
  onAction: (a: InputAction) => void;
}

const STEP = 1 / 120;
const D2R = Math.PI / 180;
const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

export function isLowEndDevice() {
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return mem !== undefined && mem <= 3;
}

export function qualityPreset(q: Quality): QualityPreset {
  const dpr = window.devicePixelRatio || 1;
  const touch = window.matchMedia?.("(pointer: coarse)").matches;
  let level = q;
  if (q === "auto") level = isLowEndDevice() ? "low" : touch ? "medium" : "high";
  switch (level) {
    case "low":
      return { pixelRatio: 1, errorTarget: 40, maxBytes: 220e6, fade: false, regionError: 4, maxJobs: 10 };
    case "high":
      return { pixelRatio: Math.min(dpr, 2), errorTarget: 14, maxBytes: 650e6, fade: true, regionError: 1, maxJobs: 25 };
    default:
      return { pixelRatio: Math.min(dpr, 1.5), errorTarget: 24, maxBytes: 380e6, fade: true, regionError: 2, maxJobs: 16 };
  }
}

/** Altitude aproximada do terreno (m) para posicionar a câmera antes de os blocos 3D carregarem. */
async function elevationGuess(lat: number, lon: number): Promise<number | null> {
  try {
    const ctrl = new AbortController();
    const to = window.setTimeout(() => ctrl.abort(), 3500);
    const r = await fetch(`https://api.open-meteo.com/v1/elevation?latitude=${lat.toFixed(5)}&longitude=${lon.toFixed(5)}`, {
      signal: ctrl.signal,
    });
    window.clearTimeout(to);
    if (!r.ok) return null;
    const j = (await r.json()) as { elevation?: number[] };
    const e = j.elevation?.[0];
    return typeof e === "number" && Number.isFinite(e) ? e : null;
  } catch {
    return null;
  }
}

function makeSky() {
  const mat = new ShaderMaterial({
    uniforms: {
      top: { value: new Color(0x3d7fd6) },
      horizon: { value: new Color(0xcfe3f5) },
      bottom: { value: new Color(0x9fb4c8) },
    },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform vec3 top; uniform vec3 horizon; uniform vec3 bottom; varying vec3 vDir;
      void main(){ float h = vDir.y; vec3 c = h > 0.0 ? mix(horizon, top, pow(min(1.0, h*1.6), 0.7)) : mix(horizon, bottom, min(1.0, -h*4.0)); gl_FragColor = vec4(c,1.0); }`,
    side: BackSide,
    depthWrite: false,
    depthTest: false,
    fog: false,
  });
  const m = new Mesh(new SphereGeometry(1, 32, 16), mat);
  m.renderOrder = -10;
  m.frustumCulled = false;
  return m;
}

export class Engine {
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(70, 1, 0.2, 60000);
  readonly frame = new GeoFrame();
  readonly tiles: TilesLayer;
  readonly input: InputManager;
  readonly audio = new DroneAudio();
  readonly rig = new CameraRig();

  phase: Phase = "idle";
  paused = false;
  state: DroneState | null = null;
  settings: Settings;
  placeName = "";

  private drone = new DroneModel();
  private shadow = createBlobShadow();
  private homeMarker = createHomeMarker();
  private pickMarker = createPickMarker();
  private sky = makeSky();
  private sun = new DirectionalLight(0xffffff, 2.4);
  private home = new Vector3();
  private pick = new Vector3();
  private placeCenter = new Vector3();
  private groundFound = false;
  private placeElev = 0;
  private groundY: number | null = null;
  private groundNormal = new Vector3(0, 1, 0);
  private groundAge = 99;
  private maneuver: ManeuverState | null = null;
  private extraPitch = 0;
  private extraRoll = 0;
  private gimbalTilt = 0.12;
  private rth: { stage: "climb" | "fly" | "land"; alt: number } | null = null;
  private acc = 0;
  private raf = 0;
  private last = performance.now();
  private fpsCount = 0;
  private fpsTime = 0;
  private fps = 60;
  private rayTimer = 0;
  private colTimer = 0;
  private attrTimer = 0;
  private telTimer = 0;
  private lastAttr = "";
  private impact = 0;
  private trail: { x: number; z: number }[] = [];
  private trailTimer = 0;
  private batteryWarned = { w20: false, w10: false, empty: false };
  private quality: QualityPreset;
  private pointers = new Map<number, { x: number; y: number; sx: number; sy: number; t: number }>();
  private pinchDist = 0;
  private droneQuat = new Quaternion();
  private v1 = new Vector3();
  private v2 = new Vector3();
  private down = new Vector3(0, -1, 0);
  private ndc = new Vector2();
  private placeLoadToken = 0;
  private sourceKey = "";

  telemetry: Telemetry;

  constructor(
    private container: HTMLElement,
    settings: Settings,
    motion: MotionController,
    private cb: EngineCallbacks,
  ) {
    this.settings = settings;
    this.quality = qualityPreset(settings.quality);
    this.renderer = new WebGLRenderer({
      antialias: !isLowEndDevice(),
      powerPreference: "high-performance",
      reversedDepthBuffer: true,
      alpha: false,
    } as ConstructorParameters<typeof WebGLRenderer>[0]);
    this.renderer.setPixelRatio(this.quality.pixelRatio);
    this.renderer.domElement.className = "block h-full w-full touch-none select-none outline-none";
    this.renderer.domElement.setAttribute("aria-label", "Visão 3D do simulador");
    this.renderer.domElement.tabIndex = 0;
    container.appendChild(this.renderer.domElement);

    this.scene.background = new Color(0xcfe3f5);
    this.scene.fog = new Fog(0xcfe3f5, 3000, 22000);
    this.scene.add(this.sky);
    this.scene.add(new HemisphereLight(0xe6f0ff, 0x4a5560, 1.6));
    this.sun.position.set(0.4, 1, 0.3);
    this.scene.add(this.sun);
    this.scene.add(this.drone.object, this.shadow, this.homeMarker, this.pickMarker);
    this.drone.object.visible = false;
    this.shadow.visible = false;
    this.homeMarker.visible = false;
    this.pickMarker.visible = false;

    this.tiles = new TilesLayer(this.scene, this.camera, this.renderer, this.frame, {
      onError: (info, fatal) => this.cb.onTilesError(info, fatal),
      onRootLoaded: () => undefined,
    });

    this.input = new InputManager(settings, motion);
    this.input.onAction = (a) => this.handleAction(a);
    this.applySettings(settings);

    this.telemetry = this.emptyTelemetry();
    this.resize();
    window.addEventListener("resize", this.resize);
    window.visualViewport?.addEventListener("resize", this.resize);
    document.addEventListener("visibilitychange", this.onVisibility);
    const el = this.renderer.domElement;
    el.addEventListener("pointerdown", this.onPointerDown);
    el.addEventListener("pointermove", this.onPointerMove);
    el.addEventListener("pointerup", this.onPointerUp);
    el.addEventListener("pointercancel", this.onPointerUp);
    el.addEventListener("wheel", this.onWheel, { passive: false });
    el.addEventListener("webglcontextlost", this.onContextLost);
    this.raf = requestAnimationFrame(this.loop);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.resize);
    window.visualViewport?.removeEventListener("resize", this.resize);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.input.dispose();
    this.tiles.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  private emptyTelemetry(): Telemetry {
    return {
      phase: this.phase,
      placeName: "",
      speed: 0,
      vspeed: 0,
      agl: null,
      altHome: 0,
      lat: 0,
      lon: 0,
      heading: 0,
      battery: 1,
      landed: true,
      flightTime: 0,
      distHome: 0,
      bearingHome: 0,
      rth: false,
      landing: false,
      maneuver: null,
      tilesLoading: 0,
      tilesReady: false,
      memoryMB: 0,
      fps: 60,
      groundFound: false,
      gimbalDeg: 0,
      paused: false,
      speedLevel: this.settings.flight.level,
      camera: this.settings.camera,
      posX: 0,
      posZ: 0,
      homeX: 0,
      homeZ: 0,
      yaw: 0,
      trail: [],
      noGround: false,
    };
  }

  // ---------------------------------------------------------------- configuração

  applySettings(s: Settings) {
    const prevQuality = this.settings.quality;
    this.settings = s;
    this.input.settings = s;
    this.input.motion.setTuning(s.tuning);
    this.rig.setMode(s.camera);
    this.rig.fpvStyle = s.fpvStyle;
    this.rig.baseFov = s.fov;
    this.rig.shake = s.shake;
    this.audio.setVolume(s.volume);
    if (prevQuality !== s.quality || !this.quality) {
      this.quality = qualityPreset(s.quality);
      this.renderer.setPixelRatio(this.quality.pixelRatio);
      this.tiles.applyQuality(this.quality);
      this.resize();
    }
  }

  setSource(src: TilesSource | null) {
    const key = src ? JSON.stringify(src) : "";
    if (key === this.sourceKey) return;
    this.sourceKey = key;
    if (!src) {
      this.tiles.dispose();
      return;
    }
    this.tiles.load(src, this.quality);
  }

  /** Recarrega a fonte atual (depois de corrigir a chave ou a internet). */
  reloadSource() {
    const key = this.sourceKey;
    if (!key) return;
    this.sourceKey = "";
    this.setSource(JSON.parse(key) as TilesSource);
    if (this.phase === "placing") this.groundFound = false;
  }

  get hasSource() {
    return this.tiles.tiles !== null;
  }

  // ---------------------------------------------------------------- local e decolagem

  /** Vai para um lugar: a câmera sobrevoa o ponto e o usuário escolhe onde decolar. */
  async goTo(lat: number, lon: number, name: string) {
    const token = ++this.placeLoadToken;
    this.placeName = name;
    this.maneuver = null;
    this.rth = null;
    this.state = null;
    this.drone.object.visible = false;
    this.shadow.visible = false;
    this.homeMarker.visible = false;
    this.trail = [];
    this.frame.set(lat, lon, 0);
    this.tiles.applyFrame();
    this.tiles.setFocus({ x: 0, y: 0, z: 0 }, 150);
    this.pick.set(0, 0, 0);
    this.groundFound = false;
    this.placeElev = 150;
    this.placeCenter.set(0, 150, 0);
    this.rig.orbit = { az: 0, el: 1.05, dist: 520 };
    this.rig.snap();
    this.setPhase("placing");
    this.paused = false;
    const elev = await elevationGuess(lat, lon);
    if (token !== this.placeLoadToken) return;
    if (elev !== null) {
      this.placeElev = elev;
      if (!this.groundFound) this.placeCenter.y = elev;
    }
  }

  /** Toque/clique na tela durante o posicionamento: escolhe o ponto de decolagem. */
  pickAt(clientX: number, clientY: number) {
    if (this.phase !== "placing") return;
    const r = this.renderer.domElement.getBoundingClientRect();
    this.ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    const rc = this.tiles.raycaster();
    rc.setFromCamera(this.ndc, this.camera);
    const hit = this.tiles.raycast(rc.ray.origin.clone(), rc.ray.direction.clone(), 60000);
    if (!hit) {
      this.cb.onToast("Esse ponto ainda está carregando. Tente de novo.", "warn");
      return;
    }
    this.pick.copy(hit.point);
    this.groundFound = true;
    this.tiles.setFocus(this.pick, 150);
    const n = hit.face?.normal.clone().transformDirection(hit.object.matrixWorld);
    if (n && n.y < 0.75) this.cb.onToast("Ponto inclinado: prefira um lugar plano (rua, praça, telhado).", "warn");
  }

  canTakeoff() {
    return this.phase === "placing" && this.groundFound;
  }

  /** Coloca o drone no ponto escolhido e decola até ~3 m. */
  takeoff() {
    if (!this.canTakeoff()) return false;
    const yaw = wrapRad(this.rig.orbit.az + Math.PI);
    const s = createDrone({ x: this.pick.x, y: this.pick.y + CLEARANCE, z: this.pick.z }, yaw);
    this.state = s;
    this.home.copy(this.pick);
    this.groundY = this.pick.y;
    this.groundAge = 0;
    this.homeMarker.position.copy(this.pick);
    this.homeMarker.position.y += 0.05;
    this.homeMarker.visible = true;
    this.pickMarker.visible = false;
    this.drone.object.visible = true;
    this.shadow.visible = true;
    this.trail = [{ x: s.pos.x, z: s.pos.z }];
    this.batteryWarned = { w20: false, w10: false, empty: false };
    this.gimbalTilt = 0.12;
    this.rig.setMode(this.settings.camera);
    this.rig.lookOffset = { az: 0, el: 0 };
    this.rig.snap();
    this.input.resetAbsoluteYaw();
    this.setPhase("flying");
    this.audio.unlock();
    this.liftOff();
    return true;
  }

  private liftOff() {
    const s = this.state;
    if (!s || !s.landed) return;
    if (s.battery <= 0) {
      this.cb.onToast("Bateria vazia: troque a bateria para decolar.", "bad");
      return;
    }
    s.landed = false;
    s.landing = false;
    s.targetAlt = s.pos.y + 3;
    s.vel.y = 1;
  }

  /** Pousar onde está (ou decolar, se pousado). */
  toggleLand() {
    const s = this.state;
    if (!s) return;
    if (s.landed) {
      this.liftOff();
      return;
    }
    this.rth = null;
    this.maneuver = null;
    s.landing = true;
    this.cb.onToast("Pousando…", "info");
  }

  swapBattery() {
    const s = this.state;
    if (!s || !s.landed) return;
    s.battery = 1;
    this.batteryWarned = { w20: false, w10: false, empty: false };
    this.cb.onToast("Bateria trocada: 100%", "good");
  }

  /** Voltar ao modo de escolha de local mantendo o mesmo lugar. */
  repositionHere() {
    const s = this.state;
    if (!s) return;
    const ll = this.frame.toLatLon(s.pos);
    void this.goTo(ll.lat, ll.lon, this.placeName);
  }

  // ---------------------------------------------------------------- ações

  setPaused(p: boolean) {
    this.paused = p;
    this.audio.setMuted(p);
    if (!p) this.last = performance.now();
  }

  setCamera(m: CameraMode) {
    this.rig.setMode(m);
  }

  startRTH() {
    const s = this.state;
    if (!s || s.landed) return;
    this.maneuver = null;
    const ground = this.groundY ?? s.pos.y - 10;
    this.rth = { stage: "climb", alt: Math.max(s.pos.y, this.home.y + 40, ground + 30) };
    this.cb.onToast("Voltando para o ponto de partida", "info");
  }

  cancelRTH() {
    if (this.rth) {
      this.rth = null;
      this.cb.onToast("Retorno cancelado", "info");
    }
  }

  maneuverRequest(kind: ManeuverKind) {
    const s = this.state;
    if (!s || this.paused || this.phase !== "flying") return;
    if (this.maneuver) return;
    if (this.rth) return;
    const dirHint = this.input.touch.right.x + (this.input.motion.pipeline.output.right || 0) < 0 ? -1 : 1;
    const r = startManeuver(kind, s, this.agl(), this.flightCfg(), dirHint);
    if (!r.ok) {
      const msg = { landed: "Decole primeiro.", low: "Suba um pouco (4 m ou mais) para fazer acrobacias.", battery: "Bateria baixa demais para manobras." }[r.reason];
      this.cb.onToast(msg, "warn");
      return;
    }
    this.maneuver = r.m;
    this.cb.onToast(MANEUVER_LABELS[kind], "info");
  }

  private handleAction(a: InputAction) {
    switch (a.type) {
      case "maneuver":
        this.maneuverRequest(a.kind);
        break;
      case "rth":
        if (this.rth) this.cancelRTH();
        else this.startRTH();
        break;
      case "takeoff-land":
        if (this.phase === "placing") this.takeoff();
        else this.toggleLand();
        break;
      default:
        break;
    }
    this.cb.onAction(a);
  }

  private flightCfg(): FlightConfig {
    const f = this.settings.flight;
    if (this.rth || this.state?.landing) return { ...f, mode: "stable", stabilization: true };
    return f;
  }

  private agl(): number | null {
    const s = this.state;
    if (!s || this.groundY === null) return null;
    return Math.max(0, s.pos.y - CLEARANCE - this.groundY);
  }

  // ---------------------------------------------------------------- laço principal

  private setPhase(p: Phase) {
    if (this.phase === p) return;
    this.phase = p;
    this.cb.onPhase(p);
  }

  private resize = () => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
  };

  private onVisibility = () => {
    if (document.hidden && this.phase === "flying" && !this.paused) {
      this.setPaused(true);
      this.cb.onAction({ type: "pause" });
    }
    if (document.hidden) this.audio.suspend();
    else this.audio.resume();
  };

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.cb.onToast("O navegador liberou a memória gráfica. Recarregue a página se a imagem não voltar.", "bad");
  };

  private loop = (now: number) => {
    this.raf = requestAnimationFrame(this.loop);
    let dt = (now - this.last) / 1000;
    this.last = now;
    if (!(dt > 0)) dt = 0;
    dt = Math.min(dt, 0.1);
    this.fpsCount++;
    this.fpsTime += dt;
    if (this.fpsTime >= 1) {
      this.fps = Math.round(this.fpsCount / this.fpsTime);
      this.fpsCount = 0;
      this.fpsTime = 0;
    }
    if (document.hidden) return;

    if (this.phase === "flying" && this.state) this.updateFlight(dt);
    else if (this.phase === "placing") this.updatePlacing(dt);

    this.updateEnvironment();
    this.camera.updateMatrixWorld();
    this.tiles.update();
    this.renderer.render(this.scene, this.camera);

    this.attrTimer += dt;
    if (this.attrTimer > 1) {
      this.attrTimer = 0;
      const a = this.tiles.attributions();
      if (a !== this.lastAttr) {
        this.lastAttr = a;
        this.cb.onAttribution(a);
      }
    }
    this.telTimer += dt;
    if (this.telTimer > 0.1) {
      this.telTimer = 0;
      this.publish();
    }
  };

  private updateEnvironment() {
    const cam = this.camera;
    this.sky.position.copy(cam.position);
    const alt = this.phase === "flying" && this.state ? Math.max(0, this.state.pos.y - this.home.y) : Math.max(0, cam.position.y - this.placeElev);
    this.sky.scale.setScalar(cam.far * 0.9);
    const fog = this.scene.fog as Fog;
    fog.near = 2500 + alt * 6;
    fog.far = 18000 + alt * 45;
    const far = clamp(fog.far * 1.15, 12000, 90000);
    const near = this.phase === "placing" ? 1 : this.rig.mode === "fpv" ? 0.15 : 0.25;
    if (Math.abs(cam.far - far) > 500 || cam.near !== near) {
      cam.far = far;
      cam.near = near;
      cam.updateProjectionMatrix();
    }
  }

  private updatePlacing(dt: number) {
    this.rayTimer += dt;
    if (!this.groundFound && this.rayTimer > 0.25) {
      this.rayTimer = 0;
      const top = this.placeElev + 4000;
      const hit = this.tiles.raycast(this.v1.set(this.pick.x, top, this.pick.z), this.down, 12000);
      if (hit) {
        this.pick.copy(hit.point);
        this.groundFound = true;
        this.tiles.setFocus(this.pick, 150);
      }
    }
    if (this.groundFound) this.placeCenter.lerp(this.pick, 1 - Math.exp(-dt * 3));
    this.rig.updatePlacing(dt, this.camera, this.placeCenter);
    this.pickMarker.visible = this.groundFound;
    this.pickMarker.position.copy(this.pick);
    const sc = clamp(this.rig.orbit.dist / 60, 1, 30);
    this.pickMarker.scale.setScalar(sc);
  }

  private updateFlight(dt: number) {
    const s = this.state!;
    const cfgUser = this.settings.flight;

    if (!this.paused) {
      const { input, gimbalDelta } = this.input.read(dt, s.yaw);
      this.gimbalTilt = clamp(this.gimbalTilt + gimbalDelta, -0.4, 1.5);
      let inp: ControlInput = input;

      if (this.rth) inp = this.rthInput(inp, s);
      if (s.battery <= 0 && !s.landed) {
        inp = { ...NO_INPUT, climb: -1 };
        if (!this.batteryWarned.empty) {
          this.batteryWarned.empty = true;
          this.rth = null;
          this.cb.onToast("Bateria esgotada: pouso forçado", "bad");
          this.audio.beep(440, 0.4);
        }
      }

      if (this.maneuver) {
        const m = this.maneuver;
        if (m.kind === "orbit" && (Math.abs(inp.fwd) > 0.5 || Math.abs(inp.right) > 0.5 || Math.abs(inp.climb) > 0.5)) {
          this.endManeuver();
        } else {
          let left = dt;
          let fr = { done: false, extraPitch: 0, extraRoll: 0 };
          while (left > 1e-6 && !fr.done) {
            const h = Math.min(STEP, left);
            fr = stepManeuver(m, s, h, this.groundY);
            left -= h;
          }
          this.extraPitch = fr.extraPitch;
          this.extraRoll = fr.extraRoll;
          if (fr.done) this.endManeuver();
        }
      } else {
        const cfg = this.flightCfg();
        this.acc += dt;
        let n = 0;
        while (this.acc >= STEP && n < 14) {
          const ev = stepDrone(s, inp, cfg, { groundY: this.groundY, homeY: this.home.y }, STEP);
          inp = inp.altDelta ? { ...inp, altDelta: 0 } : inp;
          if (ev.landed) this.onLanded();
          if (ev.tookOff) this.cb.onToast("Decolando", "info");
          this.acc -= STEP;
          n++;
        }
        if (n >= 14) this.acc = 0;
        this.extraPitch *= Math.exp(-dt * 10);
        this.extraRoll *= Math.exp(-dt * 10);
      }

      this.rayTimer += dt;
      if (this.rayTimer >= 1 / 15) {
        this.rayTimer = 0;
        this.probeGround(s);
      } else this.groundAge += dt;
      this.colTimer += dt;
      if (this.colTimer >= 1 / 30) {
        this.probeCollision(s, this.colTimer);
        this.colTimer = 0;
      }
      this.batteryEvents(s);
      this.trailTimer += dt;
      if (this.trailTimer > 0.5) {
        this.trailTimer = 0;
        const lastP = this.trail[this.trail.length - 1];
        if (!lastP || Math.hypot(lastP.x - s.pos.x, lastP.z - s.pos.z) > 4) {
          this.trail.push({ x: s.pos.x, z: s.pos.z });
          if (this.trail.length > 800) this.trail.splice(0, this.trail.length - 800);
        }
      }
      if (Math.hypot(s.pos.x, s.pos.z) > 6000 && !this.maneuver) this.reanchor();
    }

    // visual
    const motorsOn = !s.landed;
    this.drone.update(dt, s.pos, s.yaw, s.pitch, s.roll, this.extraPitch, this.extraRoll, s.thrust, motorsOn, this.gimbalTilt);
    this.droneQuat.copy(this.drone.object.quaternion);
    this.drone.object.visible = this.rig.mode !== "fpv";

    const agl = this.agl();
    if (this.groundY !== null && agl !== null && agl < 120) {
      this.shadow.visible = true;
      this.shadow.position.set(s.pos.x, this.groundY + 0.05, s.pos.z);
      const k = clamp(1 - agl / 120, 0, 1);
      this.shadow.scale.setScalar(0.9 + agl * 0.02);
      (this.shadow.material as import("three").MeshBasicMaterial).opacity = k;
      this.shadow.quaternion.setFromUnitVectors(this.v2.set(0, 0, 1), this.groundNormal);
    } else this.shadow.visible = false;

    this.impact *= Math.exp(-dt * 4);
    const speed = Math.hypot(s.vel.x, s.vel.y, s.vel.z);
    this.v2.set(s.vel.x, s.vel.y, s.vel.z);
    this.rig.update(dt, this.camera, {
      pos: this.v1.set(s.pos.x, s.pos.y, s.pos.z),
      quat: this.droneQuat,
      yaw: s.yaw,
      gimbalTilt: this.gimbalTilt,
      vel: this.v2,
      speed,
      thrust: s.thrust,
      impact: this.impact,
    });
    this.audio.update(motorsOn && !this.paused, s.thrust, speed, this.camera.position.distanceTo(this.drone.object.position));
    void cfgUser;

    // blocos mais detalhados ao redor do drone
    const hs = Math.hypot(s.vel.x, s.vel.z);
    this.tiles.setFocus(s.pos, 40 + hs * 1.6);
  }

  private endManeuver() {
    const s = this.state!;
    this.maneuver = null;
    s.targetAlt = s.pos.y;
    this.acc = 0;
  }

  private onLanded() {
    const s = this.state!;
    if (this.rth) {
      this.rth = null;
      this.cb.onToast("Pousou no ponto de partida", "good");
    } else this.cb.onToast("Pousou", "info");
    const d = Math.hypot(s.pos.x - this.home.x, s.pos.z - this.home.z);
    if (d < 6 && s.battery < 1) this.swapHint();
  }

  private swapHint() {
    this.cb.onToast("Toque em “Trocar bateria” para recarregar.", "info");
  }

  /** Raio para baixo: altura do chão sob o drone. */
  private probeGround(s: DroneState) {
    const hit = this.tiles.raycast(this.v1.set(s.pos.x, s.pos.y + 4, s.pos.z), this.down, 4000);
    if (hit) {
      this.groundY = hit.point.y;
      this.groundAge = 0;
      if (hit.face) this.groundNormal.copy(hit.face.normal).transformDirection(hit.object.matrixWorld);
      if (this.groundNormal.y < 0) this.groundNormal.negate();
    } else {
      this.groundAge += 1 / 15;
      // sem blocos carregados por muito tempo: não inventa chão
      if (this.groundAge > 4) this.groundY = null;
    }
  }

  /** Raio na direção do movimento: prédios, árvores, morros. */
  private probeCollision(s: DroneState, dt: number) {
    if (this.settings.collisions === "off" || s.landed) return;
    const v = this.v2.set(s.vel.x, s.vel.y, s.vel.z);
    const speed = v.length();
    if (speed < 0.2) return;
    v.divideScalar(speed);
    const radius = 0.55;
    const far = radius + speed * dt * 1.6 + 0.4;
    const hit = this.tiles.raycast(this.v1.set(s.pos.x, s.pos.y, s.pos.z), v, far);
    if (!hit || !hit.face) return;
    const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
    if (n.dot(v) > 0) return; // atingiu por trás (dentro da malha)
    if (hit.distance > radius + speed * dt * 1.1) return;
    // posiciona encostado na superfície e reflete a velocidade
    const pen = Math.max(0, radius - hit.distance);
    const impact = resolveCollision(s, { x: n.x, y: n.y, z: n.z }, pen + 0.02);
    if (this.maneuver) this.endManeuver();
    if (impact > 3) {
      this.impact = Math.min(1, impact / 15);
      this.audio.thump(impact / 12);
      if (impact > 8) this.cb.onToast("Colisão!", "bad");
    }
  }

  private batteryEvents(s: DroneState) {
    if (s.landed) return;
    if (s.battery < 0.2 && !this.batteryWarned.w20) {
      this.batteryWarned.w20 = true;
      this.cb.onToast("Bateria em 20%", "warn");
      this.audio.beep(660);
    }
    if (s.battery < 0.1 && !this.batteryWarned.w10) {
      this.batteryWarned.w10 = true;
      this.cb.onToast("Bateria crítica: retornando para casa", "bad");
      this.audio.beep(520, 0.3);
      this.startRTH();
    }
  }

  /** Piloto automático do retorno para casa. Qualquer comando forte do piloto cancela. */
  private rthInput(user: ControlInput, s: DroneState): ControlInput {
    const strong = Math.max(Math.abs(user.fwd), Math.abs(user.right), Math.abs(user.climb)) > 0.55 || Math.abs(user.yaw) > 0.7;
    if (strong) {
      this.cancelRTH();
      return user;
    }
    const r = this.rth!;
    const dx = this.home.x - s.pos.x;
    const dz = this.home.z - s.pos.z;
    const dist = Math.hypot(dx, dz);
    const bearing = Math.atan2(dx, -dz);
    const out: ControlInput = { ...NO_INPUT };
    if (r.stage === "climb") {
      out.climb = 1;
      if (dist > 8) out.yawTarget = bearing;
      if (s.pos.y >= r.alt - 1) r.stage = "fly";
    } else if (r.stage === "fly") {
      s.targetAlt = r.alt;
      out.yawTarget = bearing;
      const err = Math.abs(wrapRad(bearing - s.yaw));
      out.fwd = err < 0.4 ? clamp(dist / 30, 0.12, 1) : 0;
      if (dist < 3) r.stage = "land";
    } else {
      // corrige a posição enquanto desce
      const f = { x: Math.sin(s.yaw), z: -Math.cos(s.yaw) };
      const rr = { x: Math.cos(s.yaw), z: Math.sin(s.yaw) };
      out.fwd = clamp((dx * f.x + dz * f.z) / 6, -0.3, 0.3);
      out.right = clamp((dx * rr.x + dz * rr.z) / 6, -0.3, 0.3);
      out.climb = -1;
    }
    return out;
  }

  /** Troca a âncora do referencial local para perto do drone (precisão numérica). */
  private reanchor() {
    const s = this.state;
    if (!s) return;
    const ll = this.frame.toLatLon(s.pos);
    const old = new GeoFrame().set(this.frame.latDeg, this.frame.lonDeg, this.frame.height);
    const neu = new GeoFrame().set(ll.lat, ll.lon, 0);
    const M = old.transferTo(neu);
    const rot = new Quaternion().setFromRotationMatrix(M);
    const p = this.v1.set(s.pos.x, s.pos.y, s.pos.z).applyMatrix4(M);
    const dy = p.y - s.pos.y;
    s.pos = { x: p.x, y: p.y, z: p.z };
    s.targetAlt += dy;
    const v = this.v2.set(s.vel.x, s.vel.y, s.vel.z).applyQuaternion(rot);
    s.vel = { x: v.x, y: v.y, z: v.z };
    const f = new Vector3(Math.sin(s.yaw), 0, -Math.cos(s.yaw)).applyQuaternion(rot);
    s.yaw = Math.atan2(f.x, -f.z);
    this.home.applyMatrix4(M);
    this.homeMarker.position.applyMatrix4(M);
    this.trail = this.trail.map((t) => {
      const q = new Vector3(t.x, s.pos.y, t.z).applyMatrix4(M);
      return { x: q.x, z: q.z };
    });
    if (this.groundY !== null) this.groundY += dy;
    if (this.rth) this.rth.alt += dy;
    this.rig.applyTransform(M, rot);
    this.frame.set(ll.lat, ll.lon, 0);
    this.tiles.applyFrame();
  }

  private publish() {
    const t = this.telemetry;
    const s = this.state;
    t.phase = this.phase;
    t.placeName = this.placeName;
    t.tilesLoading = this.tiles.loading;
    t.tilesReady = this.tiles.rootLoaded;
    t.memoryMB = Math.round(this.tiles.bytes / 1e6);
    t.fps = this.fps;
    t.groundFound = this.groundFound;
    t.paused = this.paused;
    t.speedLevel = this.settings.flight.level;
    t.camera = this.rig.mode;
    if (this.phase === "placing") {
      const ll = this.frame.toLatLon(this.pick);
      t.lat = ll.lat;
      t.lon = ll.lon;
      return;
    }
    if (!s) return;
    const ll = this.frame.toLatLon(s.pos);
    const homeLL = this.frame.toLatLon(this.home);
    t.lat = ll.lat;
    t.lon = ll.lon;
    t.speed = Math.hypot(s.vel.x, s.vel.z);
    t.vspeed = s.vel.y;
    t.agl = this.agl();
    t.altHome = s.pos.y - CLEARANCE - this.home.y;
    t.heading = ((s.yaw / D2R) % 360 + 360) % 360;
    t.battery = s.battery;
    t.landed = s.landed;
    t.flightTime = s.flightTime;
    t.distHome = haversine(ll.lat, ll.lon, homeLL.lat, homeLL.lon);
    const bearing = Math.atan2(this.home.x - s.pos.x, -(this.home.z - s.pos.z));
    t.bearingHome = wrapRad(bearing - s.yaw) / D2R;
    t.rth = this.rth !== null;
    t.landing = s.landing;
    t.maneuver = this.maneuver ? MANEUVER_LABELS[this.maneuver.kind] : null;
    t.gimbalDeg = this.gimbalTilt / D2R;
    t.posX = s.pos.x;
    t.posZ = s.pos.z;
    t.homeX = this.home.x;
    t.homeZ = this.home.z;
    t.yaw = s.yaw;
    t.trail = this.trail;
    t.noGround = this.groundY === null;
  }

  // ---------------------------------------------------------------- toque / mouse no 3D

  private onPointerDown = (e: PointerEvent) => {
    this.renderer.domElement.setPointerCapture?.(e.pointerId);
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now() });
    if (this.pointers.size === 2) this.pinchDist = this.pinchDistance();
    if (this.phase === "flying") this.rig.lookHeld = true;
    this.audio.unlock();
  };

  private pinchDistance() {
    const ps = [...this.pointers.values()];
    return Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
  }

  private onPointerMove = (e: PointerEvent) => {
    const p = this.pointers.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (this.pointers.size === 2) {
      const d = this.pinchDistance();
      if (this.pinchDist > 0) this.zoom(this.pinchDist / Math.max(1, d));
      this.pinchDist = d;
      return;
    }
    const h = this.renderer.domElement.clientHeight || 600;
    const k = 3 / h;
    if (this.phase === "placing" || (this.phase === "flying" && this.rig.mode === "free")) {
      this.rig.orbit.az -= dx * k;
      this.rig.orbit.el = clamp(this.rig.orbit.el + dy * k, this.phase === "placing" ? 0.2 : -0.3, 1.5);
    } else if (this.phase === "flying") {
      if (this.rig.mode === "chase") {
        this.rig.lookOffset.az -= dx * k;
        this.rig.lookOffset.el = clamp(this.rig.lookOffset.el + dy * k, -0.6, 1.2);
      } else if (this.rig.mode === "fpv") {
        this.gimbalTilt = clamp(this.gimbalTilt + dy * k * 0.8, -0.4, 1.5);
        if (e.pointerType === "mouse" && this.state && !this.paused) {
          this.state.yaw = wrapRad(this.state.yaw + dx * k * 0.6);
        }
      }
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    const p = this.pointers.get(e.pointerId);
    this.pointers.delete(e.pointerId);
    if (this.pointers.size < 2) this.pinchDist = 0;
    if (this.pointers.size === 0) this.rig.lookHeld = false;
    if (!p) return;
    const moved = Math.hypot(e.clientX - p.sx, e.clientY - p.sy);
    if (moved < 10 && performance.now() - p.t < 450 && this.phase === "placing" && e.type === "pointerup") this.pickAt(e.clientX, e.clientY);
  };

  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    this.zoom(Math.exp(e.deltaY * 0.0012));
  };

  private zoom(f: number) {
    if (this.phase === "placing") this.rig.orbit.dist = clamp(this.rig.orbit.dist * f, 40, 3000);
    else if (this.rig.mode === "free") this.rig.orbit.dist = clamp(this.rig.orbit.dist * f, 2, 300);
    else if (this.rig.mode === "chase") this.rig.chaseDist = clamp(this.rig.chaseDist * f, 2.5, 40);
  }

  // ---------------------------------------------------------------- utilidades para a interface

  speedNext() {
    const order: SpeedLevel[] = ["cine", "normal", "sport", "turbo"];
    const i = order.indexOf(this.settings.flight.level);
    return order[(i + 1) % order.length];
  }

  speedLabel(l: SpeedLevel) {
    return SPEED_LEVELS[l].label;
  }

  /** Para os testes automáticos (e2e). */
  debugObjects(): Record<string, Object3D> {
    return { drone: this.drone.object };
  }
}
