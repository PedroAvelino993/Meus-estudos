import { describe, expect, it } from "vitest";
import { attitudeFrom, rotationMatrix, upInDevice, wrapDeg, deadzoneNormalize, expoCurve } from "./orientationMath";
import { MotionPipeline, DEFAULT_TUNING, type GestureKind } from "./motionPipeline";

// ---------- utilidades de teste: montar poses e converter para alpha/beta/gamma ----------
type M = number[]; // 3x3 linha-maior
const D = Math.PI / 180;
const mul = (a: M, b: M): M => {
  const r = new Array(9).fill(0);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) r[i * 3 + j] += a[i * 3 + k] * b[k * 3 + j];
  return r;
};
const Rx = (deg: number): M => { const c = Math.cos(deg * D), s = Math.sin(deg * D); return [1, 0, 0, 0, c, -s, 0, s, c]; };
const Ry = (deg: number): M => { const c = Math.cos(deg * D), s = Math.sin(deg * D); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const Rz = (deg: number): M => { const c = Math.cos(deg * D), s = Math.sin(deg * D); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
/** Rotação de "deg" graus em torno de um eixo unitário (Rodrigues). */
function Raxis(a: number[], deg: number): M {
  const c = Math.cos(deg * D), s = Math.sin(deg * D), t = 1 - c;
  const [x, y, z] = a;
  return [
    t * x * x + c, t * x * y - s * z, t * x * z + s * y,
    t * x * y + s * z, t * y * y + c, t * y * z - s * x,
    t * x * z - s * y, t * y * z + s * x, t * z * z + c,
  ];
}
/** Matriz a partir das colunas (eixos do aparelho escritos na Terra). */
const cols = (x: number[], y: number[], z: number[]): M => [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
/** Converte uma matriz aparelho→Terra para alpha/beta/gamma (Z-X'-Y''). */
function toEuler(R: M) {
  const beta = Math.asin(Math.max(-1, Math.min(1, R[7]))) / D;
  let alpha: number, gamma: number;
  if (Math.abs(Math.cos(beta * D)) < 1e-6) {
    // trava do cardã (celular exatamente em pé): o aparelho real informa gamma ≈ 0
    gamma = 0;
    alpha = Math.atan2(R[3], R[0]) / D;
  } else {
    alpha = Math.atan2(-R[1], R[4]) / D;
    gamma = Math.atan2(-R[6], R[8]) / D;
  }
  return { alpha: (alpha + 360) % 360, beta, gamma };
}
const att = (R: M, screen = 0, ref?: number) => {
  const e = toEuler(R);
  return attitudeFrom(e.alpha, e.beta, e.gamma, screen, ref);
};

// Celular em pé (retrato), tela virada para o usuário, usuário olhando para o norte.
const UPRIGHT = cols([1, 0, 0], [0, 0, 1], [0, -1, 0]);
// Celular deitado na mesa, tela para cima, topo para o norte.
const FLAT = cols([1, 0, 0], [0, 1, 0], [0, 0, 1]);
// Paisagem (girado no sentido anti-horário), em pé, tela para o usuário.
const LANDSCAPE = cols([0, 0, 1], [-1, 0, 0], [0, -1, 0]);

describe("orientationMath", () => {
  it("matriz e vetor 'para cima' coincidem", () => {
    const R = rotationMatrix(30, 50, -20);
    const up = upInDevice(50, -20);
    expect(R[6]).toBeCloseTo(up[0]);
    expect(R[7]).toBeCloseTo(up[1]);
    expect(R[8]).toBeCloseTo(up[2]);
  });

  it("converte poses de teste de ida e volta", () => {
    const e = toEuler(UPRIGHT);
    const R = rotationMatrix(e.alpha, e.beta, e.gamma);
    UPRIGHT.forEach((v, i) => expect(R[i]).toBeCloseTo(v, 6));
  });

  it("retrato em pé: inclinar para frente, para a direita e girar", () => {
    const base = att(UPRIGHT);
    expect(base.pitch).toBeCloseTo(0, 5);
    expect(base.roll).toBeCloseTo(0, 5);
    expect(base.heading).toBeCloseTo(0, 5); // "para dentro da tela" aponta para o norte

    const fwd = att(mul(UPRIGHT, Rx(-10)), 0, 0);
    expect(fwd.pitch - base.pitch).toBeCloseTo(10, 4);
    expect(fwd.pitchRel).toBeCloseTo(10, 4);
    expect(fwd.roll).toBeCloseTo(0, 4);

    const right = att(mul(UPRIGHT, Rz(-10)), 0, 0);
    expect(right.roll).toBeCloseTo(10, 4);
    expect(right.pitch).toBeCloseTo(0, 4);
    expect(wrapDeg(right.heading! - base.heading!)).toBeCloseTo(0, 4);

    const left = att(mul(Rz(20), UPRIGHT), 0, 0); // giro anti-horário visto de cima = virar à esquerda
    expect(wrapDeg(left.heading! - base.heading!)).toBeCloseTo(-20, 4);
    expect(left.pitch).toBeCloseTo(0, 4);
  });

  it("deitado: mesmos gestos dão os mesmos comandos", () => {
    const base = att(FLAT);
    expect(base.pitch).toBeCloseTo(90, 4);
    expect(att(mul(FLAT, Rx(-10))).pitch - base.pitch).toBeCloseTo(10, 4);
    expect(att(mul(FLAT, Ry(10))).roll).toBeCloseTo(10, 4);
    expect(wrapDeg(att(mul(FLAT, Ry(25)), 0, 90).heading! - base.heading!)).toBeCloseTo(0, 4);
    const turned = att(mul(Rz(-30), FLAT), 0, 90);
    expect(wrapDeg(turned.heading! - base.heading!)).toBeCloseTo(30, 4);
  });

  it("paisagem: frente/direita seguem a tela, não o aparelho", () => {
    const base = att(LANDSCAPE, 90);
    expect(base.pitch).toBeCloseTo(0, 4);
    expect(base.roll).toBeCloseTo(0, 4);
    // topo da tela (borda direita do aparelho) vai para longe do usuário
    const fwd = att(mul(LANDSCAPE, Ry(10)), 90, 0);
    expect(fwd.pitch).toBeCloseTo(10, 4);
    expect(fwd.pitchRel).toBeCloseTo(10, 4);
    expect(fwd.roll).toBeCloseTo(0, 4);
    // borda direita da tela desce: giro horário em torno do eixo que sai da tela
    const right = att(mul(LANDSCAPE, Rz(-10)), 90);
    expect(right.roll).toBeCloseTo(10, 4);
    expect(right.pitch).toBeCloseTo(0, 4);
  });

  it("inclinar e rolar em torno do eixo da frente não mexe no rumo", () => {
    // pose típica: celular em pé, com a tela inclinada 30° para cima
    const HOLD = mul(UPRIGHT, Rx(-30));
    const base = att(HOLD);
    const ref = base.pitch;
    expect(ref).toBeCloseTo(30, 4);
    const fwdAxis = [0, Math.sin(ref * D), -Math.cos(ref * D)];
    for (const [p, r] of [[-20, -15], [15, 25], [-35, 30]]) {
      const a = att(mul(HOLD, mul(Rx(p), Raxis(fwdAxis, r))), 0, ref);
      expect(Math.abs(wrapDeg(a.heading! - base.heading!))).toBeLessThan(0.01);
      expect(a.pitchRel).toBeCloseTo(-p, 4);
    }
  });

  it("girar como volante com a tela inclinada vira para o mesmo lado (curva coordenada)", () => {
    const HOLD = mul(UPRIGHT, Rx(-30));
    const base = att(HOLD);
    const a = att(mul(HOLD, Rz(-15)), 0, base.pitch); // borda direita desce
    const d = wrapDeg(a.heading! - base.heading!);
    expect(a.roll).toBeGreaterThan(10);
    expect(d).toBeGreaterThan(0);
    expect(d).toBeLessThan(9);
  });

  it("zona morta e curva", () => {
    expect(deadzoneNormalize(2, 3, 30)).toBe(0);
    expect(deadzoneNormalize(30, 3, 30)).toBe(1);
    expect(deadzoneNormalize(-45, 3, 30)).toBe(-1);
    expect(deadzoneNormalize(16.5, 3, 30)).toBeCloseTo(0.5);
    expect(expoCurve(1, 0.5)).toBe(1);
    expect(expoCurve(0.5, 1)).toBeCloseTo(0.125);
  });
});

// ---------- pipeline ----------
function feed(p: MotionPipeline, R: M, t: number, screen = 0) {
  const e = toEuler(R);
  p.screenAngle = screen;
  p.pushOrientation({ alpha: e.alpha, beta: e.beta, gamma: e.gamma, t });
}
function calibrate(p: MotionPipeline, R: M, screen = 0, jitter = 0) {
  p.beginCalibration(screen);
  for (let i = 0; i < 40; i++) {
    const j = jitter ? Math.sin(i * 1.7) * jitter : 0;
    feed(p, mul(R, Rx(j)), i * 16, screen);
    p.pushMotion({ acc: [0, 0, 0], accG: [0, 9.81, 0], t: i * 16 });
  }
  return p.finishCalibration(1000);
}

describe("MotionPipeline", () => {
  it("calibra e gera comandos de frente/direita/giro", () => {
    const p = new MotionPipeline({ ...DEFAULT_TUNING, smoothing: 0 });
    expect(calibrate(p, UPRIGHT).ok).toBe(true);
    feed(p, UPRIGHT, 2000);
    expect(p.output.fwd).toBe(0);
    feed(p, mul(UPRIGHT, Rx(-20)), 2016);
    expect(p.output.fwd).toBeGreaterThan(0.5);
    expect(p.output.right).toBe(0);
    feed(p, mul(UPRIGHT, Rz(-20)), 2032);
    expect(p.output.right).toBeGreaterThan(0.5);
    feed(p, mul(Rz(25), UPRIGHT), 2048);
    expect(p.output.yaw).toBeLessThan(-0.3); // virou à esquerda
  });

  it("zona morta ignora tremidas pequenas", () => {
    const p = new MotionPipeline({ ...DEFAULT_TUNING, smoothing: 0, deadzone: 4 });
    calibrate(p, FLAT);
    feed(p, mul(FLAT, Rx(-3)), 2000);
    feed(p, mul(FLAT, Ry(-3)), 2016);
    expect(p.output.fwd).toBe(0);
    expect(p.output.right).toBe(0);
  });

  it("inversão de eixos", () => {
    const p = new MotionPipeline({ ...DEFAULT_TUNING, smoothing: 0, invertPitch: true, invertRoll: true });
    calibrate(p, FLAT);
    feed(p, mul(FLAT, Rx(-20)), 2000);
    expect(p.output.fwd).toBeLessThan(0);
    feed(p, mul(FLAT, Ry(20)), 2016);
    expect(p.output.right).toBeLessThan(0);
  });

  it("suavização elimina saltos bruscos", () => {
    const p = new MotionPipeline({ ...DEFAULT_TUNING, smoothing: 0.8, gestures: false });
    calibrate(p, FLAT);
    feed(p, FLAT, 2000);
    feed(p, mul(FLAT, Rx(-25)), 2016);
    const firstStep = p.output.fwd;
    for (let i = 2; i < 90; i++) feed(p, mul(FLAT, Rx(-25)), 2000 + i * 16);
    expect(firstStep).toBeLessThan(0.2);
    expect(p.output.fwd).toBeGreaterThan(0.7);
  });

  it("recusa calibração com o celular em movimento", () => {
    const p = new MotionPipeline();
    const r = calibrate(p, FLAT, 0, 12);
    expect(r.ok).toBe(false);
  });

  it("calibração em paisagem continua valendo mesmo se a tela girar depois", () => {
    const p = new MotionPipeline({ ...DEFAULT_TUNING, smoothing: 0 });
    calibrate(p, LANDSCAPE, 90);
    feed(p, mul(LANDSCAPE, Ry(20)), 2000, 0); // a interface girou, mas a calibração guarda 90°
    expect(p.output.fwd).toBeGreaterThan(0.5);
    expect(Math.abs(p.output.right)).toBe(0);
  });

  it("gesto rápido dispara uma única manobra; inclinação lenta não dispara", () => {
    const p = new MotionPipeline({ ...DEFAULT_TUNING, smoothing: 0.2 });
    const got: GestureKind[] = [];
    p.onGesture = (g) => got.push(g);
    calibrate(p, FLAT);
    let t = 2000;
    for (let i = 0; i < 20; i++) feed(p, FLAT, (t += 16));
    // inclinação lenta até 30° em 1 s
    for (let i = 1; i <= 60; i++) feed(p, mul(FLAT, Rx(-30 * i / 60)), (t += 16));
    for (let i = 60; i >= 0; i--) feed(p, mul(FLAT, Rx(-30 * i / 60)), (t += 16));
    for (let i = 0; i < 20; i++) feed(p, FLAT, (t += 16));
    expect(got).toEqual([]);
    // "piparote" para frente: 45° em 80 ms e volta
    for (let i = 1; i <= 5; i++) feed(p, mul(FLAT, Rx(-45 * i / 5)), (t += 16));
    for (let i = 5; i >= 0; i--) feed(p, mul(FLAT, Rx(-45 * i / 5)), (t += 16));
    for (let i = 0; i < 60; i++) feed(p, FLAT, (t += 16));
    expect(got).toEqual(["flipF"]);
    // giro rápido para a direita (borda direita desce)
    for (let i = 1; i <= 5; i++) feed(p, mul(FLAT, Ry(45 * i / 5)), (t += 16));
    for (let i = 5; i >= 0; i--) feed(p, mul(FLAT, Ry(45 * i / 5)), (t += 16));
    expect(got).toEqual(["flipF", "rollR"]);
  });

  it("levantar o celular gera subida; parado não deriva; sinal invertido (iOS) é detectado", () => {
    for (const sign of [1, -1]) {
      const p = new MotionPipeline({ ...DEFAULT_TUNING });
      p.beginCalibration(0);
      for (let i = 0; i < 40; i++) {
        feed(p, FLAT, i * 16);
        p.pushMotion({ acc: [0, 0, 0], accG: [0, 0, 9.81 * sign], t: i * 16 });
      }
      expect(p.finishCalibration(700).ok).toBe(true);
      let t = 1000;
      // parado com ruído
      for (let i = 0; i < 300; i++) {
        feed(p, FLAT, t);
        p.pushMotion({ acc: [0.05 * Math.sin(i), 0.05, 0.12 * Math.sin(i * 3.1) * sign], accG: null, t });
        t += 16;
      }
      expect(Math.abs(p.takeVertical())).toBeLessThan(0.005);
      // levanta ~15 cm: acelera 3 m/s² por 0,2 s e freia por 0,2 s
      for (let i = 0; i < 25; i++) {
        feed(p, FLAT, t);
        p.pushMotion({ acc: [0, 0, (i < 12 ? 3 : -3) * sign], accG: null, t });
        t += 16;
      }
      for (let i = 0; i < 40; i++) {
        feed(p, FLAT, t);
        p.pushMotion({ acc: [0, 0, 0], accG: null, t });
        t += 16;
      }
      const d = p.takeVertical();
      expect(d).toBeGreaterThan(0.04);
    }
  });
});
