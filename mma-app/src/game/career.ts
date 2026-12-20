// Regras da carreira: criação do mundo, semanas, NPCs, ranking, ofertas, treino, patrocínio,
// eventos fora do octógono, rede social, idade, lesões, aposentadoria e salvamento.
import type { Appearance } from "../art/appearance";
import { BRANDS, brandById } from "../art/logos";
import { ATTR_KEYS, simulateFight, type Attrs, type FightResult, type Plan, type Style } from "../fight/engine";
import { DIVISIONS, ORGS, orgById } from "./data";
import { appOf, attrAvg, clamp, fighterIn, genAttrs, genFighter, pick, randInt, rng, type Rng } from "./gen";
import { lowerFor, realFighter, rosterFor } from "./roster";
import { FAN_HANDLES, hater, lossPost, MEDIA, rivalTaunt, selfPost, winPost } from "./text";
import type { Career, CareerEvent, Coach, ContractOffer, Fighter, FightOffer, Player, Post, PostFight, SponsorDeal } from "./types";

export const SAVE_KEY = "mma-legacy-save-v1";

export interface NewPlayerInput {
  first: string;
  last: string;
  nick: string;
  country: string;
  age: number;
  div: number;
  style: Style;
  app: Appearance;
}

export const GYMS = [
  { name: "Academia do bairro", mul: 1, cost: 40, fee: 0 },
  { name: "Equipe regional forte", mul: 1.25, cost: 150, fee: 2500 },
  { name: "Centro de treinamento nacional", mul: 1.5, cost: 500, fee: 15000 },
  { name: "Equipe de elite internacional", mul: 1.85, cost: 1500, fee: 60000 },
];

// ------------------------------------------------------------------ utilidades
let R: Rng = rng(1);
const uid = (c: Career, p = "x") => `${p}${++c.uid}`;
export const player = (c: Career) => c.fighters[c.player.fighterId];
export const money = (n: number) => `$ ${Math.round(n).toLocaleString("pt-BR")}`;
export const popOf = (followers: number) => clamp(Math.round((Math.log10(Math.max(1, followers)) - 2.3) * 22), 0, 100);
export const yearOf = (c: Career) => c.startYear + Math.floor(c.week / 52);
export const weekOfYear = (c: Career) => (c.week % 52) + 1;
export const fmtFollowers = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1).replace(".", ",")} mi` : n >= 1e3 ? `${(n / 1e3).toFixed(n >= 1e4 ? 0 : 1).replace(".", ",")} mil` : String(Math.round(n)));

// nomes editados pelo jogador (Configurações › Editar nomes): id -> "Nome Sobrenome|Apelido"
let NAMES: Record<string, string> = {};
export function setNameOverrides(n: Record<string, string> | undefined) {
  NAMES = n ?? {};
}
export function nameOf(_c: Career | null, f: Fighter) {
  const o = NAMES[f.id];
  if (o && o.split("|")[0].trim()) return o.split("|")[0].trim();
  return `${f.first} ${f.last}`;
}
export function lastOf(f: Fighter) {
  if (!NAMES[f.id]?.split("|")[0].trim()) return f.last.replace(/ Jr\.$/, "");
  const n = nameOf(null, f).split(" ");
  return n[n.length - 1];
}
export function nickOf(f: Fighter) {
  const o = NAMES[f.id];
  if (o && o.includes("|") && o.split("|")[1].trim()) return o.split("|")[1].trim();
  return f.nick;
}
/** Perfil (fictício) do lutador na rede social do jogo. */
export const handleOf = (f: Fighter) => "@" + lastOf(f).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9_]/g, "");
export const recStr = (f: Fighter) => `${f.rec.w}-${f.rec.l}-${f.rec.d}`;

// ------------------------------------------------------------------ criação
export function newCareer(inp: NewPlayerInput, seed = Math.floor(Math.random() * 1e9)): Career {
  R = rng(seed);
  const c: Career = {
    v: 1,
    seed,
    week: 0,
    startYear: 2027,
    div: inp.div,
    fighters: {},
    champs: {},
    player: null as unknown as Player,
    offers: [],
    events: [],
    feed: [],
    news: [],
    nextEventWeek: {},
    uid: 0,
  };
  // elenco real do UFC na organização principal (campeão, top 15 e lendas da categoria)
  const real = rosterFor(inp.div);
  for (const { def } of real) c.fighters[def.id] = realFighter(def, inp.div, "zen");
  // NPCs gerados completam as organizações
  const levels: Record<string, [number, number]> = { reg: [33, 49], iron: [45, 60], gcs: [55, 71], zen: [64, 84] };
  // os demais lutadores reais do UFC vão para as ligas menores (os mais experientes no Global)
  const lower = lowerFor(inp.div);
  for (const o of [...ORGS].reverse()) {
    const n = o.id === "zen" ? Math.max(0, o.size - real.length) : o.size;
    for (let i = 0; i < n; i++) {
      const L = o.id === "zen" ? undefined : lower.shift();
      const id = L ? L.id : uid(c, "n");
      const lv = levels[o.id][0] + (L ? (1 - i / n) * 0.7 + R() * 0.3 : R()) * (levels[o.id][1] - levels[o.id][0]);
      const f = genFighter(id, Math.floor(R() * 1e9), inp.div, lv, o.id, L?.age);
      if (L) {
        const [w, l, d] = L.rec;
        const ko = Math.min(w, f.rec.ko), sub = Math.min(w - ko, f.rec.sub);
        Object.assign(f, { first: L.first, last: L.last, nick: L.nick, country: L.country, real: true, rec: { w, l, d, ko, sub, dec: w - ko - sub } });
      }
      c.fighters[id] = f;
    }
    c.nextEventWeek[o.id] = 1 + Math.floor(R() * o.events);
  }
  // campeões (na principal, o campeão real da categoria)
  const realChamp = real.find((x) => x.rank === 0)?.def;
  for (const o of ORGS) {
    const list = orgFighters(c, o.id).sort((a, b) => b.rating - a.rating);
    const champ = o.id === "zen" && realChamp ? c.fighters[realChamp.id] : list[0];
    c.champs[o.id] = champ?.id ?? null;
    if (champ) champ.titleDefs = o.id === "zen" && realChamp ? realChamp.titleDefs : randInt(R, 0, 2);
  }
  // jogador
  const startLevel = 36 + (inp.age - 18) * 1.1;
  const attrs = genAttrs(rng(seed + 1), inp.style, startLevel);
  const pf: Fighter = {
    id: "player",
    first: inp.first,
    last: inp.last,
    nick: inp.nick,
    country: inp.country,
    age: inp.age,
    div: inp.div,
    style: inp.style,
    attrs,
    chin: 62,
    potential: clamp(90 - (inp.age - 18) * 1.4, 70, 90),
    appSeed: 0,
    app: inp.app,
    rec: { w: 0, l: 0, d: 0, ko: 0, sub: 0, dec: 0 },
    org: "reg",
    rating: 1000 + (startLevel - 50) * 14,
    pop: 2,
    streak: 0,
    lastWeek: -10,
    injury: 0,
    log: [],
  };
  c.fighters.player = pf;
  c.player = {
    fighterId: "player",
    money: 1500,
    followers: 320,
    gym: 0,
    coaches: [],
    fatigue: 10,
    morale: 70,
    plan: "equilibrado",
    contract: null,
    booking: null,
    sponsors: [],
    kitLogos: [],
    trainingLog: [],
    attrHistory: [{ week: 0, avg: attrAvg(attrs) }],
    rivals: {},
    belts: 0,
    defenses: 0,
    titleShots: 0,
    peakRank: null,
    peakPop: 2,
    earnings: 0,
    bonuses: 0,
    pendingResult: null,
    lastTrain: -1,
  };
  addNews(c, `${inp.first} ${inp.last} começa a carreira no ${ORGS[0].name}.`);
  post(c, "voce", `${inp.first} ${inp.last}`, "@voce", "Começando hoje o sonho. Um dia de cada vez. 🥊", 12);
  genFightOffers(c);
  addEvent(c, {
    type: "noticia",
    icon: "spark",
    title: "Bem-vindo ao MMA LEGACY",
    text: "Treine, aceite lutas e suba do circuito regional até o ZENITH FC. Toque em PRÓXIMA LUTA para ver as propostas.",
    choices: [{ id: "ok", label: "Bora!" }],
    info: true,
  });
  return c;
}

export const orgFighters = (c: Career, org: string) => Object.values(c.fighters).filter((f) => f.org === org && !f.retired);

/** Ranking de uma organização (sem o campeão). */
export function rankings(c: Career, org: string): Fighter[] {
  const champ = c.champs[org];
  return orgFighters(c, org)
    // o jogador só entra no ranking depois de lutar na organização
    .filter((f) => f.id !== champ && (f.id !== "player" || f.log.some((l) => l.org === org)))
    .sort((a, b) => b.rating - a.rating);
}
/** 0 = campeão, 1..N = posição, null = sem ranking. */
export function rankOf(c: Career, id: string): number | null {
  const f = c.fighters[id];
  if (!f) return null;
  if (c.champs[f.org] === id) return 0;
  const list = rankings(c, f.org);
  const max = f.org === "zen" ? 15 : 10;
  const i = list.findIndex((x) => x.id === id);
  return i >= 0 && i < max ? i + 1 : null;
}
export const rankLabel = (r: number | null) => (r === 0 ? "Campeão" : r ? `#${r}` : "Sem ranking");

