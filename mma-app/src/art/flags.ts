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
  { code: "EN", name: "Inglaterra", adj: "inglês" },
  { code: "HR", name: "Croácia", adj: "croata" },
  { code: "CZ", name: "Tchéquia", adj: "tcheco" },
  { code: "UA", name: "Ucrânia", adj: "ucraniano" },
  { code: "RS", name: "Sérvia", adj: "sérvio" },
  { code: "MD", name: "Moldávia", adj: "moldávio" },
  { code: "TR", name: "Turquia", adj: "turco" },
  { code: "AM", name: "Armênia", adj: "armênio" },
  { code: "AZ", name: "Azerbaijão", adj: "azeri" },
  { code: "UZ", name: "Uzbequistão", adj: "uzbeque" },
  { code: "AE", name: "Emirados Árabes", adj: "emiradense" },
  { code: "IQ", name: "Iraque", adj: "iraquiano" },
  { code: "MM", name: "Mianmar", adj: "birmanês" },
  { code: "ZA", name: "África do Sul", adj: "sul-africano" },
  { code: "MA", name: "Marrocos", adj: "marroquino" },
  { code: "UG", name: "Uganda", adj: "ugandense" },
  { code: "EC", name: "Equador", adj: "equatoriano" },
  { code: "DO", name: "República Dominicana", adj: "dominicano" },
  { code: "BE", name: "Bélgica", adj: "belga" },
  { code: "AT", name: "Áustria", adj: "austríaco" },
  { code: "CH", name: "Suíça", adj: "suíço" },
  { code: "LT", name: "Lituânia", adj: "lituano" },
  { code: "DK", name: "Dinamarca", adj: "dinamarquês" },
  { code: "NO", name: "Noruega", adj: "norueguês" },
  { code: "FI", name: "Finlândia", adj: "finlandês" },
  { code: "IS", name: "Islândia", adj: "islandês" },
  { code: "JM", name: "Jamaica", adj: "jamaicano" },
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
      ctx.fillRect(x + w * 0.45, y, w * 0.1, h);
      ctx.fillRect(x, y + h * 0.42, w, h * 0.16);
      // as quatro cruzes pequenas (diferencia da Inglaterra)
      for (const [cx, cy] of [[0.22, 0.2], [0.78, 0.2], [0.22, 0.8], [0.78, 0.8]]) {
        ctx.fillRect(x + w * cx - w * 0.025, y + h * cy - h * 0.12, w * 0.05, h * 0.24);
        ctx.fillRect(x + w * cx - w * 0.07, y + h * cy - h * 0.04, w * 0.14, h * 0.08);
      }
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
    case "EN": {
      ctx.fillStyle = "#fff"; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#ce1124";
      ctx.fillRect(x + w * 0.43, y, w * 0.14, h);
      ctx.fillRect(x, y + h * 0.4, w, h * 0.2);
      break;
    }
    case "HR": {
      tri(ctx, x, y, w, h, ["#ff0000", "#fff", "#171796"], false);
      const s = h * 0.09;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 ? "#fff" : "#ff0000";
        ctx.fillRect(x + w / 2 - 2 * s + c * s, y + h * 0.26 + r * s, s + 0.3, s + 0.3);
      }
      break;
    }
    case "CZ": {
      ctx.fillStyle = "#fff"; ctx.fillRect(x, y, w, h / 2);
      ctx.fillStyle = "#d7141a"; ctx.fillRect(x, y + h / 2, w, h / 2);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w * 0.5, y + h / 2); ctx.lineTo(x, y + h); ctx.closePath();
      ctx.fillStyle = "#11457e"; ctx.fill();
      break;
    }
    case "UA": tri(ctx, x, y, w, h, ["#0057b7", "#ffd700"], false); break;
    case "RS": tri(ctx, x, y, w, h, ["#c6363c", "#0c4076", "#fff"], false); break;
    case "MD": tri(ctx, x, y, w, h, ["#0046ae", "#ffd200", "#cc092f"], true); break;
    case "AM": tri(ctx, x, y, w, h, ["#d90012", "#0033a0", "#f2a800"], false); break;
    case "TR":
    case "AZ": {
      if (code === "TR") { ctx.fillStyle = "#e30a17"; ctx.fillRect(x, y, w, h); }
      else tri(ctx, x, y, w, h, ["#0092bc", "#e4002b", "#00af66"], false);
      const cx = x + w * (code === "TR" ? 0.38 : 0.47), cy = y + h / 2, r = h * (code === "TR" ? 0.25 : 0.14);
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
      ctx.beginPath(); ctx.arc(cx + r * 0.25, cy, r * 0.8, 0, Math.PI * 2); ctx.fillStyle = code === "TR" ? "#e30a17" : "#e4002b"; ctx.fill();
      star(ctx, cx + r * 1.05, cy, r * 0.42, "#fff");
      break;
    }
    case "UZ": {
      tri(ctx, x, y, w, h, ["#0099b5", "#fff", "#1eb53a"], false);
      ctx.fillStyle = "#ce1126";
      ctx.fillRect(x, y + h * 0.32, w, h * 0.03);
      ctx.fillRect(x, y + h * 0.65, w, h * 0.03);
      ctx.beginPath(); ctx.arc(x + w * 0.14, y + h * 0.16, h * 0.1, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
      ctx.beginPath(); ctx.arc(x + w * 0.16, y + h * 0.16, h * 0.085, 0, Math.PI * 2); ctx.fillStyle = "#0099b5"; ctx.fill();
      break;
    }
    case "AE": {
      tri(ctx, x, y, w, h, ["#00732f", "#fff", "#000"], false);
      ctx.fillStyle = "#ff0000"; ctx.fillRect(x, y, w * 0.25, h);
      break;
    }
    case "IQ": {
      tri(ctx, x, y, w, h, ["#ce1126", "#fff", "#000"], false);
      ctx.fillStyle = "#007a3d"; ctx.fillRect(x + w * 0.3, y + h * 0.45, w * 0.4, h * 0.1);
      break;
    }
    case "MM": {
      tri(ctx, x, y, w, h, ["#fecb00", "#34b233", "#ea2839"], false);
      star(ctx, x + w / 2, y + h * 0.55, h * 0.4, "#fff");
      break;
    }
    case "ZA": {
      ctx.fillStyle = "#e03c31"; ctx.fillRect(x, y, w, h / 2);
      ctx.fillStyle = "#001489"; ctx.fillRect(x, y + h / 2, w, h / 2);
      ctx.lineJoin = "miter";
      const yband = (lw: number, col: string) => {
        ctx.strokeStyle = col; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.moveTo(x - 2, y - 1); ctx.lineTo(x + w * 0.42, y + h / 2); ctx.lineTo(x - 2, y + h + 1);
        ctx.moveTo(x + w * 0.42, y + h / 2); ctx.lineTo(x + w + 2, y + h / 2); ctx.stroke();
      };
      yband(h * 0.36, "#fff");
      yband(h * 0.2, "#007749");
      ctx.beginPath(); ctx.moveTo(x, y + h * 0.18); ctx.lineTo(x + w * 0.28, y + h / 2); ctx.lineTo(x, y + h * 0.82); ctx.closePath();
      ctx.fillStyle = "#ffb81c"; ctx.fill();
      ctx.beginPath(); ctx.moveTo(x, y + h * 0.27); ctx.lineTo(x + w * 0.22, y + h / 2); ctx.lineTo(x, y + h * 0.73); ctx.closePath();
      ctx.fillStyle = "#000"; ctx.fill();
      break;
    }
    case "MA": {
      ctx.fillStyle = "#c1272d"; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = "#006233"; ctx.lineWidth = h * 0.05;
      ctx.beginPath();
      for (let i = 0; i <= 5; i++) {
        const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
        const px = x + w / 2 + Math.cos(a) * h * 0.26, py = y + h / 2 + Math.sin(a) * h * 0.26;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      break;
    }
    case "UG": {
      const cols = ["#000", "#fcdc04", "#d90000", "#000", "#fcdc04", "#d90000"];
      cols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(x, y + (h * i) / 6, w, h / 6 + 0.5); });
      ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, h * 0.22, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
      break;
    }
    case "EC": {
      ctx.fillStyle = "#ffdd00"; ctx.fillRect(x, y, w, h / 2);
      ctx.fillStyle = "#034ea2"; ctx.fillRect(x, y + h / 2, w, h / 4);
      ctx.fillStyle = "#ed1c24"; ctx.fillRect(x, y + h * 0.75, w, h / 4);
      ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, h * 0.13, 0, Math.PI * 2); ctx.fillStyle = "#8a6d3b"; ctx.fill();
      break;
    }
    case "DO": {
      ctx.fillStyle = "#002d62"; ctx.fillRect(x, y, w / 2, h / 2); ctx.fillRect(x + w / 2, y + h / 2, w / 2, h / 2);
      ctx.fillStyle = "#ce1126"; ctx.fillRect(x + w / 2, y, w / 2, h / 2); ctx.fillRect(x, y + h / 2, w / 2, h / 2);
      ctx.fillStyle = "#fff";
      ctx.fillRect(x + w * 0.44, y, w * 0.12, h);
      ctx.fillRect(x, y + h * 0.41, w, h * 0.18);
      break;
    }
    case "BE": tri(ctx, x, y, w, h, ["#000", "#fdda24", "#ef3340"], true); break;
    case "AT": tri(ctx, x, y, w, h, ["#ed2939", "#fff", "#ed2939"], false); break;
    case "LT": tri(ctx, x, y, w, h, ["#fdb913", "#006a44", "#c1272d"], false); break;
    case "DK": nordic(ctx, x, y, w, h, "#c8102e", "#fff"); break;
    case "NO": nordic(ctx, x, y, w, h, "#ba0c2f", "#00205b"); break;
    case "FI": nordic(ctx, x, y, w, h, "#fff", "#002f6c"); break;
    case "IS": nordic(ctx, x, y, w, h, "#02529c", "#dc1e35"); break;
    case "CH": {
      ctx.fillStyle = "#da291c"; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#fff";
      ctx.fillRect(x + w * 0.44, y + h * 0.2, w * 0.12, h * 0.6);
      ctx.fillRect(x + w * 0.32, y + h * 0.41, w * 0.36, h * 0.18);
      break;
    }
    case "JM": {
      ctx.fillStyle = "#009b3a"; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#000";
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w / 2, y + h / 2); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + w, y); ctx.lineTo(x + w / 2, y + h / 2); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#fed100"; ctx.lineWidth = h * 0.14;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + h); ctx.moveTo(x + w, y); ctx.lineTo(x, y + h); ctx.stroke();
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
