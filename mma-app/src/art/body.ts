// Desenho do corpo: membros com anatomia e sombreado, tronco, luvas, pés, short, tatuagens e roupas.
import { SKIN_TONES, type Appearance } from "./appearance";
import { drawFlag } from "./flags";
import { brandById, drawLogo } from "./logos";
import { torsoPoint, type Skeleton } from "./rig";
import { add, angleOf, boneLocal, len, lerpV, mix, mul, norm, perp, rot, rgba, shade, smoothClosed, smoothOpen, sub, v, type V } from "./geom";

type Ctx = CanvasRenderingContext2D;

export const LW = 0.85; // espessura do contorno (unidades do mundo)
const LIGHT = norm(v(0.4, -1));

export interface Mat {
  light: string;
  base: string;
  shadow: string;
  line: string;
}

export function skinMat(app: Appearance, dim = 0): Mat {
  const t = SKIN_TONES[app.skin] ?? SKIN_TONES[3];
  if (!dim) return { light: t.light, base: t.base, shadow: t.shadow, line: t.deep };
  return { light: mix(t.light, t.shadow, dim), base: mix(t.base, t.shadow, dim), shadow: mix(t.shadow, t.deep, dim * 0.6), line: t.deep };
}

export function clothMat(color: string, dim = 0): Mat {
  const c = dim ? mix(color, "#000000", dim * 0.45) : color;
  const dark = parseInt(color.slice(1), 16) < 0x303030;
  return {
    light: dark ? shade(c, 0.22) : shade(c, 0.28),
    base: c,
    shadow: shade(c, -0.38),
    line: shade(c, dark ? -0.7 : -0.6),
  };
}

/** Contorno de um osso com larguras diferentes em cada lado (lado n = posterior). */
export function limbShape(a: V, b: V, wn: number[], wp: number[], capA: number, capB: number): V[] {
  const k = wn.length;
  const L = len(sub(b, a)) || 1;
  const pts: V[] = [];
  for (let i = 0; i < k; i++) pts.push(boneLocal(a, b, i / (k - 1), wn[i]));
  pts.push(boneLocal(a, b, 1 + capB / L, (wn[k - 1] - wp[k - 1]) * 0.25));
  for (let i = k - 1; i >= 0; i--) pts.push(boneLocal(a, b, i / (k - 1), -wp[i]));
  pts.push(boneLocal(a, b, -capA / L, (wn[0] - wp[0]) * 0.25));
  return pts;
}

export function pathOf(ctx: Ctx, pts: V[]) {
  ctx.beginPath();
  smoothClosed(ctx, pts);
}

/** Preenche com degradê perpendicular ao osso (lado iluminado pela luz de cima). */
export function fillShaded(ctx: Ctx, pts: V[], a: V, b: V, maxW: number, m: Mat, outline = true) {
  const d = norm(sub(b, a));
  const n = perp(d);
  const mid = lerpV(a, b, 0.5);
  const litN = n.x * LIGHT.x + n.y * LIGHT.y > 0;
  const p1 = add(mid, mul(n, maxW)), p2 = add(mid, mul(n, -maxW));
  const g = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
  if (litN) {
    g.addColorStop(0, m.light);
    g.addColorStop(0.42, m.base);
    g.addColorStop(1, m.shadow);
  } else {
    g.addColorStop(0, m.shadow);
    g.addColorStop(0.58, m.base);
    g.addColorStop(1, m.light);
  }
  pathOf(ctx, pts);
  ctx.fillStyle = g;
  ctx.fill();
  if (outline) {
    ctx.lineWidth = LW;
    ctx.strokeStyle = m.line;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
}

/** Contorno único para várias formas sobrepostas: traça todas grossas e depois preenche por cima. */
function silhouette(ctx: Ctx, shapes: V[][], line: string, w = LW) {
  ctx.lineJoin = "round";
  for (const s of shapes) {
    pathOf(ctx, s);
    ctx.lineWidth = w * 2;
    ctx.strokeStyle = line;
    ctx.stroke();
  }
}

/** Linha de definição muscular dentro de um membro. */
function muscleLine(ctx: Ctx, a: V, b: V, t0: number, t1: number, o0: number, o1: number, bulge: number, color: string, alpha: number, w = 0.7) {
  const pts: V[] = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    const o = o0 + (o1 - o0) * t + Math.sin(t * Math.PI) * bulge;
    pts.push(boneLocal(a, b, t0 + (t1 - t0) * t, o));
  }
  ctx.beginPath();
  smoothOpen(ctx, pts);
  ctx.strokeStyle = rgba(color, alpha);
  ctx.lineWidth = w;
  ctx.lineCap = "round";
  ctx.stroke();
}

function highlight(ctx: Ctx, a: V, b: V, t0: number, t1: number, o: number, w: number, color: string, alpha: number) {
  muscleLine(ctx, a, b, t0, t1, o, o, 0, color, alpha, w);
}

const scaleArr = (arr: number[], k: number) => arr.map((x) => x * k);

// ---------------------------------------------------------------- tatuagens
const INK = "#1c2230";

