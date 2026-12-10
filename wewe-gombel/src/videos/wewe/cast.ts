// Cast 2D "Pulang Sebelum Magrib — Wewe Gombel":
// Tokoh Bima (kaos biru, celana cokelat, sandal hijau, rambut jabrik), Ibu (sanggul, daster batik merah-krem, sapu lidi),
// teman-teman bermain, serta efek 2D (angin dingin, percikan krek, debu lari, bintang pusing, garis gemetar).
import * as THREE from "three";
import { Pen, bodyFront, bodySide, INK, SKINS, fxBurst, fxPuff, fxStars, fxCreak, fxShadow, fxContact, Outfit, Expr, FrontOpts, SideOpts } from "./toon";
import { LightKey } from "./lights";
import {
  FPS, D0, V3, clamp01,
  bimaPosAt, ibuPosAt, CHILL_T, KREK_T, TURN_T, BULGE_T, RUN_T0, SNAG_T, LAUGH_T, DEADPAN_T, TWIG_AT,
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

const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);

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

// ---------------- karakter cerita ----------------
const BIMA: Outfit = {
  jacket: "#3578d4", pants: "#593e2b", boots: "#39b552", sandals: "#39b552",
  hat: "hair", hair: "#1e1922", hairStyle: "spiky", collar: "#e8f2ff", build: "kid", skin: SKINS[0],
};
const IBU: Outfit = {
  jacket: "#c9433d", dress: "#ba3b38", floralDress: true, pants: "#8a2f2e", boots: "#9a643d", sandals: "#a87042",
  hat: "hair", hair: "#1e1922", hairStyle: "bun", build: "adult", skin: SKINS[0],
};
const IBU_SILHOUETTE: Outfit = {
  ...IBU, silhouette: true,
};
const FRIEND = (v: number): Outfit => ({
  jacket: v === 0 ? "#e2803c" : "#44a064",
  pants: "#3a3e4d",
  boots: "#f0ece0",
  hat: v === 0 ? "cap" : "hair",
  cap: "#d6483c",
  hair: "#251c1a",
  hairStyle: "curly",
  build: "kid",
  skin: SKINS[v + 1],
});

const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: LightKey = "day";

const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: Math.abs(c) < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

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

const CONTACT: Record<LightKey, [number, number, number]> = {
  day: [0.2, 0.21, 0.33],
  twilight: [0.22, 0.19, 0.36],
  night: [0.18, 0.21, 0.36],
  porch: [0.24, 0.2, 0.33],
};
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
    g.strokeStyle = `rgba(215,235,255,${(0.88 * a).toFixed(3)})`; g.lineWidth = 12 - k * 1.4; g.stroke();
  }
};

