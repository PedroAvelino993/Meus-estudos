// Monta o lutador completo a partir do esqueleto, na ordem de camadas correta.
import type { Appearance } from "./appearance";
import { drawArm, drawLeg, drawShirt, drawSleeve, drawTorso } from "./body";
import { drawHead } from "./head";
import { dimsFor, solve, type Expr, type Pose, type Skeleton } from "./rig";

type Ctx = CanvasRenderingContext2D;

export type Part = "farArm" | "farLeg" | "torso" | "nearLeg" | "head" | "nearArm";
export const DEFAULT_ORDER: Part[] = ["farArm", "farLeg", "torso", "nearLeg", "head", "nearArm"];

export interface FighterView {
  app: Appearance;
  pose: Pose;
  x: number; // posição no mundo (origem = chão entre os pés)
  y: number;
  facing: 1 | -1;
  scale?: number;
  shirt?: boolean;
  expr?: Expr;
  flash?: number; // 0..1 clarão de impacto
}

export function skeletonOf(f: FighterView): Skeleton {
  return solve(f.pose, dimsFor(f.app));
}

/** Aplica a transformação do lutador (posição, escala e lado). */
export function withFighter(ctx: Ctx, f: FighterView, fn: () => void) {
  ctx.save();
  ctx.translate(f.x, f.y);
  const s = f.scale ?? 1;
  ctx.scale(s * f.facing, s);
  fn();
  ctx.restore();
}

export function drawPart(ctx: Ctx, f: FighterView, sk: Skeleton, part: Part) {
  const app = f.app;
  withFighter(ctx, f, () => {
    switch (part) {
      case "farArm":
        drawArm(ctx, sk, app, false);
        if (f.shirt) drawSleeve(ctx, sk, app, false);
        break;
      case "farLeg":
        drawLeg(ctx, sk, app, false);
        break;
      case "torso":
        drawTorso(ctx, sk, app);
        if (f.shirt) drawShirt(ctx, sk, app);
        break;
      case "nearLeg":
        drawLeg(ctx, sk, app, true);
        break;
      case "head":
        drawHead(ctx, sk, app, f.expr);
        break;
      case "nearArm":
        drawArm(ctx, sk, app, true);
        if (f.shirt) drawSleeve(ctx, sk, app, true);
        break;
    }
  });
}

/** Sombra no chão sob o lutador. */
export function drawShadow(ctx: Ctx, f: FighterView, sk: Skeleton, groundY = 0) {
  const s = f.scale ?? 1;
  const minX = Math.min(sk.anN.x, sk.anF.x, sk.hip.x) - 14;
  const maxX = Math.max(sk.anN.x, sk.anF.x, sk.hip.x) + 18;
  const lift = Math.max(0, -Math.max(sk.anN.y, sk.anF.y) - 8);
  const cx = f.x + ((minX + maxX) / 2) * s * f.facing;
  const w = ((maxX - minX) / 2) * s;
  ctx.save();
  ctx.translate(cx, f.y + groundY * s);
  ctx.scale(1, 0.22);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w + 6);
  const a = Math.max(0.12, 0.45 - lift * 0.01);
  g.addColorStop(0, `rgba(0,0,0,${a})`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, w + 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFighter(ctx: Ctx, f: FighterView, order: Part[] = DEFAULT_ORDER, shadow = true) {
  const sk = skeletonOf(f);
  if (shadow) drawShadow(ctx, f, sk);
  for (const p of order) drawPart(ctx, f, sk, p);
  if (f.flash && f.flash > 0) {
    // clarão branco sobre o corpo (impacto)
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = f.flash * 0.35;
    const hx = f.x + sk.headC.x * (f.scale ?? 1) * f.facing;
    const hy = f.y + sk.headC.y * (f.scale ?? 1);
    const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 40 * (f.scale ?? 1));
    g.addColorStop(0, "#ffffff");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(hx - 60, hy - 60, 120, 120);
    ctx.restore();
  }
  return sk;
}

/** Desenha dois lutadores intercalando as camadas (para posições agarradas). */
export function drawPair(ctx: Ctx, a: FighterView, b: FighterView, order: [0 | 1, Part][], shadows = true) {
  const sa = skeletonOf(a), sb = skeletonOf(b);
  if (shadows) {
    drawShadow(ctx, a, sa);
    drawShadow(ctx, b, sb);
  }
  for (const [who, part] of order) drawPart(ctx, who === 0 ? a : b, who === 0 ? sa : sb, part);
  return [sa, sb] as const;
}
