// Desenha um lutador (ou dupla) num canvas transparente: retrato, prévia da criação e ilustrações.
import { useEffect, useRef } from "react";
import { DEFAULT_APPEARANCE, type Appearance } from "../art/appearance";
import { DUOS, type DuoName } from "../art/duo";
import { drawFighter, drawPair } from "../art/fighter";
import { POSES, type PoseName } from "../art/poses";
import { dimsFor, type Pose } from "../art/rig";
import { livePose } from "../fight/anim";

export type Prop = "barra" | "corda" | "saco" | "video" | "gelo";

export const PARTNER: Appearance = {
  ...DEFAULT_APPEARANCE,
  skin: 5,
  hair: 0,
  beard: 2,
  face: 4,
  shortBase: "#2e3648",
  shortAccent: "#9aa0a6",
  shortPattern: 0,
  gloves: "#1f4fb8",
};

interface Props {
  app: Appearance;
  pose?: PoseName | Pose;
  duo?: DuoName;
  duoK?: number;
  partner?: Appearance;
  prop?: Prop;
  facing?: 1 | -1;
  /** 1 = corpo inteiro; >1 aproxima (ex.: 1.8 = meio corpo). */
  zoom?: number;
  /** deslocamento vertical do foco (0 = pés no chão, 1 = cabeça). */
  focus?: number;
  animate?: boolean;
  shirt?: boolean;
  className?: string;
  style?: React.CSSProperties;
  shadow?: boolean;
  /** Cor do brilho de fundo (opcional). */
  glow?: string;
}

const BODY_H = 196;

