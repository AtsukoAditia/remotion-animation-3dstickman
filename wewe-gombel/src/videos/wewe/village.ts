// Set dunia 3D kampung Indonesia terpadu:
//   1. HOME (x = 0): Rumah kampung beratap genteng, teras kayu, pot tanaman, pagar kayu, tiang lampu jalan, sumur batu.
//   2. ALLEY (x = 14..38): Gang kampung berbatu, pos ronda kayu + kentongan, deretan rumah warga, pohon pisang & tropis, batu jalan.
//   3. FIELD (x = 48..68): Lapangan tanah/rumput pinggir desa berbatasan dengan semak tropis lebat & pepohonan.
import * as THREE from "three";
import { Batch, V, Kit, Ray, boxGeo, quad, tri, lam, house, prop, setSight, roofMat } from "./build";
import { ctex, grassHD, cobbleHD, planksHD, stoneHD, rng } from "./paint";
import { D0, HOME, ALLEY, FIELD, ROCK_AT } from "./story";

const bananaTex = () =>
  ctex("bananaLeaf", 128, 256, (g) => {
    g.fillStyle = "#53a33b";
    g.fillRect(0, 0, 128, 256);
    g.fillStyle = "#6ec24f";
    g.fillRect(0, 0, 64, 256);
    g.strokeStyle = "#3b752a";
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(64, 0);
    g.lineTo(64, 256);
    g.stroke();
  });

/** Pohon pisang kartun khas kampung */
const addBananaCluster = (b: Batch, x: number, z: number, seed: number) => {
  const r = rng(seed);
  const trunk = lam("bananaTrunk", () => ({ color: "#6c8c3e" }));
  const leaf = lam("bananaLeaf", () => ({ map: bananaTex(), side: THREE.DoubleSide }));
  for (let k = 0; k < 2; k++) {
    const ox = (k - 0.5) * 0.45, oz = (r() - 0.5) * 0.35;
    const h = 2.1 + r() * 0.5;
    b.add(
      new THREE.CylinderGeometry(0.11, 0.16, h, 8).translate(0, h / 2, 0),
      trunk,
      new THREE.Matrix4().makeTranslation(x + ox, D0, z + oz),
    );
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + r() * 0.4;
      const m = new THREE.Matrix4()
        .makeTranslation(x + ox, D0 + h - 0.05, z + oz)
        .multiply(new THREE.Matrix4().makeRotationY(a))
        .multiply(new THREE.Matrix4().makeRotationX(0.65 + r() * 0.25))
        .multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.72));
      b.add(new THREE.PlaneGeometry(0.48, 1.35, 1, 3).rotateX(-Math.PI / 2), leaf, m);
    }
  }
};

/** Tiang lampu jalan kampung (struktur statis; bohlam & halo dibuat di props3d/world) */
const addLampPost = (b: Batch, x: number, z: number, h = 3.85) => {
  const pole = lam("lampPole", () => ({ color: "#3d4252" }));
  const cap = lam("lampCap", () => ({ color: "#2d3240" }));
  b.add(boxGeo(V(x - 0.16, D0, z - 0.16), V(x + 0.16, D0 + 0.24, z + 0.16)), pole);
  b.add(new THREE.CylinderGeometry(0.06, 0.085, h, 8).translate(0, h / 2, 0), pole, new THREE.Matrix4().makeTranslation(x, D0, z));
  const armDir = z < 0 ? 1 : -1;
  b.add(
    boxGeo(V(x - 0.05, D0 + h - 0.12, Math.min(z, z + armDir * 0.75)), V(x + 0.05, D0 + h, Math.max(z, z + armDir * 0.75))),
    pole,
  );
  b.add(new THREE.ConeGeometry(0.28, 0.18, 8).translate(x, D0 + h - 0.05, z + armDir * 0.68), cap);
};

