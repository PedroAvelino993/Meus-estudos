// Marcas fictícias dos patrocinadores e o desenho dos logotipos.

export type SponsorCategory = "esportiva" | "suplemento" | "roupa" | "equipamento" | "tecnologia" | "academia" | "bebida";

export interface Brand {
  id: string;
  name: string;
  category: SponsorCategory;
  fg: string;
  bg: string;
  accent: string;
  emblem: "triangulo" | "circulo" | "raio" | "escudo" | "chama" | "gota" | "hex" | "lobo" | "estrela" | "chifre";
  tier: number; // 1 = pequena, 2 = média, 3 = grande
}

export const BRANDS: Brand[] = [
  { id: "padaria", name: "PADARIA DO ZÉ", category: "academia", fg: "#4a2a10", bg: "#f6d58a", accent: "#b5651d", emblem: "circulo", tier: 0 },
  { id: "templo", name: "TEMPLO FIGHT", category: "academia", fg: "#ffffff", bg: "#7a1010", accent: "#ffcc33", emblem: "escudo", tier: 1 },
  { id: "hidra", name: "HIDRA+", category: "bebida", fg: "#ffffff", bg: "#0077b6", accent: "#90e0ef", emblem: "gota", tier: 1 },
  { id: "rhino", name: "RHINO GEAR", category: "equipamento", fg: "#111111", bg: "#d9d9d9", accent: "#c1121f", emblem: "chifre", tier: 1 },
  { id: "raiz", name: "RAIZ WEAR", category: "roupa", fg: "#f2e8cf", bg: "#386641", accent: "#a7c957", emblem: "triangulo", tier: 1 },
  { id: "nitro", name: "NITRO LAB", category: "suplemento", fg: "#0b0b0b", bg: "#c6ff00", accent: "#0b0b0b", emblem: "raio", tier: 2 },
  { id: "wolf", name: "URBAN WOLF", category: "roupa", fg: "#ffffff", bg: "#1b1b1b", accent: "#9aa0a6", emblem: "lobo", tier: 2 },
  { id: "fist", name: "IRONFIST", category: "equipamento", fg: "#ffd166", bg: "#22223b", accent: "#ef476f", emblem: "hex", tier: 2 },
  { id: "pixel", name: "PIXELCORE", category: "tecnologia", fg: "#ffffff", bg: "#5a189a", accent: "#00f5d4", emblem: "hex", tier: 2 },
  { id: "furia", name: "FÚRIA ENERGY", category: "bebida", fg: "#ffffff", bg: "#d00000", accent: "#ffba08", emblem: "chama", tier: 2 },
  { id: "vortek", name: "VORTEK", category: "esportiva", fg: "#ffffff", bg: "#0a0a0a", accent: "#ff5400", emblem: "triangulo", tier: 3 },
  { id: "proteon", name: "PROTEON", category: "suplemento", fg: "#ffffff", bg: "#003049", accent: "#fcbf49", emblem: "estrela", tier: 3 },
  { id: "nexa", name: "NEXA", category: "tecnologia", fg: "#0a0a0a", bg: "#ffffff", accent: "#0066ff", emblem: "circulo", tier: 3 },
  { id: "kaizen", name: "KAIZEN", category: "esportiva", fg: "#ffffff", bg: "#9d0208", accent: "#ffffff", emblem: "circulo", tier: 3 },
  { id: "titano", name: "TITANO", category: "esportiva", fg: "#1a1a1a", bg: "#e9c46a", accent: "#1a1a1a", emblem: "escudo", tier: 3 },
];

export const brandById = (id: string) => BRANDS.find((b) => b.id === id);

export const LOGO_FONT = '"Bebas Neue", "Barlow Semi Condensed", Impact, "Arial Narrow", sans-serif';