export const stage = (id: number, t: number, cam: CamInfo, lightKey: LightKey): Stage => {
  LNAME = lightKey;
  const out: Stage = { places: [], fx: [] };
  const bp = bimaPosAt(t);

  // ---- Shot 1: Peringatan Ibu di teras rumah ----
  if (id === 1) {
    const ip = ibuPosAt(t);
    const iExpr = cue<Expr>(t, [[0, "stern"], [2.8, "shock"]]);
    out.places.push(person(cam, { i: 2, o: IBU, okey: "ibu" }, ip[0], ip[1], ip[2], front,
      { mode: "stand", expr: iExpr, arms: "pointUp", facing: 1, blink: lidAt(t, 2), tilt: 3 }, {}, 1.0));
    blob(out, ip[0], D0, ip[2], 1.0);

    const bExpr = cue<Expr>(t, [[0, "neutral"], [2.1, "whistle"], [3.6, "smile"]]);
    const bLook = t > 2.0 ? -0.75 : -0.3;
    out.places.push(person(cam, { i: 1, o: BIMA, okey: "bima" }, bp[0], bp[1], bp[2], front,
      { mode: "stand", expr: bExpr, prop: "soccer", look: bLook, facing: -1, blink: lidAt(t, 1) }, {}, 0.92));
    blob(out, bp[0], D0, bp[2], 0.85);
    return out;
  }

  // ---- Shot 2: Bima nyengir kuda depan pos ronda ----
  if (id === 2) {
    const phase = q((t * 1.35) % 1, 36);
    const bExpr = cue<Expr>(t, [[4.8, "grin"], [6.7, "laugh"], [8.4, "grin"]]);
    const wave = Math.sin(t * 7) * 0.45;
    out.places.push(person(cam, { i: 1, o: BIMA, okey: "bima" }, bp[0], bp[1], bp[2], front,
      { mode: "stroll", phase, expr: bExpr, arms: t > 6.5 && t < 9.8 ? "shrug" : "holdBall", prop: "soccer", wave, facing: 1, blink: lidAt(t, 1) },
      {}, 0.96));
    blob(out, bp[0], D0, bp[2], 0.88);
    return out;
  }

  // ---- Shot 3: Teman bubar, langit ungu gelap, Bima cari bola & menggigil ----
  if (id === 3) {
    // Dua teman berjalan menjauh ke kiri menuju rumah (terlihat di wide Shot 3 awal)
    const uF = clamp01((t - 11.2) / 5.5);
    for (const [idx, x0, z0] of [[0, 56.2, -1.6], [1, 54.8, -2.5]] as const) {
      const fx = x0 - 6.8 * uF;
      if (fx > 44.0) {
        const vw = viewOf(cam, fx, z0, -1, 0);
        const ph = q((t * 1.5 + idx * 0.35) % 1, 30);
        out.places.push(person(cam, { i: 10 + idx, o: FRIEND(idx), okey: `fr_${idx}` }, fx, D0, z0, vw,
          { mode: "march", phase: ph, expr: "neutral" },
          { mode: "march", phase: ph, expr: "neutral", stride: 0.9 * vw.fs }, 0.88));
        blob(out, fx, D0, z0, 0.8);
      }
    }

    const shivering = t >= CHILL_T;
    const jitter = shivering ? Math.sin(t * 48) * 0.025 : 0;
    const bExpr: Expr = t >= 19.3 ? "shiver" : shivering ? "nervous" : "stern";
    out.places.push(person(cam, { i: 1, o: BIMA, okey: "bima" }, bp[0] + jitter, bp[1], bp[2],
      shivering ? front : { side: true, mirror: false },
      { mode: "stand", expr: bExpr, arms: "shiver", sweat: shivering, blink: lidAt(t, 1), tilt: shivering ? 4 * Math.sin(t * 40) : 0 },
      { mode: "crouch", expr: "stern", blink: lidAt(t, 1) }, 0.94));
    blob(out, bp[0], D0, bp[2], 0.86);

    if (t >= CHILL_T && t < 20.6) {
      const wu = q(((t - CHILL_T) * 0.65) % 1, 18);
      out.fx.push({ key: `wind${wu}`, cw: 600, ch: 400, draw: (pn) => fxWind(pn, wu), x: bp[0] - 0.3, y: 1.35, z: bp[2] + 0.5, w: 3.4, h: 2.2, soft: true });
      if (t >= 19.3) {
        const cu = q(((t - 19.3) * 3) % 1, 12);
        out.fx.push({ key: `creak${cu}`, cw: 300, ch: 300, draw: (pn) => fxCreak(pn, cu), x: bp[0], y: 1.92, z: bp[2], w: 0.9, h: 0.9 });
      }
    }
    return out;
  }

  // ---- Shot 4: "KREK!" ranting patah -> Bima menoleh melotot lebar ----
  if (id === 4) {
    const turned = t >= TURN_T;
    const bulged = t >= BULGE_T;
    const jitter = bulged ? Math.sin(t * 55) * 0.03 : 0;
    const bExpr: Expr = bulged ? "shock" : turned ? "nervous" : "stern";
    out.places.push(person(cam, { i: 1, o: BIMA, okey: "bima" }, bp[0] + jitter, bp[1], bp[2], front,
      { mode: "stand", expr: bExpr, arms: bulged ? "up" : "shiver", facing: turned ? -1 : 1, headTilt: turned ? -7 : 0, look: turned ? -0.9 : 0.4, sweat: turned, blink: bulged ? 0 : lidAt(t, 1) },
      {}, 0.96));
    blob(out, bp[0], D0, bp[2], 0.88);

    if (t >= KREK_T && t < KREK_T + 0.65) {
      const u = q((t - KREK_T) / 0.65, 20);
      out.fx.push({ key: `krekBurst${u}`, cw: 500, ch: 500, draw: (pn) => fxBurst(pn, u, "#ffe08a"), x: TWIG_AT[0], y: 0.48, z: TWIG_AT[2] + 0.15, w: 1.4, h: 1.4 });
      out.fx.push({ key: `krekPuff${u}`, cw: 300, ch: 300, draw: (pn) => fxPuff(pn, u), x: TWIG_AT[0], y: 0.35, z: TWIG_AT[2] + 0.1, w: 1.0, h: 1.0, soft: true });
    }
    if (bulged) {
      const cu = q(((t - BULGE_T) * 3) % 1, 12);
      out.fx.push({ key: `shockCreak${cu}`, cw: 300, ch: 300, draw: (pn) => fxCreak(pn, cu), x: bp[0], y: 1.98, z: bp[2], w: 0.95, h: 0.95 });
    }
    return out;
  }

  // ---- Shot 5: Lari terbirit-birit & sandal nyangkut di batu ----
  if (id === 5) {
    const snagged = t >= SNAG_T;
    if (!snagged) {
      const ph = q((t * 3.4) % 1, 30);
      out.places.push(person(cam, { i: 1, o: BIMA, okey: "bima" }, bp[0], bp[1], bp[2], { side: true, mirror: true },
        {},
        { mode: "march", phase: ph, expr: "shock", arms: "sprint", sweat: true, stomp: 1.3, stride: 1.15 }, 0.94));
      blob(out, bp[0], D0, bp[2], 0.86);
      const pu = q((t * 4) % 1, 14);
      out.fx.push({ key: `runPuff${pu}`, cw: 300, ch: 300, draw: (pn) => fxPuff(pn, pu), x: bp[0] + 0.6, y: 0.32, z: bp[2] + 0.1, w: 1.05, h: 1.05, soft: true });
      const wu = q((t * 2.5) % 1, 14);
      out.fx.push({ key: `runWind${wu}`, cw: 600, ch: 400, draw: (pn) => fxWind(pn, wu), x: bp[0] + 0.8, y: 1.15, z: bp[2] + 0.3, w: 2.8, h: 1.8, soft: true });
    } else {
      const su = clamp01((t - SNAG_T) / 0.45);
      out.places.push(person(cam, { i: 1, o: BIMA, okey: "bima" }, bp[0], bp[1], bp[2], front,
        { mode: "fall", expr: "pained", sweat: true, facing: -1, tilt: -20 * su }, {}, 0.94, 0.22 * su));
      blob(out, bp[0], D0, bp[2], 0.95);
      const st = q((t * 1.4) % 1, 20);
      out.fx.push({ key: `snagStars${st}`, cw: 420, ch: 210, draw: (pn) => fxStars(pn, st), x: bp[0] - 0.1, y: 1.48, z: bp[2] + 0.15, w: 1.1, h: 0.55 });
      if (t < SNAG_T + 0.45) {
        const pu = q((t - SNAG_T) / 0.45, 16);
        out.fx.push({ key: `tripPuff${pu}`, cw: 300, ch: 300, draw: (pn) => fxPuff(pn, pu), x: 21.4, y: 0.35, z: 0.85, w: 1.15, h: 1.15, soft: true });
      }
    }
    return out;
  }

  // ---- Shot 6: Over-shoulder Bima gemetar melihat siluet tinggi besar di depan lampu jalan ----
  if (id === 6) {
    const jitter = Math.sin(t * 42) * 0.02;
    const ip = ibuPosAt(t);
    const armLift = clamp01((t - 38.0) / 2.2);
    const bob = t >= LAUGH_T ? Math.sin(t * 16) * 0.04 : 0;
    // Siluet tinggi besar (Ibu di atas bangku mengangkat tangan di depan jemuran daster)
    out.places.push(person(cam, { i: 2, o: IBU_SILHOUETTE, okey: "ibu_sil" }, ip[0], ip[1] + bob, ip[2], front,
      { mode: "stand", expr: "neutral", arms: armLift > 0.4 ? "clip" : "hold", prop: "clothespin", tilt: 2 * Math.sin(t * 3) }, {}, 1.14));
    // Bima gemetar di foreground kanan-bawah
    out.places.push(person(cam, { i: 1, o: BIMA, okey: "bima" }, bp[0] + jitter, bp[1], bp[2], front,
      { mode: "stand", expr: t >= LAUGH_T ? "shock" : "nervous", arms: "shiver", facing: -1, look: -0.8, sweat: true, blink: 0 }, {}, 0.92));
    blob(out, bp[0], D0, bp[2], 0.85);
    return out;
  }

  // ---- Shot 7: Bima pasrah menutup mata rapat ----
  if (id === 7) {
    const jitter = Math.sin(t * 36) * 0.018;
    out.places.push(person(cam, { i: 1, o: BIMA, okey: "bima" }, bp[0] + jitter, bp[1], bp[2], front,
      { mode: "sit", expr: "pained", arms: "shiver", sweat: true, facing: -1, blink: 1 }, {}, 0.94));
    blob(out, bp[0], D0, bp[2], 0.9);
    const ip = ibuPosAt(t);
    out.places.push(person(cam, { i: 2, o: IBU_SILHOUETTE, okey: "ibu_sil" }, ip[0], ip[1], ip[2], front,
      { mode: "stand", expr: "neutral", arms: "broom", prop: ["sapulidi", 0.0] }, {}, 1.0));
    return out;
  }

  // ---- Shot 8: Lampu teras menyala hangat -> Bima ngintip -> Ternyata Ibu jemur daster! ----
  if (id === 8) {
    const peekExpr: Expr = t < 48.25 ? "peek" : "shock";
    out.places.push(person(cam, { i: 1, o: BIMA, okey: "bima" }, bp[0], bp[1], bp[2], front,
      { mode: "sit", expr: peekExpr, arms: "shrug", look: -0.7, facing: -1, blink: 0 }, {}, 0.94));
    blob(out, bp[0], D0, bp[2], 0.9);

    const ip = ibuPosAt(t);
    out.places.push(person(cam, { i: 2, o: IBU, okey: "ibu" }, ip[0], ip[1], ip[2], front,
      { mode: "stand", expr: "smile_closed", arms: "broom", prop: ["sapulidi", 0.08], look: 0.6, blink: lidAt(t, 2) }, {}, 1.0));
    blob(out, ip[0], ip[1], ip[2], 0.95);
    return out;
  }

  // ---- Shot 9: Celetukan jam delapan & tatapan sapu lidi ----
  const ip = ibuPosAt(t);
  const broomRaise = clamp01((t - DEADPAN_T) / 0.85);
  const bExpr: Expr = t >= DEADPAN_T ? "nervous" : "smile";
  out.places.push(person(cam, { i: 1, o: BIMA, okey: "bima" }, bp[0], bp[1], bp[2], front,
    { mode: "stand", expr: bExpr, arms: "scratch", look: -0.85, facing: -1, sweat: t >= DEADPAN_T, blink: lidAt(t, 1) }, {}, 0.94));
  blob(out, bp[0], D0, bp[2], 0.88);

  out.places.push(person(cam, { i: 2, o: IBU, okey: "ibu" }, ip[0], ip[1], ip[2], front,
    { mode: "stand", expr: "stern", arms: "broom", prop: ["sapulidi", 0.15 + 0.85 * broomRaise], look: 0.7, facing: 1, blink: 0 }, {}, 1.0));
  blob(out, ip[0], D0, ip[2], 0.96);
  return out;
};
