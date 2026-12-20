// Dados fixos: categorias, organizações (fictícias), nomes por país e lendas (personagens fictícios
// inspirados em estilos famosos — os nomes podem ser trocados em Configurações).
import type { Attrs, Style } from "../fight/engine";

export const DIVISIONS = [
  { name: "Peso-mosca", short: "Mosca", kg: 57 },
  { name: "Peso-galo", short: "Galo", kg: 61 },
  { name: "Peso-pena", short: "Pena", kg: 66 },
  { name: "Peso-leve", short: "Leve", kg: 70 },
  { name: "Peso-meio-médio", short: "Meio-médio", kg: 77 },
  { name: "Peso-médio", short: "Médio", kg: 84 },
  { name: "Peso-meio-pesado", short: "Meio-pesado", kg: 93 },
  { name: "Peso-pesado", short: "Pesado", kg: 120 },
];

export interface OrgDef {
  id: string;
  name: string;
  short: string;
  tier: number;
  color: string;
  accent: string;
  rounds: number;
  purse: [number, number]; // bolsa base (mín, máx) por luta
  size: number; // lutadores na categoria
  events: number; // semanas entre eventos
}

export const ORGS: OrgDef[] = [
  { id: "reg", name: "CIRCUITO REGIONAL", short: "REGIONAL", tier: 0, color: "#3a7d44", accent: "#f2e8cf", rounds: 3, purse: [800, 2500], size: 12, events: 4 },
  { id: "iron", name: "IRON CAGE FC", short: "IRON CAGE", tier: 1, color: "#b5651d", accent: "#ffd166", rounds: 3, purse: [4000, 12000], size: 12, events: 5 },
  { id: "gcs", name: "GLOBAL COMBAT", short: "GLOBAL", tier: 2, color: "#1f5fbf", accent: "#9ad1ff", rounds: 3, purse: [14000, 45000], size: 14, events: 5 },
  { id: "zen", name: "ZENITH FC", short: "ZENITH", tier: 3, color: "#c8102e", accent: "#f4f4f4", rounds: 3, purse: [12000, 160000], size: 18, events: 3 },
];
export const orgById = (id: string) => ORGS.find((o) => o.id === id) ?? ORGS[0];
// nomes originais (para restaurar) e troca de nomes feita em Configurações
export const ORG_DEFAULT_NAMES: Record<string, { name: string; short: string }> = Object.fromEntries(ORGS.map((o) => [o.id, { name: o.name, short: o.short }]));
export function applyOrgNames(map: Record<string, string> | undefined) {
  for (const o of ORGS) {
    const n = map?.[o.id]?.trim();
    o.name = n ? n.toUpperCase() : ORG_DEFAULT_NAMES[o.id].name;
    o.short = n ? n.toUpperCase() : ORG_DEFAULT_NAMES[o.id].short;
  }
}

export const STYLES: { id: Style; name: string; desc: string }[] = [
  { id: "completo", name: "Completo", desc: "Bom em tudo, sem pontos fracos." },
  { id: "boxeador", name: "Boxeador", desc: "Mãos rápidas e trabalho de esquiva." },
  { id: "kickboxer", name: "Kickboxer", desc: "Chutes altos e trocação de distância." },
  { id: "muaythai", name: "Muay thai", desc: "Joelhadas, cotoveladas e clinch." },
  { id: "wrestler", name: "Wrestler", desc: "Quedas, controle e ground and pound." },
  { id: "bjj", name: "Jiu-jitsu", desc: "Finalizações perigosas no chão." },
  { id: "sambo", name: "Sambo", desc: "Arremessos e pressão sufocante." },
  { id: "trocador", name: "Trocador", desc: "Agressivo em pé, mão pesada." },
];
export const styleName = (s: Style) => STYLES.find((x) => x.id === s)?.name ?? s;

/** Pesos de atributo por estilo (quanto cada atributo se destaca). */
export const STYLE_PROFILE: Record<Style, Partial<Attrs>> = {
  completo: {},
  boxeador: { boxe: 16, precisao: 10, defesa: 10, velocidade: 6, kickboxing: -6, jiujitsu: -8, finalizacoes: -8, wrestling: -4 },
  kickboxer: { kickboxing: 18, muayThai: 8, precisao: 6, potencia: 6, wrestling: -10, jiujitsu: -8, quedas: -10, finalizacoes: -8 },
  muaythai: { muayThai: 18, kickboxing: 8, potencia: 6, forca: 4, jiujitsu: -8, quedas: -8, finalizacoes: -6 },
  wrestler: { wrestling: 18, quedas: 16, defQuedas: 14, forca: 8, resistencia: 6, kickboxing: -10, muayThai: -6, precisao: -4 },
  bjj: { jiujitsu: 20, finalizacoes: 18, judo: 6, defesa: -6, potencia: -6, kickboxing: -8, boxe: -6 },
  sambo: { judo: 14, wrestling: 12, quedas: 12, finalizacoes: 8, forca: 8, kickboxing: -8, boxe: -4 },
  trocador: { boxe: 10, potencia: 14, muayThai: 6, kickboxing: 6, defesa: -4, jiujitsu: -10, wrestling: -8, finalizacoes: -8 },
};

