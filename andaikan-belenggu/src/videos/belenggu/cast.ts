// Cast 2D "Andaikan Belenggu 402 Kg": Pool kanvas, Actor/Fx billboard, person/blob/cue/lidAt,
// serta koreografi aktor & efek 2D per adegan (14 shot).
import * as THREE from "three";
import { Pen, bodyFront, bodySide, INK, SKINS, fxBurst, fxPuff, fxStars, fxShadow, fxContact, Outfit, Expr, FrontOpts, SideOpts } from "./toon";
import {
  FPS, D0, SHOTS, V3, smooth, clamp01,
  growHeroPos, schoolHeroPos, homeHeroPos, stadiumHeroPos, shackleStateAt,
  JUMP_T0, JUMP_T1, KLANG_T, GUN_T, FLY_T0, FLY_T1, BURST_T, FINISH_T,
} from "./story";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
const ROOTS = new Set<THREE.Object3D>();
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => {
      const rt = r.getRenderTarget();
      CARD_K.uPx.value = rt ? Math.min(rt.width, rt.height) / 1080 : Math.min(r.domElement.width, r.domElement.height) / 1080;
    };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    } else {
      this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0;
    }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; size?: [number, number, number];
};
export type FxPlace = {
  key: string; cw: number; ch: number; draw: (p: Pen) => void;
  x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean;
};
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; fwd: THREE.Vector3; sun?: THREE.Vector3 };
export type Stage = { places: Place[]; fx: FxPlace[] };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : d < 45 ? [240, 400, 0.4] : [150, 250, 0.25];

// ---------------- outfits (karakter diimprovisasi lebih ekspresif & detail) ----------------
const HAIR_STYLES = ["spiky", "part", "ponytail", "curly"] as const;
const HERO_BABY: Outfit = {
  jacket: "#f29638", pants: "#4b72b8", boots: "#f4f1ea", hat: "hair", hair: "#2a201a", hairStyle: "curly",
  collar: "#ffffff", build: "kid", shackle: 0.22, skin: SKINS[0],
};
const heroTrain = (shackle: number, build: "kid" | "adult" = "adult"): Outfit => ({
  jacket: "#2f6fb5", pants: "#2b3242", boots: "#f4f1ea", hat: "hair", hair: "#2a201a", hairStyle: "spiky",
  headband: "#e2453c", bib: "#e8bc4c", collar: "#f4efe2", stripes: "#e8bc4c", build, shackle, skin: SKINS[0],
});
const heroAge20 = (shackle: number): Outfit => ({
  jacket: "#c95a3c", pants: "#2c3342", boots: "#f4f1ea", hat: "hair", hair: "#2a201a", hairStyle: "spiky",
  headband: "#e8bc4c", collar: "#f4efe2", stripes: "#f2c445", build: "adult", shackle, skin: SKINS[0],
});
const HERO_PRO: Outfit = {
  jacket: "#c4482c", pants: "#242a38", boots: "#f4f1ea", hat: "hair", hair: "#2a201a", hairStyle: "spiky",
  headband: "#f2c445", bib: "#e8bc4c", collar: "#f2c445", stripes: "#f4efe2", build: "adult", shackle: 0, skin: SKINS[0],
};
const FATHER: Outfit = {
  jacket: "#8a5a3c", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#4a3426", hairStyle: "part",
  moustache: "#4a3426", beard: "#5c4230", glasses: true, collar: "#f4efe2", build: "stout", skin: SKINS[0],
};
const COACH: Outfit = {
  jacket: "#254962", pants: "#2c3140", boots: INK, hat: "cap", cap: "#c4482c",
  moustache: "#8c8276", whistle: true, collar: "#f4efe2", stripes: "#e8bc4c", build: "stout", skin: SKINS[1],
};
const STUDENT = (v: number): Outfit => ({
  jacket: ["#e26a48", "#488f64", "#f2b844", "#7b5ac9", "#3f8fb5", "#d24d6a"][v % 6],
  pants: "#323b4f", boots: "#f4f1ea",
  hat: v % 3 === 0 ? "cap" : "hair",
  cap: ["#c4482c", "#2f4f9a", "#e8bc4c"][v % 3],
  hair: ["#2a201a", "#5a3b2a", "#9a6a34"][v % 3],
  hairStyle: HAIR_STYLES[v % 4],
  collar: "#f4efe2",
  bib: v % 2 ? "#f4efe2" : undefined,
  build: "adult", skin: SKINS[v % 4],
});
const RIVAL = (v: number): Outfit => ({
  jacket: ["#2f6fb5", "#4c9a37", "#7b5ac9", "#e0842c", "#2f8f8f"][v % 5],
  pants: "#252936", boots: "#f4f1ea",
  hat: "hair", hair: ["#2a201a", "#7a4b2a", "#c9a24a"][v % 3],
  hairStyle: HAIR_STYLES[(v + 1) % 4],
  headband: ["#f4efe2", "#2f4f9a", "#e8bc4c"][v % 3],
  bib: "#f4efe2",
  stripes: "#f4efe2",
  build: "adult", skin: SKINS[(v + 1) % 4],
});
const SPECTATOR = (v: number): Outfit => {
  const j = ["#e85d75", "#3fb0c9", "#f2c14e", "#6bbf59", "#8e6ad8", "#f08a2c", "#2f6fb5", "#e9e2d0", "#c94f4f", "#4fb39a"][v % 10];
  return {
    jacket: j, pants: "#354059", boots: "#3a2a22",
    hat: v % 3 === 0 ? "cap" : "hair",
    cap: ["#2f4f9a", "#c4482c", "#e8bc4c"][v % 3],
    hair: ["#2a201a", "#5a3b2a", "#c9a24a"][v % 3],
    hairStyle: HAIR_STYLES[(v + 2) % 4],
    glasses: v % 5 === 0,
    skin: SKINS[v % 4],
  };
};

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: "day" | "golden" = "day";
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: Math.abs(c) < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life helpers ----------------
const LEAD = 2 / FPS;
const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number) => {
  const f = Math.round(t * FPS);
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
const cue = <T,>(t: number, list: [number, T][]): T => { let e = list[0][1]; for (const [ts, x] of list) if (t >= ts - LEAD) e = x; return e; };

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1, roll = 0): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = (who.i * 5 + 3) % 7 + 1;
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return { key, x, y, z, scale, mirror, roll, draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)), size: [w, h, k] };
};
const front = { side: false, mirror: false };

