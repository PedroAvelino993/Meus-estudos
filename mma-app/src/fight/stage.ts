// Palco: junta a arena, a linha do tempo, as molas de impacto e os passos automáticos.
import type { Appearance } from "../art/appearance";
import { clamp, lerp } from "../art/geom";
import { REF_POSES, POSES } from "../art/poses";
import { dimsFor, solve, torsoPoint, type Dims, type Expr } from "../art/rig";
import { livePose, Spring, Track, type Facing, type Frame } from "./anim";
import { Arena, REF_APP, type OrgStyle } from "./arena";

export function standFrame(left: 0 | 1, cx: number, gap: number, pL = POSES.guarda, pR = POSES.guarda, refPose = REF_POSES.pronto, refX?: number): Frame {
  const right = (1 - left) as 0 | 1;
  const x: [number, number] = [0, 0];
  const p: Frame["p"] = [POSES.guarda, POSES.guarda];
  const face: [Facing, Facing] = [1, 1];
  x[left] = cx - gap / 2;
  x[right] = cx + gap / 2;
  p[left] = pL;
  p[right] = pR;
  face[left] = 1;
  face[right] = -1;
  const rs = cx > 0 ? -1 : 1;
  return { p, x, face, order: null, ref: { pose: refPose, x: refX ?? cx + rs * 70, face: (-rs) as Facing } };
}

export class Stage {
  arena: Arena;
  track: Track;
  dims: [Dims, Dims];
  refDims: Dims;
  springs: [Spring, Spring] = [new Spring(), new Spring()];
  flash: [number, number] = [0, 0];
  private prevX: [number, number] = [0, 0];
  private travel: [number, number] = [0, 0];
  private stepAmt: [number, number] = [0, 0];
  time = 0;
  speed = 1;
  private slowScale = 1;
  private slowT = 0;
  camMode: "luta" | "close" | "menu" = "luta";
  camFollow = 1;
  camOverride: { x: number; y: number; z: number } | null = null;
  shirts: [boolean, boolean] = [false, false];
  showRef = true;
  exprs: [Expr | undefined, Expr | undefined] = [undefined, undefined];
  breath = 1;
  w = 800;
  h = 600;

  constructor(public apps: [Appearance, Appearance], org: OrgStyle, start?: Frame) {
    this.arena = new Arena(org);
    this.dims = [dimsFor(apps[0]), dimsFor(apps[1])];
    this.refDims = dimsFor(REF_APP);
    const f = start ?? standFrame(0, 0, 160);
    this.track = new Track(f, this.dims, this.refDims);
    this.prevX = [...f.x];
    const t = this.arena.target(f, 800, 600);
    this.arena.cam.x = t.x;
    this.arena.cam.y = t.y;
    this.arena.cam.z = t.z;
  }

  setApps(apps: [Appearance, Appearance]) {
    this.apps = apps;
    this.dims = [dimsFor(apps[0]), dimsFor(apps[1])];
    this.track.setDims(this.dims);
  }

  slowmo(scale: number, dur: number) {
    this.slowScale = scale;
    this.slowT = dur;
  }

  /** Avança a simulação visual (dt real em segundos). */
  update(dtReal: number) {
    dtReal = Math.min(dtReal, 0.05);
    let dt = dtReal * this.speed;
    if (this.slowT > 0) {
      this.slowT -= dtReal;
      dt *= this.slowScale;
    }
    this.time += dt;
    this.track.update(dt);
    this.springs.forEach((s) => s.update(dt));
    this.flash = this.flash.map((f) => Math.max(0, f - dt * 4)) as [number, number];
    const f = this.track.cur;
    for (const i of [0, 1] as const) {
      const dx = f.x[i] - this.prevX[i];
      this.prevX[i] = f.x[i];
      const standing = f.p[i].hip.y < -66 && !f.order;
      const vel = dt > 0 ? Math.abs(dx) / dt : 0;
      this.travel[i] += Math.abs(dx) * (dx * f.face[i] >= 0 ? 1 : -1);
      const target = standing ? clamp(vel / 70, 0, 1) : 0;
      this.stepAmt[i] = lerp(this.stepAmt[i], target, 1 - Math.exp(-dt * 14));
    }
    const live = this.liveFrame();
    const t = this.camOverride ?? this.arena.target(live, this.w, this.h, this.camMode);
    this.arena.update(dt, t, this.camFollow);
  }

  liveFrame(): Frame {
    const f = this.track.cur;
    return {
      ...f,
      p: [0, 1].map((i) =>
        livePose(f.p[i], this.time, i * 3.1, this.travel[i] / 30, this.stepAmt[i], this.springs[i].x, f.order ? 0 : this.breath),
      ) as Frame["p"],
      ref: { ...f.ref, pose: livePose(f.ref.pose, this.time, 9, 0, 0, 0, 0.6) },
    };
  }

  draw(ctx: CanvasRenderingContext2D, w: number, h: number) {
    this.w = w;
    this.h = h;
    this.arena.draw(ctx, w, h, this.liveFrame(), this.apps, { flash: this.flash, showRef: this.showRef, shirts: this.shirts, exprs: this.exprs });
  }

  /** Ponto de contato no corpo do lutador `who` (coordenadas do palco). */
  contact(who: 0 | 1, zone: "cabeca" | "corpo" | "pernas") {
    const f = this.track.cur;
    const sk = solve(f.p[who], this.dims[who]);
    const lp = zone === "cabeca" ? sk.headC : zone === "corpo" ? torsoPoint(sk, 30, 10) : sk.knN;
    return { x: f.x[who] + f.face[who] * lp.x, y: lp.y };
  }

  hit(who: 0 | 1, zone: "cabeca" | "corpo" | "pernas", power: number) {
    const c = this.contact(who, zone);
    this.arena.impact(c.x, c.y, power);
    this.springs[who].kick((zone === "cabeca" ? 5 : 3) + power * 6);
    this.flash[who] = Math.min(1, 0.5 + power * 0.5);
  }
}
