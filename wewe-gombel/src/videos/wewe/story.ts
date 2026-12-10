// Timeline "Pulang Sebelum Magrib — Wewe Gombel" (9:16 vertikal full screen, 30 fps, 1715 frame = 57,17 dtk):
// 9 shot sinkron presisi ke voice/words.json (57,08 s + 0,09 s ekor).
// Zona 3D terpadu di sepanjang sumbu X: HOME (x=0, teras & jemuran), ALLEY (x=14..36, pos ronda & batu), FIELD (x=50..64, semak).
import { W as FW, H as FH } from "./format";
import { LightKey } from "./lights";

export const FPS = 30;
export const TOTAL = 1715; // 57.17 s (VO 57.08 s + 0.09 s ekor)
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;

// ---------------- lokasi zona ----------------
export const HOME = { x: 0, z: 0 };
export const ALLEY = { x: 26, z: 0 };
export const FIELD = { x: 58, z: 0 };
export const ROCK_AT: V3 = [21.4, 0, 0.75];
export const TWIG_AT: V3 = [57.7, 0.03, 1.15];
export const LINE_AT: V3 = [2.45, 0, -0.15];

// ---------------- timing pemicu kata ----------------
export const FLASH_AT = 132;     // 4.40 s tepat setelah "Wewe Gombel."
export const CHILL_T = 17.40;    // "angin sore berhembus dingin"
export const KREK_T = 22.36;     // 1 frame sebelum "KREK!" (22.39 s)
export const TURN_T = 25.20;     // "Bima menoleh pelan"
export const BULGE_T = 26.55;    // "matanya melotot lebar"
export const RUN_T0 = 27.95;     // "lalu lari terbirit-birit"
export const SNAG_T = 31.48;     // tepat sebelum "nyangkut di batu" (31.60 s)
export const LAUGH_T = 40.90;    // "suara tawa serak"
export const LIGHT_ON_T = 47.17; // tepat sebelum "Tapi pas diintip" (47.21 s)
export const DEADPAN_T = 55.50;  // "yang nyulik Wewe Gombel atau sapu lidi?"

/** Posisi Bima sepanjang film */
export const bimaPosAt = (t: number): V3 => {
  if (t < 4.8) return [0.9, 0, 1.55];                                  // Shot 1: halaman rumah
  if (t < 11.2) {                                                      // Shot 2: jalan santai di gang depan pos ronda
    const u = clamp01((t - 4.8) / 6.2);
    return [25.6 + 2.5 * u, 0, 1.05];
  }
  if (t < 21.0) return [58.9, 0, 1.15];                                // Shot 3: ngobrak-abrik semak di lapangan
  if (t < 27.8) return [58.8, 0, 1.15];                                // Shot 4: krek & menoleh melotot
  if (t < SNAG_T) {                                                    // Shot 5a: lari terbirit-birit ke kiri menuju rumah
    const u = clamp01((t - RUN_T0) / (SNAG_T - RUN_T0));
    return [31.6 - 10.1 * u, 0.06 * Math.abs(Math.sin(t * 18)), 0.75];
  }
  if (t < 32.8) {                                                      // Shot 5b: sandal nyangkut batu, terjerembab tepat di depan batu
    const u = clamp01((t - SNAG_T) / 0.55);
    return [21.2 - 0.85 * easeOut(u), 0, 0.75];
  }
  if (t < 44.2) return [6.15, 0, 1.52];                                // Shot 6: gemetar di foreground kiri-bawah melihat siluet lampu jalan
  if (t < 51.3) return [3.55, 0, 1.85];                                // Shot 7 & 8: duduk pasrah lalu ngintip di halaman
  return [1.65, 0, 1.45];                                              // Shot 9: berdiri canggung di teras bersama Ibu
};

/** Posisi Ibu (Shot 1, 6 siluet, 7-8 jemur daster, 9 teras) */
export const ibuPosAt = (t: number): V3 => {
  if (t < 4.8) return [-0.9, 0, 1.45];                                 // Shot 1: di depan rumah menunjuk langit
  if (t < 44.2) return [2.15, 0.42, 0.18];                             // Shot 6: berdiri di bangku jemuran (siluet)
  if (t < 51.3) return [2.15, 0.42, 0.18];                             // Shot 7-8: di bangku jemuran menggantung daster
  return [0.45, 0, 1.35];                                              // Shot 9: berdiri datar di teras pegang sapu lidi
};

// ---------------- shots ----------------
export type Light = LightKey;
export type Crowd =
  | "warn"
  | "smug"
  | "twilight_search"
  | "twig_krek"
  | "sprint_snag"
  | "silhouette"
  | "surrender"
  | "reveal_mom"
  | "punchline";

export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 144, light: "day", crowd: "warn" },
  { id: 2, a: 144, b: 336, light: "day", crowd: "smug" },
  { id: 3, a: 336, b: 630, light: "twilight", crowd: "twilight_search" },
  { id: 4, a: 630, b: 834, light: "night", crowd: "twig_krek" },
  { id: 5, a: 834, b: 984, light: "night", crowd: "sprint_snag" },
  { id: 6, a: 984, b: 1326, light: "night", crowd: "silhouette" },
  { id: 7, a: 1326, b: 1415, light: "night", crowd: "surrender" },
  { id: 8, a: 1415, b: 1539, light: "porch", crowd: "reveal_mom" },
  { id: 9, a: 1539, b: TOTAL, light: "porch", crowd: "punchline" },
];

export const XFADE: Record<number, number> = { 3: 10, 5: 8, 6: 8, 7: 6 };

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) {
      return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
    }
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- kamera (9:16 vertikal full screen) ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mixC = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3,
  look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k,
  roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 42, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixC(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot => ({
  pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k],
  look,
  ...rest,
});