const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1, tail = true) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day" && tail) {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c, w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc, w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- custom 2D FX ----------------
const fxWind = (p: Pen, t: number) => {
  const g = p.g; g.lineCap = "round";
  for (let k = 0; k < 5; k++) {
    const y = 70 + k * 72, x0 = -160 + 980 * t - k * 55, a = Math.sin(Math.min(1, t * 1.4) * Math.PI);
    if (a < 0.03) continue;
    g.beginPath(); g.moveTo(x0, y);
    g.lineTo(x0 + 340, y);
    g.strokeStyle = `rgba(255,255,255,${(0.92 * a).toFixed(3)})`; g.lineWidth = 14 - k * 1.5; g.stroke();
  }
};
const fxConfetti = (p: Pen, t: number) => {
  const cols = ["#f2c445", "#e85d75", "#3fb0c9", "#6bbf59", "#ffffff"];
  for (let i = 0; i < 16; i++) {
    const x = 40 + ((i * 73) % 520), y = ((i * 49 + t * 440) % 520);
    p.poly([[x, y], [x + 22, y + 6], [x + 16, y + 22], [x - 6, y + 16]], cols[i % 5], 3);
  }
};

// ---------------- scene staging ----------------
const stageHome = (id: number, t: number, cam: CamInfo, out: Stage) => {
  if (id === 1) {
    // Shot 1: newborn baby with 500g shackles + father attaching cuffs
    const p = homeHeroPos(t);
    const expr = cue<Expr>(t, [[0, "shock"], [1.8, "nervous"], [3.6, "pained"]]);
    out.places.push(person(cam, { i: 1, o: HERO_BABY, okey: "baby" }, p[0], D0 + 0.16, p[2], front,
      { mode: "sit", expr, arms: "shrug", blink: lidAt(t, 1), facing: 1 }, {}, 0.62));
    blob(out, p[0], D0 + 0.16, p[2], 0.65);

    const fExpr = cue<Expr>(t, [[0, "smile"], [2.8, "stern"]]);
    out.places.push(person(cam, { i: 2, o: FATHER, okey: "dad" }, p[0] + 1.15, D0, p[2] - 0.1, front,
      { mode: "stand", expr: fExpr, arms: "hold", facing: -1, tilt: -8, blink: lidAt(t, 2) }, {}, 1.0));
    blob(out, p[0] + 1.15, D0, p[2] - 0.1, 1.05);

    if (t > 3.65 && t < 4.3) {
      const u = (t - 3.65) / 0.65;
      out.fx.push({ key: `burst${q(u, 20)}`, cw: 500, ch: 500, draw: (pn) => fxBurst(pn, q(u, 20), "#ffe08a"), x: p[0] + 0.3, y: 0.7, z: p[2] + 0.2, w: 1.5, h: 1.5 });
    }
    return;
  }

  if (id === 2) {
    // Shot 2: growing up age 2 -> 20, shackles growing heavier each step
    const p = growHeroPos(t);
    const u = clamp01((t - 4.8) / 4.2);
    const sh = q(0.34 + 0.66 * smooth((t - 4.8) / 3.4), 12);
    const sc = q(0.68 + 0.32 * smooth((t - 4.8) / 3.4), 15);
    const phase = q((t * 0.95) % 1, 40);
    const view = viewOf(cam, p[0], p[2], 1, 0.1);
    const expr = cue<Expr>(t, [[4.8, "stern"], [6.8, "pained"]]);
    out.places.push(person(cam, { i: 1, o: heroAge20(sh), okey: `hg_${sh}` }, p[0], p[1], p[2], view,
      { mode: "march", phase, expr, arms: "weigh", blink: lidAt(t, 1), tilt: 7, sweat: true },
      { mode: "march", phase, expr, arms: "weigh", sweat: true, stomp: 0.65, stride: 0.55 * view.fs }, sc));
    blob(out, p[0], D0, p[2], sc);
    // dust puffs on heavy steps
    const pu = q((t * 1.4) % 1, 15);
    if (u > 0.1) out.fx.push({ key: `puff${pu}`, cw: 300, ch: 300, draw: (pn) => fxPuff(pn, pu), x: p[0] - 0.5, y: 0.35, z: p[2] + 0.15, w: 1.1, h: 1.1, soft: true });
    return;
  }

  // Shots 3, 10, 11: Hero + Father in front of house
  const p = homeHeroPos(t);
  const st = shackleStateAt(id, t);
  const sh = id === 11 && t >= KLANG_T ? 0 : q(st.level, 10);
  const walkingIn = id === 10 && t < 39.5;
  const hView = walkingIn ? viewOf(cam, p[0], p[2], 1, 0) : front;
  let hExpr: Expr = "neutral";
  let hArms: FrontOpts["arms"] = "weigh";
  let tilt = 4;

  if (id === 3) {
    hExpr = cue<Expr>(t, [[9.0, "nervous"], [10.4, "smile"]]);
    hArms = "weigh";
    tilt = 3;
  } else if (id === 10) {
    hExpr = cue<Expr>(t, [[36.5, "pained"], [39.6, "nervous"]]);
    hArms = t < 39.6 ? "weigh" : "hold";
    tilt = t < 39.6 ? 9 : 11;
  } else if (id === 11) {
    hExpr = cue<Expr>(t, [[42.6, "nervous"], [44.2, "shock"], [KLANG_T, "shock"], [47.2, "relief_open"]]);
    hArms = t < 44.0 ? "hold" : t < KLANG_T ? "weigh" : t < 47.2 ? "up" : "cheer";
    tilt = t < KLANG_T ? 6 : 0;
  }

  out.places.push(person(cam, { i: 1, o: heroAge20(sh), okey: `ha_${sh}` }, p[0], p[1], p[2], hView,
    { mode: walkingIn ? "march" : "stand", phase: q((t * 0.9) % 1, 30), expr: hExpr, arms: hArms, facing: 1, tilt, sweat: id === 10, blink: lidAt(t, 1), wave: q(Math.sin(t * 10), 10) },
    { mode: "march", phase: q((t * 0.9) % 1, 30), expr: hExpr, arms: "weigh", sweat: id === 10, stomp: 0.5, stride: 0.45 }, 1.0));
  blob(out, p[0], D0, p[2], 1.0, p[1] > 0.05 ? 0.6 : 1);

  const dadX = -119.1, dadZ = 1.3;
  let dExpr: Expr = "smile";
  let dArms: FrontOpts["arms"] | undefined = undefined;
  let dTilt = 0;
  let dProp: FrontOpts["prop"] = null;
  if (id === 3) {
    dExpr = cue<Expr>(t, [[9.0, "smile"], [10.3, "stern"], [11.6, "smile_closed"]]);
    dArms = cue(t, [[9.0, "point"], [11.2, "hold"]]);
  } else if (id === 10) {
    dExpr = cue<Expr>(t, [[36.5, "nervous"], [41.5, "smile"]]);
    dArms = t > 41.0 ? "hold" : undefined;
  } else if (id === 11) {
    dExpr = cue<Expr>(t, [[42.6, "smile"], [43.8, "stern"], [KLANG_T, "laugh"]]);
    if (t < 43.8) {
      dProp = "key";
    } else if (t < KLANG_T) {
      dTilt = -12;
      dProp = ["hammer", q(0.5 + 0.5 * Math.sin(t * 16), 12)];
    } else {
      dArms = "cheer";
    }
  }
  out.places.push(person(cam, { i: 2, o: FATHER, okey: "dad" }, dadX, D0, dadZ, front,
    { mode: "stand", expr: dExpr, arms: dArms, prop: dProp, tilt: dTilt, facing: -1, wave: q(Math.sin(t * 8), 10), blink: lidAt(t, 2) }, {}, 1.0));
  blob(out, dadX, D0, dadZ, 1.05);

  if (id === 11 && t >= KLANG_T && t < KLANG_T + 0.65) {
    const u = (t - KLANG_T) / 0.65;
    out.fx.push({ key: `burst${q(u, 20)}`, cw: 500, ch: 500, draw: (pn) => fxBurst(pn, q(u, 20), "#fff3b0"), x: p[0], y: 0.28, z: p[2] - 0.18, w: 2.0, h: 2.0 });
    out.fx.push({ key: `puff${q(u, 18)}`, cw: 300, ch: 300, draw: (pn) => fxPuff(pn, q(u, 18)), x: p[0] - 0.45, y: 0.32, z: p[2] + 0.15, w: 1.8, h: 1.8, soft: true });
    out.fx.push({ key: `puff${q(u, 18)}`, cw: 300, ch: 300, draw: (pn) => fxPuff(pn, q(u, 18)), x: p[0] + 0.45, y: 0.32, z: p[2] + 0.15, w: 1.8, h: 1.8, soft: true });
  }
};