// ------------------------------------------------------------------ notícias e rede social
function addNews(c: Career, text: string) {
  c.news.unshift({ week: c.week, text });
  c.news = c.news.slice(0, 40);
}
function post(c: Career, kind: Post["kind"], author: string, handle: string, text: string, likes: number) {
  c.feed.unshift({ id: uid(c, "p"), week: c.week, author, handle, kind, text, likes: Math.round(likes) });
  c.feed = c.feed.slice(0, 60);
}
function addEvent(c: Career, e: Omit<CareerEvent, "id" | "week">) {
  c.events.unshift({ ...e, id: uid(c, "e"), week: c.week });
  c.events = c.events.slice(0, 6);
}

// ------------------------------------------------------------------ ofertas de luta
function purseFor(org: string, rank: number | null, pop: number) {
  const o = orgById(org);
  const t = rank === 0 ? 1 : rank ? clamp(1 - (rank - 1) / 15, 0.1, 1) * 0.7 : 0.05;
  const base = o.purse[0] + (o.purse[1] - o.purse[0]) * (t * 0.75 + (pop / 100) * 0.25);
  return Math.round(base / 50) * 50;
}

export function genFightOffers(c: Career) {
  const p = player(c);
  const pl = c.player;
  if (pl.booking || p.injury > 0) return;
  if (c.offers.some((o) => o.kind === "luta")) return;
  const org = p.org;
  const pool = orgFighters(c, org).filter((f) => f.id !== "player" && f.injury === 0 && !f.retired);
  if (!pool.length) return;
  const myRank = org === p.org ? rankOf(c, "player") : null;
  const champ = c.champs[org];
  const offers: FightOffer[] = [];
  const o = orgById(org);
  const rounds = o.rounds;
  const pop = popOf(pl.followers);
  // disputa de cinturão
  const iAmChamp = champ === "player";
  const sorted = rankings(c, org).filter((f) => f.id !== "player");
  if (iAmChamp && sorted[0]) {
    offers.push(mkOffer(c, sorted[0], org, true, 5));
  } else if (champ && champ !== "player" && myRank !== null && (myRank === 1 || (myRank <= 3 && p.streak >= 3) || (org !== "zen" && myRank <= 2 && p.streak >= 2))) {
    const ch = c.fighters[champ];
    if (ch && ch.injury === 0) offers.push(mkOffer(c, ch, org, true, org === "zen" ? 5 : 5));
  }
  // lutas normais: adversários perto da posição do jogador
  const ratingSorted = pool.filter((f) => f.id !== champ).sort((a, b) => Math.abs(a.rating - p.rating) - Math.abs(b.rating - p.rating));
  const near = ratingSorted.slice(0, 6);
  const tough = pool.filter((f) => f.id !== champ && f.rating > p.rating + 30).sort((a, b) => a.rating - b.rating)[0];
  const a = near[Math.floor(R() * Math.min(3, near.length))];
  if (a) offers.push(mkOffer(c, a, org, false, rounds));
  const b = tough && tough.id !== a?.id ? tough : near.find((f) => f.id !== a?.id);
  if (b && offers.length < 3) offers.push(mkOffer(c, b, org, false, rounds));
  // substituição em cima da hora numa organização maior (rara)
  if (o.tier < 3 && R() < 0.08 && p.rec.w >= 2) {
    const up = ORGS[o.tier + 1];
    const cand = orgFighters(c, up.id).filter((f) => f.injury === 0 && f.id !== c.champs[up.id]).sort((x, y) => x.rating - y.rating)[0];
    if (cand) {
      const so = mkOffer(c, cand, up.id, false, up.rounds);
      so.weeks = 2;
      so.short = true;
      so.purse = Math.round(so.purse * 1.4);
      offers.push(so);
    }
  }
  c.offers.push(...offers);
  void pop;
}

function mkOffer(c: Career, opp: Fighter, org: string, title: boolean, rounds: number): FightOffer {
  const pl = c.player;
  const pop = popOf(pl.followers);
  const r = rankOf(c, "player");
  let purse = pl.contract && pl.contract.org === org ? pl.contract.purse : purseFor(org, r, pop);
  let win = pl.contract && pl.contract.org === org ? pl.contract.win : purse;
  const oppRank = rankOf(c, opp.id);
  if (oppRank !== null && oppRank <= 5) purse = Math.round(purse * 1.15);
  if (title) {
    purse = Math.round(purse * (c.champs[org] === "player" ? 2 : 1.8));
    win = Math.round(win * 2);
  }
  const o = orgById(org);
  const num = 100 + (c.week % 300) + o.tier * 37;
  return {
    id: uid(c, "o"),
    kind: "luta",
    opp: opp.id,
    weeks: (title ? 2 : 0) + randInt(R, [3, 4, 6, 7][o.tier], [5, 7, 9, 11][o.tier]),
    org,
    event: `${o.name} ${num}`,
    title,
    purse,
    win,
    rounds: title ? 5 : rounds,
    expires: c.week + 3,
  };
}

export function acceptOffer(c: Career, id: string): string {
  const o = c.offers.find((x) => x.id === id);
  if (!o) return "";
  const pl = c.player;
  if (o.kind === "luta") {
    pl.booking = { opp: o.opp, week: c.week + o.weeks, org: o.org, event: o.event, title: o.title, purse: o.purse, win: o.win, rounds: o.rounds, camp: 0, study: 0 };
    c.offers = c.offers.filter((x) => x.kind !== "luta");
    const opp = c.fighters[o.opp];
    addNews(c, `Luta marcada: ${nameOf(c, player(c))} x ${nameOf(c, opp)} no ${o.event}.`);
    if (o.title) pl.titleShots++;
    // o próximo adversário provoca às vezes
    if (opp.trash || R() < 0.25) {
      post(c, "rival", nameOf(c, opp), handleOf(opp), rivalTaunt(R, player(c).last), 200 + opp.pop * 50);
    }
    return `Luta aceita! Faltam ${o.weeks} semanas.`;
  }
  // contrato
  const org = orgById(o.org);
  pl.contract = { org: o.org, fightsLeft: o.fights, purse: o.purse, win: o.win, exclusive: true };
  const p = player(c);
  if (p.org !== o.org) {
    p.org = o.org;
    p.rating = Math.max(p.rating, ratingFloor(o.org));
    p.streak = Math.max(0, p.streak);
  }
  c.offers = c.offers.filter((x) => x.kind !== "contrato" && x.kind !== "luta");
  pl.booking = null;
  addNews(c, `${nameOf(c, p)} assina com o ${org.name} por ${o.fights} lutas.`);
  post(c, "midia", MEDIA[0].name, MEDIA[0].handle, `OFICIAL: ${nameOf(c, p)} assinou com o ${org.name}!`, 400 + org.tier * 3000);
  pl.followers += [0, 600, 3500, 15000][org.tier];
  genFightOffers(c);
  return `Contrato assinado com o ${org.name}!`;
}
export function declineOffer(c: Career, id: string) {
  c.offers = c.offers.filter((x) => x.id !== id);
}

function ratingFloor(org: string) {
  const list = { reg: 900, iron: 1060, gcs: 1180, zen: 1300 } as Record<string, number>;
  return list[org] ?? 900;
}

// ------------------------------------------------------------------ treino
export interface TrainOpt {
  id: string;
  name: string;
  desc: string;
  gains: Partial<Record<keyof Attrs, number>>;
  fatigue: number;
  cost: number;
  art: { pose?: string; duo?: string; prop?: "barra" | "corda" | "saco" | "video" | "gelo" };
}

