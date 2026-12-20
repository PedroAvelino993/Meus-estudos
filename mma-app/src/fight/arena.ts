// Octógono 2D em perspectiva: torcida, luzes, lona com logos, grade (fundo e frente), árbitro,
// lutadores, partículas de impacto e câmera que acompanha a luta.
import { DEFAULT_APPEARANCE, type Appearance } from "../art/appearance";
import { drawFighter, drawPair, drawShadow, skeletonOf, type FighterView } from "../art/fighter";
import { clamp, lerp } from "../art/geom";
import { BRANDS, drawLogo, LOGO_FONT } from "../art/logos";
import type { Frame } from "./anim";

type Ctx = CanvasRenderingContext2D;

export interface OrgStyle {
  name: string; // ex.: "ZENITH FC"
  color: string; // cor principal (lona, grade)
  accent: string;
  tier: number; // 0 regional … 3 liga principal
}

export const SZ = 0.47; // achatamento do piso (câmera elevada)
export const CY = 0.9; // achatamento da altura
export const R = 300; // raio do octógono
const FENCE_H = 165;

export const REF_APP: Appearance = {
  ...DEFAULT_APPEARANCE,
  role: "referee",
  skin: 2,
  hair: 3,
  hairColor: 8,
  beard: 0,
  body: "atletico",
  height: 0.98,
  bulk: 0.95,
  gloves: "#3a6fd8",
};

export interface Camera {
  x: number;
  y: number;
  z: number; // pixels por unidade
  shake: number;
  sx: number;
  sy: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  kind: "suor" | "faisca" | "poeira" | "anel";
  size: number;
}