function tattooSwirls(ctx: Ctx, a: V, b: V, w: number, seed: number, density = 1) {
  ctx.strokeStyle = rgba(INK, 0.72);
  ctx.fillStyle = rgba(INK, 0.6);
  ctx.lineWidth = 1.1;
  ctx.lineCap = "round";
  const n = Math.round(5 * density);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const side = (i + seed) % 2 ? 1 : -1;
    const c = boneLocal(a, b, t, side * w * 0.25);
    const d = norm(sub(b, a));
    ctx.beginPath();
    const r = w * 0.55;
    const start = angleOf(d) + (side > 0 ? 0 : Math.PI);
    ctx.arc(c.x, c.y, r, start, start + Math.PI * 1.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(c.x, c.y, r * 0.45, start + Math.PI, start + Math.PI * 2.2);
    ctx.stroke();
    // espinho tribal
    const tip = boneLocal(a, b, t + 0.12, -side * w * 0.7);
    ctx.beginPath();
    ctx.moveTo(c.x, c.y);
    ctx.quadraticCurveTo((c.x + tip.x) / 2 + d.y * 2, (c.y + tip.y) / 2 - d.x * 2, tip.x, tip.y);
    ctx.stroke();
  }
}

function tattooRose(ctx: Ctx, c: V, r: number) {
  ctx.strokeStyle = rgba(INK, 0.75);
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(c.x, c.y, r * (0.35 + i * 0.3), i, i + Math.PI * 1.5);
    ctx.stroke();
  }
  ctx.fillStyle = rgba("#7a1f2b", 0.45);
  ctx.beginPath();
  ctx.arc(c.x, c.y, r * 0.8, 0, Math.PI * 2);
  ctx.fill();
}

function tattooScript(ctx: Ctx, a: V, b: V, lines: number) {
  ctx.strokeStyle = rgba(INK, 0.7);
  ctx.lineWidth = 0.65;
  for (let l = 0; l < lines; l++) {
    const pts: V[] = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      pts.push(add(lerpV(a, b, t), v(0, Math.sin(i * 2.1 + l) * 0.9 + l * 2.6)));
    }
    ctx.beginPath();
    smoothOpen(ctx, pts);
    ctx.stroke();
  }
}

// ---------------------------------------------------------------- braço
export function drawArm(ctx: Ctx, sk: Skeleton, app: Appearance, near: boolean) {
  const sh = near ? sk.shN : sk.shF;
  const el = near ? sk.elN : sk.elF;
  const wr = near ? sk.wrN : sk.wrF;
  const W = sk.dims.w;
  const m = skinMat(app, near ? 0 : 0.28);
  const ref = app.role === "referee";

  // braço (com deltoide integrado no topo) e antebraço
  const upN = scaleArr([7.2, 7.0, 6.6, 5.6, 4.6], W);
  const upP = scaleArr([7.0, 6.2, 6.6, 6.0, 4.6], W);
  const up = limbShape(sh, el, upN, upP, 6.2 * W, 3.8 * W);
  const foN = scaleArr([5.2, 5.6, 4.9, 4.0, 3.4], W);
  const foP = scaleArr([5.0, 5.8, 5.0, 3.9, 3.3], W);
  const fo = limbShape(el, wr, foN, foP, 4.6 * W, 2 * W);
  silhouette(ctx, [up, fo], m.line);
  fillShaded(ctx, up, sh, el, 7.5 * W, m, false);
  fillShaded(ctx, fo, el, wr, 6 * W, m, false);
  if (!ref) {
    muscleLine(ctx, sh, el, 0.12, 0.42, -upP[1] * 0.2, upN[1] * 0.5, -1.4, m.shadow, near ? 0.5 : 0.25, 0.8); // separação do deltoide
    muscleLine(ctx, sh, el, 0.36, 0.84, -upP[2] * 0.45, -upP[3] * 0.5, -1.0, m.shadow, near ? 0.5 : 0.28); // bíceps
    muscleLine(ctx, sh, el, 0.38, 0.88, upN[2] * 0.4, upN[3] * 0.35, 0.8, m.shadow, near ? 0.45 : 0.22); // tríceps
    muscleLine(ctx, el, wr, 0.08, 0.6, -foP[1] * 0.5, -foP[3] * 0.3, -0.6, m.shadow, near ? 0.42 : 0.22);
    highlight(ctx, sh, el, 0.0, 0.3, -upP[0] * 0.25, 1.8, m.light, near ? 0.55 : 0.2);
    highlight(ctx, el, wr, 0.15, 0.7, foN[1] * 0.55, 0.9, m.light, near ? 0.45 : 0.2);
    const tats: [V[], () => void][] = [];
    if (app.tattoos.includes("braco")) {
      tats.push([up, () => tattooSwirls(ctx, sh, el, 6 * W, near ? 0 : 1)]);
      tats.push([fo, () => tattooSwirls(ctx, el, wr, 4.8 * W, near ? 1 : 0, 0.8)]);
    } else if (app.tattoos.includes("antebraco")) {
      tats.push([fo, () => tattooScript(ctx, boneLocal(el, wr, 0.25, -2), boneLocal(el, wr, 0.8, -2), 2)]);
    }
    if (app.tattoos.includes("ombro") && !app.tattoos.includes("braco")) tats.push([up, () => tattooSwirls(ctx, sh, lerpV(sh, el, 0.35), 6 * W, 0, 0.5)]);
    for (const [shape, fn] of tats) {
      ctx.save();
      pathOf(ctx, shape);
      ctx.clip();
      fn();
      ctx.restore();
    }
  } else {
    // manga da camisa do árbitro
    const sl = limbShape(add(sh, mul(norm(sub(el, sh)), -5 * W)), lerpV(sh, el, 0.62), scaleArr([7.6, 7.4, 7.0], W), scaleArr([7.4, 7.2, 7.0], W), 2, 1);
    fillShaded(ctx, sl, sh, el, 8 * W, clothMat("#16181d", near ? 0 : 0.3));
  }

  // luva ou mão
  if (ref) drawHand(ctx, el, wr, m, near);
  else drawGlove(ctx, el, wr, app.gloves, m, near, W);
}

