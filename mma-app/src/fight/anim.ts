// Linha do tempo de animação: quadros-chave de cena (dois lutadores + árbitro) com mistura suave,
// respiração de guarda, passos automáticos quando o lutador se desloca e "mola" de impacto.
import type { Part } from "../art/fighter";
import { easeInOut, lerp } from "../art/geom";
import { blend, type Dims, type Pose } from "../art/rig";
import { POSES } from "../art/poses";
import type { Duo } from "../art/duo";

export type Facing = 1 | -1;

export interface Frame {
  p: [Pose, Pose];
  x: [number, number]; // posição no palco (unidades do lutador)
  face: [Facing, Facing];
  order: [0 | 1, Part][] | null; // null = cada lutador inteiro (o de trás primeiro)
  ref: { pose: Pose; x: number; face: Facing };
}

export interface Key {
  f: Frame | ((cur: Frame) => Frame);
  d: number; // segundos
  e?: (t: number) => number;
  at?: { t: number; fn: () => void }[]; // eventos (t em 0..1 da transição)
}

export function lerpFrame(a: Frame, b: Frame, t: number, dims: [Dims, Dims], refDims: Dims): Frame {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const flip0 = a.face[0] !== b.face[0];
  const flip1 = a.face[1] !== b.face[1];
  return {
    p: [flip0 ? (t < 0.5 ? a.p[0] : b.p[0]) : blend(a.p[0], b.p[0], t, dims[0]), flip1 ? (t < 0.5 ? a.p[1] : b.p[1]) : blend(a.p[1], b.p[1], t, dims[1])],
    x: [lerp(a.x[0], b.x[0], t), lerp(a.x[1], b.x[1], t)],
    face: t < 0.5 ? a.face : b.face,
    order: t < 0.5 ? a.order : b.order,
    ref: {
      pose: blend(a.ref.pose, b.ref.pose, t, refDims),
      x: lerp(a.ref.x, b.ref.x, t),
      face: t < 0.5 ? a.ref.face : b.ref.face,
    },
  };
}

/** Converte uma dupla (referencial do lutador `who`) para um quadro de cena. */
export function duoFrame(duo: Duo, who: 0 | 1, anchorX: number, facing: Facing, ref: Frame["ref"]): Frame {
  const bxW = anchorX + facing * duo.bx;
  const faceB: Facing = duo.same ? facing : ((-facing) as Facing);
  const order = duo.order.map(([w, p]) => [w === 0 ? who : ((1 - who) as 0 | 1), p] as [0 | 1, Part]);
  if (who === 0) return { p: [duo.a, duo.b], x: [anchorX, bxW], face: [facing, faceB], order, ref };
  return { p: [duo.b, duo.a], x: [bxW, anchorX], face: [faceB, facing], order, ref };
}

