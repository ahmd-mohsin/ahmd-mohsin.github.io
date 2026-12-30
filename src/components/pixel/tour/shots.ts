import { makeCompanion } from "./companion";
import { bayScenes } from "./bay";
import * as THREE from "three";
import { rng } from "./textures";
import {
  Kit, Geo, SkyOpts, makeSky, makePerson, randomPerson, pose, bakePerson, makeBike, makeCyclist, animateCyclist,
  makePalm, makeOak, makeCypress, makeHedge, makeLamp, makeCow, ground, boxUV, paint, at, merge, V, Person, Cyclist, planarUV, rod,
} from "./kit";
import { quadBuilding, arcade, memorialChurch, hooverTower, dish, fountain, waterJets } from "./buildings";

/*
 * The shots of the tour. Each shot builds its own scene and moves the camera and the people
 * as a function of local time t in seconds. The engine cuts between shots with a short dip to black.
 */

export interface Shot {
  label: string;
  duration: number;
  scene: THREE.Scene;
  /** vertical field of view at 16:9; the engine narrows it on wide screens */
  fov: number;
  update(t: number, cam: THREE.PerspectiveCamera): void;
}

interface Base {
  scene: THREE.Scene;
  sky: ReturnType<typeof makeSky>;
  sun: THREE.DirectionalLight;
  hemi: THREE.HemisphereLight;
  follow(target: THREE.Vector3, cam: THREE.Camera, t: number): void;
}

interface BaseOpts {
  sky: SkyOpts;
  fog: [string, number, number];
  hemi: [string, string, number];
  sun: [string, number];
  sunDir: THREE.Vector3;
  shadow: number;
  /** soft light from behind the camera so faces turned away from the sun are not black */
  fill?: [string, number, THREE.Vector3];
}

export function base(o: BaseOpts): Base {
  const scene = new THREE.Scene();
  const sky = makeSky(o.sky);
  scene.add(sky.mesh);
  scene.fog = new THREE.Fog(o.fog[0], o.fog[1], o.fog[2]);
  scene.background = new THREE.Color(o.fog[0]);
  const hemi = new THREE.HemisphereLight(o.hemi[0], o.hemi[1], o.hemi[2]);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(o.sun[0], o.sun[1]);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const c = sun.shadow.camera;
  c.left = -o.shadow; c.right = o.shadow; c.top = o.shadow; c.bottom = -o.shadow; c.near = 1; c.far = 400;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.04;
  scene.add(sun);
  scene.add(sun.target);
  if (o.fill) { const f = new THREE.DirectionalLight(o.fill[0], o.fill[1]); f.position.copy(o.fill[2]); scene.add(f); }
  const dir = o.sunDir.clone().normalize();
  return {
    scene, sky, sun, hemi,
    follow(target, cam, t) {
      sun.target.position.copy(target);
      sun.position.copy(target).addScaledVector(dir, 150);
      sky.mesh.position.copy(cam.position);
      sky.u.time.value = t;
    },
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

function look(cam: THREE.PerspectiveCamera, p: THREE.Vector3, q: THREE.Vector3) {
  cam.position.copy(p);
  cam.lookAt(q);
}

interface Walker { obj: THREE.Object3D; p?: Person; from: THREE.Vector3; dir: THREE.Vector3; speed: number; range: number; off: number; }

function walkers(list: Walker[], t: number) {
  for (const w of list) {
    const d = (t * w.speed + w.off) % w.range;
    w.obj.position.copy(w.from).addScaledVector(w.dir, d);
    w.obj.rotation.y = Math.atan2(w.dir.x, w.dir.z);
    if (w.p) pose.walk(w.p, t * w.speed * 3.2 + w.off);
  }
}

/** First-person bike handlebar and hands, parented to a rig that follows the camera. */
function bikeRig(kit: Kit, sleeve: string, skin: string) {
  const rig = new THREE.Group();
  const bar = new THREE.Mesh(merge([
    paint(at(new THREE.CylinderGeometry(0.03, 0.03, 0.82, 8), 0, 0, 0, 0, 0, Math.PI / 2), "#2c2e32"),
    paint(at(new THREE.CylinderGeometry(0.038, 0.038, 0.2, 8), -0.36, 0, 0, 0, 0, Math.PI / 2), "#151515"),
    paint(at(new THREE.CylinderGeometry(0.038, 0.038, 0.2, 8), 0.36, 0, 0, 0, 0, Math.PI / 2), "#151515"),
    paint(at(new THREE.BoxGeometry(0.07, 0.07, 0.2), 0, -0.02, -0.06), "#2c2e32"),
    paint(at(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 8), 0, -0.27, -0.12, -0.25, 0, 0), "#9a2a22"),
    paint(at(new THREE.TorusGeometry(0.34, 0.03, 5, 20, Math.PI * 0.55), 0, -0.95, -0.45, 0, Math.PI / 2, Math.PI * 0.22), "#151515"),
  ]), kit.people);
  rig.add(bar);
  for (const sx of [-1, 1]) {
    const hand = new THREE.Mesh(merge([
      paint(at(new THREE.BoxGeometry(0.13, 0.1, 0.16), 0, 0.02, 0.0), skin),
      paint(at(new THREE.BoxGeometry(0.12, 0.12, 0.5), 0, 0.02, 0.32, -0.2, sx * 0.25, 0), sleeve),
    ]), kit.people);
    hand.position.set(sx * 0.36, 0.02, 0);
    rig.add(hand);
  }
  // watch on the left wrist
  const watch = new THREE.Mesh(merge([
    paint(at(new THREE.BoxGeometry(.136, .055, .085), 0, 0, 0), "#606774"),
    paint(at(new THREE.CylinderGeometry(.052, .052, .022, 24), 0, .028, 0), "#d8d2ba"),
    paint(at(new THREE.CylinderGeometry(.046, .046, .024, 24), 0, .03, 0), "#0f1e27"),
    paint(rod(V(0, .045, 0), V(-.016, .045, -.024), .003), "#f6ede1"),
    paint(rod(V(0, .045, 0), V(.032, .045, -.013), .002), "#f6ede1"),
  ]), kit.people);
  watch.position.set(-0.38, 0.09, 0.14);
  rig.add(watch);
  rig.traverse((o) => { (o as THREE.Mesh).castShadow = false; o.frustumCulled = false; });
  return rig;
}

function placeRig(rig: THREE.Object3D, cam: THREE.Camera, off: THREE.Vector3) {
  rig.position.copy(cam.position);
  rig.quaternion.copy(cam.quaternion);
  rig.translateX(off.x);
  rig.translateY(off.y);
  rig.translateZ(off.z);
}

/* --------------------------------------------------------- 1. White Plaza */

// Bands of red and white flowers along the Oval and plaza. All the flower heads
// share geometry, with slight height, size and color variations per instance.
function flowerBorders(scene: THREE.Scene, beds: [number, number, number, number][]) {
  const random = rng(876);
  const count = 300;
  const blossoms = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0),
    new THREE.MeshLambertMaterial(), beds.length * count);
  const edges: Geo[] = [];
  const instance = new THREE.Object3D(), tint = new THREE.Color();
  beds.forEach(([x, z, w, d], i) => {
    edges.push(paint(at(new THREE.BoxGeometry(w, .23, d), x, .13, z), "#274625"));
    for (const s of [-1, 1]) {
      const offset = w > d ? V(0, 0, s * d / 2) : V(s * w / 2, 0, 0);
      edges.push(paint(at(new THREE.BoxGeometry(w > d ? w : .12, .18, w > d ? .12 : d), x + offset.x, .105, z + offset.z), "#bc9b81"));
    }
    for (let k = 0; k < count; k++) {
      const dx = random() - .5, dz = random() - .5;
      const stripe = Math.abs((w > d ? dz : dx) + .13 * Math.sin(9 * (w > d ? dx : dz)));
      const radius = .076 + .076 * random();
      instance.position.set(x + dx * w, .25 + random() * .13, z + dz * d);
      instance.scale.set(radius, radius * .87, radius);
      instance.updateMatrix();
      const index = i * count + k;
      blossoms.setMatrixAt(index, instance.matrix);
      const color = stripe < .15 ? "#fff0dd" : random() < .5 ? "#ab1232" : "#f33330";
      blossoms.setColorAt(index, tint.set(color).multiplyScalar(.58 + random() * .67));
    }
  });
  blossoms.receiveShadow = true;
  scene.add(blossoms, new THREE.Mesh(merge(edges), new THREE.MeshLambertMaterial({ vertexColors: true })));
}