const TRAIN_POOL: Omit<TrainOpt, "cost">[] = [
  { id: "boxe", name: "Sparring de boxe", desc: "Mãos rápidas, esquiva e precisão.", gains: { boxe: 1, defesa: 0.55, precisao: 0.5 }, fatigue: 18, art: { pose: "jab" } },
  { id: "muay", name: "Muay thai no aparador", desc: "Chutes, joelhadas e potência.", gains: { muayThai: 1, kickboxing: 0.45, potencia: 0.4 }, fatigue: 20, art: { pose: "chuteMedio" } },
  { id: "kick", name: "Kickboxing técnico", desc: "Chute alto e trabalho de distância.", gains: { kickboxing: 1, precisao: 0.45, velocidade: 0.3 }, fatigue: 18, art: { pose: "chuteAlto" } },
  { id: "wrestling", name: "Wrestling", desc: "Quedas de duas pernas e controle.", gains: { wrestling: 1, quedas: 0.7, forca: 0.3 }, fatigue: 22, art: { duo: "shoot" } },
  { id: "defqueda", name: "Defesa de quedas", desc: "Sprawl e trabalho de grade.", gains: { defQuedas: 1, wrestling: 0.4 }, fatigue: 19, art: { duo: "sprawl" } },
  { id: "jiujitsu", name: "Jiu-jitsu", desc: "Guarda, raspagens e passagens.", gains: { jiujitsu: 1, finalizacoes: 0.55 }, fatigue: 16, art: { duo: "armbar" } },
  { id: "judo", name: "Judô", desc: "Arremessos no clinch.", gains: { judo: 1, quedas: 0.4, forca: 0.3 }, fatigue: 18, art: { duo: "clinch" } },
  { id: "final", name: "Finalizações", desc: "Mata-leão, triângulo e chave de braço.", gains: { finalizacoes: 1, jiujitsu: 0.4 }, fatigue: 15, art: { duo: "triangle" } },
  { id: "cardio", name: "Condicionamento", desc: "Gás para lutar 5 rounds.", gains: { resistencia: 1, recuperacao: 0.5 }, fatigue: 24, art: { pose: "empe", prop: "corda" } },
  { id: "forca", name: "Musculação", desc: "Força e golpes mais pesados.", gains: { forca: 1, potencia: 0.6 }, fatigue: 18, art: { pose: "comemora", prop: "barra" } },
  { id: "velocidade", name: "Velocidade e explosão", desc: "Reflexo e arranque.", gains: { velocidade: 1, potencia: 0.3 }, fatigue: 17, art: { pose: "esquiva" } },
  { id: "defesa", name: "Defesa e esquiva", desc: "Cabeça fora da linha.", gains: { defesa: 1, velocidade: 0.3 }, fatigue: 15, art: { pose: "bloqueio", prop: "saco" } },
];
const REST: Omit<TrainOpt, "cost"> = { id: "recuperacao", name: "Recuperação", desc: "Fisioterapia, gelo e sono. Tira o cansaço.", gains: { recuperacao: 0.25 }, fatigue: -38, art: { pose: "sentado", prop: "gelo" } };
const TEACH: Omit<TrainOpt, "cost"> = { id: "aulas", name: "Dar aulas", desc: "Turmas na academia para pagar as contas.", gains: { defesa: 0.15, jiujitsu: 0.15 }, fatigue: 8, art: { pose: "empe", prop: "saco" } };
export const TEACH_PAY = [260, 500, 1100, 2600];
const STUDY: Omit<TrainOpt, "cost"> = { id: "estudo", name: "Estudar o adversário", desc: "Vídeos e plano de jogo para a luta.", gains: {}, fatigue: 4, art: { pose: "empe", prop: "video" } };

export function trainingOptions(c: Career): TrainOpt[] {
  const pl = c.player;
  const cost = GYMS[pl.gym].cost;
  const r = rng(c.seed + c.week * 31);
  const pool = TRAIN_POOL.slice();
  const out: Omit<TrainOpt, "cost">[] = [];
  // prioriza o ponto mais fraco às vezes
  const p = player(c);
  const weakest = ATTR_KEYS.slice().sort((a, b) => p.attrs[a] - p.attrs[b])[0];
  const weakOpt = pool.find((o) => (o.gains[weakest] ?? 0) >= 1);
  if (weakOpt && r() < 0.6) out.push(weakOpt);
  while (out.length < 3) {
    const o = pick(r, pool);
    if (!out.includes(o)) out.push(o);
  }
  if (pl.booking && pl.booking.study < 1) out.push(STUDY);
  else out.push(REST);
  if (pl.fatigue > 55 && !out.includes(REST)) out[2] = REST;
  // sem dinheiro: sempre existe um jeito honesto de pagar as contas
  if (pl.money < cost * 4 + 300) out[out.length === 4 && out[3] === STUDY ? 2 : 3] = TEACH;
  return out.map((o) => ({ ...o, cost: o.id === "recuperacao" ? Math.round(cost * 0.6) : o.id === "estudo" || o.id === "aulas" ? 0 : cost }));
}

/** Ganho estimado de um atributo (para mostrar no cartão). */
export function trainGain(c: Career, key: keyof Attrs, w: number) {
  const p = player(c);
  const pl = c.player;
  const gym = GYMS[pl.gym].mul;
  const area: Coach["area"] = ["boxe", "muayThai", "kickboxing", "precisao", "potencia", "defesa"].includes(key) ? "trocacao" : ["wrestling", "judo", "jiujitsu", "quedas", "defQuedas", "finalizacoes"].includes(key) ? "luta" : "fisico";
  const coach = 1 + pl.coaches.filter((x) => x.area === area).reduce((s, x) => s + x.level * 0.14, 0);
  const age = p.age < 24 ? 1.2 : p.age < 29 ? 1 : p.age < 33 ? 0.75 : 0.45;
  const cap = p.potential + 4;
  const room = clamp((cap - p.attrs[key]) / 32, 0.03, 1);
  const fat = pl.fatigue > 75 ? 0.5 : pl.fatigue > 55 ? 0.8 : 1;
  return w * 1.1 * gym * coach * age * room * fat;
}

export function doTraining(c: Career, id: string): { ok: boolean; msg: string; gains: Partial<Attrs> } {
  const opt = trainingOptions(c).find((o) => o.id === id);
  const pl = c.player;
  const p = player(c);
  if (!opt) return { ok: false, msg: "Opção indisponível.", gains: {} };
  if (pl.money < opt.cost) return { ok: false, msg: "Dinheiro insuficiente para esse treino.", gains: {} };
  if (p.injury > 0 && opt.id !== "recuperacao" && opt.id !== "estudo") return { ok: false, msg: "Você está lesionado. Só recuperação ou estudo.", gains: {} };
  pl.money -= opt.cost;
  const gains: Partial<Attrs> = {};
  const r = rng(c.seed + c.week * 7 + 3);
  for (const [k, w] of Object.entries(opt.gains) as [keyof Attrs, number][]) {
    const g = trainGain(c, k, w) * (0.8 + r() * 0.4);
    const before = p.attrs[k];
    p.attrs[k] = clamp(Math.round((p.attrs[k] + g) * 10) / 10, 1, 99);
    gains[k] = Math.round((p.attrs[k] - before) * 10) / 10;
  }
  if (opt.id === "estudo" && pl.booking) pl.booking.study = clamp(pl.booking.study + 0.5, 0, 1);
  const teachPay = opt.id === "aulas" ? Math.round(TEACH_PAY[orgById(p.org).tier] * (1 + popOf(pl.followers) / 50)) : 0;
  pl.money += teachPay;
  if (pl.booking && opt.id !== "recuperacao") pl.booking.camp++;
  pl.fatigue = clamp(pl.fatigue + opt.fatigue, 0, 100);
  // risco de lesão quando muito cansado
  if (pl.fatigue > 85 && r() < 0.18) {
    p.injury = randInt(r, 1, 3);
    addEvent(c, { type: "lesao", icon: "heal", title: "Lesão no treino", text: `Você se machucou treinando cansado demais. ${p.injury} semana(s) sem treinar pesado.`, choices: [{ id: "ok", label: "Entendi" }], info: true });
  }
  pl.trainingLog.unshift({ week: c.week, id, gains });
  pl.trainingLog = pl.trainingLog.slice(0, 30);
  pl.lastTrain = c.week;
  if (r() < 0.12) post(c, "voce", nameOf(c, p), "@voce", selfPost(r, "treino"), 20 + pl.followers * 0.04);
  if (teachPay) {
    advanceWeek(c, "treino");
    return { ok: true, msg: `Você ganhou ${money(teachPay)} dando aulas.`, gains };
  }
  const msg = Object.entries(gains)
    .filter(([, v]) => (v ?? 0) > 0)
    .map(([k, v]) => `+${(v as number).toFixed(1)} ${ATTR_LABEL[k as keyof Attrs]}`)
    .join("  ·  ");
  advanceWeek(c, "treino");
  return { ok: true, msg: msg || (opt.id === "recuperacao" ? "Corpo recuperado." : opt.id === "estudo" ? "Você conhece melhor o adversário." : "Treino feito."), gains };
}

