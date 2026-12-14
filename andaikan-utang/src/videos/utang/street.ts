// Procedural 3D environments for "Andaikan Beban Utang Jadi Kalung Anjing":
// Bedroom (BED_POS), Shop Sidewalk (SHOP_POS), City Street (STREET_POS + ANCHOR_POS), Living Room (ROOM_POS).
import * as THREE from "three";
import { Batch, boxGeo, lam, V } from "./build";
import { BED_POS, SHOP_POS, STREET_POS, ANCHOR_POS, ROOM_POS } from "./story";

const mCol = (key: string, color: string) => lam(key, () => ({ color }));

const addTree = (b: Batch, x: number, z: number, s = 1) => {
  const trunk = mCol("treeTrunk", "#7b5035");
  const leaf = mCol("treeLeaf", "#59a84a");
  b.add(boxGeo(V(-0.14 * s, 0, -0.14 * s), V(0.14 * s, 1.5 * s, 0.14 * s)), trunk, new THREE.Matrix4().makeTranslation(x, 0, z));
  const c1 = new THREE.SphereGeometry(0.95 * s, 10, 8);
  b.add(c1, leaf, new THREE.Matrix4().makeTranslation(x, 2.1 * s, z));
  const c2 = new THREE.SphereGeometry(0.68 * s, 10, 8);
  b.add(c2, leaf, new THREE.Matrix4().makeTranslation(x + 0.45 * s, 2.55 * s, z - 0.2 * s));
};

const addLamp = (b: Batch, x: number, z: number) => {
  const pole = mCol("lampPole", "#2f343d");
  const glow = lam("lampGlow", () => ({ color: "#fff1b8", emissive: "#ffd56b", emissiveIntensity: 0.45 }));
  b.add(boxGeo(V(-0.07, 0, -0.07), V(0.07, 3.8, 0.07)), pole, new THREE.Matrix4().makeTranslation(x, 0, z));
  b.add(boxGeo(V(-0.22, 3.7, -0.22), V(0.22, 4.05, 0.22)), glow, new THREE.Matrix4().makeTranslation(x, 0, z));
};

const addBuilding = (b: Batch, x: number, z: number, w: number, h: number, d: number, wallCol: string, roofCol: string, id: number) => {
  const wall = mCol("bldW" + id, wallCol);
  const roof = mCol("bldR" + id, roofCol);
  const win = mCol("bldWin", "#bfe0f7");
  const trim = mCol("bldTrim", "#f5efe6");
  b.add(boxGeo(V(-w / 2, 0, -d), V(w / 2, h, 0)), wall, new THREE.Matrix4().makeTranslation(x, 0, z));
  b.add(boxGeo(V(-w / 2 - 0.18, h, -d - 0.18), V(w / 2 + 0.18, h + 0.35, 0.18)), roof, new THREE.Matrix4().makeTranslation(x, 0, z));
  // windows
  const cols = Math.max(2, Math.floor(w / 1.5));
  const rows = Math.max(1, Math.floor((h - 1.5) / 1.8));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const wx = x - w / 2 + (w / (cols + 1)) * (c + 1);
    const wy = 2.0 + r * 1.75;
    b.add(boxGeo(V(-0.36, -0.45, 0), V(0.36, 0.45, 0.06)), trim, new THREE.Matrix4().makeTranslation(wx, wy, z + 0.01));
    b.add(boxGeo(V(-0.28, -0.37, 0), V(0.28, 0.37, 0.08)), win, new THREE.Matrix4().makeTranslation(wx, wy, z + 0.02));
  }
};

