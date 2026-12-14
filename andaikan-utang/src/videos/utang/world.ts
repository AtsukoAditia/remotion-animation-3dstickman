// The 3D world for "Andaikan Beban Utang Jadi Kalung Anjing":
// Sky, sun/shadow rig, toon shading uniforms, procedural sets (street.ts), 3D debt weights & chains (neckweights.ts), and 2D cast (cast.ts).
import * as THREE from "three";
import { V, lam, Kit, Strand } from "./build";
import { buildSets } from "./street";
import { makeIronBall, makePendant, makeTruckTireWeight, makeShipAnchor, makeCoin, setChainBetween } from "./neckweights";
import { ctex, cloudHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import {
  FPS, SHOTS, camAt, ShotDef, smooth,
  BED_POS, SHOP_POS, STREET_POS, ANCHOR_POS, ROOM_POS,
  collarOn, hookWeightScale, wakePull, anchorWalkX, debtPaid,
} from "./story";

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
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});

const SUN_SHOT: Record<number, { az?: number; el?: number }> = {
  1: { az: 132, el: 34 },
  2: { az: 132, el: 34 },
  5: { az: 142, el: 24 },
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
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite;
  private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4();
  private v = new THREE.Vector3();
  private sph = new THREE.Sphere();

  // 3D debt props
  private propsGroup = new THREE.Group();
  private balls: THREE.Group[] = [];
  private tires: THREE.Group[] = [];
  private pendant = makePendant();
  private anchor = makeShipAnchor();
  private coins: THREE.Mesh[] = [];
  private chains: Strand[] = [];
  private anchorChain: Strand;

  constructor(_kit: Kit) {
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

    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending,
    }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }

    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.sun, this.sun.target);

    this.cloudMaps = {
      day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)),
      golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)),
    };
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }),
      );
      const w = 140 + (i % 4) * 30;
      m.position.set(Math.cos(a) * d, 110 + (i % 4) * 34, Math.sin(a) * d);
      m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    buildSets(R);

    // 3D debt props pool
    const chainMat = lam("chainHD", () => ({ color: "#7a8490" }));
    for (let i = 0; i < 4; i++) {
      const b = makeIronBall(0.24);
      this.balls.push(b); this.propsGroup.add(b);
      const st = new Strand(13, 0.05, 0.055, chainMat, 1, true);
      this.chains.push(st); this.propsGroup.add(st.mesh);
    }
    for (let i = 0; i < 3; i++) {
      const tw = makeTruckTireWeight();
      this.tires.push(tw); this.propsGroup.add(tw);
    }
    for (let i = 0; i < 3; i++) {
      const c = makeCoin();
      this.coins.push(c); this.propsGroup.add(c);
    }
    this.anchorChain = new Strand(13, 0.08, 0.095, chainMat, 1, true);
    this.propsGroup.add(this.pendant, this.anchor, this.anchorChain.mesh);
    R.add(this.propsGroup);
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
    const az = THREE.MathUtils.degToRad(SUN_SHOT[id]?.az ?? L.az), el = THREE.MathUtils.degToRad(SUN_SHOT[id]?.el ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  private poseDebtProps(id: number, t: number) {
    for (const b of this.balls) b.visible = false;
    for (const tw of this.tires) tw.visible = false;
    for (const c of this.coins) c.visible = false;
    for (const ch of this.chains) ch.mesh.visible = false;
    this.pendant.visible = false;
    this.anchor.visible = false;
    this.anchorChain.mesh.visible = false;

    const showChain = (i: number, a: THREE.Vector3, b: THREE.Vector3, sag = 0.1) => {
      this.chains[i].mesh.visible = true;
      setChainBetween(this.chains[i], a, b, sag);
    };

    if (id === 1) {
      const on = collarOn(t);
      if (on > 0.1) {
        const sc = hookWeightScale(t);
        const dropY = t > 9.3 ? 0.36 : 0.95 - 0.55 * smooth((t - 7.6) / 1.5);
        this.balls[0].visible = true;
        this.balls[0].position.set(BED_POS[0] + 0.24, dropY, -0.18);
        this.balls[0].scale.setScalar(sc * on);
        showChain(0, V(BED_POS[0] + 0.04, 1.38, -0.4), V(BED_POS[0] + 0.24, dropY + 0.48 * sc * on, -0.18), 0.08);
      }
    } else if (id === 2) {
      const pull = wakePull(t);
      const ballY = 0.55 * (1 - pull);
      this.balls[0].visible = true;
      this.balls[0].position.set(BED_POS[0] + 0.28, ballY, 0.24);
      this.balls[0].scale.setScalar(1.25);
      showChain(0, V(BED_POS[0] + 0.12, 1.32 - 0.28 * pull, 0.06), V(BED_POS[0] + 0.28, ballY + 0.58, 0.24), 0.04);
    } else if (id === 3) {
      this.pendant.visible = true;
      this.pendant.position.set(SHOP_POS[0] - 1.45, 1.24, 0.16);
      this.balls[0].visible = true;
      this.balls[0].position.set(SHOP_POS[0] + 1.65, 0, 0.2);
      this.balls[0].scale.setScalar(1.3);
      showChain(0, V(SHOP_POS[0] + 1.44, 1.36, 0.08), V(SHOP_POS[0] + 1.65, 0.62, 0.2), 0.08);
    } else if (id === 4) {
      const spots = [
        [STREET_POS[0] - 0.9, 0.3, -1.62, 0.36],
        [STREET_POS[0] + 1.15, -0.35, 0.42, -0.3],
        [STREET_POS[0] - 2.6, -1.1, -3.3, -1.05],
      ];
      spots.forEach(([cx, cz, tx, tz], i) => {
        this.tires[i].visible = true;
        this.tires[i].position.set(tx, 0, tz);
        this.tires[i].rotation.y = 0.25;
        showChain(i, V(cx - 0.12, 1.18, cz), V(tx + 0.15, 0.95, tz), 0.14);
      });
    } else if (id === 5) {
      const cx = anchorWalkX(t);
      this.anchor.visible = true;
      this.anchor.position.set(cx - 0.72, 0, 0.24);
      this.anchorChain.mesh.visible = true;
      setChainBetween(this.anchorChain, V(cx + 0.06, 1.24, 0.2), V(cx - 0.68, 0.18, 0.24), 0.18);
    } else if (id === 6) {
      const paid = debtPaid(t);
      const sc = Math.max(0.08, 1.15 * (1 - paid));
      if (paid < 0.92) {
        this.balls[0].visible = true;
        this.balls[0].position.set(ROOM_POS[0] - 0.08, 0, 0.06);
        this.balls[0].scale.setScalar(sc);
        showChain(0, V(ROOM_POS[0] - 0.3, 1.32, -0.06), V(ROOM_POS[0] - 0.08, 0.48 * sc, 0.06), 0.08);
      }
      // Flying coins during debt payment
      if (t >= 50.8 && t <= 53.6) {
        const u = smooth((t - 50.8) / 1.4);
        this.coins.forEach((c, i) => {
          c.visible = true;
          c.position.set(ROOM_POS[0] + 0.5 - 0.58 * u + i * 0.08, 1.1 + 0.25 * Math.sin(u * Math.PI + i), 0.1 + i * 0.06);
          c.rotation.y = t * 5 + i;
        });
      }
      // Pre-payday guy weight on right
      this.balls[1].visible = true;
      this.balls[1].position.set(ROOM_POS[0] + 1.72, 0, -0.08);
      this.balls[1].scale.setScalar(1.35);
      showChain(1, V(ROOM_POS[0] + 1.58, 1.05, -0.22), V(ROOM_POS[0] + 1.72, 0.64, -0.08), 0.06);
    } else if (id === 7) {
      this.balls[0].visible = true;
      this.balls[0].position.set(STREET_POS[0] + 0.1, 0, 0.36);
      this.balls[0].scale.setScalar(0.55);
      showChain(0, V(STREET_POS[0] - 0.12, 1.36, 0.25), V(STREET_POS[0] + 0.1, 0.28, 0.36), 0.06);

      this.balls[1].visible = true;
      this.balls[1].position.set(STREET_POS[0] + 1.56, 0, 0.22);
      this.balls[1].scale.setScalar(1.55);
      showChain(1, V(STREET_POS[0] + 1.48, 0.72, 0.1), V(STREET_POS[0] + 1.56, 0.72, 0.22), 0.04);
    }
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);

    // ---- light rig ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = Math.max(12, Math.min(80, dist * 1.3 + 8));
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 520; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term;
    TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);

    // ---- sky, fog, sun disc, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar + 80;
    scene.fog = this.fog; scene.background = null;

    const showSun = s.light === "golden" && s.place !== "bed";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 850);
      this.sunHalo.position.copy(cam.position).addScaledVector(sunDir, 845);
      this.sunDisc.scale.setScalar(80); this.sunHalo.scale.setScalar(360);
    }
    this.clouds.forEach((m, i) => {
      (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[s.light][i % 4];
      m.lookAt(cam.position);
    });

    // ---- 3D debt weights & chains ----
    this.poseDebtProps(id, t);

    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const fwd = V(0, 0, 0); cam.getWorldDirection(fwd);
    const st = stage(id, f, { pos: cam.position, right, fwd });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [1080, 1800, 1.8];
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