export function drawGlove(ctx: Ctx, el: V, wr: V, color: string, skin: Mat, near: boolean, W = 1) {
  const d = norm(sub(wr, el));
  const n = perp(d);
  const c = clothMat(color, near ? 0 : 0.35);
  const P = (t: number, o: number) => add(wr, add(mul(d, t * W), mul(n, o * W)));
  // dedos aparentes (luva de MMA tem dedos livres)
  ctx.beginPath();
  smoothClosed(ctx, [P(3.5, -4.6), P(8.5, -5.4), P(10.6, -3.2), P(9.4, -1.4), P(4.5, -2.2)]);
  ctx.fillStyle = skin.base;
  ctx.fill();
  ctx.lineWidth = LW * 0.8;
  ctx.strokeStyle = skin.line;
  ctx.stroke();
  // punho acolchoado
  const fist = [P(-1.5, 4.6), P(4.5, 5.6), P(9.5, 4.8), P(11.6, 1.2), P(10.6, -3.4), P(6.5, -4.6), P(0.5, -4.4), P(-2.2, 0)];
  ctx.beginPath();
  smoothClosed(ctx, fist);
  const g = ctx.createLinearGradient(P(4, 6).x, P(4, 6).y, P(4, -5).x, P(4, -5).y);
  const litTop = n.y > 0; // lado −n é "de cima" quando n aponta para baixo
  g.addColorStop(0, litTop ? c.shadow : c.light);
  g.addColorStop(0.5, c.base);
  g.addColorStop(1, litTop ? c.light : c.shadow);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = LW;
  ctx.strokeStyle = c.line;
  ctx.stroke();
  // costura dos nós dos dedos
  ctx.beginPath();
  smoothOpen(ctx, [P(8.2, 4.2), P(10, 1.2), P(9.2, -2.6)]);
  ctx.strokeStyle = rgba(c.line, 0.6);
  ctx.lineWidth = 0.6;
  ctx.stroke();
  // brilho
  ctx.beginPath();
  smoothOpen(ctx, [P(2, -3.2), P(6, -3.6), P(9, -2.6)]);
  ctx.strokeStyle = rgba("#ffffff", near ? 0.35 : 0.15);
  ctx.lineWidth = 1;
  ctx.stroke();
  // munhequeira (velcro)
  const band = [P(-4.2, 4.3), P(0.4, 4.9), P(0.6, -4.5), P(-4.0, -4.1)];
  ctx.beginPath();
  smoothClosed(ctx, band, 0.4);
  ctx.fillStyle = mix(c.base, "#000000", 0.25);
  ctx.fill();
  ctx.strokeStyle = c.line;
  ctx.lineWidth = LW * 0.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(P(-1.8, 4.6).x, P(-1.8, 4.6).y);
  ctx.lineTo(P(-1.6, -4.3).x, P(-1.6, -4.3).y);
  ctx.strokeStyle = rgba("#ffffff", 0.35);
  ctx.lineWidth = 0.8;
  ctx.stroke();
}

function drawHand(ctx: Ctx, el: V, wr: V, skin: Mat, near: boolean) {
  const d = norm(sub(wr, el));
  const n = perp(d);
  const P = (t: number, o: number) => add(wr, add(mul(d, t), mul(n, o)));
  ctx.beginPath();
  smoothClosed(ctx, [P(-1, 3), P(4, 3.6), P(7, 1.5), P(6.5, -2.6), P(1, -3.2)]);
  ctx.fillStyle = near ? "#3a7bd5" : "#2f63ad";
  ctx.fill();
  ctx.strokeStyle = skin.line;
  ctx.lineWidth = LW;
  ctx.stroke();
}