export const NAMES: Record<string, { first: string[]; last: string[] }> = {
  BR: {
    first: ["Rafael", "Lucas", "Otávio", "Gabriel", "Mateus", "Diego", "Caio", "Renan", "Bruno", "Felipe", "Igor", "Leandro", "Vitor", "Ramon", "Kauan", "Wesley", "Jefferson", "Everton", "Marcos", "Douglas"],
    last: ["Silva", "Santos", "Oliveira", "Souza", "Costa", "Pereira", "Lima", "Ferreira", "Almeida", "Rocha", "Barbosa", "Cardoso", "Moraes", "Teixeira", "Batista", "Nogueira", "Freitas", "Machado", "Pinheiro", "Moura"],
  },
  US: {
    first: ["Jake", "Tyler", "Marcus", "Cody", "Brandon", "Derek", "Austin", "Kevin", "Dustin", "Chris", "Trevor", "Logan", "Mike", "Shane", "Colby"],
    last: ["Miller", "Johnson", "Carter", "Walker", "Brooks", "Hayes", "Turner", "Collins", "Reed", "Parker", "Hughes", "Foster", "Bennett", "Coleman", "Price"],
  },
  RU: {
    first: ["Rustam", "Magomed", "Ruslan", "Artem", "Dmitri", "Shamil", "Zaur", "Timur", "Aslan", "Murad", "Ilya", "Saygid"],
    last: ["Magomedov", "Volkov", "Abdulaev", "Kurbanov", "Petrov", "Aliyev", "Gadzhiev", "Yandiev", "Smirnov", "Saidov", "Omarov", "Ismailov"],
  },
  IE: { first: ["Sean", "Ronan", "Ciaran", "Darragh", "Paddy", "Liam", "Aidan", "Cian"], last: ["Byrne", "Kelly", "Murphy", "Doyle", "O'Neill", "Walsh", "Brennan", "Gallagher"] },
  GE: { first: ["Giorgi", "Levan", "Tornike", "Luka", "Irakli", "Davit", "Nika"], last: ["Beridze", "Kapanadze", "Gelashvili", "Lomidze", "Tsiklauri", "Japaridze", "Maisuradze"] },
  MX: { first: ["Diego", "Alejandro", "Iván", "Emiliano", "Erik", "Jesús", "Carlos", "Raúl"], last: ["Salazar", "Hernández", "Ortega", "Ramírez", "Moreno", "Castillo", "Vargas", "Mendoza"] },
  JP: { first: ["Ryo", "Kenji", "Takeshi", "Yuki", "Hiroshi", "Daisuke", "Kai"], last: ["Tanaka", "Sato", "Nakamura", "Yamamoto", "Kobayashi", "Ishida", "Okada"] },
  PL: { first: ["Tomasz", "Jan", "Mateusz", "Krzysztof", "Piotr", "Kamil"], last: ["Kowalski", "Nowak", "Wiśniewski", "Zieliński", "Lewandowski", "Mazur"] },
  NG: { first: ["Kwame", "Chidi", "Emeka", "Tunde", "Ayo", "Femi"], last: ["Mensah", "Okafor", "Adeyemi", "Eze", "Nwosu", "Balogun"] },
  FR: { first: ["Étienne", "Benoît", "Nassim", "Kylian", "Mathis", "Hugo"], last: ["Gagnon", "Lefèvre", "Moreau", "Girard", "Dubois", "Lambert"] },
  PT: { first: ["Tiago", "Rúben", "Nuno", "André", "João"], last: ["Ferreira", "Carvalho", "Sousa", "Marques", "Antunes"] },
  AR: { first: ["Santiago", "Matías", "Facundo", "Nicolás", "Lautaro"], last: ["González", "Romero", "Fernández", "Acosta", "Sosa"] },
  CA: { first: ["Étienne", "Logan", "Mathieu", "Ryan", "Owen"], last: ["Gagnon", "Tremblay", "Roy", "Côté", "MacDonald"] },
  AU: { first: ["Jack", "Riley", "Mitch", "Lachlan", "Kai"], last: ["Wilson", "Taylor", "Kelly", "Murray", "Harris"] },
  GB: { first: ["Tom", "Harry", "Leon", "Callum", "Darren"], last: ["Smith", "Fletcher", "Clarke", "Hughes", "Barnes"] },
  NL: { first: ["Sven", "Rico", "Jorrit", "Daan"], last: ["de Vries", "Bakker", "Visser", "Jansen"] },
  KZ: { first: ["Aslan", "Nurlan", "Yerlan", "Damir"], last: ["Kadyrbekov", "Zhumabayev", "Seitkali", "Abenov"] },
  CN: { first: ["Hao", "Li", "Jian", "Bo"], last: ["Zhang", "Wang", "Liu", "Chen"] },
  KR: { first: ["Min-jun", "Hyun-woo", "Seung-woo", "Ji-hoon"], last: ["Kim", "Park", "Choi", "Jung"] },
  CU: { first: ["Yunior", "Alexis", "Osmany", "Dairon"], last: ["Fonseca", "Batista", "Cárdenas", "Rivero"] },
  ES: { first: ["Iker", "Joel", "Pablo", "Sergio"], last: ["Álvarez", "García", "Navarro", "Ruiz"] },
  IT: { first: ["Marco", "Alessio", "Luca", "Mattia"], last: ["Rossi", "Romano", "Conti", "Ricci"] },
  DE: { first: ["Lukas", "Niklas", "Felix", "Jonas"], last: ["Müller", "Schmidt", "Wagner", "Becker"] },
  SE: { first: ["Erik", "Viktor", "Anton", "Oskar"], last: ["Larsen", "Lindqvist", "Berg", "Nilsson"] },
  NZ: { first: ["Kai", "Israel", "Tane", "Dan"], last: ["Hooker", "Ngata", "Parata", "Walker"] },
  CM: { first: ["Emmanuel", "Francis", "Serge", "Paul"], last: ["Okafor", "Mbappé", "Eto", "Ngono"] },
  CL: { first: ["Ignacio", "Diego", "Felipe"], last: ["Bahamondes", "Rojas", "Muñoz"] },
  CO: { first: ["Juan", "Andrés", "Camilo"], last: ["Restrepo", "Gómez", "Valencia"] },
  PE: { first: ["Luis", "Jorge", "Enrique"], last: ["Quispe", "Huamán", "Vargas"] },
  AO: { first: ["Manuel", "Paulo", "Edmilson"], last: ["dos Santos", "Kiala", "Neto"] },
};

