// Posições de dupla (agarrado, chão, finalizações). Cada construtor recebe as medidas dos dois
// lutadores e calcula os pontos de contato (mãos no pescoço, pernas na cintura...) a partir do
// esqueleto do parceiro, para que o encaixe funcione com qualquer altura e biotipo.
import type { Part } from "./fighter";
import { add, v, type V } from "./geom";
import { solve, torsoPoint, type Dims, type Pose, type Skeleton } from "./rig";

/** Dupla no referencial de A (A na origem, virado para a direita). B fica em x = bx. */
export interface Duo {
  a: Pose;
  b: Pose;
  bx: number;
  same?: boolean; // B virado para o mesmo lado que A (pegada nas costas)
  order: [0 | 1, Part][];
}

const P = (over: Partial<Pose>): Pose => ({
  hip: v(0, -84),
  torso: 12,
  head: 8,
  handN: v(15, 3),
  handF: v(8, 7),
  handSpace: "peito",
  footN: v(21, -6),
  footF: v(-21, -8),
  footAngN: 0,
  footAngF: 22,
  expr: "foco",
  ...over,
});

/** Converte um ponto do referencial de A para o de B. */
const toB = (p: V, bx: number, same = false): V => (same ? v(p.x - bx, p.y) : v(bx - p.x, p.y));
/** Converte um ponto do referencial de B para o de A. */
const fromB = (p: V, bx: number, same = false): V => (same ? v(p.x + bx, p.y) : v(bx - p.x, p.y));
const T = (sk: Skeleton, h: number, o: number) => torsoPoint(sk, h * (sk.dims.spine / 50), o * sk.dims.w);
const skB = (b: Pose, dB: Dims) => solve(b, dB);

// ordens de camadas mais usadas
const STAND: [0 | 1, Part][] = [
  [1, "farArm"], [0, "farArm"], [1, "farLeg"], [0, "farLeg"], [1, "torso"], [0, "torso"],
  [1, "nearLeg"], [0, "nearLeg"], [1, "head"], [0, "head"], [1, "nearArm"], [0, "nearArm"],
];

/** Em pé, afastados (cada um na sua guarda). */
export function apart(_dA: Dims, _dB: Dims, gap = 78, pa?: Pose, pb?: Pose): Duo {
  return { a: pa ?? P({}), b: pb ?? P({}), bx: gap, order: STAND };
}

/** Clinch: colarinho (A) contra pegada por baixo (B). */
export function clinch(dA: Dims, dB: Dims, knee = 0, punch = 0): Duo {
  const bx = 40;
  const b0 = P({ hip: v(0, -85), torso: 22, head: 18, footN: v(12, -6), footF: v(-26, -8), handSpace: "mundo" });
  const a0 = P({ hip: v(0, -85), torso: 20, head: 14, footN: v(14, -6), footF: v(-24, -8), handSpace: "mundo" });
  if (knee > 0) {
    a0.footF = v(-24 + 46 * knee, -8 - 44 * knee);
    a0.kneePoleF = v(1, -0.3);
    a0.footAngF = 22 + 30 * knee;
    a0.torso = 20 - 8 * knee;
    b0.torso = 22 + 10 * knee;
  }
  const sb = skB(b0, dB);
  const sa = solve(a0, dA);
  const neckB = fromB(sb.neck, bx);
  a0.handN = add(neckB, v(6, -4));
  a0.handF = add(neckB, v(4, 2));
  b0.handN = toB(T(sa, 26, -13), bx);
  b0.handF = toB(T(sa, 30, -11), bx);
  if (punch > 0) {
    // soco curto (uppercut) com a mão de trás
    const chin = fromB(add(sb.headC, v(6, 8)), bx);
    const low = T(sa, 26, 12);
    a0.handF = v(low.x + (chin.x - low.x) * punch, low.y + (chin.y - low.y) * punch);
    a0.elbowPoleF = v(0, 1);
    b0.head = 18 - 26 * Math.max(0, punch - 0.7) / 0.3;
  }
  if (knee > 0 || punch > 0.7) b0.expr = "dor";
  return { a: a0, b: b0, bx, order: STAND };
}

