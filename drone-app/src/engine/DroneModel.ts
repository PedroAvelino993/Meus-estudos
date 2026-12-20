import {
  BoxGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Euler,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  Quaternion,
  RingGeometry,
  SphereGeometry,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/**
 * Drone quadricóptero procedural (sem arquivos externos).
 * O nariz aponta para −Z; o tamanho real fica perto de 0,45 m entre motores opostos.
 */
export class DroneModel {
  readonly root = new Group();
  readonly body = new Group();
  readonly gimbal = new Group();
  private props: { mesh: Object3D; blur: Mesh; dir: number }[] = [];
  private rearLed: Mesh;
  private ledMat: MeshBasicMaterial;
  private spin = 0;
  private t = 0;
  private q = new Quaternion();
  private qm = new Quaternion();
  private e = new Euler(0, 0, 0, "YXZ");

  constructor() {
    const shell = new MeshStandardMaterial({ color: 0x2a2f36, roughness: 0.45, metalness: 0.25 });
    const accent = new MeshStandardMaterial({ color: 0xd9dde3, roughness: 0.35, metalness: 0.1 });
    const dark = new MeshStandardMaterial({ color: 0x111418, roughness: 0.6, metalness: 0.2 });
    const motorMat = new MeshStandardMaterial({ color: 0x8a9099, roughness: 0.3, metalness: 0.8 });
    const propMat = new MeshStandardMaterial({ color: 0x1b1e22, roughness: 0.5, transparent: true, opacity: 0.95 });

    // corpo
    const core = new Mesh(new RoundedBoxGeometry(0.16, 0.07, 0.26, 3, 0.03), shell);
    this.body.add(core);
    const top = new Mesh(new RoundedBoxGeometry(0.12, 0.035, 0.18, 3, 0.015), accent);
    top.position.set(0, 0.045, 0.01);
    this.body.add(top);
    const battery = new Mesh(new RoundedBoxGeometry(0.1, 0.03, 0.12, 2, 0.01), dark);
    battery.position.set(0, -0.045, 0.04);
    this.body.add(battery);

    // gimbal com câmera na frente
    this.gimbal.position.set(0, -0.03, -0.14);
    const cam = new Mesh(new RoundedBoxGeometry(0.05, 0.04, 0.045, 2, 0.01), dark);
    this.gimbal.add(cam);
    const lens = new Mesh(new CylinderGeometry(0.014, 0.016, 0.012, 20), new MeshStandardMaterial({ color: 0x0a1a2a, roughness: 0.05, metalness: 0.9 }));
    lens.rotation.x = Math.PI / 2;
    lens.position.z = -0.027;
    this.gimbal.add(lens);
    this.body.add(this.gimbal);

    // braços, motores e hélices (X)
    const armGeo = new BoxGeometry(0.022, 0.016, 0.2);
    const motorGeo = new CylinderGeometry(0.022, 0.024, 0.028, 16);
    const bladeGeo = new BoxGeometry(0.21, 0.003, 0.018);
    const blurGeo = new CircleGeometry(0.11, 32);
    const blurMat = new MeshBasicMaterial({ color: 0x9aa4b0, transparent: true, opacity: 0, depthWrite: false, side: DoubleSide });
    const positions: [number, number, number][] = [
      [-0.16, 0, -0.13, ],
      [0.16, 0, -0.13],
      [-0.16, 0, 0.13],
      [0.16, 0, 0.13],
    ];
    const dirs = [1, -1, -1, 1];
    positions.forEach(([x, , z], i) => {
      const arm = new Mesh(armGeo, shell);
      arm.position.set(x / 2, 0, z / 2);
      arm.lookAt(new Vector3(x, 0, z));
      arm.rotateY(0);
      this.body.add(arm);
      const motor = new Mesh(motorGeo, motorMat);
      motor.position.set(x, 0.01, z);
      this.body.add(motor);
      const prop = new Group();
      prop.position.set(x, 0.03, z);
      const b1 = new Mesh(bladeGeo, propMat);
      const b2 = new Mesh(bladeGeo, propMat);
      b2.rotation.y = Math.PI / 2;
      b1.rotation.x = 0.08;
      b2.rotation.z = 0.08;
      prop.add(b1, b2);
      const blur = new Mesh(blurGeo, blurMat.clone());
      blur.rotation.x = -Math.PI / 2;
      blur.position.set(x, 0.031, z);
      this.body.add(prop, blur);
      this.props.push({ mesh: prop, blur, dir: dirs[i] });
      // trem de pouso
      const leg = new Mesh(new BoxGeometry(0.008, 0.05, 0.008), dark);
      leg.position.set(x * 0.8, -0.03, z * 0.8);
      this.body.add(leg);
    });

    // luzes de navegação: vermelha à esquerda, verde à direita, branca piscando atrás
    const led = (c: number, x: number, z: number) => {
      const m = new Mesh(new SphereGeometry(0.012, 10, 8), new MeshBasicMaterial({ color: c }));
      m.position.set(x, -0.012, z);
      this.body.add(m);
      return m;
    };
    led(0xff2a2a, -0.16, -0.13);
    led(0x22ff66, 0.16, -0.13);
    this.ledMat = new MeshBasicMaterial({ color: 0xffffff });
    this.rearLed = new Mesh(new SphereGeometry(0.014, 10, 8), this.ledMat);
    this.rearLed.position.set(0, 0.0, 0.135);
    this.body.add(this.rearLed);

    // escala visual levemente maior que a real (fica legível na câmera de terceira pessoa)
    this.body.scale.setScalar(1.35);
    this.root.add(this.body);
    this.root.traverse((o) => {
      o.frustumCulled = false;
    });
  }

  /**
   * Atualiza pose e animação.
   * @param yaw rumo (rad, horário desde o norte)  @param pitch nariz para baixo (+)  @param roll direita para baixo (+)
   */
  update(
    dt: number,
    pos: { x: number; y: number; z: number },
    yaw: number,
    pitch: number,
    roll: number,
    extraPitch: number,
    extraRoll: number,
    thrust: number,
    motorsOn: boolean,
    gimbalTilt: number,
  ) {
    this.t += dt;
    this.root.position.set(pos.x, pos.y, pos.z);
    this.e.set(-pitch, -yaw, -roll, "YXZ");
    this.q.setFromEuler(this.e);
    if (extraPitch) this.q.multiply(this.qm.setFromAxisAngle(X, -extraPitch));
    if (extraRoll) this.q.multiply(this.qm.setFromAxisAngle(Z, -extraRoll));
    this.root.quaternion.copy(this.q);

    // hélices: giram proporcionalmente ao empuxo; acima de certa rotação, aparece o disco borrado
    const rps = motorsOn ? 18 + Math.min(2.2, thrust) * 40 : 0;
    this.spin += rps * dt * Math.PI * 2;
    const blurAmt = Math.min(1, rps / 50);
    for (const p of this.props) {
      p.mesh.rotation.y = this.spin * p.dir * 0.37; // rotação aparente (efeito estroboscópico controlado)
      (p.blur.material as MeshBasicMaterial).opacity = 0.18 * blurAmt;
      p.mesh.visible = blurAmt < 0.95 || Math.sin(this.t * 40) > -0.2;
    }
    // gimbal compensa a inclinação do corpo (câmera estável)
    this.gimbal.rotation.x = pitch - gimbalTilt;
    this.ledMat.color.set(motorsOn && Math.sin(this.t * 6) > 0.6 ? 0xffffff : 0x333333);
  }

  get object() {
    return this.root;
  }
}

const X = new Vector3(1, 0, 0);
const Z = new Vector3(0, 0, 1);

/** Sombra simples (disco escuro) projetada no chão abaixo do drone: ajuda a perceber a altura. */
export function createBlobShadow() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  grd.addColorStop(0, "rgba(0,0,0,0.55)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const m = new Mesh(
    new CircleGeometry(0.5, 24),
    new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }),
  );
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = 2;
  m.frustumCulled = false;
  return m;
}

