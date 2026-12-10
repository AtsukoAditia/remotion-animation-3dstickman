// Properti prosedural 3D utama yang menyatu presisi dengan kartu tokoh 2D:
// 1. ShacklesProp: 4 rantai tautan 3D (Strand chainHD) yang berujung tepat di borgol pergelangan tangan & kaki tokoh,
//    terhubung ke 4 bola besi tempa halus (forged iron ball-and-chain) dengan kerah logam & cincin kait yang membesar
//    dari 500 g saat bayi ke 402 kg di usia 20, lalu jatuh memantul di lantai batu saat "Klang!" (t = 46,33 s).
// 2. FinishTape: pita finish 3D di lintasan sekolah dan stadion dunia.
import * as THREE from "three";
import { Strand, lam, V } from "./build";
import { V3, clamp01 } from "./story";

export type ShacklesPose = {
  pos: V3;
  level: number;   // 0.14 (bayi 500g) -> 1.0 (umur 20, 402kg)
  dropU: number;   // 0 = terpasang, >0..1 = jatuh membentur lantai ("Klang!")
  visible: boolean;
  scale?: number;
  side?: boolean;
  mirror?: boolean;
  arms?: "weigh" | "hold" | "sit" | "fall";
  right?: V3;      // vektor kanan kamera di bidang XZ agar rantai sejajar bidang kartu 2D
};

type Limb = {
  dxFront: number; dyFront: number;
  dxSide: number; dySide: number;
  isWrist: boolean;
  sideSign: number;
  cuff: THREE.Group;
  weight: THREE.Group;
  chain: Strand;
  pts: THREE.Vector3[];
};

export class ShacklesProp {
  group = new THREE.Group();
  private limbs: Limb[] = [];

  constructor() {
    const iron = lam("chainHD", () => ({ color: "#586270" }));
    const collar = lam("shackleIron", () => ({ color: "#3d4450" }));
    const bolt = lam("shackleBolt", () => ({ color: "#d4a842" }));

    // Borgol 3D halus (muncul saat terlepas jatuh di lantai "Klang!")
    const cuffCyl = new THREE.CylinderGeometry(0.11, 0.11, 0.095, 22);
    const cuffRim = new THREE.TorusGeometry(0.11, 0.02, 10, 22);
    cuffRim.rotateX(Math.PI / 2);
    const boltBox = new THREE.BoxGeometry(0.05, 0.07, 0.05);

    // Bola besi tempa halus (menggantikan batu dodecahedron agar terlihat sebagai belenggu olahraga/besi asli!)
    const ballGeo = new THREE.SphereGeometry(0.22, 22, 16);
    const neckGeo = new THREE.CylinderGeometry(0.065, 0.085, 0.09, 14);
    const loopGeo = new THREE.TorusGeometry(0.065, 0.018, 10, 18);

    const defs: [number, number, number, number, boolean, number][] = [
      [-0.24, 0.59, -0.02, 0.61, true, -1],   // left/far wrist
      [0.24, 0.59, 0.02, 0.61, true, 1],      // right/near wrist
      [-0.10, 0.05, -0.10, 0.05, false, -1],  // left/far ankle
      [0.10, 0.05, 0.10, 0.05, false, 1],     // right/near ankle
    ];

    for (const [dxF, dyF, dxS, dyS, isWrist, sideSign] of defs) {
      const cuff = new THREE.Group();
      const cMain = new THREE.Mesh(cuffCyl, collar);
      const cRim = new THREE.Mesh(cuffRim, iron);
      const cBolt = new THREE.Mesh(boltBox, bolt);
      cBolt.position.set(0.11, 0, 0);
      cuff.add(cMain, cRim, cBolt);
      cuff.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });

