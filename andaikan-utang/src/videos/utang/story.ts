// Timeline of "Andaikan Beban Utang Jadi Kalung Anjing" (9:16, 30 fps, 1963 frames = 65.43 s).
// Timed to voice/words.json. Smooth camera glides, push-ins on every hold, alternating roll, and 7-frame impact kicks.

export const FPS = 30;
export const TOTAL = 1963;
export const FLASH_AT = 405;
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
export const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};
export const ease = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], u = (x - x0) / (x1 - x0);
    return y0 + (y1 - y0) * (0.5 - 0.5 * Math.cos(Math.PI * u));
  }
  return pts[pts.length - 1][1];
};

// ---------------- places in world space ----------------
export const BED_POS: V3 = [0, 0, 0];          // Shot 1 & 2: bedroom morning set
export const SHOP_POS: V3 = [60, 0, 0];        // Shot 3: shop sidewalk (pendant vs stretched neck)
export const STREET_POS: V3 = [120, 0, 0];     // Shot 4 & 7: main city street (truck tires & finale)
export const ANCHOR_POS: V3 = [190, 0, 0];     // Shot 5: asphalt stretch for cowok ganteng + ship anchor
export const ROOM_POS: V3 = [260, 0, 0];       // Shot 6: living room / table (scissors, saw, pay debt)

export type Place = "bed" | "shop" | "street" | "anchor" | "room";
export type LightName = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: LightName; place: Place };

export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 405, light: "golden", place: "bed" },
  { id: 2, a: 405, b: 516, light: "golden", place: "bed" },
  { id: 3, a: 516, b: 720, light: "day", place: "shop" },
  { id: 4, a: 720, b: 1048, light: "day", place: "street" },
  { id: 5, a: 1048, b: 1405, light: "golden", place: "anchor" },
  { id: 6, a: 1405, b: 1715, light: "day", place: "room" },
  { id: 7, a: 1715, b: 1963, light: "day", place: "street" },
];

export const shotAt = (f: number): ShotDef => SHOTS.find((s) => f < s.b) ?? SHOTS[SHOTS.length - 1];

// ---------------- story physics ----------------
/** Shot 1: collar appears at t=4.1s (f=123), weight grows at t=7.7s (f=231) and drops at t=9.3s (f=279) */
export const collarOn = (t: number) => smooth((t - 4.0) / 0.35);
export const hookWeightScale = (t: number) => 0.35 + 0.85 * smooth((t - 7.65) / 1.4);
/** Shot 2: weight slams floor at t=15.45s (f=464) */
export const wakePull = (t: number) => smooth((t - 15.45) / 0.35);
/** Shot 4: neck krek moment at t=33.25s (f=997) */
export const krekAt = (t: number) => Math.max(0, 1 - Math.abs(t - 33.35) / 0.35);
/** Shot 5: cowok ganteng walks slowly dragging ship anchor along +x */
export const anchorWalkX = (t: number) => ANCHOR_POS[0] - 2.4 + Math.min(3.8, Math.max(0, (t - 35.0) * 0.32));
/** Shot 6: debt payment coins at t=50.8s..53.5s shrink the collar & weight */
export const debtPaid = (t: number) => smooth((t - 51.0) / 1.8);

// ---------------- camera grammar ----------------
type CamKey = { f: number; dur?: number; pos: V3; look: V3; fov: number; roll?: number };
export type CamState = { pos: V3; look: V3; fov: number; roll: number };