export const ATTR_LABEL: Record<keyof Attrs, string> = {
  boxe: "Boxe",
  muayThai: "Muay thai",
  kickboxing: "Kickboxing",
  precisao: "Precisão",
  potencia: "Potência",
  defesa: "Defesa",
  wrestling: "Wrestling",
  judo: "Judô",
  jiujitsu: "Jiu-jitsu",
  quedas: "Quedas",
  defQuedas: "Def. de quedas",
  finalizacoes: "Finalizações",
  resistencia: "Resistência",
  velocidade: "Velocidade",
  forca: "Força",
  recuperacao: "Recuperação",
};

// ------------------------------------------------------------------ semana
export interface WeekReport {
  lines: string[];
}

export function advanceWeek(c: Career, mode: "descanso" | "treino" = "descanso"): WeekReport {
  R = rng(c.seed + c.week * 977 + 1);
  const pl = c.player;
  const p = player(c);
  const lines: string[] = [];
  c.week++;
  // custos
  const tier = orgById(p.org).tier;
  const living = [90, 180, 380, 800][tier];
  const coachPay = pl.coaches.reduce((s, x) => s + x.weekly, 0);
  pl.money -= living + coachPay;
  if (pl.money < -300 && pl.coaches.length) {
    const gone = pl.coaches.pop()!;
    addEvent(c, { type: "treinador", icon: "users", title: `${gone.name} deixou a equipe`, text: "Sem dinheiro para pagar o treinador. Dê aulas ou lute para equilibrar as contas.", choices: [{ id: "ok", label: "Entendi" }], info: true });
  }
  // cansaço e lesões
  const rec = 0.6 + p.attrs.recuperacao / 160;
  pl.fatigue = clamp(pl.fatigue - (mode === "descanso" ? 30 : 9) * rec, 0, 100);
  if (p.injury > 0) p.injury--;
  pl.morale = clamp(pl.morale + (mode === "descanso" ? 2 : 0) + (pl.money < 0 ? -4 : 0), 0, 100);
  // patrocínios
  for (const s of pl.sponsors) s.weeksLeft--;
  const ended = pl.sponsors.filter((s) => s.weeksLeft <= 0);
  if (ended.length) {
    for (const s of ended) {
      const b = brandById(s.brand);
      lines.push(`Contrato com ${b?.name} terminou.`);
      pl.kitLogos = pl.kitLogos.filter((k) => k.brand !== s.brand);
    }
    pl.sponsors = pl.sponsors.filter((s) => s.weeksLeft > 0);
  }
  // NPCs
  for (const o of ORGS) {
    if (c.week >= (c.nextEventWeek[o.id] ?? 0)) {
      runOrgEvent(c, o.id);
      c.nextEventWeek[o.id] = c.week + o.events + (R() < 0.3 ? 1 : 0);
    }
  }
  for (const f of Object.values(c.fighters)) if (f.id !== "player" && f.injury > 0) f.injury--;
  // aniversário (a cada 52 semanas)
  if (c.week % 52 === 0) {
    yearPass(c);
    lines.push(`Feliz aniversário! Você agora tem ${p.age} anos.`);
  }
  // ofertas
  c.offers = c.offers.filter((o) => o.expires >= c.week);
  if (!pl.booking) genFightOffers(c);
  checkContracts(c);
  // eventos aleatórios
  randomEvents(c);
  // seguidores orgânicos
  // crescimento orgânico que desacelera com o tamanho e some quando você some do octógono
  const idle = c.week - p.lastWeek > 26 ? 0.2 : 1;
  const organic = (pl.followers * 0.0035 * clamp(1 - Math.log10(Math.max(10, pl.followers)) / 7.2, 0.02, 1) + 3) * idle;
  pl.followers += Math.round(organic * (0.5 + R()));
  p.pop = popOf(pl.followers);
  pl.peakPop = Math.max(pl.peakPop, p.pop);
  if (c.week % 4 === 0) pl.attrHistory.push({ week: c.week, avg: attrAvg(p.attrs) });
  if (R() < 0.35) fanPost(c);
  if (p.age >= 40 && !c.events.some((e) => e.type === "noticia" && e.title.includes("pendurar")) && R() < 0.05) {
    addEvent(c, { type: "noticia", icon: "clock", title: "Hora de pendurar as luvas?", text: "O corpo já não recupera como antes. Você pode se aposentar quando quiser em Configurações.", choices: [{ id: "ok", label: "Ainda não" }], info: true });
  }
  return { lines };
}

function fanPost(c: Career) {
  const p = player(c);
  const pop = popOf(c.player.followers);
  const name = nameOf(c, p);
  if (pop < 5 && R() < 0.6) return;
  const r = R();
  if (r < 0.15 && pop > 20) post(c, "hater", "anônimo", pick(R, FAN_HANDLES), hater(R, name), 5 + pop * 3);
  else if (r < 0.4) {
    const m = pick(R, MEDIA);
    const rk = rankOf(c, "player");
    post(c, "midia", m.name, m.handle, rk !== null ? `${name} (${rankLabel(rk)}) é um dos nomes mais comentados da semana no ${orgById(p.org).name}.` : `De olho em ${name}: o ${p.style === "wrestler" ? "wrestler" : "lutador"} de ${p.age} anos que vem chamando atenção.`, 30 + pop * 20);
  } else post(c, "fa", "fã", pick(R, FAN_HANDLES), pick(R, [`Ansioso pra próxima luta do ${name}!`, `${name} merece mais atenção da organização.`, `Treinei hoje pensando no estilo do ${name} 😂`, `Quem aí acha que o ${name} chega no cinturão?`]), 4 + pop * 4);
}

function yearPass(c: Career) {
  for (const f of Object.values(c.fighters)) {
    if (f.retired) continue;
    f.age++;
    const r = rng(c.seed + f.age * 13 + f.rating);
    for (const k of ATTR_KEYS) {
      let d = 0;
      if (f.age <= 25) d = f.id === "player" ? 0 : 1 + r() * 2.5;
      else if (f.age <= 30) d = f.id === "player" ? 0 : r() * 1.2;
      else if (f.age <= 33) d = -r() * 1;
      else d = -0.6 - r() * 2.2;
      if (["velocidade", "resistencia", "recuperacao"].includes(k) && f.age > 31) d -= 1 + (f.age - 31) * 0.35;
      if (f.id !== "player" && d > 0 && f.attrs[k] > f.potential + 6) d = 0;
      f.attrs[k] = clamp(Math.round((f.attrs[k] + d) * 10) / 10, 1, 99);
    }
    if (f.age > 33) f.chin = clamp(f.chin - 2, 20, 99);
    // aposentadoria de NPCs
    // (os lutadores reais costumam seguir lutando até perto dos 40)
    const quits = f.real ? (f.age >= 38 && r() < 0.25) || (f.age >= 41 && r() < 0.6) : (f.age >= 36 && r() < 0.3) || (f.age >= 39 && r() < 0.7);
    if (f.id !== "player" && quits) {
      f.retired = true;
      if (c.champs[f.org] === f.id) {
        c.champs[f.org] = null;
        addNews(c, `O campeão ${nameOf(c, f)} se aposenta. O cinturão do ${orgById(f.org).name} está vago!`);
      } else if (f.legend) addNews(c, `A lenda ${nameOf(c, f)} anuncia a aposentadoria.`);
    }
  }
  refill(c);
}

/** Mantém as organizações cheias (novos talentos entram no regional). */
function refill(c: Career) {
  for (const o of ORGS) {
    const n = orgFighters(c, o.id).length - (c.fighters.player.org === o.id ? 1 : 0);
    for (let i = n; i < o.size; i++) {
      const id = uid(c, "n");
      const lv = o.tier === 0 ? 32 + R() * 12 : 44 + o.tier * 10 + R() * 8;
      c.fighters[id] = genFighter(id, Math.floor(R() * 1e9), c.div, lv, o.id, o.tier === 0 ? randInt(R, 19, 24) : randInt(R, 23, 31));
    }
    if (!c.champs[o.id]) {
      // vago: o melhor do ranking assume após a próxima luta pelo título (simplificado: assume já)
      const best = rankings(c, o.id).filter((f) => f.id !== "player")[0];
      if (best) c.champs[o.id] = best.id;
    }
  }
}

