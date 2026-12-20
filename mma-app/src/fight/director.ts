// Diretor: transforma cada evento do motor em quadros-chave animados (golpes, reações, quedas,
// posições de chão, finalizações, árbitro), com efeitos de impacto, câmera lenta e som.
import { DUOS, type DuoName } from "../art/duo";
import { easeIn, easeOut, easeOutBack } from "../art/geom";
import { POSES, REF_POSES, type PoseName } from "../art/poses";
import type { Pose } from "../art/rig";
import { duoFrame, type Facing, type Frame, type Key } from "./anim";
import { R } from "./arena";
import type { FEv, Pos, Snap, Strike, SubKind } from "./engine";
import { sfx } from "./sfx";
import { standFrame, type Stage } from "./stage";

const STRIKE_POSE: Record<Strike, PoseName[]> = {
  jab: ["jab"],
  direto: ["direto"],
  gancho: ["gancho", "ganchoFrente"],
  upper: ["uppercut"],
  chuteBaixo: ["chuteBaixo"],
  chuteMedio: ["chuteMedio"],
  chuteAlto: ["chuteAlto"],
  joelhada: ["chuteArma"],
  socoCurto: ["uppercut"],
  gnp: ["direto"],
};
const SUB_DUO: Record<SubKind, DuoName> = { mataLeao: "backChoke", chaveBraco: "armbar", triangulo: "triangle", guilhotina: "guillotine" };
const isKick = (s: Strike) => s === "chuteBaixo" || s === "chuteMedio" || s === "chuteAlto";

export class Director {
  cx = 0;
  gap = 112;
  private subKind: SubKind | null = null;
  onCaption: (t: string, big?: boolean) => void = () => {};
  constructor(public st: Stage) {}

  get f(): Frame {
    return this.st.track.cur;
  }
  private push(...k: Key[]) {
    this.st.track.push(...k);
  }
  /** Quem está à esquerda no quadro atual. */
  private left(): 0 | 1 {
    const f = this.f;
    return f.x[0] <= f.x[1] ? 0 : 1;
  }
  private faceOf(who: 0 | 1): Facing {
    const f = this.f;
    const other = 1 - who;
    if (Math.abs(f.x[who] - f.x[other]) < 0.5) return f.face[who];
    return f.x[who] < f.x[other] ? 1 : -1;
  }
  private center() {
    const f = this.f;
    const c = (f.x[0] + f.x[1]) / 2;
    this.cx = Math.max(-R + 110, Math.min(R - 110, c));
    return this.cx;
  }
  private ref(pose: Pose = REF_POSES.pronto, near = 118): Frame["ref"] {
    const side = this.cx > 0 ? -1 : 1;
    return { pose, x: this.cx + side * near, face: (-side) as Facing };
  }
  private stand(gap = this.gap, pL?: Pose, pR?: Pose, refPose?: Pose, cx = this.cx): Frame {
    const fr = standFrame(this.left(), cx, gap, pL, pR, refPose);
    fr.ref = this.ref(refPose ?? REF_POSES.pronto);
    return fr;
  }
  /** Quadro em pé com poses por lutador (não por lado). */
  private standP(p0: Pose, p1: Pose, gap = this.gap, refPose?: Pose, cx = this.cx): Frame {
    const L = this.left();
    return this.stand(gap, L === 0 ? p0 : p1, L === 0 ? p1 : p0, refPose, cx);
  }
  private duo(name: DuoName, who: 0 | 1, k1?: number, k2?: number, refPose: Pose = REF_POSES.observa, face = this.faceOf(who)): Frame {
    const d = DUOS[name](this.st.dims[who], this.st.dims[1 - who], k1, k2);
    const anchor = this.cx - (face * d.bx) / 2 - (name === "mount" ? face * 10 : 0);
    return duoFrame(d, who, anchor, face, this.ref(refPose, name === "guillotine" || name === "clinch" ? 96 : 110));
  }
  /** Quadro de descanso coerente com o estado do motor. */
  private rest(s: Snap): Frame {
    const t = s.top;
    switch (s.pos) {
      case "clinch":
        return this.duo("clinch", t, 0, 0, REF_POSES.pronto);
      case "guarda":
        return this.duo("guard", t);
      case "montada":
        return this.duo("mount", t);
      case "costas":
        return this.duo("backChoke", t, 0.05);
      case "caido": {
        const down = (1 - t) as 0 | 1;
        const p: [Pose, Pose] = [POSES.guarda, POSES.guarda];
        p[down] = POSES.sentado;
        return this.standP(p[0], p[1], 70, REF_POSES.para);
      }
      default:
        return this.stand(this.gap);
    }
  }
  private settle(s: Snap, d = 0.45) {
    this.push({ f: () => this.rest(s), d });
  }

