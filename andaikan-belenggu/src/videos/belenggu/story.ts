// Timeline "Andaikan Belenggu 402 Kg" (9:16 vertikal full screen, 30 fps, 1898 frame = 63,27 dtk):
// 14 shot sinkron ke voice/words.json (63,20 s + 0,07 s ekor).
// Zona 3D: HOME (-120, 0), SCHOOL (0, 0), STADIUM (180, 0). Ground y = D0 = 0.
import * as THREE from "three";
import { W as FW, H as FH } from "./format";

export const FPS = 30;
export const TOTAL = 1898; // 63.27 s (VO 63.20 s + 0.07 s ekor)
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
export const easeIn = (u: number) => clamp01(u) ** 2.2;

// ---------------- zones ----------------
export const HOME = { x: -120, z: 0 };
export const SCHOOL = { x: 0, z: 0 };
export const STADIUM = { x: 180, z: 0 };

// ---------------- story kinematics (pure functions of t in seconds) ----------------
export const FLASH_T = 142 / FPS; // 4.73 s (after "500 gram,")
export const JUMP_T0 = 16.22;     // "lompat pendek"
export const JUMP_T1 = 16.72;
export const KLANG_T = 46.33;     // "Klang!"
export const FALL_FLOOR_T = 47.32;// "jatuh ke lantai"
export const GUN_T = 53.85;       // "Begitu semua belenggu lepas"
export const FLY_T0 = 55.48;      // "kakinya terasa kayak terbang"
export const FLY_T1 = 57.15;
export const BURST_T = 57.24;     // "Kecepatannya meledak"
export const FINISH_T = 58.85;    // finish tape break

/** Hero position in Shot 2 (age 2 -> 20 growing walk across courtyard) */
export const growHeroPos = (t: number): V3 => {
  const u = clamp01((t - 4.8) / 4.2);
  return [-123.5 + 6.0 * u, 0, 1.3 + 0.6 * u];
};

/** Hero position in School Beat (Shots 4-9) */
export const schoolHeroPos = (t: number): V3 => {
  if (t < 16.22) {
    const u = clamp01((t - 12.87) / 3.35);
    return [-6.8 + 4.4 * u, 0, 1.8 + 3.2 * smooth((t - 14.8) / 1.4)];
  }
  if (t < 16.87) {
    const u = clamp01((t - JUMP_T0) / (JUMP_T1 - JUMP_T0));
    return [-2.4 + 1.3 * u, 0.28 * Math.sin(Math.PI * u), 5.0 + 1.1 * u];
  }
  if (t < 23.4) return [-1.0, 0, 2.0];
  if (t < 30.73) return [-0.55, 0, 1.8];
  if (t < 33.93) {
    const u = clamp01((t - 30.73) / 2.15);
    return [11.6 + 3.0 * easeOut(u), 0, 2.0];
  }
  // Shot 9: expelled, trudging left toward exit gate
  const u = clamp01((t - 33.93) / 2.6);
  return [-19.5 - 5.0 * u, 0, 1.6];
};

/** Hero position at Home (Beat 1 Shots 1,3 and Beat 4 Shots 10,11) */
export const homeHeroPos = (t: number): V3 => {
  if (t < 4.8) return [-121.1, 0, 1.5];
  if (t < 9.0) return growHeroPos(t);
  if (t < 13.0) return [-120.6, 0, 1.5];
  if (t < 39.6) {
    const u = clamp01((t - 36.53) / 3.0);
    return [-122.4 + 1.8 * smooth(u), 0, 1.5];
  }
  if (t < KLANG_T) return [-120.6, 0, 1.5];
  // joyful lightness hop right after shackles slam down
  const u = clamp01((t - KLANG_T - 0.12) / 0.75);
  const hop = u > 0 && u < 1 ? 0.34 * Math.sin(Math.PI * u) : 0;
  return [-120.6, hop, 1.5];
};