/** Queda de duas pernas: A mergulha nas pernas de B. */
export function shoot(dA: Dims, dB: Dims, drive = 0): Duo {
  const bx = 50 - drive * 8;
  const b0 = P({ hip: v(-drive * 4, -85 + drive * 3), torso: -8 - drive * 14, head: 14, footN: v(8, -6), footF: v(-24, -8), handSpace: "mundo", expr: "dor" });
  const a0 = P({
    hip: v(0, -40),
    torso: 72,
    head: -44,
    footN: v(-16, -6),
    footAngN: 80,
    kneePoleN: v(1, 0.5),
    footF: v(-54, -6),
    footAngF: 50,
    kneePoleF: v(1, 0.2),
    handSpace: "mundo",
  });
  const sb = skB(b0, dB);
  const sa = solve(a0, dA);
  a0.handN = add(fromB(sb.knN, bx), v(5, -10));
  a0.handF = add(fromB(sb.knF, bx), v(6, -8));
  b0.handN = toB(T(sa, 44, -9), bx);
  b0.handF = toB(T(sa, 40, -6), bx);
  return {
    a: a0,
    b: b0,
    bx,
    order: [
      [0, "farArm"], [0, "farLeg"], [0, "torso"], [0, "head"], [1, "farArm"], [1, "farLeg"], [1, "torso"],
      [1, "nearLeg"], [1, "head"], [0, "nearLeg"], [0, "nearArm"], [1, "nearArm"],
    ],
  };
}

/** Sprawl: B joga o quadril em cima das costas de A, que fica de joelhos. */
export function sprawl(dA: Dims, dB: Dims): Duo {
  const bx = 84;
  const a0 = P({
    hip: v(0, -38),
    torso: 78,
    head: 24,
    footN: v(-22, -6),
    footF: v(-30, -6),
    footAngN: 80,
    footAngF: 80,
    kneePoleN: v(1, 0.6),
    kneePoleF: v(1, 0.6),
    handSpace: "mundo",
    expr: "cansado",
  });
  const b0 = P({
    hip: v(0, -44),
    torso: 66,
    head: -10,
    footN: v(-62, -6),
    footF: v(-54, -6),
    footAngN: 70,
    footAngF: 70,
    kneePoleN: v(0.3, 1),
    kneePoleF: v(0.3, 1),
    handSpace: "mundo",
  });
  const sa = solve(a0, dA);
  const sb = skB(b0, dB);
  a0.handN = add(fromB(sb.knN, bx), v(-6, -4));
  a0.handF = add(fromB(sb.knF, bx), v(-4, -2));
  b0.handN = toB(T(sa, 22, -12), bx);
  b0.handF = toB(add(sa.neck, v(-2, -4)), bx);
  return {
    a: a0,
    b: b0,
    bx,
    order: [
      [1, "farArm"], [1, "farLeg"], [0, "farArm"], [0, "farLeg"], [0, "torso"], [0, "nearLeg"], [0, "head"],
      [1, "torso"], [1, "nearLeg"], [1, "head"], [0, "nearArm"], [1, "nearArm"],
    ],
  };
}

