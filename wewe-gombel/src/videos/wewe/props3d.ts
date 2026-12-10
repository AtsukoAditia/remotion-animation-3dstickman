// Properti 3D beranimasi:
// 1. Jemuran Daster & Bangku Kayu (Shot 6 siluet Wewe Gombel -> Shot 7-9 plot twist Ibu menjemur daster!)
// 2. Ranting Patah 3D "KREK!" (Shot 4)
// 3. Sandal Jepit Hijau Nyangkut di Batu (Shot 5)
// 4. Bola Sepak Bima (di semak pada Shot 3 & 4)
import * as THREE from "three";
import { Batch, V, boxGeo, lam } from "./build";
import { ctex } from "./paint";
import { LINE_AT, ROCK_AT, TWIG_AT, KREK_T, SNAG_T, clamp01, smooth } from "./story";

const dasterBatikTex = () =>
  ctex("dasterBatik", 256, 384, (g) => {
    g.fillStyle = "#b83c3a";
    g.fillRect(0, 0, 256, 384);
    // Motif bunga batik krem lembut
    for (let y = 26; y < 370; y += 52) {
      for (let x = 28 + ((y / 52) % 2) * 26; x < 240; x += 54) {
        g.fillStyle = "#f4e2c2";
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2;
          g.beginPath();
          g.arc(x + Math.cos(a) * 10, y + Math.sin(a) * 10, 5.5, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = "#e8bc4c";
        g.beginPath();
        g.arc(x, y, 4.5, 0, Math.PI * 2);
        g.fill();
      }
    }
    // Jahitan lipatan halus
    g.fillStyle = "rgba(40, 12, 20, 0.14)";
    for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 10, 384);
  });

const soccerTex = () =>
  ctex("soccer3d", 256, 128, (g) => {
    g.fillStyle = "#f5f3ee";
    g.fillRect(0, 0, 256, 128);
    g.fillStyle = "#24222c";
    for (const [cx, cy] of [[42, 34], [128, 64], [214, 34], [85, 100], [175, 100], [42, 100]]) {
      g.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        const px = cx + Math.cos(a) * 15, py = cy + Math.sin(a) * 13;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.fill();
    }
  });

export class ClotheslineProp {
  group = new THREE.Group();
  private clothMesh: THREE.Mesh;
  private clothGeo: THREE.PlaneGeometry;
  private basePos: Float32Array;
  private silhouetteMat: THREE.MeshLambertMaterial;
  private batikMat: THREE.MeshLambertMaterial;
  private nightShadow: THREE.Mesh;

  constructor() {
    const b = new Batch();
    const [lx, , lz] = LINE_AT;
    const postM = lam("linePost", () => ({ color: "#6b472d" }));
    const ropeM = lam("lineRope", () => ({ color: "#e4d8c0" }));
    // Dua tiang jemuran kayu tinggi (2.75 m) & tali melintang
    for (const px of [lx - 1.25, lx + 1.25]) {
      b.add(new THREE.CylinderGeometry(0.055, 0.075, 2.75, 8).translate(px, 1.375, lz), postM);
    }
    b.add(new THREE.CylinderGeometry(0.016, 0.016, 2.55, 6).rotateZ(Math.PI / 2).translate(lx, 2.58, lz), ropeM);
    // Bangku kayu kecil tempat Ibu berdiri
    const stoolM = lam("stoolWood", () => ({ color: "#9c683d" }));
    b.add(boxGeo(V(lx - 0.56, 0.36, lz + 0.1), V(lx + 0.04, 0.43, lz + 0.55)), stoolM);
    for (const sx of [lx - 0.5, lx - 0.04]) for (const sz of [lz + 0.16, lz + 0.49]) {
      b.add(boxGeo(V(sx - 0.035, 0, sz - 0.035), V(sx + 0.035, 0.37, sz + 0.035)), postM);
    }
    b.build(this.group);

    // Kain daster panjang tergantung di tali jemuran (berkibar di angin malam seperti rambut/jubah Wewe Gombel!)
    this.clothGeo = new THREE.PlaneGeometry(0.95, 1.62, 12, 16);
    this.clothGeo.translate(0, -0.81, 0); // tepi atas di y = 0
    this.basePos = new Float32Array((this.clothGeo.attributes.position as THREE.BufferAttribute).array);
    this.batikMat = lam("dasterCloth", () => ({ map: dasterBatikTex(), side: THREE.DoubleSide }));
    this.silhouetteMat = new THREE.MeshLambertMaterial({ color: "#191529", emissive: "#0a0814", side: THREE.DoubleSide });
    this.clothMesh = new THREE.Mesh(this.clothGeo, this.batikMat);
    this.clothMesh.position.set(lx + 0.25, 2.58, lz);
    this.clothMesh.castShadow = true;
    this.clothMesh.receiveShadow = true;
    this.group.add(this.clothMesh);

    // Bayangan panjang horor di jalan saat Shot 6
    this.nightShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 1.45),
      new THREE.MeshBasicMaterial({ color: "#0b0d1f", transparent: true, opacity: 0.55, depthWrite: false }),
    );
    this.nightShadow.rotation.x = -Math.PI / 2;
    this.nightShadow.rotation.z = -0.18;
    this.nightShadow.position.set(lx + 3.1, 0.025, lz + 0.55);
    this.group.add(this.nightShadow);
  }

  pose(t: number, isNightSilhouette: boolean) {
    this.clothMesh.material = isNightSilhouette ? this.silhouetteMat : this.batikMat;
    this.clothMesh.rotation.y = isNightSilhouette ? Math.PI * 0.45 : 0.1;
    this.nightShadow.visible = isNightSilhouette;
    const p = this.clothGeo.attributes.position as THREE.BufferAttribute;
    const wind = isNightSilhouette ? 1.0 : 0.35;
    for (let i = 0; i < p.count; i++) {
      const bx = this.basePos[i * 3], by = this.basePos[i * 3 + 1];
      const u = Math.min(1, -by / 1.62); // 0 di atas -> 1 di ujung bawah
      // Siluet gaun/daster: bahu sempit dengan lengan/rumbai melebar di tengah lalu berkibar di bawah
      const shoulder = u < 0.14 ? 0.56 + 2.2 * u : 0.88 + 0.22 * u + 0.14 * Math.sin(u * Math.PI * 2.5);
      const hairStrand = isNightSilhouette && Math.abs(bx) > 0.32 ? 0.16 * Math.sin(t * 5.2 + u * 5) : 0;
      const flutter = wind * (0.18 * u * Math.sin(t * 4.2 + by * 2.8 + bx * 3.1) + 0.08 * u * u * Math.cos(t * 6.5 + bx * 4));
      p.setXYZ(i, bx * shoulder + hairStrand, by + 0.05 * Math.sin(bx * 8) * u * u, flutter);
    }
    p.needsUpdate = true;
    this.clothGeo.computeVertexNormals();
  }
}