  /** Efeito de impacto. */
  private impact(who: 0 | 1, zone: "cabeca" | "corpo" | "pernas", power: number, kick: boolean, res: string) {
    if (res === "acerta") {
      this.st.hit(who, zone, power);
      if (kick) sfx.kick(power);
      else sfx.punch(power);
      if (power > 0.75) sfx.cheer(Math.min(1, power));
    } else if (res === "bloqueia") {
      sfx.block();
      this.st.springs[who].kick(1.2);
    } else sfx.whoosh();
  }

  // ================================================================== eventos
  play(ev: FEv) {
    this.center();
    switch (ev.k) {
      case "inicioRound":
        return this.roundStart(ev.snap);
      case "estudo":
        return this.study(ev);
      case "golpe":
        return this.strike(ev);
      case "queda":
        return this.takedown(ev);
      case "clinch":
        return this.clinch(ev);
      case "separa":
        return this.separate(ev);
      case "passagem":
      case "escapa":
      case "raspagem":
        return this.transition(ev);
      case "levanta":
        return this.standUp(ev);
      case "finalizacao":
        return this.submission(ev);
      case "caido":
        return this.knockdown(ev);
      case "recupera":
        return this.recover(ev);
      case "fimRound":
        return this.roundEnd(ev.snap);
      case "fim":
        return this.end(ev);
    }
  }

  roundStart(s: Snap) {
    this.cx = 0;
    this.gap = 112;
    const L = s.round % 2 === 1 ? 0 : this.left();
    const start = standFrame(L, 0, 230, POSES.guardaBaixa, POSES.guardaBaixa, REF_POSES.chama, 0);
    start.ref = { pose: REF_POSES.chama, x: 0, face: 1 };
    this.st.track.snap(start);
    this.st.camMode = "luta";
    sfx.bell(1);
    this.push(
      { f: { ...start, ref: { pose: REF_POSES.luta, x: 0, face: 1 } }, d: 0.5 },
      { f: () => this.stand(112, POSES.guarda, POSES.guarda), d: 0.9 },
    );
  }

  study(ev: Extract<FEv, { k: "estudo" }>) {
    const s = ev.snap;
    if (s.pos === "pe") {
      const ncx = Math.max(-R * 0.55, Math.min(R * 0.55, this.cx + ev.dx * 50 + (Math.random() - 0.5) * 30));
      this.gap = 104 + Math.random() * 24;
      const stance = Math.random() < 0.3 ? POSES.guardaBaixa : POSES.guarda;
      this.push({ f: () => this.stand(this.gap, stance, POSES.guarda, REF_POSES.pronto, ncx), d: 0.7 + Math.random() * 0.4 }, { f: () => this.stand(this.gap), d: 0.25 });
      return;
    }
    // no chão: ajustes de postura
    const t = s.top;
    if (s.pos === "guarda") this.push({ f: () => this.duo("guard", t, -1, 0.5), d: 0.6 }, { f: () => this.duo("guard", t), d: 0.5 });
    else if (s.pos === "montada") this.push({ f: () => this.duo("mount", t, -1, 1), d: 0.5 }, { f: () => this.duo("mount", t), d: 0.5 });
    else if (s.pos === "costas") this.push({ f: () => this.duo("backChoke", t, 0.2), d: 0.6 }, { f: () => this.duo("backChoke", t, 0.05), d: 0.5 });
    else if (s.pos === "clinch") this.clinchWalk(t);
    else this.settle(s);
  }

  private clinchWalk(t: 0 | 1) {
    // empurra contra a grade
    const dir = this.faceOf(t);
    this.cx = Math.max(-R + 120, Math.min(R - 120, this.cx + dir * 50));
    this.push({ f: () => this.duo("clinch", t, 0, 0, REF_POSES.pronto), d: 0.9 });
  }

