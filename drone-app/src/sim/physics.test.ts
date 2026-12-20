import { describe, expect, it } from "vitest";
import {
  createDrone,
  DEFAULT_FLIGHT,
  horizontalSpeed,
  NO_INPUT,
  resolveCollision,
  SPEED_LEVELS,
  stepDrone,
  wrapRad,
  type ControlInput,
  type DroneState,
  type FlightConfig,
} from "./physics";
import { startManeuver, stepManeuver } from "./maneuvers";

const DT = 1 / 120;
const env = { groundY: 0, homeY: 0 };

function run(s: DroneState, inp: Partial<ControlInput>, secs: number, cfg: FlightConfig = DEFAULT_FLIGHT, e = env) {
  const full = { ...NO_INPUT, ...inp };
  const evs = [];
  for (let t = 0; t < secs; t += DT) evs.push(stepDrone(s, full, cfg, e, DT));
  return evs;
}

function airborne(alt = 20): DroneState {
  const s = createDrone({ x: 0, y: alt, z: 0 });
  s.landed = false;
  s.targetAlt = alt;
  return s;
}

describe("física do drone", () => {
  it("decola ao pedir subida e paira estável", () => {
    const s = createDrone({ x: 0, y: 0.18, z: 0 });
    const ev = run(s, { climb: 1 }, 2);
    expect(ev.some((e) => e.tookOff)).toBe(true);
    expect(s.landed).toBe(false);
    expect(s.pos.y).toBeGreaterThan(5);
    const y = s.pos.y;
    run(s, {}, 4);
    const y2 = s.pos.y;
    run(s, {}, 3);
    expect(Math.abs(s.pos.y - y2)).toBeLessThan(0.05);
    expect(Math.abs(y2 - y)).toBeLessThan(2.5);
    expect(Math.abs(s.pos.x) + Math.abs(s.pos.z)).toBeLessThan(0.01);
  });

  it("acelera de forma gradual até a velocidade máxima, inclinando o nariz", () => {
    const s = airborne();
    run(s, { fwd: 1 }, 0.3);
    expect(horizontalSpeed(s)).toBeLessThan(6); // sem teleporte
    expect(s.pitch).toBeGreaterThan(0.1);
    run(s, { fwd: 1 }, 6);
    const vmax = SPEED_LEVELS.normal.maxSpeed;
    expect(horizontalSpeed(s)).toBeGreaterThan(vmax * 0.9);
    expect(horizontalSpeed(s)).toBeLessThan(vmax * 1.05);
    expect(s.pos.z).toBeLessThan(-30); // yaw 0 = norte = −z
    expect(s.pitch).toBeLessThan((SPEED_LEVELS.normal.maxTiltDeg * Math.PI) / 180 + 1e-6);
  });

  it("com estabilização, soltar o comando freia e segura a posição", () => {
    const s = airborne();
    run(s, { fwd: 1 }, 5);
    run(s, {}, 4);
    expect(horizontalSpeed(s)).toBeLessThan(0.3);
    const z = s.pos.z;
    run(s, {}, 2);
    expect(Math.abs(s.pos.z - z)).toBeLessThan(0.3);
  });

  it("sem estabilização, mantém a inércia (desliza)", () => {
    const s = airborne();
    const cfg = { ...DEFAULT_FLIGHT, stabilization: false };
    run(s, { fwd: 1 }, 5, cfg);
    const v = horizontalSpeed(s);
    run(s, {}, 1, cfg);
    expect(horizontalSpeed(s)).toBeGreaterThan(v * 0.5);
    run(s, { brake: true }, 3, cfg);
    expect(horizontalSpeed(s)).toBeLessThan(1);
  });

  it("gira no próprio eixo e inclina para dentro da curva", () => {
    const s = airborne();
    run(s, { yaw: 1 }, 1);
    expect(s.yaw).toBeGreaterThan(0.8); // virou para a direita (leste)
    const t = airborne();
    run(t, { fwd: 1 }, 4);
    run(t, { fwd: 1, yaw: 1 }, 0.6);
    expect(t.roll).toBeGreaterThan(0.02); // lado direito baixa numa curva à direita
  });

  it("modo absoluto segue o rumo pedido", () => {
    const s = airborne();
    run(s, { yawTarget: Math.PI / 2 }, 3);
    expect(wrapRad(s.yaw - Math.PI / 2)).toBeCloseTo(0, 2);
  });

  it("modo cruzeiro: inclinar para frente mergulha, para trás sobe", () => {
    const cfg = { ...DEFAULT_FLIGHT, mode: "cruise" as const };
    const s = airborne(100);
    run(s, { boost: true }, 3, cfg);
    expect(horizontalSpeed(s)).toBeGreaterThan(5);
    const y = s.pos.y;
    run(s, { fwd: -1 }, 2, cfg);
    expect(s.pos.y).toBeGreaterThan(y + 5);
    const y2 = s.pos.y;
    run(s, { fwd: 1 }, 3, cfg);
    expect(s.pos.y).toBeLessThan(y2 - 5);
  });

  it("gesto vertical muda a altitude-alvo e pousa ao descer até o chão", () => {
    const s = airborne(10);
    stepDrone(s, { ...NO_INPUT, altDelta: 15 }, DEFAULT_FLIGHT, env, DT);
    run(s, {}, 6);
    expect(s.pos.y).toBeGreaterThan(24);
    stepDrone(s, { ...NO_INPUT, altDelta: -40 }, DEFAULT_FLIGHT, env, DT);
    const ev = run(s, {}, 12);
    expect(ev.some((e) => e.landed)).toBe(true);
    expect(s.landed).toBe(true);
  });

  it("terreno subindo não faz o drone pousar sozinho", () => {
    const s = airborne(1);
    const ev = run(s, {}, 3, DEFAULT_FLIGHT, { groundY: 2, homeY: 0 });
    expect(ev.some((e) => e.landed)).toBe(false);
    expect(s.pos.y).toBeGreaterThan(2.3);
  });

  it("respeita o limite de altitude", () => {
    const cfg = { ...DEFAULT_FLIGHT, maxAltitude: 30 };
    const s = airborne(20);
    run(s, { climb: 1 }, 10, cfg);
    expect(s.pos.y).toBeLessThanOrEqual(30 + 1e-9);
  });

  it("descarrega a bateria e não decola sem carga", () => {
    const s = airborne(20);
    run(s, { fwd: 1 }, 60);
    expect(s.battery).toBeLessThan(1);
    expect(s.battery).toBeGreaterThan(0.9);
    const t = createDrone({ x: 0, y: 0.18, z: 0 });
    t.battery = 0;
    run(t, { climb: 1 }, 1);
    expect(t.landed).toBe(true);
  });

  it("nunca produz NaN, mesmo com passos irregulares", () => {
    const s = airborne(20);
    for (let i = 0; i < 2000; i++) {
      const dt = [0, 1 / 30, 1 / 240, 0.2][i % 4];
      stepDrone(s, { ...NO_INPUT, fwd: Math.sin(i), right: Math.cos(i * 0.7), yaw: Math.sin(i * 0.3), climb: Math.sin(i * 0.11) }, DEFAULT_FLIGHT, env, dt);
    }
    for (const v of [s.pos.x, s.pos.y, s.pos.z, s.vel.x, s.vel.y, s.vel.z, s.yaw, s.pitch, s.roll]) expect(Number.isFinite(v)).toBe(true);
  });

  it("colisão com parede tira a velocidade que entra nela", () => {
    const s = airborne(20);
    s.vel = { x: 0, y: 0, z: -12 };
    const impact = resolveCollision(s, { x: 0, y: 0, z: 1 }, 0.2);
    expect(impact).toBeCloseTo(12);
    expect(s.vel.z).toBeGreaterThan(0);
    expect(s.pos.z).toBeCloseTo(0.2);
  });
});

