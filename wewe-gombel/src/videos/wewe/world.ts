// Dunia Three.js "Pulang Sebelum Magrib — Wewe Gombel":
// Langit gradien (sore -> ungu magrib -> malam -> teras hangat), matahari/bulan kamera-relatif per shot,
// cahaya lampu jalan & lampu teras menyala saat plot twist, kampung 3D (village.ts), properti beranimasi (props3d.ts),
// serta pool tokoh & efek 2D (cast.ts).
import * as THREE from "three";
import { V, Kit, Ray } from "./build";
import { buildVillage } from "./village";
import { ClotheslineProp, TwigProp, StuckSandalProp, BushSoccerBall } from "./props3d";
import { ctex, cloudHD } from "./paint";
import { LIGHTS, LOOK, LightKey, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { ASPECT } from "./format";
import { FPS, SHOTS, LIGHT_ON_T, camAt, ShotDef, V3 } from "./story";

export const loadKit = () => Promise.resolve({} as Kit);

const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4;
    im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});

const SUN_SHOT: Record<number, { az?: number; el?: number }> = {
  1: { az: 132, el: 34 },
  2: { az: 126, el: 36 },
  3: { az: 124, el: 18 },
  4: { az: 136, el: 28 },
  5: { az: 130, el: 26 },
  6: { az: 110, el: 22 },  // malam biru kontras + halo lampu jalan terfokus di belakang jemuran!
  7: { az: 132, el: 26 },
  8: { az: 134, el: 32 },
  9: { az: 134, el: 34 },
};