// ---------------------------------------------------------------- perna
export function drawLeg(ctx: Ctx, sk: Skeleton, app: Appearance, near: boolean) {
  const hp = near ? sk.hipN : sk.hipF;
  const kn = near ? sk.knN : sk.knF;
  const an = near ? sk.anN : sk.anF;
  const fa = near ? sk.footAngN : sk.footAngF;
  const W = sk.dims.w;
  const m = skinMat(app, near ? 0 : 0.3);
  const ref = app.role === "referee";

  const shN = scaleArr([6.4, 7.8, 6.8, 4.8, 3.6], W);
  const shP = scaleArr([5.8, 5.4, 4.7, 3.9, 3.5], W);
  const shin = limbShape(kn, an, shN, shP, 4.5 * W, 2.5 * W);
  const thN = scaleArr([10.4, 10.0, 9.0, 7.6, 6.0], W);
  const thP = scaleArr([10.0, 10.6, 9.8, 8.0, 6.2], W);
  const thigh = limbShape(hp, kn, thN, thP, 8 * W, 4.6 * W);
  const mat = ref ? clothMat("#1b1d22", near ? 0 : 0.3) : m;
  // pé primeiro (fica por baixo da canela)
  drawFoot(ctx, an, fa, m, ref, near);
  silhouette(ctx, [shin, thigh], mat.line);
  fillShaded(ctx, shin, kn, an, 8 * W, mat, false);
  fillShaded(ctx, thigh, hp, kn, 11 * W, mat, false);
  if (ref) return;
  muscleLine(ctx, kn, an, 0.08, 0.55, shN[1] * 0.4, shN[2] * 0.15, 1.3, m.shadow, near ? 0.5 : 0.25); // panturrilha
  highlight(ctx, kn, an, 0.1, 0.8, -shP[1] * 0.6, 1, m.light, near ? 0.4 : 0.15);
  muscleLine(ctx, hp, kn, 0.45, 0.97, -thP[2] * 0.5, -thP[4] * 0.2, -1.4, m.shadow, near ? 0.5 : 0.25); // quadríceps
  muscleLine(ctx, hp, kn, 0.55, 0.98, thN[2] * 0.35, thN[4] * 0.2, 1, m.shadow, near ? 0.35 : 0.2); // posterior
  const kc = boneLocal(hp, kn, 0.98, -thP[4] * 0.55);
  ctx.beginPath();
  ctx.arc(kc.x, kc.y, 2.4 * W, 0, Math.PI * 2);
  ctx.fillStyle = rgba(m.light, near ? 0.35 : 0.15);
  ctx.fill();
  if (app.tattoos.includes("perna") && near) {
    ctx.save();
    pathOf(ctx, shin);
    ctx.clip();
    tattooRose(ctx, boneLocal(kn, an, 0.35, 2.4 * W), 3.6 * W);
    ctx.restore();
  }
  drawShortLeg(ctx, sk, app, near, hp, kn);
}

export function drawFoot(ctx: Ctx, an: V, ang: number, m: Mat, shoe: boolean, near: boolean) {
  const P = (x: number, y: number) => add(an, rot(v(x, y), ang));
  const pts = shoe
    ? [P(-4.5, -1.5), P(-5, 4), P(-3, 6.5), P(12, 6.5), P(15.5, 4.5), P(13, 1.2), P(4, -1.5)]
    : [P(-3.6, -2), P(-4.6, 3), P(-3, 6), P(9, 6.2), P(15.5, 5.6), P(16, 3.6), P(11, 2), P(4.5, -0.6), P(2, -3)];
  ctx.beginPath();
  smoothClosed(ctx, pts, 0.8);
  const g = ctx.createLinearGradient(P(0, -2).x, P(0, -2).y, P(0, 6).x, P(0, 6).y);
  if (shoe) {
    g.addColorStop(0, near ? "#2a2c31" : "#1d1f23");
    g.addColorStop(1, "#0c0d0f");
  } else {
    g.addColorStop(0, m.light);
    g.addColorStop(0.5, m.base);
    g.addColorStop(1, m.shadow);
  }
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = LW;
  ctx.strokeStyle = shoe ? "#000" : m.line;
  ctx.stroke();
  if (!shoe) {
    // dedos
    ctx.strokeStyle = rgba(m.line, 0.5);
    ctx.lineWidth = 0.5;
    for (const x of [12.2, 13.8]) {
      const a = P(x, 3.4), b = P(x + 0.6, 5.8);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }
}

// ---------------------------------------------------------------- short
function patternFill(ctx: Ctx, app: Appearance, box: { c: V; d: V; n: V; L: number; W: number }) {
  const { c, d, n, L, W } = box;
  const P = (t: number, o: number) => add(c, add(mul(d, t * L), mul(n, o * W)));
  const acc = app.shortAccent;
  switch (app.shortPattern) {
    case 1: {
      // faixa lateral
      const pts = [P(-0.6, 0.05), P(1.2, 0.05), P(1.2, 0.32), P(-0.6, 0.32)];
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.closePath();
      ctx.fillStyle = acc;
      ctx.fill();
      break;
    }
    case 2: {
      // bandeira estampada na lateral (horizontal, como na roupa real)
      ctx.save();
      const o = P(0.1, 1.05);
      ctx.translate(o.x, o.y);
      ctx.rotate(angleOf(mul(n, -1)));
      drawFlag(ctx, app.flag, 0, 0, W * 2.1, L * 0.62);
      ctx.restore();
      break;
    }
    case 3: {
      // chamas subindo da barra
      ctx.fillStyle = acc;
      ctx.beginPath();
      const base = 1.05;
      ctx.moveTo(P(base, -1.2).x, P(base, -1.2).y);
      for (let i = 0; i <= 6; i++) {
        const o = -1.1 + (i * 2.2) / 6;
        const tip = P(base - 0.55 - (i % 2) * 0.25, o + 0.18);
        const valley = P(base - 0.18, o + 0.36);
        ctx.quadraticCurveTo(tip.x, tip.y, valley.x, valley.y);
      }
      ctx.lineTo(P(base, 1.2).x, P(base, 1.2).y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = rgba("#ffd166", 0.55);
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const o = -0.8 + i * 0.55;
        const a = P(base, o), tip = P(base - 0.35, o + 0.12), b = P(base, o + 0.3);
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(tip.x, tip.y, b.x, b.y);
      }
      ctx.fill();
      break;
    }
    case 4: {
      // camuflado
      const cols = [shade(app.shortBase, -0.3), acc, shade(acc, -0.35)];
      for (let i = 0; i < 16; i++) {
        const p = P(-0.5 + ((i * 37) % 17) / 10, -1 + ((i * 53) % 21) / 10);
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 2.6 + (i % 3), 1.6 + (i % 2), angleOf(d) + i, 0, Math.PI * 2);
        ctx.fillStyle = rgba(cols[i % 3], 0.85);
        ctx.fill();
      }
      break;
    }
    case 5: {
      // degradê da cor principal para a de destaque
      const a = P(-0.4, 0), b = P(1.1, 0);
      const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
      g.addColorStop(0, rgba(acc, 0));
      g.addColorStop(1, rgba(acc, 0.95));
      ctx.fillStyle = g;
      ctx.fillRect(c.x - 60, c.y - 60, 120, 120);
      break;
    }
    case 6: {
      // listras finas
      ctx.strokeStyle = acc;
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 6; i++) {
        const t = -0.3 + i * 0.25;
        const a = P(t, -1.3), b = P(t, 1.3);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      break;
    }
    case 7: {
      // tribal
      ctx.strokeStyle = acc;
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        const p0 = P(0.05 + i * 0.3, -0.9), p1 = P(0.25 + i * 0.3, 0.1), p2 = P(0.05 + i * 0.3, 0.9);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.quadraticCurveTo(p1.x, p1.y, p2.x, p2.y);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(p1.x, p1.y, 1.4, 0, Math.PI * 2);
        ctx.fillStyle = acc;
        ctx.fill();
      }
      break;
    }
  }
}