export function shotFountain(kit: Kit): Shot {
  const b = base({
    sky: { top: "#1d62d8", mid: "#3d88ec", horizon: "#9cc6f2", sun: "#fff4d8", sunDir: V(0.5, 0.75, 0.4), clouds: 0.25, cloudDark: "#b6c8e4" },
    fog: ["#a8cbef", 60, 420], hemi: ["#cfe4ff", "#8a6a44", 1.15], sun: ["#fff0d6", 2.6], sunDir: V(0.55, 0.85, 0.45), shadow: 40,
  });
  const s = b.scene;
  const r = rng(1);
  s.add(ground(kit.m.pavers, 260, 260, 3));
  const f = fountain(kit);
  s.add(f.group);
  const jets = waterJets(2600);
  s.add(jets.points);
  const back = quadBuilding(kit, { w: 54, d: 14, h: 11, floors: 2, arched: true });
  back.position.set(8, 0, -30);
  s.add(back);
  const arc = arcade(kit, { len: 54, depth: 4.5, h: 5.4, n: 11, spring: 3.1 });
  arc.position.set(-19, 0, -23);
  s.add(arc);
  const left = quadBuilding(kit, { w: 18, d: 30, h: 13, floors: 3 });
  left.position.set(-50, 0, -10);
  s.add(left);
  const ht = hooverTower(kit, 0);
  ht.group.position.set(-46, 0, -173);
  ht.group.rotation.y = 0.3;
  s.add(ht.group);
  for (const [x, z, h] of [[-3, -12, 13], [16, -15, 15], [-17, -16, 12], [28, -10, 14]]) { const p = makePalm(kit, h, x * 7 + z); p.position.set(x, 0, z); s.add(p); }
  for (const [x, z, sp] of [[6, -18, 4.5], [-9, -19, 4], [22, -20, 5], [-26, -14, 4.2]]) { const o = makeOak(kit, 7, sp, x * 13 + z); o.position.set(x, 0, z); s.add(o); }
  for (const x of [-14, 0, 14, 28]) { const hg = makeHedge(kit, 10, 1.1, 1.6); hg.position.set(x, 0, -17); s.add(hg); }
  flowerBorders(s, [[-9, -10, 7.3, 1.25], [9, -10, 7.3, 1.25], [-12, 1.8, 5.4, 1.1], [12, 1.8, 5.4, 1.1]]);
  for (const x of [-8.7, 8.7]) {
    const planter = new THREE.Mesh(at(boxUV(3.8, .62, 3.8), x, .31, -3), kit.m.stone);
    planter.receiveShadow = true;
    const shade = makeOak(kit, 8, 4.7, x < 0 ? 92 : 47);
    shade.position.set(x, .5, -3);
    s.add(planter, shade);
  }
  // parked bikes
  for (let i = 0; i < 5; i++) {
    const bk = makeBike(kit, ["#2e6a3a", "#8a1e1a", "#2a4a8a", "#1e1e22", "#6a6a6e"][i]);
    bk.root.position.set(7.0 + i * 0.75, 0, 7.5 + i * 0.5);
    bk.root.rotation.y = -0.9 + (r() - 0.5) * 0.2;
    s.add(bk.root);
  }
  // three people at the front waving at the fountain
  const fans: Person[] = [];
  const fanOpts = [{ shirt: "#c8322a", pants: "#24324e", skin: "#c68a5e" }, { shirt: "#c4582c", pants: "#2a3a5a", skin: "#a8724a" }, { shirt: "#8aa860", pants: "#3a3a3e", skin: "#d49a6e", hair: "#1a1410" }];
  [[-3.0, 15.6], [0.4, 16.8], [3.9, 15.4]].forEach(([x, z], i) => {
    const p = makePerson(kit, { ...fanOpts[i], sleeves: i === 1 ? "short" : "long" });
    p.root.position.set(x, 0, z);
    p.root.rotation.y = Math.PI + (i - 1) * -0.18;
    s.add(p.root);
    fans.push(p);
  });
  // people in the plaza
  const ws: Walker[] = [];
  for (let i = 0; i < 9; i++) {
    const p = randomPerson(kit, r);
    s.add(p.root);
    const dirx = r() < 0.5 ? 1 : -1;
    ws.push({ obj: p.root, p, from: V(-dirx * 30, 0, -9 - r() * 6), dir: V(dirx, 0, (r() - 0.5) * 0.2), speed: 1.1 + r() * 0.4, range: 60, off: r() * 60 });
  }
  return {
    label: "White Plaza", duration: 6.5, scene: s, fov: 52,
    update(t, cam) {
      const k = ease(Math.min(1, t / 6.5));
      look(cam, V(lerp(2.65, -1.54, k), 2.05 + .26 * k, lerp(21.5, 19.8, k)), V(lerp(.42, -.28, k), 3.75, 0));
      fans.forEach((p, i) => { pose.stand(p); pose.wave(p, t + i * 0.7, i === 2); });
      walkers(ws, t);
      jets.update(t);
      (kit.tex.water as THREE.Texture).offset.set(t * 0.03, t * 0.02);
      b.follow(V(0, 0, 0), cam, t);
    },
  };
}