  strike(ev: Extract<FEv, { k: "golpe" }>) {
    const a = ev.who, d = (1 - a) as 0 | 1;
    const s = ev.s;
    const power = Math.min(1.2, Math.max(0.2, ev.dmg / 5) + (ev.big ? 0.35 : 0));
    const zone = ev.zone;
    const pos: Pos = ev.snap.pos;
    // ---- chão
    if (s === "gnp") {
      const top = ev.snap.pos === "caido" ? a : a;
      const name: DuoName = pos === "montada" ? "mount" : pos === "costas" ? "backChoke" : "guard";
      if (name === "backChoke") {
        this.push(
          { f: () => this.duo("backChoke", top, 0.1), d: 0.18 },
          { f: () => this.duo("backChoke", top, 0.25), d: 0.12, at: [{ t: 1, fn: () => this.impact(d, "cabeca", power, false, ev.res) }] },
          { f: () => this.duo("backChoke", top, 0.05), d: 0.3 },
        );
        return;
      }
      const reach = ev.res === "acerta" ? 1 : 0.86;
      this.push(
        { f: () => this.duo(name, top, 0.3), d: 0.2, e: easeOut },
        { f: () => this.duo(name, top, reach), d: 0.1, e: easeIn, at: [{ t: 1, fn: () => this.impact(d, "cabeca", power, false, ev.res) }] },
        { f: () => this.duo(name, top, reach * 0.96), d: 0.08 },
      );
      if (ev.ko || ev.down) this.st.slowmo(0.35, 0.6);
      this.push({ f: () => this.duo(name, top, -1), d: 0.28 });
      return;
    }
    // ---- clinch
    if (pos === "clinch" || s === "joelhada" || s === "socoCurto") {
      const inClinch = pos === "clinch";
      if (inClinch) {
        const knee = s === "joelhada";
        this.push(
          { f: () => this.duo("clinch", a, knee ? 0.3 : 0, knee ? 0 : 0.2, REF_POSES.pronto), d: 0.16 },
          { f: () => this.duo("clinch", a, knee ? 1 : 0, knee ? 0 : 1, REF_POSES.pronto), d: 0.12, e: easeIn, at: [{ t: 1, fn: () => this.impact(d, zone, power, knee, ev.res) }] },
          { f: () => this.duo("clinch", a, 0, 0, REF_POSES.pronto), d: 0.3 },
        );
        if (ev.ko) this.koFall(a, d);
        return;
      }
      // joelhada voadora na entrada de queda
      const p0: [Pose, Pose] = [POSES.guarda, POSES.guarda];
      p0[a] = POSES.chuteArma;
      p0[d] = POSES.atingidoCorpo;
      this.push(
        { f: () => this.standP(p0[0], p0[1], 58), d: 0.16, at: [{ t: 1, fn: () => this.impact(d, "cabeca", power, true, ev.res) }] },
        { f: () => this.stand(112), d: 0.35 },
      );
      if (ev.ko) this.koFall(a, d);
      return;
    }
    // ---- em pé
    const kick = isKick(s);
    const G: Record<string, number> = { jab: 80, direto: 80, gancho: 70, upper: 66, chuteBaixo: 70, chuteMedio: 92, chuteAlto: 84 };
    const g = G[s] ?? 78;
    const names = STRIKE_POSE[s];
    const poseA = POSES[names[Math.floor(Math.random() * names.length)]];
    const L = this.left();
    const dirA = a === L ? 1 : -1;
    // o atacante avança até a distância do golpe; o defensor fica
    const xd = this.f.x[d];
    const cxStrike = xd - (dirA * g) / 2;
    this.cx = Math.max(-R + 100, Math.min(R - 100, cxStrike));
    const P = (pa: Pose, pd: Pose) => {
      const p: [Pose, Pose] = [POSES.guarda, POSES.guarda];
      p[a] = pa;
      p[d] = pd;
      return p;
    };
    const defPre = ev.res === "bloqueia" ? POSES.bloqueio : ev.res === "esquiva" ? POSES.esquiva : POSES.guarda;
    const hitPose = zone === "cabeca" ? POSES.atingidoCabeca : zone === "corpo" ? POSES.atingidoCorpo : POSES.atingidoPerna;
    const cx0 = this.cx;
    const keys: Key[] = [];
    {
      const p = P(POSES.guarda, POSES.guarda);
      keys.push({ f: () => this.standP(p[0], p[1], g, REF_POSES.pronto, cx0), d: 0.16 });
    }
    if (kick) {
      const p = P(POSES.chuteArma, defPre);
      keys.push({ f: () => this.standP(p[0], p[1], g, REF_POSES.pronto, cx0), d: 0.1 });
    }
    {
      const p = P(poseA, ev.res === "erra" ? POSES.guarda : defPre);
      const back = ev.res === "erra" ? 14 : 0;
      keys.push({
        f: () => this.standP(p[0], p[1], g + back, REF_POSES.pronto, cx0 - (dirA * back) / 2),
        d: kick ? 0.13 : 0.1,
        e: easeIn,
        at: [{ t: 1, fn: () => this.impact(d, zone, power, kick, ev.res) }],
      });
    }
    if (ev.res === "acerta") {
      const p = P(poseA, hitPose);
      const kb = 6 + power * 10;
      keys.push({ f: () => this.standP(p[0], p[1], g + kb, REF_POSES.pronto, cx0 + (dirA * kb) / 2), d: 0.12, e: easeOut });
      if (ev.big) this.st.slowmo(0.4, 0.45);
    } else {
      const p = P(poseA, defPre);
      keys.push({ f: () => this.standP(p[0], p[1], g + 4, REF_POSES.pronto, cx0), d: 0.08 });
    }
    this.push(...keys);
    if (ev.ko) {
      this.koFall(a, d);
      return;
    }
    if (ev.down) return; // o evento "caido" anima a queda
    const pd = ev.rocked ? POSES.atordoado : POSES.guarda;
    const p = P(POSES.guarda, pd);
    this.gap = 100 + Math.random() * 14 + (ev.res === "acerta" ? 6 : 0);
    this.push({ f: () => this.standP(p[0], p[1], this.gap, REF_POSES.pronto, this.cx), d: 0.3 });
    if (ev.rocked) this.push({ f: () => this.standP(p[0], POSES.atordoado, this.gap + 6, REF_POSES.pronto, this.cx), d: 0.4 });
  }

