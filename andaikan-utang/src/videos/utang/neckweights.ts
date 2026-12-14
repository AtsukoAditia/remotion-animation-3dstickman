// Procedural 3D debt-collar props: iron bell weights, tiny pendant, truck-tire iron weight, giant ship anchor, and coins.
import * as THREE from "three";
import { lam, Strand } from "./build";

const ironMat = () => lam("debtIron", () => ({ color: "#434a54" }));
const darkIronMat = () => lam("debtDarkIron", () => ({ color: "#2d323a" }));
const goldMat = () => lam("debtGold", () => ({ color: "#f0c243" }));

/** Spherical iron ball weight with top shackle lug */
export const makeIronBall = (radius = 0.24) => {
  const g = new THREE.Group();
  const ball = new THREE.Mesh(new THREE.SphereGeometry(radius, 18, 14), ironMat());
  ball.position.y = radius;
  ball.castShadow = true; ball.receiveShadow = true;
  const lug = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.28, radius * 0.08, 8, 16), darkIronMat());
  lug.position.y = radius * 2.02;
  lug.castShadow = true;
  g.add(ball, lug);
  return g;
};

/** Tiny gold pendant for the low-debt character */
export const makePendant = () => {
  const g = new THREE.Group();
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16).rotateX(Math.PI / 2), goldMat());
  coin.castShadow = true;
  g.add(coin);
  return g;
};

/** Heavy iron weight the size of a truck tire ("bandul besi segede ban truk") */
export const makeTruckTireWeight = () => {
  const g = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.16, 12, 24), darkIronMat());
  tire.position.y = 0.52;
  tire.castShadow = true; tire.receiveShadow = true;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 16).rotateX(Math.PI / 2), ironMat());
  hub.position.y = 0.52;
  hub.castShadow = true; hub.receiveShadow = true;
  const lug = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 8, 14), ironMat());
  lug.position.y = 1.05;
  lug.castShadow = true;
  g.add(tire, hub, lug);
  return g;
};

/** Giant ship anchor ("jangkar kapal") lying/dragging along -X */
export const makeShipAnchor = () => {
  const g = new THREE.Group();
  const m = darkIronMat();
  const m2 = ironMat();
  // shank
  const shank = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 1.15, 10).rotateZ(Math.PI / 2), m);
  shank.position.set(-0.58, 0.16, 0);
  // top ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 8, 16), m2);
  ring.position.set(0.04, 0.16, 0);
  // crossbar stock
  const stock = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.72, 8).rotateX(Math.PI / 2), m2);
  stock.position.set(-0.18, 0.16, 0);
  // curved crown & arms
  const crown = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 8, 18, Math.PI), m);
  crown.rotation.z = Math.PI / 2;
  crown.position.set(-1.12, 0.18, 0);
  // flukes (triangular tips)
  const flukeGeo = new THREE.ConeGeometry(0.14, 0.26, 4);
  const f1 = new THREE.Mesh(flukeGeo, m2);
  f1.position.set(-0.85, 0.56, 0); f1.rotation.z = -Math.PI * 0.45;
  const f2 = new THREE.Mesh(flukeGeo, m2);
  f2.position.set(-0.85, -0.02, 0); f2.rotation.z = Math.PI * 0.55;

  g.add(shank, ring, stock, crown, f1, f2);
  g.traverse((o) => { const mm = o as THREE.Mesh; if (mm.isMesh) { mm.castShadow = true; mm.receiveShadow = true; } });
  return g;
};

/** Gold coin for debt payment */
export const makeCoin = () => {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.025, 16).rotateX(Math.PI / 2), goldMat());
  c.castShadow = true;
  return c;
};

/** Update a Strand chain between two 3D points with realistic gravity sag */
export const setChainBetween = (strand: Strand, a: THREE.Vector3, b: THREE.Vector3, sag = 0.12) => {
  const pts: THREE.Vector3[] = [];
  const N = 12;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const p = new THREE.Vector3().lerpVectors(a, b, u);
    p.y -= Math.sin(u * Math.PI) * sag;
    pts.push(p);
  }
  strand.set(pts);
};