/** A por cima, dentro da guarda fechada de B. `punch` 0..1 = soco de cima para baixo (ground and pound). */
export function guard(dA: Dims, dB: Dims, punch = -1, posture = 0): Duo {
  const bx = 30;
  const b0 = P({
    hip: v(0, -15),
    torso: -82,
    head: 34,
    footN: v(0, 0),
    footF: v(0, 0),
    footAngN: 30,
    footAngF: 30,
    kneePoleN: v(0, -1),
    kneePoleF: v(0, -1),
    handSpace: "mundo",
  });
  const a0 = P({
    hip: v(0, -46 - posture * 8),
    torso: 28 - posture * 22,
    head: 8 + posture * 10,
    footN: v(-26, -6),
    footF: v(-32, -6),
    footAngN: 80,
    footAngF: 80,
    kneePoleN: v(1, 0.5),
    kneePoleF: v(1, 0.5),
    handSpace: "mundo",
  });
  const sa = solve(a0, dA);
  b0.footN = toB(T(sa, 13, -17), bx);
  b0.footF = toB(T(sa, 16, -15), bx);
  const sb = skB(b0, dB);
  a0.handN = fromB(T(sb, 40, 8), bx);
  a0.handF = fromB(T(sb, 28, 10), bx);
  if (punch >= 0) {
    const face = fromB(add(sb.headC, v(0, -6)), bx);
    const up = add(sa.neck, v(-4, -22));
    a0.handN = punch < 0.5 ? up : v(up.x + (face.x - up.x) * (punch - 0.5) * 2, up.y + (face.y - up.y) * (punch - 0.5) * 2);
    a0.elbowPoleN = v(-0.6, -1);
  }
  b0.handN = toB(add(sa.neck, v(6, 2)), bx);
  b0.handF = toB(T(sa, 30, 12), bx);
  if (punch >= 0.5) {
    b0.handN = add(sb.headC, v(-10, -2));
    b0.handF = add(sb.headC, v(-8, 6));
  }
  return {
    a: a0,
    b: b0,
    bx,
    order: [
      [1, "farLeg"], [1, "farArm"], [0, "farArm"], [0, "farLeg"], [1, "torso"], [1, "head"], [0, "torso"],
      [0, "nearLeg"], [1, "nearLeg"], [0, "head"], [1, "nearArm"], [0, "nearArm"],
    ],
  };
}

/** Montada: A sentado sobre B. `punch` 0..1 = ground and pound. */
export function mount(dA: Dims, dB: Dims, punch = -1, bridge = 0): Duo {
  void dA;
  const bx = -6;
  const b0 = P({
    hip: v(0, -15 - bridge * 10),
    torso: -88 + bridge * 8,
    head: 22,
    footN: v(34, -6),
    footF: v(42, -6),
    footAngN: -10,
    footAngF: -10,
    kneePoleN: v(0, -1),
    kneePoleF: v(0, -1),
    handSpace: "mundo",
    expr: "dor",
  });
  const sb = skB(b0, dB);
  const belly = fromB(T(sb, 16, 11), bx);
  const a0 = P({
    hip: v(belly.x - 2, belly.y - 13),
    torso: 6,
    head: 12,
    footN: v(belly.x - 34, -6),
    footF: v(belly.x - 40, -6),
    footAngN: 80,
    footAngF: 80,
    kneePoleN: v(1, 0.5),
    kneePoleF: v(1, 0.5),
    handSpace: "mundo",
  });
  const sa = solve(a0, dA);
  a0.handN = fromB(T(sb, 40, 11), bx);
  a0.handF = fromB(T(sb, 32, 12), bx);
  b0.handN = toB(T(sa, 14, 10), bx);
  b0.handF = toB(T(sa, 6, 9), bx);
  if (punch >= 0) {
    const face = fromB(add(sb.headC, v(0, -8)), bx);
    const up = add(sa.neck, v(-6, -26));
    const t = punch < 0.5 ? 0 : (punch - 0.5) * 2;
    a0.handN = v(up.x + (face.x - up.x) * t, up.y + (face.y - up.y) * t);
    a0.elbowPoleN = v(-0.5, -1);
    a0.torso = 6 + t * 16;
    b0.handN = add(sb.headC, v(-10, -4));
    b0.handF = add(sb.headC, v(-6, 8));
  }
  return {
    a: a0,
    b: b0,
    bx,
    order: [
      [0, "farArm"], [0, "farLeg"], [1, "farLeg"], [1, "farArm"], [1, "torso"], [1, "nearLeg"], [1, "head"],
      [0, "torso"], [0, "nearLeg"], [0, "head"], [1, "nearArm"], [0, "nearArm"],
    ],
  };
}

