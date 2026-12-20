// Motor da luta: simulação por trocas curtas, com pausas de decisão para o jogador.
// É um gerador: entrega eventos (para animar) e pedidos de decisão (para o jogador escolher).
// Sem dependência de desenho — o mesmo motor simula lutas de NPCs em segundo plano.

export interface Attrs {
  boxe: number;
  muayThai: number;
  kickboxing: number;
  precisao: number;
  potencia: number;
  defesa: number;
  wrestling: number;
  judo: number;
  jiujitsu: number;
  quedas: number;
  defQuedas: number;
  finalizacoes: number;
  resistencia: number;
  velocidade: number;
  forca: number;
  recuperacao: number;
}
export const ATTR_KEYS: (keyof Attrs)[] = [
  "boxe", "muayThai", "kickboxing", "precisao", "potencia", "defesa",
  "wrestling", "judo", "jiujitsu", "quedas", "defQuedas", "finalizacoes",
  "resistencia", "velocidade", "forca", "recuperacao",
];

export type Style = "boxeador" | "kickboxer" | "muaythai" | "wrestler" | "bjj" | "sambo" | "completo" | "trocador";
export type Plan = "equilibrado" | "trocacao" | "pressao" | "contra" | "queda" | "finalizacao";

export interface FighterIn {
  name: string;
  attrs: Attrs;
  style: Style;
  chin: number; // queixo (0–100)
}

export type Pos = "pe" | "clinch" | "guarda" | "montada" | "costas" | "caido";
export type Strike = "jab" | "direto" | "gancho" | "upper" | "chuteBaixo" | "chuteMedio" | "chuteAlto" | "joelhada" | "socoCurto" | "gnp";
export type Res = "acerta" | "bloqueia" | "esquiva" | "erra";
export type Zone = "cabeca" | "corpo" | "pernas";
export type SubKind = "mataLeao" | "chaveBraco" | "triangulo" | "guilhotina";

export interface Snap {
  clock: number;
  round: number;
  pos: Pos;
  top: 0 | 1;
  hp: [number, number];
  stam: [number, number];
}

export type FEv = (
  | { k: "inicioRound" }
  | { k: "estudo"; who: 0 | 1; dx: number }
  | { k: "golpe"; who: 0 | 1; s: Strike; res: Res; dmg: number; zone: Zone; big: boolean; rocked: boolean; down: boolean; ko: boolean; counter?: boolean }
  | { k: "queda"; who: 0 | 1; res: "sucesso" | "sprawl" | "defendida"; to: Pos; via: "duasPernas" | "clinch" }
  | { k: "clinch"; who: 0 | 1; ok: boolean }
  | { k: "separa"; why: "juiz" | "saida" }
  | { k: "passagem"; who: 0 | 1; ok: boolean; to: Pos }
  | { k: "raspagem"; who: 0 | 1; ok: boolean }
  | { k: "levanta"; who: 0 | 1; ok: boolean }
  | { k: "escapa"; who: 0 | 1; ok: boolean; to: Pos }
  | { k: "finalizacao"; who: 0 | 1; sub: SubKind; stage: number; res: "encaixa" | "aperta" | "escapa" | "bate" | "falha" }
  | { k: "caido"; who: 0 | 1 }
  | { k: "recupera"; who: 0 | 1 }
  | { k: "fimRound" }
  | { k: "fim"; result: FightResult }
) & { snap: Snap; txt?: string; dt: number };

type DistOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export interface Choice {
  id: string;
  label: string;
  desc: string;
  icon: string;
  chance: number | null;
}
export interface DecisionReq {
  k: "decisao";
  id: string;
  title: string;
  sub: string;
  options: Choice[];
  def: string;
  snap: Snap;
}

export interface RoundStats {
  sig: number;
  att: number;
  td: number;
  tdAtt: number;
  kd: number;
  subs: number;
  ctrl: number;
  dmg: number;
}
const emptyStats = (): RoundStats => ({ sig: 0, att: 0, td: 0, tdAtt: 0, kd: 0, subs: 0, ctrl: 0, dmg: 0 });

export type Method = "KO" | "TKO" | "Finalização" | "Decisão unânime" | "Decisão dividida" | "Decisão majoritária" | "Empate";
export interface FightResult {
  winner: 0 | 1 | null;
  method: Method;
  detail: string;
  round: number;
  time: string; // tempo decorrido no round (m:ss)
  cards: [number, number][]; // placar dos 3 juízes (pontos do lutador 0, do lutador 1)
  stats: [RoundStats, RoundStats]; // totais
  damage: [{ head: number; body: number; legs: number }, { head: number; body: number; legs: number }];
  perf: boolean; // finalização/nocaute marcante
  fotn: boolean; // luta da noite
  rounds: number;
}

export interface FightOpts {
  rounds: number;
  seed: number;
  player: 0 | 1 | null; // qual lado o jogador controla (null = simulação pura)
  plans: [Plan, Plan];
  title?: boolean;
}

// ------------------------------------------------------------------ aleatoriedade
export function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const cl = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);

interface FS {
  f: FighterIn;
  head: number;
  body: number;
  legs: number;
  stam: number;
  rocked: number;
  unanswered: number;
  plan: Plan;
  rs: RoundStats[];
}

const STRIKE = {
  jab: { zone: "cabeca", base: 0.6, dmg: 3, cost: 0.8, kind: "soco", power: 0.35 },
  direto: { zone: "cabeca", base: 0.48, dmg: 7, cost: 1.4, kind: "soco", power: 0.8 },
  gancho: { zone: "cabeca", base: 0.42, dmg: 9.5, cost: 1.9, kind: "soco", power: 1 },
  upper: { zone: "cabeca", base: 0.38, dmg: 9.5, cost: 1.9, kind: "soco", power: 1 },
  chuteBaixo: { zone: "pernas", base: 0.6, dmg: 6.5, cost: 1.8, kind: "chute", power: 0.6 },
  chuteMedio: { zone: "corpo", base: 0.5, dmg: 9, cost: 2.6, kind: "chute", power: 0.85 },
  chuteAlto: { zone: "cabeca", base: 0.3, dmg: 15, cost: 3.2, kind: "chute", power: 1.3 },
  joelhada: { zone: "corpo", base: 0.52, dmg: 8, cost: 1.8, kind: "joelho", power: 0.9 },
  socoCurto: { zone: "cabeca", base: 0.55, dmg: 4.5, cost: 1, kind: "soco", power: 0.5 },
  gnp: { zone: "cabeca", base: 0.56, dmg: 5, cost: 1.6, kind: "gnp", power: 0.8 },
} as const;

export const STRIKE_NAME: Record<Strike, string> = {
  jab: "Jab",
  direto: "Direto",
  gancho: "Gancho",
  upper: "Uppercut",
  chuteBaixo: "Chute na perna",
  chuteMedio: "Chute no corpo",
  chuteAlto: "Chute alto",
  joelhada: "Joelhada",
  socoCurto: "Soco curto",
  gnp: "Ground and pound",
};
export const SUB_NAME: Record<SubKind, string> = {
  mataLeao: "Mata-leão",
  chaveBraco: "Chave de braço",
  triangulo: "Triângulo",
  guilhotina: "Guilhotina",
};

