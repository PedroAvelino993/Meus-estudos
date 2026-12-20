// Bandeiras simplificadas desenhadas no canvas (short, placar, telas).

type Ctx = CanvasRenderingContext2D;

const tri = (ctx: Ctx, x: number, y: number, w: number, h: number, cols: string[], vertical: boolean) => {
  cols.forEach((c, i) => {
    ctx.fillStyle = c;
    if (vertical) ctx.fillRect(x + (w * i) / cols.length, y, w / cols.length + 0.5, h);
    else ctx.fillRect(x, y + (h * i) / cols.length, w, h / cols.length + 0.5);
  });
};

function star(ctx: Ctx, cx: number, cy: number, r: number, color: string) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.42 : r;
    const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function nordic(ctx: Ctx, x: number, y: number, w: number, h: number, bg: string, cross: string) {
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = cross;
  ctx.fillRect(x + w * 0.3, y, w * 0.14, h);
  ctx.fillRect(x, y + h * 0.42, w, h * 0.16);
}

function unionMini(ctx: Ctx, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = "#012169";
  ctx.fillRect(x, y, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = h * 0.2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y + h);
  ctx.moveTo(x + w, y);
  ctx.lineTo(x, y + h);
  ctx.stroke();
  ctx.strokeStyle = "#c8102e";
  ctx.lineWidth = h * 0.08;
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.fillRect(x + w * 0.4, y, w * 0.2, h);
  ctx.fillRect(x, y + h * 0.36, w, h * 0.28);
  ctx.fillStyle = "#c8102e";
  ctx.fillRect(x + w * 0.44, y, w * 0.12, h);
  ctx.fillRect(x, y + h * 0.41, w, h * 0.18);
  ctx.restore();
}

export const COUNTRIES: { code: string; name: string; adj: string }[] = [
  { code: "BR", name: "Brasil", adj: "brasileiro" },
  { code: "US", name: "Estados Unidos", adj: "americano" },
  { code: "RU", name: "Rússia", adj: "russo" },
  { code: "IE", name: "Irlanda", adj: "irlandês" },
  { code: "GE", name: "Geórgia", adj: "georgiano" },
  { code: "MX", name: "México", adj: "mexicano" },
  { code: "JP", name: "Japão", adj: "japonês" },
  { code: "PL", name: "Polônia", adj: "polonês" },
  { code: "NG", name: "Nigéria", adj: "nigeriano" },
  { code: "FR", name: "França", adj: "francês" },
  { code: "PT", name: "Portugal", adj: "português" },
  { code: "AR", name: "Argentina", adj: "argentino" },
  { code: "CA", name: "Canadá", adj: "canadense" },
  { code: "AU", name: "Austrália", adj: "australiano" },
  { code: "GB", name: "Reino Unido", adj: "britânico" },
  { code: "NL", name: "Holanda", adj: "holandês" },
  { code: "KZ", name: "Cazaquistão", adj: "cazaque" },
  { code: "CN", name: "China", adj: "chinês" },
  { code: "KR", name: "Coreia do Sul", adj: "sul-coreano" },
  { code: "CU", name: "Cuba", adj: "cubano" },
  { code: "ES", name: "Espanha", adj: "espanhol" },
  { code: "IT", name: "Itália", adj: "italiano" },
  { code: "DE", name: "Alemanha", adj: "alemão" },
  { code: "SE", name: "Suécia", adj: "sueco" },
  { code: "NZ", name: "Nova Zelândia", adj: "neozelandês" },
  { code: "CM", name: "Camarões", adj: "camaronês" },
  { code: "CL", name: "Chile", adj: "chileno" },
  { code: "CO", name: "Colômbia", adj: "colombiano" },
  { code: "PE", name: "Peru", adj: "peruano" },
  { code: "AO", name: "Angola", adj: "angolano" },
];

export const countryName = (code: string) => COUNTRIES.find((c) => c.code === code)?.name ?? code;

