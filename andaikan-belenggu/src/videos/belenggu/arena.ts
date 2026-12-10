// Pembangun set 3D terpadu "Andaikan Belenggu 402 Kg" (versi kaya detail tanpa blur):
//   1. HOME (-120, 0): rumah keluarga dengan teras beratap, bangku kayu, meja perkakas & paron, sumur batu, kotak bunga,
//      lampu taman, pagar kayu, alas bayi, dan pepohonan rimbun.
//   2. SCHOOL (0, 0): lintasan lari 4 jalur + blok start + kerucut latihan, bak pasir lompat jauh, gawang rintangan,
//      tribun kayu + umbul-umbul warna, gedung sekolah bertingkat + sayap aula olahraga + menara jam, piala emas.
//   3. STADIUM (180, 0): stadion kejuaraan dunia 6 jalur, blok start, gerbang finish megah, podium emas,
//      tribun bertingkat + spanduk geometris, menara kaldron obor menyala, layar skor raksasa, 4 menara lampu stadion.
import * as THREE from "three";
import { Batch, V, lam, quad, boxGeo, tri, house, prop, Kit, Ray, setSight, roofMat } from "./build";
import { rng, ctex, rep, cobbleHD, grassHD, facadeHD, stoneHD, beam } from "./paint";
import { D0, HOME, STADIUM } from "./story";

const cylBetween = (a: THREE.Vector3, c: THREE.Vector3, rad: number) => {
  const g = new THREE.CylinderGeometry(rad, rad, a.distanceTo(c), 10);
  return g.applyMatrix4(
    new THREE.Matrix4().compose(
      a.clone().add(c).multiplyScalar(0.5),
      new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.clone().sub(a).normalize()),
      V(1, 1, 1),
    ),
  );
};

const trackTex = (lanes: number) =>
  ctex("track_" + lanes, 512, 512, (g, r) => {
    g.fillStyle = "#c4482c";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = r() < 0.5 ? "rgba(255,210,180,0.08)" : "rgba(95,25,18,0.1)";
      g.fillRect(r() * 512, r() * 512, 4 + r() * 8, 2 + r() * 4);
    }
    const step = 512 / lanes;
    g.fillStyle = "#f4efe2";
    for (let l = 0; l <= lanes; l++) {
      const y = Math.round(l * step);
      g.fillRect(0, Math.max(0, y - 4), 512, 8);
    }
  });

const sandTex = () =>
  ctex("sandHD", 512, 512, (g, r) => {
    g.fillStyle = "#e8cfa4";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 700; i++) {
      g.fillStyle = r() < 0.5 ? "rgba(180,145,95,0.2)" : "rgba(255,245,220,0.22)";
      g.beginPath();
      g.ellipse(r() * 512, r() * 512, 3 + r() * 10, 2 + r() * 6, r() * 3, 0, 7);
      g.fill();
    }
  });

const clockTex = () =>
  ctex("schoolClock", 256, 256, (g) => {
    g.fillStyle = "#f7f1e1";
    g.strokeStyle = "#221f2e";
    g.lineWidth = 12;
    g.beginPath();
    g.arc(128, 128, 112, 0, 7);
    g.fill();
    g.stroke();
    g.lineCap = "round";
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      g.lineWidth = 8;
      g.beginPath();
      g.moveTo(128 + 80 * Math.cos(a), 128 + 80 * Math.sin(a));
      g.lineTo(128 + 96 * Math.cos(a), 128 + 96 * Math.sin(a));
      g.stroke();
    }
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(128, 128);
    g.lineTo(128, 62);
    g.stroke();
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(128, 128);
    g.lineTo(176, 150);
    g.stroke();
  });

const bannerTex = (col: string, trim: string) =>
  ctex("ban2_" + col + trim, 128, 128, (g) => {
    g.fillStyle = col;
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = trim;
    g.beginPath();
    g.moveTo(0, 128);
    g.lineTo(128, 0);
    g.lineTo(128, 36);
    g.lineTo(36, 128);
    g.closePath();
    g.fill();
    g.beginPath();
    g.arc(64, 64, 14, 0, 7);
    g.fillStyle = "#f7f1e1";
    g.fill();
  });