function rnd(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class Arena {
  crowd: HTMLCanvasElement;
  floor: HTMLCanvasElement;
  mesh: CanvasPattern | null = null;
  particles: Particle[] = [];
  flashes: { x: number; y: number; t: number }[] = [];
  cam: Camera = { x: 0, y: -90, z: 2, shake: 0, sx: 0, sy: 0 };
  time = 0;
  private meshTile: HTMLCanvasElement;
  constructor(public org: OrgStyle) {
    this.crowd = document.createElement("canvas");
    this.floor = document.createElement("canvas");
    this.meshTile = document.createElement("canvas");
    this.build();
  }

  setOrg(org: OrgStyle) {
    this.org = org;
    this.build();
  }

  private build() {
    this.buildCrowd();
    this.buildFloor();
    const t = this.meshTile;
    t.width = 12;
    t.height = 12;
    const c = t.getContext("2d")!;
    c.clearRect(0, 0, 12, 12);
    c.strokeStyle = "rgba(20,20,24,0.9)";
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(0, 6);
    c.lineTo(6, 0);
    c.lineTo(12, 6);
    c.lineTo(6, 12);
    c.closePath();
    c.stroke();
    c.strokeStyle = "rgba(255,255,255,0.10)";
    c.lineWidth = 0.5;
    c.beginPath();
    c.moveTo(0.6, 6);
    c.lineTo(6, 0.6);
    c.stroke();
    this.mesh = null;
  }

  private buildCrowd() {
    const W = 2600, H = 720;
    const cv = this.crowd;
    cv.width = W;
    cv.height = H;
    const c = cv.getContext("2d")!;
    const tier = this.org.tier;
    const r = rnd(7 + tier);
    const bg = c.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#05060a");
    bg.addColorStop(1, tier >= 2 ? "#141824" : "#10121a");
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);
    // arquibancada: fileiras de pessoas (mais cheias nas organizações maiores)
    const fill = [0.35, 0.55, 0.8, 0.96][tier] ?? 0.9;
    const rows = 13;
    for (let row = 0; row < rows; row++) {
      const y = 110 + row * 46;
      const sc = 0.62 + row * 0.035;
      const lightRow = row / rows;
      for (let x = -20; x < W + 20; x += 25 * sc) {
        if (r() > fill) continue;
        const px = x + (r() - 0.5) * 10;
        const py = y + (r() - 0.5) * 6;
        const shirt = ["#1b1f2a", "#2a1f22", "#1d2a24", "#2b2b30", "#3a2a1a", "#16243a", "#3b1a1a"][Math.floor(r() * 7)];
        const skin = ["#4a3222", "#6b4a33", "#8a6447", "#a37b5c", "#2f2018"][Math.floor(r() * 5)];
        const lum = 0.35 + lightRow * 0.65;
        c.globalAlpha = lum;
        c.fillStyle = shirt;
        c.beginPath();
        c.ellipse(px, py + 20 * sc, 11 * sc, 12 * sc, 0, Math.PI, 0);
        c.fill();
        c.fillRect(px - 11 * sc, py + 20 * sc, 22 * sc, 16 * sc);
        c.fillStyle = skin;
        c.beginPath();
        c.arc(px, py + 4 * sc, 6.2 * sc, 0, Math.PI * 2);
        c.fill();
        if (r() < 0.35) {
          c.fillStyle = "#111";
          c.beginPath();
          c.arc(px, py + 1.5 * sc, 6.4 * sc, Math.PI, 0);
          c.fill();
        }
        // braços levantados de vez em quando
        if (r() < 0.06) {
          c.strokeStyle = skin;
          c.lineWidth = 3.4 * sc;
          c.lineCap = "round";
          c.beginPath();
          c.moveTo(px - 8 * sc, py + 18 * sc);
          c.lineTo(px - 13 * sc, py - 12 * sc);
          c.moveTo(px + 8 * sc, py + 18 * sc);
          c.lineTo(px + 12 * sc, py - 13 * sc);
          c.stroke();
        }
        // luz de borda vinda do octógono
        c.globalAlpha = lum * 0.25;
        c.fillStyle = "#ffe8c0";
        c.beginPath();
        c.arc(px - 1.5 * sc, py + 2.5 * sc, 4 * sc, Math.PI * 1.1, Math.PI * 1.7);
        c.fill();
      }
    }
    c.globalAlpha = 1;
    // placas e bandeiras na torcida
    for (let i = 0; i < 10 + tier * 6; i++) {
      const x = r() * W, y = 220 + r() * 380;
      c.save();
      c.translate(x, y);
      c.rotate((r() - 0.5) * 0.3);
      c.fillStyle = ["#f4f4f4", "#ffd166", "#e63946", "#2a9d8f"][Math.floor(r() * 4)];
      c.globalAlpha = 0.55;
      c.fillRect(-16, -10, 32, 20);
      c.restore();
    }
    c.globalAlpha = 1;
    // topo escuro e telões nas maiores
    const top = c.createLinearGradient(0, 0, 0, 260);
    top.addColorStop(0, "rgba(3,4,8,1)");
    top.addColorStop(1, "rgba(3,4,8,0)");
    c.fillStyle = top;
    c.fillRect(0, 0, W, 260);
    if (tier >= 2) {
      for (const sx of [W * 0.27, W * 0.73]) {
        c.fillStyle = "#0b0d14";
        c.fillRect(sx - 150, 24, 300, 120);
        const g = c.createLinearGradient(sx - 140, 30, sx + 140, 136);
        g.addColorStop(0, this.org.color);
        g.addColorStop(1, "#0b0d14");
        c.fillStyle = g;
        c.globalAlpha = 0.85;
        c.fillRect(sx - 140, 32, 280, 104);
        c.globalAlpha = 1;
        c.fillStyle = "#ffffff";
        c.font = `64px ${LOGO_FONT}`;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(this.org.name, sx, 86);
      }
    }
    // mureta com patrocínios
    c.fillStyle = "#0c0e14";
    c.fillRect(0, H - 34, W, 34);
    c.globalAlpha = 0.7;
    for (let i = 0; i < 16; i++) {
      const b = BRANDS[(i * 5 + tier) % BRANDS.length];
      drawLogo(c, b, 80 + i * 165, H - 17, 96, 0);
    }
    c.globalAlpha = 1;
  }

  private buildFloor() {
    const S = 2; // px por unidade
    const D = R * 2 + 120;
    const cv = this.floor;
    cv.width = D * S;
    cv.height = D * S;
    const c = cv.getContext("2d")!;
    c.setTransform(S, 0, 0, S, (D * S) / 2, (D * S) / 2);
    // lona
    c.beginPath();
    octPath(c, R + 6);
    const g = c.createRadialGradient(0, 0, 20, 0, 0, R + 10);
    const tier = this.org.tier;
    g.addColorStop(0, tier >= 1 ? "#f3f1ec" : "#e2ded4");
    g.addColorStop(0.75, tier >= 1 ? "#dedad2" : "#c9c4b8");
    g.addColorStop(1, "#a9a49a");
    c.fillStyle = g;
    c.fill();
    // faixa colorida na borda
    c.lineWidth = 16;
    c.strokeStyle = this.org.color;
    c.beginPath();
    octPath(c, R - 4);
    c.stroke();
    // logo central (esticado na horizontal para compensar a perspectiva)
    c.save();
    c.globalAlpha = 0.42;
    c.fillStyle = this.org.color;
    c.font = `${tier >= 2 ? 104 : 84}px ${LOGO_FONT}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.scale(1, 1.25);
    c.fillText(this.org.name, 0, 0);
    c.restore();
    c.strokeStyle = this.org.accent;
    c.globalAlpha = 0.55;
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(0, 0, 210, 120, 0, 0, Math.PI * 2);
    c.stroke();
    c.globalAlpha = 1;
    // logos de patrocinadores do evento
    const n = 2 + tier * 2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.PI / n;
      const b = BRANDS[(i * 3 + tier * 2 + 4) % BRANDS.length];
      c.save();
      c.translate(Math.cos(a) * 205, Math.sin(a) * 205);
      c.scale(1, 1.4);
      c.globalAlpha = 0.55;
      drawLogo(c, b, 0, 0, 64, 0);
      c.globalAlpha = 1;
      c.restore();
    }
  }

  // --- projeção ----------------------------------------------------------------
  /** Ponto do mundo (X, profundidade Z, altura Y) para tela. */
  P(X: number, Z: number, Y: number, w: number, h: number, par = 1) {
    const cam = this.cam;
    return {
      x: (X - (cam.x + cam.sx) * par) * cam.z + w / 2,
      y: (Z * SZ - Y * CY - (cam.y + cam.sy)) * cam.z + h * 0.56,
    };
  }

  // --- efeitos ------------------------------------------------------------------
  impact(x: number, y: number, power: number) {
    const n = 6 + Math.round(power * 10);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 40 + Math.random() * 140 * (0.5 + power);
      this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, life: 0, max: 0.35 + Math.random() * 0.35, kind: "suor", size: 1 + Math.random() * 1.6 });
    }
    this.particles.push({ x, y, vx: 0, vy: 0, life: 0, max: 0.18 + power * 0.1, kind: "faisca", size: 10 + power * 16 });
    this.particles.push({ x, y, vx: 0, vy: 0, life: 0, max: 0.28, kind: "anel", size: 8 + power * 10 });
    this.cam.shake = Math.max(this.cam.shake, power * 7);
  }
  dust(x: number, power = 1) {
    for (let i = 0; i < 14; i++) {
      const dir = Math.random() < 0.5 ? -1 : 1;
      this.particles.push({ x: x + (Math.random() - 0.5) * 40, y: -2, vx: dir * (30 + Math.random() * 90) * power, vy: -10 - Math.random() * 30, life: 0, max: 0.6 + Math.random() * 0.5, kind: "poeira", size: 6 + Math.random() * 8 });
    }
    this.cam.shake = Math.max(this.cam.shake, 5 * power);
  }

  update(dt: number, target: { x: number; y: number; z: number }, follow = 1) {
    this.time += dt;
    const cam = this.cam;
    const k = 1 - Math.exp(-dt * 3.2 * follow);
    cam.x = lerp(cam.x, target.x, k);
    cam.y = lerp(cam.y, target.y, k);
    cam.z = lerp(cam.z, target.z, 1 - Math.exp(-dt * 2.4 * follow));
    cam.shake *= Math.exp(-dt * 7);
    cam.sx = (Math.random() - 0.5) * cam.shake;
    cam.sy = (Math.random() - 0.5) * cam.shake;
    for (const p of this.particles) {
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === "suor") p.vy += 380 * dt;
      if (p.kind === "poeira") {
        p.vx *= Math.exp(-dt * 3);
        p.vy *= Math.exp(-dt * 3);
      }
    }
    this.particles = this.particles.filter((p) => p.life < p.max);
    if (Math.random() < dt * (0.6 + this.org.tier * 1.4)) this.flashes.push({ x: Math.random() * 2600, y: 200 + Math.random() * 400, t: 0 });
    for (const f of this.flashes) f.t += dt;
    this.flashes = this.flashes.filter((f) => f.t < 0.25);
  }

  // --- desenho ------------------------------------------------------------------
  draw(ctx: Ctx, w: number, h: number, frame: Frame, apps: [Appearance, Appearance], opts: { flash?: [number, number]; showRef?: boolean; exprs?: [string?, string?]; shirts?: [boolean, boolean]; vignette?: number } = {}) {
    const cam = this.cam;
    const z = cam.z;
    ctx.save();
    // fundo + torcida (paralaxe)
    ctx.fillStyle = "#05060a";
    ctx.fillRect(0, 0, w, h);
    const crowdZ = z * 0.62;
    const cw = this.crowd.width * crowdZ;
    const chh = this.crowd.height * crowdZ;
    const cxp = w / 2 - (cam.x + cam.sx) * 0.45 * z - cw / 2;
    const back = this.P(0, -R * 1.05, 0, w, h);
    const cyp = back.y - chh * 0.985;
    ctx.globalAlpha = 0.95;
    ctx.drawImage(this.crowd, cxp, cyp, cw, chh);
    // flashes de celular
    for (const f of this.flashes) {
      const a = 1 - f.t / 0.25;
      ctx.fillStyle = `rgba(255,255,255,${a * 0.9})`;
      ctx.beginPath();
      ctx.arc(cxp + f.x * crowdZ, cyp + f.y * crowdZ, 1.6 * z * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // feixes de luz de cima
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const lx of [-260, -90, 90, 260]) {
      const top = this.P(lx * 0.6, -R, 520, w, h);
      const bot = this.P(lx, 0, 0, w, h);
      const g = ctx.createLinearGradient(top.x, top.y, bot.x, bot.y);
      g.addColorStop(0, "rgba(255,240,210,0.10)");
      g.addColorStop(1, "rgba(255,240,210,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(top.x - 10 * z, top.y);
      ctx.lineTo(top.x + 10 * z, top.y);
      ctx.lineTo(bot.x + 90 * z, bot.y);
      ctx.lineTo(bot.x - 90 * z, bot.y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    // piso fora da grade
    const fl = this.P(0, 0, 0, w, h);
    ctx.fillStyle = "#0d1018";
    ctx.beginPath();
    ctx.ellipse(fl.x, fl.y, (R + 140) * z, (R + 140) * SZ * z, 0, 0, Math.PI * 2);
    ctx.fill();
    // lona (cache) achatada
    const D = R * 2 + 120;
    ctx.save();
    ctx.translate(fl.x, fl.y);
    ctx.scale(z, z * SZ);
    ctx.drawImage(this.floor, -D / 2, -D / 2, D, D);
    ctx.restore();
    // iluminação central da lona
    ctx.save();
    ctx.translate(fl.x, fl.y);
    ctx.scale(1, SZ);
    const lg = ctx.createRadialGradient(0, 0, 0, 0, 0, R * z);
    lg.addColorStop(0, "rgba(255,248,230,0.16)");
    lg.addColorStop(1, "rgba(0,0,0,0.25)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    octPath(ctx, R * z);
    ctx.fill();
    ctx.restore();

    // grade do fundo
    this.drawFence(ctx, w, h, false);

    // árbitro (atrás dos lutadores)
    const scaleF = z;
    if (opts.showRef !== false) {
      const rp = this.P(frame.ref.x, -46, 0, w, h);
      drawFighter(ctx, { app: REF_APP, pose: frame.ref.pose, x: rp.x, y: rp.y, facing: frame.ref.face, scale: scaleF * 0.96 });
    }

    // lutadores
    const views = [0, 1].map((i) => {
      const p = this.P(frame.x[i], 0, 0, w, h);
      return {
        app: apps[i],
        pose: frame.p[i],
        x: p.x,
        y: p.y,
        facing: frame.face[i],
        scale: scaleF,
        flash: opts.flash?.[i] ?? 0,
        expr: opts.exprs?.[i] as FighterView["expr"],
        shirt: opts.shirts?.[i] ?? false,
      } as FighterView;
    }) as [FighterView, FighterView];
    if (frame.order) {
      drawPair(ctx, views[0], views[1], frame.order);
    } else {
      // quem está mais "aberto" para a câmera fica na frente: o da esquerda por padrão
      const sk0 = skeletonOf(views[0]);
      const sk1 = skeletonOf(views[1]);
      drawShadow(ctx, views[0], sk0);
      drawShadow(ctx, views[1], sk1);
      const first = views[0].x <= views[1].x ? 1 : 0;
      drawFighter(ctx, views[first], undefined, false);
      drawFighter(ctx, views[1 - first], undefined, false);
    }

    // partículas
    for (const p of this.particles) {
      const s = this.P(p.x, 0, -p.y / CY, w, h);
      const t = p.life / p.max;
      if (p.kind === "suor") {
        ctx.fillStyle = `rgba(220,235,255,${(1 - t) * 0.85})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, p.size * z * 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === "faisca") {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const r = p.size * z * (0.6 + t * 0.6);
        const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r);
        g.addColorStop(0, `rgba(255,255,255,${1 - t})`);
        g.addColorStop(0.4, `rgba(255,230,180,${(1 - t) * 0.6})`);
        g.addColorStop(1, "rgba(255,200,120,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.fill();
        // estrela de impacto
        ctx.strokeStyle = `rgba(255,255,255,${(1 - t) * 0.9})`;
        ctx.lineWidth = 1.4 * z * 0.5;
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + p.x;
          ctx.beginPath();
          ctx.moveTo(s.x + Math.cos(a) * r * 0.3, s.y + Math.sin(a) * r * 0.3);
          ctx.lineTo(s.x + Math.cos(a) * r * 1.1, s.y + Math.sin(a) * r * 1.1);
          ctx.stroke();
        }
        ctx.restore();
      } else if (p.kind === "anel") {
        ctx.strokeStyle = `rgba(255,255,255,${(1 - t) * 0.6})`;
        ctx.lineWidth = 2 * z * 0.4 * (1 - t);
        ctx.beginPath();
        ctx.arc(s.x, s.y, p.size * z * (0.5 + t * 1.6), 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(200,190,170,${(1 - t) * 0.35})`;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, p.size * z * (0.6 + t), p.size * z * 0.4 * (0.6 + t), 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // grade da frente
    this.drawFence(ctx, w, h, true);

    // vinheta
    const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, `rgba(0,0,0,${0.55 + (opts.vignette ?? 0) * 0.35})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  private drawFence(ctx: Ctx, w: number, h: number, front: boolean) {
    const z = this.cam.z;
    if (!this.mesh) this.mesh = ctx.createPattern(this.meshTile, "repeat");
    const verts: { X: number; Z: number }[] = [];
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * Math.PI * 2;
      verts.push({ X: Math.cos(a) * R, Z: Math.sin(a) * R });
    }
    const segs: [number, number][] = [];
    for (let i = 0; i < 8; i++) segs.push([i, (i + 1) % 8]);
    const isFront = (s: [number, number]) => (verts[s[0]].Z + verts[s[1]].Z) / 2 > 1;
    const list = segs.filter((s) => isFront(s) === front);
    for (const [i, j] of list) {
      const a = verts[i], b = verts[j];
      const a0 = this.P(a.X, a.Z, 0, w, h), b0 = this.P(b.X, b.Z, 0, w, h);
      const a1 = this.P(a.X, a.Z, FENCE_H, w, h), b1 = this.P(b.X, b.Z, FENCE_H, w, h);
      // tela
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(a0.x, a0.y);
      ctx.lineTo(b0.x, b0.y);
      ctx.lineTo(b1.x, b1.y);
      ctx.lineTo(a1.x, a1.y);
      ctx.closePath();
      ctx.clip();
      if (this.mesh) {
        ctx.globalAlpha = front ? 0.13 : 0.5;
        const m = new DOMMatrix();
        m.a = z * 0.55;
        m.d = z * 0.55;
        m.e = a0.x;
        m.f = a0.y;
        this.mesh.setTransform(m);
        ctx.fillStyle = this.mesh;
        ctx.fillRect(Math.min(a0.x, a1.x, b0.x, b1.x) - 4, Math.min(a1.y, b1.y) - 4, Math.abs(b0.x - a0.x) + Math.abs(a1.x - a0.x) + 10, Math.abs(a0.y - a1.y) + Math.abs(b0.y - a0.y) + 10);
      }
      ctx.restore();
      // almofada inferior com patrocínio (só no fundo)
      if (!front) {
        const pa = this.P(a.X, a.Z, 22, w, h), pb = this.P(b.X, b.Z, 22, w, h);
        ctx.fillStyle = shadeOrg(this.org.color);
        ctx.beginPath();
        ctx.moveTo(a0.x, a0.y);
        ctx.lineTo(b0.x, b0.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.lineTo(pa.x, pa.y);
        ctx.closePath();
        ctx.fill();
        const mx = (a0.x + b0.x) / 2, my = (a0.y + b0.y + pa.y + pb.y) / 4;
        const segW = Math.hypot(b0.x - a0.x, b0.y - a0.y);
        if (segW > 60) {
          const br = BRANDS[(i * 7 + this.org.tier) % BRANDS.length];
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(Math.atan2(b0.y - a0.y, b0.x - a0.x));
          drawLogo(ctx, br, 0, 0, Math.min(segW * 0.55, 70 * z), 0, true);
          ctx.restore();
        }
      }
      // trilho superior acolchoado
      ctx.strokeStyle = front ? "rgba(10,10,12,0.55)" : "#0a0a0c";
      ctx.lineWidth = 7 * z * 0.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(a1.x, a1.y);
      ctx.lineTo(b1.x, b1.y);
      ctx.stroke();
      ctx.strokeStyle = front ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.12)";
      ctx.lineWidth = 1.2 * z * 0.5;
      ctx.beginPath();
      ctx.moveTo(a1.x, a1.y - 2 * z * 0.5);
      ctx.lineTo(b1.x, b1.y - 2 * z * 0.5);
      ctx.stroke();
    }
    // postes
    for (let i = 0; i < 8; i++) {
      const p = verts[i];
      if ((p.Z > 1) !== front) continue;
      const p0 = this.P(p.X, p.Z, 0, w, h), p1 = this.P(p.X, p.Z, FENCE_H + 6, w, h);
      const pw = 9 * z * 0.5 * (front ? 1.25 : 1);
      const g = ctx.createLinearGradient(p0.x - pw, 0, p0.x + pw, 0);
      g.addColorStop(0, front ? "rgba(8,8,10,0.75)" : "#050506");
      g.addColorStop(0.45, front ? "rgba(60,60,66,0.75)" : "#2a2a30");
      g.addColorStop(1, front ? "rgba(8,8,10,0.75)" : "#050506");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(p0.x - pw, p1.y, pw * 2, p0.y - p1.y, pw);
      ctx.fill();
      // almofada do poste na cor da organização
      ctx.fillStyle = front ? hexA(this.org.color, 0.55) : this.org.color;
      ctx.beginPath();
      ctx.roundRect(p0.x - pw * 1.15, p1.y + (p0.y - p1.y) * 0.18, pw * 2.3, (p0.y - p1.y) * 0.5, pw);
      ctx.fill();
    }
  }

  /** Alvo de câmera para o quadro atual. */
  target(frame: Frame, w: number, h: number, mode: "luta" | "chao" | "close" | "menu" = "luta") {
    const x0 = frame.x[0], x1 = frame.x[1];
    const ground = frame.p[0].hip.y > -60 || frame.p[1].hip.y > -60;
    const mx = (x0 + x1) / 2 + (ground ? 0 : 0);
    const spread = Math.abs(x1 - x0);
    const m = ground && mode === "luta" ? "chao" : mode;
    const viewH = m === "chao" ? 240 : m === "close" ? 255 : m === "menu" ? 320 : 330;
    const viewW = spread + (m === "chao" ? 230 : m === "menu" ? 150 : 250);
    const z = Math.min(h / viewH, w / viewW);
    const y = m === "chao" ? -52 : m === "menu" ? -104 : m === "close" ? -86 : -100;
    return { x: clamp(mx, -R + 80, R - 80), y, z };
  }
}

function octPath(c: Ctx, r: number) {
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i) c.lineTo(x, y);
    else c.moveTo(x, y);
  }
  c.closePath();
}

function shadeOrg(c: string) {
  const n = parseInt(c.slice(1), 16);
  const r = ((n >> 16) & 255) * 0.55, g = ((n >> 8) & 255) * 0.55, b = (n & 255) * 0.55;
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
function hexA(c: string, a: number) {
  const n = parseInt(c.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
