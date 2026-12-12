/**
 * Companhias concorrentes controladas pelo jogo. Todas são FICTÍCIAS (nomes, siglas e cores
 * inventados para o jogo); os aeroportos e os modelos de avião que elas usam são reais.
 */
export interface CompetitorDef {
  id: string;
  name: string;
  code: string;
  color: string;
  hub: string;
  /** 0 = conservadora, 1 = agressiva (entra em rotas alheias, guerra de preços). */
  aggression: number;
  /** Tamanho inicial (número de rotas). */
  startRoutes: number;
  reputation: number;
  motto: string;
}

export const COMPETITORS: CompetitorDef[] = [
  { id: "northwind", name: "Northwind Airways", code: "NW", color: "#f97316", hub: "ORD", aggression: 0.55, startRoutes: 22, reputation: 62, motto: "Grande rede norte-americana com foco em volume." },
  { id: "kestrel", name: "Kestrel Airways", code: "KS", color: "#a78bfa", hub: "LHR", aggression: 0.45, startRoutes: 20, reputation: 70, motto: "Tradicional, premium e forte no Atlântico." },
  { id: "solaria", name: "Solaria Air", code: "SL", color: "#facc15", hub: "MAD", aggression: 0.6, startRoutes: 16, reputation: 58, motto: "Tarifas agressivas na Europa e América Latina." },
  { id: "vela", name: "Vela Airlines", code: "VL", color: "#e11d48", hub: "DXB", aggression: 0.5, startRoutes: 18, reputation: 75, motto: "Superconector do Golfo com aviões grandes." },
  { id: "orion", name: "Orion Pacific", code: "OP", color: "#14b8a6", hub: "SIN", aggression: 0.4, startRoutes: 18, reputation: 74, motto: "Serviço de excelência em toda a Ásia." },
  { id: "hikari", name: "Hikari Air", code: "HK", color: "#ec4899", hub: "HND", aggression: 0.35, startRoutes: 16, reputation: 72, motto: "Pontualidade e eficiência japonesas." },
  { id: "savana", name: "Savana Air", code: "SV", color: "#84cc16", hub: "JNB", aggression: 0.45, startRoutes: 12, reputation: 55, motto: "Conecta o sul da África ao mundo." },
  { id: "altiplano", name: "Altiplano Airways", code: "AP", color: "#60a5fa", hub: "LIM", aggression: 0.5, startRoutes: 12, reputation: 57, motto: "A rede andina que quer dominar a América do Sul." },
  { id: "borealis", name: "Borealis Air", code: "BO", color: "#2dd4bf", hub: "YYZ", aggression: 0.4, startRoutes: 12, reputation: 60, motto: "Norte-americana com vocação transatlântica." },
];

/** Concorrente doméstico criado no país da base do jogador (se nenhum outro tiver hub lá). */
export const HOME_RIVAL: Omit<CompetitorDef, "hub"> = {
  id: "celeste",
  name: "Celeste Linhas Aéreas",
  code: "CL",
  color: "#22c55e",
  aggression: 0.65,
  startRoutes: 9,
  reputation: 56,
  motto: "Rival doméstica: briga por cada passageiro no seu mercado.",
};
