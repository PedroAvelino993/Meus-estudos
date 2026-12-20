// Cabeça em vista 3/4 (virada para a direita): rosto, expressões, cabelos, barbas e orelhas.
import { HAIR_COLORS, SKIN_TONES, type Appearance } from "./appearance";
import type { Expr, Skeleton } from "./rig";
import { mix, rgba, shade, smoothClosed, smoothOpen, v, type V } from "./geom";
import { LW } from "./body";

type Ctx = CanvasRenderingContext2D;

interface FaceGeo {
  outline: V[];
  jaw: V;
  chin: V;
}

function faceGeo(app: Appearance): FaceGeo {
  const f = app.face;
  // ajustes por formato de rosto
  const jawBack = [-1.6, -2.4, -0.8, -1.2, -2.8][f] ?? -1.6;
  const jawY = [8.6, 9.8, 8.0, 9.6, 9.4][f] ?? 8.6;
  const chinY = [12.6, 12.8, 12.0, 13.8, 12.6][f] ?? 12.6;
  const chinX = [7.4, 7.9, 7.0, 7.2, 8.0][f] ?? 7.4;
  const chinFront = [9.8, 10.2, 9.4, 9.8, 10.3][f] ?? 9.8;
  const cheek = f === 2 ? 0.6 : f === 3 ? -0.4 : 0;
  const n = app.nose;
  const noseTip = [v(12.1, 1.0), v(11.9, 1.5), v(12.4, 1.7), v(11.7, 1.3), v(11.2, 1.0)][n] ?? v(12, 1);
  const bridge = [v(9.9, -1.2), v(10.0, -1.0), v(10.9, -1.0), v(10.6, -1.6), v(9.7, -1.4)][n] ?? v(9.9, -1.2);
  const noseBase = [v(9.6, 2.8), v(9.9, 3.1), v(9.7, 3.0), v(9.6, 2.9), v(9.4, 2.6)][n] ?? v(9.6, 2.8);
  const outline = [
    v(-1, -14.3),
    v(5.6, -12.4),
    v(8.5, -8.6),
    v(9.7, -5.2),
    v(9.1, -3.8),
    bridge,
    noseTip,
    noseBase,
    v(10.0, 4.6),
    v(9.4, 6.0),
    v(9.95, 7.0),
    v(9.2, 8.4),
    v(chinFront, chinY - 2),
    v(chinX, chinY),
    v(3.2, chinY - 0.9 + cheek * 0.3),
    v(jawBack, jawY),
    v(-6.8, 5),
    v(-10.8, -2.5),
    v(-8.7, -10.6),
  ];
  return { outline, jaw: v(jawBack, jawY), chin: v(chinX, chinY) };
}

function eyeShape(ctx: Ctx, cx: number, cy: number, w: number, h: number, open: number) {
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, cy);
  ctx.quadraticCurveTo(cx, cy - h * open, cx + w / 2, cy - h * 0.1);
  ctx.quadraticCurveTo(cx, cy + h * 0.55 * open, cx - w / 2, cy);
  ctx.closePath();
}

const HAIR_REGION: V[] = [
  v(6.9, -10.8),
  v(4.4, -7.8),
  v(1.8, -6.8),
  v(0.9, -3.4),
  v(0.5, 0.6),
  v(-1.4, -1.4),
  v(-2.6, -4.6),
  v(-5.4, -3.4),
  v(-6.4, 2.4),
  v(-7.4, 4.2),
  v(-11.1, -2.4),
  v(-9.0, -11.1),
  v(-1, -14.7),
  v(5.7, -12.8),
];

function grow(pts: V[], k: number, cx = -1, cy = -4): V[] {
  return pts.map((p) => v(cx + (p.x - cx) * k, cy + (p.y - cy) * k));
}

