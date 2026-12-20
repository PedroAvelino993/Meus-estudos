// Geometria 2D usada pelo desenho dos lutadores (coordenadas de canvas: y cresce para baixo).

export interface V {
  x: number;
  y: number;
}

export const v = (x: number, y: number): V => ({ x, y });
export const add = (a: V, b: V): V => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a: V, b: V): V => ({ x: a.x - b.x, y: a.y - b.y });
export const mul = (a: V, k: number): V => ({ x: a.x * k, y: a.y * k });
export const len = (a: V) => Math.hypot(a.x, a.y);
export const dist = (a: V, b: V) => Math.hypot(a.x - b.x, a.y - b.y);
export const norm = (a: V): V => {
  const l = Math.hypot(a.x, a.y) || 1;
  return { x: a.x / l, y: a.y / l };
};
/** Perpendicular (gira 90°): para uma direção "para baixo" aponta para trás (−x). */
export const perp = (a: V): V => ({ x: -a.y, y: a.x });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerpV = (a: V, b: V, t: number): V => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
export const rot = (a: V, ang: number): V => {
  const c = Math.cos(ang), s = Math.sin(ang);
  return { x: a.x * c - a.y * s, y: a.x * s + a.y * c };
};
export const fromAngle = (ang: number, l = 1): V => ({ x: Math.cos(ang) * l, y: Math.sin(ang) * l });
export const angleOf = (a: V) => Math.atan2(a.y, a.x);
export const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
export const D2R = Math.PI / 180;

/** Interpola ângulos pelo caminho mais curto (radianos). */
export function lerpAngle(a: number, b: number, t: number) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

/** Curva suave fechada passando pelos pontos (Catmull-Rom → Bézier). */
export function smoothClosed(ctx: CanvasRenderingContext2D | Path2D, pts: V[], tension = 1) {
  const n = pts.length;
  if (n < 3) return;
  const k = tension / 6;
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    ctx.bezierCurveTo(p1.x + (p2.x - p0.x) * k, p1.y + (p2.y - p0.y) * k, p2.x - (p3.x - p1.x) * k, p2.y - (p3.y - p1.y) * k, p2.x, p2.y);
  }
  ctx.closePath();
}

/** Curva suave aberta passando pelos pontos. */
export function smoothOpen(ctx: CanvasRenderingContext2D | Path2D, pts: V[], tension = 1, move = true) {
  const n = pts.length;
  if (n < 2) return;
  const k = tension / 6;
  if (move) ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    ctx.bezierCurveTo(p1.x + (p2.x - p0.x) * k, p1.y + (p2.y - p0.y) * k, p2.x - (p3.x - p1.x) * k, p2.y - (p3.y - p1.y) * k, p2.x, p2.y);
  }
}

/** Ponto no sistema local de um osso: `t` ao longo (0..1 do comprimento) e `o` para o lado (+n). */
export function boneLocal(a: V, b: V, t: number, o: number): V {
  const d = sub(b, a);
  const l = len(d) || 1;
  const dir = { x: d.x / l, y: d.y / l };
  const n = perp(dir);
  return { x: a.x + d.x * t + n.x * o, y: a.y + d.y * t + n.y * o };
}

/** Cinemática inversa de dois ossos. `pole` indica para que lado a articulação dobra. */
export function ik2(root: V, target: V, l1: number, l2: number, pole: V): V {
  const d = sub(target, root);
  let dl = len(d);
  const maxL = l1 + l2 - 0.01;
  const minL = Math.abs(l1 - l2) + 0.01;
  dl = clamp(dl, minL, maxL);
  const base = angleOf(d);
  const cosA = clamp((l1 * l1 + dl * dl - l2 * l2) / (2 * l1 * dl), -1, 1);
  const a = Math.acos(cosA);
  const m1 = add(root, fromAngle(base + a, l1));
  const m2 = add(root, fromAngle(base - a, l1));
  // escolhe a solução cujo meio fica mais na direção do "polo"
  const s1 = (m1.x - root.x) * pole.x + (m1.y - root.y) * pole.y;
  const s2 = (m2.x - root.x) * pole.x + (m2.y - root.y) * pole.y;
  return s1 >= s2 ? m1 : m2;
}

/** Ponto final real do segundo osso (o alvo pode estar fora de alcance). */
export function reach(mid: V, target: V, l2: number): V {
  return add(mid, mul(norm(sub(target, mid)), l2));
}

export const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const easeOut = (t: number) => 1 - (1 - t) * (1 - t) * (1 - t);
export const easeIn = (t: number) => t * t * t;
export const easeOutBack = (t: number) => {
  const c1 = 1.4, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

/** Mistura de cores hex (#rrggbb). */
export function mix(c1: string, c2: string, t: number) {
  const a = parseInt(c1.slice(1), 16), b = parseInt(c2.slice(1), 16);
  const r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, t));
  const g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, t));
  const bl = Math.round(lerp(a & 255, b & 255, t));
  return `#${((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1)}`;
}
export const shade = (c: string, t: number) => (t >= 0 ? mix(c, "#ffffff", t) : mix(c, "#000000", -t));
export function rgba(c: string, a: number) {
  const n = parseInt(c.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