// ------------------------------------------------------------------ eventos das organizações (NPCs)
function planFor(s: Style): Plan {
  return s === "wrestler" || s === "sambo" ? "queda" : s === "bjj" ? "finalizacao" : s === "muaythai" ? "pressao" : s === "completo" ? "equilibrado" : "trocacao";
}
export const aiPlan = planFor;

function runOrgEvent(c: Career, org: string) {
  const o = orgById(org);
  const booked = c.player.booking?.opp;
  const avail = orgFighters(c, org).filter((f) => f.id !== "player" && f.id !== booked && f.injury === 0 && f.lastWeek <= c.week - 5);
  const nFights = o.tier === 3 ? 4 : 3;
  const sorted = avail.sort((a, b) => b.rating - a.rating);
  const used = new Set<string>();
  const fights: [Fighter, Fighter, boolean][] = [];
  // título
  const champ = c.champs[org] ? c.fighters[c.champs[org]!] : null;
  const playerIsChamp = c.champs[org] === "player";
  if (champ && !playerIsChamp && champ.id !== booked && champ.injury === 0 && champ.lastWeek <= c.week - 10 && R() < 0.45) {
    const contender = sorted.find((f) => f.id !== champ.id);
    if (contender) {
      fights.push([champ, contender, true]);
      used.add(champ.id).add(contender.id);
    }
  }
  for (let i = 0; i < sorted.length && fights.length < nFights; i++) {
    const a = sorted[i];
    if (used.has(a.id) || a.id === c.champs[org]) continue;
    const b = sorted.slice(i + 1, i + 5).find((x) => !used.has(x.id) && x.id !== c.champs[org]);
    if (!b) continue;
    used.add(a.id).add(b.id);
    fights.push([a, b, false]);
  }
  for (const [a, b, title] of fights) {
    const res = simulateFight(fighterIn(a), fighterIn(b), { rounds: title ? 5 : o.rounds, seed: Math.floor(R() * 1e9), plans: [planFor(a.style), planFor(b.style)] });
    applyNpcResult(c, a, b, res, org, title);
  }
  promote(c, org);
}

function eloUpdate(a: Fighter, b: Fighter, winA: number, finish: boolean) {
  const ea = 1 / (1 + Math.pow(10, (b.rating - a.rating) / 400));
  const K = 34 + (finish ? 10 : 0);
  a.rating += K * (winA - ea);
  b.rating += K * (1 - winA - (1 - ea));
}

function recordResult(f: Fighter, win: boolean | null, method: string) {
  if (win === null) {
    f.rec.d++;
    f.streak = 0;
    return;
  }
  if (win) {
    f.rec.w++;
    f.streak = Math.max(1, f.streak + 1);
    if (method === "KO" || method === "TKO") f.rec.ko++;
    else if (method === "Finalização") f.rec.sub++;
    else f.rec.dec++;
  } else {
    f.rec.l++;
    f.streak = Math.min(-1, f.streak - 1);
  }
}

function applyNpcResult(c: Career, a: Fighter, b: Fighter, r: FightResult, org: string, title: boolean) {
  const w = r.winner;
  const finish = r.method === "KO" || r.method === "TKO" || r.method === "Finalização";
  recordResult(a, w === null ? null : w === 0, r.method);
  recordResult(b, w === null ? null : w === 1, r.method);
  eloUpdate(a, b, w === null ? 0.5 : w === 0 ? 1 : 0, finish);
  a.lastWeek = c.week;
  b.lastWeek = c.week;
  const loser = w === 0 ? b : w === 1 ? a : null;
  const winner = w === 0 ? a : w === 1 ? b : null;
  if (loser && finish) loser.injury = randInt(R, 2, r.method === "Finalização" ? 4 : 10);
  if (winner) winner.pop = clamp(winner.pop + (finish ? 3 : 1), 0, 100);
  const log = (f: Fighter, o: Fighter, win: boolean | null) => {
    f.log.unshift({ week: c.week, opp: o.id, oppName: `${o.first} ${o.last}`, org, win, method: r.method, detail: r.detail, round: r.round, time: r.time, title, purse: 0, bonus: 0 });
    f.log = f.log.slice(0, 8);
  };
  log(a, b, w === null ? null : w === 0);
  log(b, a, w === null ? null : w === 1);
  if (title && winner) {
    const prev = c.champs[org];
    c.champs[org] = winner.id;
    if (prev === winner.id) winner.titleDefs = (winner.titleDefs ?? 0) + 1;
    else {
      winner.titleDefs = 0;
      addNews(c, `NOVO CAMPEÃO no ${orgById(org).name}: ${nameOf(c, winner)} vence ${nameOf(c, loser!)} por ${r.method.toLowerCase()}.`);
    }
  }
  // notícias relevantes para o jogador
  const pl = c.player;
  const rivalA = pl.rivals[a.id], rivalB = pl.rivals[b.id];
  if (winner && (rivalA || rivalB) && R() < 0.8) addNews(c, `Seu rival ${nameOf(c, winner === a ? a : b)} ${winner === (rivalA ? a : b) ? "venceu" : "perdeu"} no ${orgById(org).name} (${r.method}).`);
  else if (winner && winner.legend && finish && R() < 0.5) addNews(c, `${nameOf(c, winner)} finaliza ${nameOf(c, loser!)} (${r.detail}) no ${orgById(org).name}.`);
  if (pl.booking && (a.id === pl.booking.opp || b.id === pl.booking.opp)) {
    // não acontece (adversário marcado fica de fora), mas por segurança
  }
}

/** Sobe os melhores para a organização seguinte e manda os piores para baixo. */
function promote(c: Career, org: string) {
  const o = orgById(org);
  if (o.tier < 3) {
    const up = ORGS[o.tier + 1];
    const cand = rankings(c, org).filter((f) => f.id !== "player" && f.streak >= 2)[0];
    const champ = c.champs[org] && c.champs[org] !== "player" ? c.fighters[c.champs[org]!] : null;
    const mover = champ && (champ.titleDefs ?? 0) >= 2 && R() < 0.5 ? champ : cand && R() < 0.45 ? cand : null;
    if (mover) {
      if (c.champs[org] === mover.id) {
        c.champs[org] = null;
      }
      mover.org = up.id;
      mover.rating = Math.max(mover.rating, ratingFloor(up.id));
      mover.streak = 0;
      const worst = orgFighters(c, up.id)
        .filter((f) => f.id !== "player" && f.id !== c.champs[up.id] && f.id !== mover.id && f.streak <= -2)
        .sort((a, b) => a.rating - b.rating)[0];
      if (worst) {
        worst.org = org;
        worst.streak = 0;
      }
    }
  }
  refill(c);
}

// ------------------------------------------------------------------ contratos
function checkContracts(c: Career) {
  const pl = c.player;
  const p = player(c);
  if (c.offers.some((o) => o.kind === "contrato") || c.events.some((e) => e.type === "oferta")) return;
  const tier = orgById(p.org).tier;
  const rk = rankOf(c, "player");
  const winsHere = p.log.filter((l) => l.org === p.org && l.win).length;
  let target: number | null = null;
  if (tier === 0 && (winsHere >= 3 || rk === 0) && p.streak >= 1) target = 1;
  else if (tier === 1 && (rk === 0 || (rk !== null && rk <= 3 && p.streak >= 2) || winsHere >= 4) && p.streak >= 1) target = 2;
  else if (tier === 2 && (rk === 0 || (rk !== null && rk <= 3 && p.streak >= 2) || winsHere >= 4) && p.streak >= 1) target = 3;
  // pulo direto para invictos
  if (tier < 3 && p.rec.l === 0 && p.rec.w >= 6 + tier * 2 && R() < 0.3) target = Math.min(3, tier + 2);
  // fim do contrato: renovação
  const renew = pl.contract && pl.contract.fightsLeft <= 0;
  if (target !== null && R() < 0.6) {
    const org = ORGS[target];
    const fights = target === 3 ? 4 : 3;
    const purse = Math.round(org.purse[0] * (1 + popOf(pl.followers) / 120) / 100) * 100;
    const offer: ContractOffer = { id: uid(c, "c"), kind: "contrato", org: org.id, fights, purse, win: purse, expires: c.week + 4 };
    c.offers.push(offer);
    addEvent(c, {
      type: "oferta",
      icon: "case",
      title: `Proposta do ${org.name}!`,
      text: `${fights} lutas, ${money(purse)} por luta + ${money(purse)} de bônus por vitória.`,
      choices: [
        { id: "aceitar", label: "Assinar" },
        { id: "recusar", label: "Recusar" },
      ],
      data: { offer: offer.id },
    });
  } else if (renew && pl.contract) {
    const org = orgById(pl.contract.org);
    const rk2 = rankOf(c, "player");
    const ceiling = org.purse[1] * (c.champs[org.id] === "player" ? 1.6 : 1.05);
    const purse = Math.round(Math.min(ceiling, Math.max(pl.contract.purse * (p.streak > 0 ? 1.25 : 1.03), purseFor(org.id, rk2, popOf(pl.followers)))) / 100) * 100;
    const offer: ContractOffer = { id: uid(c, "c"), kind: "contrato", org: org.id, fights: 4, purse, win: purse, expires: c.week + 6 };
    c.offers.push(offer);
    addEvent(c, {
      type: "oferta",
      icon: "case",
      title: "Renovação de contrato",
      text: `O ${org.name} quer renovar: 4 lutas, ${money(purse)} + ${money(purse)} por vitória.`,
      choices: [
        { id: "aceitar", label: "Renovar" },
        { id: "negociar", label: "Pedir mais", hint: "Pode subir 15% ou ficar igual" },
      ],
      data: { offer: offer.id },
    });
  }
}

