/**
 * Matemática da orientação do celular (W3C DeviceOrientation).
 *
 * Referenciais:
 * - Aparelho: x para a direita da tela (em retrato), y para o topo, z saindo da tela.
 * - Terra: x = leste, y = norte, z = para cima.
 * - alpha/beta/gamma são rotações intrínsecas Z-X'-Y'' (graus); R = Rz(α)·Rx(β)·Ry(γ)
 *   leva vetores do aparelho para a Terra.
 * - "Tela": eixos do aparelho girados pelo ângulo de orientação da tela (0, 90, 180, 270),
 *   para que "frente" e "direita" sigam o que o usuário vê, em retrato ou paisagem.
 */

export type Vec3 = [number, number, number];

export const D2R = Math.PI / 180;
export const R2D = 180 / Math.PI;

export const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

/** Normaliza um ângulo em graus para (-180, 180]. */
export function wrapDeg(a: number): number {
  let x = ((a + 180) % 360 + 360) % 360 - 180;
  if (x === -180) x = 180;
  return x;
}

/** Matriz de rotação aparelho→Terra (linha-maior, 3x3). */
export function rotationMatrix(alphaDeg: number, betaDeg: number, gammaDeg: number): number[] {
  const a = alphaDeg * D2R;
  const b = betaDeg * D2R;
  const g = gammaDeg * D2R;
  const ca = Math.cos(a), sa = Math.sin(a);
  const cb = Math.cos(b), sb = Math.sin(b);
  const cg = Math.cos(g), sg = Math.sin(g);
  // Rz(a) * Rx(b) * Ry(g)
  return [
    ca * cg - sa * sb * sg, -sa * cb, ca * sg + sa * sb * cg,
    sa * cg + ca * sb * sg, ca * cb, sa * sg - ca * sb * cg,
    -cb * sg, sb, cb * cg,
  ];
}

export function mulMat(m: number[], v: Vec3): Vec3 {
  return [
    m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
    m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
  ];
}

/** Vetor "para cima" do mundo, escrito no referencial do aparelho (não depende de alpha). */
export function upInDevice(betaDeg: number, gammaDeg: number): Vec3 {
  const b = betaDeg * D2R;
  const g = gammaDeg * D2R;
  return [-Math.sin(g) * Math.cos(b), Math.sin(b), Math.cos(g) * Math.cos(b)];
}

/** Eixos x e y da tela, escritos no referencial do aparelho, para um ângulo de tela (graus). */
export function screenAxes(screenAngleDeg: number): { sx: Vec3; sy: Vec3 } {
  const t = screenAngleDeg * D2R;
  const c = Math.round(Math.cos(t) * 1e9) / 1e9;
  const s = Math.round(Math.sin(t) * 1e9) / 1e9;
  return { sx: [c, -s, 0], sy: [s, c, 0] };
}

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export interface RawAttitude {
  /** Inclinação frente/trás (graus). Aumenta quando o topo da tela vai para longe do usuário. */
  pitch: number;
  /** Inclinação lateral (graus). Positiva quando a borda direita da tela desce. */
  roll: number;
  /**
   * Rumo (graus, horário) do eixo "para a frente" do celular, projetado no plano horizontal;
   * null sem alpha. O eixo "para a frente" é o que fica horizontal na inclinação de referência
   * (a da calibração): com o celular deitado é o topo da tela; em pé, a direção para dentro da tela.
   * Assim, inclinar para frente e depois girar o pulso (como um volante) não muda o rumo.
   */
  heading: number | null;
  /**
   * Inclinação frente/trás em relação à referência (graus): quanto o eixo "para a frente"
   * desceu abaixo do horizonte. Não muda quando o celular rola em torno desse eixo.
   * Só existe quando refPitchDeg é informado.
   */
  pitchRel: number;
  /** "Para cima" no referencial do aparelho (para o gesto vertical). */
  up: Vec3;
}

/**
 * Extrai inclinação frente/trás, lateral e rumo, relativos à tela.
 * Funciona com o celular deitado, em pé ou em qualquer inclinação intermediária.
 * @param refPitchDeg inclinação de referência (a da calibração) que define o eixo "para a frente".
 */
export function attitudeFrom(
  alpha: number | null,
  beta: number,
  gamma: number,
  screenAngleDeg: number,
  refPitchDeg?: number,
): RawAttitude {
  const up = upInDevice(beta, gamma);
  const { sx, sy } = screenAxes(screenAngleDeg);
  const ux = dot(up, sx);
  const uy = dot(up, sy);
  const uz = up[2];
  const pitch = Math.atan2(uz, uy) * R2D;
  const roll = Math.asin(clamp(-ux, -1, 1)) * R2D;
  const p0 = (refPitchDeg ?? pitch) * D2R;
  const sp = Math.sin(p0), cp = Math.cos(p0);
  // eixo "para a frente" = sy·sen(p0) − z·cos(p0), no referencial do aparelho
  const f: Vec3 = [sy[0] * sp, sy[1] * sp, -cp];
  const pitchRel = refPitchDeg === undefined ? 0 : -Math.asin(clamp(dot(f, up), -1, 1)) * R2D;
  let heading: number | null = null;
  if (alpha !== null && Number.isFinite(alpha)) {
    const w = mulMat(rotationMatrix(alpha, beta, gamma), f);
    const h = Math.hypot(w[0], w[1]);
    if (h > 0.2) heading = Math.atan2(w[0], w[1]) * R2D;
  }
  return { pitch, roll, heading, pitchRel, up };
}

/** Média circular de ângulos (graus). */
export function circularMeanDeg(values: number[]): number {
  let s = 0, c = 0;
  for (const v of values) {
    s += Math.sin(v * D2R);
    c += Math.cos(v * D2R);
  }
  return Math.atan2(s, c) * R2D;
}

export function stdDev(values: number[]): number {
  if (values.length < 2) return 0;
  const m = values.reduce((a, b) => a + b, 0) / values.length;
  return Math.sqrt(values.reduce((a, b) => a + (b - m) * (b - m), 0) / (values.length - 1));
}

/** Zona morta + normalização: |x| <= dz → 0; |x| = max → 1 (com sinal). */
export function deadzoneNormalize(x: number, deadzone: number, max: number): number {
  const ax = Math.abs(x);
  if (ax <= deadzone) return 0;
  const span = Math.max(1e-6, max - deadzone);
  return Math.sign(x) * clamp((ax - deadzone) / span, 0, 1);
}

/** Curva exponencial: expo 0 = linear, 1 = cúbica (mais precisão no centro). */
export function expoCurve(x: number, expo: number): number {
  const e = clamp(expo, 0, 1);
  return (1 - e) * x + e * x * x * x;
}

/** Fator de filtro passa-baixa de 1ª ordem independente da taxa de quadros. */
export function lowPassFactor(dt: number, tau: number): number {
  if (tau <= 1e-4) return 1;
  return 1 - Math.exp(-dt / tau);
}
