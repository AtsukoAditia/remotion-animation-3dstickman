// The cast for "Andaikan Beban Utang Jadi Kalung Anjing" as lit flat 2D cards in the 3D world.
import * as THREE from "three";
import { Pen, bodyFront, INK, SKINS, fxBurst, fxPuff, fxStars, fxCreak, Outfit, Expr } from "./toon";
import {
  SHOTS, clamp01, smooth, collarOn, wakePull, krekAt, anchorWalkX, debtPaid,
  BED_POS, SHOP_POS, STREET_POS, ANCHOR_POS, ROOM_POS,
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
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; fwd: THREE.Vector3 };
export type Stage = { places: Place[]; fx: FxPlace[] };

// ---------------- outfits ----------------
const HERO: Outfit = {
  jacket: "#4885c7", pants: "#333a4d", boots: "#2a201b", hat: "hair", hair: "#36251c",
  skin: SKINS[0], collar: { color: "#8a2824", studded: true, heavy: true },
};
const PENDANT_GUY: Outfit = {
  jacket: "#5bb374", pants: "#3f4f6b", boots: "#f4f1ea", hat: "cap", cap: "#f2c14e",
  skin: SKINS[1], collar: { color: "#3d6a99", studded: false, heavy: false },
};
const STRETCH_GUY: Outfit = {
  jacket: "#d96b43", pants: "#3b3f52", boots: "#3a2a22", hat: "hair", hair: "#2b201b",
  skin: SKINS[2], collar: { color: "#7a2323", studded: true, heavy: true },
};
const COWOK_GANTENG: Outfit = {
  jacket: "#252936", pants: "#2b3245", boots: INK, hat: "hair", hair: "#1f1b24",
  quiff: true, skin: "#ffe4c8", collar: { color: "#4f2020", studded: true, heavy: true },
};
const COMMUTER = (v: number): Outfit => ({
  jacket: ["#6c7a89", "#8c4a58", "#567d6a", "#9c7244", "#5b598a"][v % 5],
  pants: "#323745", boots: "#2a2320", hat: v % 2 ? "hair" : "beanie",
  hair: ["#4a3426", "#2a201a", "#7a5430"][v % 3], cap: ["#4a6a8a", "#a84a42"][v % 2],
  skin: SKINS[v % 4], collar: { color: "#6a2525", studded: true, heavy: true },
});

const q = (v: number, n = 60) => Math.round(v * n) / n;
const tier = (d: number): [number, number, number] => d < 3.6 ? [1680, 2800, 2.8] : d < 8 ? [1080, 1800, 1.8] : [600, 1000, 1.0];