/* ------------------------------------------------------------ 2. Palm Drive */

function bus(kit: Kit) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(merge([
    paint(at(new THREE.BoxGeometry(2.6, 2.4, 11), 0, 1.75, 0), "#eeeae2"),
    paint(at(new THREE.BoxGeometry(2.64, 0.9, 10.2), 0, 2.15, 0.2), "#28303c"),
    paint(at(new THREE.BoxGeometry(2.64, 0.35, 11.02), 0, 0.95, 0), "#2a5a9a"),
    paint(at(new THREE.BoxGeometry(2.4, 1.0, 0.06), 0, 2.1, 5.51), "#28303c"),
    ...[[-1.2, -3.6], [1.2, -3.6], [-1.2, 3.4], [1.2, 3.4]].map(([x, z]) => paint(at(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 10), x, 0.5, z, 0, 0, Math.PI / 2), "#151515")),
  ]), kit.people);
  m.castShadow = true;
  g.add(m);
  return g;
}

export function shotPalmDrive(kit: Kit): Shot {
  const b = base({
    sky: { top: "#1658d0", mid: "#3a86ee", horizon: "#a2cdf6", sun: "#fff2d0", sunDir: V(-0.5, 0.7, 0.3), clouds: 0.18, cloudDark: "#bccce6" },
    fog: ["#b2d2f2", 90, 520], hemi: ["#d4e6ff", "#7a6a4a", 1.1], sun: ["#fff0d4", 2.7], sunDir: V(-0.55, 0.8, 0.35), shadow: 45,
  });
  const s = b.scene;
  const r = rng(2);
  const ch = memorialChurch(kit, false);
  s.add(ch.group);
  s.add(ground(kit.m.lawn, 400, 600, 8));
  const road = new THREE.Mesh(planarUV(new THREE.PlaneGeometry(13, 260).rotateX(-Math.PI / 2), "xz", 4), kit.m.asphalt);
  road.position.set(0, 0.02, 135);
  road.receiveShadow = true;
  s.add(road);
  const plaza = ground(kit.m.flag, 60, 14, 3);
  plaza.position.set(0, 0.025, 6);
  s.add(plaza);
  for (const sx of [-1, 1]) {
    const walk = new THREE.Mesh(planarUV(new THREE.PlaneGeometry(2.4, 250).rotateX(-Math.PI / 2), "xz", 2), kit.m.pavers);
    walk.position.set(sx * 9.6, 0.03, 138);
    walk.receiveShadow = true;
    s.add(walk);
    for (let i = 0; i < 18; i++) {
      const p = makePalm(kit, 12 + r() * 3, 200 + i * 2 + (sx > 0 ? 1 : 0));
      p.position.set(sx * (7.6 + r() * 0.4), 0, 16 + i * 11);
      s.add(p);
    }
    for (let i = 0; i < 9; i++) {
      const o = makeOak(kit, 7 + r() * 3, 4 + r() * 2, 300 + i * 3 + sx);
      o.position.set(sx * (18 + r() * 10), 0, 22 + i * 22 + r() * 6);
      s.add(o);
    }
    const lamp = makeLamp(kit, false);
    lamp.position.set(sx * 8.6, 0, 30);
    s.add(lamp);
  }
  const borders: [number, number, number, number][] = [];
  const markers: Geo[] = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) borders.push([side * 7.49, 21.5 + i * 11, 1.53, 8.8]);
    markers.push(paint(at(new THREE.BoxGeometry(.15, .14, 113), side * 6.53, .073, 70), "#c4b29e"));
    markers.push(paint(at(new THREE.BoxGeometry(.087, .009, 94), side * 5.32, .028, 63), "#f3ecde"));
    for (let i = 0; i < 6; i++) {
      const pathLamp = makeLamp(kit, false, 3.65);
      pathLamp.position.set(side * 10.86, 0, 23 + i * 15.4);
      s.add(pathLamp);
    }
    for (let i = 0; i < 6; i++) {
      const x = side * 9.6, z = 35 + i * 9 + 2.4 * Math.cos(i * 3.1 + side);
      const person = randomPerson(kit, rng(900 + i + side * 50));
      person.root.position.set(x, .05, z);
      person.root.rotation.y = -side * 1.5;
      pose.stand(person);
      s.add(person.root);
    }
  }
  flowerBorders(s, borders);
  s.add(new THREE.Mesh(merge(markers), kit.people));
  // buildings framing the drive near the church
  for (const sx of [-1, 1]) {
    const qb = quadBuilding(kit, { w: 26, d: 14, h: 10, floors: 2, arched: true });
    qb.position.set(sx * 34, 0, 18);
    qb.rotation.y = sx * -Math.PI / 2;
    s.add(qb);
  }
  const bs = bus(kit);
  bs.position.set(-12.5, 0, 34);
  s.add(bs);
  const cyclists: { c: Cyclist; x: number; z0: number }[] = [];
  const lead = makeCyclist(kit, r, "#1e1e22", { shirt: "#c8322a", pants: "#2a4aa0", backpack: "#1e2a44", hair: "#1a1410", sleeves: "long" });
  const gear: Geo[] = [];
  for (const side of [-1, 1]) {
    gear.push(paint(at(new THREE.BoxGeometry(.028, .381, .02), side * .124, .331, -.255), "#304566"));
    gear.push(paint(at(new THREE.BoxGeometry(.064, .026, .023), side * .086, .366, -.268), "#bbc1ce"));
  }
  gear.push(paint(at(new THREE.BoxGeometry(.28, .133, .064), 0, .247, -.261), "#233750"));
  gear.push(paint(at(new THREE.BoxGeometry(.236, .018, .028), 0, .297, -.296), "#d4be9b"));
  lead.rider.torso.add(new THREE.Mesh(merge(gear), kit.people));
  lead.speed = 5;
  s.add(lead.root);
  for (let i = 0; i < 12; i++) {
    const c = makeCyclist(kit, r);
    c.speed = 4.4 + r() * 1.0;
    s.add(c.root);
    cyclists.push({ c, x: (r() - 0.5) * 9, z0: 8 + i * 6 + r() * 4 });
  }
  return {
    label: "Palm Drive", duration: 6.5, scene: s, fov: 50,
    update(t, cam) {
      const zc = 92 - 5 * t;
      look(cam, V(0.2, 2.35, zc), V(0, 4.2, zc - 70));
      lead.root.position.set(0.3, 0, zc - 5.2);
      lead.root.rotation.y = Math.PI;
      animateCyclist(lead, t);
      for (const q of cyclists) {
        const z = zc - q.z0 - (q.c.speed - 5) * t;
        q.c.root.position.set(q.x, 0, z);
        q.c.root.rotation.y = Math.PI;
        animateCyclist(q.c, t);
      }
      b.follow(V(0, 0, zc - 25), cam, t);
    },
  };
}

