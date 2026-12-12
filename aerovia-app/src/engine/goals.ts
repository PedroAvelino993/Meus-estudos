import { AIRCRAFT_BY_ID } from "../data/aircraft";
import type { GameState } from "./types";

export interface GoalDef {
  id: string;
  title: string;
  hint: string;
  reward: number;
  xp: number;
  progress: (s: GameState, ctx: GoalCtx) => [number, number];
}

export interface GoalCtx {
  companyValue: number;
  profit30: number;
  rank: number;
}

const jets = (s: GameState) => s.fleet.filter((a) => AIRCRAFT_BY_ID[a.model].family !== "turboprop").length;
const wide = (s: GameState) => s.fleet.filter((a) => ["widebody", "superjumbo"].includes(AIRCRAFT_BY_ID[a.model].family)).length;
const hubs = (s: GameState) => Object.values(s.stations).filter((x) => x.hub).length;

/** Metas sequenciais de expansão (uma de cada vez, com recompensa). */
export const GOALS: GoalDef[] = [
  { id: "g1", title: "Inaugure sua primeira rota", hint: "Abra Rotas → Nova rota e escolha um destino ao alcance do seu avião.", reward: 250_000, xp: 500, progress: (s) => [Math.min(1, s.routes.length), 1] },
  { id: "g2", title: "Transporte 2.000 passageiros", hint: "Deixe o avião voando. Aumente a frequência se a ocupação estiver alta.", reward: 300_000, xp: 800, progress: (s) => [Math.min(s.stats.pax, 2000), 2000] },
  { id: "g3", title: "Tenha 2 aeronaves", hint: "Compre ou faça leasing em Comprar aeronaves. Leasing exige pouco dinheiro na entrada.", reward: 400_000, xp: 1000, progress: (s) => [Math.min(s.fleet.length, 2), 2] },
  { id: "g4", title: "Opere 4 rotas", hint: "Cada rota precisa de pelo menos um avião designado.", reward: 500_000, xp: 1500, progress: (s) => [Math.min(s.routes.length, 4), 4] },
  { id: "g5", title: "Tenha estações em 6 aeroportos", hint: "Ao criar uma rota para um aeroporto novo, a estação é aberta automaticamente.", reward: 600_000, xp: 2000, progress: (s) => [Math.min(Object.keys(s.stations).length, 6), 6] },
  { id: "g6", title: "Lucre US$ 1 milhão em 30 dias", hint: "Corte rotas no prejuízo e ajuste as tarifas pela ocupação.", reward: 800_000, xp: 3000, progress: (_s, c) => [Math.max(0, Math.min(c.profit30, 1_000_000)), 1_000_000] },
  { id: "g7", title: "Coloque seu primeiro jato na frota", hint: "O E175-E2 é liberado no nível 2.", reward: 1_000_000, xp: 3000, progress: (s) => [Math.min(jets(s), 1), 1] },
  { id: "g8", title: "Abra uma rota internacional", hint: "No nível 3 você pode voar para outros países do seu continente.", reward: 1_500_000, xp: 5000, progress: (s) => [Math.min(s.stats.countriesServed.length - 1, 1), 1] },
  { id: "g9", title: "Tenha 10 aeronaves", hint: "Frota maior = mais frequência e mais mercados.", reward: 2_000_000, xp: 8000, progress: (s) => [Math.min(s.fleet.length, 10), 10] },
  { id: "g10", title: "Transporte 250 mil passageiros", hint: "Aviões maiores em rotas cheias aceleram o crescimento.", reward: 3_000_000, xp: 12000, progress: (s) => [Math.min(s.stats.pax, 250_000), 250_000] },
  { id: "g11", title: "Transforme um 2º aeroporto em hub", hint: "Em Aeroportos, escolha uma estação média ou grande e construa um hub (nível 4).", reward: 4_000_000, xp: 15000, progress: (s) => [Math.min(hubs(s), 2), 2] },
  { id: "g12", title: "Voe para 5 países", hint: "Rotas internacionais abrem novos mercados.", reward: 5_000_000, xp: 20000, progress: (s) => [Math.min(s.stats.countriesServed.length, 5), 5] },
  { id: "g13", title: "Abra uma rota intercontinental", hint: "Disponível no nível 6, com aviões de longo alcance (A321neo cruza alguns oceanos).", reward: 8_000_000, xp: 30000, progress: (s) => [Math.min(s.stats.continentsServed.length - 1, 1), 1] },
  { id: "g14", title: "Coloque um widebody na frota", hint: "A330-900 no nível 7, 787-9 no nível 8.", reward: 10_000_000, xp: 40000, progress: (s) => [Math.min(wide(s), 1), 1] },
  { id: "g15", title: "Tenha 25 aeronaves", hint: "Use leasing para crescer sem esvaziar o caixa.", reward: 12_000_000, xp: 50000, progress: (s) => [Math.min(s.fleet.length, 25), 25] },
  { id: "g16", title: "Opere 50 rotas", hint: "Hubs bem conectados aumentam a demanda de todas as rotas que passam por eles.", reward: 15_000_000, xp: 70000, progress: (s) => [Math.min(s.routes.length, 50), 50] },
  { id: "g17", title: "Voe para 4 continentes", hint: "Rotas de longo alcance a partir dos seus hubs.", reward: 20_000_000, xp: 90000, progress: (s) => [Math.min(s.stats.continentsServed.length, 4), 4] },
  { id: "g18", title: "Valor da empresa de US$ 1 bilhão", hint: "Aeronaves próprias contam no valor da empresa; dívidas descontam.", reward: 25_000_000, xp: 120000, progress: (_s, c) => [Math.max(0, Math.min(c.companyValue, 1e9)), 1e9] },
  { id: "g19", title: "Tenha 60 aeronaves", hint: "Uma companhia global precisa de escala.", reward: 30_000_000, xp: 160000, progress: (s) => [Math.min(s.fleet.length, 60), 60] },
  { id: "g20", title: "Opere um Airbus A380-800", hint: "Liberado no nível 10, só para aeroportos muito grandes.", reward: 40_000_000, xp: 200000, progress: (s) => [Math.min(s.fleet.filter((a) => a.model === "a380-800").length, 1), 1] },
  { id: "g21", title: "Voe para 30 países", hint: "Espalhe a rede pelo mundo.", reward: 50_000_000, xp: 250000, progress: (s) => [Math.min(s.stats.countriesServed.length, 30), 30] },
  { id: "g22", title: "Seja a nº 1 do ranking mundial", hint: "O ranking usa o valor da empresa.", reward: 100_000_000, xp: 500000, progress: (_s, c) => [c.rank === 1 ? 1 : 0, 1] },
  { id: "g23", title: "Opere 200 rotas", hint: "Centenas de rotas: você virou uma gigante global.", reward: 150_000_000, xp: 800000, progress: (s) => [Math.min(s.routes.length, 200), 200] },
  { id: "g24", title: "Transporte 50 milhões de passageiros", hint: "A meta final de uma lenda da aviação.", reward: 250_000_000, xp: 1_500_000, progress: (s) => [Math.min(s.stats.pax, 50_000_000), 50_000_000] },
];

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  icon: string;
  test: (s: GameState, c: GoalCtx) => boolean;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first-flight", title: "Rodas recolhidas", desc: "Complete o primeiro voo comercial.", icon: "PlaneTakeoff", test: (s) => s.stats.flights >= 1 },
  { id: "full", title: "Casa cheia", desc: "Complete um voo com 100% de ocupação.", icon: "Users", test: (s) => s.stats.fullFlights >= 1 },
  { id: "f100", title: "Cem decolagens", desc: "Complete 100 voos.", icon: "Repeat", test: (s) => s.stats.flights >= 100 },
  { id: "f1000", title: "Mil decolagens", desc: "Complete 1.000 voos.", icon: "Repeat2", test: (s) => s.stats.flights >= 1000 },
  { id: "f10000", title: "Dez mil decolagens", desc: "Complete 10.000 voos.", icon: "Infinity", test: (s) => s.stats.flights >= 10000 },
  { id: "pax100k", title: "Cidade voadora", desc: "Transporte 100 mil passageiros.", icon: "Building", test: (s) => s.stats.pax >= 100_000 },
  { id: "pax1m", title: "Um milhão a bordo", desc: "Transporte 1 milhão de passageiros.", icon: "Crown", test: (s) => s.stats.pax >= 1_000_000 },
  { id: "km1m", title: "Volta à Lua (e mais)", desc: "Voe 1 milhão de km.", icon: "Moon", test: (s) => s.stats.km >= 1_000_000 },
  { id: "km100m", title: "Rumo a Marte", desc: "Voe 100 milhões de km.", icon: "Rocket", test: (s) => s.stats.km >= 100_000_000 },
  { id: "long", title: "Ultra longo curso", desc: "Opere uma rota com mais de 10.000 km.", icon: "Globe2", test: (s) => s.stats.maxRouteKm >= 10_000 },
  { id: "c10", title: "Passaporte carimbado", desc: "Voe para 10 países.", icon: "Stamp", test: (s) => s.stats.countriesServed.length >= 10 },
  { id: "c25", title: "Cidadão do mundo", desc: "Voe para 25 países.", icon: "Earth", test: (s) => s.stats.countriesServed.length >= 25 },
  { id: "allcont", title: "Seis continentes", desc: "Voe para todos os continentes habitados.", icon: "Map", test: (s) => s.stats.continentsServed.length >= 6 },
  { id: "models6", title: "Colecionador", desc: "Opere 6 modelos diferentes.", icon: "Layers", test: (s) => s.stats.modelsOwned.length >= 6 },
  { id: "models12", title: "Catálogo completo", desc: "Opere todos os 12 modelos.", icon: "LibraryBig", test: (s) => s.stats.modelsOwned.length >= 12 },
  { id: "hub3", title: "Mestre dos hubs", desc: "Tenha 3 hubs.", icon: "Network", test: (s) => Object.values(s.stations).filter((x) => x.hub).length >= 3 },
  { id: "rep80", title: "Amada pelos passageiros", desc: "Alcance reputação 80.", icon: "Heart", test: (s) => s.reputation >= 80 },
  { id: "cash100m", title: "Cofre cheio", desc: "Tenha US$ 100 milhões em caixa.", icon: "Landmark", test: (s) => s.cash >= 100_000_000 },
  { id: "value1b", title: "Unicórnio dos céus", desc: "Valor da empresa de US$ 1 bilhão.", icon: "Gem", test: (_s, c) => c.companyValue >= 1e9 },
  { id: "nodebt", title: "Sem dívidas", desc: "Tenha 20 aeronaves e nenhum empréstimo.", icon: "ShieldCheck", test: (s) => s.fleet.length >= 20 && s.loans.length === 0 },
  { id: "maint50", title: "Manutenção em dia", desc: "Faça 50 revisões programadas.", icon: "Wrench", test: (s) => s.stats.maintDone >= 50 },
  { id: "upgmax", title: "Excelência", desc: "Leve uma melhoria ao nível máximo.", icon: "Sparkles", test: (s) => Object.values(s.upgrades).some((v) => v >= 5) },
  { id: "shuttle", title: "Ponte aérea", desc: "Opere 12 idas e voltas por dia numa mesma rota.", icon: "ArrowLeftRight", test: (s) => s.routes.some((r) => r.today.flights >= 24 || r.days.some((d) => d.flights >= 24)) },
  { id: "top3", title: "No pódio", desc: "Fique entre as 3 maiores do ranking.", icon: "Medal", test: (_s, c) => c.rank <= 3 },
  { id: "top1", title: "Número 1", desc: "Lidere o ranking mundial.", icon: "Trophy", test: (_s, c) => c.rank === 1 },
];