export const buildVillage = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []) => {
  const b = new Batch();
  const r = rng(707);
  setSight(rays);

  // ---------------- 1. Tanah & Jalan Kampung ----------------
  const grassM = lam("vGrass", () => ({ map: grassHD() }));
  const dirtM = lam("vDirt", () => ({ color: "#c29c6b" }));
  const cobbleM = lam("vCobble", () => ({ map: cobbleHD() }));
  const plankM = lam("vPlank", () => ({ map: planksHD() }));
  const woodDark = lam("vWoodDark", () => ({ color: "#754b2f" }));
  const woodWarm = lam("vWoodWarm", () => ({ color: "#a46d43" }));
  const tileFloor = lam("vTile", () => ({ map: stoneHD("porchTile") }));

  // Hamparan dasar rumput luas agar tidak ada tepi kosong
  b.add(quad(V(-90, D0 - 0.02, 90), V(120, D0 - 0.02, 90), V(120, D0 - 0.02, -90), V(-90, D0 - 0.02, -90), 22, 18), grassM);

  // Halaman rumah Bima (x = -7..9, z = -2..7)
  b.add(boxGeo(V(-6.8, D0 - 0.01, -1.6), V(8.5, D0 + 0.015, 5.2), 3), dirtM);
  // Jalan setapak gang batu dari halaman rumah menuju gang (x = 5.5..46, z = -2.2..2.5)
  b.add(boxGeo(V(5.5, D0 - 0.005, -2.1), V(47.0, D0 + 0.02, 2.4), 3), cobbleM);
  // Batu tepi jalan gang (hanya sisi jauh agar tidak menghalangi kamera rendah)
  for (let x = 6; x < 46; x += 1.6) {
    b.add(boxGeo(V(x, D0, -2.25), V(x + 1.35, D0 + 0.1, -2.02), 1), lam("curb", () => ({ color: "#8e8880" })));
  }
  // Lapangan tanah tepi semak (x = 47..68, z = -8..8)
  b.add(boxGeo(V(47.0, D0 - 0.005, -5.5), V(68.0, D0 + 0.012, 5.5), 4), dirtM);

  // ---------------- 2. Rumah Bima & Teras (HOME x = 0) ----------------
  const wallCream = lam("bimaWall", () => ({ color: "#f1dfc0" }));
  const wallTrim = lam("bimaTrim", () => ({ color: "#8e5838" }));
  const shutterG = lam("bimaShut", () => ({ color: "#3d744a" }));
  const roofTerr = roofMat("#c95a3c");
  // Badan rumah utama (z = -7.6 .. -2.4, x = -4.2 .. 4.2)
  b.add(boxGeo(V(-4.2, D0, -7.6), V(4.2, D0 + 3.25, -2.4), 3), wallCream);
  b.add(boxGeo(V(-4.28, D0, -7.68), V(4.28, D0 + 0.42, -2.32), 2), lam("bimaPlinth", () => ({ map: stoneHD("bimaPlinth") })));
  // Atap limas/pelana genteng merah
  b.add(quad(V(-4.7, D0 + 3.1, -2.0), V(4.7, D0 + 3.1, -2.0), V(4.7, D0 + 5.1, -5.0), V(-4.7, D0 + 5.1, -5.0), 4, 2), roofTerr);
  b.add(quad(V(4.7, D0 + 3.1, -8.0), V(-4.7, D0 + 3.1, -8.0), V(-4.7, D0 + 5.1, -5.0), V(4.7, D0 + 5.1, -5.0), 4, 2), roofTerr);
  b.add(tri(V(-4.2, D0 + 3.25, -7.6), V(-4.2, D0 + 3.25, -2.4), V(-4.2, D0 + 5.1, -5.0)), wallCream);
  b.add(tri(V(4.2, D0 + 3.25, -2.4), V(4.2, D0 + 3.25, -7.6), V(4.2, D0 + 5.1, -5.0)), wallCream);

  // Teras depan rumah (z = -2.4 .. -0.35, x = -3.8 .. 3.8)
  b.add(boxGeo(V(-3.8, D0, -2.4), V(3.8, D0 + 0.24, -0.35), 2), tileFloor);
  // Atap kanopi teras miring ke depan
  b.add(quad(V(-4.2, D0 + 2.38, -0.15), V(4.2, D0 + 2.38, -0.15), V(4.2, D0 + 3.12, -2.45), V(-4.2, D0 + 3.12, -2.45), 3, 1.4), roofTerr);
  for (const px of [-3.5, -1.25, 1.25, 3.5]) {
    b.add(boxGeo(V(px - 0.1, D0 + 0.24, -0.55), V(px + 0.1, D0 + 2.42, -0.35)), woodDark);
  }
  // Pintu kayu & jendela berdaun hijau di dinding depan (-2.4)
  b.add(boxGeo(V(-0.62, D0 + 0.24, -2.42), V(0.62, D0 + 2.24, -2.28)), woodDark);
  b.add(boxGeo(V(-0.5, D0 + 0.34, -2.35), V(0.5, D0 + 2.16, -2.24)), woodWarm);
  for (const wx of [-2.4, 2.4]) {
    b.add(boxGeo(V(wx - 0.72, D0 + 1.0, -2.42), V(wx + 0.72, D0 + 2.1, -2.3)), wallTrim);
    b.add(boxGeo(V(wx - 0.62, D0 + 1.08, -2.36), V(wx + 0.62, D0 + 2.02, -2.24)), lam("winGlass", () => ({ color: "#e6b868" })));
    b.add(boxGeo(V(wx - 0.92, D0 + 1.02, -2.35), V(wx - 0.64, D0 + 2.08, -2.24)), shutterG);
    b.add(boxGeo(V(wx + 0.64, D0 + 1.02, -2.35), V(wx + 0.92, D0 + 2.08, -2.24)), shutterG);
  }
  // Pot tanaman di teras & halaman
  for (const [px, pz] of [[-2.9, -0.5], [2.9, -0.5], [-2.5, 2.3], [4.6, 2.3]] as const) {
    b.add(new THREE.CylinderGeometry(0.26, 0.19, 0.38, 10).translate(px, D0 + 0.42, pz), lam("potClay", () => ({ color: "#b85c3d" })));
    b.add(new THREE.SphereGeometry(0.32, 10, 8).translate(px, D0 + 0.72, pz), lam("potLeaf", () => ({ color: "#4e9a3d" })));
  }
  // Pagar kayu rendah halaman (terbuka lebar di depan teras agar tidak menghalangi kamera Shot 1)
  for (let x = -6.0; x <= 6.2; x += 0.65) {
    if (x > -2.1 && x < 4.5) continue;
    b.add(boxGeo(V(x - 0.06, D0, 3.05), V(x + 0.06, D0 + 0.88, 3.16)), plankM);
  }
  b.add(boxGeo(V(-6.1, D0 + 0.28, 3.08), V(-2.1, D0 + 0.4, 3.14)), woodWarm);
  b.add(boxGeo(V(-6.1, D0 + 0.68, 3.08), V(-2.1, D0 + 0.8, 3.14)), woodWarm);
  b.add(boxGeo(V(4.5, D0 + 0.28, 3.08), V(6.4, D0 + 0.4, 3.14)), woodWarm);
  b.add(boxGeo(V(4.5, D0 + 0.68, 3.08), V(6.4, D0 + 0.8, 3.14)), woodWarm);

  // ---------------- 3. Pos Ronda Kampung (ALLEY x = 27.5, z = -3.6) ----------------
  const rx = 27.5, rz = -3.7;
  b.add(boxGeo(V(rx - 1.5, D0, rz - 1.3), V(rx + 1.5, D0 + 0.22, rz + 1.3), 1), tileFloor);
  for (const [px, pz] of [[-1.3, -1.1], [1.3, -1.1], [-1.3, 1.1], [1.3, 1.1]]) {
    b.add(boxGeo(V(rx + px - 0.09, D0 + 0.22, rz + pz - 0.09), V(rx + px + 0.09, D0 + 2.35, rz + pz + 0.09)), woodDark);
  }
  b.add(boxGeo(V(rx - 1.25, D0 + 0.22, rz - 1.0), V(rx + 1.25, D0 + 0.56, rz - 0.2)), plankM); // bangku ronda
  b.add(boxGeo(V(rx - 1.35, D0 + 0.72, rz + 1.02), V(rx + 1.35, D0 + 0.86, rz + 1.14)), woodWarm); // palang depan
  // Atap pelana pos ronda
  b.add(quad(V(rx - 1.75, D0 + 2.25, rz + 1.45), V(rx + 1.75, D0 + 2.25, rz + 1.45), V(rx + 1.75, D0 + 3.15, rz), V(rx - 1.75, D0 + 3.15, rz), 2, 1), roofTerr);
  b.add(quad(V(rx + 1.75, D0 + 2.25, rz - 1.45), V(rx - 1.75, D0 + 2.25, rz - 1.45), V(rx - 1.75, D0 + 3.15, rz), V(rx + 1.75, D0 + 3.15, rz), 2, 1), roofTerr);
  b.add(tri(V(rx - 1.3, D0 + 2.35, rz - 1.1), V(rx - 1.3, D0 + 2.35, rz + 1.1), V(rx - 1.3, D0 + 3.15, rz)), woodWarm);
  b.add(tri(V(rx + 1.3, D0 + 2.35, rz + 1.1), V(rx + 1.3, D0 + 2.35, rz - 1.1), V(rx + 1.3, D0 + 3.15, rz)), woodWarm);
  // Kentongan bambu gantung di tiang pos ronda
  b.add(new THREE.CylinderGeometry(0.11, 0.12, 0.72, 10).translate(rx + 1.05, D0 + 1.65, rz + 1.12), lam("kentongan", () => ({ color: "#cfa158" })));

  // ---------------- 4. Batu Jalan Penahan Sandal (Shot 5) ----------------
  const [rkx, rky, rkz] = ROCK_AT;
  const rockM = lam("jaggedRock", () => ({ map: stoneHD("rockRoad") }));
  b.add(new THREE.DodecahedronGeometry(0.28, 0).scale(1.3, 0.82, 1.05).translate(rkx, rky + 0.14, rkz), rockM);
  b.add(new THREE.DodecahedronGeometry(0.16, 0).translate(rkx + 0.24, rky + 0.08, rkz + 0.12), rockM);

  // ---------------- 5. Rumah Tetangga, Tiang Lampu & Vegetasi Kampung ----------------
  // Rumah-rumah warga di sepanjang gang dan latar belakang (otomatis dilewati bila menghalangi kamera via sightLines)
  const houses: [number, number, number, number, number, number, number][] = [
    [-12.0, -5.5, 0, 7.0, 5.5, 3.2, 1],
    [13.5, -7.2, 0, 7.4, 5.8, 3.3, 4],
    [20.5, -7.8, 0, 7.0, 5.6, 3.2, 0],
    [35.5, -7.2, 0, 7.6, 5.8, 3.4, 5],
    [43.0, -7.4, 0, 7.2, 5.4, 3.2, 2],
    [15.0, 8.8, Math.PI, 7.4, 5.6, 3.3, 6],
    [27.0, 9.2, Math.PI, 7.6, 5.8, 3.4, 3],
    [39.0, 8.6, Math.PI, 7.2, 5.4, 3.2, 1],
    [-10.5, 11.5, Math.PI, 8.0, 6.0, 3.6, 7],
    [45.0, -14.0, 0, 8.0, 6.0, 3.6, 0],
  ];
  for (const [hx, hz, yaw, w, d, h, si] of houses) house(b, hx, hz, yaw, w, d, h, si);

  // Tiang lampu jalan (rumah/gang)
  addLampPost(b, -1.6, -0.35, 4.15);
  addLampPost(b, 16.5, -2.55, 3.85);
  addLampPost(b, 23.0, -2.55, 3.85);
  addLampPost(b, 33.5, -2.55, 3.85);

  // Semak-semak lebat di tepi lapangan FIELD (Shots 3 & 4)
  for (const [bx, bz, bh] of [
    [60.6, 1.3, 1.55], [61.8, 0.2, 1.85], [61.2, 2.5, 1.75], [62.8, 1.4, 2.05],
    [59.8, -0.7, 1.35], [62.2, -1.6, 1.7], [60.2, 3.4, 1.5], [58.0, -3.6, 1.4],
  ] as const) {
    prop(b, kit, "plant_bushLarge", bx, D0, bz, bh, bx * 0.7);
  }
  for (const [hx, hz] of [[63.5, -2.8], [63.5, 0.5], [63.5, 3.8]] as const) {
    prop(b, kit, "hedge", hx, D0, hz, 1.65);
  }

  // Pohon kampung & pohon pisang
  for (const [px, pz, h] of [
    [-7.5, -2.0, 6.5], [8.8, -4.5, 6.2], [11.5, 4.8, 5.8], [19.0, 4.6, 6.4],
    [32.5, -4.4, 6.0], [42.0, 4.8, 6.6], [49.5, -5.8, 7.2], [65.0, -4.5, 7.8],
    [65.5, 4.2, 7.4], [55.0, -7.2, 7.5],
  ] as const) {
    prop(b, kit, "tree_oak", px, D0, pz, h, px * 1.1);
  }
  addBananaCluster(b, -4.8, -1.4, 12);
  addBananaCluster(b, 22.8, -4.2, 34);
  addBananaCluster(b, 32.0, 3.8, 56);
  addBananaCluster(b, 53.5, -4.2, 78);

  // Bukit hijau kejauhan agar horizon penuh & hidup
  const hill = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const hm = [lam("vHillA", () => ({ color: "#6ba452" })), lam("vHillB", () => ({ color: "#588f44" }))];
  for (const [i, [x, z, sx, sy, sz]] of ([
    [-70, -140, 110, 26, 70], [40, -155, 130, 30, 80], [145, -110, 100, 24, 70],
    [-65, 145, 120, 25, 75], [55, 155, 135, 28, 75], [150, 95, 105, 24, 70],
  ] as const).entries()) {
    b.add(hill, hm[i % 2], new THREE.Matrix4().compose(V(x, D0 - 1.5, z), new THREE.Quaternion(), V(sx, sy, sz)));
  }

  // Semak kecil dekoratif sepanjang jalan
  for (let i = 0; i < 16; i++) {
    const x = 6 + r() * 44, z = (r() < 0.5 ? -1 : 1) * (2.9 + r() * 2.2);
    prop(b, kit, "plant_bush", x, D0, z, 0.65 + r() * 0.4, r() * 6);
  }

  b.build(root);
  setSight([]);
};