/** Pegada nas costas com mata-leão. `squeeze` 0..1 aperta; `tap` > 0 = B batendo. */
export function backChoke(_dA: Dims, dB: Dims, squeeze = 0.5, tap = 0): Duo {
  const bx = 22;
  const b0 = P({
    hip: v(0, -14),
    torso: -14 - squeeze * 8,
    head: -16 - squeeze * 10,
    footN: v(56, -6),
    footF: v(50, -6),
    footAngN: -20,
    footAngF: -20,
    kneePoleN: v(0.2, -1),
    kneePoleF: v(0.2, -1),
    handSpace: "mundo",
    expr: squeeze > 0.6 ? "dor" : "cansado",
  });
  const sb = skB(b0, dB);
  const a0 = P({
    hip: v(0, -15),
    torso: -16,
    head: 18,
    footN: v(0, 0),
    footF: v(0, 0),
    footAngN: 20,
    footAngF: 20,
    kneePoleN: v(0.7, -1),
    kneePoleF: v(0.7, -1),
    handSpace: "mundo",
  });
  a0.footN = fromB(add(sb.knN, v(-8, 10)), bx, true);
  a0.footF = fromB(add(sb.knF, v(-12, 12)), bx, true);
  const neck = fromB(sb.neck, bx, true);
  const head = fromB(sb.headC, bx, true);
  a0.handN = add(neck, v(9, -1 - squeeze * 2));
  a0.handF = add(head, v(-9, -5));
  b0.handN = toB(add(a0.handN, v(-8, 6)), bx, true);
  b0.handF = tap > 0 ? toB(add(a0.handN, v(-14, 4 + Math.sin(tap * Math.PI * 6) * 5)), bx, true) : toB(add(a0.handN, v(-3, 8)), bx, true);
  return {
    a: a0,
    b: b0,
    bx,
    same: true,
    order: [
      [0, "farArm"], [0, "farLeg"], [0, "torso"], [0, "head"], [1, "farArm"], [1, "farLeg"], [1, "torso"],
      [1, "nearLeg"], [0, "nearLeg"], [1, "head"], [1, "nearArm"], [0, "nearArm"],
    ],
  };
}

/** Chave de braço a partir da guarda: A embaixo, B ajoelhado com o braço estendido. */
export function armbar(dA: Dims, dB: Dims, extend = 0.7, tap = 0): Duo {
  const bx = 34;
  const b0 = P({
    hip: v(0, -46 + extend * 4),
    torso: 36 + extend * 10,
    head: 18,
    footN: v(-26, -6),
    footF: v(-32, -6),
    footAngN: 80,
    footAngF: 80,
    kneePoleN: v(1, 0.5),
    kneePoleF: v(1, 0.5),
    handSpace: "mundo",
    expr: extend > 0.5 ? "dor" : "foco",
  });
  const a0 = P({
    hip: v(4, -20 - extend * 4),
    torso: -76,
    head: 30,
    footN: v(0, 0),
    footF: v(0, 0),
    footAngN: 10,
    footAngF: 10,
    kneePoleN: v(0.2, -1),
    kneePoleF: v(0.2, -1),
    handSpace: "mundo",
  });
  const sa = solve(a0, dA);
  const chest = toB(T(sa, 40, 12 + extend * 4), bx);
  b0.handN = chest;
  const sb0 = skB(b0, dB);
  b0.handF = tap > 0 ? add(T(sb0, 20, 16), v(0, Math.sin(tap * Math.PI * 6) * 5)) : T(sb0, 22, 14);
  const sb = skB(b0, dB);
  a0.footN = fromB(add(sb.headC, v(-14, -6)), bx);
  a0.footF = fromB(T(sb, 32, -16), bx);
  const wr = fromB(sb.wrN, bx);
  a0.handN = add(wr, v(-2, -3));
  a0.handF = add(wr, v(-6, -1));
  return {
    a: a0,
    b: b0,
    bx,
    order: [
      [0, "farArm"], [0, "farLeg"], [1, "farLeg"], [1, "farArm"], [1, "torso"], [0, "torso"], [0, "head"],
      [1, "nearLeg"], [1, "head"], [1, "nearArm"], [0, "nearArm"], [0, "nearLeg"],
    ],
  };
}