const CAM: Record<number, CamKey[]> = {
  1: [
    { f: 0, pos: [0.3, 2.05, 5.1], look: [0, 1.35, 0], fov: 44, roll: -0.025 },
    { f: 120, dur: 28, pos: [0.15, 1.85, 3.8], look: [0, 1.4, 0], fov: 40, roll: 0.02 },
    { f: 240, dur: 32, pos: [-0.25, 1.72, 3.35], look: [0, 1.28, 0], fov: 39, roll: -0.03 },
    { f: 360, dur: 24, pos: [0.05, 1.68, 2.95], look: [0, 1.35, 0], fov: 38, roll: 0.025 },
  ],
  2: [
    { f: 405, pos: [0.0, 1.82, 2.65], look: [0, 1.55, 0], fov: 38, roll: 0.035 },
    { f: 462, dur: 18, pos: [0.18, 1.42, 3.1], look: [0, 1.05, 0], fov: 41, roll: -0.04 },
  ],
  3: [
    { f: 516, pos: [SHOP_POS[0] - 1.55, 1.75, 4.4], look: [SHOP_POS[0] - 1.35, 1.25, 0], fov: 42, roll: -0.03 },
    { f: 585, dur: 28, pos: [SHOP_POS[0] + 1.35, 1.8, 4.3], look: [SHOP_POS[0] + 1.35, 1.32, 0], fov: 42, roll: 0.035 },
    { f: 650, dur: 30, pos: [SHOP_POS[0] + 1.15, 1.72, 3.45], look: [SHOP_POS[0] + 1.35, 1.38, 0], fov: 40, roll: 0.02 },
  ],
  4: [
    { f: 720, pos: [STREET_POS[0] - 1.5, 2.35, 7.2], look: [STREET_POS[0] + 0.2, 1.15, 0], fov: 48, roll: -0.035 },
    { f: 840, dur: 36, pos: [STREET_POS[0] + 0.3, 1.85, 5.2], look: [STREET_POS[0] + 0.2, 1.05, 0], fov: 44, roll: 0.03 },
    { f: 965, dur: 24, pos: [STREET_POS[0] - 0.8, 1.72, 3.3], look: [STREET_POS[0] - 0.9, 1.32, 0], fov: 40, roll: -0.04 },
  ],
  5: [
    { f: 1048, pos: [ANCHOR_POS[0] - 1.6, 1.75, 5.4], look: [ANCHOR_POS[0] - 1.2, 1.0, 0], fov: 45, roll: 0.03 },
    { f: 1200, dur: 38, pos: [ANCHOR_POS[0] + 0.6, 1.68, 3.8], look: [ANCHOR_POS[0] + 0.2, 1.25, 0], fov: 41, roll: -0.03 },
    { f: 1320, dur: 26, pos: [ANCHOR_POS[0] + 1.15, 1.82, 2.65], look: [ANCHOR_POS[0] + 1.0, 1.55, 0], fov: 38, roll: 0.025 },
  ],
  6: [
    { f: 1405, pos: [ROOM_POS[0] - 0.3, 1.8, 3.8], look: [ROOM_POS[0] - 0.3, 1.35, 0], fov: 42, roll: -0.03 },
    { f: 1525, dur: 28, pos: [ROOM_POS[0] + 0.1, 1.78, 3.4], look: [ROOM_POS[0] - 0.2, 1.35, 0], fov: 40, roll: 0.03 },
    { f: 1635, dur: 24, pos: [ROOM_POS[0] + 1.35, 1.65, 3.6], look: [ROOM_POS[0] + 1.35, 1.15, 0], fov: 41, roll: -0.04 },
  ],
  7: [
    { f: 1715, pos: [STREET_POS[0] - 0.2, 1.85, 4.3], look: [STREET_POS[0], 1.35, 0], fov: 42, roll: 0.03 },
    { f: 1855, dur: 26, pos: [STREET_POS[0] + 1.1, 1.15, 3.6], look: [STREET_POS[0] + 1.3, 0.55, 0], fov: 42, roll: -0.035 },
    { f: 1925, dur: 20, pos: [STREET_POS[0] - 0.05, 1.82, 2.8], look: [STREET_POS[0], 1.5, 0], fov: 39, roll: 0.015 },
  ],
};

/** 7-frame decaying impact kicks [frame, amplitude] */
const KICKS: [number, number][] = [
  [125, 0.08],
  [280, 0.09],
  [465, 0.14],
  [998, 0.10],
  [1120, 0.12],
  [1458, 0.07],
  [1500, 0.08],
];

const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

export const camAt = (id: number, f: number): CamState => {
  const keys = CAM[id] ?? CAM[1];
  let cur = keys[0], next: CamKey | null = null;
  for (let i = 1; i < keys.length; i++) {
    if (f >= keys[i].f) cur = keys[i];
    else { next = keys[i]; break; }
  }
  let pos = [...cur.pos] as V3, look = [...cur.look] as V3, fov = cur.fov, roll = cur.roll ?? 0;
  if (next && next.dur && f >= next.f - next.dur) {
    const u = smooth((f - (next.f - next.dur)) / next.dur);
    pos = lerp3(cur.pos, next.pos, u);
    look = lerp3(cur.look, next.look, u);
    fov = cur.fov + (next.fov - cur.fov) * u;
    roll = (cur.roll ?? 0) + ((next.roll ?? 0) - (cur.roll ?? 0)) * u;
  } else {
    // subtle push-in creep on holds so no shot is ever static
    const holdF = f - cur.f;
    const push = Math.min(0.28, holdF * 0.0035);
    const dx = look[0] - pos[0], dy = look[1] - pos[1], dz = look[2] - pos[2];
    const len = Math.max(0.01, Math.hypot(dx, dy, dz));
    pos = [pos[0] + (dx / len) * push, pos[1] + (dy / len) * push, pos[2] + (dz / len) * push];
  }
  // impact kicks
  for (const [kf, amp] of KICKS) {
    const df = f - kf;
    if (df >= 0 && df < 7) {
      const k = amp * (1 - df / 7) * (df % 2 === 0 ? 1 : -1);
      pos = [pos[0] + k * 0.45, pos[1] + k, pos[2]];
      roll += k * 0.18;
    }
  }
  return { pos, look, fov, roll };
};

export const layersAt = (f: number): { id: number; alpha: number }[] => {
  const s = shotAt(f);
  return [{ id: s.id, alpha: 1 }];
};

export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  const s = shotAt(f);
  if (s.id === 4) return { cInf: 8 };
  if (s.id === 2 || s.id === 5) return { cInf: 14 };
  return { cInf: 11 };
};