/** World championship hero trajectory (Beat 5, Shots 12-14) */
export const stadiumHeroPos = (t: number): V3 => {
  if (t < GUN_T) return [152.0, 0, 1.0];
  if (t < FLY_T0) {
    const u = clamp01((t - GUN_T) / (FLY_T0 - GUN_T));
    return [152.0 + 16.0 * (u ** 1.35), 0, 1.0];
  }
  if (t < FLY_T1) {
    const u = clamp01((t - FLY_T0) / (FLY_T1 - FLY_T0));
    return [168.0 + 18.5 * u, 1.65 * Math.sin(Math.PI * u), 1.0];
  }
  if (t < 59.93) {
    const u = clamp01((t - FLY_T1) / (59.93 - FLY_T1));
    // crosses finish line x=204 around t=58.85 (u=0.61)
    return [186.5 + 28.5 * (u ** 0.92), 0.12 * Math.abs(Math.sin(t * 26)), 1.0];
  }
  return [214.0, 1.25, -1.0]; // standing atop podium #1
};

/** Shackle state for 3D ShacklesProp and 2D cuffs (level 0..1, release progress 0..1) */
export const shackleStateAt = (id: number, t: number): { level: number; dropU: number; pos: V3; visible: boolean } => {
  if (id === 1) return { level: 0.12, dropU: 0, pos: [-121.1, 0, 1.5], visible: true };
  if (id === 2) {
    const u = smooth((t - 4.8) / 3.4);
    return { level: 0.34 + 0.66 * u, dropU: 0, pos: growHeroPos(t), visible: true };
  }
  if (id === 3) return { level: 1.0, dropU: 0, pos: [-120.6, 0, 1.5], visible: true };
  if (id >= 4 && id <= 9) return { level: 0.84, dropU: 0, pos: schoolHeroPos(t), visible: true };
  if (id === 10) return { level: 1.0, dropU: 0, pos: homeHeroPos(t), visible: true };
  if (id === 11) {
    const dropU = t < KLANG_T ? 0 : clamp01((t - KLANG_T) / 0.35);
    return { level: 1.0, dropU, pos: [-120.6, 0, 1.5], visible: true };
  }
  return { level: 0, dropU: 1, pos: [0, 0, 0], visible: false };
};

// ---------------- shots ----------------
export type Light = "day" | "golden";
export type Crowd =
  | "baby"
  | "grow"
  | "promise"
  | "school_slow"
  | "school_laugh"
  | "dream"
  | "ultimatum"
  | "lose_race"
  | "expelled"
  | "plead"
  | "release"
  | "stadium_intro"
  | "race_explode"
  | "podium";

export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 144, light: "day", crowd: "baby" },
  { id: 2, a: 144, b: 270, light: "day", crowd: "grow" },
  { id: 3, a: 270, b: 386, light: "day", crowd: "promise" },
  { id: 4, a: 386, b: 506, light: "day", crowd: "school_slow" },
  { id: 5, a: 506, b: 592, light: "day", crowd: "school_laugh" },
  { id: 6, a: 592, b: 702, light: "day", crowd: "dream" },
  { id: 7, a: 702, b: 922, light: "day", crowd: "ultimatum" },
  { id: 8, a: 922, b: 1018, light: "golden", crowd: "lose_race" },
  { id: 9, a: 1018, b: 1096, light: "golden", crowd: "expelled" },
  { id: 10, a: 1096, b: 1280, light: "golden", crowd: "plead" },
  { id: 11, a: 1280, b: 1455, light: "golden", crowd: "release" },
  { id: 12, a: 1455, b: 1606, light: "day", crowd: "stadium_intro" },
  { id: 13, a: 1606, b: 1798, light: "day", crowd: "race_explode" },
  { id: 14, a: 1798, b: TOTAL, light: "day", crowd: "podium" },
];

export const XFADE: Record<number, number> = { 4: 10, 8: 8, 10: 10, 12: 12 };
export const FLASH_AT = 142;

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