export const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: (f) => dolly([0.0, 1.62, 7.6], [0.0, 1.15, 1.5], pushK(f, 0, 0.0022), { fov: 46, roll: -0.02 }) },
    { f: 68, dur: 22, s: (f) => dolly([0.85, 1.48, 6.2], [0.48, 1.12, 1.5], pushK(f, 68, 0.0028, 0.005, 28), { fov: 42, roll: 0.025 }) },
  ],
  2: [
    { f: 144, s: (f) => { const p = bimaPosAt(T(f)); return dolly([p[0] + 1.2, 1.38, 5.6], [p[0] + 0.15, 1.1, 0.9], pushK(f, 144, 0.0022), { fov: 44, roll: -0.025 }); } },
    { f: 220, dur: 24, s: (f) => { const p = bimaPosAt(T(f)); return dolly([p[0] + 0.7, 1.32, 4.7], [p[0] + 0.1, 1.15, 0.9], pushK(f, 220, 0.0024, 0.004, 24), { fov: 40, roll: 0.03 }); } },
  ],
  3: [
    { f: 330, s: (f) => dolly([56.2, 2.1, 12.6], [56.8, 1.15, 0.0], pushK(f, 330, 0.0018), { fov: 56, roll: 0.02 }) },
    { f: 450, cut: true, s: (f) => dolly([56.2, 1.4, 5.6], [59.1, 1.02, 1.15], pushK(f, 450, 0.0022), { fov: 40, roll: -0.03 }) },
    { f: 525, dur: 22, s: (f) => dolly([57.1, 1.32, 4.9], [58.9, 1.05, 1.15], pushK(f, 525, 0.0025, 0.004, 26), { fov: 38, roll: 0.035 }) },
  ],
  4: [
    { f: 630, s: (f) => dolly([56.6, 1.02, 4.6], [58.2, 0.65, 1.15], pushK(f, 630, 0.002), { fov: 38, roll: 0.025 }) },
    { f: 752, cut: true, s: (f) => dolly([57.1, 1.35, 4.3], [58.8, 1.12, 1.15], pushK(f, 752, 0.0028), { fov: 36, roll: -0.035 }) },
    { f: 794, dur: 12, s: (f) => dolly([57.6, 1.25, 3.6], [58.8, 0.98, 1.15], pushK(f, 794, 0.0038, 0.007, 18), { fov: 34, roll: 0.045 }) },
  ],
  5: [
    { f: 830, s: (f) => { const p = bimaPosAt(T(f)); return dolly([p[0] - 2.2, 1.15, 5.2], [p[0] - 0.5, 0.95, 0.75], pushK(f, 830, 0.002), { fov: 44, roll: 0.04 }); } },
    { f: 932, cut: true, s: (f) => dolly([20.5, 1.05, 5.5], [20.4, 0.72, 0.75], pushK(f, 932, 0.0026, 0.005, 22), { fov: 46, roll: -0.04 }) },
  ],
  6: [
    { f: 980, s: (f) => dolly([9.2, 1.5, 2.3], [2.4, 1.45, 0.15], pushK(f, 980, 0.0018), { fov: 46, roll: -0.02 }) },
    { f: 1140, dur: 45, s: (f) => {
      const tremble = T(f) >= LAUGH_T ? Math.sin(f * 1.9) * 0.035 : 0;
      return dolly([8.9, 1.44 + tremble, 2.22], [2.4, 1.42, 0.15], pushK(f, 1140, 0.0022), { fov: 46, roll: 0.025 + tremble * 0.3 });
    } },
  ],
  7: [
    { f: 1322, s: (f) => dolly([4.7, 1.22, 4.9], [3.55, 0.85, 1.85], pushK(f, 1322, 0.0026), { fov: 38, roll: 0.03 }) },
  ],
  8: [
    { f: 1415, s: (f) => dolly([4.6, 1.25, 4.9], [3.55, 0.92, 1.85], pushK(f, 1415, 0.0022), { fov: 40, roll: -0.025 }) },
    { f: 1445, dur: 34, s: (f) => dolly([3.2, 1.52, 6.7], [2.75, 1.32, 0.45], pushK(f, 1445, 0.0024, 0.004, 24), { fov: 46, roll: 0.02 }) },
  ],
  9: [
    { f: 1539, s: (f) => dolly([1.05, 1.48, 6.2], [1.05, 1.15, 1.4], pushK(f, 1539, 0.0022), { fov: 42, roll: -0.02 }) },
    { f: 1656, dur: 18, s: (f) => dolly([1.02, 1.46, 5.7], [1.02, 1.18, 1.4], pushK(f, 1656, 0.0026, 0.005, 22), { fov: 40, roll: 0.03 }) },
  ],
};

// ---------------- guncangan benturan ----------------
export const KICKS: [number, number][] = [
  [22.36, 1.05], // "KREK!" ranting patah
  [26.60, 0.45], // crash zoom mata melotot
  [31.50, 0.90], // sandal nyangkut batu & tersandung
  [41.40, 0.40], // suara tawa serak
  [47.18, 0.65], // lampu teras menyala kaget
  [55.55, 0.55], // sapu lidi diangkat komedi
];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / ((360 * FH) / Math.min(FW, FH))) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- shallow depth-of-field diorama ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 10 },
  { f: 144, cInf: 12 },
  { f: 336, cInf: 8 },
  { f: 450, cInf: 11 },
  { f: 630, cInf: 12 },
  { f: 834, cInf: 8 },
  { f: 984, cInf: 10, focus: () => [2.4, 1.5, 0.15] },
  { f: 1326, cInf: 11 },
  { f: 1450, cInf: 9 },
  { f: 1539, cInf: 11 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
