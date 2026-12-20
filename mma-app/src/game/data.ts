// Dados fixos: categorias, organizações e nomes por país para os lutadores gerados (os
// lutadores reais do UFC ficam em roster.ts).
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