/** Desenha a bandeira no retângulo (x, y, w, h). */
export function drawFlag(ctx: Ctx, code: string, x: number, y: number, w: number, h: number) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  switch (code) {
    case "BR": {
      ctx.fillStyle = "#009c3b";
      ctx.fillRect(x, y, w, h);
      ctx.beginPath();
      ctx.moveTo(x + w * 0.5, y + h * 0.1);
      ctx.lineTo(x + w * 0.92, y + h * 0.5);
      ctx.lineTo(x + w * 0.5, y + h * 0.9);
      ctx.lineTo(x + w * 0.08, y + h * 0.5);
      ctx.closePath();
      ctx.fillStyle = "#ffdf00";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.24, 0, Math.PI * 2);
      ctx.fillStyle = "#002776";
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = h * 0.05;
      ctx.beginPath();
      ctx.arc(x + w * 0.5, y + h * 0.78, h * 0.34, -Math.PI * 0.82, -Math.PI * 0.2);
      ctx.stroke();
      break;
    }
    case "US": {
      for (let i = 0; i < 13; i++) {
        ctx.fillStyle = i % 2 ? "#fff" : "#b22234";
        ctx.fillRect(x, y + (h * i) / 13, w, h / 13 + 0.5);
      }
      ctx.fillStyle = "#3c3b6e";
      ctx.fillRect(x, y, w * 0.42, h * 0.54);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) star(ctx, x + w * (0.05 + c * 0.08), y + h * (0.08 + r * 0.13), h * 0.035, "#fff");
      break;
    }
    case "RU": tri(ctx, x, y, w, h, ["#fff", "#0039a6", "#d52b1e"], false); break;
    case "IE": tri(ctx, x, y, w, h, ["#169b62", "#fff", "#ff883e"], true); break;
    case "FR": tri(ctx, x, y, w, h, ["#0055a4", "#fff", "#ef4135"], true); break;
    case "IT": tri(ctx, x, y, w, h, ["#008c45", "#f4f5f0", "#cd212a"], true); break;
    case "DE": tri(ctx, x, y, w, h, ["#000", "#dd0000", "#ffce00"], false); break;
    case "NL": tri(ctx, x, y, w, h, ["#ae1c28", "#fff", "#21468b"], false); break;
    case "NG": tri(ctx, x, y, w, h, ["#008751", "#fff", "#008751"], true); break;
    case "PE": tri(ctx, x, y, w, h, ["#d91023", "#fff", "#d91023"], true); break;
    case "PL": tri(ctx, x, y, w, h, ["#fff", "#dc143c"], false); break;
    case "CO": {
      ctx.fillStyle = "#fcd116"; ctx.fillRect(x, y, w, h / 2);
      ctx.fillStyle = "#003893"; ctx.fillRect(x, y + h / 2, w, h / 4);
      ctx.fillStyle = "#ce1126"; ctx.fillRect(x, y + h * 0.75, w, h / 4);
      break;
    }
    case "ES": {
      ctx.fillStyle = "#aa151b"; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#f1bf00"; ctx.fillRect(x, y + h * 0.25, w, h * 0.5);
      break;
    }
    case "MX": {
      tri(ctx, x, y, w, h, ["#006847", "#fff", "#ce1126"], true);
      ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, h * 0.16, 0, Math.PI * 2); ctx.fillStyle = "#8b5a2b"; ctx.fill();
      break;
    }
    case "JP": {
      ctx.fillStyle = "#fff"; ctx.fillRect(x, y, w, h);
      ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, h * 0.3, 0, Math.PI * 2); ctx.fillStyle = "#bc002d"; ctx.fill();
      break;
    }
    case "KR": {
      ctx.fillStyle = "#fff"; ctx.fillRect(x, y, w, h);
      ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, h * 0.25, Math.PI, 0); ctx.fillStyle = "#cd2e3a"; ctx.fill();
      ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, h * 0.25, 0, Math.PI); ctx.fillStyle = "#0047a0"; ctx.fill();
      break;
    }
    case "CN": {
      ctx.fillStyle = "#de2910"; ctx.fillRect(x, y, w, h);
      star(ctx, x + w * 0.17, y + h * 0.27, h * 0.16, "#ffde00");
      break;
    }
    case "GE": {
      ctx.fillStyle = "#fff"; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#e8112d";
      ctx.fillRect(x + w * 0.43, y, w * 0.14, h);
      ctx.fillRect(x, y + h * 0.4, w, h * 0.2);
      break;
    }
    case "GB": unionMini(ctx, x, y, w, h); break;
    case "AU":
    case "NZ": {
      ctx.fillStyle = "#012169"; ctx.fillRect(x, y, w, h);
      unionMini(ctx, x, y, w * 0.5, h * 0.5);
      const sc = code === "AU" ? "#fff" : "#c8102e";
      star(ctx, x + w * 0.75, y + h * 0.3, h * 0.07, sc);
      star(ctx, x + w * 0.68, y + h * 0.6, h * 0.07, sc);
      star(ctx, x + w * 0.84, y + h * 0.55, h * 0.06, sc);
      star(ctx, x + w * 0.76, y + h * 0.82, h * 0.07, sc);
      if (code === "AU") star(ctx, x + w * 0.25, y + h * 0.75, h * 0.1, "#fff");
      break;
    }
    case "CA": {
      ctx.fillStyle = "#fff"; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#d52b1e";
      ctx.fillRect(x, y, w * 0.25, h);
      ctx.fillRect(x + w * 0.75, y, w * 0.25, h);
      star(ctx, x + w / 2, y + h * 0.52, h * 0.3, "#d52b1e");
      break;
    }
    case "KZ": {
      ctx.fillStyle = "#00afca"; ctx.fillRect(x, y, w, h);
      ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.45, h * 0.18, 0, Math.PI * 2); ctx.fillStyle = "#fec50c"; ctx.fill();
      break;
    }
    case "AR": {
      tri(ctx, x, y, w, h, ["#74acdf", "#fff", "#74acdf"], false);
      ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, h * 0.1, 0, Math.PI * 2); ctx.fillStyle = "#f6b40e"; ctx.fill();
      break;
    }
    case "PT": {
      ctx.fillStyle = "#006600"; ctx.fillRect(x, y, w * 0.4, h);
      ctx.fillStyle = "#ff0000"; ctx.fillRect(x + w * 0.4, y, w * 0.6, h);
      ctx.beginPath(); ctx.arc(x + w * 0.4, y + h / 2, h * 0.2, 0, Math.PI * 2); ctx.fillStyle = "#ffe900"; ctx.fill();
      break;
    }
    case "CU": {
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? "#fff" : "#002a8f";
        ctx.fillRect(x, y + (h * i) / 5, w, h / 5 + 0.5);
      }
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w * 0.45, y + h / 2); ctx.lineTo(x, y + h); ctx.closePath();
      ctx.fillStyle = "#cf142b"; ctx.fill();
      star(ctx, x + w * 0.15, y + h / 2, h * 0.13, "#fff");
      break;
    }
    case "CL": {
      ctx.fillStyle = "#fff"; ctx.fillRect(x, y, w, h / 2);
      ctx.fillStyle = "#d52b1e"; ctx.fillRect(x, y + h / 2, w, h / 2);
      ctx.fillStyle = "#0039a6"; ctx.fillRect(x, y, w * 0.33, h / 2);
      star(ctx, x + w * 0.165, y + h / 4, h * 0.12, "#fff");
      break;
    }
    case "SE": nordic(ctx, x, y, w, h, "#006aa7", "#fecc00"); break;
    case "AO": {
      ctx.fillStyle = "#cc092f"; ctx.fillRect(x, y, w, h / 2);
      ctx.fillStyle = "#000"; ctx.fillRect(x, y + h / 2, w, h / 2);
      star(ctx, x + w / 2, y + h / 2, h * 0.14, "#ffcb00");
      break;
    }
    case "CM": {
      tri(ctx, x, y, w, h, ["#007a5e", "#ce1126", "#fcd116"], true);
      star(ctx, x + w / 2, y + h / 2, h * 0.13, "#fcd116");
      break;
    }
    default: {
      ctx.fillStyle = "#555"; ctx.fillRect(x, y, w, h);
    }
  }
  ctx.restore();
}

const flagCache = new Map<string, string>();
/** Bandeira como imagem (para usar em <img> na interface). */
export function flagDataUrl(code: string, w = 48, h = 32): string {
  const key = `${code}-${w}x${h}`;
  const hit = flagCache.get(key);
  if (hit) return hit;
  if (typeof document === "undefined") return "";
  const c = document.createElement("canvas");
  c.width = w * 2;
  c.height = h * 2;
  const ctx = c.getContext("2d")!;
  ctx.scale(2, 2);
  drawFlag(ctx, code, 0, 0, w, h);
  const url = c.toDataURL();
  flagCache.set(key, url);
  return url;
}