const stageSchool = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const p = schoolHeroPos(t);
  const sh = 0.84;

  // Spectators / classmates along wooden bleachers (z = -7.2)
  for (let i = 0; i < 12; i++) {
    const sx = -10.5 + i * 1.9, sz = -6.9 - (i % 2) * 0.9, sy = (i % 2) * 0.45 + 0.2;
    const laugh = id === 5 || (id === 4 && t > 15.2);
    const expr: Expr = laugh ? (i % 2 ? "laugh" : "grin") : id === 8 ? "shock" : "neutral";
    const hop = laugh ? Math.max(0, Math.sin(t * 9 + i)) * 0.1 : 0;
    out.places.push(person(cam, { i: 100 + i, o: STUDENT(i), okey: `stu${i % 6}` }, sx, sy + hop, sz, front,
      { mode: "stand", expr, arms: laugh && i % 3 === 0 ? "point" : undefined, blink: lidAt(t, 100 + i), look: i % 3 - 1 }, {}, 0.95));
  }

  if (id === 4) {
    // Fast classmates running & jumping over hurdles in background lane z = -1.5
    for (let k = 0; k < 3; k++) {
      const rx = -14 + ((t - 12.6 + k * 0.55) * 6.8);
      const rz = -1.5 + k * 0.9;
      if (rx > -20 && rx < 28) {
        const rv = viewOf(cam, rx, rz, 1, 0);
        out.places.push(person(cam, { i: 20 + k, o: STUDENT(k + 1), okey: `stu${(k + 1) % 6}` }, rx, D0, rz, rv,
          { mode: "march", phase: q((t * 3.4 + k * 0.3) % 1, 30), expr: "grin" },
          { mode: "march", phase: q((t * 3.4 + k * 0.3) % 1, 30), expr: "grin", stomp: 1.3, stride: 1.5 * rv.fs }, 0.96));
        blob(out, rx, D0, rz, 0.95);
      }
    }
    const jumping = t >= JUMP_T0 && t <= JUMP_T1;
    const hView = viewOf(cam, p[0], p[2], 1, 0.2);
    const hExpr = cue<Expr>(t, [[12.8, "nervous"], [15.3, "pained"]]);
    out.places.push(person(cam, { i: 1, o: heroTrain(sh), okey: `hs_${sh}` }, p[0], p[1], p[2], hView,
      { mode: "march", phase: q((t * 1.1) % 1, 30), expr: hExpr, arms: "weigh", sweat: true },
      { mode: jumping ? "leap" : "march", phase: q((t * 1.1) % 1, 30), expr: hExpr, arms: "weigh", sweat: true, stomp: 0.6, stride: 0.5 }, 0.96));
    blob(out, p[0], D0, p[2], 0.96, p[1] > 0.05 ? 0.55 : 1);
    if (t > JUMP_T1 && t < JUMP_T1 + 0.7) {
      const pu = (t - JUMP_T1) / 0.7;
      out.fx.push({ key: `puff${q(pu, 18)}`, cw: 300, ch: 300, draw: (pn) => fxPuff(pn, q(pu, 18)), x: p[0], y: 0.45, z: p[2] + 0.2, w: 1.8, h: 1.8, soft: true });
    }
    return;
  }

  if (id === 5) {
    // Closer mocking classmates in midground + slumped hero
    for (let k = 0; k < 5; k++) {
      const cx = -4.2 + k * 1.6, cz = -4.6;
      out.places.push(person(cam, { i: 200 + k, o: STUDENT(k + 2), okey: `stu${(k + 2) % 6}` }, cx, D0 + Math.max(0, Math.sin(t * 10 + k)) * 0.08, cz, front,
        { mode: "stand", expr: k % 2 ? "laugh" : "grin", arms: k % 2 ? "point" : "shrug", blink: lidAt(t, 200 + k) }, {}, 0.98));
      blob(out, cx, D0, cz, 0.98);
    }
    out.places.push(person(cam, { i: 1, o: heroTrain(sh), okey: `hs_${sh}` }, p[0], D0, p[2], front,
      { mode: "stand", expr: "pained", arms: "weigh", tilt: 8, headTilt: 10, blink: lidAt(t, 1) }, {}, 0.98));
    blob(out, p[0], D0, p[2], 0.98);
    return;
  }

  if (id === 6) {
    // Heroic dream close-up: eyes raised with determination
    const expr = cue<Expr>(t, [[19.7, "nervous"], [20.6, "stern"], [21.9, "smile_closed"]]);
    out.places.push(person(cam, { i: 1, o: heroTrain(sh), okey: `hs_${sh}` }, p[0], D0, p[2], front,
      { mode: "stand", expr, arms: "fist", headTilt: -5, blink: lidAt(t, 1) }, {}, 0.98));
    blob(out, p[0], D0, p[2], 0.98);
    return;
  }

  if (id === 7) {
    // Coach delivers ultimatum
    out.places.push(person(cam, { i: 1, o: heroTrain(sh), okey: `hs_${sh}` }, p[0], D0, p[2], front,
      { mode: "stand", expr: "nervous", arms: "weigh", facing: 1, tilt: 5, blink: lidAt(t, 1) }, {}, 0.98));
    blob(out, p[0], D0, p[2], 0.98);

    const cExpr = cue<Expr>(t, [[23.4, "stern"], [28.0, "stern"]]);
    const cArms = cue<FrontOpts["arms"]>(t, [[23.4, "point"], [27.5, "fist"], [29.4, "point"]]);
    const cProp: FrontOpts["prop"] = t < 27.5 ? "clipboard" : null;
    out.places.push(person(cam, { i: 3, o: COACH, okey: "coach" }, 0.95, D0, 1.5, front,
      { mode: "stand", expr: cExpr, arms: cProp ? undefined : cArms, prop: cProp, facing: -1, tilt: -5, wave: q(Math.sin(t * 10), 10), blink: lidAt(t, 3) }, {}, 1.04));
    blob(out, 0.95, D0, 1.5, 1.04);
    return;
  }

  if (id === 8) {
    // Lose race at school finish line (golden hour)
    for (let k = 0; k < 3; k++) {
      const rx = Math.min(18.5 + k * 0.45, 15.2 + (t - 30.73) * (3.6 + k * 0.35));
      const rz = -1.4 + k * 1.1;
      const done = rx >= 18.2;
      const v = viewOf(cam, rx, rz, 1, 0);
      out.places.push(person(cam, { i: 30 + k, o: STUDENT(k), okey: `stu${k}` }, rx, D0, rz, done ? front : v,
        { mode: done ? "stand" : "march", expr: done ? "laugh" : "grin", arms: done ? "cheer" : undefined, phase: q((t * 3.2) % 1, 30) },
        { mode: "march", phase: q((t * 3.2) % 1, 30), expr: "grin", stomp: 1.2, stride: 1.4 * v.fs }, 0.98));
      blob(out, rx, D0, rz, 0.98);
    }
    const fallen = t >= 32.65;
    out.places.push(person(cam, { i: 1, o: heroTrain(sh), okey: `hs_${sh}` }, p[0], D0, p[2], fallen ? front : viewOf(cam, p[0], p[2], 1, 0),
      { mode: fallen ? "fall" : "march", expr: fallen ? "dazed" : "pained", sweat: true, blink: lidAt(t, 1) },
      { mode: "march", phase: q((t * 1.1) % 1, 30), expr: "pained", arms: "weigh", sweat: true, stomp: 0.6, stride: 0.5 }, 0.98));
    blob(out, p[0], D0, p[2], 0.98);
    if (fallen) {
      const su = q((t * 0.9) % 1, 24);
      out.fx.push({ key: `stars${su}`, cw: 420, ch: 210, draw: (pn) => fxStars(pn, su), x: p[0], y: 1.55, z: p[2], w: 0.9, h: 0.45 });
    }
    return;
  }

  // Shot 9: expelled, trudging toward exit gate
  const hView = viewOf(cam, p[0], p[2], -1, 0);
  out.places.push(person(cam, { i: 1, o: heroTrain(sh), okey: `hs_${sh}` }, p[0], D0, p[2], hView,
    { mode: "march", expr: "pained", phase: q((t * 0.9) % 1, 30), sweat: true },
    { mode: "march", phase: q((t * 0.9) % 1, 30), expr: "pained", arms: "weigh", sweat: true, stomp: 0.5, stride: 0.48 * hView.fs }, 0.98));
  blob(out, p[0], D0, p[2], 0.98);
  out.places.push(person(cam, { i: 3, o: COACH, okey: "coach" }, -18.2, D0, 1.1, front,
    { mode: "stand", expr: "stern", arms: "point", facing: -1, blink: lidAt(t, 3) }, {}, 1.04));
  blob(out, -18.2, D0, 1.1, 1.04);
};