function drawShortLeg(ctx: Ctx, sk: Skeleton, app: Appearance, near: boolean, hp: V, kn: V) {
  const W = sk.dims.w;
  const B = sk.dims.belly;
  const s = sk.dims.spine / 50;
  const T = (h: number, o: number) => torsoPoint(sk, h * s, o * W);
  const tH = 0.58; // altura da barra ao longo da coxa
  // Perna do short ancorada na cintura (não no osso): o tecido cai da cintura até o meio da coxa.
  const wf = T(8.6, 12 + B * 1.4);
  const wb = T(8.6, -12.4);
  const pts = [
    wf,
    boneLocal(hp, kn, 0.16, -12.8 * W),
    boneLocal(hp, kn, tH - 0.07, -12.9 * W),
    boneLocal(hp, kn, tH, -12.6 * W),
    boneLocal(hp, kn, tH + 0.015, 0),
    boneLocal(hp, kn, tH, 12 * W),
    boneLocal(hp, kn, tH - 0.07, 12.4 * W),
    boneLocal(hp, kn, 0.2, 13 * W),
    T(-7, -13.8),
    wb,
  ];
  const m = clothMat(app.shortBase, near ? 0 : 0.35);
  const wc = T(8.6, 0);
  const hc = boneLocal(hp, kn, tH, 0);
  fillShaded(ctx, pts, wc, hc, 13 * W, m, false);
  const d = norm(sub(hc, wc));
  const n = perp(d);
  const L = len(sub(hc, wc));
  const P = (t: number, o: number) => add(wc, add(mul(d, t * L), mul(n, o * 12.5 * W)));
  ctx.save();
  pathOf(ctx, pts);
  ctx.clip();
  patternFill(ctx, app, { c: wc, d, n, L, W: 12.5 * W });
  // volume do tecido: sombra atrás, luz na frente, oclusão na virilha
  const g = ctx.createLinearGradient(P(0.5, 1.1).x, P(0.5, 1.1).y, P(0.5, -1.1).x, P(0.5, -1.1).y);
  g.addColorStop(0, "rgba(0,0,0,0.30)");
  g.addColorStop(0.45, "rgba(0,0,0,0.04)");
  g.addColorStop(0.8, "rgba(255,255,255,0.07)");
  g.addColorStop(1, "rgba(0,0,0,0.10)");
  ctx.fillStyle = g;
  ctx.fillRect(wc.x - 70, wc.y - 70, 140, 160);
  // dobras suaves
  const fold = (t0: number, o0: number, t1: number, o1: number, bend: number, a: number) => {
    const p0 = P(t0, o0), p1 = P(t1, o1);
    const mid = add(lerpV(p0, p1, 0.5), mul(n, bend));
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.quadraticCurveTo(mid.x, mid.y, p1.x, p1.y);
    ctx.strokeStyle = `rgba(0,0,0,${a})`;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  };
  fold(0.42, 0.55, 0.97, 0.25, 1.5, 0.22);
  fold(0.6, -0.35, 0.98, -0.5, -1, 0.16);
  fold(0.2, 0.85, 0.55, 0.62, 1, 0.14);
  // logos (só no lado visível)
  if (near) {
    for (const lg of app.logos) {
      const b = brandById(lg.sponsorId);
      if (!b) continue;
      const base = 12 * W * lg.size;
      let p: V | null = null;
      let w = base;
      if (lg.slot === "lateral") p = P(0.48, 0.02);
      else if (lg.slot === "frente") (p = P(0.42, -0.62)), (w = base * 0.66);
      else if (lg.slot === "barra") (p = P(0.86, 0.28)), (w = base * 0.8);
      if (!p) continue;
      drawLogo(ctx, b, p.x, p.y, w, angleOf(mul(n, -1)));
    }
  }
  ctx.restore();
  // barra (friso na cor de destaque) e fenda lateral
  const hf = boneLocal(hp, kn, tH, -12.6 * W);
  const hb = boneLocal(hp, kn, tH, 12 * W);
  const hm = boneLocal(hp, kn, tH + 0.015, 0);
  const inset = mul(d, -1.3);
  ctx.beginPath();
  ctx.moveTo(hf.x + inset.x, hf.y + inset.y);
  ctx.quadraticCurveTo(hm.x + inset.x, hm.y + inset.y, hb.x + inset.x, hb.y + inset.y);
  ctx.strokeStyle = app.shortAccent;
  ctx.lineWidth = 1.9;
  ctx.stroke();
  pathOf(ctx, pts);
  ctx.lineWidth = LW;
  ctx.lineJoin = "round";
  ctx.strokeStyle = m.line;
  ctx.stroke();
  const s1 = boneLocal(hp, kn, tH, -7.5 * W);
  const s2 = boneLocal(hp, kn, tH - 0.13, -7 * W);
  ctx.beginPath();
  ctx.moveTo(s1.x, s1.y);
  ctx.lineTo(s2.x, s2.y);
  ctx.strokeStyle = m.line;
  ctx.lineWidth = 0.8;
  ctx.stroke();
  if (near) drawWaistband(ctx, sk, app, T);
}