/* ------------------------------------------------------------ 3. Main Quad arcade */

export function shotArcade(kit: Kit): Shot {
  const b = base({
    sky: { top: "#1a5ad2", mid: "#3c88ee", horizon: "#a6d0f6", sun: "#fff2d0", sunDir: V(0.4, 0.6, 0.7), clouds: 0.12 },
    fog: ["#b6d4f2", 70, 300], hemi: ["#d8e6ff", "#a08060", 1.35], sun: ["#fff0d4", 2.8], sunDir: V(0.35, 0.62, 0.75), shadow: 34,
  });
  const s = b.scene;
  const r = rng(3);
  const a = arcade(kit, { len: 160, depth: 5.2, h: 6.4, n: 30, spring: 3.7 });
  a.position.set(-80, 0, 0);
  s.add(a);
  const behind = quadBuilding(kit, { w: 160, d: 14, h: 12, floors: 2 });
  behind.position.set(0, 0, -7.65);
  s.add(behind);
  s.add(ground(kit.m.pavers, 400, 300, 3));
  const lawnA = ground(kit.m.lawn, 60, 30, 8);
  lawnA.position.set(-10, 0.03, 30);
  s.add(lawnA);
  const lawnB = ground(kit.m.lawn, 60, 30, 8);
  lawnB.position.set(-80, 0.03, 30);
  s.add(lawnB);
  const far = arcade(kit, { len: 160, depth: 5, h: 6.4, n: 30, spring: 3.7 });
  far.position.set(80, 0, 62);
  far.rotation.y = Math.PI;
  s.add(far);
  const farB = quadBuilding(kit, { w: 160, d: 14, h: 12, floors: 2, arched: true });
  farB.position.set(0, 0, 69);
  s.add(farB);
  const endB = quadBuilding(kit, { w: 60, d: 14, h: 12, floors: 2, arched: true });
  endB.position.set(-100, 0, 31);
  endB.rotation.y = Math.PI / 2;
  s.add(endB);
  for (let i = 0; i < 7; i++) { const p = makePalm(kit, 11 + r() * 3, 400 + i); p.position.set(-70 + i * 18 + r() * 4, 0, 18 + r() * 24); s.add(p); }
  for (let i = 0; i < 5; i++) { const o = makeOak(kit, 6, 3.5, 450 + i); o.position.set(-60 + i * 26, 0, 40 + r() * 8); s.add(o); }
  const ws: Walker[] = [];
  for (let i = 0; i < 8; i++) {
    const p = randomPerson(kit, r);
    s.add(p.root);
    ws.push({ obj: p.root, p, from: V(-70, 0, 14 + r() * 30), dir: V(1, 0, (r() - 0.5) * 0.3), speed: 1.2, range: 140, off: r() * 140 });
  }
  const ahead: Cyclist[] = [];
  const optsA = [{ shirt: "#b8322a", pants: "#2a3a5a", backpack: "#1e1e22" }, { shirt: "#e0a030", pants: "#3a4a6a", backpack: "#2a2a2e" }];
  for (let i = 0; i < 2; i++) { const c = makeCyclist(kit, r, i ? "#2e6a3a" : "#c8c4b8", optsA[i]); s.add(c.root); ahead.push(c); }
  const side = makeCyclist(kit, r, "#1e1e22", { shirt: "#8a1e1e", pants: "#2a2a30", hair: "#1a1410" });
  s.add(side.root);
  const rig = bikeRig(kit, "#951933", "#bb7852");
  s.add(rig);
  return {
    label: "Main Quad", duration: 6.5, scene: s, fov: 58,
    update(t, cam) {
      const x = 40 - 4.8 * t;
      const bob = Math.sin(t * 9) * 0.012;
      look(cam, V(x, 1.62 + bob, 2.4), V(x - 22, 1.35, 2.7));
      const gripY = -.737 * .78 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
      placeRig(rig, cam, V(.01 * Math.sin(3 * t), gripY, -.78));
      rig.rotateZ(.018 * Math.sin(t * 4.8));
      rig.rotateX(0.3);
      ahead[0].root.position.set(x - 7 - Math.sin(t * 0.4) * 0.3, 0, 2.2);
      ahead[1].root.position.set(x - 15 + t * 0.15, 0, 3.0);
      side.root.position.set(x - 4.2 - t * 0.12, 0, 4.0);
      for (const c of [...ahead, side]) { c.root.rotation.y = -Math.PI / 2; c.speed = 4.8; animateCyclist(c, t + c.phase); }
      walkers(ws, t);
      b.follow(V(x - 12, 0, 6), cam, t);
    },
  };
}

/* ------------------------------------------------------------ 4. Hoover Tower at sunset */