// ------------------------------------------------------------------ eventos fora do octógono
function randomEvents(c: Career) {
  const pl = c.player;
  const p = player(c);
  if (c.events.filter((e) => !e.info).length >= 3) return;
  const pop = popOf(pl.followers);
  const r = R();
  if (r < 0.1 && pl.booking) {
    const opp = c.fighters[pl.booking.opp];
    addEvent(c, {
      type: "entrevista",
      icon: "mic",
      title: "Entrevista antes da luta",
      text: `"O que você acha de ${nameOf(c, opp)}?"`,
      choices: [
        { id: "humilde", label: "Respeito total", hint: "Moral +" },
        { id: "confiante", label: "Vou vencer", hint: "Seguidores +" },
        { id: "provocar", label: "Provocar", hint: "Viraliza, cria rivalidade" },
      ],
      data: { opp: opp.id },
    });
  } else if (r < 0.2) {
    // patrocínio compatível com a popularidade
    const tierMax = pop >= 60 ? 3 : pop >= 35 ? 2 : pop >= 12 ? 1 : 0;
    const cands = BRANDS.filter((b) => b.tier <= tierMax && b.tier >= tierMax - 1 && !pl.sponsors.some((s) => s.brand === b.id));
    if (!cands.length) return;
    const b = pick(R, cands);
    const perFight = Math.round(([250, 1200, 5000, 20000][b.tier] * (1 + pop / 70)) / 50) * 50;
    const signing = Math.round(perFight * (0.5 + R()) / 50) * 50;
    const weeks = randInt(R, 26, 60);
    const exclusive = b.tier >= 2 && R() < 0.5;
    const campaign = R() < 0.4;
    addEvent(c, {
      type: "patrocinio",
      icon: "deal",
      title: `${b.name} quer patrocinar você`,
      text: `${money(perFight)} por luta + ${money(signing)} na assinatura, ${weeks} semanas${exclusive ? ", exclusividade na categoria" : ""}${campaign ? ", inclui campanha publicitária" : ""}.`,
      choices: [
        { id: "assinar", label: "Assinar" },
        { id: "negociar", label: "Negociar", hint: "Pode subir ou desistir" },
        { id: "recusar", label: "Recusar" },
      ],
      data: { brand: b.id, perFight, signing, weeks, exclusive, campaign },
    });
  } else if (r < 0.27 && pop > 8) {
    // provocação de um rival
    const cands = orgFighters(c, p.org).filter((f) => f.id !== "player" && (f.trash || Math.abs(f.rating - p.rating) < 80));
    if (!cands.length) return;
    const f = pick(R, cands);
    addEvent(c, {
      type: "provocacao",
      icon: "chat",
      title: `${nameOf(c, f)} provocou você`,
      text: `"${rivalTaunt(R, p.last)}"`,
      choices: [
        { id: "responder", label: "Responder", hint: "Seguidores +, rivalidade +" },
        { id: "ignorar", label: "Ignorar", hint: "Moral +" },
        { id: "desafiar", label: "Desafiar", hint: "Pode virar luta" },
      ],
      data: { f: f.id },
    });
  } else if (r < 0.32) {
    const kinds = [
      { t: "Convite para podcast", x: "Um podcast de luta grande quer uma entrevista longa.", pay: 200 + pop * 60, fol: 80 + pop * 30 },
      { t: "Seminário de MMA", x: "Uma academia quer que você dê um seminário no fim de semana.", pay: 400 + pop * 120, fol: 30 + pop * 10 },
      { t: "Evento de ação social", x: "Projeto social convida você para um dia com crianças da comunidade.", pay: 0, fol: 150 + pop * 40 },
    ];
    const k = pick(R, kinds);
    addEvent(c, { type: "convite", icon: "star", title: k.t, text: `${k.x} ${k.pay ? `Cachê de ${money(k.pay)}.` : ""}`, choices: [{ id: "aceitar", label: "Aceitar", hint: "Um pouco de cansaço" }, { id: "recusar", label: "Recusar" }], data: { pay: k.pay, fol: k.fol } });
  } else if (r < 0.36 && pl.coaches.length < 3) {
    const areas: Coach["area"][] = ["trocacao", "luta", "fisico"].filter((a) => !pl.coaches.some((x) => x.area === a)) as Coach["area"][];
    if (!areas.length) return;
    const area = pick(R, areas);
    const level = clamp(1 + Math.floor(pop / 30 + R()), 1, 3);
    const weekly = [0, 90, 450, 1500][level];
    if (pl.money < weekly * 12) return;
    const nm = pick(R, ["Mestre Carlão", "Coach Ramires", "Prof. Yamada", "Treinador Dimitri", "Coach Bianca", "Mestre Jorginho", "Coach Hendricks"]);
    const areaName = area === "trocacao" ? "trocação" : area === "luta" ? "luta agarrada" : "preparação física";
    addEvent(c, {
      type: "treinador",
      icon: "users",
      title: `${nm} quer treinar você`,
      text: `Especialista em ${areaName} (nível ${level}). Treinos dessa área rendem mais. ${money(weekly)} por semana.`,
      choices: [{ id: "contratar", label: "Contratar" }, { id: "recusar", label: "Agora não" }],
      data: { coach: { id: uid(c, "k"), name: nm, area, level, weekly } },
    });
  } else if (r < 0.39 && pl.gym < 3) {
    const next = pl.gym + 1;
    const g = GYMS[next];
    if (pop < next * 14 && p.rec.w < next * 4) return;
    addEvent(c, { type: "academia", icon: "gym", title: `Convite: ${g.name}`, text: `Treinos ${Math.round((g.mul - 1) * 100)}% mais eficientes. Taxa de entrada ${money(g.fee)}, ${money(g.cost)} por treino.`, choices: [{ id: "mudar", label: "Mudar de academia" }, { id: "ficar", label: "Ficar onde estou" }], data: { gym: next } });
  } else if (r < 0.42 && pl.sponsors.some((s) => s.campaign && !s.campaignDone)) {
    const s = pl.sponsors.find((x) => x.campaign && !x.campaignDone)!;
    const b = brandById(s.brand)!;
    addEvent(c, { type: "campanha", icon: "mega", title: `Campanha da ${b.name}`, text: "Gravação de comercial com você usando os produtos da marca.", choices: [{ id: "gravar", label: "Gravar", hint: "Dinheiro + seguidores" }, { id: "adiar", label: "Adiar" }], data: { brand: b.id } });
  }
}