function drawWaistband(ctx: Ctx, sk: Skeleton, app: Appearance, T: (h: number, o: number) => V) {
  const W = sk.dims.w;
  const B = sk.dims.belly;
  const band = [T(10.4, 12.1 + B * 1.4), T(10.6, 0), T(10.4, -12.3), T(7.4, -12.5), T(7.6, 0), T(7.4, 12.3 + B * 1.4)];
  ctx.beginPath();
  smoothClosed(ctx, band, 0.35);
  const a = T(10.4, 0), b = T(7.4, 0);
  const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
  g.addColorStop(0, shade(app.shortAccent, 0.18));
  g.addColorStop(1, shade(app.shortAccent, -0.22));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = shade(app.shortAccent, -0.55);
  ctx.lineWidth = 0.6;
  ctx.stroke();
  for (const lg of app.logos) {
    if (lg.slot !== "cos") continue;
    const br = brandById(lg.sponsorId);
    if (!br) continue;
    const p = T(8.9, -1);
    drawLogo(ctx, br, p.x, p.y, 9.5 * W * lg.size, sk.torsoAng, true);
  }
  // cordão
  const k = T(8.2, 10);
  const k2 = T(2.5, 10.6);
  const k3 = T(3.2, 8.4);
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(k.x, k.y);
  ctx.quadraticCurveTo(k.x + 1, k.y + 2, k2.x, k2.y);
  ctx.moveTo(k.x, k.y);
  ctx.quadraticCurveTo(k.x - 0.5, k.y + 2, k3.x, k3.y);
  ctx.stroke();
}

// ---------------------------------------------------------------- tronco
function torsoOutline(sk: Skeleton, app: Appearance): V[] {
  const W = sk.dims.w;
  const B = sk.dims.belly;
  const s = sk.dims.spine / 50;
  const T = (h: number, o: number) => torsoPoint(sk, h * s, o * W);
  const belly = (h: number) => (B > 0 ? B * 2.6 * Math.exp(-((h - 14) ** 2) / 90) : 0);
  const mus = app.body === "musculoso" ? 1 : 0;
  return [
    T(51, 4.6),
    T(47.5, 10 + mus * 0.6),
    T(41.5, 13.6 + mus * 1),
    T(35.5, 13 + mus * 0.6),
    T(29, 11.4 + belly(29)),
    T(19, 10.6 + belly(19)),
    T(9, 11 + belly(9) * 0.8),
    T(1, 11.2),
    T(-6, 6),
    T(-6.5, -6),
    T(0, -12.8),
    T(9, -11.6),
    T(19, -13.2 - mus * 0.5),
    T(28, -15.2 - mus),
    T(39, -15.4 - mus),
    T(47, -11),
    T(52, -4),
  ];
}