function texture(ctx: Ctx, color: string, region: V[], kind: "fino" | "cacho" | "pontos", alpha = 0.5) {
  ctx.save();
  ctx.beginPath();
  smoothClosed(ctx, region, 0.8);
  ctx.clip();
  ctx.strokeStyle = rgba(color, alpha);
  ctx.fillStyle = rgba(color, alpha);
  if (kind === "cacho") {
    ctx.lineWidth = 0.55;
    for (let i = 0; i < 46; i++) {
      const x = -13 + ((i * 37) % 26), y = -19 + ((i * 53) % 24);
      ctx.beginPath();
      ctx.arc(x, y, 1.1, i, i + 4.2);
      ctx.stroke();
    }
  } else if (kind === "pontos") {
    for (let i = 0; i < 90; i++) {
      const x = -12 + ((i * 29) % 24) + (i % 3) * 0.3, y = -16 + ((i * 41) % 22);
      ctx.fillRect(x, y, 0.35, 0.35);
    }
  } else {
    ctx.lineWidth = 0.4;
    for (let i = 0; i < 22; i++) {
      const y = -16 + i * 1.0;
      ctx.beginPath();
      ctx.moveTo(-12, y + 3);
      ctx.quadraticCurveTo(-2, y - 1.5, 10, y + 1);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function hairBack(ctx: Ctx, app: Appearance, col: string) {
  const line = shade(col, -0.55);
  if (app.hair === 6) {
    // coque samurai
    ctx.beginPath();
    ctx.ellipse(-8.2, -13.2, 3.4, 2.9, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = line;
    ctx.lineWidth = LW;
    ctx.stroke();
  } else if (app.hair === 11) {
    // rabo de cavalo
    ctx.beginPath();
    smoothClosed(ctx, [v(-9.5, -6), v(-14, -2), v(-16.5, 6), v(-15.5, 13), v(-13.2, 7), v(-11, 0)], 0.8);
    ctx.fillStyle = shade(col, -0.1);
    ctx.fill();
    ctx.strokeStyle = line;
    ctx.lineWidth = LW;
    ctx.stroke();
  }
}

function hairFront(ctx: Ctx, app: Appearance, col: string, skinBase: string) {
  const line = shade(col, -0.55);
  const fill = (pts: V[], c: string | CanvasGradient, t = 0.8, stroke = true) => {
    ctx.beginPath();
    smoothClosed(ctx, pts, t);
    ctx.fillStyle = c;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = line;
      ctx.lineWidth = LW;
      ctx.stroke();
    }
  };
  const fade = (pts: V[]) => {
    const g = ctx.createLinearGradient(0, -14, 0, 2);
    g.addColorStop(0, rgba(col, 0.95));
    g.addColorStop(0.55, rgba(col, 0.55));
    g.addColorStop(1, rgba(col, 0.12));
    fill(pts, g, 0.8, false);
  };
  switch (app.hair) {
    case 0: // raspado
      fill(HAIR_REGION, rgba(mix(col, skinBase, 0.55), 0.55), 0.8, false);
      texture(ctx, col, HAIR_REGION, "pontos", 0.5);
      break;
    case 1: // máquina 1
      fill(HAIR_REGION, rgba(col, 0.82), 0.8, false);
      texture(ctx, shade(col, 0.3), HAIR_REGION, "pontos", 0.35);
      break;
    case 2: {
      // degradê com topete
      fade(HAIR_REGION);
      const top = [v(7.2, -10.6), v(8.2, -13.6), v(4, -17.2), v(-3, -17.4), v(-8.6, -13), v(-7.4, -9.6), v(-2, -11.8), v(3.5, -10.6)];
      fill(top, col);
      texture(ctx, shade(col, 0.35), top, "fino", 0.4);
      break;
    }
    case 3: {
      // militar
      fade(HAIR_REGION);
      fill([v(6.9, -10.6), v(6.4, -14.2), v(-1, -16), v(-8.4, -13.2), v(-9.4, -10), v(-3, -12.2), v(3, -11.2)], col);
      break;
    }
    case 4: {
      // cacheado curto
      const reg = [v(7.2, -10.4), v(9, -14.6), v(4.6, -18.4), v(-2, -19), v(-8.4, -16.4), v(-11.6, -11.4), v(-11.6, -5.6), v(-7.4, -4.6), v(-5.4, -8.6), v(-1.4, -7.2), v(2, -7.4), v(4.4, -8)];
      fill(reg, col);
      texture(ctx, shade(col, 0.4), reg, "cacho", 0.55);
      fill(HAIR_REGION.slice(0, 6), rgba(col, 0.5), 0.8, false);
      break;
    }
    case 5: {
      // tranças nagô
      fill(HAIR_REGION, rgba(col, 0.9), 0.8, false);
      ctx.save();
      ctx.beginPath();
      smoothClosed(ctx, grow(HAIR_REGION, 1.05), 0.8);
      ctx.clip();
      for (let i = 0; i < 6; i++) {
        const y0 = -14 + i * 2.6;
        ctx.beginPath();
        ctx.moveTo(8, y0 + 3);
        ctx.quadraticCurveTo(-1, y0 - 2.5, -12, y0 + 6);
        ctx.strokeStyle = shade(col, 0.35);
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.strokeStyle = shade(col, -0.4);
        ctx.lineWidth = 0.4;
        ctx.setLineDash([0.9, 0.9]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
      break;
    }
    case 6:
    case 10:
    case 11: {
      // penteado para trás / coque / rabo
      const reg = [v(7.2, -10.6), v(7.8, -13.4), v(2, -16.4), v(-5.8, -15.2), v(-10.8, -10.4), v(-11.6, -3.6), v(-7.6, 3.6), v(-5.8, -3), v(-2.6, -4.6), v(-1.4, -1.2), v(0.6, -3.4), v(1.8, -6.8), v(4.4, -7.8)];
      const g = ctx.createLinearGradient(6, -16, -10, -4);
      g.addColorStop(0, shade(col, 0.2));
      g.addColorStop(1, shade(col, -0.25));
      fill(reg, g);
      ctx.save();
      ctx.beginPath();
      smoothClosed(ctx, reg, 0.8);
      ctx.clip();
      ctx.strokeStyle = rgba(shade(col, 0.45), 0.5);
      ctx.lineWidth = 0.45;
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.moveTo(7, -11.5 + i * 0.9);
        ctx.quadraticCurveTo(-2, -16 + i * 1.4, -11, -6 + i * 1.2);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case 7: {
      // moicano
      fill(HAIR_REGION, rgba(mix(col, skinBase, 0.6), 0.45), 0.8, false);
      const strip: V[] = [v(6.4, -11.4)];
      for (let i = 0; i <= 6; i++) {
        const t = i / 6;
        const a = Math.PI * (0.92 - t * 0.85);
        strip.push(v(-1.6 + Math.cos(a) * 17.5, -3.5 - Math.sin(a) * 17.5));
        if (i < 6) strip.push(v(-1.6 + Math.cos(a - 0.07) * 13.4, -3.5 - Math.sin(a - 0.07) * 13.4));
      }
      strip.push(v(-10.4, -6), v(-8, -9), v(-1, -12.6), v(4.8, -10.6));
      ctx.beginPath();
      strip.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = line;
      ctx.lineWidth = LW;
      ctx.stroke();
      break;
    }
    case 8: {
      // careca: brilho
      ctx.beginPath();
      ctx.ellipse(1, -11.5, 4.5, 1.6, -0.25, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fill();
      break;
    }
    case 9: {
      // black power curto
      const reg = [v(7.2, -10.2), v(9.8, -14.8), v(6, -19.6), v(-2, -21.2), v(-9.6, -18.4), v(-13.4, -12), v(-13.2, -4), v(-9.6, 1.6), v(-6.8, -2.6), v(-5, -4.4), v(-2.4, -4.6), v(-1.4, -1.2), v(0.6, -3.4), v(1.8, -6.8), v(4.4, -7.8)];
      fill(reg, col);
      texture(ctx, shade(col, 0.35), reg, "cacho", 0.45);
      break;
    }
  }
}

function beard(ctx: Ctx, app: Appearance, geo: FaceGeo, col: string) {
  const b = app.beard;
  if (!b) return;
  const { jaw, chin } = geo;
  const ext = b === 3 ? 1.3 : b === 5 ? 2.2 : 0.35;
  const longChin = b === 5 ? 4.2 : b === 3 ? 1.4 : 0;
  let reg: V[];
  if (b === 4) {
    // cavanhaque
    reg = [v(8.2, 4.2), v(10.2, 4.8), v(10.6, 8.6), v(10.4, 11.2 + longChin), v(7.6, chin.y + 1), v(5.6, 11.2), v(6.4, 8.4), v(7.4, 6.6)];
  } else if (b === 6) {
    // costeleta e queixo (fina)
    reg = [v(0.9, -3.2), v(0.9, 1.2), v(3.6, 7.6), v(7.6, 10.6), v(10.2, 10.4), v(10.4, 11.4), v(7.6, chin.y + 0.7), v(3, chin.y - 0.2), v(jaw.x - 0.4, jaw.y + 0.4), v(-1.1, 1)];
  } else {
    reg = [
      v(0.9, -3.0),
      v(1.6, 0.8),
      v(4.2, 3.0),
      v(7.8, 3.6),
      v(10.3, 4.8),
      v(10.4 + ext * 0.5, 8.6),
      v(10.4 + ext, 11 + longChin * 0.5),
      v(chin.x + 0.4, chin.y + ext + longChin),
      v(3, chin.y - 0.4 + ext * 0.7),
      v(jaw.x - ext * 0.5, jaw.y + ext * 0.4),
      v(-1.3, 2),
    ];
  }
  ctx.beginPath();
  smoothClosed(ctx, reg, 0.8);
  if (b === 1) {
    ctx.fillStyle = rgba(col, 0.3);
    ctx.fill();
    texture(ctx, col, reg, "pontos", 0.55);
    return;
  }
  const g = ctx.createLinearGradient(0, 0, 10, 12);
  g.addColorStop(0, shade(col, -0.15));
  g.addColorStop(1, shade(col, 0.1));
  ctx.fillStyle = g;
  ctx.globalAlpha = b === 2 ? 0.92 : 1;
  ctx.fill();
  ctx.globalAlpha = 1;
  texture(ctx, shade(col, 0.4), reg, "fino", 0.3);
  ctx.strokeStyle = rgba(shade(col, -0.6), 0.7);
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  smoothClosed(ctx, reg, 0.8);
  ctx.stroke();
}

function mustache(ctx: Ctx, app: Appearance, col: string) {
  const m = app.mustache;
  if (!m) return;
  ctx.beginPath();
  if (m === 1) smoothClosed(ctx, [v(7.4, 4.2), v(10.2, 3.9), v(10.4, 4.6), v(7.6, 4.9)], 0.6);
  else if (m === 2) smoothClosed(ctx, [v(6.8, 4.6), v(8.6, 3.3), v(10.5, 3.6), v(10.6, 5.0), v(8.4, 5.4)], 0.7);
  else smoothClosed(ctx, [v(6.8, 4.6), v(8.6, 3.3), v(10.5, 3.6), v(10.6, 5.0), v(9.6, 5.6), v(9.4, 9.2), v(8.4, 9.2), v(8.2, 5.6)], 0.6);
  ctx.fillStyle = shade(col, -0.05);
  ctx.fill();
  ctx.strokeStyle = rgba(shade(col, -0.6), 0.6);
  ctx.lineWidth = 0.45;
  ctx.stroke();
}

function ear(ctx: Ctx, app: Appearance, base: string, shadow: string, line: string) {
  ctx.beginPath();
  if (app.cauliflower) smoothClosed(ctx, [v(-2.4, -4.4), v(-4.6, -5.0), v(-6.0, -2.2), v(-5.4, 1.2), v(-4.0, 3.6), v(-2.4, 2.4), v(-2.0, -1)], 0.9);
  else smoothClosed(ctx, [v(-2.6, -4.2), v(-4.8, -4.6), v(-5.8, -1.8), v(-5.0, 1.6), v(-3.6, 3.8), v(-2.4, 2.6), v(-2.2, -1)], 0.8);
  ctx.fillStyle = base;
  ctx.fill();
  ctx.strokeStyle = line;
  ctx.lineWidth = LW * 0.9;
  ctx.stroke();
  ctx.beginPath();
  smoothOpen(ctx, [v(-3.2, -3.0), v(-4.6, -1.6), v(-4.0, 1.2), v(-3.2, 2.0)]);
  ctx.strokeStyle = shadow;
  ctx.lineWidth = 0.7;
  ctx.stroke();
}

export function drawHead(ctx: Ctx, sk: Skeleton, app: Appearance, exprOverride?: Expr) {
  const tone = SKIN_TONES[app.skin] ?? SKIN_TONES[3];
  const expr = exprOverride ?? sk.expr;
  const geo = faceGeo(app);
  const hairCol = HAIR_COLORS[app.hairColor] ?? HAIR_COLORS[0];
  const beardCol = HAIR_COLORS[app.beardColor] ?? hairCol;
  const ref = app.role === "referee";

  ctx.save();
  ctx.translate(sk.headC.x, sk.headC.y);
  ctx.rotate(sk.headAng);

  hairBack(ctx, app, hairCol);

  // pele da cabeça
  ctx.beginPath();
  smoothClosed(ctx, geo.outline, 0.85);
  const g = ctx.createLinearGradient(-11, -6, 11, 2);
  g.addColorStop(0, tone.shadow);
  g.addColorStop(0.45, tone.base);
  g.addColorStop(0.8, tone.light);
  g.addColorStop(1, tone.base);
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  smoothClosed(ctx, geo.outline, 0.85);
  ctx.clip();
  // sombra sob o maxilar e na bochecha
  const jg = ctx.createLinearGradient(0, 6, 0, 14);
  jg.addColorStop(0, "rgba(0,0,0,0)");
  jg.addColorStop(1, rgba(tone.deep, 0.35));
  ctx.fillStyle = jg;
  ctx.fillRect(-12, 4, 24, 12);
  ctx.beginPath();
  smoothOpen(ctx, [v(1.4, 0.2), v(4.4, 2.8), v(7.6, 3.4)]);
  ctx.strokeStyle = rgba(tone.shadow, 0.6);
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // maçã do rosto (luz)
  ctx.beginPath();
  ctx.ellipse(6.4, -0.6, 2.6, 1.3, -0.25, 0, Math.PI * 2);
  ctx.fillStyle = rgba(tone.light, 0.45);
  ctx.fill();
  // órbita (sombra)
  ctx.beginPath();
  ctx.ellipse(5.4, -3.2, 3.6, 2.2, 0, 0, Math.PI * 2);
  ctx.fillStyle = rgba(tone.shadow, app.eyes === 1 ? 0.55 : 0.32);
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  smoothClosed(ctx, geo.outline, 0.85);
  ctx.strokeStyle = tone.deep;
  ctx.lineWidth = LW;
  ctx.stroke();

  // barba (antes da boca)
  beard(ctx, app, geo, beardCol);

  // olhos
  const eyeW = [3.9, 3.4, 4.3, 3.8][app.eyes] ?? 3.9;
  const eyeH = [1.7, 1.35, 2.0, 1.15][app.eyes] ?? 1.7;
  let open = 1;
  if (expr === "dor") open = 0.35;
  if (expr === "feliz") open = 0.6;
  if (expr === "cansado") open = 0.55;
  const closed = expr === "apagado";
  const drawEye = (cx: number, cy: number, w: number, h: number, irisX: number) => {
    if (closed) {
      ctx.beginPath();
      ctx.moveTo(cx - w / 2, cy - 0.1);
      ctx.quadraticCurveTo(cx, cy + h * 0.5, cx + w / 2, cy - 0.2);
      ctx.strokeStyle = tone.deep;
      ctx.lineWidth = 0.7;
      ctx.stroke();
      return;
    }
    eyeShape(ctx, cx, cy, w, h, open);
    ctx.fillStyle = "#f4efe8";
    ctx.fill();
    ctx.save();
    eyeShape(ctx, cx, cy, w, h, open);
    ctx.clip();
    ctx.beginPath();
    ctx.arc(cx + irisX, cy - h * 0.12, h * 0.62, 0, Math.PI * 2);
    ctx.fillStyle = "#3b2a1e";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + irisX, cy - h * 0.12, h * 0.3, 0, Math.PI * 2);
    ctx.fillStyle = "#0d0907";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + irisX + 0.3, cy - h * 0.35, h * 0.16, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fill();
    ctx.restore();
    // pálpebra superior
    ctx.beginPath();
    ctx.moveTo(cx - w / 2 - 0.2, cy + 0.05);
    ctx.quadraticCurveTo(cx, cy - h * open - 0.25, cx + w / 2 + 0.1, cy - h * 0.1);
    ctx.strokeStyle = "#1a120d";
    ctx.lineWidth = 0.75;
    ctx.stroke();
  };
  drawEye(5.0, -3.3, eyeW, eyeH, 0.6);
  drawEye(9.05, -3.45, eyeW * 0.38, eyeH * 0.9, 0.1);

  // sobrancelhas
  let inner = 0; // + abaixa a ponta interna (bravo)
  if (expr === "foco") inner = 0.6;
  if (expr === "grito") inner = 1.3;
  if (expr === "dor") inner = -0.9;
  if (expr === "feliz") inner = -0.5;
  if (expr === "cansado") inner = -0.4;
  const bw = [1.0, 1.45, 0.65, 1.0][app.brows] ?? 1;
  const browCol = ref ? "#2a221c" : shade(hairCol, -0.1);
  ctx.strokeStyle = browCol;
  ctx.lineCap = "round";
  ctx.lineWidth = 1.1 * bw;
  ctx.beginPath();
  ctx.moveTo(2.6, -5.5);
  ctx.quadraticCurveTo(5, -6.8, 7.6, -6.0 + inner);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8.7, -6.0 + inner * 0.8);
  ctx.lineTo(9.7, -5.7);
  ctx.lineWidth = 0.9 * bw;
  ctx.stroke();
  if (app.brows === 3) {
    ctx.strokeStyle = tone.light;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(5.2, -7.0);
    ctx.lineTo(5.9, -5.2);
    ctx.stroke();
  }

  // nariz: asa e narina
  ctx.strokeStyle = rgba(tone.deep, 0.8);
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  smoothOpen(ctx, [v(9.4, 0.6), v(8.6, 1.8), v(9.3, 2.7), v(10.3, 2.5)]);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(10.4, 2.3, 0.6, 0.3, 0.3, 0, Math.PI * 2);
  ctx.fillStyle = rgba(tone.deep, 0.55);
  ctx.fill();
  // linha do sulco nasolabial
  ctx.strokeStyle = rgba(tone.shadow, 0.7);
  ctx.beginPath();
  smoothOpen(ctx, [v(8.6, 2.8), v(8.0, 4.4), v(8.2, 6.0)]);
  ctx.stroke();

  // boca
  const lip = tone.lip;
  if (expr === "grito" || expr === "dor" || expr === "cansado") {
    const h = expr === "grito" ? 2.6 : expr === "dor" ? 1.6 : 1.3;
    ctx.beginPath();
    smoothClosed(ctx, [v(6.8, 5.8), v(9.6, 5.0), v(10.0, 5.8 + h * 0.6), v(8.6, 6.0 + h), v(7.0, 6.3 + h * 0.5)], 0.7);
    ctx.fillStyle = "#2a0d0c";
    ctx.fill();
    // protetor bucal
    ctx.beginPath();
    smoothOpen(ctx, [v(7.4, 6.0), v(8.8, 5.6), v(9.7, 5.8)]);
    ctx.strokeStyle = app.shortAccent;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  } else if (expr === "feliz") {
    ctx.beginPath();
    smoothOpen(ctx, [v(6.4, 5.4), v(8.2, 6.6), v(9.7, 5.7)]);
    ctx.strokeStyle = shade(lip, -0.35);
    ctx.lineWidth = 0.75;
    ctx.stroke();
  } else {
    ctx.beginPath();
    smoothOpen(ctx, [v(6.9, 6.1), v(8.3, 6.0), v(9.5, 6.05)]);
    ctx.strokeStyle = shade(lip, -0.45);
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.beginPath();
    smoothOpen(ctx, [v(8.0, 6.9), v(9.2, 6.8)]);
    ctx.strokeStyle = rgba(lip, 0.8);
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  mustache(ctx, app, beardCol);
  if (!ref) hairFront(ctx, app, hairCol, tone.base);
  else hairFront(ctx, { ...app, hair: 1 }, "#2a2420", tone.base);
  // orelha por cima do cabelo curto (escondida por cabelos volumosos)
  if (![9, 11].includes(app.hair)) ear(ctx, app, tone.base, tone.shadow, tone.deep);

  // gotas de suor
  if (expr === "cansado" || expr === "dor") {
    ctx.fillStyle = "rgba(220,240,255,0.8)";
    ctx.beginPath();
    ctx.ellipse(2, -9, 0.5, 0.9, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