export const NICKS = [
  "Furacão", "Trovão", "Pitbull", "Cangaceiro", "Tubarão", "Sniper", "Muralha", "Fenômeno", "Pesadelo", "Relâmpago", "Martelo", "Ciclone",
  "Bala", "Dinamite", "Predador", "Lobo", "Cobra", "Gladiador", "Tigre", "Pantera", "Touro", "Falcão", "Escorpião", "Titã", "Sombra",
  "Carrasco", "Monstro", "Bandido", "Professor", "Guerreiro", "Maestro", "Navalha", "Furioso", "Assassino Silencioso", "Rocha", "Viking",
];

/** Peso de sorteio dos países para lutadores gerados. */
export const COUNTRY_WEIGHTS: [string, number][] = [
  ["BR", 22], ["US", 20], ["RU", 8], ["MX", 5], ["GE", 3], ["IE", 2], ["JP", 3], ["PL", 3], ["NG", 2], ["FR", 3], ["PT", 2], ["AR", 2],
  ["CA", 3], ["AU", 3], ["GB", 4], ["NL", 2], ["KZ", 2], ["CN", 3], ["KR", 2], ["CU", 2], ["ES", 2], ["IT", 2], ["DE", 2], ["SE", 2],
  ["NZ", 1], ["CM", 1], ["CL", 1], ["CO", 1], ["PE", 1], ["AO", 1],
];

export interface LegendDef {
  first: string;
  last: string;
  nick: string;
  country: string;
  div: number;
  style: Style;
  age: number;
  level: number; // média de atributos
  extra: Partial<Attrs>;
  chin: number;
  look: { skin: number; hair: number; beard: number; hairColor?: number; beardColor?: number; body?: "magro" | "atletico" | "musculoso" | "pesado"; tattoos?: string[]; shortBase: string; shortAccent: string; pattern: number };
  trash?: boolean; // provocador
}

