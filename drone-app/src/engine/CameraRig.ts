import { Euler, MathUtils, PerspectiveCamera, Quaternion, Vector3 } from "three";
import type { CameraMode, FpvStyle } from "../lib/settings";

export interface RigTarget {
  pos: Vector3;
  /** Orientação completa do drone (com manobras). */
  quat: Quaternion;
  yaw: number;
  gimbalTilt: number;
  vel: Vector3;
  speed: number;
  thrust: number;
  /** Abalo extra (colisão), 0 … 1. */
  impact: number;
}

const UP = new Vector3(0, 1, 0);

/** Câmeras: FPV, terceira pessoa, cinematográfica, livre — e a câmera de posicionamento. */
export class CameraRig {
  mode: CameraMode = "chase";
  fpvStyle: FpvStyle = "follow";
  baseFov = 70;
  shake = 0.35;

  /** Órbita da câmera livre / posicionamento (rad, rad, m). */
  orbit = { az: 0, el: 0.45, dist: 9 };
  /** Deslocamento temporário da câmera de terceira pessoa (arrastar para olhar em volta). */
  lookOffset = { az: 0, el: 0 };
  lookHeld = false;
  chaseDist = 6;

  /** Limite de distância por obstáculo (preenchido pelo Engine via raycast). */
  occlusionDist = Infinity;

  private pos = new Vector3();
  private quat = new Quaternion();
  private initialized = false;
  private blend = 1; // 0 = transição recém-iniciada, 1 = posição final
  private cineAngle = 0;
  private t = 0;
  private tmp = new Vector3();
  private tmp2 = new Vector3();
  private q = new Quaternion();
  private q2 = new Quaternion();
  private e = new Euler(0, 0, 0, "YXZ");
  private desiredPos = new Vector3();
  private desiredQuat = new Quaternion();
  private fov = 70;
  private lookAtTarget = new Vector3();

  setMode(m: CameraMode) {
    if (m === this.mode) return;
    this.mode = m;
    this.blend = 0;
    if (m === "free") {
      this.orbit.dist = Math.max(6, this.chaseDist + 2);
      this.orbit.el = 0.35;
    }
  }

  /** Posição desejada da câmera para o modo atual. */
  private compute(dt: number, d: RigTarget) {
    const yaw = d.yaw;
    const fwd = this.tmp.set(Math.sin(yaw), 0, -Math.cos(yaw));
    switch (this.mode) {
      case "fpv": {
        // na frente do corpo, um pouco abaixo (onde fica a câmera do drone)
        this.desiredPos.copy(d.pos).addScaledVector(fwd, 0.28).y -= 0.03;
        if (this.fpvStyle === "follow") {
          this.q.copy(d.quat);
        } else {
          this.e.set(0, -yaw, 0, "YXZ");
          this.q.setFromEuler(this.e);
        }
        this.q2.setFromAxisAngle(this.tmp2.set(1, 0, 0), -d.gimbalTilt);
        this.desiredQuat.copy(this.q).multiply(this.q2);
        this.fov = this.baseFov + 8;
        break;
      }
      case "chase": {
        const dist = this.chaseDist + Math.min(8, d.speed * 0.12);
        const az = yaw + Math.PI + this.lookOffset.az;
        const el = 0.2 + Math.max(-0.5, Math.min(1.2, d.gimbalTilt * 0.6 + this.lookOffset.el));
        const r = Math.min(dist, this.occlusionDist);
        this.desiredPos.set(
          d.pos.x + Math.sin(az) * Math.cos(el) * r,
          d.pos.y + Math.sin(el) * r + 0.6,
          d.pos.z - Math.cos(az) * Math.cos(el) * r,
        );
        this.lookAtTarget.copy(d.pos).addScaledVector(fwd, 1.5 + d.speed * 0.15);
        this.lookAtTarget.y += 0.3;
        this.lookAt(this.desiredPos, this.lookAtTarget);
        this.fov = this.baseFov + Math.min(14, d.speed * 0.3);
        if (!this.lookHeld) {
          this.lookOffset.az *= Math.exp(-dt * 1.5);
          this.lookOffset.el *= Math.exp(-dt * 1.5);
        }
        break;
      }
      case "cinematic": {
        this.cineAngle += dt * 0.11;
        const r = Math.min(16 + Math.sin(this.t * 0.07) * 5, this.occlusionDist);
        const az = yaw + Math.PI * 0.75 + Math.sin(this.cineAngle) * 1.3;
        const h = 3.5 + Math.sin(this.t * 0.13) * 2.5;
        this.desiredPos.set(d.pos.x + Math.sin(az) * r, d.pos.y + h, d.pos.z - Math.cos(az) * r);
        this.lookAtTarget.copy(d.pos).addScaledVector(d.vel, 0.4);
        this.lookAt(this.desiredPos, this.lookAtTarget);
        this.fov = Math.max(35, this.baseFov - 22);
        break;
      }
      case "free": {
        const { az, el } = this.orbit;
        const r = Math.min(this.orbit.dist, this.occlusionDist);
        this.desiredPos.set(
          d.pos.x + Math.sin(az) * Math.cos(el) * r,
          d.pos.y + Math.sin(el) * r,
          d.pos.z - Math.cos(az) * Math.cos(el) * r,
        );
        this.lookAt(this.desiredPos, d.pos);
        this.fov = this.baseFov;
        break;
      }
    }
  }