export function resolveEvent(c: Career, id: string, choice: string): string {
  const e = c.events.find((x) => x.id === id);
  if (!e) return "";
  c.events = c.events.filter((x) => x.id !== id);
  const pl = c.player;
  const p = player(c);
  const d = (e.data ?? {}) as Record<string, unknown>;
  const name = nameOf(c, p);
  const pop = popOf(pl.followers);
  R = rng(c.seed + c.week * 53 + c.uid);
  switch (e.type) {
    case "entrevista": {
      const opp = c.fighters[d.opp as string];
      if (choice === "humilde") {
        pl.morale = clamp(pl.morale + 8, 0, 100);
        pl.followers += 20 + pop * 5;
        return "A torcida gostou da sua postura.";
      }
      if (choice === "confiante") {
        pl.followers += 60 + pop * 18;
        return "Declaração confiante repercutiu bem.";
      }
      pl.followers += 150 + pop * 60;
      pl.rivals[opp.id] = (pl.rivals[opp.id] ?? 0) + 2;
      if (pl.booking) pl.booking.purse = Math.round(pl.booking.purse * 1.1);
      post(c, "midia", MEDIA[1].name, MEDIA[1].handle, `🔥 ${name} provoca ${nameOf(c, opp)}: "vai dormir cedo"`, 300 + pop * 80);
      post(c, "rival", nameOf(c, opp), handleOf(opp), `Fala muito. Na luta a gente vê.`, 100 + opp.pop * 30);
      return "Viralizou! A luta ficou maior (bolsa +10%) e nasceu uma rivalidade.";
    }
    case "provocacao": {
      const f = c.fighters[d.f as string];
      if (choice === "ignorar") {
        pl.morale = clamp(pl.morale + 5, 0, 100);
        return "Você ignorou. Foco no treino.";
      }
      pl.rivals[f.id] = (pl.rivals[f.id] ?? 0) + (choice === "desafiar" ? 3 : 2);
      pl.followers += 80 + pop * 30;
      post(c, "voce", name, "@voce", `${f.last}, marca o dia e o horário.`, 60 + pl.followers * 0.05);
      if (choice === "desafiar" && !pl.booking && f.injury === 0 && f.org === p.org) {
        const o = mkOffer(c, f, f.org, false, orgById(f.org).rounds);
        o.purse = Math.round(o.purse * 1.2);
        c.offers = c.offers.filter((x) => x.kind !== "luta");
        c.offers.push(o);
        return "Desafio aceito! A organização mandou a proposta da luta.";
      }
      return "A troca de farpas rendeu muitos seguidores.";
    }
    case "patrocinio": {
      if (choice === "recusar") return "Proposta recusada.";
      let perFight = d.perFight as number;
      let signing = d.signing as number;
      if (choice === "negociar") {
        if (R() < 0.55) {
          perFight = Math.round(perFight * 1.3);
          signing = Math.round(signing * 1.3);
        } else return "A marca não gostou da contraproposta e desistiu.";
      }
      const b = brandById(d.brand as string)!;
      if (d.exclusive) {
        const same = pl.sponsors.filter((s) => brandById(s.brand)?.category === b.category);
        for (const s of same) pl.kitLogos = pl.kitLogos.filter((k) => k.brand !== s.brand);
        pl.sponsors = pl.sponsors.filter((s) => brandById(s.brand)?.category !== b.category);
      }
      const deal: SponsorDeal = { brand: b.id, perFight, signing, weeksLeft: d.weeks as number, exclusive: !!d.exclusive, campaign: !!d.campaign, campaignDone: false };
      pl.sponsors.push(deal);
      pl.money += signing;
      // logo no short automaticamente (dá para mudar no Uniforme)
      const slots = ["lateral", "cos", "frente", "barra"] as const;
      const free = slots.find((s) => !pl.kitLogos.some((k) => k.slot === s));
      if (free && pl.kitLogos.length < 4) pl.kitLogos.push({ brand: b.id, slot: free, size: 1 });
      syncLogos(c);
      post(c, "voce", name, "@voce", selfPost(R, "patrocinio", b.name), 40 + pl.followers * 0.06);
      post(c, "marca", b.name, `@${b.id}`, `Bem-vindo, ${name}! #Time${b.name.split(" ")[0]}`, 50 + pop * 20);
      return `Contrato com ${b.name} assinado! ${money(signing)} na conta. O logo já está no seu short.`;
    }
    case "convite": {
      if (choice === "recusar") return "Convite recusado.";
      pl.money += d.pay as number;
      pl.followers += d.fol as number;
      pl.fatigue = clamp(pl.fatigue + 6, 0, 100);
      return `Foi ótimo! +${fmtFollowers(d.fol as number)} seguidores${(d.pay as number) ? ` e ${money(d.pay as number)}` : ""}.`;
    }
    case "treinador": {
      if (choice !== "contratar") return "Fica para a próxima.";
      const coach = d.coach as Coach;
      pl.coaches = pl.coaches.filter((x) => x.area !== coach.area);
      pl.coaches.push(coach);
      return `${coach.name} agora faz parte da sua equipe.`;
    }
    case "academia": {
      if (choice !== "mudar") return "Você decidiu ficar.";
      const g = GYMS[d.gym as number];
      if (pl.money < g.fee) {
        c.events.unshift(e);
        return `Você precisa de ${money(g.fee)} para a taxa de entrada.`;
      }
      pl.money -= g.fee;
      pl.gym = d.gym as number;
      addNews(c, `${name} agora treina na ${g.name}.`);
      return `Bem-vindo à ${g.name}!`;
    }
    case "campanha": {
      if (choice !== "gravar") return "Campanha adiada.";
      const s = pl.sponsors.find((x) => x.brand === d.brand);
      if (s) s.campaignDone = true;
      const pay = Math.round((s?.perFight ?? 1000) * 0.8);
      pl.money += pay;
      pl.followers += 200 + pop * 50;
      pl.fatigue = clamp(pl.fatigue + 5, 0, 100);
      return `Campanha no ar! +${money(pay)} e muitos seguidores novos.`;
    }
    case "oferta": {
      const oid = d.offer as string;
      if (choice === "aceitar") return acceptOffer(c, oid);
      if (choice === "negociar") {
        const o = c.offers.find((x) => x.id === oid);
        if (o && o.kind === "contrato") {
          if (R() < 0.55) {
            o.purse = Math.round((o.purse * 1.15) / 100) * 100;
            o.win = o.purse;
            return `Negociação boa! ${acceptOffer(c, oid)} Bolsa de ${money(o.purse)}.`;
          }
          c.events.unshift({ ...e, choices: [{ id: "aceitar", label: "Assinar assim" }, { id: "recusar", label: "Recusar" }], text: `O presidente não cedeu. ${e.text}` });
          return "A organização manteve a proposta original.";
        }
      }
      declineOffer(c, oid);
      return "Proposta recusada.";
    }
    default:
      return "";
  }
}

/** Copia os logos escolhidos para a aparência do jogador. */
export function syncLogos(c: Career) {
  const p = player(c);
  if (!p.app) return;
  p.app = { ...p.app, logos: c.player.kitLogos.map((k) => ({ sponsorId: k.brand, slot: k.slot, size: k.size })) };
}

// ------------------------------------------------------------------ luta do jogador
export function fightReady(c: Career) {
  const b = c.player.booking;
  return !!b && c.week >= b.week;
}

export function recommendPlan(c: Career, oppId: string): Plan {
  const p = player(c).attrs;
  const o = c.fighters[oppId].attrs;
  const strike = (p.boxe + p.kickboxing + p.muayThai + p.precisao) / 4 - (o.boxe + o.kickboxing + o.muayThai + o.defesa) / 4;
  const td = (p.wrestling + p.quedas) / 2 - o.defQuedas;
  const bjj = (p.jiujitsu + p.finalizacoes) / 2 - o.jiujitsu;
  if (bjj > 12 && td > -5) return "finalizacao";
  if (td > 10) return "queda";
  if (strike > 8) return "trocacao";
  if (strike < -8 && td > 0) return "queda";
  return "equilibrado";
}

/** Bônus/penalidade do dia da luta (preparação, estudo, cansaço, moral). */
export function fightDayMod(c: Career) {
  const pl = c.player;
  const b = pl.booking;
  const camp = b ? Math.min(3, b.camp / 2) : 0;
  const study = b ? b.study * 2 : 0;
  const fat = pl.fatigue > 45 ? -(pl.fatigue - 45) / 9 : 0;
  const mor = (pl.morale - 60) / 25;
  return Math.round((camp + study + fat + mor) * 10) / 10;
}