  /** Nocaute: cai em câmera lenta, árbitro entra. */
  private koFall(a: 0 | 1, d: 0 | 1) {
    this.st.slowmo(0.3, 1.1);
    sfx.cheer(1);
    const p: [Pose, Pose] = [POSES.guarda, POSES.guarda];
    p[a] = POSES.guarda;
    p[d] = POSES.nocauteado;
    this.push(
      { f: () => this.standP(p[0], p[1], 96, REF_POSES.pronto), d: 0.75, e: easeIn, at: [{ t: 1, fn: () => { this.st.arena.dust(this.f.x[d], 1.2); sfx.thud(); } }] },
      { f: () => this.standP(a === 0 ? POSES.comemora : POSES.nocauteado, a === 1 ? POSES.comemora : POSES.nocauteado, 110, REF_POSES.para), d: 0.6 },
    );
  }

  takedown(ev: Extract<FEv, { k: "queda" }>) {
    const a = ev.who, d = (1 - a) as 0 | 1;
    const fromClinch = ev.via === "clinch";
    if (ev.res === "sucesso") {
      const land: DuoName = ev.to === "montada" ? "mount" : "guard";
      if (fromClinch) this.push({ f: () => this.duo("clinch", a, 0, 0, REF_POSES.pronto), d: 0.12 });
      this.push(
        { f: () => this.duo("shoot", a, 0), d: fromClinch ? 0.2 : 0.26, e: easeOut },
        { f: () => this.duo("shoot", a, 1), d: 0.28 },
        {
          f: () => this.duo(land, a),
          d: 0.36,
          e: easeIn,
          at: [{ t: 1, fn: () => { this.st.arena.dust(this.st.contact(d, "corpo").x, 1); sfx.thud(); sfx.cheer(0.6); } }],
        },
        { f: () => this.duo(land, a), d: 0.2 },
      );
      return;
    }
    if (ev.res === "sprawl") {
      this.push(
        { f: () => this.duo("shoot", a, 0), d: 0.24, e: easeOut },
        { f: () => this.duo("sprawl", a), d: 0.34, at: [{ t: 0.8, fn: () => sfx.thud() }] },
        { f: () => this.duo("sprawl", a), d: 0.35 },
        { f: () => this.stand(112), d: 0.5 },
      );
      return;
    }
    // defendida (saiu ou empurrou)
    this.push({ f: () => this.duo("shoot", a, 0), d: 0.24, e: easeOut }, { f: () => this.stand(116), d: 0.45 });
    void d;
  }

