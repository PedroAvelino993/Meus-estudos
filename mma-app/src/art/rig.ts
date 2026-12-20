// Esqueleto 2D: poses (com alvos de cinemática inversa) e resolução das articulações.
import type { Appearance } from "./appearance";
import { add, D2R, fromAngle, ik2, lerp, lerpV, mul, reach, v, type V } from "./geom";

export type Expr = "foco" | "dor" | "grito" | "feliz" | "apagado" | "cansado" | "neutro";

/** Pose de um lutador virado para a direita. Coordenadas locais: chão em y=0, y negativo para cima. */
export interface Pose {
  hip: V; // centro da pelve
  torso: number; // graus a partir da vertical (+ inclina para a frente; −90 deitado de costas)
  head: number; // graus relativos ao tronco (+ queixo para baixo)
  handN: V; // luva do braço da frente (lado próximo da câmera)
  handF: V; // luva do braço de trás
  handSpace?: "peito" | "mundo"; // "peito": relativo à base do pescoço, girando com o tronco
  footN: V; // tornozelo da perna da frente
  footF: V;
  footAngN?: number; // graus: 0 = pé apoiado; + ponta para baixo
  footAngF?: number;
  kneePoleN?: V;
  kneePoleF?: V;
  elbowPoleN?: V;
  elbowPoleF?: V;
  expr?: Expr;
}

export interface Skeleton {
  hip: V;
  torsoAng: number; // radianos
  u: V; // eixo da coluna (para cima)
  f: V; // frente do tronco
  neck: V;
  headC: V;
  headAng: number;
  shN: V;
  shF: V;
  elN: V;
  elF: V;
  wrN: V;
  wrF: V;
  hipN: V;
  hipF: V;
  knN: V;
  knF: V;
  anN: V;
  anF: V;
  footAngN: number;
  footAngF: number;
  expr: Expr;
  dims: Dims;
}

export interface Dims {
  thigh: number;
  shin: number;
  upper: number;
  fore: number;
  spine: number;
  w: number; // largura (massa) relativa
  belly: number;
}

export function dimsFor(app: Appearance): Dims {
  const h = app.height;
  const bodyW = app.body === "magro" ? 0.88 : app.body === "musculoso" ? 1.1 : app.body === "pesado" ? 1.12 : 1;
  const longLimb = app.body === "magro" ? 1.04 : 1;
  return {
    thigh: 41 * h,
    shin: 40.5 * h,
    upper: 28 * h * longLimb,
    fore: 25 * h * longLimb,
    spine: 54 * h,
    w: bodyW * app.bulk,
    belly: app.body === "pesado" ? 1 : app.body === "musculoso" ? 0.15 : 0,
  };
}

/** Ponto no referencial do tronco: `h` ao longo da coluna (a partir da pelve), `o` para a frente. */
export function torsoPoint(sk: { hip: V; u: V; f: V }, h: number, o: number): V {
  return { x: sk.hip.x + sk.u.x * h + sk.f.x * o, y: sk.hip.y + sk.u.y * h + sk.f.y * o };
}