      const weight = new THREE.Group();
      const wBall = new THREE.Mesh(ballGeo, iron);
      const wNeck = new THREE.Mesh(neckGeo, collar);
      wNeck.position.set(0, 0.21, 0);
      const wLoop = new THREE.Mesh(loopGeo, collar);
      wLoop.position.set(0, 0.27, 0);
      const wBand = new THREE.Mesh(cuffRim, bolt);
      wBand.scale.set(1.98, 1.98, 0.7);
      weight.add(wBall, wNeck, wLoop, wBand);
      weight.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });

      const chain = new Strand(10, 0.075, 0.082, iron);
      const pts = Array.from({ length: 10 }, () => new THREE.Vector3());
      this.group.add(cuff, weight, chain.mesh);
      this.limbs.push({
        dxFront: dxF, dyFront: dyF, dxSide: dxS, dySide: dyS,
        isWrist, sideSign, cuff, weight, chain, pts,
      });
    }
  }

  pose(s: ShacklesPose) {
    this.group.visible = s.visible;
    if (!s.visible) return;

    const k = 0.22 + 0.88 * clamp01(s.level);
    const sc = s.scale ?? 1;
    const wRad = 0.22 * k;
    const bounce = s.dropU > 0 ? Math.abs(Math.sin(s.dropU * Math.PI * 2.5)) * (1 - s.dropU) * 0.22 : 0;
    const rx = s.right ? s.right[0] : 1;
    const rz = s.right ? s.right[2] : 0;
    const mSign = s.side && s.mirror ? -1 : 1;

    this.limbs.forEach((L, idx) => {
      let dx = (s.side ? L.dxSide : L.dxFront) * sc * mSign;
      let dy = (s.side ? L.dySide : L.dyFront) * sc;
      if (!s.side && s.arms === "hold" && L.isWrist) { dx *= 0.25; dy = 0.88 * sc; }
      if (!s.side && s.arms === "sit" && L.isWrist) { dx *= 0.92; dy = 0.50 * sc; }
      if (!s.side && s.arms === "fall") { dx *= 1.5; dy = (L.isWrist ? 0.82 : 0.14) * sc; }

      const ax = s.pos[0] + rx * dx;
      const ay = s.pos[1] + dy;
      const az = s.pos[2] + rz * dx;

      const dropEase = clamp01(s.dropU * 1.45);
      const dropSpread = (L.isWrist ? 0.52 : 0.34) * dropEase * L.sideSign;
      const cx = ax + rx * dropSpread;
      const cy = ay * (1 - dropEase * dropEase) + (0.06 * k + bounce) * dropEase;
      const cz = az + rz * dropSpread + (idx % 2 ? 0.18 : -0.14) * dropEase;

      L.cuff.visible = s.dropU > 0.02;
      L.cuff.position.set(cx, cy, cz);
      L.cuff.scale.setScalar(0.58 + 0.45 * k);
      L.cuff.rotation.set(dropEase * 1.15, idx * 0.7, dropEase * 0.55 * L.sideSign);

      const wx = s.pos[0] + rx * (L.sideSign * (0.34 + 0.38 * k)) - (s.side ? 0.35 * mSign : 0);
      const wy = wRad + bounce * 0.7;
      const wz = s.pos[2] + rz * (L.sideSign * (0.34 + 0.38 * k)) + (idx % 2 ? 0.26 : -0.22);
      L.weight.position.set(wx, wy, wz);
      L.weight.scale.setScalar(k);
      L.weight.rotation.set(0, idx * 0.9, 0);

      // Rantai terhubung tepat ke puncak cincin bola besi (wy + 0.26*k) hingga pergelangan tangan/kaki
      const topY = wy + 0.26 * k;
      for (let i = 0; i < L.pts.length; i++) {
        const u = i / (L.pts.length - 1);
        const sag = 0.14 * Math.sin(Math.PI * u) * (1 - dropEase * 0.7);
        L.pts[i].set(
          cx + (wx - cx) * u,
          Math.max(0.03, cy + (topY - cy) * u - sag),
          cz + (wz - cz) * u,
        );
      }
      L.chain.set(L.pts);
    });
  }
}

export class FinishTape {
  group = new THREE.Group();
  private leftHalf: THREE.Mesh;
  private rightHalf: THREE.Mesh;

  constructor(private x: number, private spanZ: number, private y = 1.12) {
    const mat = lam("tapeWhite", () => ({ color: "#f6f2e6", side: THREE.DoubleSide }));
    const half = spanZ / 2;
    this.leftHalf = new THREE.Mesh(new THREE.PlaneGeometry(half, 0.14).translate(half / 2, 0, 0), mat);
    this.rightHalf = new THREE.Mesh(new THREE.PlaneGeometry(half, 0.14).translate(half / 2, 0, 0), mat);
    this.leftHalf.rotation.y = -Math.PI / 2;
    this.rightHalf.rotation.y = Math.PI / 2;
    this.group.add(this.leftHalf, this.rightHalf);
  }

  pose(brokenU: number) {
    const u = clamp01(brokenU);
    if (u >= 0.9) { this.leftHalf.visible = this.rightHalf.visible = false; return; }
    this.leftHalf.visible = this.rightHalf.visible = true;
    const h = this.spanZ / 2;
    this.leftHalf.position.set(this.x + u * 0.4, this.y - u * 0.4, -h);
    this.leftHalf.scale.set(1 - u, 1, 1);
    this.rightHalf.position.set(this.x + u * 0.4, this.y - u * 0.4, h);
    this.rightHalf.scale.set(1 - u, 1, 1);
  }
}
