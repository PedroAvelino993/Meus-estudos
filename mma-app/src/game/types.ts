// Modelo de dados da carreira (salvo no navegador).
import type { Appearance, LogoSlot } from "../art/appearance";
import type { Attrs, FightResult, Plan, Style } from "../fight/engine";

export interface Record3 {
  w: number;
  l: number;
  d: number;
  ko: number;
  sub: number;
  dec: number;
}

export interface FightLog {
  week: number;
  opp: string; // id
  oppName: string;
  org: string;
  win: boolean | null;
  method: string;
  detail: string;
  round: number;
  time: string;
  title: boolean;
  purse: number;
  bonus: number;
}

export interface Fighter {
  id: string;
  first: string;
  last: string;
  nick: string;
  country: string;
  age: number;
  div: number;
  style: Style;
  attrs: Attrs;
  chin: number;
  potential: number; // teto médio de atributos (NPCs)
  appSeed: number; // aparência gerada (NPCs)
  app?: Appearance; // aparência fixa (jogador e lendas)
  rec: Record3;
  org: string;
  rating: number; // força para o ranking (tipo Elo)
  pop: number; // 0–100
  streak: number;
  lastWeek: number; // semana da última luta
  injury: number; // semanas fora
  legend?: boolean;
  real?: boolean; // lutador real do UFC
  trash?: boolean;
  retired?: boolean;
  log: FightLog[];
  titleDefs?: number;
}

export interface Contract {
  org: string;
  fightsLeft: number;
  purse: number;
  win: number; // bônus de vitória
  exclusive: boolean;
}

export interface Booking {
  opp: string;
  week: number;
  org: string;
  event: string;
  title: boolean;
  purse: number;
  win: number;
  rounds: number;
  camp: number; // treinos feitos na preparação
  study: number; // estudo do adversário (0–1)
}

export interface FightOffer {
  id: string;
  kind: "luta";
  opp: string;
  weeks: number; // semanas até a luta
  org: string;
  event: string;
  title: boolean;
  purse: number;
  win: number;
  rounds: number;
  short?: boolean; // substituição em cima da hora
  expires: number; // semana
}
export interface ContractOffer {
  id: string;
  kind: "contrato";
  org: string;
  fights: number;
  purse: number;
  win: number;
  expires: number;
}
export type Offer = FightOffer | ContractOffer;

export interface SponsorDeal {
  brand: string;
  perFight: number;
  signing: number;
  weeksLeft: number;
  exclusive: boolean;
  campaign: boolean; // exige campanha (uma semana de gravação)
  campaignDone: boolean;
}

export interface CareerEvent {
  id: string;
  type: "entrevista" | "provocacao" | "patrocinio" | "convite" | "treinador" | "academia" | "campanha" | "lesao" | "noticia" | "ranking" | "oferta" | "rival";
  title: string;
  text: string;
  icon: string;
  week: number;
  choices: { id: string; label: string; hint?: string }[];
  data?: Record<string, unknown>;
  // eventos informativos somem sozinhos
  info?: boolean;
}

export interface Post {
  id: string;
  week: number;
  author: string;
  handle: string;
  kind: "fa" | "midia" | "rival" | "voce" | "marca" | "hater";
  text: string;
  likes: number;
}

export interface Coach {
  id: string;
  name: string;
  area: "trocacao" | "luta" | "fisico";
  level: number; // 1–3
  weekly: number;
}

export interface KitLogo {
  brand: string;
  slot: LogoSlot;
  size: number;
}

export interface Player {
  fighterId: string;
  money: number;
  followers: number;
  gym: number; // 0 garagem … 3 equipe de elite
  coaches: Coach[];
  fatigue: number; // 0–100
  morale: number; // 0–100
  plan: Plan;
  contract: Contract | null;
  booking: Booking | null;
  sponsors: SponsorDeal[];
  kitLogos: KitLogo[];
  trainingLog: { week: number; id: string; gains: Partial<Attrs> }[];
  attrHistory: { week: number; avg: number }[];
  rivals: Record<string, number>; // id → intensidade
  belts: number;
  defenses: number;
  titleShots: number;
  peakRank: number | null;
  peakPop: number;
  earnings: number;
  bonuses: number;
  pendingResult?: PostFight | null;
  retiredWeek?: number;
  lastTrain: number; // semana do último treino
}

export interface PostFight {
  result: FightResult;
  oppId: string;
  purse: number;
  winBonus: number;
  perf: number;
  sponsorPay: number;
  followersDelta: number;
  rankBefore: number | null;
  rankAfter: number | null;
  orgBefore: string;
  title: boolean;
  becameChamp: boolean;
  headlines: string[];
}

export interface Settings {
  sound: boolean;
  speed: 1 | 2;
  timer: boolean;
  names: Record<string, string>; // substituições de nome (id → "Nome Sobrenome|Apelido")
  orgNames: Record<string, string>;
}

export interface Career {
  v: 1;
  seed: number;
  week: number; // semanas desde o início
  startYear: number;
  div: number;
  fighters: Record<string, Fighter>;
  champs: Record<string, string | null>; // org → id do campeão
  player: Player;
  offers: Offer[];
  events: CareerEvent[];
  feed: Post[];
  news: { week: number; text: string }[];
  nextEventWeek: Record<string, number>;
  uid: number;
  finished?: boolean;
}
