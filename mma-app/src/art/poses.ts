// Biblioteca de poses (lutador virado para a direita; chão em y = 0, para cima é negativo).
import type { Pose } from "./rig";
import { v } from "./geom";

const base = (over: Partial<Pose>): Pose => ({
  hip: v(0, -84),
  torso: 12,
  head: 8,
  handN: v(15, 3),
  handF: v(8, 7),
  handSpace: "peito",
  footN: v(21, -6),
  footF: v(-21, -8),
  footAngN: 0,
  footAngF: 22,
  expr: "foco",
  ...over,
});

export const POSES = {
  /** Guarda de luta. */
  guarda: base({}),
  guardaBaixa: base({ hip: v(0, -80), torso: 18, head: 10, handN: v(13, 6), handF: v(7, 9) }),
  /** Em pé, relaxado (entrada, apresentação). */
  empe: base({
    hip: v(0, -90),
    torso: 2,
    head: 0,
    handN: v(4, 50),
    handF: v(-2, 48),
    footN: v(9, -6),
    footF: v(-7, -6),
    footAngF: 0,
    expr: "neutro",
  }),
  /** Braços abertos (encarada / provocação). */
  bracosAbertos: base({
    hip: v(0, -91),
    torso: -4,
    head: -6,
    handN: v(26, 30),
    handF: v(-10, 34),
    footN: v(12, -6),
    footF: v(-12, -6),
    footAngF: 0,
    expr: "grito",
  }),
  /** Comemoração: braços para o alto. */
  comemora: base({
    hip: v(0, -91),
    torso: -6,
    head: -18,
    handN: v(16, -30),
    handF: v(-4, -32),
    footN: v(11, -6),
    footF: v(-11, -6),
    footAngF: 0,
    expr: "grito",
  }),
  /** Jab: braço da frente estendido. */
  jab: base({ hip: v(4, -84), torso: 20, head: 4, handN: v(40, 4), handF: v(9, 6), footN: v(25, -6) }),
  /** Direto: braço de trás estendido com giro do quadril. */
  direto: base({ hip: v(8, -84), torso: 26, head: 2, handN: v(10, 9), handF: v(44, 3), footN: v(25, -6), footF: v(-16, -8), footAngF: 35 }),
  /** Gancho de trás (cotovelo alto). */
  gancho: base({
    hip: v(6, -83),
    torso: 24,
    head: 6,
    handN: v(10, 8),
    handF: v(30, 0),
    elbowPoleF: v(0.2, -1),
    footN: v(23, -6),
    footF: v(-18, -8),
    footAngF: 38,
  }),
  /** Cruzado de esquerda (gancho da frente). */
  ganchoFrente: base({ hip: v(5, -83), torso: 22, head: 6, handN: v(28, -2), elbowPoleN: v(0.1, -1), handF: v(8, 7), footN: v(24, -6) }),
  /** Uppercut de trás. */
  uppercut: base({ hip: v(6, -79), torso: 16, head: 4, handN: v(11, 8), handF: v(24, -6), elbowPoleF: v(0, 1), footF: v(-17, -8), footAngF: 35 }),
  /** Chute na perna (canela no alvo baixo). */
  chuteBaixo: base({
    hip: v(6, -85),
    torso: -14,
    head: 18,
    handN: v(16, 2),
    handF: v(2, 24),
    footN: v(16, -6),
    footF: v(46, -34),
    footAngF: 50,
    kneePoleF: v(1, -0.4),
  }),
  /** Chute no corpo. */
  chuteMedio: base({
    hip: v(4, -88),
    torso: -20,
    head: 22,
    handN: v(14, 4),
    handF: v(-6, 28),
    footN: v(10, -6),
    footF: v(76, -66),
    footAngF: 28,
    kneePoleF: v(0.4, -1),
  }),
  /** Chute alto (cabeça). */
  chuteAlto: base({
    hip: v(4, -91),
    torso: -26,
    head: 28,
    handN: v(16, 2),
    handF: v(-8, 28),
    footN: v(8, -6),
    footF: v(62, -122),
    footAngF: 20,
    kneePoleF: v(0.3, -1),
  }),
  /** Preparação do chute (joelho sobe). */
  chuteArma: base({ hip: v(2, -86), torso: -6, head: 12, handN: v(15, 3), handF: v(6, 12), footN: v(10, -6), footF: v(18, -46), footAngF: 40, kneePoleF: v(1, -0.2) }),
  /** Bloqueio alto (luvas protegendo a cabeça). */
  bloqueio: base({ hip: v(-3, -82), torso: 6, head: 16, handN: v(8, -4), handF: v(5, -2), elbowPoleN: v(1, 0.4), elbowPoleF: v(1, 0.4), expr: "foco" }),
  /** Esquiva (cabeça para fora). */
  esquiva: base({ hip: v(-4, -78), torso: 30, head: 14, handN: v(12, 7), handF: v(7, 9) }),
  /** Reação a soco no rosto. */
  atingidoCabeca: base({ hip: v(-7, -84), torso: -14, head: -26, handN: v(10, 14), handF: v(4, 16), footF: v(-24, -8), expr: "dor" }),
  /** Reação a golpe no corpo. */
  atingidoCorpo: base({ hip: v(-5, -80), torso: 34, head: 10, handN: v(10, 26), handF: v(4, 30), expr: "dor" }),
  /** Reação a chute na perna. */
  atingidoPerna: base({ hip: v(-3, -78), torso: 10, head: 12, footN: v(18, -12), footAngN: -20, handN: v(14, 8), expr: "dor" }),
  /** Atordoado (pernas bambas). */
  atordoado: base({ hip: v(-6, -76), torso: -8, head: 22, handN: v(6, 30), handF: v(0, 34), footN: v(14, -6), footF: v(-16, -6), footAngF: 0, kneePoleN: v(1, 0), expr: "dor" }),
  /** Caído de costas, apagado. */
  nocauteado: base({
    hip: v(-30, -12),
    torso: -88,
    head: -10,
    handSpace: "mundo",
    handN: v(-66, -4),
    handF: v(-40, -2),
    footN: v(14, -6),
    footF: v(10, -14),
    footAngN: -40,
    footAngF: -60,
    kneePoleN: v(0, -1),
    kneePoleF: v(0, -1),
    elbowPoleN: v(0, -1),
    elbowPoleF: v(0, -1),
    expr: "apagado",
  }),
  /** Sentado no chão, derrotado/cansado. */
  sentado: base({
    hip: v(-10, -12),
    torso: -10,
    head: 26,
    handSpace: "mundo",
    handN: v(16, -34),
    handF: v(-24, -8),
    footN: v(30, -6),
    footF: v(22, -6),
    footAngN: -10,
    footAngF: -10,
    kneePoleN: v(0.2, -1),
    kneePoleF: v(0.2, -1),
    expr: "cansado",
  }),
  /** Ajoelhado (pós-luta, agradecendo). */
  ajoelhado: base({
    hip: v(-4, -46),
    torso: 6,
    head: -20,
    handSpace: "mundo",
    handN: v(10, -104),
    handF: v(-4, -108),
    footN: v(16, -6),
    footF: v(-30, -6),
    footAngF: 80,
    kneePoleF: v(0.3, 1),
    expr: "grito",
  }),
};