const stageStadium = (id: number, t: number, cam: CamInfo, out: Stage) => {
  // Dense cheering stadium spectators seated along the 6 grandstand tiers (z = -10.5 .. -21)
  for (let i = 0; i < 42; i++) {
    const tier = i % 3;
    const x = 140 + Math.floor(i / 3) * 6.4 + (tier % 2) * 2.5;
    const z = -10.4 - tier * 2.2;
    const y = 1.2 + tier * 1.1 + 0.25;
    const hop = id >= 13 ? Math.max(0, Math.sin(t * 10 + i * 1.4)) * 0.18 : Math.max(0, Math.sin(t * 4 + i)) * 0.06;
    const cheer = id === 14 || t > BURST_T || i % 3 === 0;
    out.places.push(person(cam, { i: 400 + i, o: SPECTATOR(i), okey: `sp${i % 10}` }, x, y + hop, z, front,
      { mode: "stand", expr: i % 2 ? "laugh" : "grin", arms: cheer ? "cheer" : undefined, wave: q(Math.sin(t * 9 + i), 12), blink: lidAt(t, 400 + i) }, {}, 0.95));
  }

  const p = stadiumHeroPos(t);

  if (id === 12) {
    // Starting blocks: Hero + 4 elite world rivals
    const crouched = t >= 51.0;
    const hExpr = cue<Expr>(t, [[48.5, "smile_closed"], [51.0, "stern"]]);
    out.places.push(person(cam, { i: 1, o: HERO_PRO, okey: "hpro" }, p[0], p[1], p[2], crouched ? { side: true, mirror: false } : front,
      { mode: "stand", expr: hExpr, facing: 1, blink: lidAt(t, 1) },
      { mode: "crouch", expr: hExpr }, 1.0));
    blob(out, p[0], D0, p[2], 1.0);

    [-3, -1, 3, 5].forEach((lz, k) => {
      out.places.push(person(cam, { i: 50 + k, o: RIVAL(k), okey: `rv${k}` }, 152.0, D0, lz, crouched ? { side: true, mirror: false } : front,
        { mode: "stand", expr: "stern", facing: 1, blink: lidAt(t, 50 + k) },
        { mode: "crouch", expr: "stern" }, 1.0));
      blob(out, 152.0, D0, lz, 1.0);
    });
    return;
  }

  if (id === 13) {
    // Explosive race: Hero blasts past elite rivals!
    const preGun = t < GUN_T;
    const flying = t >= FLY_T0 && t < FLY_T1;
    const hView = viewOf(cam, p[0], p[2], 1, 0);
    const hExpr = cue<Expr>(t, [[53.5, "stern"], [FLY_T0, "grin"], [BURST_T, "laugh"]]);
    const hPhase = q((t * (t >= BURST_T ? 5.6 : 4.0)) % 1, 40);
    out.places.push(person(cam, { i: 1, o: HERO_PRO, okey: "hpro" }, p[0], p[1], p[2], preGun || flying || hView.side ? { side: true, mirror: hView.mirror } : front,
      { mode: "march", phase: hPhase, expr: hExpr, arms: "sprint" },
      { mode: preGun ? "crouch" : flying ? "leap" : "march", phase: hPhase, expr: hExpr, stomp: 1.5, stride: 1.7 }, 1.0));
    blob(out, p[0], D0, p[2], 1.0, p[1] > 0.2 ? 0.35 : 1);

    // 4 elite world rivals trailing further and further behind!
    [-3, -1, 3, 5].forEach((lz, k) => {
      const speed = 7.4 + (k % 3) * 0.45;
      const rx = t < GUN_T ? 152.0 : 152.0 + (t - GUN_T) * speed;
      const rv = viewOf(cam, rx, lz, 1, 0);
      const rExpr = t > BURST_T ? "shock" : "stern";
      const rPhase = q((t * 3.6 + k * 0.2) % 1, 30);
      out.places.push(person(cam, { i: 50 + k, o: RIVAL(k), okey: `rv${k}` }, rx, D0, lz, preGun || rv.side ? { side: true, mirror: rv.mirror } : front,
        { mode: "march", phase: rPhase, expr: rExpr, arms: "sprint" },
        { mode: preGun ? "crouch" : "march", phase: rPhase, expr: rExpr, stomp: 1.35, stride: 1.45 * rv.fs }, 1.0));
      blob(out, rx, D0, lz, 1.0);
    });

    // Starting burst, supersonic speed lines, and finish tape break burst
    if (t >= GUN_T && t < GUN_T + 0.8) {
      const u = (t - GUN_T) / 0.8;
      out.fx.push({ key: `burst${q(u, 20)}`, cw: 500, ch: 500, draw: (pn) => fxBurst(pn, q(u, 20), "#ffe08a"), x: 152.4, y: 0.7, z: 1.2, w: 2.5, h: 2.5 });
      out.fx.push({ key: `puff${q(u, 15)}`, cw: 300, ch: 300, draw: (pn) => fxPuff(pn, q(u, 15)), x: 151.6, y: 0.35, z: 1.1, w: 2.0, h: 2.0, soft: true });
    }
    if (t >= FLY_T0) {
      const wu = q((t * 1.8) % 1, 24);
      out.fx.push({ key: `wind${wu}`, cw: 800, ch: 400, draw: (pn) => fxWind(pn, wu), x: p[0] - 1.6, y: p[1] + 1.05, z: p[2] + 0.3, w: 6.5, h: 3.0, soft: true });
      const pu = q((t * 3.0) % 1, 16);
      if (p[1] < 0.25) out.fx.push({ key: `puff${pu}`, cw: 300, ch: 300, draw: (pn) => fxPuff(pn, pu), x: p[0] - 0.8, y: 0.35, z: p[2] + 0.15, w: 1.6, h: 1.6, soft: true });
    }
    if (t >= FINISH_T && t < FINISH_T + 1.1) {
      const fu = (t - FINISH_T) / 1.1;
      out.fx.push({ key: `burst${q(fu, 24)}`, cw: 500, ch: 500, draw: (pn) => fxBurst(pn, q(fu, 24), "#ffd84a"), x: 204.2, y: 1.35, z: 1.0, w: 4.5, h: 4.5 });
    }
    return;
  }

  // Shot 14: Unchallenged Champion atop #1 Podium
  out.places.push(person(cam, { i: 1, o: HERO_PRO, okey: "hpro" }, p[0], p[1], p[2], front,
    { mode: "stand", expr: "laugh", arms: "cheer", wave: q(Math.sin(t * 10), 12), blink: lidAt(t, 1) }, {}, 1.02));
  blob(out, p[0], p[1], p[2], 1.02);

  // Silver & Bronze runners clapping on #2 and #3
  out.places.push(person(cam, { i: 50, o: RIVAL(0), okey: "rv0" }, 212.0, 0.8, -1.0, front,
    { mode: "stand", expr: "smile", arms: "cheer", wave: q(Math.sin(t * 8 + 1), 12), look: 1, blink: lidAt(t, 50) }, {}, 1.0));
  blob(out, 212.0, 0.8, -1.0, 1.0);
  out.places.push(person(cam, { i: 51, o: RIVAL(1), okey: "rv1" }, 216.0, 0.55, -1.0, front,
    { mode: "stand", expr: "smile_closed", arms: "hold", look: -1, blink: lidAt(t, 51) }, {}, 1.0));
  blob(out, 216.0, 0.55, -1.0, 1.0);

  // Confetti celebration
  const cu = q((t * 0.9) % 1, 24);
  out.fx.push({ key: `conf${cu}`, cw: 600, ch: 600, draw: (pn) => fxConfetti(pn, cu), x: 214.0, y: 2.9, z: -0.6, w: 5.5, h: 5.5, soft: true });
  // Golden celebration stars above champion
  const su = q((t * 0.9) % 1, 24);
  out.fx.push({ key: `stars${su}`, cw: 420, ch: 210, draw: (pn) => fxStars(pn, su), x: 214.0, y: 3.55, z: -1.0, w: 1.1, h: 0.55 });
};

/** Everything with a face and 2D effects in shot `id` at time `t` */
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  if (id <= 3 || id === 10 || id === 11) stageHome(id, t, cam, out);
  else if (id >= 4 && id <= 9) stageSchool(id, t, cam, out);
  else stageStadium(id, t, cam, out);
  return out;
};
export { FPS };