  clinch(ev: Extract<FEv, { k: "clinch" }>) {
    const a = ev.who;
    if (ev.ok) {
      if (this.f.order) {
        this.clinchWalk(a);
        return;
      }
      this.push({ f: () => this.duo("clinch", a, 0, 0, REF_POSES.pronto), d: 0.36, e: easeOut });
      return;
    }
    // tentou e foi afastado
    this.push({ f: () => this.stand(56), d: 0.2 }, { f: () => this.stand(108), d: 0.35 });
  }

  separate(ev: Extract<FEv, { k: "separa" }>) {
    if (ev.why === "juiz") {
      sfx.whoosh();
      this.push({ f: () => ({ ...this.f, ref: { ...this.ref(REF_POSES.separa, 30) } }), d: 0.35 });
    }
    this.gap = 116;
    this.push({ f: () => this.stand(120, POSES.guarda, POSES.guarda, ev.why === "juiz" ? REF_POSES.separa : REF_POSES.pronto), d: 0.5 }, { f: () => this.stand(116), d: 0.3 });
  }

  transition(ev: Extract<FEv, { k: "passagem" | "escapa" | "raspagem" }>) {
    const s = ev.snap;
    if (!ev.ok) {
      // tentativa: um tranco e volta
      const t = s.top;
      if (s.pos === "guarda") this.push({ f: () => this.duo("guard", t, -1, 0.7), d: 0.3 }, { f: () => this.duo("guard", t), d: 0.35 });
      else if (s.pos === "montada") this.push({ f: () => this.duo("mount", t, -1, 1), d: 0.3 }, { f: () => this.duo("mount", t), d: 0.35 });
      else this.settle(s, 0.5);
      this.st.springs[(1 - ev.who) as 0 | 1].kick(1.5);
      return;
    }
    if (ev.k === "raspagem") {
      sfx.thud();
      this.push({ f: () => this.rest(s), d: 0.55, at: [{ t: 0.6, fn: () => this.st.arena.dust(this.cx, 0.7) }] });
      sfx.cheer(0.5);
      return;
    }
    this.push({ f: () => this.rest(s), d: 0.6 });
    if (ev.k === "passagem") sfx.cheer(0.35);
  }

  standUp(ev: Extract<FEv, { k: "levanta" }>) {
    if (!ev.ok) {
      this.push({ f: () => this.rest(ev.snap), d: 0.5 });
      return;
    }
    const up = ev.who;
    const p: [Pose, Pose] = [POSES.guarda, POSES.guarda];
    p[up] = POSES.ajoelhado;
    this.gap = 116;
    this.push({ f: () => this.standP(p[0], p[1], 90, REF_POSES.pronto), d: 0.4 }, { f: () => this.stand(116), d: 0.45 });
  }

  submission(ev: Extract<FEv, { k: "finalizacao" }>) {
    const a = ev.who;
    const name = SUB_DUO[ev.sub];
    this.subKind = ev.sub;
    this.st.camMode = "close";
    if (ev.res === "encaixa" || ev.res === "falha") {
      this.push({ f: () => this.duo(name, a, 0.15), d: 0.55 }, { f: () => this.duo(name, a, ev.res === "encaixa" ? 0.4 : 0.2), d: 0.35 });
      if (ev.res === "falha") {
        this.st.camMode = "luta";
        this.push({ f: () => this.rest(ev.snap), d: 0.6 });
      } else sfx.cheer(0.6);
      return;
    }
    if (ev.res === "aperta") {
      const sq = ev.stage === 1 ? 0.65 : 0.88;
      this.push({ f: () => this.duo(name, a, sq), d: 0.6, at: [{ t: 0.5, fn: () => this.st.springs[(1 - a) as 0 | 1].kick(1.2) }] });
      sfx.cheer(0.4 + ev.stage * 0.2);
      return;
    }
    if (ev.res === "escapa") {
      this.st.camMode = "luta";
      sfx.cheer(0.7);
      this.push({ f: () => this.duo(name, a, 0.3), d: 0.25 }, { f: () => this.rest(ev.snap), d: 0.6 });
      return;
    }
    // bateu
    const keys: Key[] = [{ f: () => this.duo(name, a, 1), d: 0.3 }];
    for (let k = 1; k <= 8; k++) keys.push({ f: () => this.duo(name, a, 1, k / 12), d: 0.09, at: k % 2 ? [{ t: 0.5, fn: () => sfx.tap() }] : undefined });
    this.push(...keys);
    sfx.cheer(1);
  }