export const buildSets = (parent: THREE.Object3D) => {
  const b = new Batch();

  // ---- Global ground plane (warm grass/earth horizon) ----
  b.add(boxGeo(V(-60, -0.25, -80), V(340, -0.02, 80)), mCol("groundBase", "#87b56b"));

  // ================= 1. BEDROOM (BED_POS) =================
  {
    const [ox, , oz] = BED_POS;
    const floor = mCol("bedFloor", "#d8ab7a");
    const wall = mCol("bedWall", "#f5e8d4");
    const wallSide = mCol("bedWallSide", "#ead8be");
    const frame = mCol("bedFrame", "#8a5638");
    const sheet = mCol("bedSheet", "#f8f6f2");
    const blanket = mCol("bedBlanket", "#4d7eb8");
    const pillow = mCol("bedPillow", "#ffffff");
    const winSky = lam("bedWinSky", () => ({ color: "#ffe7a8", emissive: "#ffd578", emissiveIntensity: 0.65 }));

    b.add(boxGeo(V(ox - 6, -0.01, oz - 5), V(ox + 6, 0.0, oz + 5)), floor);
    b.add(boxGeo(V(ox - 6, 0, oz - 3.6), V(ox + 6, 4.6, oz - 3.4)), wall);
    b.add(boxGeo(V(ox - 5.2, 0, oz - 3.6), V(ox - 5.0, 4.6, oz + 4)), wallSide);
    // window on back wall
    b.add(boxGeo(V(ox + 0.9, 1.5, oz - 3.42), V(ox + 3.1, 3.4, oz - 3.35)), frame);
    b.add(boxGeo(V(ox + 1.05, 1.65, oz - 3.38), V(ox + 2.95, 3.25, oz - 3.32)), winSky);
    // bed on left-center
    b.add(boxGeo(V(ox - 1.6, 0, oz - 2.3), V(ox + 1.2, 0.36, oz - 0.1)), frame);
    b.add(boxGeo(V(ox - 1.52, 0.36, oz - 2.22), V(ox + 1.12, 0.56, oz - 0.18)), sheet);
    b.add(boxGeo(V(ox - 1.54, 0.38, oz - 1.35), V(ox + 1.14, 0.6, oz - 0.15)), blanket);
    b.add(boxGeo(V(ox - 1.25, 0.56, oz - 2.1), V(ox - 0.25, 0.72, oz - 1.55)), pillow);
    // nightstand + alarm clock
    b.add(boxGeo(V(ox + 1.45, 0, oz - 2.2), V(ox + 2.25, 0.68, oz - 1.5)), frame);
    b.add(boxGeo(V(ox + 1.68, 0.68, oz - 2.0), V(ox + 2.02, 0.94, oz - 1.78)), mCol("alarmRed", "#d94545"));
  }

  // ================= 2. SHOP SIDEWALK (SHOP_POS) =================
  {
    const [ox, , oz] = SHOP_POS;
    const sidewalk = mCol("sidewalk", "#d5d0c8");
    const road = mCol("asphalt", "#484d56");
    b.add(boxGeo(V(ox - 14, -0.01, oz - 5), V(ox + 14, 0.0, oz + 2.6)), sidewalk);
    b.add(boxGeo(V(ox - 14, -0.08, oz + 2.6), V(ox + 14, -0.01, oz + 12)), road);
    // Shop facades with colorful awnings
    addBuilding(b, ox - 3.4, oz - 2.6, 5.2, 6.2, 3.8, "#f3cf9f", "#c95b4b", 10);
    addBuilding(b, ox + 2.6, oz - 2.6, 5.6, 6.8, 3.8, "#d4e4f7", "#486b99", 11);
    // Awnings
    b.add(boxGeo(V(ox - 5.6, 2.55, oz - 2.6), V(ox - 1.2, 2.85, oz - 1.3)), mCol("awn1", "#e05348"));
    b.add(boxGeo(V(ox + 0.1, 2.55, oz - 2.6), V(ox + 5.1, 2.85, oz - 1.3)), mCol("awn2", "#3b82c4"));
    // Shop display window & boxes
    b.add(boxGeo(V(ox + 0.6, 0.35, oz - 2.55), V(ox + 4.4, 2.25, oz - 2.48)), mCol("shopGlass", "#cde8f8"));
    b.add(boxGeo(V(ox + 1.0, 0.45, oz - 2.45), V(ox + 1.7, 0.95, oz - 1.95)), mCol("box1", "#f0b643"));
    b.add(boxGeo(V(ox + 2.0, 0.45, oz - 2.45), V(ox + 2.6, 1.1, oz - 1.95)), mCol("box2", "#e05a6d"));
    addLamp(b, ox - 0.4, oz - 1.8);
    addTree(b, ox - 6.8, oz - 1.9, 1.0);
  }

  // ================= 3 & 5. CITY STREET + ANCHOR STRETCH (STREET_POS .. ANCHOR_POS) =================
  {
    const x0 = STREET_POS[0] - 18;
    const x1 = ANCHOR_POS[0] + 18;
    const sidewalk = mCol("sidewalk", "#d5d0c8");
    const road = mCol("asphalt", "#484d56");
    const stripe = mCol("stripe", "#f4f2eb");

    b.add(boxGeo(V(x0, -0.01, -9), V(x1, 0.0, -2.5)), sidewalk);
    b.add(boxGeo(V(x0, -0.01, -2.5), V(x1, 0.0, 3.6)), road);
    b.add(boxGeo(V(x0, -0.01, 3.6), V(x1, 0.0, 9.5)), sidewalk);

    // dashed road lines
    for (let x = x0 + 2; x < x1 - 2; x += 4.2) {
      b.add(boxGeo(V(x, 0.002, 0.45), V(x + 2.0, 0.012, 0.68)), stripe);
    }
    // crosswalk at STREET_POS
    for (let z = -2.0; z <= 3.1; z += 0.85) {
      b.add(boxGeo(V(STREET_POS[0] - 1.4, 0.003, z), V(STREET_POS[0] + 1.4, 0.014, z + 0.48)), stripe);
    }

    const palette = [
      ["#f0d7b4", "#b85a47"],
      ["#cbdcf0", "#4b698c"],
      ["#e6c7c2", "#8e4949"],
      ["#d9e6c3", "#587a4a"],
      ["#f2e2ba", "#b5853b"],
    ];
    let idx = 0;
    for (let x = x0 + 4; x < x1 - 4; x += 6.8) {
      const [wc, rc] = palette[idx % palette.length];
      addBuilding(b, x, -4.4, 5.8, 6.2 + (idx % 3) * 1.4, 4.4, wc, rc, 20 + (idx % 5));
      if (idx % 2 === 0) addLamp(b, x - 2.6, -2.8);
      if (idx % 2 === 1) addTree(b, x + 2.4, -3.1, 0.95);
      idx++;
    }
  }

  // ================= 4. LIVING ROOM / TABLE (ROOM_POS) =================
  {
    const [ox, , oz] = ROOM_POS;
    const floor = mCol("roomFloor", "#e2cbb0");
    const wall = mCol("roomWall", "#f2ebe0");
    const wood = mCol("roomWood", "#8c5b3b");
    b.add(boxGeo(V(ox - 6, -0.01, oz - 5), V(ox + 6, 0.0, oz + 5)), floor);
    b.add(boxGeo(V(ox - 6, 0, oz - 3.4), V(ox + 6, 4.6, oz - 3.2)), wall);
    // wooden table on right
    b.add(boxGeo(V(ox - 0.1, 0.72, oz - 1.8), V(ox + 1.3, 0.82, oz - 0.7)), wood);
    for (const [lx, lz] of [[0.0, -1.7], [1.2, -1.7], [0.0, -0.8], [1.2, -0.8]]) {
      b.add(boxGeo(V(ox + lx - 0.05, 0, oz + lz - 0.05), V(ox + lx + 0.05, 0.72, oz + lz + 0.05)), wood);
    }
    // calendar on back wall
    b.add(boxGeo(V(ox + 0.9, 1.9, oz - 3.2), V(ox + 1.7, 2.7, oz - 3.12)), mCol("calWhite", "#ffffff"));
    b.add(boxGeo(V(ox + 0.9, 2.48, oz - 3.19), V(ox + 1.7, 2.7, oz - 3.1)), mCol("calRed", "#d94545"));
  }

  b.build(parent, true);
};