export function applyFightResult(c: Career, r: FightResult): PostFight {
  R = rng(c.seed + c.week * 101 + 7);
  const pl = c.player;
  const p = player(c);
  const b = pl.booking!;
  const opp = c.fighters[b.opp];
  const org = orgById(b.org);
  const rankBefore = rankOf(c, "player");
  const orgBefore = p.org;
  const win = r.winner === null ? null : r.winner === 0;
  const finish = r.method === "KO" || r.method === "TKO" || r.method === "Finalização";
  // luta avulsa (substituição) numa organização maior: vencer rende proposta de contrato
  const guest = b.org !== p.org;
  recordResult(p, win, r.method);
  recordResult(opp, win === null ? null : !win, r.method);
  eloUpdate(p, opp, win === null ? 0.5 : win ? 1 : 0, finish);
  p.lastWeek = c.week;
  opp.lastWeek = c.week;
  // título
  let becameChamp = false;
  if (b.title && win) {
    if (c.champs[b.org] === "player") {
      pl.defenses++;
      p.titleDefs = (p.titleDefs ?? 0) + 1;
    } else {
      becameChamp = true;
      pl.belts++;
      p.titleDefs = 0;
    }
    c.champs[b.org] = "player";
  } else if (b.title && win === false) {
    c.champs[b.org] = opp.id;
  }
  // dinheiro
  const perf = win && r.perf ? [500, 2500, 10000, 50000][org.tier] : 0;
  const fotn = r.fotn ? [300, 1500, 7500, 50000][org.tier] : 0;
  const sponsorPay = pl.sponsors.reduce((s, x) => s + x.perFight, 0);
  const winBonus = win ? b.win : 0;
  const total = b.purse + winBonus + perf + fotn + sponsorPay;
  pl.money += total;
  pl.earnings += total;
  pl.bonuses += perf + fotn;
  // seguidores
  const base = [90, 450, 2600, 16000][org.tier];
  const mult = win ? (finish ? 2.3 : 1.2) * (b.title ? 3 : 1) * (becameChamp ? 1.6 : 1) : 0.25;
  const followersDelta = Math.round(base * mult * (1 + popOf(pl.followers) / 80) * (0.8 + R() * 0.4) + (pl.rivals[opp.id] ? base * 0.5 : 0));
  pl.followers += followersDelta;
  p.pop = popOf(pl.followers);
  pl.peakPop = Math.max(pl.peakPop, p.pop);
  // lesões e condição
  const head = r.damage[0].head;
  p.injury = win === false && (r.method === "KO" || r.method === "TKO") ? randInt(R, 4, 9) : head > 60 ? randInt(R, 2, 5) : head > 35 ? randInt(R, 0, 2) : 0;
  if (win === false && r.method === "KO") p.chin = clamp(p.chin - 3, 20, 99);
  opp.injury = win && finish ? randInt(R, 2, 8) : 0;
  pl.fatigue = 50;
  pl.morale = clamp(pl.morale + (win ? 14 : -16), 0, 100);
  // contrato
  if (pl.contract && pl.contract.org === b.org) pl.contract.fightsLeft--;
  // histórico
  const entry = (f: Fighter, o: Fighter, w: boolean | null, purse: number, bonus: number) => {
    f.log.unshift({ week: c.week, opp: o.id, oppName: `${o.first} ${o.last}`, org: b.org, win: w, method: r.method, detail: r.detail, round: r.round, time: r.time, title: b.title, purse, bonus });
    if (f.id !== "player") f.log = f.log.slice(0, 8);
  };
  entry(p, opp, win, b.purse + winBonus, perf + fotn);
  entry(opp, p, win === null ? null : !win, 0, 0);
  // rivalidade
  if (win === false) pl.rivals[opp.id] = (pl.rivals[opp.id] ?? 0) + 1;
  // repercussão
  const name = nameOf(c, p);
  const oname = nameOf(c, opp);
  const headlines: string[] = [];
  if (win) {
    headlines.push(becameChamp ? `${name} é o NOVO CAMPEÃO do ${org.name}!` : b.title ? `${name} defende o cinturão contra ${oname}!` : `${name} vence ${oname} por ${r.method.toLowerCase()}${finish ? ` (${r.detail})` : ""}.`);
    post(c, "voce", name, "@voce", selfPost(R, becameChamp ? "campeao" : "vitoria"), 80 + pl.followers * 0.08);
    post(c, "fa", "fã", pick(R, FAN_HANDLES), winPost(R, name, r.method, oname), 30 + p.pop * 20);
    if (finish) post(c, "midia", MEDIA[2].name, MEDIA[2].handle, `${r.method === "Finalização" ? "FINALIZAÇÃO" : "NOCAUTE"}! ${name} vence ${oname} no ${r.round}º round.`, 200 + p.pop * 60);
  } else if (win === false) {
    headlines.push(`${oname} vence ${name} por ${r.method.toLowerCase()}.`);
    post(c, "voce", name, "@voce", selfPost(R, "derrota"), 50 + pl.followers * 0.05);
    post(c, "fa", "fã", pick(R, FAN_HANDLES), lossPost(R, name, oname), 20 + p.pop * 10);
  } else headlines.push(`Empate entre ${name} e ${oname}.`);
  if (perf) headlines.push(`Bônus de Performance da Noite: ${money(perf)}`);
  if (fotn) headlines.push(`Bônus de Luta da Noite: ${money(fotn)}`);
  headlines.forEach((h) => addNews(c, h));
  const rankAfter = rankOf(c, "player");
  if (rankAfter !== null) pl.peakRank = pl.peakRank === null ? rankAfter : Math.min(pl.peakRank, rankAfter);
  // demissão por sequência ruim na liga principal
  if (orgById(p.org).tier >= 2 && p.streak <= -3 && pl.contract) {
    const down = ORGS[orgById(p.org).tier - 1];
    pl.contract = null;
    p.org = down.id;
    addEvent(c, { type: "noticia", icon: "news", title: "Você foi dispensado", text: `Três derrotas seguidas. O ${org.name} não renovou. Recomece no ${down.name}.`, choices: [{ id: "ok", label: "Vou voltar" }], info: true });
  }
  if (guest && win) {
    const purse = Math.round((org.purse[0] * (1 + popOf(pl.followers) / 120)) / 100) * 100;
    const offer: ContractOffer = { id: uid(c, "c"), kind: "contrato", org: org.id, fights: 3, purse, win: purse, expires: c.week + 4 };
    c.offers = c.offers.filter((o) => o.kind !== "contrato");
    c.offers.push(offer);
    c.events = c.events.filter((e) => e.type !== "oferta");
    addEvent(c, { type: "oferta", icon: "case", title: `O ${org.name} quer você!`, text: `A vitória de substituto impressionou. ${offer.fights} lutas, ${money(purse)} + ${money(purse)} por vitória.`, choices: [{ id: "aceitar", label: "Assinar" }, { id: "recusar", label: "Recusar" }], data: { offer: offer.id } });
  }
  const pf: PostFight = { result: r, oppId: opp.id, purse: b.purse, winBonus, perf: perf + fotn, sponsorPay, followersDelta, rankBefore, rankAfter, orgBefore, title: b.title, becameChamp, headlines };
  pl.booking = null;
  pl.pendingResult = null;
  c.offers = c.offers.filter((o) => o.kind !== "luta");
  return pf;
}

// ------------------------------------------------------------------ aposentadoria
export interface Legacy {
  title: string;
  score: number;
  years: number;
  wins: number;
  losses: number;
  draws: number;
  ko: number;
  sub: number;
  belts: number;
  defenses: number;
  rival: string | null;
  peakPop: number;
  earnings: number;
  topOrgWins: number;
}

export function legacy(c: Career): Legacy {
  const p = player(c);
  const pl = c.player;
  const topOrgWins = p.log.filter((l) => l.org === "zen" && l.win).length;
  const zenTitleWins = p.log.filter((l) => l.org === "zen" && l.title && l.win).length;
  const score = p.rec.w * 2 + (p.rec.ko + p.rec.sub) + pl.belts * 12 + pl.defenses * 7 + topOrgWins * 3 + zenTitleWins * 10 + pl.peakPop / 4 - p.rec.l * 1.5;
  let title = "Lutador comum";
  if (zenTitleWins >= 8 || (zenTitleWins >= 6 && p.rec.w >= 35 && pl.peakPop >= 85)) title = "Um dos maiores de todos os tempos";
  else if (zenTitleWins >= 3 || (zenTitleWins >= 1 && p.rec.w >= 28 && pl.peakPop >= 65)) title = "Lenda";
  else if (pl.belts >= 1) title = "Campeão";
  const rivalId = Object.entries(pl.rivals).sort((a, b) => b[1] - a[1])[0]?.[0];
  return {
    title,
    score: Math.round(score),
    years: Math.max(1, Math.round(c.week / 52)),
    wins: p.rec.w,
    losses: p.rec.l,
    draws: p.rec.d,
    ko: p.rec.ko,
    sub: p.rec.sub,
    belts: pl.belts,
    defenses: pl.defenses,
    rival: rivalId ? nameOf(c, c.fighters[rivalId]) : null,
    peakPop: pl.peakPop,
    earnings: pl.earnings,
    topOrgWins,
  };
}

export function retire(c: Career) {
  c.finished = true;
  c.player.retiredWeek = c.week;
}

// ------------------------------------------------------------------ salvar
export function saveCareer(c: Career) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(c));
  } catch {
    /* armazenamento cheio ou bloqueado */
  }
}
export function loadCareer(): Career | null {
  try {
    const s = localStorage.getItem(SAVE_KEY);
    if (!s) return null;
    const c = JSON.parse(s) as Career;
    if (c.v !== 1) return null;
    return c;
  } catch {
    return null;
  }
}
export function clearCareer() {
  localStorage.removeItem(SAVE_KEY);
}

export { appOf, DIVISIONS };
