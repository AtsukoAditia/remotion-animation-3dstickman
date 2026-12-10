// Preset pencahayaan per waktu cerita: sore hangat ("day"), magrib ungu ("twilight"), malam lampu jalan ("night"),
// dan teras rumah hangat ("porch"). Semua nilai dijaga cukup terang agar detail 3D & wajah tokoh tetap terbaca jelas.
type C3 = [number, number, number];
export type LightKey = "day" | "twilight" | "night" | "porch";
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3;
  blob: C3; actorShadow: boolean;
  top: string; hor: string; skyCurve: C3; fog: string; fogNear: number; fogFar: number; sunDisc: string;
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;
  bias: number; normalBias: number;
};

export const LIGHTS: Record<LightKey, LightPreset> = {
  day: {
    az: 132, el: 34,
    lit: [1.56, 1.44, 1.24], shade: [0.30, 0.28, 0.37], lift: [0.06, 0.06, 0.11], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.94, 0.90], charShade: 0.88, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.89, 0.96],
    blob: [0.62, 0.58, 0.58], actorShadow: true,
    top: "#3f7fd1", hor: "#c5d9ef", skyCurve: [0.0, 0.5, 0.6], fog: "#c5d9ef", fogNear: 75, fogFar: 320, sunDisc: "#000000",
    sunCol: "#ffeed4", sunI: 2.9, sky: "#dcecff", ground: "#b49574", hemiI: 0.6,
    bias: -0.00025, normalBias: 0.015,
  },
  twilight: {
    az: 124, el: 22,
    lit: [1.34, 1.12, 1.38], shade: [0.22, 0.23, 0.42], lift: [0.10, 0.10, 0.18], lambert: 0.35, sideK: 0.82, term: 0.14,
    charTint: [0.98, 0.90, 1.0], charShade: 0.86, charGrad: 0.09, bodyGrad: 0.22, sideTint: [0.84, 0.78, 0.98],
    blob: [0.68, 0.62, 0.84], actorShadow: true,
    top: "#2f2260", hor: "#d5869a", skyCurve: [0.08, 0.55, 0.9], fog: "#986ea2", fogNear: 55, fogFar: 280, sunDisc: "#f2c6a6",
    sunCol: "#df9fd4", sunI: 3.4, sky: "#9f84c2", ground: "#5c4d78", hemiI: 0.58,
    bias: -0.0004, normalBias: 0.02,
  },
  night: {
    az: 136, el: 28,
    lit: [0.88, 0.98, 1.32], shade: [0.22, 0.25, 0.42], lift: [0.11, 0.13, 0.24], lambert: 0.32, sideK: 0.84, term: 0.18,
    charTint: [0.92, 0.96, 1.06], charShade: 0.86, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.76, 0.82, 0.98],
    blob: [0.62, 0.66, 0.84], actorShadow: true,
    top: "#161e4a", hor: "#54669c", skyCurve: [0.08, 0.55, 0.9], fog: "#425282", fogNear: 48, fogFar: 240, sunDisc: "#fff7dc",
    sunCol: "#bfd4ff", sunI: 2.6, sky: "#687eb8", ground: "#3c456b", hemiI: 0.65,
    bias: -0.00035, normalBias: 0.02,
  },
  porch: {
    az: 134, el: 32,
    lit: [1.56, 1.36, 1.02], shade: [0.26, 0.24, 0.38], lift: [0.10, 0.09, 0.16], lambert: 0.34, sideK: 0.84, term: 0.18,
    charTint: [1.04, 0.94, 0.84], charShade: 0.88, charGrad: 0.08, bodyGrad: 0.22, sideTint: [0.88, 0.82, 0.96],
    blob: [0.66, 0.62, 0.72], actorShadow: true,
    top: "#1b2350", hor: "#586694", skyCurve: [0.08, 0.55, 0.9], fog: "#4a5782", fogNear: 55, fogFar: 260, sunDisc: "#fff7dc",
    sunCol: "#ffd28a", sunI: 3.1, sky: "#7e8ab8", ground: "#6b5548", hemiI: 0.65,
    bias: -0.00035, normalBias: 0.02,
  },
};

export type WorldLook = {
  sky: { c: string[]; e: number[] };
  water: { near: string; mid: string; far: string; crest: string; trough: string; glint: string; shade: C3 };
  bounce: C3;
  sat: number;
  cloud: { lit: string; mid: string; shade: string };
};

export const LOOK: Record<LightKey, WorldLook> = {
  day: {
    sky: { c: ["#c5d9ef", "#a7c6eb", "#74a4e0", "#558cd9", "#3c77cb"], e: [0, 3, 8, 16, 40] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0.02, 0.01, 0],
    sat: 1.08,
  },
  twilight: {
    sky: { c: ["#d98f9e", "#b572a6", "#83559e", "#543a86", "#2f2260"], e: [0, 4, 11, 22, 42] },
    water: { near: "#2e3d78", mid: "#474a8c", far: "#9e6b99", crest: "#c88ea8", trough: "#202854", glint: "#f6c9d2", shade: [0.42, 0.42, 0.7] },
    cloud: { lit: "#eab6c8", mid: "#ae82bc", shade: "#685296" },
    bounce: [0.03, 0.01, 0.04],
    sat: 1.06,
  },
  night: {
    sky: { c: ["#56689e", "#44548a", "#324075", "#222c5c", "#151d47"], e: [0, 4, 11, 22, 42] },
    water: { near: "#1c2a54", mid: "#28396b", far: "#3d5086", crest: "#7991c9", trough: "#121a38", glint: "#dfe8ff", shade: [0.4, 0.48, 0.74] },
    cloud: { lit: "#7e90c4", mid: "#566799", shade: "#364473" },
    bounce: [0.02, 0.03, 0.06],
    sat: 1.0,
  },
  porch: {
    sky: { c: ["#586694", "#44517e", "#323d69", "#222b54", "#182046"], e: [0, 4, 11, 22, 42] },
    water: { near: "#22305c", mid: "#324272", far: "#4e5c8a", crest: "#8fa2d1", trough: "#161f3d", glint: "#ffe8bc", shade: [0.45, 0.48, 0.72] },
    cloud: { lit: "#9ba6cf", mid: "#6c79a6", shade: "#424f7d" },
    bounce: [0.06, 0.04, 0.01],
    sat: 1.08,
  },
};