  private lookAt(from: Vector3, to: Vector3) {
    const m = this.tmp2.subVectors(to, from);
    if (m.lengthSq() < 1e-8) return;
    const yaw = Math.atan2(m.x, -m.z);
    const pitch = Math.atan2(m.y, Math.hypot(m.x, m.z));
    this.e.set(pitch, -yaw, 0, "YXZ");
    this.desiredQuat.setFromEuler(this.e);
  }

  /** Atualiza a câmera do Three. */
  update(dt: number, cam: PerspectiveCamera, d: RigTarget) {
    this.t += dt;
    this.compute(dt, d);
    if (!this.initialized) {
      this.pos.copy(this.desiredPos);
      this.quat.copy(this.desiredQuat);
      this.initialized = true;
      this.blend = 1;
    }
    this.blend = Math.min(1, this.blend + dt / 0.7);
    const transition = this.blend < 1;
    // suavização por modo (FPV é rígida; cinematográfica é bem lenta)
    const kPos = transition ? 6 : this.mode === "fpv" ? 1000 : this.mode === "cinematic" ? 1.6 : this.mode === "chase" ? 7 : 12;
    const kRot = transition ? 6 : this.mode === "fpv" ? 1000 : this.mode === "cinematic" ? 2 : 10;
    this.pos.lerp(this.desiredPos, 1 - Math.exp(-dt * kPos));
    this.quat.slerp(this.desiredQuat, 1 - Math.exp(-dt * kRot));
    cam.position.copy(this.pos);
    cam.quaternion.copy(this.quat);

    // tremor: vento/velocidade + impactos, ajustável (0 desliga)
    const amp = this.shake * (Math.min(1, d.speed / 25) * 0.6 + Math.max(0, d.thrust - 1.1) * 0.4 + d.impact * 3) * (this.mode === "fpv" ? 1 : 0.5);
    if (amp > 0.001) {
      const s = amp * 0.012;
      this.e.set(
        (Math.sin(this.t * 37.1) + Math.sin(this.t * 23.3)) * s,
        (Math.sin(this.t * 29.7) + Math.sin(this.t * 41.9)) * s,
        Math.sin(this.t * 33.3) * s * 0.6,
        "YXZ",
      );
      cam.quaternion.multiply(this.q.setFromEuler(this.e));
    }
    const fov = MathUtils.lerp(cam.fov, this.fov, 1 - Math.exp(-dt * 4));
    if (Math.abs(fov - cam.fov) > 0.01) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
  }

  /** Câmera de posicionamento: órbita em torno de um ponto do chão. */
  updatePlacing(dt: number, cam: PerspectiveCamera, center: Vector3) {
    const { az, el, dist } = this.orbit;
    this.desiredPos.set(
      center.x + Math.sin(az) * Math.cos(el) * dist,
      center.y + Math.sin(el) * dist,
      center.z - Math.cos(az) * Math.cos(el) * dist,
    );
    this.lookAt(this.desiredPos, center);
    if (!this.initialized) {
      this.pos.copy(this.desiredPos);
      this.quat.copy(this.desiredQuat);
      this.initialized = true;
    }
    this.pos.lerp(this.desiredPos, 1 - Math.exp(-dt * 5));
    this.quat.slerp(this.desiredQuat, 1 - Math.exp(-dt * 6));
    cam.position.copy(this.pos);
    cam.quaternion.copy(this.quat);
    if (Math.abs(cam.fov - this.baseFov) > 0.01) {
      cam.fov = this.baseFov;
      cam.updateProjectionMatrix();
    }
  }

  /** Pula a suavização (troca de local / reancoragem). */
  snap() {
    this.initialized = false;
  }

  /** Desloca a câmera junto com o mundo (reancoragem). */
  applyTransform(m: import("three").Matrix4, rot: Quaternion) {
    this.pos.applyMatrix4(m);
    this.quat.premultiply(rot);
  }

  get position() {
    return this.pos;
  }
}

export { UP };