const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export class Fight {
  s: [FS, FS];
  round = 1;
  clock = 300;
  pos: Pos = "pe";
  top: 0 | 1 = 0;
  ended: FightResult | null = null;
  r: () => number;
  private lastDecision = -999; // tempo total (s) da última decisão
  private elapsed = 0;
  private stallCount = 0;
  private tiredAsked = 0;
  private attackOffer = -999;

  constructor(public a: FighterIn, public b: FighterIn, public o: FightOpts) {
    const mk = (f: FighterIn, plan: Plan): FS => ({ f, head: 0, body: 0, legs: 0, stam: 100, rocked: 0, unanswered: 0, plan, rs: [emptyStats()] });
    this.s = [mk(a, o.plans[0]), mk(b, o.plans[1])];
    this.r = mulberry(o.seed);
  }

  // ---------------------------------------------------------------- utilidades
  rnd(a = 0, b = 1) {
    return a + (b - a) * this.r();
  }
  chance(p: number) {
    return this.r() < p;
  }
  snap(): Snap {
    return { clock: this.clock, round: this.round, pos: this.pos, top: this.top, hp: [this.hp(0), this.hp(1)], stam: [this.s[0].stam, this.s[1].stam] };
  }
  hp(i: 0 | 1) {
    const f = this.s[i];
    return cl(100 - (f.head * 0.85 + f.body * 0.3 + f.legs * 0.15), 0, 100);
  }
  /** Atributo efetivo (cansaço, dano e atordoamento pesam). */
  at(i: 0 | 1, k: keyof Attrs) {
    const f = this.s[i];
    let v = f.f.attrs[k];
    const fatigue = 0.62 + 0.38 * (f.stam / 100);
    v *= fatigue;
    if (k === "velocidade" || k === "kickboxing" || k === "muayThai") v *= 1 - Math.max(0, f.legs - 40) / 160;
    v *= 1 - f.rocked * 0.35;
    return v;
  }
  private rs(i: 0 | 1) {
    const f = this.s[i];
    return f.rs[this.round - 1] ?? (f.rs[this.round - 1] = emptyStats());
  }
  private ev(e: DistOmit<FEv, "snap" | "dt"> & { dt?: number }): FEv {
    const dt = e.dt ?? 0;
    this.tick(dt);
    return { ...(e as object), dt, snap: this.snap() } as FEv;
  }
  private tick(dt: number) {
    if (dt <= 0) return;
    if (dt >= 5) this.s.forEach((f) => (f.unanswered = Math.max(0, f.unanswered - Math.floor(dt / 5))));
    const d = Math.min(dt, this.clock);
    this.clock -= d;
    this.elapsed += d;
    for (const i of [0, 1] as const) {
      const f = this.s[i];
      const rec = (0.05 + f.f.attrs.recuperacao / 1000) * (1 - f.body / 220);
      f.stam = cl(f.stam + rec * d * (this.pos === "pe" ? 1 : 0.6), 0, 100);
      f.rocked = Math.max(0, f.rocked - d * (0.035 + f.f.attrs.recuperacao / 3000));
    }
    if (this.pos !== "pe" && this.pos !== "caido") this.rs(this.top).ctrl += d;
  }
  private spend(i: 0 | 1, cost: number) {
    const f = this.s[i];
    const eff = 1.25 - f.f.attrs.resistencia / 160;
    f.stam = cl(f.stam - cost * eff * 1.15, 0, 100);
  }
  private player(i: 0 | 1) {
    return this.o.player === i;
  }
  private canAsk(gap = 22) {
    return this.elapsed - this.lastDecision >= gap;
  }

  // ---------------------------------------------------------------- decisões
  /** Pede uma decisão ao jogador; sem jogador, a IA escolhe pela maior expectativa. */
  private *decide(i: 0 | 1, id: string, title: string, sub: string, options: Choice[], aiScore: (c: Choice) => number): Generator<DecisionReq, string, string | undefined> {
    const best = options.slice().sort((x, y) => aiScore(y) - aiScore(x))[0];
    if (!this.player(i)) {
      // IA: a melhor opção na maior parte das vezes, mas não sempre
      if (this.chance(0.78)) return best.id;
      return options[Math.floor(this.r() * options.length)].id;
    }
    this.lastDecision = this.elapsed;
    const got = yield { k: "decisao", id, title, sub, options, def: best.id, snap: this.snap() };
    return got && options.some((o) => o.id === got) ? got : best.id;
  }

  // ---------------------------------------------------------------- golpes
  hitChance(a: 0 | 1, s: Strike, extra = 0) {
    const d = (1 - a) as 0 | 1;
    const def = STRIKE[s];
    const skill =
      def.kind === "soco" ? this.at(a, "boxe") : def.kind === "chute" ? (this.at(a, "muayThai") + this.at(a, "kickboxing")) / 2 : def.kind === "joelho" ? this.at(a, "muayThai") : (this.at(a, "wrestling") + this.at(a, "forca")) / 2;
    const atk = skill * 0.6 + this.at(a, "precisao") * 0.4;
    const dfn = this.at(d, "defesa") * 0.72 + this.at(d, "velocidade") * 0.28;
    let p = def.base + (atk - dfn) / 210 + (this.at(a, "velocidade") - this.at(d, "velocidade")) / 520;
    p += this.s[d].rocked * 0.2 + (100 - this.s[d].stam) / 650 + extra;
    if (s === "gnp" && this.pos === "montada") p += 0.1;
    return cl(p, 0.08, 0.93);
  }

  /** Resolve um golpe e devolve o evento. */
  private strike(a: 0 | 1, s: Strike, extra = 0, counter = false, dmgMul = 1): FEv {
    const d = (1 - a) as 0 | 1;
    const A = this.s[a], D = this.s[d];
    const def = STRIKE[s];
    this.spend(a, def.cost);
    const rs = this.rs(a);
    rs.att++;
    const p = this.hitChance(a, s, extra);
    let res: Res;
    if (this.chance(p)) res = "acerta";
    else {
      const r = this.r();
      res = s === "gnp" || s === "socoCurto" ? (r < 0.75 ? "bloqueia" : "erra") : r < 0.5 ? "bloqueia" : r < 0.8 ? "esquiva" : "erra";
    }
    let dmg = 0, rocked = false, down = false, ko = false, big = false;
    let zone: Zone = def.zone;
    if (s === "joelhada" && this.chance(0.22)) zone = "cabeca";
    if (res === "acerta") {
      const pow = 0.55 + this.at(a, "potencia") / 190 + this.at(a, "forca") / 520;
      dmg = def.dmg * 0.42 * pow * this.rnd(0.7, 1.3) * dmgMul;
      if (this.chance(0.07 + this.at(a, "precisao") / 1500)) {
        dmg *= 1.75;
        big = true;
      }
      rs.sig++;
      rs.dmg += dmg;
      A.unanswered = 0;
      D.unanswered++;
      if (zone === "cabeca") {
        D.head += dmg;
        const shock = (dmg * (1 + D.head / 110) * (1 + D.rocked * 0.6)) / (0.45 + D.f.chin / 95);
        if (shock > 23 + this.rnd(0, 8)) ko = true;
        else if (shock > 15.5 + this.rnd(0, 5)) down = true;
        else if (shock > 9 + this.rnd(0, 4)) rocked = true;
      } else if (zone === "corpo") {
        D.body += dmg;
        D.stam = cl(D.stam - dmg * 0.9, 0, 100);
        const shock = (dmg * (1 + D.body / 90)) / (0.5 + D.f.attrs.resistencia / 120);
        if (shock > 16 + this.rnd(0, 6)) down = true;
        else if (shock > 10.5 + this.rnd(0, 5)) rocked = true;
      } else {
        D.legs += dmg;
        D.stam = cl(D.stam - dmg * 0.25, 0, 100);
        if (D.legs > 70 && this.chance(0.25)) down = true;
      }
      if (rocked || down || ko) {
        D.rocked = cl(D.rocked + (ko ? 1 : down ? 0.85 : 0.55), 0, 1);
        big = true;
      }
      if (down || ko) this.rs(a).kd++;
    } else if (res === "bloqueia") {
      const chip = def.dmg * 0.12;
      if (zone === "cabeca") D.head += chip * 0.5;
      else if (zone === "pernas") D.legs += chip;
      else D.body += chip;
    }
    const nm = STRIKE_NAME[s];
    const txt =
      res === "acerta"
        ? ko
          ? "NOCAUTE!"
          : down
            ? `${nm}! Caiu!`
            : rocked
              ? `${nm}! Ele sentiu!`
              : big
                ? `${nm} em cheio!`
                : nm
        : res === "bloqueia"
          ? `${nm} bloqueado`
          : res === "esquiva"
            ? `Esquivou do ${nm.toLowerCase()}`
            : undefined;
    return this.ev({ k: "golpe", who: a, s, res, dmg, zone, big, rocked, down, ko, counter, txt, dt: s === "gnp" ? this.rnd(1.5, 3) : this.rnd(1, 2.6) });
  }

  // ---------------------------------------------------------------- loop principal
  *run(): Generator<FEv | DecisionReq, FightResult, string | undefined> {
    for (this.round = 1; this.round <= this.o.rounds; this.round++) {
      this.clock = 300;
      this.pos = "pe";
      this.stallCount = 0;
      this.tiredAsked = 0;
      this.s.forEach((f) => (f.unanswered = 0));
      yield this.ev({ k: "inicioRound", txt: `ROUND ${this.round}` });
      while (this.clock > 0 && !this.ended) {
        yield* this.exchange();
        if (this.ended) break;
      }
      if (this.ended) break;
      yield this.ev({ k: "fimRound", txt: `FIM DO ROUND ${this.round}` });
      if (this.round < this.o.rounds) yield* this.corner();
    }
    if (!this.ended) this.ended = this.judge();
    else {
      // completa as estatísticas de quem acabou antes
    }
    yield this.ev({ k: "fim", result: this.ended });
    return this.ended;
  }

  private *corner(): Generator<FEv | DecisionReq, void, string | undefined> {
    for (const i of [0, 1] as const) {
      const f = this.s[i];
      f.stam = cl(f.stam + 22 + f.f.attrs.recuperacao / 5, 0, 100);
      f.rocked = Math.max(0, f.rocked - 0.6);
      f.head = Math.max(0, f.head - 2);
    }
    const pl = this.o.player;
    if (pl === null) return;
    const me = this.s[pl];
    const opp = this.s[1 - pl];
    const behind = this.scoreSoFar(pl) < this.scoreSoFar((1 - pl) as 0 | 1);
    const sub = behind ? "O treinador acha que você está atrás nos pontos." : "O treinador acha que o round foi seu.";
    const pick = yield* this.decide(
      pl,
      "corner",
      "INTERVALO — PLANO PARA O PRÓXIMO ROUND",
      sub,
      [
        { id: "manter", label: "Manter o plano", desc: "Continue fazendo o que está dando certo.", icon: "check", chance: null },
        { id: "trocacao", label: "Trocação", desc: "Fique em pé e solte as mãos.", icon: "fist", chance: null },
        { id: "queda", label: "Buscar a queda", desc: "Leve para o chão e controle.", icon: "down", chance: null },
        { id: "pressao", label: "Pressão total", desc: "Mais golpes, mais risco, mais cansaço.", icon: "flame", chance: null },
        { id: "contra", label: "Contra-ataque", desc: "Espere o erro dele e responda.", icon: "shield", chance: null },
      ],
      () => 0,
    );
    if (pick !== "manter") me.plan = pick as Plan;
    void opp;
  }

  private scoreSoFar(i: 0 | 1) {
    let t = 0;
    for (let r = 0; r < this.round; r++) t += this.roundPoints(i, r);
    return t;
  }

  private roundPoints(i: 0 | 1, r: number) {
    const s = this.s[i].rs[r] ?? emptyStats();
    return s.sig * 1 + s.dmg * 0.28 + s.kd * 8 + s.td * 2.6 + s.ctrl * 0.035 + s.subs * 2.4;
  }

  // ---------------------------------------------------------------- uma troca
  private *exchange(): Generator<FEv | DecisionReq, void, string | undefined> {
    // fim de rodada pelo relógio
    if (this.clock <= 0) return;
    switch (this.pos) {
      case "pe":
        return yield* this.standing();
      case "clinch":
        return yield* this.clinchEx();
      case "caido":
        return yield* this.downEx();
      default:
        return yield* this.groundEx();
    }
  }

  private aggression(i: 0 | 1) {
    const f = this.s[i];
    let a = 1 + f.f.attrs.velocidade / 220;
    if (f.plan === "pressao") a += 0.45;
    if (f.plan === "contra") a -= 0.35;
    if (f.f.style === "wrestler" || f.f.style === "trocador") a += 0.12;
    a *= 0.55 + 0.45 * (f.stam / 100);
    a *= 1 - f.rocked * 0.5;
    return Math.max(0.15, a);
  }

  private styleMul(i: 0 | 1) {
    const st = this.s[i].f.style;
    const plan = this.s[i].plan;
    const m = { punch: 1, kick: 1, td: 1, clinch: 1, sub: 1 };
    if (st === "boxeador") m.punch = 1.6;
    if (st === "kickboxer") (m.kick = 1.7), (m.punch = 1.1);
    if (st === "muaythai") (m.kick = 1.35), (m.clinch = 1.8);
    if (st === "wrestler") (m.td = 2.3), (m.clinch = 1.3);
    if (st === "bjj") (m.td = 1.3), (m.sub = 2.2);
    if (st === "sambo") (m.td = 1.8), (m.clinch = 1.4), (m.sub = 1.3);
    if (st === "trocador") (m.punch = 1.3), (m.kick = 1.25), (m.td = 0.6);
    if (st === "completo") (m.punch = 1.1), (m.kick = 1.1), (m.td = 1.15);
    if (plan === "trocacao") (m.td *= 0.25), (m.punch *= 1.25), (m.kick *= 1.25), (m.clinch *= 0.6);
    if (plan === "queda") (m.td *= 2.4), (m.clinch *= 1.4);
    if (plan === "finalizacao") (m.td *= 1.7), (m.sub *= 1.8);
    if (plan === "pressao") (m.punch *= 1.2), (m.td *= 1.1);
    return m;
  }

  private tdSkill(i: 0 | 1) {
    return this.at(i, "quedas") * 0.6 + this.at(i, "wrestling") * 0.4;
  }
  tdChance(a: 0 | 1, via: "duasPernas" | "clinch", extra = 0) {
    const d = (1 - a) as 0 | 1;
    const atk = via === "clinch" ? (this.at(a, "judo") * 0.5 + this.at(a, "wrestling") * 0.5) : this.tdSkill(a);
    const dfn = this.at(d, "defQuedas") * 0.8 + this.at(d, "wrestling") * 0.2;
    let p = (via === "clinch" ? 0.38 : 0.34) + (atk - dfn) / 135;
    p += this.s[d].rocked * 0.25 + extra;
    return cl(p, 0.06, 0.9);
  }

  private *standing(): Generator<FEv | DecisionReq, void, string | undefined> {
    // estudo / movimentação
    if (this.chance(0.45)) {
      const who = this.chance(0.5) ? 0 : 1;
      yield this.ev({ k: "estudo", who, dx: this.rnd(-1, 1), dt: this.rnd(3, 9) });
      if (this.clock <= 0) return;
    }
    const pl = this.o.player;
    // cansaço do jogador
    if (pl !== null && this.s[pl].stam < 32 && this.tiredAsked < 1 && this.canAsk(15)) {
      this.tiredAsked++;
      const pick = yield* this.decide(
        pl,
        "cansaco",
        "VOCÊ ESTÁ CANSADO",
        "O gás está acabando. Como administrar?",
        [
          { id: "defender", label: "Fechar a guarda", desc: "Menos dano recebido, menos ataque.", icon: "shield", chance: null },
          { id: "mover", label: "Movimentar", desc: "Circular e respirar.", icon: "move", chance: null },
          { id: "poupar", label: "Poupar energia", desc: "Recupera fôlego, mas cede o ritmo.", icon: "battery", chance: null },
          { id: "contra", label: "Contra-atacar", desc: "Só responde quando ele errar.", icon: "zap", chance: null },
        ],
        () => 0,
      );
      const me = this.s[pl];
      if (pick === "poupar") {
        me.stam = cl(me.stam + 14, 0, 100);
        yield this.ev({ k: "estudo", who: pl, dx: -1, dt: 8, txt: "Respirando…" });
      } else if (pick === "mover") {
        me.stam = cl(me.stam + 8, 0, 100);
        yield this.ev({ k: "estudo", who: pl, dx: -0.6, dt: 6, txt: "Circulando" });
      } else if (pick === "contra") me.plan = "contra";
      else me.plan = me.plan === "pressao" ? "equilibrado" : me.plan;
      return;
    }
    // quem toma a iniciativa
    const a0 = this.aggression(0), a1 = this.aggression(1);
    const who: 0 | 1 = this.chance(a0 / (a0 + a1)) ? 0 : 1;
    const opp = (1 - who) as 0 | 1;

    // jogador com a iniciativa: às vezes ele escolhe o golpe
    if (this.player(who) && this.elapsed - this.attackOffer > 55 && this.canAsk(18) && this.chance(0.4)) {
      this.attackOffer = this.elapsed;
      const opts: Choice[] = [
        { id: "jab", label: "Jab rápido", desc: "Seguro, pouco dano.", icon: "fist", chance: this.hitChance(who, "jab") },
        { id: "combo", label: "Combinação", desc: "Jab, direto e gancho. Gasta fôlego.", icon: "zap", chance: this.hitChance(who, "direto") },
        { id: "chuteBaixo", label: "Chute na perna", desc: "Destrói a base dele aos poucos.", icon: "leg", chance: this.hitChance(who, "chuteBaixo") },
        { id: "queda", label: "Queda", desc: "Leva para o chão.", icon: "down", chance: this.tdChance(who, "duasPernas") },
      ];
      if (this.s[who].f.attrs.kickboxing + this.s[who].f.attrs.muayThai > 120) opts[2] = { id: "chuteAlto", label: "Chute alto", desc: "Arriscado, mas pode apagar.", icon: "leg", chance: this.hitChance(who, "chuteAlto") };
      const pick = yield* this.decide(who, "ataque", "MOMENTO DE ATACAR", "Ele abriu espaço. Escolha o golpe.", opts, (c) => c.chance ?? 0);
      if (pick === "queda") return yield* this.takedown(who, "duasPernas");
      if (pick === "combo") return yield* this.combo(who, ["jab", "direto", "gancho"]);
      return yield* this.strikeAndReact(who, pick as Strike);
    }

    const m = this.styleMul(who);
    const S = this.s[who].f.attrs;
    const punch = S.boxe * m.punch;
    const kick = ((S.muayThai + S.kickboxing) / 2) * m.kick;
    const tdOdds = cl(0.3 + (this.tdSkill(who) - this.at(opp, "defQuedas") + 30) / 60, 0.12, 1.5);
    const rockedOpp = this.s[opp].rocked > 0.3;
    const w: [string, number][] = [
      ["jab", punch * 1.25],
      ["direto", punch * 0.9 * (rockedOpp ? 1.8 : 1)],
      ["gancho", punch * 0.65 * (rockedOpp ? 2 : 1)],
      ["upper", punch * 0.3],
      ["combo", punch * 0.75 * (this.s[who].stam > 40 ? 1 : 0.4)],
      ["chuteBaixo", kick * 0.85],
      ["chuteMedio", kick * 0.6],
      ["chuteAlto", kick * 0.28 * (S.kickboxing > 75 ? 1.6 : 1)],
      ["queda", this.tdSkill(who) * 0.42 * m.td * tdOdds * (rockedOpp ? 1.3 : 1)],
      ["clinch", (S.muayThai * 0.4 + S.judo * 0.3 + S.wrestling * 0.3) * 0.22 * m.clinch],
    ];
    const pick = pickW(w, this.r);
    if (pick === "queda") return yield* this.takedown(who, "duasPernas");
    if (pick === "clinch") return yield* this.enterClinch(who);
    if (pick === "combo") {
      const seqs: Strike[][] = [["jab", "direto"], ["jab", "direto", "gancho"], ["direto", "gancho", "chuteBaixo"], ["jab", "jab", "direto"], ["gancho", "upper"]];
      return yield* this.combo(who, seqs[Math.floor(this.r() * seqs.length)]);
    }
    return yield* this.strikeAndReact(who, pick as Strike);
  }

  private *combo(who: 0 | 1, seq: Strike[]): Generator<FEv | DecisionReq, void, string | undefined> {
    let extra = 0;
    for (const s of seq) {
      const e = this.strike(who, s, extra);
      yield e;
      if (yield* this.afterHit(e)) return;
      if (this.clock <= 0 || this.pos !== "pe") return;
      extra += e.k === "golpe" && e.res === "acerta" ? 0.06 : -0.06;
    }
  }

  /** Golpe isolado + possível contra-ataque/abertura. */
  private *strikeAndReact(who: 0 | 1, s: Strike): Generator<FEv | DecisionReq, void, string | undefined> {
    const opp = (1 - who) as 0 | 1;
    const e = this.strike(who, s);
    yield e;
    if (yield* this.afterHit(e)) return;
    if (e.k !== "golpe" || this.clock <= 0) return;
    // errou um golpe forte: abertura para o oponente
    const heavy = s === "direto" || s === "gancho" || s === "chuteAlto" || s === "chuteMedio" || s === "upper";
    if ((e.res === "esquiva" || e.res === "erra") && heavy) {
      if (this.player(opp) && this.canAsk(16) && this.chance(0.75)) {
        const pick = yield* this.decide(
          opp,
          "abertura",
          "ABERTURA!",
          `Ele errou o ${STRIKE_NAME[s].toLowerCase()} e ficou exposto.`,
          [
            { id: "jab", label: "Jab rápido", desc: "Quase sempre entra.", icon: "fist", chance: this.hitChance(opp, "jab", 0.12) },
            { id: "gancho", label: "Gancho", desc: "Dano alto, chance de derrubar.", icon: "zap", chance: this.hitChance(opp, "gancho", 0.12) },
            { id: "chuteBaixo", label: "Chute na perna", desc: "Castiga a base.", icon: "leg", chance: this.hitChance(opp, "chuteBaixo", 0.1) },
            { id: "combo", label: "Combinação", desc: "Várias pancadas, custa fôlego.", icon: "flame", chance: this.hitChance(opp, "direto", 0.08) },
          ],
          (c) => (c.chance ?? 0) * (c.id === "gancho" ? 1.3 : 1),
        );
        if (pick === "combo") {
          const seq: Strike[] = ["direto", "gancho", "upper"];
          let extra = 0.08;
          for (const st of seq) {
            const c = this.strike(opp, st, extra, true);
            yield c;
            if (yield* this.afterHit(c)) return;
            if (this.pos !== "pe") return;
            extra -= 0.05;
          }
          return;
        }
        const c = this.strike(opp, pick as Strike, 0.12, true);
        yield c;
        yield* this.afterHit(c);
        return;
      }
      const counterP = 0.22 + this.s[opp].f.attrs.boxe / 500 + (this.s[opp].plan === "contra" ? 0.25 : 0);
      if (this.chance(counterP)) {
        const c = this.strike(opp, this.chance(0.5) ? "direto" : "gancho", 0.1, true);
        yield c;
        yield* this.afterHit(c);
      }
    }
  }

  /** Consequências de um golpe: nocaute, queda, atordoamento. Devolve true se a troca acabou. */
  private *afterHit(e: FEv): Generator<FEv | DecisionReq, boolean, string | undefined> {
    if (e.k !== "golpe" || e.res !== "acerta") return false;
    const a = e.who, d = (1 - a) as 0 | 1;
    if (e.ko) {
      this.finish(a, "KO", STRIKE_NAME[e.s]);
      return true;
    }
    const D = this.s[d];
    if ((D.head >= 100 && D.rocked > 0.35) || D.head >= 150 || D.legs >= 92 || (D.rocked > 0.85 && D.unanswered >= 3 && this.pos === "pe")) {
      this.finish(a, "TKO", D.legs >= 92 ? "Chutes na perna" : "Golpes");
      return true;
    }
    if (this.pos !== "pe" && this.pos !== "clinch") {
      // no chão: juiz interrompe se o de baixo não se defende
      if (D.unanswered >= 5 && (D.rocked > 0.6 || D.head > 92)) {
        this.finish(a, "TKO", "Ground and pound");
        return true;
      }
      return false;
    }
    if (e.down) {
      this.pos = "caido";
      this.top = a;
      yield this.ev({ k: "caido", who: d, txt: "KNOCKDOWN!", dt: 1 });
      return true;
    }
    if (e.rocked) {
      // decisão de quem está em vantagem ou de quem sentiu
      if (this.player(a) && this.canAsk(10)) {
        const pick = yield* this.decide(
          a,
          "atordoado",
          "ELE ESTÁ ATORDOADO!",
          "As pernas dele bambearam. Hora de decidir.",
          [
            { id: "pressionar", label: "Ir para o abate", desc: "Chuva de golpes. Gasta muito fôlego.", icon: "flame", chance: this.hitChance(a, "gancho", 0.1) },
            { id: "queda", label: "Queda + ground and pound", desc: "Leva para o chão e castiga.", icon: "down", chance: this.tdChance(a, "duasPernas") },
            { id: "esperar", label: "Ter paciência", desc: "Seguro: não se expõe ao contra-golpe.", icon: "clock", chance: null },
          ],
          (c) => (c.id === "esperar" ? 0.3 : c.chance ?? 0),
        );
        if (pick === "pressionar") {
          for (const s of ["direto", "gancho", "upper", "gancho"] as Strike[]) {
            const c = this.strike(a, s, 0.08);
            yield c;
            if (yield* this.afterHit(c)) return true;
            if (this.pos !== "pe") return true;
          }
          return true;
        }
        if (pick === "queda") {
          yield* this.takedown(a, "duasPernas", 0.1);
          return true;
        }
        return true;
      }
      if (this.player(d) && this.canAsk(10)) {
        const pick = yield* this.decide(
          d,
          "sentiu",
          "VOCÊ SENTIU O GOLPE!",
          "A visão escureceu por um segundo…",
          [
            { id: "clinch", label: "Agarrar (clinch)", desc: "Segura e ganha tempo para se recuperar.", icon: "grab", chance: cl(0.45 + (this.at(d, "wrestling") - this.at(a, "velocidade")) / 200, 0.15, 0.9) },
            { id: "recuar", label: "Recuar", desc: "Sai da linha de tiro.", icon: "back", chance: cl(0.5 + (this.at(d, "velocidade") - this.at(a, "velocidade")) / 150, 0.15, 0.9) },
            { id: "trocar", label: "Trocar golpes", desc: "Tudo ou nada.", icon: "flame", chance: this.hitChance(d, "gancho", -0.05) },
            { id: "cobrir", label: "Cobrir a cabeça", desc: "Bloqueia mais, mas fica parado.", icon: "shield", chance: null },
          ],
          (c) => c.chance ?? 0.35,
        );
        const opts = { clinch: 0, recuar: 0, trocar: 0, cobrir: 0 } as Record<string, number>;
        void opts;
        if (pick === "clinch") {
          if (this.chance(cl(0.45 + (this.at(d, "wrestling") - this.at(a, "velocidade")) / 200, 0.15, 0.9))) {
            this.pos = "clinch";
            this.top = d;
            this.s[d].rocked *= 0.6;
            yield this.ev({ k: "clinch", who: d, ok: true, txt: "Segurou no clinch!", dt: 6 });
          } else {
            const c = this.strike(a, "upper", 0.1);
            yield c;
            yield* this.afterHit(c);
          }
        } else if (pick === "recuar") {
          if (this.chance(cl(0.5 + (this.at(d, "velocidade") - this.at(a, "velocidade")) / 150, 0.15, 0.9))) {
            this.s[d].rocked *= 0.7;
            yield this.ev({ k: "estudo", who: d, dx: -1, dt: 7, txt: "Recuou a tempo" });
          } else {
            const c = this.strike(a, "direto", 0.12);
            yield c;
            yield* this.afterHit(c);
          }
        } else if (pick === "trocar") {
          const c = this.strike(d, "gancho", -0.05, true);
          yield c;
          if (yield* this.afterHit(c)) return true;
          const c2 = this.strike(a, "gancho", 0.05);
          yield c2;
          yield* this.afterHit(c2);
        } else {
          this.s[d].rocked *= 0.8;
          const c = this.strike(a, "gancho", -0.2);
          yield c;
          yield* this.afterHit(c);
        }
        return true;
      }
      // IA: atacante pressiona se for agressivo
      if (this.chance(0.55)) {
        const c = this.strike(a, this.chance(0.5) ? "gancho" : "direto", 0.06);
        yield c;
        yield* this.afterHit(c);
      }
      return true;
    }
    return false;
  }

  private *downEx(): Generator<FEv | DecisionReq, void, string | undefined> {
    const a = this.top, d = (1 - a) as 0 | 1;
    // quem derrubou decide: partir para o chão ou deixar levantar
    const go = this.s[a].f.attrs.wrestling + this.s[a].f.attrs.forca > 100 || this.chance(0.7);
    if (go) {
      this.pos = this.chance(0.35) ? "montada" : "guarda";
      for (let k = 0; k < 3; k++) {
        const e = this.strike(a, "gnp", 0.15, false, 1.15);
        yield e;
        if (yield* this.afterHit(e)) return;
        if (this.s[d].rocked > 0.7 && this.s[d].unanswered >= 2) {
          this.finish(a, "KO", "Golpes no chão");
          return;
        }
      }
      return;
    }
    const up = this.chance(0.55 + this.s[d].f.attrs.recuperacao / 250 - this.s[d].rocked * 0.3);
    if (up) {
      this.pos = "pe";
      yield this.ev({ k: "recupera", who: d, txt: "Levantou!", dt: 3 });
    } else {
      this.finish(a, "KO", "Não levantou");
    }
  }

  // ---------------------------------------------------------------- quedas e clinch
  private *takedown(a: 0 | 1, via: "duasPernas" | "clinch", extra = 0): Generator<FEv | DecisionReq, void, string | undefined> {
    const d = (1 - a) as 0 | 1;
    this.spend(a, 4.5);
    this.rs(a).tdAtt++;
    let p = this.tdChance(a, via, extra);
    // o jogador decide como defender
    if (this.player(d) && this.canAsk(12)) {
      const sprawlP = cl(1 - p + 0.06, 0.05, 0.95);
      const guiP = cl(0.24 + (this.at(d, "finalizacoes") * 0.6 + this.at(d, "jiujitsu") * 0.4 - this.at(a, "jiujitsu") * 0.5 - this.at(a, "wrestling") * 0.3) / 150, 0.04, 0.7);
      const outP = cl(0.38 + (this.at(d, "velocidade") - this.at(a, "velocidade")) / 140, 0.08, 0.9);
      const kneeP = cl(0.2 + (this.at(d, "muayThai") - this.at(a, "velocidade") * 0.5) / 160, 0.05, 0.6);
      const pick = yield* this.decide(
        d,
        "defQueda",
        "TENTATIVA DE QUEDA!",
        `${this.s[a].f.name.split(" ")[0]} mergulhou nas suas pernas.`,
        [
          { id: "sprawl", label: "Sprawl", desc: "Joga o quadril para trás e trava a queda.", icon: "shield", chance: sprawlP },
          { id: "guilhotina", label: "Guilhotina", desc: "Prende o pescoço. Se falhar, você cai por baixo.", icon: "grab", chance: guiP },
          { id: "afastar", label: "Afastar", desc: "Sai pela lateral e volta ao centro.", icon: "back", chance: outP },
          { id: "joelhada", label: "Joelhada na entrada", desc: "Timing perfeito pode nocautear.", icon: "zap", chance: kneeP },
        ],
        (c) => (c.chance ?? 0) * (c.id === "joelhada" ? 1.4 : c.id === "guilhotina" ? 1.2 : 1),
      );
      if (pick === "guilhotina") {
        if (this.chance(guiP)) return yield* this.submission(d, "guilhotina", true);
        p = Math.max(p, 0.75);
      } else if (pick === "afastar") {
        if (this.chance(outP)) {
          yield this.ev({ k: "queda", who: a, res: "defendida", to: "pe", via, txt: "Saiu da queda", dt: 4 });
          return;
        }
        p = Math.min(0.92, p + 0.1);
      } else if (pick === "joelhada") {
        if (this.chance(kneeP)) {
          const e = this.strike(d, "joelhada", 0.5, true, 1.6);
          yield e;
          if (yield* this.afterHit(e)) return;
          yield this.ev({ k: "queda", who: a, res: "defendida", to: "pe", via, txt: "Joelhada na entrada!", dt: 2 });
          return;
        }
        p = Math.min(0.92, p + 0.15);
      } else p = 1 - sprawlP;
    } else if (this.player(a) === false && this.o.player === null) {
      // nada
    }
    if (this.chance(p)) {
      this.rs(a).td++;
      const mount = this.chance(cl((this.at(a, "wrestling") - this.at(d, "jiujitsu")) / 300, 0, 0.25));
      this.pos = mount ? "montada" : "guarda";
      this.top = a;
      this.spend(d, 3);
      yield this.ev({ k: "queda", who: a, res: "sucesso", to: this.pos, via, txt: via === "clinch" ? "Arremesso!" : "Queda!", dt: this.rnd(3, 6) });
      yield* this.groundDecision(a);
      return;
    }
    this.spend(a, 2.5);
    const sprawled = this.chance(0.55);
    this.pos = "pe";
    yield this.ev({ k: "queda", who: a, res: sprawled ? "sprawl" : "defendida", to: "pe", via, txt: sprawled ? "Sprawl! Queda defendida" : "Defendeu a queda", dt: this.rnd(3, 7) });
    // guilhotina oportunista da IA
    if (sprawled && !this.player(d) && this.chance(0.12 + this.s[d].f.attrs.finalizacoes / 600)) {
      yield* this.submission(d, "guilhotina", true);
    }
  }

  private *enterClinch(a: 0 | 1): Generator<FEv | DecisionReq, void, string | undefined> {
    const d = (1 - a) as 0 | 1;
    const p = cl(0.5 + (this.at(a, "forca") + this.at(a, "wrestling") - this.at(d, "velocidade") - this.at(d, "defesa")) / 400, 0.15, 0.85);
    this.spend(a, 1.5);
    if (this.chance(p)) {
      this.pos = "clinch";
      this.top = a;
      yield this.ev({ k: "clinch", who: a, ok: true, txt: "Clinch", dt: this.rnd(3, 6) });
    } else yield this.ev({ k: "clinch", who: a, ok: false, dt: 2 });
  }

  private *clinchEx(): Generator<FEv | DecisionReq, void, string | undefined> {
    const a = this.chance(0.62) ? this.top : ((1 - this.top) as 0 | 1);
    const d = (1 - a) as 0 | 1;
    const S = this.s[a].f.attrs;
    const m = this.styleMul(a);
    if (this.player(a) && this.canAsk(20) && this.chance(0.5)) {
      const pick = yield* this.decide(
        a,
        "clinchAtk",
        "NO CLINCH",
        "Você tem a pegada. O que fazer?",
        [
          { id: "joelhada", label: "Joelhadas", desc: "No corpo e, se abrir, no rosto.", icon: "zap", chance: this.hitChance(a, "joelhada") },
          { id: "queda", label: "Arremesso", desc: "Judô ou rasteira para o chão.", icon: "down", chance: this.tdChance(a, "clinch") },
          { id: "socos", label: "Socos curtos", desc: "Trocação suja, pouco risco.", icon: "fist", chance: this.hitChance(a, "socoCurto") },
          { id: "sair", label: "Separar", desc: "Volta para a distância.", icon: "back", chance: null },
        ],
        (c) => c.chance ?? 0.2,
      );
      if (pick === "queda") return yield* this.takedown(a, "clinch");
      if (pick === "sair") {
        this.pos = "pe";
        yield this.ev({ k: "separa", why: "saida", dt: 2 });
        return;
      }
      for (let k = 0; k < 2; k++) {
        const e = this.strike(a, pick === "joelhada" ? "joelhada" : "socoCurto");
        yield e;
        if (yield* this.afterHit(e)) return;
        if (this.pos !== "clinch") return;
      }
      return;
    }
    const w: [string, number][] = [
      ["joelhada", S.muayThai * 0.9 * m.clinch],
      ["socos", S.boxe * 0.6],
      ["queda", (S.judo * 0.5 + S.wrestling * 0.5) * 0.7 * m.td],
      ["sair", 30 + (this.s[a].plan === "trocacao" ? 40 : 0)],
      ["parede", 25],
    ];
    const pick = pickW(w, this.r);
    if (pick === "queda") return yield* this.takedown(a, "clinch");
    if (pick === "sair") {
      this.pos = "pe";
      yield this.ev({ k: "separa", why: "saida", dt: this.rnd(2, 4) });
      return;
    }
    if (pick === "parede") {
      this.stallCount++;
      if (this.stallCount >= 3) {
        this.stallCount = 0;
        this.pos = "pe";
        yield this.ev({ k: "separa", why: "juiz", txt: "O juiz separa", dt: this.rnd(6, 12) });
        return;
      }
      this.top = a;
      yield this.ev({ k: "clinch", who: a, ok: true, dt: this.rnd(6, 12) });
      return;
    }
    this.stallCount = 0;
    const e = this.strike(a, pick === "joelhada" ? "joelhada" : "socoCurto");
    yield e;
    yield* this.afterHit(e);
    void d;
  }

  // ---------------------------------------------------------------- chão
  /** Logo após cair no chão, o jogador escolhe a intenção (por cima ou por baixo). */
  private *groundDecision(topI: 0 | 1): Generator<FEv | DecisionReq, void, string | undefined> {
    const bot = (1 - topI) as 0 | 1;
    if (this.player(topI) && this.canAsk(8)) {
      yield* this.topChoice(topI);
    } else if (this.player(bot) && this.canAsk(8)) {
      yield* this.bottomChoice(bot);
    }
  }

  private passChance(t: 0 | 1) {
    const b = (1 - t) as 0 | 1;
    return cl(0.32 + (this.at(t, "jiujitsu") * 0.6 + this.at(t, "wrestling") * 0.4 - this.at(b, "jiujitsu")) / 140, 0.08, 0.85);
  }
  private sweepChance(b: 0 | 1) {
    const t = (1 - b) as 0 | 1;
    return cl(0.24 + (this.at(b, "jiujitsu") * 0.7 + this.at(b, "forca") * 0.3 - this.at(t, "wrestling") * 0.5 - this.at(t, "jiujitsu") * 0.5) / 140, 0.05, 0.8);
  }
  private standChance(b: 0 | 1) {
    const t = (1 - b) as 0 | 1;
    const pos = this.pos === "montada" ? -0.18 : this.pos === "costas" ? -0.12 : 0;
    return cl(0.3 + pos + (this.at(b, "wrestling") * 0.5 + this.at(b, "velocidade") * 0.3 + this.at(b, "forca") * 0.2 - this.at(t, "wrestling") * 0.7 - this.at(t, "forca") * 0.3) / 140, 0.05, 0.85);
  }
  lockChance(a: 0 | 1, sub: SubKind) {
    const d = (1 - a) as 0 | 1;
    const posB = sub === "mataLeao" ? 0.12 : sub === "guilhotina" ? -0.02 : 0;
    return cl(0.3 + posB + (this.at(a, "finalizacoes") * 0.6 + this.at(a, "jiujitsu") * 0.4 - this.at(d, "jiujitsu") * 0.75 - this.at(d, "wrestling") * 0.1) / 120, 0.05, 0.85);
  }

  private *topChoice(t: 0 | 1): Generator<FEv | DecisionReq, void, string | undefined> {
    const opts: Choice[] = [{ id: "gnp", label: "Ground and pound", desc: "Socos e cotoveladas de cima.", icon: "fist", chance: this.hitChance(t, "gnp") }];
    if (this.pos === "guarda") opts.push({ id: "passar", label: "Passar a guarda", desc: "Busca a montada ou as costas.", icon: "up", chance: this.passChance(t) });
    if (this.pos === "montada") opts.push({ id: "costas", label: "Pegar as costas", desc: "Prepara o mata-leão.", icon: "grab", chance: cl(this.passChance(t) + 0.1, 0, 0.9) });
    if (this.pos === "costas") opts.push({ id: "mataLeao", label: "Mata-leão", desc: "Finalização pelas costas.", icon: "grab", chance: this.lockChance(t, "mataLeao") });
    opts.push({ id: "levantar", label: "Voltar para a trocação", desc: "Sai do chão.", icon: "back", chance: null });
    const pick = yield* this.decide(t, "porCima", "POR CIMA!", "Você está em posição dominante.", opts, (c) => (c.id === "levantar" ? (this.s[t].plan === "trocacao" ? 0.6 : 0.1) : c.chance ?? 0));
    yield* this.groundAction(t, pick);
  }

  private *bottomChoice(b: 0 | 1): Generator<FEv | DecisionReq, void, string | undefined> {
    const opts: Choice[] = [{ id: "levantar", label: "Levantar", desc: "Explode e volta a ficar de pé.", icon: "up", chance: this.standChance(b) }];
    if (this.pos === "guarda") {
      opts.push({ id: "raspar", label: "Raspar", desc: "Inverte e fica por cima.", icon: "swap", chance: this.sweepChance(b) });
      opts.push({ id: "finalizar", label: "Finalização", desc: "Chave de braço ou triângulo.", icon: "grab", chance: this.lockChance(b, "chaveBraco") });
    } else opts.push({ id: "escapar", label: "Recuperar a guarda", desc: "Sai da posição ruim.", icon: "shield", chance: this.escapeChance(b) });
    opts.push({ id: "segurar", label: "Segurar e defender", desc: "Amarra e evita os golpes.", icon: "shield", chance: null });
    const pick = yield* this.decide(b, "porBaixo", "POR BAIXO", this.pos === "guarda" ? "Ele está na sua guarda." : this.pos === "montada" ? "Você está montado. Perigo!" : "Ele pegou suas costas!", opts, (c) => c.chance ?? 0.25);
    yield* this.groundAction(b, pick);
  }

  private escapeChance(b: 0 | 1) {
    const t = (1 - b) as 0 | 1;
    return cl(0.24 + (this.at(b, "jiujitsu") * 0.5 + this.at(b, "forca") * 0.3 + this.at(b, "wrestling") * 0.2 - this.at(t, "jiujitsu") * 0.5 - this.at(t, "wrestling") * 0.5) / 140, 0.06, 0.8);
  }

  private *groundEx(): Generator<FEv | DecisionReq, void, string | undefined> {
    const t = this.top, b = (1 - t) as 0 | 1;
    const topP = cl(0.62 + (this.at(t, "wrestling") - this.at(b, "jiujitsu")) / 300, 0.35, 0.85);
    const actor: 0 | 1 = this.chance(topP) ? t : b;
    // pausas de decisão no chão
    if (this.player(actor) && this.canAsk(26) && this.chance(0.6)) {
      if (actor === t) return yield* this.topChoice(t);
      return yield* this.bottomChoice(b);
    }
    const S = this.s[actor].f.attrs;
    const m = this.styleMul(actor);
    let pick: string;
    if (actor === t) {
      const w: [string, number][] = [
        ["gnp", (S.wrestling * 0.4 + S.forca * 0.3 + S.potencia * 0.3) * (this.pos === "montada" ? 1.5 : 1) * (this.s[actor].plan === "pressao" ? 1.3 : 1)],
        ["segurar", 35],
        ["levantar", this.s[actor].plan === "trocacao" || this.s[actor].f.style === "trocador" || this.s[actor].f.style === "kickboxer" ? 45 : 6],
      ];
      if (this.pos === "guarda") w.push(["passar", (S.jiujitsu * 0.6 + S.wrestling * 0.4) * 0.6 * m.sub]);
      if (this.pos === "montada") w.push(["costas", S.jiujitsu * 0.35 * m.sub]);
      if (this.pos === "costas") w.push(["mataLeao", (S.finalizacoes * 0.7 + S.jiujitsu * 0.3) * m.sub * 1.4]);
      pick = pickW(w, this.r);
    } else {
      const w: [string, number][] = [
        ["levantar", (S.wrestling * 0.5 + S.velocidade * 0.5) * (this.s[actor].plan === "trocacao" ? 1.6 : 1)],
        ["segurar", 30],
      ];
      if (this.pos === "guarda") {
        w.push(["raspar", S.jiujitsu * 0.45 * m.sub]);
        w.push(["finalizar", (S.finalizacoes * 0.6 + S.jiujitsu * 0.4) * 0.45 * m.sub]);
        w.push(["cotovelo", 14]);
      } else w.push(["escapar", 50 + S.jiujitsu * 0.3]);
      pick = pickW(w, this.r);
    }
    yield* this.groundAction(actor, pick);
  }

  private *groundAction(i: 0 | 1, pick: string): Generator<FEv | DecisionReq, void, string | undefined> {
    const o = (1 - i) as 0 | 1;
    if (pick !== "segurar") this.stallCount = 0;
    switch (pick) {
      case "gnp": {
        const n = this.pos === "montada" ? 3 : 2;
        for (let k = 0; k < n; k++) {
          const e = this.strike(i, "gnp", 0, false, this.pos === "montada" ? 1.2 : 1);
          yield e;
          if (yield* this.afterHit(e)) return;
          if (this.clock <= 0) return;
        }
        return;
      }
      case "cotovelo": {
        const e = this.strike(i, "gnp", -0.15, false, 0.6);
        yield e;
        yield* this.afterHit(e);
        return;
      }
      case "passar": {
        this.spend(i, 3);
        const ok = this.chance(this.passChance(i));
        if (ok) this.pos = this.chance(0.62) ? "montada" : "costas";
        yield this.ev({ k: "passagem", who: i, ok, to: this.pos, txt: ok ? (this.pos === "montada" ? "Montada!" : "Pegou as costas!") : "Guarda mantida", dt: this.rnd(6, 14) });
        return;
      }
      case "costas": {
        this.spend(i, 3);
        const ok = this.chance(cl(this.passChance(i) + 0.1, 0, 0.9));
        if (ok) this.pos = "costas";
        yield this.ev({ k: "passagem", who: i, ok, to: this.pos, txt: ok ? "Pegou as costas!" : undefined, dt: this.rnd(5, 10) });
        return;
      }
      case "mataLeao":
        return yield* this.submission(i, "mataLeao");
      case "finalizar":
        return yield* this.submission(i, this.chance(0.55) ? "chaveBraco" : "triangulo");
      case "raspar": {
        this.spend(i, 3.5);
        const ok = this.chance(this.sweepChance(i));
        if (ok) {
          this.top = i;
          this.pos = this.chance(0.3) ? "montada" : "guarda";
        }
        yield this.ev({ k: "raspagem", who: i, ok, txt: ok ? "Raspagem!" : undefined, dt: this.rnd(5, 10) });
        return;
      }
      case "levantar": {
        this.spend(i, 3);
        const ok = i === this.top ? true : this.chance(this.standChance(i));
        if (ok) this.pos = "pe";
        yield this.ev({ k: "levanta", who: i, ok, txt: ok ? (i === this.top ? undefined : "Levantou!") : undefined, dt: this.rnd(4, 9) });
        return;
      }
      case "escapar": {
        this.spend(i, 3);
        const ok = this.chance(this.escapeChance(i));
        if (ok) this.pos = "guarda";
        yield this.ev({ k: "escapa", who: i, ok, to: this.pos, txt: ok ? "Recuperou a guarda" : undefined, dt: this.rnd(6, 12) });
        return;
      }
      default: {
        // segurar / controle
        this.stallCount++;
        if (this.stallCount >= 4) {
          this.stallCount = 0;
          this.pos = "pe";
          yield this.ev({ k: "separa", why: "juiz", txt: "O juiz coloca de pé", dt: this.rnd(8, 14) });
          return;
        }
        yield this.ev({ k: "estudo", who: this.top, dx: 0, dt: this.rnd(10, 22) });
        void o;
      }
    }
  }

  // ---------------------------------------------------------------- finalizações
  private *submission(a: 0 | 1, sub: SubKind, fromStanding = false): Generator<FEv | DecisionReq, void, string | undefined> {
    const d = (1 - a) as 0 | 1;
    this.rs(a).subs++;
    this.spend(a, 4);
    const prevPos = this.pos;
    if (sub === "mataLeao") this.pos = "costas";
    if (sub === "guilhotina") this.pos = fromStanding ? "pe" : this.pos;
    this.top = a;
    const lockP = this.lockChance(a, sub);
    const locked = this.chance(lockP);
    yield this.ev({ k: "finalizacao", who: a, sub, stage: 0, res: locked ? "encaixa" : "falha", txt: locked ? `${SUB_NAME[sub]} encaixado!` : `Tentou o ${SUB_NAME[sub].toLowerCase()}`, dt: this.rnd(3, 6) });
    if (!locked) {
      if (sub === "guilhotina") this.pos = fromStanding ? "pe" : prevPos;
      else if (sub === "mataLeao") this.pos = "costas";
      else {
        // ao falhar a chave por baixo, o de cima geralmente passa
        this.pos = this.chance(0.3) ? "montada" : "guarda";
        this.top = d;
      }
      return;
    }
    let depth = 0;
    for (let stage = 1; stage <= 3; stage++) {
      let escP = cl(0.5 + (this.at(d, "jiujitsu") * 0.55 + this.at(d, "forca") * 0.2 + this.s[d].stam * 0.25 - this.at(a, "finalizacoes") * 0.65 - this.at(a, "forca") * 0.15) / 115 - depth * 0.13, 0.04, 0.9);
      if (this.player(d)) {
        const good = sub === "mataLeao" ? "maos" : sub === "guilhotina" ? "pescoco" : "empilhar";
        const opts: Choice[] = [
          { id: "maos", label: "Brigar de mãos", desc: "Afasta o braço dele do pescoço.", icon: "grab", chance: cl(escP + (good === "maos" ? 0.12 : -0.05), 0.03, 0.95) },
          { id: "explodir", label: "Explodir", desc: "Força bruta. Gasta muito fôlego.", icon: "flame", chance: cl(escP + (this.at(d, "forca") - 60) / 200, 0.03, 0.95) },
          { id: sub === "mataLeao" ? "girar" : sub === "guilhotina" ? "pescoco" : "empilhar", label: sub === "mataLeao" ? "Girar para dentro" : sub === "guilhotina" ? "Pular a guarda" : "Empilhar", desc: sub === "mataLeao" ? "Vira de frente para ele." : sub === "guilhotina" ? "Alivia a pressão no pescoço." : "Pressiona o peso dele contra a lona.", icon: "swap", chance: cl(escP + 0.1, 0.03, 0.95) },
          { id: "bater", label: "Desistir (bater)", desc: "Evita lesão, perde a luta.", icon: "x", chance: null },
        ];
        const pick = yield* this.decide(d, "defSub", `${SUB_NAME[sub].toUpperCase()}!`, stage === 1 ? "Ele encaixou a finalização. Escape!" : stage === 2 ? "Está apertando… defenda!" : "Última chance!", opts, (c) => c.chance ?? -1);
        if (pick === "bater") {
          yield this.ev({ k: "finalizacao", who: a, sub, stage, res: "bate", txt: "BATEU!", dt: 1 });
          this.finish(a, "Finalização", SUB_NAME[sub]);
          return;
        }
        escP = opts.find((o) => o.id === pick)?.chance ?? escP;
        if (pick === "explodir") this.spend(d, 8);
      } else if (this.player(a)) {
        const tight = cl(1 - escP, 0.05, 0.95);
        const pick = yield* this.decide(
          a,
          "atkSub",
          `${SUB_NAME[sub].toUpperCase()}!`,
          stage === 1 ? "Você encaixou! Aperte." : "Ele está resistindo…",
          [
            { id: "apertar", label: "Apertar com tudo", desc: "Mais chance, gasta fôlego.", icon: "flame", chance: cl(tight + 0.1, 0.05, 0.97) },
            { id: "ajustar", label: "Ajustar a posição", desc: "Mais firme no próximo aperto.", icon: "target", chance: tight },
            { id: "soltar", label: "Soltar", desc: "Volta para a posição.", icon: "back", chance: null },
          ],
          (c) => c.chance ?? 0,
        );
        if (pick === "soltar") {
          this.pos = sub === "guilhotina" ? (fromStanding ? "pe" : "guarda") : sub === "mataLeao" ? "costas" : "guarda";
          if (sub !== "mataLeao" && sub !== "guilhotina") this.top = d;
          yield this.ev({ k: "finalizacao", who: a, sub, stage, res: "escapa", txt: "Soltou", dt: 3 });
          return;
        }
        if (pick === "apertar") {
          escP -= 0.1;
          this.spend(a, 6);
        } else depth += 0.5;
      }
      if (this.chance(escP)) {
        this.spend(d, 4);
        // escapou: posição resultante
        if (sub === "mataLeao") this.pos = this.chance(0.5) ? "guarda" : "pe";
        else if (sub === "guilhotina") this.pos = fromStanding ? "pe" : "guarda";
        else {
          this.pos = "guarda";
          this.top = d;
        }
        if (this.pos === "guarda" && sub === "mataLeao") this.top = d;
        yield this.ev({ k: "finalizacao", who: a, sub, stage, res: "escapa", txt: "Escapou!", dt: this.rnd(4, 8) });
        return;
      }
      depth++;
      if (stage === 3 || this.clock <= 2) break;
      yield this.ev({ k: "finalizacao", who: a, sub, stage, res: "aperta", txt: stage === 1 ? "Apertando…" : "Está muito justo!", dt: this.rnd(3, 6) });
      if (this.clock <= 0) {
        this.pos = "pe";
        return; // salvo pelo gongo
      }
    }
    if (this.clock <= 0) return;
    yield this.ev({ k: "finalizacao", who: a, sub, stage: 3, res: "bate", txt: "BATEU!", dt: 1 });
    this.finish(a, "Finalização", SUB_NAME[sub]);
  }

  // ---------------------------------------------------------------- fim
  private totals(i: 0 | 1): RoundStats {
    const t = emptyStats();
    for (const r of this.s[i].rs) {
      if (!r) continue;
      t.sig += r.sig;
      t.att += r.att;
      t.td += r.td;
      t.tdAtt += r.tdAtt;
      t.kd += r.kd;
      t.subs += r.subs;
      t.ctrl += r.ctrl;
      t.dmg += r.dmg;
    }
    return t;
  }

  private base(winner: 0 | 1 | null, method: Method, detail: string): FightResult {
    const elapsed = 300 - this.clock;
    const st: [RoundStats, RoundStats] = [this.totals(0), this.totals(1)];
    const dm = this.s.map((f) => ({ head: f.head, body: f.body, legs: f.legs })) as FightResult["damage"];
    const fotn = st[0].dmg > 28 && st[1].dmg > 28 && st[0].sig + st[1].sig > 60;
    return { winner, method, detail, round: Math.min(this.round, this.o.rounds), time: fmtTime(elapsed), cards: [], stats: st, damage: dm, perf: false, fotn, rounds: this.o.rounds };
  }

  private finish(w: 0 | 1, method: Method, detail: string) {
    const r = this.base(w, method, detail);
    r.perf = method !== "TKO" || this.round <= 2 || detail !== "Golpes";
    this.ended = r;
  }

  judge(): FightResult {
    const cards: [number, number][] = [[0, 0], [0, 0], [0, 0]];
    const R = this.o.rounds;
    for (let j = 0; j < 3; j++) {
      for (let r = 0; r < R; r++) {
        let p0 = this.roundPoints(0, r), p1 = this.roundPoints(1, r);
        const noise = (x: number) => x * (1 + (this.r() - 0.5) * 0.22) + (this.r() - 0.5) * 3;
        p0 = noise(p0);
        p1 = noise(p1);
        const diff = p0 - p1;
        const kd0 = this.s[0].rs[r]?.kd ?? 0, kd1 = this.s[1].rs[r]?.kd ?? 0;
        if (Math.abs(diff) < 0.05) {
          cards[j][0] += 10;
          cards[j][1] += 10;
        } else if (diff > 0) {
          cards[j][0] += 10;
          cards[j][1] += (diff > 46 && p0 > p1 * 5) || kd0 >= 2 || (kd0 >= 1 && p0 > p1 * 2.8) ? 8 : 9;
        } else {
          cards[j][1] += 10;
          cards[j][0] += (-diff > 46 && p1 > p0 * 5) || kd1 >= 2 || (kd1 >= 1 && p1 > p0 * 2.8) ? 8 : 9;
        }
      }
    }
    const w0 = cards.filter((c) => c[0] > c[1]).length;
    const w1 = cards.filter((c) => c[1] > c[0]).length;
    let winner: 0 | 1 | null = null;
    let method: Method = "Empate";
    if (w0 >= 2 || w1 >= 2) {
      winner = w0 > w1 ? 0 : 1;
      const wins = Math.max(w0, w1), loses = Math.min(w0, w1);
      method = wins === 3 ? "Decisão unânime" : loses === 1 ? "Decisão dividida" : "Decisão majoritária";
    }
    this.round = R;
    this.clock = 0;
    const res = this.base(winner, method, cards.map((c) => `${c[0]}-${c[1]}`).join(", "));
    res.cards = cards;
    res.round = R;
    res.time = "5:00";
    return res;
  }
}

export function pickW(w: [string, number][], r: () => number) {
  const tot = w.reduce((s, x) => s + Math.max(0, x[1]), 0);
  let k = r() * tot;
  for (const [id, x] of w) {
    k -= Math.max(0, x);
    if (k <= 0) return id;
  }
  return w[w.length - 1][0];
}

/** Simula uma luta inteira sem jogador (lutas de NPCs, botão "Simular"). */
export function simulateFight(a: FighterIn, b: FighterIn, o: Omit<FightOpts, "player">): FightResult {
  const f = new Fight(a, b, { ...o, player: null });
  const g = f.run();
  let n = g.next();
  let guard = 0;
  while (!n.done && guard++ < 5000) n = g.next(undefined);
  return n.done ? n.value : f.judge();
}