export function drawTorso(ctx: Ctx, sk: Skeleton, app: Appearance) {
  const W = sk.dims.w;
  const s = sk.dims.spine / 50;
  const T = (h: number, o: number) => torsoPoint(sk, h * s, o * W);
  const m = skinMat(app);
  const ref = app.role === "referee";
  const pts = torsoOutline(sk, app);

  // pescoço (atrás da cabeça, por cima do tronco)
  drawNeck(ctx, sk, app);

  pathOf(ctx, pts);
  const back = T(30, -14), front = T(30, 12);
  const g = ctx.createLinearGradient(back.x, back.y, front.x, front.y);
  if (ref) {
    const c = clothMat("#16181d");
    g.addColorStop(0, c.shadow);
    g.addColorStop(0.6, c.base);
    g.addColorStop(1, c.light);
  } else {
    g.addColorStop(0, m.shadow);
    g.addColorStop(0.35, m.base);
    g.addColorStop(0.78, m.light);
    g.addColorStop(1, m.base);
  }
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  pathOf(ctx, pts);
  ctx.clip();
  // sombra de cima para baixo (oclusão perto do short)
  const top = T(52, 0), bot = T(-6, 0);
  const g2 = ctx.createLinearGradient(top.x, top.y, bot.x, bot.y);
  g2.addColorStop(0, "rgba(255,255,255,0.08)");
  g2.addColorStop(0.7, "rgba(0,0,0,0)");
  g2.addColorStop(1, "rgba(0,0,0,0.25)");
  ctx.fillStyle = g2;
  ctx.fillRect(Math.min(top.x, bot.x) - 40, Math.min(top.y, bot.y) - 40, 120, 140);

  if (ref) {
    drawRefShirt(ctx, sk, T);
  } else {
    const def = app.body === "pesado" ? 0.45 : app.body === "magro" ? 0.75 : 1;
    const line = (p: V[], a: number, w = 0.75) => {
      ctx.beginPath();
      smoothOpen(ctx, p);
      ctx.strokeStyle = rgba(m.shadow, a * def);
      ctx.lineWidth = w;
      ctx.lineCap = "round";
      ctx.stroke();
    };
    const hl = (p: V[], a: number, w = 1.2) => {
      ctx.beginPath();
      smoothOpen(ctx, p);
      ctx.strokeStyle = rgba(m.light, a * def);
      ctx.lineWidth = w;
      ctx.stroke();
    };
    // peitoral (lado próximo)
    line([T(46.5, -4), T(40, -3.2), T(35.5, 2), T(34.6, 8), T(36, 11.4)], 0.85, 1);
    hl([T(44, -1), T(43, 4), T(41.5, 9.5)], 0.55, 1.6);
    // clavícula
    line([T(47.5, -2), T(48.5, 3), T(48, 7.5)], 0.45);
    // abdômen
    for (const [h, a] of [[29, 0.6], [23.5, 0.55], [18, 0.5]] as const) line([T(h, 5.2), T(h - 0.7, 7.6), T(h, 9.6)], a);
    line([T(33, 7.6), T(20, 7.2), T(11, 7.4)], 0.45, 0.7);
    hl([T(31, 8.6), T(26, 8.8)], 0.35);
    hl([T(21, 8.4), T(16, 8.6)], 0.3);
    // serrátil e oblíquo
    for (const h of [33, 30, 27]) line([T(h, 1), T(h - 1.6, 3.4)], 0.4, 0.65);
    line([T(25, -3), T(17, 0), T(9, 5.6)], 0.4);
    // dorsal
    line([T(41, -9), T(30, -11.4), T(21, -10)], 0.45);
    // umbigo
    const nv = T(12.5, 8.6);
    ctx.beginPath();
    ctx.ellipse(nv.x, nv.y, 0.6, 0.9, sk.torsoAng, 0, Math.PI * 2);
    ctx.fillStyle = rgba(m.line, 0.45);
    ctx.fill();
    // brilho de suor no ombro/peito
    hl([T(47, 1), T(45, 6)], 0.4, 2);
    // tatuagens
    if (app.tattoos.includes("peito")) {
      const c1 = T(41, 4.5);
      ctx.strokeStyle = rgba(INK, 0.72);
      ctx.lineWidth = 0.9;
      // asas
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(c1.x, c1.y);
        const tip = T(43.5 - i * 1.8, -3 + i * 0.6);
        const ctl = T(46 - i, 1.5);
        ctx.quadraticCurveTo(ctl.x, ctl.y, tip.x, tip.y);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(c1.x, c1.y, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = rgba(INK, 0.6);
      ctx.fill();
    }
    if (app.tattoos.includes("costela")) tattooScript(ctx, T(30, -9), T(30, -2), 3);
  }
  ctx.restore();

  pathOf(ctx, pts);
  ctx.lineWidth = LW;
  ctx.strokeStyle = ref ? "#000" : m.line;
  ctx.stroke();

  if (ref) drawRefPants(ctx, sk, T);
  else drawShortHips(ctx, sk, app, T);
}

function drawNeck(ctx: Ctx, sk: Skeleton, app: Appearance) {
  const m = skinMat(app);
  const W = sk.dims.w;
  const s = sk.dims.spine / 50;
  const T = (h: number, o: number) => torsoPoint(sk, h * s, o * W);
  const hu = v(Math.sin(sk.headAng), -Math.cos(sk.headAng));
  const hf = v(Math.cos(sk.headAng), Math.sin(sk.headAng));
  const H = (a: number, b: number) => add(sk.headC, add(mul(hf, a), mul(hu, b)));
  const pts = [T(46, -8.5), T(50.5, -4), H(-5.5, -3), H(-3, 0), H(4, -9), H(6.5, -8), T(51, 5.5), T(48, 7.5)];
  ctx.beginPath();
  smoothClosed(ctx, pts, 0.7);
  const a = T(50, -8), b = T(50, 7);
  const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
  g.addColorStop(0, m.shadow);
  g.addColorStop(0.6, m.base);
  g.addColorStop(1, m.shadow);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = m.line;
  ctx.lineWidth = LW;
  ctx.stroke();
  // esternocleidomastoideo
  ctx.beginPath();
  smoothOpen(ctx, [H(-2, -2), lerpV(H(-2, -2), T(49.5, 4), 0.5), T(49.5, 4)]);
  ctx.strokeStyle = rgba(m.shadow, 0.6);
  ctx.lineWidth = 0.8;
  ctx.stroke();
  // trapézio
  ctx.beginPath();
  smoothClosed(ctx, [T(44, -12.5 - (app.body === "musculoso" ? 1 : 0)), T(49.5, -6.5), H(-4.5, -4), T(52, -2), T(47, -4)], 0.7);
  ctx.fillStyle = m.base;
  ctx.fill();
  ctx.strokeStyle = m.line;
  ctx.stroke();
}

function drawShortHips(ctx: Ctx, sk: Skeleton, app: Appearance, T: (h: number, o: number) => V) {
  const m = clothMat(app.shortBase, 0.15);
  const B = sk.dims.belly;
  const pts = [T(9, 12 + B * 1.4), T(2, 12.6), T(-6, 12), T(-12, 8.4), T(-12.5, -8), T(-6, -14.6), T(2, -14.2), T(9, -12.4)];
  ctx.beginPath();
  smoothClosed(ctx, pts, 0.75);
  const a = T(2, -13), b = T(2, 11);
  const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
  g.addColorStop(0, m.shadow);
  g.addColorStop(0.6, m.base);
  g.addColorStop(1, m.light);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = m.line;
  ctx.lineWidth = LW;
  ctx.stroke();
}

function drawRefShirt(ctx: Ctx, _sk: Skeleton, T: (h: number, o: number) => V) {
  // colarinho e botões
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  smoothOpen(ctx, [T(50, -2), T(47, 3), T(50, 7)]);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  for (const h of [42, 34, 26]) {
    const p = T(h, 9.4);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRefPants(ctx: Ctx, _sk: Skeleton, T: (h: number, o: number) => V) {
  const c = clothMat("#1b1d22");
  ctx.beginPath();
  smoothClosed(ctx, [T(7, 10.4), T(-2, 10.6), T(-10, 7), T(-10, -6), T(-3, -12.6), T(7, -11)], 0.7);
  ctx.fillStyle = c.base;
  ctx.fill();
  ctx.strokeStyle = "#000";
  ctx.lineWidth = LW;
  ctx.stroke();
  const b1 = T(7, 10.4), b2 = T(7, -11);
  ctx.strokeStyle = "#3a3d44";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(b1.x, b1.y);
  ctx.lineTo(b2.x, b2.y);
  ctx.stroke();
}

// ---------------------------------------------------------------- camiseta de entrada
export function drawShirt(ctx: Ctx, sk: Skeleton, app: Appearance) {
  const W = sk.dims.w;
  const s = sk.dims.spine / 50;
  const T = (h: number, o: number) => torsoPoint(sk, h * s, o * W);
  const col = app.walkout.color;
  const m = clothMat(col);
  const hood = app.walkout.kind === "moletom";
  const pts = [T(51.5, 5), T(48, 11), T(40, 13.4), T(26, 12.4), T(12, 12.2), T(3, 12.6), T(2, -13.6), T(14, -13.8), T(28, -15.2), T(41, -15.4), T(49, -10.5), T(53, -4)];
  ctx.beginPath();
  smoothClosed(ctx, pts, 0.8);
  const a = T(30, -15), b = T(30, 13);
  const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
  g.addColorStop(0, m.shadow);
  g.addColorStop(0.6, m.base);
  g.addColorStop(1, m.light);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = m.line;
  ctx.lineWidth = LW;
  ctx.stroke();
  // dobras
  ctx.strokeStyle = rgba("#000000", 0.18);
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  smoothOpen(ctx, [T(35, -8), T(24, -5), T(12, -7)]);
  ctx.stroke();
  // estampa: bandeira e primeiro patrocinador
  ctx.save();
  const fp = T(40, 5);
  ctx.translate(fp.x, fp.y);
  ctx.rotate(sk.torsoAng);
  drawFlag(ctx, app.flag, -3.5, -2.5, 7, 4.6);
  ctx.restore();
  const first = app.logos[0] && brandById(app.logos[0].sponsorId);
  if (first) {
    const lp = T(27, 2);
    drawLogo(ctx, first, lp.x, lp.y, 15 * W, sk.torsoAng);
  }
  if (hood) {
    // capuz caído nas costas
    ctx.beginPath();
    smoothClosed(ctx, [T(53, -2), T(50, -13), T(42, -16.5), T(44, -10), T(49, -5)], 0.8);
    ctx.fillStyle = m.shadow;
    ctx.fill();
    ctx.strokeStyle = m.line;
    ctx.stroke();
  }
}

export function drawSleeve(ctx: Ctx, sk: Skeleton, app: Appearance, near: boolean) {
  const sh = near ? sk.shN : sk.shF;
  const el = near ? sk.elN : sk.elF;
  const W = sk.dims.w;
  const long = app.walkout.kind === "moletom";
  const end = long ? el : lerpV(sh, el, 0.55);
  const pts = limbShape(add(sh, mul(norm(sub(el, sh)), -4 * W)), end, scaleArr([6.4, 7.2, 6.8, 6.2], W), scaleArr([6.8, 7.2, 7.0, 6.4], W), 2, 1);
  fillShaded(ctx, pts, sh, el, 7.5 * W, clothMat(app.walkout.color, near ? 0 : 0.35));
  if (long) {
    const wr = near ? sk.wrN : sk.wrF;
    const pts2 = limbShape(el, lerpV(el, wr, 0.8), scaleArr([6, 5.6, 5.2], W), scaleArr([6, 5.6, 5.2], W), 4, 1);
    fillShaded(ctx, pts2, el, wr, 6.5 * W, clothMat(app.walkout.color, near ? 0.1 : 0.4));
  }
}