// A few distant birds give scale to the tower. Both wing tips move around
// a fixed shoulder line, with glides between short bursts of flapping.
function swallows(scene: THREE.Scene) {
  const offsets = [[0, 0], [-2.5, .87], [-4.1, -.62], [-6, 1.52], [-7.43, .41]];
  const pos = new THREE.BufferAttribute(new Float32Array(offsets.length * 6 * 3), 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", pos);
  const flock = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#493748", side: THREE.DoubleSide }));
  flock.frustumCulled = false;
  scene.add(flock);
  return (t: number) => {
    offsets.forEach(([dx, dy], i) => {
      const x = 2 + 5.8 * t + dx;
      const y = 56 + dy + Math.sin(t * 1.34 + i) * .71;
      const z = 6 + 1.9 * i - 3.6 * t;
      const beat = (.5 + .5 * Math.cos(3 * t + i)) ** 2;
      const lift = .18 + .52 * beat * Math.sin(t * 22 + i * 3.4);
      for (const s of [-1, 1]) {
        const v = i * 6 + (s === 1 ? 3 : 0);
        pos.setXYZ(v, x, y, z);
        pos.setXYZ(v + 1, x + s * .39, y + .17, z + s * .29);
        pos.setXYZ(v + 2, x + s * .81, y + lift, z + s * .51);
      }
    });
    pos.needsUpdate = true;
  };
}

export function shotHoover(kit: Kit): Shot {
  const b = base({
    sky: { top: "#595481", mid: "#9f80ae", horizon: "#968ab5", sun: "#ff9e83", sunDir: V(-.94, .12, -.48), clouds: .595, stretch: 4.1, cloudLit: "#ffabc1", cloudDark: "#81769c", cloudScale: 1.67 },
    fog: ["#c59fac", 115, 490], hemi: ["#eee1ff", "#ba8475", 1.16], sun: ["#ffbf96", 2.04], sunDir: V(-.84, .45, .54), shadow: 77, fill: ["#eebad1", .47, V(.6, .4, -.2)],
  });
  const s = b.scene;
  const r = rng(4);
  const birds = swallows(s);
  // Layer the hills and clay roofs in depth so they separate as the camera rises.
  for (let layer = 0; layer < 3; layer++) {
    const verts: THREE.Vector3[] = [], idx: number[] = [];
    for (let i = 0; i <= 110; i++) {
      const h = 31 + layer * 8 + vnoise(i * .16, layer + 10) * 18 + vnoise(i * .72, layer) * 4;
      const z = -124 - layer * 54;
      verts.push(V(i * 24 - 1320, -180, z), V(i * 24 - 1320, h, z));
      const j = i * 2;
      if (i) idx.push(j - 2, j, j - 1, j - 1, j, j + 1);
    }
    const geo = new THREE.BufferGeometry().setFromPoints(verts);
    geo.setIndex(idx);
    s.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: ["#756987", "#98839d", "#b696ac"][layer] })));
  }
  for (const side of [-1, 1]) {
    const hall = quadBuilding(kit, { w: 37, d: 24, h: 19, floors: 3, arched: true });
    hall.position.set(33 * side, 0, -8);
    s.add(hall);
    const cupola = quadBuilding(kit, { w: 10, d: 10, h: 3.65, roofH: 3, cols: 4, floors: 1 });
    cupola.position.set(side * 31, 24, -8);
    s.add(cupola);
  }
  for (let j = 0; j < 32; j++) {
    const x = (j - 16) * 7.7;
    const grove = makeOak(kit, 12 + j % 5, 8.4, 312 + j, true);
    grove.position.set(x, 0, -41 + Math.sin(j * 3) * 8);
    s.add(grove);
  }
  const ht = hooverTower(kit, 0.15);
  s.add(ht.group);
  s.add(ground(kit.m.lawn, 600, 600, 8));
  const path = new THREE.Mesh(planarUV(new THREE.PlaneGeometry(3, 80).rotateX(-Math.PI / 2), "xz", 2), kit.m.pavers);
  path.position.set(-2, 0.03, 60);
  path.receiveShadow = true;
  s.add(path);
  for (const [x, z, h] of [[-15, 24, 14], [-9, 27, 12], [13, 25, 13], [19, 28, 11], [30, 30, 12]]) { const c = makeCypress(kit, h, x * 3 + z); c.position.set(x, 0, z); s.add(c); }
  for (const [x, z, sp] of [[56, 34, 5], [-30, 34, 5.5], [46, 18, 6], [-44, 26, 6]]) { const o = makeOak(kit, 9, sp, x + z * 5, true); o.position.set(x, 0, z); s.add(o); }
  for (const [x, z] of [[-22, 46], [-40, 60]]) { const p = makePalm(kit, 13, x * 9 + z); p.position.set(x, 0, z); s.add(p); }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const border = makeHedge(kit, 1.12, .72, 9.8);
      border.position.set(-2 + side * 2.63, 0, 28 + i * 12);
      s.add(border);
      const post = makeLamp(kit, true, 3.45);
      post.position.set(-2 + side * 2.63, 0, 33.85 + i * 12);
      s.add(post);
    }
  }
  const lamp = makeLamp(kit, true, 4.2);
  lamp.position.set(-13, 0, 114);
  s.add(lamp);
  const lamp2 = makeLamp(kit, true, 4.2);
  lamp2.position.set(22, 0, 94);
  s.add(lamp2);
  // picnic blanket and people
  const bl = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.2).rotateX(-Math.PI / 2), kit.m.blanket);
  bl.position.set(15, 0.04, 104);
  bl.rotation.y = 0.3;
  bl.receiveShadow = true;
  s.add(bl);
  const sitA = randomPerson(kit, r);
  pose.sitGround(sitA);
  sitA.root.position.set(14.4, 0.02, 104.4);
  sitA.root.rotation.y = 2.6;
  s.add(sitA.root);
  const lieB = randomPerson(kit, r, { shirt: "#e8e4da" });
  pose.stand(lieB);
  lieB.root.rotation.set(-Math.PI / 2, 0, 0.3);
  lieB.root.position.set(16.2, 0.18, 103.4);
  s.add(lieB.root);
  const standers: Person[] = [];
  for (const [x, z, ry] of [[6, 96, 2.8], [8.2, 97.5, -2.4], [-6, 84, 3.0], [24, 88, -2.0], [30, 70, 2.2]]) {
    const p = randomPerson(kit, r);
    pose.stand(p);
    p.root.position.set(x, 0, z);
    p.root.rotation.y = ry;
    s.add(p.root);
    standers.push(p);
  }
  const hero = makePerson(kit, { shirt: "#c4281e", pants: "#22304c", skin: "#b97f55", hair: "#141010", sleeves: "short", scale: 1.02 });
  s.add(hero.root);
  const ws: Walker[] = [];
  for (let i = 0; i < 5; i++) {
    const p = randomPerson(kit, r);
    s.add(p.root);
    ws.push({ obj: p.root, p, from: V(-60, 0, 60 + i * 9), dir: V(1, 0, 0.05), speed: 1.1 + r() * 0.3, range: 120, off: r() * 120 });
  }
  return {
    label: "Hoover Tower", duration: 6.5, scene: s, fov: 46,
    update(t, cam) {
      const k = ease(Math.min(1, t / 6.5));
      birds(t);
      const rise = ease(Math.min(1, t / 5.66));
      const eye = V(-6 + 20 * k, 1.8 + 47 * rise, 134 - 104 * rise);
      const distance = Math.hypot(eye.x, eye.z);
      // Maintain headroom above the lantern across wide and narrow viewports.
      const topAngle = Math.atan2(67.6 - eye.y, distance);
      const pitch = topAngle - THREE.MathUtils.degToRad(cam.fov) * (cam.filmOffset === 0 ? .275 : .395);
      look(cam, eye, V(0, eye.y + distance * Math.tan(pitch), 0));
      hero.root.position.set(lerp(-3.4, -2.4, k), 0, lerp(128.5, 123.5, k));
      hero.root.rotation.y = Math.PI - 0.05;
      pose.walk(hero, t * 3.6, 0.8);
      standers.forEach((p, i) => { p.head.rotation.y = Math.sin(t * 0.8 + i) * 0.3; p.armL.rotation.x = -0.2 + Math.sin(t * 1.3 + i) * 0.15; });
      walkers(ws, t);
      b.follow(V(0, rise * 38, 60 * (1 - rise)), cam, t);
    },
  };
}

