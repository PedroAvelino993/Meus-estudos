export type UpgradeId =
  | "fuel"
  | "ops"
  | "maint"
  | "reputation"
  | "marketing"
  | "service"
  | "revenue"
  | "infra"
  | "airport"
  | "crew"
  | "cargo";

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  icon: string;
  description: string;
  /** Texto do efeito por nível. */
  effect: (lvl: number) => string;
  cost: (nextLvl: number) => number;
  maxLevel: number;
  minCompanyLevel: number;
}

const curve = (base: number, mult = 2.6) => (n: number) => Math.round(base * Math.pow(mult, n - 1));
const pct = (v: number) => `${Math.round(v * 100)}%`;

export const UPGRADES: UpgradeDef[] = [
  {
    id: "fuel", name: "Eficiência de combustível", icon: "Fuel",
    description: "Planejamento de rotas, peso e procedimentos de economia de combustível.",
    effect: (l) => `−${pct(0.03 * l)} de combustível em todos os voos`,
    cost: curve(600_000), maxLevel: 5, minCompanyLevel: 1,
  },
  {
    id: "ops", name: "Eficiência operacional", icon: "Timer",
    description: "Embarque mais rápido, equipes de rampa e processos de solo.",
    effect: (l) => `−${pct(0.08 * l)} no tempo de solo entre voos`,
    cost: curve(450_000), maxLevel: 5, minCompanyLevel: 1,
  },
  {
    id: "maint", name: "Programa de manutenção", icon: "Wrench",
    description: "Engenharia de manutenção, peças de reposição e mecânicos certificados.",
    effect: (l) => `−${pct(0.08 * l)} no custo de manutenção e −${pct(0.1 * l)} no desgaste`,
    cost: curve(500_000), maxLevel: 5, minCompanyLevel: 1,
  },
  {
    id: "reputation", name: "Atendimento ao cliente", icon: "HeartHandshake",
    description: "Central de atendimento, programa de fidelidade e compensação de atrasos.",
    effect: (l) => `+${3 * l} pontos de reputação permanente`,
    cost: curve(700_000), maxLevel: 5, minCompanyLevel: 2,
  },
  {
    id: "marketing", name: "Marketing", icon: "Megaphone",
    description: "Campanhas de mídia, parcerias e vendas online.",
    effect: (l) => `+${pct(0.05 * l)} de demanda em todas as rotas`,
    cost: curve(800_000), maxLevel: 5, minCompanyLevel: 1,
  },
  {
    id: "service", name: "Serviço de bordo", icon: "Coffee",
    description: "Refeições, entretenimento e assentos mais confortáveis.",
    effect: (l) => `Passageiros aceitam tarifas ${pct(0.04 * l)} maiores e +${l} de reputação`,
    cost: curve(900_000), maxLevel: 5, minCompanyLevel: 2,
  },
  {
    id: "revenue", name: "Gestão de receita", icon: "LineChart",
    description: "Precificação dinâmica e venda de classes tarifárias.",
    effect: (l) => `+${pct(0.035 * l)} na receita por passageiro`,
    cost: curve(1_100_000), maxLevel: 5, minCompanyLevel: 3,
  },
  {
    id: "infra", name: "Infraestrutura", icon: "Warehouse",
    description: "Hangares próprios, centro de controle operacional e TI.",
    effect: (l) => `−${pct(0.1 * l)} no aluguel das estações e revisões ${pct(0.12 * l)} mais rápidas`,
    cost: curve(1_000_000), maxLevel: 5, minCompanyLevel: 2,
  },
  {
    id: "airport", name: "Gestão aeroportuária", icon: "Building2",
    description: "Contratos de longo prazo com aeroportos e handling próprio.",
    effect: (l) => `−${pct(0.07 * l)} nas taxas aeroportuárias e de navegação`,
    cost: curve(750_000), maxLevel: 5, minCompanyLevel: 1,
  },
  {
    id: "crew", name: "Treinamento de tripulação", icon: "GraduationCap",
    description: "Centro de treinamento, simuladores e escalas otimizadas.",
    effect: (l) => `−${pct(0.05 * l)} no custo de tripulação e +${l} de reputação`,
    cost: curve(650_000), maxLevel: 5, minCompanyLevel: 1,
  },
  {
    id: "cargo", name: "Divisão de cargas", icon: "Package",
    description: "Venda do espaço livre no porão para cargas e correio.",
    effect: (l) => `+${pct(0.25 * l)} na receita de carga`,
    cost: curve(550_000), maxLevel: 5, minCompanyLevel: 2,
  },
];

export const UPGRADE_BY_ID = Object.fromEntries(UPGRADES.map((u) => [u.id, u])) as Record<UpgradeId, UpgradeDef>;

export function emptyUpgrades(): Record<UpgradeId, number> {
  return Object.fromEntries(UPGRADES.map((u) => [u.id, 0])) as Record<UpgradeId, number>;
}