describe("manobras", () => {
  it("flip completa uma volta e termina perto da altitude inicial", () => {
    const s = airborne(30);
    const r = startManeuver("flipF", s, 30, DEFAULT_FLIGHT);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    let last = { done: false, extraPitch: 0, extraRoll: 0 };
    for (let i = 0; i < 200 && !last.done; i++) last = stepManeuver(r.m, s, DT, 0);
    expect(last.done).toBe(true);
    expect(last.extraPitch).toBeCloseTo(Math.PI * 2, 5);
    expect(Math.abs(s.pos.y - 30)).toBeLessThan(2.5);
  });

  it("recusa acrobacias perto do chão ou pousado", () => {
    const s = airborne(2);
    expect(startManeuver("loop", s, 2, DEFAULT_FLIGHT).ok).toBe(false);
    const p = createDrone({ x: 0, y: 0.18, z: 0 });
    expect(startManeuver("spinR", p, 0, DEFAULT_FLIGHT).ok).toBe(false);
  });

  it("360° termina no mesmo rumo; meia-volta inverte o rumo e a velocidade", () => {
    const s = airborne(30);
    s.yaw = 0.3;
    const r = startManeuver("spinR", s, 30, DEFAULT_FLIGHT);
    if (!r.ok) throw new Error();
    for (let i = 0; i < 200; i++) if (stepManeuver(r.m, s, DT, 0).done) break;
    expect(wrapRad(s.yaw - 0.3)).toBeCloseTo(0, 5);

    const t = airborne(30);
    run(t, { fwd: 1 }, 4);
    const v0 = t.vel.z;
    const r2 = startManeuver("turn180", t, 30, DEFAULT_FLIGHT);
    if (!r2.ok) throw new Error();
    for (let i = 0; i < 200; i++) if (stepManeuver(r2.m, t, DT, 0).done) break;
    expect(Math.abs(wrapRad(t.yaw - Math.PI))).toBeLessThan(1e-6);
    expect(Math.sign(t.vel.z)).toBe(-Math.sign(v0));
  });

  it("voo circular contorna um ponto olhando para ele", () => {
    const s = airborne(30);
    const r = startManeuver("orbit", s, 30, DEFAULT_FLIGHT);
    if (!r.ok) throw new Error();
    const c = r.m.center;
    for (let i = 0; i < 600; i++) stepManeuver(r.m, s, DT, 0);
    const d = Math.hypot(s.pos.x - c.x, s.pos.z - c.z);
    expect(d).toBeCloseTo(18, 3);
    const toCenter = Math.atan2(c.x - s.pos.x, -(c.z - s.pos.z));
    expect(Math.abs(wrapRad(toCenter - s.yaw))).toBeLessThan(1e-6);
  });
});