/* ------------------------------------------------------------ 5. Memorial Church at night */

export function shotMemChuNight(kit: Kit): Shot {
  const b = base({
    sky: { top: "#03061a", mid: "#0a1232", horizon: "#1a2448", sun: "#8090c0", sunDir: V(0.4, 0.55, -1), stars: 1, clouds: 0.08, cloudDark: "#141a34", cloudLit: "#2a3458" },
    fog: ["#121a36", 40, 260], hemi: ["#4a5a98", "#2a2018", 0.8], sun: ["#9aaad8", 0.55], sunDir: V(0.4, 0.8, 0.6), shadow: 45,
  });
  const s = b.scene;
  const r = rng(5);
  const ch = memorialChurch(kit, true);
  s.add(ch.group);
  s.add(ground(kit.m.flag, 300, 300, 3));
  for (const sx of [-1, 1]) {
    const sp = new THREE.SpotLight(0xffc58c, 258, 70, 0.55, 0.6, 1.6);
    sp.position.set(sx * 9, 0.6, 18);
    sp.target.position.set(sx * 3, 11, 0);
    s.add(sp);
    s.add(sp.target);
    const lamp = makeLamp(kit, true, 3.6);
    lamp.position.set(sx * 14, 0, 6);
    s.add(lamp);
    for (let i = 0; i < 4; i++) {
      const l = makeLamp(kit, true, 3.0);
      l.position.set(sx * (18 + i * 7), 0, -1.5);
      l.scale.setScalar(0.8);
      s.add(l);
    }
  }
  const warm = new THREE.PointLight(0xffa858, 60, 40, 1.4);
  warm.position.set(0, 6, 12);
  s.add(warm);
  const fill = new THREE.PointLight(0x8a9ad8, 40, 60, 1.2);
  fill.position.set(0, 8, 48);
  s.add(fill);
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tex.moon, fog: false, depthWrite: false }));
  moon.scale.setScalar(70);
  s.add(moon);
  const moonDir = V(0.42, 0.42, -1).normalize();
  // crowd with glowsticks
  const stickMats = [new THREE.MeshBasicMaterial({ color: 0xff3a2a }), new THREE.MeshBasicMaterial({ color: 0xf4f4ff })];
  const crowd: { g: THREE.Group; arm: THREE.Object3D; ph: number }[] = [];
  const sprites: THREE.Sprite[] = [];
  for (let i = 0; i < 70; i++) {
    const p = randomPerson(kit, r, { shirt: ["#b8322a", "#d8d2c4", "#9a2a2a", "#2a2a2e", "#c84a2a", "#e8e4da", "#3a4a6a"][Math.floor(r() * 7)] });
    pose.stand(p);
    p.armR.rotation.set(0, 0, -2.6);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 5), stickMats[r() < 0.6 ? 0 : 1]);
    stick.position.y = -0.2;
    p.handR.add(stick);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tex.glow, color: (stick.material as THREE.MeshBasicMaterial).color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.6 }));
    glow.scale.setScalar(0.9);
    glow.position.y = -0.2;
    p.handR.add(glow);
    sprites.push(glow);
    p.root.position.set((r() - 0.5) * 26, 0, 6 + r() * 26);
    p.root.rotation.y = Math.PI + (r() - 0.5) * 0.8;
    const g = bakePerson(kit, p, true);
    s.add(g);
    crowd.push({ g, arm: p.armR, ph: r() * 6 });
  }
  // first-person arms with glowsticks
  const rig = new THREE.Group();
  for (const sx of [-1, 1]) {
    const arm = new THREE.Group();
    arm.add(new THREE.Mesh(merge([
      paint(at(new THREE.BoxGeometry(0.13, 0.62, 0.13), 0, -0.31, 0), sx < 0 ? "#b8322a" : "#e8e4da"),
      paint(at(new THREE.BoxGeometry(0.11, 0.12, 0.11), 0, 0.04, 0), "#b97f55"),
    ]), kit.people));
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.6, 6), stickMats[sx < 0 ? 0 : 1]);
    st.position.y = 0.32;
    arm.add(st);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tex.glow, color: stickMats[sx < 0 ? 0 : 1].color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.8 }));
    gl.position.y = 0.32;
    gl.scale.setScalar(1.1);
    arm.add(gl);
    arm.position.set(sx * 0.85, -0.62, -1.7);
    arm.scale.setScalar(0.8);
    arm.userData.sx = sx;
    rig.add(arm);
  }
  rig.traverse((o) => { o.frustumCulled = false; });
  s.add(rig);
  return {
    label: "Memorial Church", duration: 6.5, scene: s, fov: 52,
    update(t, cam) {
      const k = ease(Math.min(1, t / 6.5));
      look(cam, V(lerp(1.5, 0.5, k), 1.75, lerp(44, 39, k)), V(0, 8.5, 0));
      moon.position.copy(cam.position).addScaledVector(moonDir, 600);
      for (const c of crowd) c.arm.rotation.z = -2.55 + Math.sin(t * 5 + c.ph) * 0.35;
      placeRig(rig, cam, V(0, 0, 0));
      rig.children.forEach((a) => { const sx = a.userData.sx as number; a.rotation.z = sx * -0.35 + Math.sin(t * 4 + sx) * 0.25; a.rotation.x = -0.3; });
      b.follow(V(0, 0, 15), cam, t);
    },
  };
}

/* ------------------------------------------------------------ 6. The Dish at sunset */

function vnoise(x: number, z: number) {
  const h = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  return lerp(lerp(h(xi, zi), h(xi + 1, zi), u), lerp(h(xi, zi + 1), h(xi + 1, zi + 1), u), v);
}