/** Marcador do ponto de decolagem ("H"). */
export function createHomeMarker() {
  const grp = new Group();
  const ring = new Mesh(
    new RingGeometry(1.7, 2, 48),
    new MeshBasicMaterial({ color: new Color(0x5eead4), transparent: true, opacity: 0.85, depthWrite: false, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 }),
  );
  ring.rotation.x = -Math.PI / 2;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "rgba(94,234,212,0.9)";
  g.font = "bold 92px system-ui, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("H", 64, 70);
  const h = new Mesh(
    new CircleGeometry(1.5, 32),
    new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }),
  );
  h.rotation.x = -Math.PI / 2;
  grp.add(ring, h);
  grp.renderOrder = 2;
  return grp;
}

/** Marcador do ponto escolhido para decolar (tela de posicionamento). */
export function createPickMarker() {
  const grp = new Group();
  const mat = new MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.9, depthTest: false });
  const ring = new Mesh(new RingGeometry(0.8, 1, 40), mat);
  ring.rotation.x = -Math.PI / 2;
  const pole = new Mesh(new CylinderGeometry(0.06, 0.06, 6, 8), mat);
  pole.position.y = 3;
  const ball = new Mesh(new SphereGeometry(0.4, 16, 12), mat);
  ball.position.y = 6.2;
  grp.add(ring, pole, ball);
  grp.renderOrder = 10;
  grp.traverse((o) => (o.frustumCulled = false));
  return grp;
}