export function solve(p: Pose, d: Dims): Skeleton {
  const ta = p.torso * D2R;
  const u = v(Math.sin(ta), -Math.cos(ta));
  const f = v(Math.cos(ta), Math.sin(ta));
  const base = { hip: p.hip, u, f };
  const s = d.spine / 50;
  const W = d.w;
  const neck = torsoPoint(base, 50 * s, 1.5 * W);
  const shN = torsoPoint(base, 44 * s, -4 * W);
  const shF = torsoPoint(base, 45.5 * s, 6.5 * W);
  const hipN = torsoPoint(base, -1 * s, 1.5 * W);
  const hipF = torsoPoint(base, 0.5 * s, -4 * W);
  const headAng = ta + p.head * D2R;
  const uh = v(Math.sin(headAng), -Math.cos(headAng));
  const fh = v(Math.cos(headAng), Math.sin(headAng));
  const headC = add(add(neck, mul(uh, 14.5 * s)), mul(fh, 2.2));

  const toWorld = (h: V) =>
    p.handSpace === "mundo" ? h : add(neck, add(mul(f, h.x), mul(u, -h.y))); // "peito": x para a frente, y para baixo ao longo da coluna
  const tN = toWorld(p.handN);
  const tF = toWorld(p.handF);
  const elbowPoleDefault = add(mul(u, -1), mul(f, -0.35)); // cotovelo para baixo e um pouco para trás
  const elN = ik2(shN, tN, d.upper, d.fore, p.elbowPoleN ?? elbowPoleDefault);
  const elF = ik2(shF, tF, d.upper, d.fore, p.elbowPoleF ?? elbowPoleDefault);
  const wrN = reach(elN, tN, d.fore);
  const wrF = reach(elF, tF, d.fore);
  const kneeDefault = v(1, 0);
  const knN = ik2(hipN, p.footN, d.thigh, d.shin, p.kneePoleN ?? kneeDefault);
  const knF = ik2(hipF, p.footF, d.thigh, d.shin, p.kneePoleF ?? kneeDefault);
  const anN = reach(knN, p.footN, d.shin);
  const anF = reach(knF, p.footF, d.shin);
  return {
    hip: p.hip,
    torsoAng: ta,
    u,
    f,
    neck,
    headC,
    headAng,
    shN,
    shF,
    elN,
    elF,
    wrN,
    wrF,
    hipN,
    hipF,
    knN,
    knF,
    anN,
    anF,
    footAngN: (p.footAngN ?? 0) * D2R,
    footAngF: (p.footAngF ?? 0) * D2R,
    expr: p.expr ?? "foco",
    dims: d,
  };
}

/** Converte uma pose para mãos em coordenadas do mundo (necessário para misturar poses de espaços diferentes). */
export function toWorldHands(p: Pose, d: Dims): Pose {
  if (p.handSpace === "mundo") return p;
  const sk = solve(p, d);
  return { ...p, handSpace: "mundo", handN: sk.wrN, handF: sk.wrF };
}

const lerpPole = (a: V | undefined, b: V | undefined, t: number) => (a || b ? lerpV(a ?? b!, b ?? a!, t) : undefined);

/** Mistura duas poses (t=0 → a, t=1 → b). */
export function blend(a: Pose, b: Pose, t: number, d: Dims): Pose {
  if (t <= 0) return a;
  if (t >= 1) return b;
  let A = a, B = b;
  if ((a.handSpace ?? "peito") !== (b.handSpace ?? "peito")) {
    A = toWorldHands(a, d);
    B = toWorldHands(b, d);
  }
  return {
    hip: lerpV(A.hip, B.hip, t),
    torso: lerp(A.torso, B.torso, t),
    head: lerp(A.head, B.head, t),
    handN: lerpV(A.handN, B.handN, t),
    handF: lerpV(A.handF, B.handF, t),
    handSpace: A.handSpace,
    footN: lerpV(A.footN, B.footN, t),
    footF: lerpV(A.footF, B.footF, t),
    footAngN: lerp(A.footAngN ?? 0, B.footAngN ?? 0, t),
    footAngF: lerp(A.footAngF ?? 0, B.footAngF ?? 0, t),
    kneePoleN: lerpPole(A.kneePoleN, B.kneePoleN, t),
    kneePoleF: lerpPole(A.kneePoleF, B.kneePoleF, t),
    elbowPoleN: lerpPole(A.elbowPoleN, B.elbowPoleN, t),
    elbowPoleF: lerpPole(A.elbowPoleF, B.elbowPoleF, t),
    expr: t < 0.5 ? A.expr : B.expr,
  };
}

/** Desloca uma pose inteira (útil para posicionar duplas). */
export function shiftPose(p: Pose, dx: number, dy: number): Pose {
  const s = (q: V) => ({ x: q.x + dx, y: q.y + dy });
  return {
    ...p,
    hip: s(p.hip),
    footN: s(p.footN),
    footF: s(p.footF),
    handN: p.handSpace === "mundo" ? s(p.handN) : p.handN,
    handF: p.handSpace === "mundo" ? s(p.handF) : p.handF,
  };
}

export { fromAngle };
