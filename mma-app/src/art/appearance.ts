// Aparência de um lutador e catálogos de opções visuais.

export interface SkinTone {
  name: string;
  base: string;
  light: string;
  shadow: string;
  deep: string; // contorno
  lip: string;
}

export const SKIN_TONES: SkinTone[] = [
  { name: "Muito clara", base: "#f0cfb6", light: "#fbe6d6", shadow: "#d7a98c", deep: "#8a5a44", lip: "#c98a7d" },
  { name: "Clara", base: "#e6b694", light: "#f5d3b8", shadow: "#c68d6b", deep: "#7c4b33", lip: "#bd7b68" },
  { name: "Clara média", base: "#d9a079", light: "#ecbf9c", shadow: "#b5784f", deep: "#6e3f27", lip: "#b06f5a" },
  { name: "Morena clara", base: "#c48a5e", light: "#dcab83", shadow: "#9e6640", deep: "#5e341d", lip: "#9a5c47" },
  { name: "Morena", base: "#a8704a", light: "#c79068", shadow: "#82522f", deep: "#4a2814", lip: "#86503b" },
  { name: "Parda escura", base: "#8c5636", light: "#ad7653", shadow: "#6a3d22", deep: "#3a1e0e", lip: "#704032" },
  { name: "Negra", base: "#6c3f26", light: "#8f5c3f", shadow: "#4f2c18", deep: "#2a150a", lip: "#5a3226" },
  { name: "Negra retinta", base: "#4b2b1a", light: "#6d4630", shadow: "#351c0f", deep: "#1a0c05", lip: "#3e241a" },
];

export const HAIR_COLORS = ["#16120f", "#2e2018", "#4a3020", "#6b4628", "#93673a", "#c49a5a", "#d9c29a", "#8f2f18", "#7a7a7a", "#d8d8d8"];
export const HAIR_COLOR_NAMES = ["Preto", "Castanho escuro", "Castanho", "Castanho claro", "Mel", "Loiro", "Platinado", "Ruivo", "Grisalho", "Branco"];

export type BodyType = "magro" | "atletico" | "musculoso" | "pesado";
export const BODY_TYPES: { id: BodyType; name: string }[] = [
  { id: "magro", name: "Magro e longo" },
  { id: "atletico", name: "Atlético" },
  { id: "musculoso", name: "Musculoso" },
  { id: "pesado", name: "Pesado" },
];

export const FACE_SHAPES = ["Oval", "Queixo quadrado", "Redondo", "Longo e anguloso", "Mandíbula larga"];
export const NOSES = ["Reto", "Largo", "Aquilino", "Quebrado de boxeador", "Pequeno"];
export const EYES = ["Amendoados", "Fundos e sérios", "Grandes", "Estreitos"];
export const BROWS = ["Normais", "Grossas", "Finas", "Com cicatriz"];
export const HAIRS = [
  "Raspado",
  "Máquina 1",
  "Degradê com topete",
  "Militar",
  "Cacheado curto",
  "Tranças nagô",
  "Coque samurai",
  "Moicano",
  "Careca",
  "Black power curto",
  "Penteado para trás",
  "Rabo de cavalo",
];
export const BEARDS = ["Sem barba", "Barba por fazer", "Barba curta", "Barba cheia", "Cavanhaque", "Barba lenhador", "Costeleta e queixo"];
export const MUSTACHES = ["Sem bigode", "Bigode fino", "Bigode cheio", "Bigode ferradura"];

export const TATTOOS: { id: string; name: string }[] = [
  { id: "braco", name: "Braço fechado" },
  { id: "antebraco", name: "Antebraço" },
  { id: "ombro", name: "Tribal no ombro" },
  { id: "peito", name: "Peito" },
  { id: "costela", name: "Costela" },
  { id: "perna", name: "Panturrilha" },
];

export const SHORT_PATTERNS = ["Liso", "Faixa lateral", "Bandeira", "Chamas", "Camuflado", "Degradê", "Listras", "Tribal"];

export const GLOVE_COLORS = ["#141414", "#b81d24", "#1f4fb8", "#f2f2f2", "#d4a017", "#1d8a4e"];
export const GLOVE_NAMES = ["Preta", "Vermelha", "Azul", "Branca", "Dourada", "Verde"];

export const KIT_COLORS = [
  "#111318", "#f4f4f4", "#c8102e", "#0b3d91", "#f2b705", "#0f7b3f", "#6d2c91", "#ff6b00", "#00a3c4", "#8b0000", "#c0c0c0", "#ff4fa0",
];

export type LogoSlot = "cos" | "lateral" | "frente" | "barra";
export const LOGO_SLOTS: { id: LogoSlot; name: string }[] = [
  { id: "lateral", name: "Lateral da perna" },
  { id: "frente", name: "Frente da perna" },
  { id: "cos", name: "Cós (cintura)" },
  { id: "barra", name: "Barra do short" },
];

export interface ShortLogo {
  sponsorId: string;
  slot: LogoSlot;
  size: number; // 0.7 – 1.4
}

export interface Appearance {
  skin: number;
  body: BodyType;
  height: number; // escala vertical, ~0.94 (leve) a 1.07 (pesado)
  bulk: number; // massa extra pela categoria de peso, 0.9 – 1.25
  face: number;
  nose: number;
  eyes: number;
  brows: number;
  hair: number;
  hairColor: number;
  beard: number;
  mustache: number;
  beardColor: number;
  tattoos: string[];
  cauliflower: boolean;
  shortBase: string;
  shortAccent: string;
  shortPattern: number;
  flag: string; // código do país para estampa de bandeira
  gloves: string;
  walkout: { kind: "camiseta" | "moletom"; color: string };
  logos: ShortLogo[];
  role?: "fighter" | "referee";
}

export const DEFAULT_APPEARANCE: Appearance = {
  skin: 3,
  body: "atletico",
  height: 1,
  bulk: 1,
  face: 1,
  nose: 0,
  eyes: 0,
  brows: 0,
  hair: 2,
  hairColor: 0,
  beard: 1,
  mustache: 0,
  beardColor: 0,
  tattoos: [],
  cauliflower: false,
  shortBase: "#111318",
  shortAccent: "#c8102e",
  shortPattern: 1,
  flag: "BR",
  gloves: "#141414",
  walkout: { kind: "camiseta", color: "#111318" },
  logos: [],
};

/** Altura e massa visuais por categoria de peso (índice 0 = mosca … 7 = pesado). */
export function bodyScaleForDivision(div: number): { height: number; bulk: number } {
  const h = [0.93, 0.95, 0.97, 0.99, 1.0, 1.02, 1.05, 1.08][div] ?? 1;
  const b = [0.86, 0.9, 0.94, 0.98, 1.02, 1.07, 1.13, 1.24][div] ?? 1;
  return { height: h, bulk: b };
}