export default function FighterCanvas({ app, pose = "guarda", duo, duoK = 0.6, partner = PARTNER, prop, facing = 1, zoom = 1, focus = 0, animate = false, shirt = false, className, style, shadow = true, glow }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const args = useRef({ app, pose, duo, duoK, partner, prop, facing, zoom, focus, shirt, shadow, glow });
  args.current = { app, pose, duo, duoK, partner, prop, facing, zoom, focus, shirt, shadow, glow };

  useEffect(() => {
    let raf = 0;
    let alive = true;
    const t0 = performance.now();
    const draw = (time: number) => {
      const c = ref.current;
      if (!c || !alive) return;
      const a = args.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = c.clientWidth, h = c.clientHeight;
      if (!w || !h) return;
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      const ctx = c.getContext("2d")!;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (a.glow) {
        const g = ctx.createRadialGradient(w / 2, h * 0.55, 0, w / 2, h * 0.55, Math.max(w, h) * 0.6);
        g.addColorStop(0, a.glow);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
      const sc = (h * 0.9 * a.zoom) / (BODY_H * (a.app.height || 1));
      const baseY = h * 0.95 + a.focus * BODY_H * sc * 0.9;
      if (a.duo) {
        const dA = dimsFor(a.app), dB = dimsFor(a.partner);
        const d = DUOS[a.duo](dA, dB, a.duoK);
        const ground = d.a.hip.y > -60 || d.b.hip.y > -60;
        const s2 = sc * (ground ? 0.95 : 0.82);
        const span = Math.abs(d.bx) * s2;
        const x0 = w / 2 - (a.facing * span) / 2;
        const y = ground ? h * 0.86 : baseY;
        drawPair(ctx, { app: a.app, pose: d.a, x: x0, y, facing: a.facing, scale: s2 }, { app: a.partner, pose: d.b, x: x0 + a.facing * d.bx * s2, y, facing: (d.same ? a.facing : -a.facing) as 1 | -1, scale: s2 }, d.order, a.shadow);
      } else {
        let p: Pose = typeof a.pose === "string" ? POSES[a.pose] ?? POSES.guarda : a.pose;
        if (animate) p = livePose(p, (time - t0) / 1000, 1.7, 0, 0, 0, 1);
        const x = w / 2 + (a.prop === "saco" ? -a.facing * w * 0.12 : 0);
        if (a.prop) drawPropBack(ctx, a.prop, x, baseY, sc, a.facing, w, (time - t0) / 1000);
        drawFighter(ctx, { app: a.app, pose: p, x, y: baseY, facing: a.facing, scale: sc, shirt: a.shirt }, undefined, a.shadow);
        if (a.prop) drawPropFront(ctx, a.prop, x, baseY, sc, a.facing, (time - t0) / 1000);
      }
      if (animate) raf = requestAnimationFrame(draw);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    };
    document.fonts?.ready.then(start);
    start();
    const ro = new ResizeObserver(start);
    if (ref.current) ro.observe(ref.current);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [animate, app, pose, duo, duoK, partner, prop, facing, zoom, focus, shirt, shadow, glow]);

  return <canvas ref={ref} className={className} style={{ width: "100%", height: "100%", display: "block", ...style }} />;
}

// ------------------------------------------------------------------ objetos das ilustrações de treino
type Ctx = CanvasRenderingContext2D;

function drawPropBack(ctx: Ctx, prop: Prop, x: number, y: number, s: number, f: number, w: number, t: number) {
  ctx.save();
  if (prop === "saco") {
    // saco de pancada pendurado à frente do lutador
    const bx = x + f * 62 * s;
    const sway = Math.sin(t * 2) * 2 * s;
    ctx.strokeStyle = "#555";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx, 0);
    ctx.lineTo(bx + sway, y - 196 * s);
    ctx.stroke();
    const g = ctx.createLinearGradient(bx - 22 * s, 0, bx + 22 * s, 0);
    g.addColorStop(0, "#5a0d0d");
    g.addColorStop(0.45, "#b3201f");
    g.addColorStop(1, "#3b0707");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(bx - 22 * s + sway, y - 196 * s, 44 * s, 132 * s, 14 * s);
    ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.fillRect(bx - 22 * s + sway, y - 170 * s, 44 * s, 6 * s);
    ctx.fillRect(bx - 22 * s + sway, y - 98 * s, 44 * s, 6 * s);
    ctx.fillStyle = "#f4f4f4";
    ctx.font = `${12 * s}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("MMA", bx + sway, y - 128 * s);
  } else if (prop === "video") {
    // TV com a luta do adversário
    const tx = x + f * 70 * s, ty = y - 150 * s;
    ctx.fillStyle = "#0b0d12";
    ctx.beginPath();
    ctx.roundRect(tx - 46 * s, ty - 30 * s, 92 * s, 62 * s, 6 * s);
    ctx.fill();
    const g = ctx.createLinearGradient(0, ty - 26 * s, 0, ty + 28 * s);
    g.addColorStop(0, "#1f5fbf");
    g.addColorStop(1, "#0a1a33");
    ctx.fillStyle = g;
    ctx.fillRect(tx - 42 * s, ty - 26 * s, 84 * s, 54 * s);
    ctx.fillStyle = "rgba(255,255,255,.85)";
    ctx.beginPath();
    ctx.ellipse(tx, ty + 18 * s, 30 * s, 6 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e62929";
    ctx.fillRect(tx - 10 * s, ty - 8 * s, 6 * s, 22 * s);
    ctx.fillStyle = "#111";
    ctx.fillRect(tx + 4 * s, ty - 6 * s, 6 * s, 20 * s);
    ctx.fillStyle = "#e62929";
    ctx.beginPath();
    ctx.arc(tx + 34 * s, ty - 18 * s, 3 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (prop === "gelo") {
    // maca de fisioterapia
    ctx.fillStyle = "#1c2230";
    ctx.fillRect(x - 70 * s, y - 44 * s, 140 * s, 10 * s);
    ctx.fillStyle = "#11141c";
    ctx.fillRect(x - 62 * s, y - 34 * s, 6 * s, 34 * s);
    ctx.fillRect(x + 56 * s, y - 34 * s, 6 * s, 34 * s);
  }
  void w;
  ctx.restore();
}

function drawPropFront(ctx: Ctx, prop: Prop, x: number, y: number, s: number, f: number, t: number) {
  ctx.save();
  if (prop === "barra") {
    // barra com anilhas acima da cabeça
    const by = y - 236 * s;
    ctx.fillStyle = "#c0c4cc";
    ctx.fillRect(x - 78 * s, by - 2 * s, 156 * s, 4 * s);
    for (const sx of [-1, 1]) {
      ctx.fillStyle = "#141414";
      ctx.beginPath();
      ctx.roundRect(x + sx * 62 * s - 6 * s, by - 24 * s, 12 * s, 48 * s, 3 * s);
      ctx.fill();
      ctx.fillStyle = "#c8102e";
      ctx.beginPath();
      ctx.roundRect(x + sx * 72 * s - 4 * s, by - 18 * s, 8 * s, 36 * s, 2 * s);
      ctx.fill();
    }
  } else if (prop === "corda") {
    // corda girando
    const a = t * 7;
    const ry = 112 * s * Math.cos(a), cy = y - 96 * s;
    ctx.strokeStyle = "rgba(240,240,240,.85)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(x + f * 4 * s, cy, 30 * s, Math.abs(ry), 0, ry > 0 ? 0 : Math.PI, ry > 0 ? Math.PI : Math.PI * 2);
    ctx.stroke();
  } else if (prop === "gelo") {
    ctx.fillStyle = "rgba(160,220,255,.9)";
    ctx.beginPath();
    ctx.roundRect(x + f * 6 * s - 9 * s, y - 128 * s, 18 * s, 12 * s, 3 * s);
    ctx.fill();
  }
  ctx.restore();
}