function emblem(ctx: CanvasRenderingContext2D, kind: Brand["emblem"], cx: number, cy: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.beginPath();
  switch (kind) {
    case "triangulo":
      ctx.moveTo(cx - r, cy + r * 0.8);
      ctx.lineTo(cx + r * 0.1, cy - r);
      ctx.lineTo(cx + r, cy + r * 0.8);
      ctx.closePath();
      ctx.fill();
      break;
    case "circulo":
      ctx.lineWidth = r * 0.38;
      ctx.arc(cx, cy, r * 0.75, 0.3, Math.PI * 1.85);
      ctx.stroke();
      break;
    case "raio":
      ctx.moveTo(cx + r * 0.2, cy - r);
      ctx.lineTo(cx - r * 0.6, cy + r * 0.15);
      ctx.lineTo(cx - r * 0.05, cy + r * 0.15);
      ctx.lineTo(cx - r * 0.3, cy + r);
      ctx.lineTo(cx + r * 0.65, cy - r * 0.2);
      ctx.lineTo(cx + r * 0.05, cy - r * 0.2);
      ctx.closePath();
      ctx.fill();
      break;
    case "escudo":
      ctx.moveTo(cx - r * 0.8, cy - r * 0.8);
      ctx.lineTo(cx + r * 0.8, cy - r * 0.8);
      ctx.lineTo(cx + r * 0.7, cy + r * 0.2);
      ctx.quadraticCurveTo(cx, cy + r * 1.1, cx, cy + r);
      ctx.quadraticCurveTo(cx, cy + r * 1.1, cx - r * 0.7, cy + r * 0.2);
      ctx.closePath();
      ctx.fill();
      break;
    case "chama":
      ctx.moveTo(cx, cy + r);
      ctx.bezierCurveTo(cx - r * 1.1, cy + r * 0.6, cx - r * 0.5, cy - r * 0.2, cx - r * 0.1, cy - r);
      ctx.bezierCurveTo(cx + r * 0.1, cy - r * 0.3, cx + r * 0.6, cy - r * 0.4, cx + r * 0.5, cy - r * 0.8);
      ctx.bezierCurveTo(cx + r * 1.1, cy - r * 0.1, cx + r * 0.9, cy + r * 0.7, cx, cy + r);
      ctx.fill();
      break;
    case "gota":
      ctx.moveTo(cx, cy - r);
      ctx.bezierCurveTo(cx + r * 0.2, cy - r * 0.5, cx + r * 0.85, cy, cx + r * 0.7, cy + r * 0.45);
      ctx.arc(cx, cy + r * 0.3, r * 0.7, 0.2, Math.PI - 0.2);
      ctx.bezierCurveTo(cx - r * 0.85, cy, cx - r * 0.2, cy - r * 0.5, cx, cy - r);
      ctx.fill();
      break;
    case "hex":
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 6 + (i * Math.PI) / 3;
        const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.lineWidth = r * 0.32;
      ctx.stroke();
      break;
    case "lobo":
      ctx.moveTo(cx - r, cy - r * 0.9);
      ctx.lineTo(cx - r * 0.35, cy - r * 0.25);
      ctx.lineTo(cx + r * 0.35, cy - r * 0.25);
      ctx.lineTo(cx + r, cy - r * 0.9);
      ctx.lineTo(cx + r * 0.75, cy + r * 0.2);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r * 0.75, cy + r * 0.2);
      ctx.closePath();
      ctx.fill();
      break;
    case "estrela":
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rr = i % 2 ? r * 0.45 : r;
        const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      break;
    case "chifre":
      ctx.moveTo(cx - r, cy + r * 0.8);
      ctx.quadraticCurveTo(cx - r * 0.2, cy + r * 0.2, cx + r * 0.2, cy - r);
      ctx.quadraticCurveTo(cx + r * 0.2, cy + r * 0.3, cx + r, cy + r * 0.8);
      ctx.closePath();
      ctx.fill();
      break;
  }
}

/**
 * Desenha o logotipo como um "patch" centrado em (cx, cy) com largura w.
 * `plain` desenha sem a placa de fundo (para telas e cartões).
 */
export function drawLogo(ctx: CanvasRenderingContext2D, brand: Brand, cx: number, cy: number, w: number, rotation = 0, plain = false) {
  const h = w * 0.34;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  // se o lutador estiver espelhado (virado para a esquerda), desespelha o texto
  const tm = ctx.getTransform();
  if (tm.a * tm.d - tm.b * tm.c < 0) ctx.scale(-1, 1);
  if (!plain) {
    const r = h * 0.28;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + r, -h / 2);
    ctx.arcTo(w / 2, -h / 2, w / 2, h / 2, r);
    ctx.arcTo(w / 2, h / 2, -w / 2, h / 2, r);
    ctx.arcTo(-w / 2, h / 2, -w / 2, -h / 2, r);
    ctx.arcTo(-w / 2, -h / 2, w / 2, -h / 2, r);
    ctx.closePath();
    ctx.fillStyle = brand.bg;
    ctx.fill();
  }
  const er = h * 0.32;
  const ex = -w / 2 + h * 0.48;
  const emColor = plain ? (brand.accent === "#0b0b0b" || brand.accent === "#1a1a1a" ? brand.bg : brand.accent) : brand.accent === brand.bg ? brand.fg : brand.accent;
  emblem(ctx, brand.emblem, ex, 0, er, emColor);
  const textX = ex + er + h * 0.12;
  const maxW = w / 2 - textX - h * 0.12;
  let fs = h * 0.66;
  ctx.font = `${fs}px ${LOGO_FONT}`;
  const tw = ctx.measureText(brand.name).width;
  if (tw > maxW) fs *= maxW / tw;
  ctx.font = `${fs}px ${LOGO_FONT}`;
  ctx.fillStyle = plain ? "#ffffff" : brand.fg;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(brand.name, textX, h * 0.04);
  ctx.restore();
}