// ---------------- camera (9:16 vertical full-screen grammar) ----------------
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
    { f: 0, s: (f) => dolly([-119.2, 1.9, 6.4], [-120.4, 0.85, 1.5], pushK(f, 0, 0.0025), { fov: 42, roll: -0.025 }) },
    { f: 72, dur: 20, s: (f) => dolly([-120.2, 1.25, 5.2], [-121.0, 0.52, 1.5], pushK(f, 72, 0.003, 0.005, 28), { fov: 38, roll: 0.03 }) },
  ],
  2: [
    { f: 144, s: (f) => { const p = growHeroPos(T(f)); return dolly([p[0] + 2.8, 1.95, 8.6], [p[0] - 0.2, 1.05, 1.5], pushK(f, 144, 0.0022), { fov: 46, roll: -0.02 }); } },
    { f: 214, dur: 24, s: (f) => { const p = growHeroPos(T(f)); return dolly([p[0] + 2.4, 1.25, 6.8], [p[0] - 0.1, 0.9, 1.6], pushK(f, 214, 0.0028, 0.005, 24), { fov: 42, roll: 0.035 }); } },
  ],
  3: [
    { f: 270, s: (f) => dolly([-119.8, 1.6, 8.6], [-119.8, 1.15, 1.4], pushK(f, 270, 0.0022), { fov: 44, roll: 0.025 }) },
    { f: 306, dur: 22, s: (f) => dolly([-119.8, 1.52, 7.5], [-119.8, 1.2, 1.4], pushK(f, 306, 0.0026, 0.004, 24), { fov: 42, roll: -0.03 }) },
  ],
  4: [
    { f: 380, s: (f) => dolly([-2.5, 2.4, 12.6], [-2.5, 1.1, 0.6], pushK(f, 380, 0.002), { fov: 48, roll: 0.02 }) },
    { f: 452, cut: true, s: (f) => { const p = schoolHeroPos(T(f)); return dolly([p[0] + 1.2, 1.5, 9.8], [p[0], 0.95, p[2] - 0.5], pushK(f, 452, 0.0025), { fov: 42, roll: -0.03 }); } },
    { f: 485, dur: 16, s: (f) => dolly([0.2, 1.25, 10.2], [-1.3, 0.65, 5.8], pushK(f, 485, 0.003, 0.005, 20), { fov: 38, roll: 0.035 }) },
  ],
  5: [
    { f: 506, s: (f) => dolly([-1.0, 1.7, 1.1], [-1.0, 1.25, -5.2], pushK(f, 506, 0.0024), { fov: 46, roll: 0.035 }) },
    { f: 548, cut: true, s: (f) => dolly([0.0, 1.4, 6.4], [-1.0, 1.15, 2.0], pushK(f, 548, 0.003, 0.005, 24), { fov: 38, roll: -0.03 }) },
  ],
  6: [
    { f: 592, s: (f) => dolly([-1.9, 0.95, 6.2], [-1.0, 1.35, 2.0], pushK(f, 592, 0.0025), { fov: 38, roll: 0.025 }) },
    { f: 654, dur: 22, s: (f) => dolly([-1.4, 1.15, 5.3], [-1.0, 1.45, 2.0], pushK(f, 654, 0.0028, 0.005, 24), { fov: 36, roll: -0.03 }) },
  ],
  7: [
    { f: 702, s: (f) => dolly([0.2, 1.5, 8.8], [0.2, 1.25, 1.6], pushK(f, 702, 0.0022), { fov: 44, roll: 0.025 }) },
    { f: 785, cut: true, s: (f) => dolly([0.0, 1.2, 5.8], [0.95, 1.42, 1.5], pushK(f, 785, 0.0026), { fov: 38, roll: -0.035 }) },
    { f: 866, dur: 24, s: (f) => dolly([0.35, 1.35, 5.1], [0.95, 1.55, 1.5], pushK(f, 866, 0.003, 0.006, 26), { fov: 36, roll: 0.035 }) },
  ],
  8: [
    { f: 916, s: (f) => dolly([24.2, 2.3, 9.6], [16.5, 1.1, 0.5], pushK(f, 916, 0.0022), { fov: 48, roll: -0.025 }) },
    { f: 974, cut: true, s: (f) => dolly([16.5, 1.35, 6.5], [14.2, 0.72, 2.0], pushK(f, 974, 0.003, 0.005, 24), { fov: 38, roll: 0.04 }) },
  ],
  9: [
    { f: 1018, s: (f) => { const p = schoolHeroPos(T(f)); return dolly([p[0] + 1.5, 1.75, 9.8], [p[0] + 0.8, 1.15, 1.2], pushK(f, 1018, 0.0024), { fov: 46, roll: -0.03 }); } },
  ],
  10: [
    { f: 1090, s: (f) => { const p = homeHeroPos(T(f)); return dolly([p[0] - 1.2, 0.95, 6.6], [p[0], 0.95, 1.5], pushK(f, 1090, 0.0024), { fov: 42, roll: 0.03 }); } },
    { f: 1188, cut: true, s: (f) => dolly([-119.8, 1.55, 7.2], [-119.8, 1.22, 1.4], pushK(f, 1188, 0.0028, 0.004, 28), { fov: 42, roll: -0.035 }) },
  ],
  11: [
    { f: 1280, s: (f) => dolly([-119.4, 1.55, 6.2], [-119.7, 1.2, 1.4], pushK(f, 1280, 0.0024), { fov: 42, roll: 0.025 }) },
    { f: 1315, dur: 22, s: (f) => dolly([-119.8, 1.2, 5.5], [-120.2, 0.72, 1.5], pushK(f, 1315, 0.0026), { fov: 40, roll: 0.02 }) },
    { f: 1388, cut: true, s: (f) => dolly([-119.8, 1.15, 7.2], [-119.8, 0.95, 1.5], pushK(f, 1388, 0.003, 0.006, 20), { fov: 44, roll: -0.045 }) },
  ],
  12: [
    { f: 1448, s: (f) => dolly([163.0, 12.5, 22.0], [168.0, 2.2, -3.5], pushK(f, 1448, 0.002), { fov: 52, roll: 0.02 }) },
    { f: 1528, cut: true, s: (f) => dolly([158.2, 1.45, 6.2], [152.0, 1.0, 0.6], pushK(f, 1528, 0.003, 0.005, 28), { fov: 44, roll: -0.03 }) },
  ],
  13: [
    { f: 1606, s: (f) => { const p = stadiumHeroPos(T(f)); return dolly([p[0] + 4.2, 1.6, 8.0], [p[0] + 1.2, 1.1, 0.8], pushK(f, 1606, 0.0022), { fov: 46, roll: 0.035 }); } },
    { f: 1662, cut: true, s: (f) => { const p = stadiumHeroPos(T(f)); return dolly([p[0] + 3.2, 1.0, 7.2], [p[0] + 0.5, 1.85, 0.8], pushK(f, 1662, 0.0024), { fov: 48, roll: -0.04 }); } },
    { f: 1715, cut: true, s: (f) => { const p = stadiumHeroPos(T(f)); return dolly([p[0] + 4.8, 1.75, 8.2], [p[0] - 1.2, 1.15, 0.5], pushK(f, 1715, 0.003, 0.006, 28), { fov: 44, roll: 0.045 }); } },
  ],
  14: [
    { f: 1798, s: (f) => dolly([214.0, 2.4, 9.4], [214.0, 2.2, -1.0], pushK(f, 1798, 0.0022), { fov: 46, roll: -0.025 }) },
    { f: 1838, dur: 58, s: (f) => dolly([214.0, 5.4, 15.2], [214.0, 2.9, -2.0], pushK(f, 1838, 0.0016), { fov: 50, roll: 0 }) },
  ],
};

// ---------------- impact kicks ----------------
export const KICKS: [number, number][] = [
  [3.85, 0.45],
  [5.5, 0.45],
  [6.7, 0.65],
  [7.8, 0.85],
  [16.65, 0.7],
  [32.95, 0.65],
  [46.33, 1.1],
  [46.65, 0.55],
  [47.35, 0.75],
  [53.85, 0.75],
  [55.8, 0.65],
  [57.24, 0.9],
  [58.85, 0.85],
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

// ---------------- lens DOF (tajam penuh tanpa blur sesuai permintaan user) ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [{ f: 0, cInf: 0 }];
export const dofAt = (_f: number) => ({ cInf: 0, focus: undefined as ((f: number) => V3) | undefined });