// ---------------------------------------------------------------- árbitro
export const REF_POSES = {
  pronto: base({ hip: v(0, -87), torso: 10, head: 4, handN: v(12, 34), handF: v(6, 36), footN: v(13, -6), footF: v(-15, -6), footAngF: 0, expr: "neutro" }),
  observa: base({ hip: v(0, -74), torso: 34, head: -8, handN: v(14, 30), handF: v(8, 32), footN: v(16, -6), footF: v(-18, -6), footAngF: 0, expr: "neutro" }),
  separa: base({ hip: v(4, -84), torso: 18, head: 0, handN: v(46, 16), handF: v(42, 20), footN: v(22, -6), footF: v(-16, -6), footAngF: 10, expr: "grito" }),
  luta: base({ hip: v(0, -86), torso: 14, head: 2, handN: v(40, 34), handF: v(4, 36), footN: v(16, -6), footF: v(-14, -6), footAngF: 0, expr: "grito" }),
  chama: base({ hip: v(0, -88), torso: 4, head: -4, handN: v(30, -20), handF: v(4, 36), footN: v(14, -6), footF: v(-14, -6), footAngF: 0, expr: "neutro" }),
  para: base({ hip: v(6, -80), torso: 26, head: 6, handN: v(26, -18), handF: v(30, -10), elbowPoleN: v(0, 1), elbowPoleF: v(0, 1), footN: v(26, -6), footF: v(-14, -6), footAngF: 20, expr: "grito" }),
  levanta: base({ hip: v(0, -89), torso: 2, head: -6, handN: v(16, -36), handF: v(4, 36), footN: v(13, -6), footF: v(-13, -6), footAngF: 0, expr: "neutro" }),
};

/** Caminhada ereta (entrada no octógono). `ph` de 0 a 1 = um ciclo completo. */
export function walkPose(ph: number, arms = true) {
  const a = ph * Math.PI * 2;
  const s = Math.sin(a), c = Math.cos(a);
  return base({
    hip: v(0, -89 - Math.abs(c) * 1.6),
    torso: 5,
    head: -2,
    handN: arms ? v(4 - s * 10, 48) : v(14, 4),
    handF: arms ? v(-2 + s * 10, 46) : v(8, 8),
    footN: v(s * 16, -6 - Math.max(0, c) * 7),
    footF: v(-s * 16, -6 - Math.max(0, -c) * 7),
    footAngN: Math.max(0, c) * 25,
    footAngF: Math.max(0, -c) * 25,
    expr: "foco",
  });
}

export type PoseName = keyof typeof POSES;