  knockdown(ev: Extract<FEv, { k: "caido" }>) {
    const d = ev.who, a = (1 - d) as 0 | 1;
    this.st.slowmo(0.35, 0.8);
    sfx.cheer(1);
    const p: [Pose, Pose] = [POSES.guarda, POSES.guarda];
    p[d] = POSES.sentado;
    p[a] = POSES.guarda;
    this.push(
      { f: () => this.standP(p[0], p[1], 92, REF_POSES.pronto), d: 0.55, e: easeIn, at: [{ t: 1, fn: () => { this.st.arena.dust(this.f.x[d], 1); sfx.thud(); } }] },
      { f: () => this.standP(p[0], p[1], 66, REF_POSES.observa), d: 0.35 },
    );
  }

  recover(ev: Extract<FEv, { k: "recupera" }>) {
    this.gap = 120;
    this.push({ f: () => this.stand(120), d: 0.7, e: easeOutBack });
    void ev;
  }

  roundEnd(s: Snap) {
    sfx.bell(2);
    this.st.camMode = "luta";
    this.gap = 120;
    this.push({ f: () => this.stand(130, POSES.guardaBaixa, POSES.guardaBaixa, REF_POSES.separa), d: 0.7 }, { f: () => this.stand(150, POSES.empe, POSES.empe, REF_POSES.pronto), d: 0.6 });
    void s;
  }

  end(ev: Extract<FEv, { k: "fim" }>) {
    const r = ev.result;
    this.st.camMode = "luta";
    const w = r.winner;
    if (w === null) {
      sfx.bell(3);
      this.push({ f: () => this.stand(70, POSES.empe, POSES.empe, REF_POSES.levanta), d: 0.8 });
      return;
    }
    const l = (1 - w) as 0 | 1;
    const p: [Pose, Pose] = [POSES.guarda, POSES.guarda];
    if (r.method === "KO" || r.method === "TKO") {
      sfx.bell(3);
      p[w] = POSES.comemora;
      p[l] = this.f.p[l].hip.y > -40 ? POSES.nocauteado : POSES.sentado;
      this.push({ f: () => this.standP(p[0], p[1], 120, REF_POSES.para), d: 0.7 }, { f: () => this.standP(w === 0 ? POSES.bracosAbertos : p[0], w === 1 ? POSES.bracosAbertos : p[1], 140, REF_POSES.observa), d: 0.8 });
      return;
    }
    if (r.method === "Finalização") {
      sfx.bell(3);
      p[w] = POSES.bracosAbertos;
      p[l] = POSES.sentado;
      this.push({ f: () => this.standP(p[0], p[1], 110, REF_POSES.para), d: 0.8 }, { f: () => this.standP(w === 0 ? POSES.comemora : p[0], w === 1 ? POSES.comemora : p[1], 130, REF_POSES.pronto), d: 0.6 });
      return;
    }
    // decisão: árbitro no meio levanta o braço do vencedor
    sfx.bell(3);
    p[w] = POSES.comemora;
    p[l] = POSES.empe;
    this.push({ f: () => this.standP(POSES.empe, POSES.empe, 70, REF_POSES.pronto), d: 0.8 }, { f: () => ({ ...this.standP(p[0], p[1], 70, REF_POSES.levanta), ref: { pose: REF_POSES.levanta, x: this.cx, face: (this.f.x[w] > this.cx ? 1 : -1) as Facing } }), d: 0.7, at: [{ t: 0.5, fn: () => sfx.cheer(1) }] });
    void this.subKind;
  }
}