export const LEGENDS: LegendDef[] = [
  // Mosca
  { first: "Ryo", last: "Tanaka", nick: "Relâmpago", country: "JP", div: 0, style: "wrestler", age: 31, level: 84, extra: { velocidade: 14, resistencia: 10 }, chin: 74, look: { skin: 1, hair: 2, beard: 0, shortBase: "#111318", shortAccent: "#c8102e", pattern: 1 } },
  { first: "Diego", last: "Salazar", nick: "Furacão", country: "MX", div: 0, style: "trocador", age: 28, level: 81, extra: { boxe: 6 }, chin: 70, look: { skin: 3, hair: 4, beard: 1, shortBase: "#0f7b3f", shortAccent: "#f4f4f4", pattern: 2 } },
  { first: "Kaio", last: "Ribeiro", nick: "Pantera", country: "BR", div: 0, style: "bjj", age: 29, level: 80, extra: {}, chin: 68, look: { skin: 5, hair: 9, beard: 2, shortBase: "#f2b705", shortAccent: "#0f7b3f", pattern: 2 } },
  // Galo
  { first: "Aslan", last: "Kadyrbekov", nick: "Lobo da Estepe", country: "KZ", div: 1, style: "wrestler", age: 30, level: 84, extra: { forca: 8 }, chin: 76, look: { skin: 2, hair: 1, beard: 3, shortBase: "#00a3c4", shortAccent: "#f2b705", pattern: 1 } },
  { first: "Pedro", last: "Valadares", nick: "Cometa", country: "BR", div: 1, style: "kickboxer", age: 26, level: 81, extra: { velocidade: 8 }, chin: 64, look: { skin: 3, hair: 2, beard: 1, shortBase: "#0b3d91", shortAccent: "#f2b705", pattern: 3, tattoos: ["braco"] } },
  { first: "Jordan", last: "Price", nick: "Showtime", country: "US", div: 1, style: "boxeador", age: 29, level: 80, extra: {}, chin: 66, look: { skin: 6, hair: 7, beard: 0, hairColor: 6, shortBase: "#ff4fa0", shortAccent: "#111318", pattern: 7 }, trash: true },
  // Pena
  { first: "Declan", last: "Byrne", nick: "O Rei", country: "IE", div: 2, style: "trocador", age: 33, level: 83, extra: { potencia: 12, precisao: 12, velocidade: 6, wrestling: -6 }, chin: 66, look: { skin: 0, hair: 10, beard: 3, hairColor: 7, beardColor: 7, tattoos: ["peito", "braco"], shortBase: "#111318", shortAccent: "#0f7b3f", pattern: 1 }, trash: true },
  { first: "Josué", last: "Pacheco", nick: "Muralha", country: "BR", div: 2, style: "muaythai", age: 34, level: 84, extra: { muayThai: 10, defQuedas: 14, defesa: 8 }, chin: 76, look: { skin: 4, hair: 1, beard: 1, shortBase: "#0f7b3f", shortAccent: "#f2b705", pattern: 2 } },
  { first: "Kainoa", last: "Kahale", nick: "Maré", country: "US", div: 2, style: "boxeador", age: 30, level: 86, extra: { resistencia: 16, boxe: 8, precisao: 8 }, chin: 90, look: { skin: 4, hair: 4, beard: 2, shortBase: "#f4f4f4", shortAccent: "#00a3c4", pattern: 7, tattoos: ["ombro"] } },
  { first: "Luka", last: "Gelashvili", nick: "Leão", country: "GE", div: 2, style: "completo", age: 27, level: 88, extra: { boxe: 10, potencia: 12, wrestling: 8 }, chin: 82, look: { skin: 1, hair: 2, beard: 2, shortBase: "#c8102e", shortAccent: "#f4f4f4", pattern: 1, tattoos: ["peito"] } },
  // Leve
  { first: "Timur", last: "Aliev", nick: "O Urso", country: "RU", div: 3, style: "sambo", age: 30, level: 90, extra: { wrestling: 14, quedas: 14, resistencia: 10, forca: 8 }, chin: 86, look: { skin: 1, hair: 1, beard: 3, shortBase: "#111318", shortAccent: "#c8102e", pattern: 1 } },
  { first: "Davi", last: "Nascimento", nick: "Polvo", country: "BR", div: 3, style: "bjj", age: 33, level: 85, extra: { finalizacoes: 12, muayThai: 6 }, chin: 62, look: { skin: 3, hair: 0, beard: 2, shortBase: "#0b3d91", shortAccent: "#f2b705", pattern: 2, tattoos: ["costela", "antebraco"] } },
  { first: "Murat", last: "Abdulaev", nick: "Sombra", country: "RU", div: 3, style: "sambo", age: 31, level: 88, extra: { finalizacoes: 10, boxe: 6, defQuedas: 10 }, chin: 80, look: { skin: 1, hair: 1, beard: 3, shortBase: "#f4f4f4", shortAccent: "#c8102e", pattern: 1 } },
  // Meio-médio
  { first: "Étienne", last: "Gagnon", nick: "Le Lion", country: "CA", div: 4, style: "completo", age: 32, level: 89, extra: { quedas: 12, resistencia: 10, precisao: 6 }, chin: 72, look: { skin: 1, hair: 1, beard: 0, shortBase: "#c8102e", shortAccent: "#f4f4f4", pattern: 1 } },
  { first: "Kwame", last: "Mensah", nick: "Pesadelo", country: "NG", div: 4, style: "wrestler", age: 31, level: 86, extra: { forca: 14, potencia: 8 }, chin: 80, look: { skin: 7, hair: 0, beard: 2, body: "musculoso", shortBase: "#0f7b3f", shortAccent: "#f4f4f4", pattern: 1 } },
  { first: "Jorge", last: "Mendez", nick: "Toro", country: "MX", div: 4, style: "boxeador", age: 29, level: 82, extra: { resistencia: 10 }, chin: 84, look: { skin: 3, hair: 4, beard: 4, shortBase: "#111318", shortAccent: "#f2b705", pattern: 3 } },
  // Médio
  { first: "Wellington", last: "Rocha", nick: "Serpente", country: "BR", div: 5, style: "muaythai", age: 34, level: 89, extra: { defesa: 16, precisao: 14, velocidade: 8, wrestling: -8 }, chin: 72, look: { skin: 6, hair: 8, beard: 4, body: "magro", shortBase: "#f2b705", shortAccent: "#0f7b3f", pattern: 2 } },
  { first: "Thiago", last: "Albuquerque", nick: "Machado", country: "BR", div: 5, style: "kickboxer", age: 35, level: 87, extra: { potencia: 18, kickboxing: 10, jiujitsu: -10 }, chin: 78, look: { skin: 4, hair: 1, beard: 0, body: "magro", tattoos: ["braco", "peito"], shortBase: "#111318", shortAccent: "#f2b705", pattern: 1 } },
  { first: "Sven", last: "Larsen", nick: "Viking", country: "SE", div: 5, style: "completo", age: 28, level: 82, extra: {}, chin: 74, look: { skin: 0, hair: 6, beard: 5, hairColor: 5, beardColor: 5, shortBase: "#0b3d91", shortAccent: "#f2b705", pattern: 6 } },
  // Meio-pesado
  { first: "Marcus", last: "Reed", nick: "Phantom", country: "US", div: 6, style: "completo", age: 31, level: 93, extra: { wrestling: 8, precisao: 10, velocidade: 6 }, chin: 86, look: { skin: 6, hair: 0, beard: 2, body: "magro", shortBase: "#f4f4f4", shortAccent: "#111318", pattern: 1, tattoos: ["costela"] } },
  { first: "Tomasz", last: "Kowalski", nick: "Ciclone", country: "PL", div: 6, style: "kickboxer", age: 33, level: 84, extra: { potencia: 12 }, chin: 70, look: { skin: 0, hair: 2, beard: 1, shortBase: "#f4f4f4", shortAccent: "#c8102e", pattern: 1 } },
  // Pesado
  { first: "Darnell", last: "Brooks", nick: "Tanque", country: "US", div: 7, style: "wrestler", age: 35, level: 88, extra: { wrestling: 16, potencia: 10 }, chin: 80, look: { skin: 6, hair: 8, beard: 3, body: "pesado", shortBase: "#111318", shortAccent: "#f2b705", pattern: 1 } },
  { first: "Emmanuel", last: "Okafor", nick: "Martelo", country: "CM", div: 7, style: "trocador", age: 33, level: 85, extra: { potencia: 22, forca: 14, resistencia: -10 }, chin: 82, look: { skin: 7, hair: 0, beard: 1, body: "musculoso", shortBase: "#c8102e", shortAccent: "#111318", pattern: 1 } },
  { first: "Ivan", last: "Petrov", nick: "Gigante", country: "RU", div: 7, style: "sambo", age: 30, level: 83, extra: { forca: 12 }, chin: 78, look: { skin: 0, hair: 1, beard: 2, body: "pesado", shortBase: "#0b3d91", shortAccent: "#c8102e", pattern: 1 } },
];