function hill(x: number, z: number) {
  let y = 7 * Math.exp(-((x + 6) * (x + 6) + (z - 6) * (z - 6)) / 3600);
  y += (vnoise(x * 0.02, z * 0.02) - 0.5) * 6 + (vnoise(x * 0.07, z * 0.07) - 0.5) * 1.4;
  const drop = Math.min(1, Math.max(0, (-z - 30) / 300));
  y -= 160 * drop * drop * (3 - 2 * drop);
  y += 36 * Math.exp(-(x * x + (z - 112) * (z - 112)) / 3200);
  const side = Math.min(1, Math.max(0, (Math.abs(x) - 140) / 200));
  y -= 30 * side;
  return y;
}

/** Night lights of the valley: street grids and scattered windows, drawn as screen-size points. */
function cityPoints() {
  const r = rng(66);
  const pos: number[] = [], col: number[] = [];
  const warm = new THREE.Color("#ffa850"), white = new THREE.Color("#ffe2b8"), blue = new THREE.Color("#a8c0ff");
  const add = (x: number, z: number, c: THREE.Color) => { pos.push(x, -163, z); col.push(c.r, c.g, c.b); };
  for (let i = 0; i < 70; i++) {
    const z = -340 - i * 32 - r() * 10;
    const n = 30 + Math.floor(r() * 50);
    const x0 = (r() - 0.5) * 2400;
    for (let k = 0; k < n; k++) if (r() < 0.75) add(x0 + (k - n / 2) * (10 + r() * 8), z, r() < 0.85 ? warm : white);
  }
  for (let i = 0; i < 60; i++) {
    const x = (r() - 0.5) * 3000;
    for (let k = 0; k < 50; k++) add(x + (r() - 0.5) * 3, -340 - k * 40 - r() * 20, r() < 0.8 ? warm : white);
  }
  for (let i = 0; i < 4200; i++) add((r() - 0.5) * 3600, -360 - Math.pow(r(), 0.6) * 2300, r() < 0.75 ? warm : r() < 0.93 ? white : blue);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.PointsMaterial({ size: 1.7 * Math.min(2, window.devicePixelRatio || 1), sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, opacity: 0.85, depthWrite: false });
  const p = new THREE.Points(g, m);
  p.frustumCulled = false;
  return p;
}

const trailX = 1.8, trailZ = 104;

function trailCompanions(kit: Kit, scene: THREE.Scene) {
  // Stagger the standing friends between the seated figures so their
  // badges and faces stay visible throughout the turn.
  const seats = [
    { id: "iowa",        standing: true,  dx: -1.48, dz: -1.14, scale: 1.03, start: 1.64 },
    { id: "irvine",      standing: true,  dx: -.49,  dz: -1.12, scale: .98,  start: 1.35 },
    { id: "mississippi", standing: true,  dx: .49,   dz: -1.18, scale: 1.02, start: 1.52 },
    { id: "oklahoma",    standing: true,  dx: 1.48,  dz: -1.09, scale: 1,    start: 1.76 },
    { id: "sandisk",     standing: false, dx: -1.57, dz: -.12,  scale: 1.01, start: 1.85 },
    { id: "stanford",    standing: false, dx: -.77,  dz: .04,   scale: 1,    start: 1.23 },
    { id: "ahmed",       standing: false, dx: 0,     dz: .28,   scale: 1.07, start: 1.05 },
    { id: "riverside",   standing: false, dx: .79,   dz: .06,   scale: 1,    start: 1.29 },
    { id: "oracle",      standing: false, dx: 1.58,  dz: -.11,  scale: 1.03, start: 1.96 },
  ] as const;
  // The terrain shadow map spans the whole hill. Add soft contact shadows
  // at the much smaller scale of the seated figures.
  const shade = new THREE.MeshBasicMaterial({
    color: 0x271522, map: kit.tex.glow, transparent: true, opacity: .85, depthWrite: false,
  });
  const footprint = new THREE.PlaneGeometry(1.22, 1.48).rotateX(-Math.PI / 2);
  const friends = seats.map(({ id, standing, dx, dz, scale, start }) => {
    const side = dx > 0 ? 1 : -1;
    const { person, animate } = makeCompanion(kit, id, side, standing);
    const x = trailX + dx, z = trailZ + dz;
    const yaw = side * (.26 - .08 * Math.abs(dx));
    person.root.position.set(x, hill(x, z), z);
    person.root.rotation.y = Math.PI + yaw;
    person.root.scale.setScalar(scale);
    scene.add(person.root);
    const shadow = new THREE.Mesh(footprint, shade);
    shadow.position.set(x, hill(x, z) + .024, z);
    shadow.rotation.x = hill(x, z - .5) - hill(x, z + .5);
    shadow.rotation.z = hill(x + .5, z) - hill(x - .5, z);
    scene.add(shadow);
    return (t: number, eye: THREE.Vector3) => {
      const depth = eye.z - z;
      const pitch = Math.atan2(person.root.position.y + (standing ? 1.74 : .95) * scale - eye.y, Math.hypot(dx, depth));
      animate(t, start, side * Math.PI - yaw - Math.atan2(dx, depth), pitch);
    };
  });
  const bounce = new THREE.PointLight("#eef5ff", 6.5, 4.8);
  bounce.position.set(trailX, hill(trailX, trailZ) + 1.93, trailZ + 1.58);
  scene.add(bounce);
  return (t: number, eye: THREE.Vector3) => {
    for (const animate of friends) animate(t, eye);
  };
}