const jumbotronTex = () =>
  ctex("jumboTex", 256, 128, (g) => {
    g.fillStyle = "#1d273b";
    g.fillRect(0, 0, 256, 128);
    g.strokeStyle = "#e8bc4c";
    g.lineWidth = 6;
    g.strokeRect(4, 4, 248, 120);
    const cols = ["#2f6fb5", "#e85d75", "#e8bc4c", "#52b869"];
    for (let i = 0; i < 4; i++) {
      g.fillStyle = cols[i];
      g.fillRect(26 + i * 54, 82 - i * 12, 34, 26 + i * 12);
    }
    g.fillStyle = "#ffe066";
    g.beginPath();
    g.arc(128, 34, 18, 0, 7);
    g.fill();
  });

export const buildArena = (root: THREE.Object3D, kit: Kit, rays: Ray[] = []) => {
  const b = new Batch(), r = rng(402);
  setSight(rays);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];

  // ---- Padang rumput utama ----
  const grass = lam("grassHD", () => ({ map: rep(grassHD(), 160, 120) }));
  b.add(quad(V(-380, D0 - 0.02, 260), V(420, D0 - 0.02, 260), V(420, D0 - 0.02, -260), V(-380, D0 - 0.02, -260)), grass);

  // =========================================================================
  // 1. ZONA HOME (-120, 0)
  // =========================================================================
  const cobble = lam("cobbleHD", () => ({ map: rep(cobbleHD(), 7, 5) }));
  const curb = lam("copeHD", () => ({ map: stoneHD("copeHD", ["#e6dccd", "#ddd3c3", "#ece4d6", "#d6cbba"], "#aea293") }));
  const wood = lam("woodCrate", () => ({ map: beam() }));
  const iron = lam("bollard", () => ({ color: "#3d414c" }));
  const whiteTrim = lam("whiteTrim", () => ({ color: "#f6f2e6" }));
  const gold = lam("goldTrophy", () => ({ color: "#e8bc4c" }));

  // Halaman batu di depan rumah keluarga + jalan setapak
  b.add(quad(V(HOME.x - 16, D0 + 0.01, 10), V(HOME.x + 16, D0 + 0.01, 10), V(HOME.x + 16, D0 + 0.01, -12), V(HOME.x - 16, D0 + 0.01, -12)), cobble);
  b.add(boxGeo(V(HOME.x - 16.3, D0, 9.8), V(HOME.x + 16.3, D0 + 0.14, 10.3), 2), curb);

  // Rumah utama + teras kayu beratap miring + deretan rumah desa
  house(b, HOME.x, -15.5, 0, 13, 8, 7.6, 3);
  b.add(boxGeo(V(HOME.x - 4.2, D0, -11.5), V(HOME.x + 4.2, D0 + 0.28, -9.6)), wood);
  for (const px of [HOME.x - 3.8, HOME.x - 1.5, HOME.x + 1.5, HOME.x + 3.8]) {
    b.add(boxGeo(V(px - 0.12, D0 + 0.28, -10.0), V(px + 0.12, D0 + 2.8, -9.75)), wood);
  }
  b.add(quad(V(HOME.x - 4.4, D0 + 2.7, -9.5), V(HOME.x + 4.4, D0 + 2.7, -9.5), V(HOME.x + 4.4, D0 + 3.6, -11.5), V(HOME.x - 4.4, D0 + 3.6, -11.5), 4, 1), roofMat("#c9775a"));

  house(b, HOME.x - 16, -18, 0.12, 9, 8, 7.2, 0);
  house(b, HOME.x + 15.5, -17.5, -0.1, 10, 8, 7.4, 4);
  house(b, HOME.x - 26, -6, Math.PI / 2, 9, 8, 7.0, 1);
  house(b, HOME.x + 26, -8, -Math.PI / 2, 9, 8, 7.2, 5);

  // Bangku teras, meja perkakas ayah & paron besi di latar, sumur batu, kotak bunga
  b.add(boxGeo(V(HOME.x + 4.8, D0, -7.2), V(HOME.x + 7.0, D0 + 0.5, -6.3)), wood);
  b.add(boxGeo(V(HOME.x + 4.8, D0 + 0.5, -7.2), V(HOME.x + 7.0, D0 + 1.05, -7.05)), wood);
  // Meja perkakas + paron besi di pojok halaman (x = -114, z = -6.8)
  b.add(boxGeo(V(HOME.x + 5.2, D0, -4.6), V(HOME.x + 7.2, D0 + 0.75, -3.7)), wood);
  b.add(boxGeo(V(HOME.x + 5.8, D0 + 0.75, -4.3), V(HOME.x + 6.6, D0 + 1.05, -3.9)), iron);
  // Sumur batu kecil di sisi kiri halaman (x = -126.5, z = -6.5)
  b.add(new THREE.CylinderGeometry(0.95, 1.05, 0.85, 14).translate(0, 0.42, 0), curb, new THREE.Matrix4().makeTranslation(HOME.x - 6.5, D0, -6.5));
  b.add(boxGeo(V(HOME.x - 7.3, D0 + 0.85, -6.6), V(HOME.x - 7.15, D0 + 2.1, -6.4)), wood);
  b.add(boxGeo(V(HOME.x - 5.85, D0 + 0.85, -6.6), V(HOME.x - 5.7, D0 + 2.1, -6.4)), wood);
  b.add(quad(V(HOME.x - 7.5, D0 + 2.0, -5.8), V(HOME.x - 5.5, D0 + 2.0, -5.8), V(HOME.x - 5.5, D0 + 2.55, -6.5), V(HOME.x - 7.5, D0 + 2.55, -6.5), 2, 1), roofMat("#b8644f"));

  // Kotak bunga warna-warni & pagar kayu halaman
  const flowerCols = ["#e85d75", "#f2c445", "#52b869"];
  for (const fx of [HOME.x - 5.2, HOME.x - 2.8, HOME.x + 2.8, HOME.x + 5.2]) {
    b.add(boxGeo(V(fx - 0.9, D0, -10.8), V(fx + 0.9, D0 + 0.45, -10.2)), wood);
    for (let k = 0; k < 3; k++) {
      b.add(new THREE.SphereGeometry(0.24, 10, 8), lam("fl_" + k, () => ({ color: flowerCols[k] })), new THREE.Matrix4().makeTranslation(fx - 0.5 + k * 0.5, D0 + 0.55, -10.5));
    }
  }
  for (let x = HOME.x - 14; x <= HOME.x - 8; x += 3.0) prop(b, kit, "hedge", x, D0, -9.8, 1.4);
  for (let x = HOME.x + 8; x <= HOME.x + 14; x += 3.0) prop(b, kit, "hedge", x, D0, -9.8, 1.4);
  prop(b, kit, "lantern", HOME.x - 4.8, D0, -8.8, 2.8);
  prop(b, kit, "lantern", HOME.x + 4.8, D0, -8.8, 2.8);
  for (const [x, z, h] of [[-134, -8, 9], [-106, -9, 9.5], [-131, 4, 7.5], [-108, 6, 8.2], [-124, -26, 11], [-114, -27, 10.5]] as const) {
    prop(b, kit, pick(["tree_oak", "tree_detailed", "tree_fat"]), x, D0, z, h, Math.abs(x));
  }

  // =========================================================================
  // 2. ZONA SCHOOL (0, 0)
  // =========================================================================
  const track4 = lam("track4", () => ({ map: rep(trackTex(4), 18, 1) }));
  const sand = lam("sandHD", () => ({ map: rep(sandTex(), 4, 2) }));

  // Lintasan lari 4 jalur (z = -4 .. 4, x = -36 .. 36)
  b.add(quad(V(-36, D0 + 0.02, 4), V(36, D0 + 0.02, 4), V(36, D0 + 0.02, -4), V(-36, D0 + 0.02, -4)), track4);
  b.add(quad(V(-12.15, D0 + 0.03, 4), V(-11.85, D0 + 0.03, 4), V(-11.85, D0 + 0.03, -4), V(-12.15, D0 + 0.03, -4)), whiteTrim);
  b.add(quad(V(17.85, D0 + 0.03, 4), V(18.15, D0 + 0.03, 4), V(18.15, D0 + 0.03, -4), V(17.85, D0 + 0.03, -4)), whiteTrim);
  // Tiang garis finish & umbul-umbul sekolah
  b.add(new THREE.CylinderGeometry(0.11, 0.13, 2.5, 10).translate(0, 1.25, 0), whiteTrim, new THREE.Matrix4().makeTranslation(18, D0, -4.3));
  // Blok start & kerucut latihan pinggir lintasan
  const coneM = lam("coneOrange", () => ({ color: "#e87832" }));
  for (const lz of [-3, -1, 1, 3]) {
    b.add(boxGeo(V(-12.4, D0 + 0.03, lz - 0.18), V(-12.05, D0 + 0.2, lz + 0.18)), iron);
  }
  for (let cx = -16; cx <= 16; cx += 8) {
    b.add(new THREE.ConeGeometry(0.22, 0.48, 10).translate(0, 0.24, 0), coneM, new THREE.Matrix4().makeTranslation(cx, D0, -4.45));
  }

  // Bak pasir lompat jauh
  b.add(boxGeo(V(-5.7, D0, 4.7), V(3.7, D0 + 0.18, 8.5)), wood);
  b.add(quad(V(-5.5, D0 + 0.19, 8.3), V(3.5, D0 + 0.19, 8.3), V(3.5, D0 + 0.19, 4.9), V(-5.5, D0 + 0.19, 4.9)), sand);
  b.add(boxGeo(V(-2.4, D0 + 0.02, 4.8), V(-2.0, D0 + 0.12, 8.4)), whiteTrim);

  // Rintangan gawang lari di latar jalur atas (z = -3)
  for (const hx of [-6, 4, 12]) {
    b.add(boxGeo(V(hx - 0.05, D0, -3.7), V(hx + 0.05, D0 + 0.85, -3.6)), whiteTrim);
    b.add(boxGeo(V(hx - 0.05, D0, -2.4), V(hx + 0.05, D0 + 0.85, -2.3)), whiteTrim);
    b.add(boxGeo(V(hx - 0.06, D0 + 0.72, -3.75), V(hx + 0.06, D0 + 0.88, -2.25)), gold);
  }

  // Tribun kayu + tiang bendera umbul-umbul di belakang tribun
  for (let tier = 0; tier < 3; tier++) {
    b.add(boxGeo(V(-14, D0 + tier * 0.45, -7.0 - tier * 0.9), V(14, D0 + 0.35 + tier * 0.45, -6.3 - tier * 0.9)), wood);
  }
  const penCols = ["#e85d75", "#3fb0c9", "#f2c14e", "#6bbf59"];
  for (let px = -12; px <= 12; px += 4) {
    b.add(new THREE.CylinderGeometry(0.05, 0.06, 3.4, 8).translate(0, 1.7, 0), whiteTrim, new THREE.Matrix4().makeTranslation(px, D0, -9.8));
    b.add(tri(V(px, D0 + 3.3, -9.8), V(px + 0.85, D0 + 2.95, -9.8), V(px, D0 + 2.6, -9.8)), lam("pen_" + (Math.abs(px) % 4), () => ({ color: penCols[Math.abs(px) % 4], side: THREE.DoubleSide })));
  }

  // Piala emas sekolah di atas podium piala (x = 4.5, z = -4.8)
  b.add(boxGeo(V(3.8, D0, -5.2), V(5.2, D0 + 0.9, -4.4)), wood);
  b.add(new THREE.CylinderGeometry(0.14, 0.22, 0.25, 12).translate(0, 1.02, 0), gold, new THREE.Matrix4().makeTranslation(4.5, D0, -4.8));
  b.add(new THREE.CylinderGeometry(0.28, 0.12, 0.42, 14).translate(0, 1.35, 0), gold, new THREE.Matrix4().makeTranslation(4.5, D0, -4.8));

  // Gedung sekolah bertingkat + sayap aula + menara jam
  const schWall = lam("schWall", () => ({ map: facadeHD("schWall", 28, 10, { wall: "#ecdab2", shutter: "#2f4f9a", door: true }) }));
  const schWing = lam("schWing", () => ({ map: facadeHD("schWing", 12, 8, { wall: "#e2c49a", shutter: "#c4482c" }) }));
  const schBrick = lam("schSide", () => ({ color: "#d8a95f" }));
  const schRoof = roofMat("#c4482c");
  b.add(quad(V(-16, D0, -19), V(16, D0, -19), V(16, D0 + 10, -19), V(-16, D0 + 10, -19)), schWall);
  b.add(boxGeo(V(-16, D0, -29), V(16, D0 + 9.9, -19.05)), schBrick);
  b.add(quad(V(-16.5, D0 + 9.8, -18.6), V(16.5, D0 + 9.8, -18.6), V(16.5, D0 + 14.5, -24), V(-16.5, D0 + 14.5, -24), 8, 2), schRoof);
  b.add(quad(V(16.5, D0 + 9.8, -29.4), V(-16.5, D0 + 9.8, -29.4), V(-16.5, D0 + 14.5, -24), V(16.5, D0 + 14.5, -24), 8, 2), schRoof);
  // Sayap kiri & kanan aula sekolah
  for (const wx of [-22, 22]) {
    b.add(boxGeo(V(wx - 5.5, D0, -27), V(wx + 5.5, D0 + 8, -19)), schBrick);
    b.add(quad(V(wx - 5.5, D0, -18.95), V(wx + 5.5, D0, -18.95), V(wx + 5.5, D0 + 8, -18.95), V(wx - 5.5, D0 + 8, -18.95)), schWing);
    b.add(quad(V(wx - 5.8, D0 + 7.9, -18.6), V(wx + 5.8, D0 + 7.9, -18.6), V(wx + 5.8, D0 + 11.2, -23), V(wx - 5.8, D0 + 11.2, -23), 4, 1), schRoof);
  }
  b.add(boxGeo(V(-3, D0 + 10, -26), V(3, D0 + 18, -21), 2), schBrick);
  b.add(new THREE.ConeGeometry(4.6, 5.5, 4).rotateY(Math.PI / 4), schRoof, new THREE.Matrix4().makeTranslation(0, D0 + 20.6, -23.5));
  b.add(new THREE.CircleGeometry(1.5, 24), lam("schClock", () => ({ map: clockTex() })), new THREE.Matrix4().makeTranslation(0, D0 + 14.8, -20.9));

  // Gerbang keluar lapangan (Shot 9)
  b.add(boxGeo(V(-27.4, D0, -4.8), V(-26.6, D0 + 5.2, -4.0)), lam("gateBrick", () => ({ color: "#b36d38" })));
  b.add(boxGeo(V(-27.4, D0 + 4.4, -4.6), V(-26.6, D0 + 5.2, 4.4)), lam("gateTop", () => ({ color: "#2f4f9a" })));

  for (let hx = -20; hx <= 24; hx += 4) prop(b, kit, "hedge", hx, D0, -11.5, 1.3);
  for (const [x, z, h] of [[-24, -14, 10], [22, -14, 11], [-30, -20, 12], [28, -22, 11.5], [-18, -24, 10.5], [19, -25, 10], [-14, 12, 8.5], [16, 12, 9]] as const) {
    prop(b, kit, pick(["tree_oak", "tree-high-round", "tree_detailed"]), x, D0, z, h, Math.abs(x + z));
  }

  // =========================================================================
  // 3. ZONA STADIUM (180, 0)
  // =========================================================================
  const track6 = lam("track6", () => ({ map: rep(trackTex(6), 24, 1) }));
  const apron = lam("stadApron", () => ({ map: stoneHD("stadApron", ["#dcd4c6", "#d2c9b9", "#e5ddd0", "#c8bfb0"], "#a49a8b") }));
  const standWall = lam("standWall", () => ({ color: "#d6cab6" }));
  const seatBlue = lam("seatBlue", () => ({ color: "#2f4f9a" }));
  const seatRed = lam("seatRed", () => ({ color: "#c4482c" }));
  const archSteel = lam("archSteel", () => ({ color: "#3d4454" }));
  const bannerGold = lam("bannerGold", () => ({ map: bannerTex("#2c4a5e", "#e8bc4c"), side: THREE.DoubleSide }));
  const bannerRed = lam("bannerRed", () => ({ map: bannerTex("#c4482c", "#e8bc4c"), side: THREE.DoubleSide }));

  // Apron & 6-jalur lintasan kejuaraan dunia
  b.add(quad(V(124, D0 + 0.01, 16), V(236, D0 + 0.01, 16), V(236, D0 + 0.01, -10), V(124, D0 + 0.01, -10)), apron);
  b.add(quad(V(128, D0 + 0.03, 6), V(232, D0 + 0.03, 6), V(232, D0 + 0.03, -6), V(128, D0 + 0.03, -6)), track6);
  b.add(quad(V(151.85, D0 + 0.04, 6), V(152.15, D0 + 0.04, 6), V(152.15, D0 + 0.04, -6), V(151.85, D0 + 0.04, -6)), whiteTrim);
  b.add(quad(V(203.8, D0 + 0.04, 6), V(204.2, D0 + 0.04, 6), V(204.2, D0 + 0.04, -6), V(203.8, D0 + 0.04, -6)), whiteTrim);

  for (const lz of [-3, -1, 1, 3, 5]) {
    b.add(boxGeo(V(151.35, D0 + 0.03, lz - 0.22), V(151.85, D0 + 0.24, lz + 0.22)), archSteel);
  }

  // Gerbang Finish Megah (x=204: tiang utara z=-6.6, tiang selatan z=+12.5 bebas jalur kamera)
  b.add(boxGeo(V(203.5, D0, -7.2), V(204.5, D0 + 7.2, -6.2)), archSteel);
  b.add(boxGeo(V(203.5, D0, 12.2), V(204.5, D0 + 7.2, 13.2)), archSteel);
  b.add(boxGeo(V(203.3, D0 + 6.4, -7.4), V(204.7, D0 + 7.8, 13.4)), seatBlue);
  b.add(boxGeo(V(203.2, D0 + 6.9, -7.5), V(204.8, D0 + 7.3, 13.5)), gold);

  // Podium Juara 3-Tingkat (x = 211..217, z = -1.0)
  const silver = lam("silverPod", () => ({ color: "#cfd6e0" }));
  const bronze = lam("bronzePod", () => ({ color: "#b36d38" }));
  b.add(boxGeo(V(213.1, D0, -2.0), V(214.9, D0 + 1.25, 0.0)), whiteTrim);
  b.add(boxGeo(V(213.05, D0 + 1.15, -2.05), V(214.95, D0 + 1.27, 0.05)), gold);
  b.add(boxGeo(V(211.1, D0, -2.0), V(212.9, D0 + 0.80, 0.0)), whiteTrim);
  b.add(boxGeo(V(211.05, D0 + 0.72, -2.05), V(212.95, D0 + 0.82, 0.05)), silver);
  b.add(boxGeo(V(215.1, D0, -2.0), V(216.9, D0 + 0.55, 0.0)), whiteTrim);
  b.add(boxGeo(V(215.05, D0 + 0.47, -2.05), V(216.95, D0 + 0.57, 0.05)), bronze);

  // Tribun Stadion Utara bertingkat + Layar Skor Raksasa + Menara Obor Kaldron
  for (let tier = 0; tier < 6; tier++) {
    const z0 = -9.5 - tier * 2.2;
    const h = 1.2 + tier * 1.1;
    b.add(boxGeo(V(132, D0, z0 - 2.1), V(228, D0 + h, z0)), standWall);
    b.add(boxGeo(V(132, D0 + h, z0 - 1.9), V(228, D0 + h + 0.25, z0 - 0.1)), tier % 2 ? seatRed : seatBlue);
  }
  b.add(boxGeo(V(131, D0, -25), V(229, D0 + 11.5, -22.8)), standWall);
  b.add(quad(V(130, D0 + 11.5, -24), V(230, D0 + 11.5, -24), V(230, D0 + 13.5, -14), V(130, D0 + 13.5, -14)), archSteel);

  for (let x = 138; x <= 222; x += 12) {
    b.add(quad(V(x - 3.2, D0 + 8.6, -22.6), V(x + 3.2, D0 + 8.6, -22.6), V(x + 3.2, D0 + 11.1, -22.6), V(x - 3.2, D0 + 11.1, -22.6)), x % 24 ? bannerGold : bannerRed);
    b.add(new THREE.CylinderGeometry(0.08, 0.08, 3.6, 8).translate(0, 15.1, 0), archSteel, new THREE.Matrix4().makeTranslation(x, D0, -19));
    b.add(quad(V(x, D0 + 14.6, -19), V(x + 2.4, D0 + 14.9, -19), V(x + 2.4, D0 + 16.2, -19), V(x, D0 + 15.9, -19)), x % 24 ? bannerRed : bannerGold);
  }

  // Layar Jumbotron Stadion di atas tribun tengah (x = 180, z = -23.5)
  b.add(boxGeo(V(172, D0 + 13.5, -24.4), V(188, D0 + 21.8, -23.4)), archSteel);
  b.add(quad(V(172.6, D0 + 14.1, -23.3), V(187.4, D0 + 14.1, -23.3), V(187.4, D0 + 21.2, -23.3), V(172.6, D0 + 21.2, -23.3)), lam("jumbo", () => ({ map: jumbotronTex() })));

  // Menara Obor Kejuaraan Dunia (Cauldron, x = 209, z = -24.5) dengan api bercahaya
  b.add(new THREE.CylinderGeometry(0.8, 1.4, 16, 12).translate(0, 8, 0), standWall, new THREE.Matrix4().makeTranslation(209, D0, -24.5));
  b.add(new THREE.CylinderGeometry(2.1, 0.9, 1.8, 14).translate(0, 16.8, 0), gold, new THREE.Matrix4().makeTranslation(209, D0, -24.5));
  const flameM = lam("cauldronFlame", () => ({ color: "#ffae38", emissive: new THREE.Color("#ff8822"), emissiveIntensity: 1.3 }));
  b.add(new THREE.ConeGeometry(1.3, 3.2, 12).translate(0, 19.0, 0), flameM, new THREE.Matrix4().makeTranslation(209, D0, -24.5));

  for (const sx of [121, 234]) {
    for (let tier = 0; tier < 4; tier++) {
      const x0 = sx === 121 ? sx - tier * 2.2 : sx + tier * 2.2;
      b.add(boxGeo(V(x0 - 1.1, D0, -18), V(x0 + 1.1, D0 + 1.2 + tier * 1.1, 14)), standWall);
    }
  }

  const lampHead = lam("lampEmissive", () => ({ color: "#fff4d6", emissive: new THREE.Color("#ffdca0"), emissiveIntensity: 0.75 }));
  for (const lx of [132, 164, 196, 226]) {
    b.add(cylBetween(V(lx, D0, -25.5), V(lx, D0 + 22, -25.5), 0.45), archSteel);
    b.add(boxGeo(V(lx - 2.6, D0 + 21.5, -26.0), V(lx + 2.6, D0 + 23.6, -24.6)), archSteel);
    b.add(boxGeo(V(lx - 2.3, D0 + 21.8, -24.6), V(lx + 2.3, D0 + 23.3, -24.4)), lampHead);
  }

  // =========================================================================
  // 4. PERBUKITAN & POHON HORIZON
  // =========================================================================
  const hill = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const hm = [lam("hillA", () => ({ color: "#78b257" })), lam("hillB", () => ({ color: "#6aa24e" })), lam("rockA", () => ({ color: "#a89a86" }))];
  ([
    [-190, -140, 120, 26, 70, 0],
    [-60, -150, 140, 32, 80, 1],
    [70, -145, 130, 24, 75, 2],
    [195, -160, 160, 36, 85, 0],
    [300, -135, 110, 24, 70, 1],
    [-140, 160, 150, 24, 80, 1],
    [20, 170, 160, 28, 80, 0],
    [180, 175, 170, 30, 85, 1],
  ] as const).forEach(([x, z, sx, sy, sz, m]) => {
    b.add(hill, hm[m], new THREE.Matrix4().compose(V(x, D0 - 2, z), new THREE.Quaternion(), V(sx, sy, sz)));
  });

  for (let i = 0; i < 48; i++) {
    const x = -220 + i * 10.5 + r() * 4;
    const z = -42 - r() * 35;
    prop(b, kit, pick(["tree_oak", "tree_default", "tree_detailed", "tree_fat", "tree-high-round"]), x, D0, z, 9 + r() * 5, r() * 6);
  }
  for (let i = 0; i < 24; i++) {
    const x = -170 + i * 18 + r() * 6;
    const z = 44 + r() * 30;
    prop(b, kit, pick(["tree_oak", "tree_detailed", "tree_fat"]), x, D0, z, 8 + r() * 4, r() * 6);
  }

  b.build(root);
  setSight([]);
};