export class Track {
  cur: Frame;
  private from: Frame;
  private to: Frame | null = null;
  private key: Key | null = null;
  private t = 0;
  private fired = new Set<number>();
  private gen = 0;
  queue: Key[] = [];
  constructor(start: Frame, private dims: [Dims, Dims], private refDims: Dims) {
    this.cur = start;
    this.from = start;
  }
  setDims(d: [Dims, Dims]) {
    this.dims = d;
  }
  push(...keys: Key[]) {
    this.queue.push(...keys);
  }
  /** Interrompe tudo e começa a partir do quadro atual. */
  cut(keys: Key[] = []) {
    this.gen++;
    this.flushEvents();
    this.queue = [...keys];
    this.to = null;
    this.key = null;
    this.from = this.cur;
  }
  /** Teleporta para um quadro (sem transição). */
  snap(f: Frame) {
    this.gen++;
    this.cur = f;
    this.from = f;
    this.to = null;
    this.key = null;
    this.queue = [];
  }
  get busy() {
    return this.to !== null || this.queue.length > 0;
  }
  get remaining() {
    let r = this.key ? this.key.d * (1 - this.t) : 0;
    for (const k of this.queue) r += k.d;
    return r;
  }
  private flushEvents() {
    // solta o quadro antes de disparar: um evento pode chamar cut() de novo
    const k = this.key;
    const fired = this.fired;
    this.key = null;
    this.fired = new Set();
    if (k?.at) k.at.forEach((ev, i) => !fired.has(i) && (fired.add(i), ev.fn()));
  }
  update(dt: number) {
    let left = dt;
    for (let guard = 0; guard < 64; guard++) {
      if (!this.to) {
        const k = this.queue.shift();
        if (!k) return;
        this.key = k;
        this.from = this.cur;
        this.to = typeof k.f === "function" ? k.f(this.cur) : k.f;
        this.t = 0;
        this.fired.clear();
      }
      const k = this.key!;
      if (k.d <= 0) this.t = 1;
      else {
        const need = (1 - this.t) * k.d;
        if (left >= need) {
          this.t = 1;
          left -= need;
        } else {
          this.t += left / k.d;
          left = 0;
        }
      }
      const g = this.gen;
      const to = this.to!;
      const from = this.from;
      const tt = this.t;
      const evs = k.at ?? [];
      for (let i = 0; i < evs.length; i++) {
        if (!this.fired.has(i) && tt >= evs[i].t) {
          this.fired.add(i);
          evs[i].fn();
          if (this.gen !== g) return; // a linha do tempo foi trocada dentro de um evento
        }
      }
      const e = k.e ?? easeInOut;
      if (tt >= 1) {
        this.cur = to;
        this.to = null;
        this.key = null;
      } else this.cur = lerpFrame(from, to, e(tt), this.dims, this.refDims);
      if (left <= 0) return;
    }
  }
}

/** Mola amortecida usada para o "tranco" de impacto (cabeça e tronco). */
export class Spring {
  x = 0;
  v = 0;
  kick(impulse: number) {
    this.v += impulse;
  }
  update(dt: number, k = 260, c = 16) {
    const steps = Math.ceil(dt / (1 / 120));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      const a = -k * this.x - c * this.v;
      this.v += a * h;
      this.x += this.v * h;
    }
  }
}

/** Ajustes de pose aplicados na hora de desenhar: respiração, passos e tranco. */
export function livePose(p: Pose, time: number, seed: number, stepPhase: number, stepAmt: number, jolt: number, breath = 1): Pose {
  const standing = p.hip.y < -66 && Math.abs(p.torso) < 50;
  let q = p;
  if (standing && breath > 0) {
    const b = Math.sin(time * 3.2 + seed * 1.7);
    const b2 = Math.sin(time * 1.6 + seed);
    q = {
      ...q,
      hip: { x: q.hip.x + b2 * 0.8 * breath, y: q.hip.y + b * 1.1 * breath },
      handN: q.handSpace === "mundo" ? q.handN : { x: q.handN.x + b2 * 0.7 * breath, y: q.handN.y - b * 0.8 * breath },
      handF: q.handSpace === "mundo" ? q.handF : { x: q.handF.x - b2 * 0.5 * breath, y: q.handF.y - b * 0.6 * breath },
      torso: q.torso + b2 * 1.2 * breath,
      head: q.head - b2 * 0.8 * breath,
    };
  }
  if (standing && stepAmt > 0.01) {
    // passos curtos alternados (deslize de guarda): levanta e avança cada pé em sequência
    const ph = stepPhase * Math.PI * 2;
    const liftN = Math.max(0, Math.sin(ph)) * 5 * stepAmt;
    const liftF = Math.max(0, Math.sin(ph + Math.PI)) * 5 * stepAmt;
    const swing = Math.cos(ph) * 7 * stepAmt;
    q = {
      ...q,
      footN: { x: q.footN.x + swing, y: q.footN.y - liftN },
      footF: { x: q.footF.x - swing, y: q.footF.y - liftF },
      hip: { x: q.hip.x, y: q.hip.y - Math.abs(Math.sin(ph)) * 1.4 * stepAmt },
    };
  }
  if (Math.abs(jolt) > 0.001) {
    q = { ...q, head: q.head - jolt * 26, torso: q.torso - jolt * 8, hip: { x: q.hip.x - jolt * 4, y: q.hip.y } };
  }
  return q;
}

export const G = POSES; // atalho