export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const t = f / 30;
  const places: Place[] = [];
  const fx: FxPlace[] = [];

  const addActor = (
    name: string, o: Outfit, x: number, y: number, z: number,
    opts: Parameters<typeof bodyFront>[1] extends never ? never : Parameters<typeof bodyFront>[2],
    extra: { scale?: number; mirror?: boolean } = {},
  ) => {
    const d = cam.pos.distanceTo(new THREE.Vector3(x, y + 1, z));
    const [cw, ch, k] = tier(d);
    const key = `${name}_${cw}_${q(opts.phase ?? 0)}_${opts.expr}_${opts.mode}_${q(opts.tilt ?? 0, 20)}_${q(opts.headTilt ?? 0, 20)}_${opts.neckStretch ?? 0}_${opts.collar ? 1 : 0}_${opts.tears ? 1 : 0}_${String(opts.prop ?? "")}_${opts.arms ?? ""}_${q(opts.look ?? 0, 10)}`;
    places.push({
      key, x, y, z, scale: extra.scale ?? 1, mirror: extra.mirror, size: [cw, ch, k],
      draw: (p) => bodyFront(p, o, { ...opts, light: 125 }),
    });
    // soft contact shadow blob under feet
    fx.push({
      key: `blob_${name}`, cw: 128, ch: 128,
      draw: (p) => {
        const g = p.g.createRadialGradient(64, 64, 8, 64, 64, 60);
        g.addColorStop(0, "rgba(25,18,30,0.42)");
        g.addColorStop(1, "rgba(25,18,30,0)");
        p.g.fillStyle = g; p.g.fillRect(0, 0, 128, 128);
      },
      x, y: y + 0.012, z, w: 0.72 * (extra.scale ?? 1), h: 0.72 * (extra.scale ?? 1), flat: true, soft: true,
    });
    void cw; void ch; void k;
  };

  if (id === 1) {
    // Hero sitting on bedroom edge, collar snaps on at t=4.0s
    const cOn = collarOn(t) > 0.1;
    const expr: Expr = t < 3.8 ? "neutral" : t < 7.5 ? "shock" : "nervous";
    const tilt = t < 7.5 ? 0 : 12 * smooth((t - 7.5) / 1.5);
    addActor("hero1", HERO, BED_POS[0], 0.36, -0.45, {
      mode: "sit", expr, look: t > 7.5 ? 0 : Math.sin(t * 2) * 0.4,
      collar: cOn, tilt, headTilt: tilt * 0.9, seed: 1,
      arms: cOn && t < 7.0 ? "shrug" : undefined,
    });
    if (f >= 125 && f < 138) {
      const u = (f - 125) / 13;
      fx.push({ key: `burst1_${f}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, u, "#ffe082"), x: 0, y: 1.28, z: -0.2, w: 0.65, h: 0.65, soft: true });
    }
  } else if (id === 2) {
    // Eyes snap open, then weight slams down pulling neck forward
    const pull = wakePull(t);
    addActor("hero2", HERO, BED_POS[0], 0, 0.05, {
      mode: "stand", expr: pull < 0.25 ? "shock" : "pained",
      collar: true, tilt: 22 * pull, headTilt: 28 * pull, seed: 1,
      arms: pull > 0.3 ? "hold" : "up",
    });
    if (f >= 465 && f < 478) {
      const u = (f - 465) / 13;
      fx.push({ key: `puff2_${f}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, u), x: 0.28, y: 0.25, z: 0.22, w: 0.85, h: 0.85, soft: true });
    }
  } else if (id === 3) {
    // Left: happy tiny pendant guy. Right: stretched-neck shopper with bags
    addActor("pendant", PENDANT_GUY, SHOP_POS[0] - 1.45, 0, 0.1, {
      mode: "stroll", phase: (t * 0.9) % 1, expr: "grin", collar: true, seed: 3,
    });
    addActor("stretch", STRETCH_GUY, SHOP_POS[0] + 1.35, 0, 0.05, {
      mode: "stroll", phase: (t * 0.45) % 1, expr: "pained", collar: true,
      neckStretch: 52, tilt: 14, headTilt: 16, prop: "shopping", seed: 4,
    });
    // background shopper
    addActor("shopBg", COMMUTER(2), SHOP_POS[0] - 3.6, 0, -1.6, {
      mode: "stroll", phase: (t * 0.6 + 0.3) % 1, expr: "nervous", collar: true, tilt: 12, seed: 8,
    }, { scale: 0.95 });
  } else if (id === 4) {
    // Horror-comedy street: hunched commuters dragging truck-tire weights + neck krek!
    const k = krekAt(t);
    addActor("comm0", COMMUTER(0), STREET_POS[0] - 0.9, 0, 0.3, {
      mode: "march", phase: (t * 0.55) % 1, expr: k > 0.2 ? "shock" : "pained",
      collar: true, tilt: 24 + 5 * Math.sin(t * 7), headTilt: k > 0.2 ? -8 : 20,
      look: t > 32.8 ? 1 : 0, seed: 10,
    });
    addActor("comm1", COMMUTER(1), STREET_POS[0] + 1.15, 0, -0.35, {
      mode: "march", phase: (t * 0.5 + 0.4) % 1, expr: "pained",
      collar: true, tilt: 26 + 4 * Math.cos(t * 6), headTilt: 22, seed: 11,
    });
    addActor("comm2", COMMUTER(2), STREET_POS[0] - 2.6, 0, -1.1, {
      mode: "march", phase: (t * 0.45 + 0.2) % 1, expr: "nervous",
      collar: true, tilt: 22, headTilt: 18, seed: 12,
    });
    if (f >= 996 && f < 1018) {
      fx.push({ key: `creak4_${f}`, cw: 300, ch: 300, draw: (p) => fxCreak(p, (f - 996) / 22), x: STREET_POS[0] - 0.55, y: 1.55, z: 0.35, w: 0.7, h: 0.7, soft: true });
    }
  } else if (id === 5) {
    // Cowok ganteng dragging giant ship anchor, forcing cool smile with teary eyes
    const cx = anchorWalkX(t);
    const teary = t >= 44.0;
    addActor("ganteng", COWOK_GANTENG, cx, 0, 0.2, {
      mode: "march", phase: (t * 0.38) % 1,
      expr: "smile", tears: teary, collar: true,
      tilt: 18, headTilt: 12, look: 0.4, seed: 20,
    });
    if (f % 14 < 7) {
      fx.push({ key: `puff5_${f % 7}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, (f % 7) / 7), x: cx - 1.35, y: 0.22, z: 0.25, w: 0.75, h: 0.75, soft: true });
    }
  } else if (id === 6) {
    // Scissors & saw fail -> debt paid relieves -> prepay almost snapping neck
    const paid = debtPaid(t);
    const tool = t < 49.0 ? "scissors" : t < 50.6 ? "saw" : null;
    addActor("hero6", HERO, ROOM_POS[0] - 0.35, 0, -0.1, {
      mode: "stand",
      expr: paid > 0.6 ? "relief" : "pained",
      collar: paid < 0.85,
      prop: tool,
      phase: (t * 1.4) % 1,
      tilt: paid > 0.6 ? 0 : 12 * (1 - paid),
      arms: paid > 0.6 ? "cheer" : undefined,
      seed: 1,
    });
    if ((f >= 1456 && f < 1468) || (f >= 1498 && f < 1510)) {
      const u = f < 1480 ? (f - 1456) / 12 : (f - 1498) / 12;
      fx.push({ key: `burst6_${f}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, u, "#ffe082"), x: ROOM_POS[0] - 0.3, y: 1.35, z: 0.15, w: 0.55, h: 0.55, soft: true });
    }
    // Pre-payday struggling guy on right
    addActor("prepay", COMMUTER(3), ROOM_POS[0] + 1.45, 0, -0.25, {
      mode: "stand", expr: "dazed", collar: true, tilt: 28, headTilt: 34, seed: 25,
    });
    fx.push({ key: `stars6_${f % 24}`, cw: 420, ch: 210, draw: (p) => fxStars(p, (f % 24) / 24), x: ROOM_POS[0] + 1.75, y: 1.8, z: -0.2, w: 0.7, h: 0.35, soft: true });
  } else if (id === 7) {
    // Finale: hero looks left/right, neighbor's neck pinned to floor
    const look = t > 60.2 && t < 62.5 ? Math.sin((t - 60.2) * 4.5) : 0;
    addActor("hero7", HERO, STREET_POS[0] - 0.15, 0, 0.25, {
      mode: "stand", expr: t > 62.5 ? "stern" : "neutral", look, collar: true, seed: 1,
    });
    addActor("pinned", COMMUTER(4), STREET_POS[0] + 1.3, 0, 0.1, {
      mode: "sit", expr: "dazed", collar: true, tilt: 48, headTilt: 32, seed: 30,
    });
    addActor("bg7", COMMUTER(1), STREET_POS[0] - 2.3, 0, -1.5, {
      mode: "stroll", phase: (t * 0.5) % 1, expr: "nervous", collar: true, tilt: 18, seed: 31,
    });
  }

  // Ensure SHOTS reference doesn't get tree-shaken unused
  void SHOTS; void clamp01;
  return { places, fx };
};