// Seeded clusters of bent wild oat stalks on the ridge closest to the lens.
function trailGrasses(scene: THREE.Scene) {
  const random = rng(891);
  const pos: number[] = [], colors: number[] = [];
  const base = new THREE.Color("#704420"), tip = new THREE.Color();
  for (let i = 0; i < 510; i++) {
    const x = random() * 15 - 6, z = 95 + random() * 11;
    if (Math.abs(x - trailX) < 2.65 && z > 103) continue;
    const y = hill(x, z) - .045;
    const h = .14 + random() * .33;
    tip.set(["#fcce6b", "#f2b755", "#bd8439"][i % 3]);
    for (let j = 0; j < 7; j++) {
      const dx = x + random() * .28, dz = z + random() * .23;
      pos.push(dx - .017, y, dz, dx + .017, y, dz, dx + random() * .21 - .065, y + h * (.55 + random() * .58), dz - .045);
      colors.push(base.r, base.g, base.b, base.r, base.g, base.b, tip.r, tip.g, tip.b);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  scene.add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
}

export function shotDish(kit: Kit): Shot {
  const b = base({
    sky: { top: "#4a3a72", mid: "#d8684a", horizon: "#ffa448", sun: "#ffc070", sunDir: V(.21, .057, -1), sunSize: .00083, clouds: 0.38, stretch: 4, cloudLit: "#ffb060", cloudDark: "#8a4a6a", cloudScale: 0.45 },
    fog: ["#e89060", 200, 4200], hemi: ["#ffd2b0", "#7a5a3a", 1.35], sun: ["#ffb468", 2.4], sunDir: V(-0.35, 0.22, -1), shadow: 70, fill: ["#ffc0a0", 0.9, V(0.3, 0.5, 1)],
  });
  const s = b.scene;
  const r = rng(6);
  const tg = new THREE.PlaneGeometry(900, 700, 180, 160);
  tg.rotateX(-Math.PI / 2);
  tg.translate(0, 0, -50);
  const tp = tg.attributes.position as THREE.BufferAttribute;
  // Concentrate vertices under the seated group to keep the ground
  // and grass on the same surface without tessellating the distant hills.
  for (let i = 0; i < tp.count; i++) {
    const u = tp.getX(i) / 450, v = (tp.getZ(i) + 50) / 350;
    const x = u * (42 + 408 * u * u);
    const z = 104 + v * (32 + (v < 0 ? 472 : 164) * v * v);
    tp.setXYZ(i, x, hill(x, z), z);
  }
  tg.computeVertexNormals();
  planarUV(tg, "xz", 6);
  const terrain = new THREE.Mesh(tg, kit.m.dry);
  terrain.receiveShadow = true;
  s.add(terrain);
  const cityG = new THREE.Mesh(planarUV(new THREE.PlaneGeometry(6000, 3000).rotateX(-Math.PI / 2), "xz", 300), kit.m.cityGround);
  cityG.position.set(0, -164, -1800);
  s.add(cityG);
  s.add(cityPoints());
  const bay = new THREE.Mesh(new THREE.PlaneGeometry(6000, 900).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x9a8a9a }));
  bay.position.set(0, -163.2, -2850);
  s.add(bay);
  const ridge: number[] = [];
  const rp: THREE.Vector3[] = [];
  for (let i = 0; i <= 60; i++) {
    const x = -4000 + i * (8000 / 60);
    const y = 50 + vnoise(i * .35, 3) * 110 + vnoise(i * 1.3, 7) * 43;
    rp.push(V(x, -164, -3400), V(x, y, -3400));
  }
  for (let i = 0; i < 60; i++) { const a = i * 2; ridge.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const rgeo = new THREE.BufferGeometry().setFromPoints(rp);
  rgeo.setIndex(ridge);
  s.add(new THREE.Mesh(rgeo, new THREE.MeshBasicMaterial({ color: 0x6a4a6a, side: THREE.DoubleSide })));
  const d = dish(kit);
  d.group.position.set(-5, hill(-5, 28) - .3, 28);
  d.group.scale.setScalar(.885);
  d.group.rotation.y = -1.77;
  d.reflector.rotation.x = .31;
  s.add(d.group);
  const cows: { root: THREE.Group; yaw: number }[] = [];
  for (const [x, z, ry] of [[16, 30, 1.2], [26, 46, -0.6], [-30, 40, 2.0], [8, 62, 0.4], [34, 22, 2.6], [-6, 78, 1.6]]) {
    const c = makeCow(kit);
    c.position.set(x, hill(x, z), z);
    c.rotation.y = ry;
    s.add(c);
    cows.push({ root: c, yaw: ry });
  }
  for (const [x, z] of [[-39, 64], [32, 61], [46, 83], [-19, 80], [-30, -6], [26, -26], [-40, 30]]) { const o = makeOak(kit, 5, 3, x * 7 + z, true); o.position.set(x, hill(x, z) - 0.2, z); s.add(o); }
  // fence along the path
  const posts: THREE.BufferGeometry[] = [];
  for (const line of [22, 89]) {
    let last: THREE.Vector3 | undefined;
    for (let i = 0; i < 40; i++) {
      const x = -60 + i * 3.2, z = line + Math.sin(i * .25) * 4;
      const base = V(x, hill(x, z), z);
      posts.push(paint(at(new THREE.BoxGeometry(.16, 1.35, .16), x, base.y + .54, z), "#59402e"));
      if (last) for (const y of [.51, 1.02]) {
        const offset = V(0, y, 0);
        posts.push(paint(rod(last.clone().add(offset), base.clone().add(offset), .092, 4), "#926338"));
      }
      last = base;
    }
  }
  s.add(new THREE.Mesh(merge(posts), kit.people));
  trailGrasses(s);
  const ws: Walker[] = [];
  for (let i = 0; i < 3; i++) {
    const p = randomPerson(kit, r, { scale: 0.95 });
    s.add(p.root);
    ws.push({ obj: p.root, p, from: V(-50, 0, 18), dir: V(1, 0, 0), speed: 1.0 + r() * 0.2, range: 100, off: 32 + i * 3 });
  }
  const seatY = hill(trailX, trailZ);
  const companions = trailCompanions(kit, s);
  return {
    label: "The Dish", duration: 6.5, scene: s, fov: 50,
    update(t, cam) {
      // Fit both rows in the space beside the desktop intro card, or across
      // the full frame when the card is below the scene.
      const mobile = cam.filmOffset === 0;
      const height = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
      const width = height * cam.aspect;
      const wide = THREE.MathUtils.smoothstep(cam.aspect, 1.4, 3.18);
      const space = mobile ? 1 : lerp(.46, .512, wide);
      const distance = Math.max((mobile ? 4.45 : 3.92) / height, 4.04 / (width * space));
      cam.filmOffset = mobile ? 0 : -lerp(.264, .24, wide) * width * cam.getFilmWidth();
      cam.updateProjectionMatrix();
      const eye = V(trailX, seatY + 2.16, trailZ + distance);
      look(cam, eye, eye.clone().add(V(0, (mobile ? -.139 : -.126) * height, -1)));
      companions(t, eye);
      for (const w of ws) w.from.y = 0;
      walkers(ws, t);
      for (const w of ws) w.obj.position.y = hill(w.obj.position.x, w.obj.position.z);
      cows.forEach((c, i) => { c.root.rotation.y = c.yaw + Math.sin(t * 0.3 + i) * .08; });
      b.follow(V(-8, 0, 40), cam, t);
    },
  };
}

const { lab, bridge, overlook } = bayScenes(base);
export const SHOTS = [shotFountain, shotPalmDrive, shotArcade, lab, shotHoover, bridge, shotDish, overlook, shotMemChuNight];