const sightLines = (): Ray[] => {
  const out: Ray[] = [];
  const last = SHOTS[SHOTS.length - 1].b - 1;
  for (const s of SHOTS) for (let f = s.a - 8; f < s.b + 8; f += 4) {
    const c = camAt(s.id, Math.max(0, Math.min(f, last))), o = V(...c.pos), look = V(...c.look);
    const fw = look.clone().sub(o), len = fw.length();
    fw.normalize();
    const rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
    const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * ASPECT;
    for (const [sx, sy] of [[0, 0], [-0.6, 0], [0.6, 0], [0, 0.6], [0, -0.4]]) {
      out.push({ o, d: fw.clone().addScaledVector(rt, sx * tx).addScaledVector(up, sy * ty), len, core: sx === 0 && sy === 0 });
    }
  }
  return out;
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 70, 420);
  private sunDisc: THREE.Sprite;
  private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<LightKey, THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private streetLamps: { bulb: THREE.Mesh; halo: THREE.Sprite; pool: THREE.Mesh }[] = [];
  private porchBulb: THREE.Mesh;
  private porchHalo: THREE.Sprite;
  private porchPool: THREE.Mesh;
  private clothesline = new ClotheslineProp();
  private twig = new TwigProp();
  private stuckSandal = new StuckSandalProp();
  private bushBall = new BushSoccerBall();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4();
  private v = new THREE.Vector3();
  private sph = new THREE.Sphere();

  constructor(kit: Kit) {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: {
        c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() },
      },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);

    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(4.0, 3.6, 2.8), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true, transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }

    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);

    this.cloudMaps = {
      day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)),
      twilight: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.twilight.cloud)),
      night: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.night.cloud)),
      porch: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.porch.cloud)),
    };
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + 0.2, d = 560 + (i % 3) * 70;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.08, 1.08, 1.08), transparent: true, depthWrite: false, fog: false }),
      );
      const w = 140 + (i % 4) * 30;
      m.position.set(Math.cos(a) * d, 115 + (i % 4) * 36, Math.sin(a) * d);
      m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m);
      R.add(m);
    }

    buildVillage(R, kit, sightLines());
    R.add(this.clothesline.group, this.twig.group, this.stuckSandal.group, this.bushBall.mesh);

    // Bohlam + halo hangat untuk 4 tiang lampu jalan & 1 lampu teras rumah
    const hTex = haloTex();
    const lampSpots: [number, number, number, number][] = [
      [-1.6, 3.96, 0.33, 3.2], // lampu jalan di belakang jemuran (Shot 6)
      [16.5, 3.68, -1.87, 3.6],
      [23.0, 3.68, -1.87, 3.6],
      [33.5, 3.68, -1.87, 3.6],
    ];
    for (const [lx, ly, lz, sc] of lampSpots) {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 0.85) }));
      bulb.position.set(lx, ly, lz);
      bulb.layers.set(NOINK);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: hTex, color: new THREE.Color(1.4, 1.05, 0.42), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      halo.position.set(lx, ly, lz);
      halo.scale.setScalar(sc);
      halo.renderOrder = 5;
      halo.layers.set(NOINK);
      const pool = new THREE.Mesh(
        new THREE.CircleGeometry(2.4, 24).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: "#ffd878", transparent: true, opacity: 0.24, depthWrite: false }),
      );
      pool.position.set(lx, 0.025, lz);
      pool.layers.set(NOINK);
      R.add(bulb, halo, pool);
      this.streetLamps.push({ bulb, halo, pool });
    }

    // Lampu teras rumah (menyala hangat pada Shot 8 & 9!)
    this.porchBulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.0, 1.0) }));
    this.porchBulb.position.set(0.25, 2.34, -1.25);
    this.porchBulb.layers.set(NOINK);
    this.porchHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: hTex, color: new THREE.Color(1.5, 1.15, 0.55), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.porchHalo.position.set(0.25, 2.34, -1.25);
    this.porchHalo.scale.setScalar(5.5);
    this.porchHalo.renderOrder = 5;
    this.porchHalo.layers.set(NOINK);
    this.porchPool = new THREE.Mesh(
      new THREE.CircleGeometry(3.2, 24).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: "#ffe099", transparent: true, opacity: 0.22, depthWrite: false }),
    );
    this.porchPool.position.set(1.2, 0.03, 0.8);
    this.porchPool.layers.set(NOINK);
    R.add(this.porchBulb, this.porchHalo, this.porchPool);
  }

  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(SUN_SHOT[id]?.az ?? L.az);
    const el = THREE.MathUtils.degToRad(SUN_SHOT[id]?.el ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);

    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = Math.max(THREE.MathUtils.clamp(dist * 1.35 + 8, 14, 90), s.light === "night" ? 26 : 16);
    this.sun.position.copy(focus).addScaledVector(sunDir, 240);
    this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 520; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);

    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term;
    TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);

    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar + 80;
    scene.fog = this.fog; scene.background = null;

    const showMoon = s.light === "night" || s.light === "twilight";
    this.sunDisc.visible = this.sunHalo.visible = showMoon;
    if (showMoon) {
      const mDir = V(-0.45, 0.34, -0.82).normalize();
      this.sunDisc.position.copy(cam.position).addScaledVector(mDir, 880);
      this.sunDisc.scale.setScalar(2 * 880 * Math.tan(THREE.MathUtils.degToRad(2.0)));
      this.sunHalo.position.copy(this.sunDisc.position);
      this.sunHalo.scale.setScalar(2 * 880 * Math.tan(THREE.MathUtils.degToRad(10)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(0.55);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }

    // Lampu jalan menyala di twilight/night/porch; lampu teras menyala hangat saat plot twist
    const lampsOn = s.light === "night" || s.light === "porch" || s.light === "twilight";
    for (const lp of this.streetLamps) {
      lp.bulb.visible = lampsOn;
      lp.halo.visible = s.light === "night" || s.light === "porch";
      lp.pool.visible = s.light === "night" || s.light === "porch";
    }
    const porchOn = t >= LIGHT_ON_T || s.light === "porch";
    this.porchBulb.visible = this.porchHalo.visible = this.porchPool.visible = porchOn;

    // Properti cerita 3D
    this.clothesline.pose(t, id === 6 || id === 7);
    this.twig.pose(t);
    this.stuckSandal.pose(t);
    this.bushBall.mesh.visible = id === 3 || id === 4;

    // Tokoh & efek 2D
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), fwd = V(0, 0, 0);
    cam.getWorldDirection(fwd);
    const st = stage(id, t, { pos: cam.position, right, fwd }, s.light);
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));

    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;

    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft);
      e2.mesh.visible = true;
      e2.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;

    this.pool.flush();
    for (const a of used) a.bind();
    for (const e3 of fused) e3.bind();
    return focus;
  }
}

export type { V3 };