/** Triângulo: pernas de A em volta do pescoço de B. */
export function triangle(dA: Dims, dB: Dims, squeeze = 0.6, tap = 0): Duo {
  const bx = 36;
  const b0 = P({
    hip: v(0, -44),
    torso: 50 + squeeze * 12,
    head: 26,
    footN: v(-26, -6),
    footF: v(-32, -6),
    footAngN: 80,
    footAngF: 80,
    kneePoleN: v(1, 0.5),
    kneePoleF: v(1, 0.5),
    handSpace: "mundo",
    expr: squeeze > 0.5 ? "dor" : "foco",
  });
  const a0 = P({
    hip: v(2, -18),
    torso: -78,
    head: 32,
    footN: v(0, 0),
    footF: v(0, 0),
    footAngN: 20,
    footAngF: 20,
    kneePoleN: v(0.4, -1),
    kneePoleF: v(0.6, -1),
    handSpace: "mundo",
  });
  const sa = solve(a0, dA);
  b0.handN = toB(T(sa, 28, 14), bx);
  const sb0 = skB(b0, dB);
  b0.handF = tap > 0 ? add(T(sb0, 26, 18), v(0, Math.sin(tap * Math.PI * 6) * 5)) : toB(T(sa, 14, 12), bx);
  const sb = skB(b0, dB);
  const neck = fromB(sb.neck, bx);
  a0.footN = add(neck, v(18, 6));
  a0.footF = add(neck, v(-6, -24));
  a0.handN = fromB(add(sb.headC, v(-8, -10)), bx);
  a0.handF = fromB(add(sb.headC, v(-2, -12)), bx);
  return {
    a: a0,
    b: b0,
    bx,
    order: [
      [0, "farArm"], [0, "farLeg"], [1, "farLeg"], [1, "farArm"], [0, "torso"], [0, "head"], [1, "torso"],
      [1, "nearLeg"], [1, "head"], [1, "nearArm"], [0, "nearLeg"], [0, "nearArm"],
    ],
  };
}

/** Guilhotina em pé: B curvado com a cabeça presa debaixo do braço de A. */
export function guillotine(dA: Dims, dB: Dims, squeeze = 0.6, tap = 0): Duo {
  const bx = 58;
  const a0 = P({ hip: v(-2, -86), torso: -6 - squeeze * 6, head: 18, footN: v(14, -6), footF: v(-20, -8), footAngF: 10, handSpace: "mundo" });
  const b0 = P({
    hip: v(0, -78),
    torso: 74,
    head: -24,
    footN: v(-4, -6),
    footF: v(-30, -8),
    footAngF: 30,
    handSpace: "mundo",
    expr: squeeze > 0.5 ? "dor" : "foco",
  });
  const sa = solve(a0, dA);
  b0.handN = toB(T(sa, 8, 10), bx);
  const sb0 = skB(b0, dB);
  b0.handF = tap > 0 ? toB(add(T(sa, 20, -12), v(0, Math.sin(tap * Math.PI * 6) * 5)), bx) : add(sb0.neck, v(14, 10));
  const sb = skB(b0, dB);
  const chin = fromB(add(sb.headC, v(4, 10)), bx);
  a0.handN = add(chin, v(4, 2));
  a0.handF = add(chin, v(-2, 4));
  a0.elbowPoleN = v(0.5, -1);
  return {
    a: a0,
    b: b0,
    bx,
    order: [
      [1, "farArm"], [1, "farLeg"], [0, "farArm"], [0, "farLeg"], [0, "torso"], [1, "torso"], [1, "nearLeg"],
      [0, "nearLeg"], [1, "head"], [0, "head"], [1, "nearArm"], [0, "nearArm"],
    ],
  };
}

export const DUO_NAMES = ["clinch", "shoot", "sprawl", "guard", "mount", "backChoke", "armbar", "triangle", "guillotine"] as const;
export type DuoName = (typeof DUO_NAMES)[number];
export const DUOS: Record<DuoName, (dA: Dims, dB: Dims, k?: number, k2?: number) => Duo> = {
  clinch,
  shoot,
  sprawl: (a, b) => sprawl(a, b),
  guard,
  mount,
  backChoke,
  armbar,
  triangle,
  guillotine,
};