export class TwigProp {
  group = new THREE.Group();
  private leftHalf = new THREE.Group();
  private rightHalf = new THREE.Group();

  constructor() {
    const bark = lam("twigWood", () => ({ color: "#6e4628" }));
    const m1 = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.044, 0.55, 7).rotateZ(Math.PI / 2), bark);
    m1.position.set(-0.27, 0.02, 0);
    m1.castShadow = true;
    const m2 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.038, 0.52, 7).rotateZ(Math.PI / 2), bark);
    m2.position.set(0.26, 0.02, 0);
    m2.castShadow = true;
    // Ranting cabang kecil
    const sub = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.24, 6).rotateZ(0.8), bark);
    sub.position.set(0.28, 0.04, 0.08);
    this.leftHalf.add(m1);
    this.rightHalf.add(m2, sub);
    this.group.add(this.leftHalf, this.rightHalf);
    this.group.position.set(...TWIG_AT);
    this.group.rotation.y = 0.35;
  }

  pose(t: number) {
    if (t < KREK_T) {
      this.leftHalf.position.set(0, 0, 0);
      this.leftHalf.rotation.set(0, 0, 0);
      this.rightHalf.position.set(0, 0, 0);
      this.rightHalf.rotation.set(0, 0, 0);
      return;
    }
    const u = clamp01((t - KREK_T) / 0.28);
    const hop = Math.sin(Math.PI * u) * 0.16;
    const s = smooth(u);
    this.leftHalf.position.set(-0.08 * s, hop, 0.05 * s);
    this.leftHalf.rotation.set(0, 0.32 * s, -0.25 * (1 - u));
    this.rightHalf.position.set(0.09 * s, hop * 1.15, -0.04 * s);
    this.rightHalf.rotation.set(0, -0.38 * s, 0.28 * (1 - u));
  }
}

export class StuckSandalProp {
  group = new THREE.Group();
  constructor() {
    const sole = lam("sandalGreen", () => ({ color: "#39b552" }));
    const strap = lam("sandalStrap", () => ({ color: "#1e6e34" }));
    const body = new THREE.Group();
    body.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.036, 0.34), sole));
    body.add(new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.016, 6, 12, Math.PI).rotateY(Math.PI / 2), strap).translateY(0.02));
    body.position.set(ROCK_AT[0] + 0.14, ROCK_AT[1] + 0.09, ROCK_AT[2] + 0.08);
    body.rotation.set(-0.42, 0.55, 0.35);
    this.group.add(body);
  }
  pose(t: number) {
    this.group.visible = t >= SNAG_T;
  }
}

export class BushSoccerBall {
  mesh: THREE.Mesh;
  constructor() {
    this.mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 16, 12),
      lam("soccerBush", () => ({ map: soccerTex() })),
    );
    this.mesh.position.set(60.25, 0.17, 1.35);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
  }
}
