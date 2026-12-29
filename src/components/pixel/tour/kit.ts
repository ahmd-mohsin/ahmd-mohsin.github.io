import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import * as T from "./textures";

/*
 * Shared building blocks for the tour: materials, a sky dome, low-poly people with posable limbs, bikes,
 * palms, oaks, cypresses, lamps and cows. All UVs are in metres / 4, so one texture tile spans 4 metres.
 */

export const TILE = 4;
export type Geo = THREE.BufferGeometry;

export function boxUV(w: number, h: number, d: number, tile = TILE): Geo {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k;
    uv.setXY(i, (uv.getX(i) * dims[f][0]) / tile, (uv.getY(i) * dims[f][1]) / tile);
  }
  return g;
}

/** Scales the UVs of any geometry. */
export function scaleUV(g: Geo, su: number, sv: number) {
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  return g;
}

/** Planar UVs from world x/y (front-facing shapes) in metres / tile. */
export function planarUV(g: Geo, axis: "xy" | "xz" | "zy" = "xy", tile = TILE) {
  const p = g.attributes.position as THREE.BufferAttribute;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const a = axis === "zy" ? p.getZ(i) : p.getX(i);
    const b = axis === "xz" ? p.getZ(i) : p.getY(i);
    uv[i * 2] = a / tile;
    uv[i * 2 + 1] = b / tile;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

export function paint(g: Geo, color: string | THREE.Color) {
  const c = new THREE.Color(color);
  const n = g.attributes.position.count;
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute("color", new THREE.BufferAttribute(a, 3));
  return g;
}

export function at(g: Geo, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s: number | [number, number, number] = 1) {
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    Array.isArray(s) ? new THREE.Vector3(s[0], s[1], s[2]) : new THREE.Vector3(s, s, s),
  );
  g.applyMatrix4(m);
  return g;
}

/** Merges geometries; drops attributes that are not shared by all inputs. */
export function merge(list: Geo[]): Geo {
  const names = ["position", "normal", "uv", "color"];
  const keep = names.filter((n) => list.every((g) => g.attributes[n]));
  const clean = list.map((g) => {
    const x = g.index ? g.toNonIndexed() : g;
    for (const n of Object.keys(x.attributes)) if (keep.indexOf(n) < 0) x.deleteAttribute(n);
    return x;
  });
  const m = mergeGeometries(clean, false);
  return m!;
}

/** Cylinder between two points. */
export function rod(a: THREE.Vector3, b: THREE.Vector3, r: number, seg = 6): Geo {
  const len = a.distanceTo(b);
  const g = new THREE.CylinderGeometry(r, r, len, seg, 1);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  g.applyMatrix4(new THREE.Matrix4().compose(mid, q, new THREE.Vector3(1, 1, 1)));
  return g;
}

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export interface Kit {
  tex: Record<string, THREE.Texture>;
  m: Record<string, THREE.Material>;
  people: THREE.MeshLambertMaterial;
  dispose(): void;
}

export function createKit(): Kit {
  const tex: Record<string, THREE.Texture> = {
    sandstone: T.sandstone(),
    stone: T.stoneSmooth(),
    roof: T.roofTiles(),
    grass: T.grass(false),
    dry: T.grass(true),
    lawn: T.lawn(),
    pavers: T.pavers(),
    asphalt: T.asphalt(),
    flag: T.flagstone(),
    wood: T.woodBeams(),
    ceiling: T.ceilingWood(),
    trunk: T.palmTrunk(),
    frond: T.frond(false),
    frondDry: T.frond(true),
    foliage: T.foliage(101),
    foliageDark: T.foliage(102, true),
    cloth: T.cloth(),
    mosaic: T.mosaic(),
    glow: T.glowDot(),
    moon: T.moon(),
    shaft: T.hooverShaft(),
    lattice: T.dishLattice(),
    city: T.cityLights(),
    cityGround: T.cityGround(),
    water: T.water(),
    blanket: T.blanket(),
  };
  const L = (o: THREE.MeshLambertMaterialParameters) => new THREE.MeshLambertMaterial(o);
  const m: Record<string, THREE.Material> = {
    sandstone: L({ map: tex.sandstone }),
    stone: L({ map: tex.stone }),
    roof: L({ map: tex.roof }),
    grass: L({ map: tex.grass }),
    dry: L({ map: tex.dry }),
    lawn: L({ map: tex.lawn }),
    pavers: L({ map: tex.pavers }),
    asphalt: L({ map: tex.asphalt }),
    flag: L({ map: tex.flag }),
    wood: L({ map: tex.wood }),
    ceiling: L({ map: tex.ceiling, emissive: new THREE.Color(0x2a1a10) }),
    trunk: L({ map: tex.trunk }),
    frond: L({ map: tex.frond, alphaTest: 0.45, side: THREE.DoubleSide }),
    frondDry: L({ map: tex.frondDry, alphaTest: 0.45, side: THREE.DoubleSide }),
    foliage: L({ map: tex.foliage, flatShading: true }),
    foliageDark: L({ map: tex.foliageDark, flatShading: true }),
    mosaic: L({ map: tex.mosaic, emissiveMap: tex.mosaic, emissive: new THREE.Color(0x000000) }),
    glass: L({ color: 0x1a1a22 }),
    glassWarm: L({ color: 0x2a2018, emissive: new THREE.Color(0xffb45a), emissiveIntensity: 0 }),
    darkMetal: L({ color: 0x2b2d30 }),
    lattice: L({ map: tex.lattice, alphaTest: 0.3, side: THREE.DoubleSide }),
    concrete: L({ map: tex.stone, color: 0xe6e2d6 }),
    city: new THREE.MeshBasicMaterial({ map: tex.city, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
    cityGround: L({ map: tex.cityGround }),
    water: new THREE.MeshPhongMaterial({ map: tex.water, shininess: 90, specular: new THREE.Color(0x8fb8c8), transparent: true, opacity: 0.92 }),
    blanket: L({ map: tex.blanket }),
    lampGlass: new THREE.MeshBasicMaterial({ color: 0xfff1c8 }),
    glow: new THREE.SpriteMaterial({ map: tex.glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }),
  };
  const people = L({ vertexColors: true, map: tex.cloth });
  return {
    tex, m, people,
    dispose() {
      Object.values(tex).forEach((t) => t.dispose());
      Object.values(m).forEach((x) => x.dispose());
      people.dispose();
    },
  };
}

/* ------------------------------------------------------------------ sky */

export interface SkyOpts {
  top: string; mid: string; horizon: string; sun: string; sunDir: THREE.Vector3; sunSize?: number;
  cloudLit?: string; cloudDark?: string; clouds?: number; stretch?: number; stars?: number; cloudScale?: number;
}

export function makeSky(o: SkyOpts) {
  const u = {
    top: { value: new THREE.Color(o.top) },
    mid: { value: new THREE.Color(o.mid) },
    hor: { value: new THREE.Color(o.horizon) },
    sunCol: { value: new THREE.Color(o.sun) },
    sunDir: { value: o.sunDir.clone().normalize() },
    sunSize: { value: o.sunSize ?? 0.0 },
    cloudLit: { value: new THREE.Color(o.cloudLit ?? "#ffffff") },
    cloudDark: { value: new THREE.Color(o.cloudDark ?? "#9fb0c8") },
    cloudAmt: { value: o.clouds ?? 0 },
    stretch: { value: o.stretch ?? 1 },
    cloudScale: { value: o.cloudScale ?? 0.6 },
    stars: { value: o.stars ?? 0 },
    time: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }`,
    fragmentShader: `
      uniform vec3 top, mid, hor, sunCol, sunDir, cloudLit, cloudDark;
      uniform float sunSize, cloudAmt, stretch, stars, time, cloudScale;
      varying vec3 vDir;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), f.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), f.x), f.y); }
      float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a*noise(p); p = p*2.03 + vec2(1.7,9.2); a *= 0.5; } return v; }
      void main(){
        vec3 d = normalize(vDir);
        float y = d.y;
        vec3 col = mix(hor, mid, smoothstep(0.0, 0.22, y));
        col = mix(col, top, smoothstep(0.18, 0.85, y));
        if (y < 0.0) col = hor;
        float sd = max(dot(d, normalize(sunDir)), 0.0);
        col += sunCol * (pow(sd, 6.0) * 0.28 + pow(sd, 48.0) * 0.5);
        if (sunSize > 0.0) col = mix(col, sunCol * 1.6 + 0.4, smoothstep(1.0 - sunSize, 1.0 - sunSize * 0.7, sd));
        if (cloudAmt > 0.0 && y > -0.02) {
          vec2 uv = d.xz / (y + 0.1);
          uv.x /= stretch;
          vec2 q = uv * cloudScale + vec2(time * 0.012, time * 0.004);
          float n = fbm(q);
          float c = smoothstep(1.0 - cloudAmt, 1.0 - cloudAmt + 0.22, n) * smoothstep(-0.02, 0.1, y);
          float lit = clamp(fbm(q * 1.7 + 3.1) * 1.1 - 0.15 + pow(sd, 2.0) * 0.6, 0.0, 1.0);
          col = mix(col, mix(cloudDark, cloudLit, lit), c * 0.92);
        }
        if (stars > 0.0) {
          vec2 g = vec2(atan(d.z, d.x) * 140.0, asin(clamp(y, -1.0, 1.0)) * 140.0);
          vec2 id = floor(g);
          float h = hash(id);
          vec2 f = fract(g) - 0.5;
          float s = step(0.993, h) * (1.0 - smoothstep(0.0, 0.35, length(f))) * smoothstep(0.03, 0.25, y);
          col += vec3(0.9, 0.92, 1.0) * s * stars * (0.6 + 0.4 * sin(time * 2.0 + h * 50.0));
        }
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return { mesh, u };
}

/* --------------------------------------------------------------- people */

export interface Person {
  root: THREE.Group; hips: THREE.Group; torso: THREE.Group; head: THREE.Group;
  armL: THREE.Group; armR: THREE.Group; foreL: THREE.Group; foreR: THREE.Group;
  legL: THREE.Group; legR: THREE.Group; shinL: THREE.Group; shinR: THREE.Group;
  handR: THREE.Group;
}

export interface PersonOpts {
  shirt: string; pants?: string; skin?: string; hair?: string; shoes?: string;
  backpack?: string; hood?: boolean; longHair?: boolean; sleeves?: "long" | "short"; scale?: number;
}

export const SKIN = ["#c68a5e", "#8a5a3a", "#e0b08a", "#a8724a", "#6e4428", "#d49a6e", "#b97f55"];
export const SHIRTS = ["#b8322a", "#d8d2c4", "#2f5a9a", "#e0a030", "#3a6a3a", "#c84a2a", "#6a3a7a", "#2a2a2e", "#e8e4da", "#9a2a2a", "#4a7aa8", "#d86a3a"];
export const PANTS = ["#2a3a5a", "#24324e", "#3a3a3e", "#5a4a3a", "#1e2a44", "#6a6458"];
export const HAIR = ["#1a1410", "#2a1c12", "#3a2a1a", "#120e0c", "#5a3a1e", "#8a6a3a"];

/** Box from y = 0 to h whose width narrows from wTop to wBot: a torso with shoulders. */
function taper(wTop: number, wBot: number, h: number, d: number) {
  const g = new THREE.BoxGeometry(1, h, d);
  g.translate(0, h / 2, 0);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (p.getY(i) > h / 2 ? wTop : wBot));
  g.computeVertexNormals();
  return g;
}

function part(w: number, h: number, d: number, color: string, y0 = -h / 2) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(0, y0, 0);
  return paint(g, color);
}

export function makePerson(kit: Kit, o: PersonOpts): Person {
  const mat = kit.people;
  const skin = o.skin ?? SKIN[0];
  const pants = o.pants ?? PANTS[0];
  const hair = o.hair ?? HAIR[0];
  const shoes = o.shoes ?? "#1e1e20";
  const mk = (g: Geo) => { const me = new THREE.Mesh(g, mat); me.castShadow = true; return me; };
  const root = new THREE.Group();
  const hips = new THREE.Group();
  hips.position.y = 0.92;
  root.add(hips);
  const torso = new THREE.Group();
  hips.add(torso);
  torso.add(mk(merge([
    paint(taper(0.42, 0.33, 0.58, 0.24), o.shirt),
    part(0.46, 0.1, 0.22, o.shirt, 0.5),
    part(0.36, 0.1, 0.22, pants, 0.0),
    ...(o.backpack ? [at(part(0.32, 0.4, 0.14, o.backpack, 0), 0, 0.33, -0.18)] : []),
    ...(o.hood ? [at(part(0.3, 0.12, 0.12, o.shirt, 0), 0, 0.6, -0.12)] : []),
  ])));
  const head = new THREE.Group();
  head.position.y = 0.6;
  torso.add(head);
  head.add(mk(merge([
    part(0.1, 0.08, 0.1, skin, 0.04),
    part(0.21, 0.25, 0.22, skin, 0.2),
    part(0.23, 0.08, 0.24, hair, 0.34),
    at(part(0.23, 0.14, 0.06, hair, 0), 0, 0.26, -0.1),
    ...(o.longHair ? [at(part(0.24, 0.3, 0.08, hair, 0), 0, 0.14, -0.1)] : []),
    at(part(0.05, 0.03, 0.01, "#1a1a1a", 0), -0.05, 0.22, 0.111),
    at(part(0.05, 0.03, 0.01, "#1a1a1a", 0), 0.05, 0.22, 0.111),
  ])));
  const sleeve = o.sleeves === "short" ? skin : o.shirt;
  const arm = (side: number) => {
    const a = new THREE.Group();
    a.position.set(side * 0.245, 0.54, 0);
    torso.add(a);
    a.add(mk(part(0.11, 0.31, 0.12, o.shirt)));
    const f = new THREE.Group();
    f.position.y = -0.31;
    a.add(f);
    f.add(mk(merge([part(0.1, 0.27, 0.11, sleeve), part(0.09, 0.1, 0.1, skin, -0.31)])));
    return [a, f];
  };
  const [armL, foreL] = arm(1);
  const [armR, foreR] = arm(-1);
  const handR = new THREE.Group();
  handR.position.y = -0.34;
  foreR.add(handR);
  const leg = (side: number) => {
    const l = new THREE.Group();
    l.position.set(side * 0.1, 0, 0);
    hips.add(l);
    l.add(mk(part(0.16, 0.45, 0.18, pants)));
    const s = new THREE.Group();
    s.position.y = -0.45;
    l.add(s);
    s.add(mk(merge([part(0.14, 0.42, 0.16, pants), at(part(0.15, 0.08, 0.27, shoes, 0), 0, -0.43, 0.05)])));
    return [l, s];
  };
  const [legL, shinL] = leg(1);
  const [legR, shinR] = leg(-1);
  if (o.scale) root.scale.setScalar(o.scale);
  return { root, hips, torso, head, armL, armR, foreL, foreR, legL, legR, shinL, shinR, handR };
}

export function randomPerson(kit: Kit, r: () => number, extra: Partial<PersonOpts> = {}) {
  const pick = <X,>(a: X[]) => a[Math.floor(r() * a.length)];
  return makePerson(kit, {
    shirt: pick(SHIRTS), pants: pick(PANTS), skin: pick(SKIN), hair: pick(HAIR),
    longHair: r() < 0.3, sleeves: r() < 0.5 ? "short" : "long", scale: 0.94 + r() * 0.12, ...extra,
  });
}

export const pose = {
  stand(p: Person) {
    [p.legL, p.legR, p.shinL, p.shinR, p.armL, p.armR, p.foreL, p.foreR, p.torso].forEach((g) => g.rotation.set(0, 0, 0));
    p.armL.rotation.z = 0.08;
    p.armR.rotation.z = -0.08;
    p.foreL.rotation.x = -0.15;
    p.foreR.rotation.x = -0.15;
    p.hips.position.y = 0.92;
  },
  walk(p: Person, ph: number, amt = 1) {
    const s = Math.sin(ph) * amt;
    p.legL.rotation.x = 0.5 * s;
    p.legR.rotation.x = -0.5 * s;
    p.shinL.rotation.x = Math.max(0, -Math.cos(ph)) * 0.7 * amt;
    p.shinR.rotation.x = Math.max(0, Math.cos(ph)) * 0.7 * amt;
    p.armL.rotation.x = -0.4 * s;
    p.armR.rotation.x = 0.4 * s;
    p.foreL.rotation.x = -0.3;
    p.foreR.rotation.x = -0.3;
    p.hips.position.y = 0.92 + Math.abs(Math.cos(ph)) * 0.03;
  },
  pedal(p: Person, ph: number) {
    // Solve the two leg segments in the bike's YZ plane, targeting each
    // pedal relative to the saddle with clearance for the sole.
    const lift = .012 * Math.cos(2 * ph);
    p.hips.position.y = .94 + lift;
    p.torso.rotation.set(.42 - lift, 0, -.035 * Math.sin(ph));
    p.head.rotation.x = -.31 + lift;
    for (const side of [1, -1]) {
      const down = .94 + lift - (.34 + side * .16 * Math.cos(ph) + .05);
      const forward = .15 + side * .16 * Math.sin(ph);
      const bend = Math.acos((down ** 2 + forward ** 2 - .45 ** 2 - .43 ** 2) / (2 * .45 * .43));
      const hip = -Math.atan2(forward, down) - Math.atan2(.43 * Math.sin(bend), .45 + .43 * Math.cos(bend));
      (side === 1 ? p.legL : p.legR).rotation.x = hip;
      (side === 1 ? p.shinL : p.shinR).rotation.x = bend;
    }
    p.armL.rotation.set(-1.05, 0, 0.12);
    p.armR.rotation.set(-1.05, 0, -0.12);
    p.foreL.rotation.x = -0.35;
    p.foreR.rotation.x = -0.35;
  },
  wave(p: Person, t: number, both = false) {
    p.armR.rotation.set(0, 0, -2.55 + 0.25 * Math.sin(t * 7));
    p.foreR.rotation.set(0, 0, -0.35 + 0.25 * Math.sin(t * 7 + 1));
    if (both) {
      p.armL.rotation.set(0, 0, 2.55 - 0.25 * Math.sin(t * 7 + 0.6));
      p.foreL.rotation.set(0, 0, 0.35 - 0.2 * Math.sin(t * 7 + 1.6));
    }
  },
  sitGround(p: Person) {
    p.hips.position.y = 0.13;
    p.torso.rotation.x = 0.12;
    p.legL.rotation.set(-1.25, 0, 0.12);
    p.legR.rotation.set(-1.25, 0, -0.12);
    p.shinL.rotation.x = 1.9;
    p.shinR.rotation.x = 1.9;
    p.armL.rotation.set(-0.9, 0, 0.1);
    p.armR.rotation.set(-0.9, 0, -0.1);
    p.foreL.rotation.x = -0.6;
    p.foreR.rotation.x = -0.6;
  },
};

/** Bakes a posed person into a single mesh, keeping the right arm live for waving. */
export function bakePerson(kit: Kit, p: Person, keepRightArm = true) {
  const geos: Geo[] = [];
  p.root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(p.root.matrixWorld).invert();
  p.root.traverse((o) => {
    if (!(o as THREE.Mesh).isMesh) return;
    if (keepRightArm) {
      let q: THREE.Object3D | null = o;
      while (q) { if (q === p.armR) return; q = q.parent; }
    }
    const g = (o as THREE.Mesh).geometry.clone();
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    geos.push(g);
  });
  const body = new THREE.Mesh(merge(geos), kit.people);
  body.castShadow = true;
  const g = new THREE.Group();
  g.position.copy(p.root.position);
  g.rotation.copy(p.root.rotation);
  g.scale.copy(p.root.scale);
  g.add(body);
  if (keepRightArm) {
    const shoulder = new THREE.Group();
    p.armR.updateMatrixWorld(true);
    shoulder.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, p.armR.parent!.matrixWorld));
    shoulder.add(p.armR);
    g.add(shoulder);
  }
  return g;
}

/* ----------------------------------------------------------------- bikes */

export interface Bike { root: THREE.Group; wheels: THREE.Group[]; crank: THREE.Group; }

export function makeBike(kit: Kit, color: string): Bike {
  const root = new THREE.Group();
  const black = "#1b1b1d";
  const wheel = () => {
    const w = new THREE.Group();
    const g = merge([
      paint(new THREE.TorusGeometry(0.33, 0.028, 5, 22), black),
      paint(new THREE.TorusGeometry(0.3, 0.012, 4, 22), "#8a8a8e"),
      ...[0, 1, 2, 3, 4, 5].map((i) => paint(at(new THREE.BoxGeometry(0.008, 0.6, 0.008), 0, 0, 0, 0, 0, (i * Math.PI) / 6), "#9a9a9e")),
      paint(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 6).rotateX(Math.PI / 2), "#6a6a6e"),
    ]);
    g.rotateY(Math.PI / 2);
    const me = new THREE.Mesh(g, kit.people);
    me.castShadow = true;
    w.add(me);
    w.position.y = 0.34;
    root.add(w);
    return w;
  };
  const rear = wheel();
  rear.position.z = -0.52;
  const front = wheel();
  front.position.z = 0.52;
  const r = 0.022;
  const BB = V(0, 0.34, -0.05), SEAT = V(0, 0.86, -0.22), HEAD = V(0, 0.82, 0.38), RA = V(0, 0.34, -0.52), FA = V(0, 0.34, 0.52);
  const frame = merge([
    paint(rod(BB, SEAT, r), color), paint(rod(BB, HEAD, r), color), paint(rod(SEAT.clone().setY(0.8), HEAD, r), color),
    paint(rod(BB, RA.clone().setX(0.05), r * 0.8), color), paint(rod(BB, RA.clone().setX(-0.05), r * 0.8), color),
    paint(rod(SEAT.clone().setY(0.8), RA.clone().setX(0.05), r * 0.8), color), paint(rod(SEAT.clone().setY(0.8), RA.clone().setX(-0.05), r * 0.8), color),
    paint(rod(HEAD, FA.clone().setX(0.05), r * 0.8), "#3a3a3e"), paint(rod(HEAD, FA.clone().setX(-0.05), r * 0.8), "#3a3a3e"),
    paint(rod(HEAD, V(0, 1.0, 0.36), r), "#3a3a3e"),
    paint(rod(V(-0.28, 1.02, 0.4), V(0.28, 1.02, 0.4), 0.018), "#2a2a2e"),
    paint(at(new THREE.BoxGeometry(0.06, 0.05, 0.12), -0.28, 1.02, 0.4), "#111"),
    paint(at(new THREE.BoxGeometry(0.06, 0.05, 0.12), 0.28, 1.02, 0.4), "#111"),
    paint(at(new THREE.BoxGeometry(0.13, 0.05, 0.25), 0, 0.91, -0.24), "#141414"),
    paint(rod(SEAT, V(0, 0.9, -0.23), r), "#8a8a8e"),
  ]);
  const fm = new THREE.Mesh(frame, kit.people);
  fm.castShadow = true;
  root.add(fm);
  const crank = new THREE.Group();
  crank.position.copy(BB);
  crank.add(new THREE.Mesh(merge([
    paint(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 10).rotateZ(Math.PI / 2), "#8a8a8e"),
    paint(at(new THREE.BoxGeometry(0.02, 0.34, 0.03), 0.07, 0, 0), "#555"),
    paint(at(new THREE.BoxGeometry(0.1, 0.03, 0.06), 0.11, 0.16, 0), "#222"),
    paint(at(new THREE.BoxGeometry(0.1, 0.03, 0.06), -0.11, -0.16, 0), "#222"),
  ]), kit.people));
  root.add(crank);
  return { root, wheels: [rear, front], crank };
}

export interface Cyclist { root: THREE.Group; bike: Bike; rider: Person; speed: number; phase: number; }

export function makeCyclist(kit: Kit, r: () => number, bikeColor?: string, rider?: Partial<PersonOpts>): Cyclist {
  const bike = makeBike(kit, bikeColor ?? ["#b02a22", "#2a4a8a", "#2e6a3a", "#c8c4b8", "#1e1e22", "#d07a20"][Math.floor(r() * 6)]);
  const p = randomPerson(kit, r, { backpack: r() < 0.6 ? ["#1e2a44", "#2a2a2e", "#6a1e1e", "#3a5a3a"][Math.floor(r() * 4)] : undefined, longHair: false, ...rider });
  p.root.position.set(0, 0.0, -0.2);
  p.hips.position.y = 0.94;
  bike.root.add(p.root);
  const root = new THREE.Group();
  root.add(bike.root);
  return { root, bike, rider: p, speed: 4 + r() * 1.5, phase: r() * 10 };
}

export function animateCyclist(c: Cyclist, t: number) {
  const ph = t * c.speed * 1.6 + c.phase;
  pose.pedal(c.rider, ph);
  c.bike.crank.rotation.x = ph;
  c.bike.wheels.forEach((w) => (w.rotation.x = t * c.speed / 0.358));
  c.root.rotation.z = Math.sin(ph) * 0.018;
}

/* ----------------------------------------------------------------- plants */

/** A Canary Island date palm: tapered trunk, knob and a crown of drooping feather fronds. */
export function makePalm(kit: Kit, h: number, seed: number) {
  const r = T.rng(seed);
  const g = new THREE.Group();
  const lean = (r() - 0.5) * 0.06;
  const trunk = new THREE.CylinderGeometry(0.34, 0.46, h, 10, 8, true);
  trunk.translate(0, h / 2, 0);
  const p = trunk.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + lean * y * y / h); }
  trunk.computeVertexNormals();
  scaleUV(trunk, 1.4, h / 2);
  const tm = new THREE.Mesh(trunk, kit.m.trunk);
  tm.castShadow = true;
  tm.receiveShadow = true;
  g.add(tm);
  const top = V(lean * h, h, 0);
  const knob = new THREE.Mesh(scaleUV(new THREE.SphereGeometry(0.62, 9, 6), 1.5, 1), kit.m.trunk);
  knob.position.copy(top).add(V(0, 0.15, 0));
  knob.scale.set(1, 1.15, 1);
  g.add(knob);
  const fronds: Geo[] = [];
  const dry: Geo[] = [];
  const N = 30;
  for (let i = 0; i < N; i++) {
    const k = i / N;
    const elev = 1.15 - k * 1.6 + (r() - 0.5) * 0.2;
    const az = i * 2.399 + r() * 0.3;
    const len = 4.4 + r() * 1.3;
    const fg = frondGeo(len, 1.7, elev, 0.11 + r() * 0.05);
    at(fg, top.x, top.y + 0.35 - k * 0.5, top.z, 0, az, 0);
    fronds.push(fg);
  }
  for (let i = 0; i < 7; i++) {
    const fg = frondGeo(3.6, 1.2, -1.2 - r() * 0.3, 0.05);
    at(fg, top.x, top.y - 0.25, top.z, 0, r() * 6.28, 0);
    dry.push(fg);
  }
  const cm = new THREE.Mesh(merge(fronds), kit.m.frond);
  cm.castShadow = true;
  cm.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: kit.tex.frond, alphaTest: 0.45 });
  g.add(cm);
  g.add(new THREE.Mesh(merge(dry), kit.m.frondDry));
  return g;
}

function frondGeo(len: number, width: number, elev: number, droop: number) {
  const segs = 8;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let s = 0; s <= segs; s++) {
    const v = s / segs;
    const d = v * len;
    const y = Math.sin(elev) * d - droop * d * d;
    const z = Math.cos(elev) * d;
    const w = width * Math.sin(Math.min(1, v * 1.25 + 0.15) * Math.PI) * 0.5 + 0.05;
    for (const side of [-1, 1]) {
      pos.push(side * w, y + w * 0.35, z);
      uv.push(side < 0 ? 0 : 1, v);
    }
  }
  for (let s = 0; s < segs; s++) {
    const a = s * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  // centre spine row to give the frond a V fold
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** A broadleaf tree or oak: trunk and a few jittered leafy blobs. */
export function makeOak(kit: Kit, h: number, spread: number, seed: number, dark = false) {
  const r = T.rng(seed);
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(scaleUV(new THREE.CylinderGeometry(0.2, 0.32, h * 0.55, 7), 0.6, 1), kit.m.trunk);
  trunk.position.y = h * 0.275;
  trunk.castShadow = true;
  g.add(trunk);
  const blobs: Geo[] = [];
  const n = 7 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    const s = spread * (0.38 + r() * 0.3);
    const b = new THREE.IcosahedronGeometry(s, 1);
    const p = b.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < p.count; k++) p.setXYZ(k, p.getX(k) * (1 + (r() - 0.5) * 0.25), p.getY(k) * (0.85 + (r() - 0.5) * 0.2), p.getZ(k) * (1 + (r() - 0.5) * 0.25));
    const a = r() * 6.28, d = r() * spread * 0.55;
    at(b, Math.cos(a) * d, h * 0.62 + r() * h * 0.32, Math.sin(a) * d);
    blobs.push(scaleUV(b, 1.2, 1.2));
  }
  const geo = merge(blobs);
  geo.computeVertexNormals();
  const c = new THREE.Mesh(geo, dark ? kit.m.foliageDark : kit.m.foliage);
  c.castShadow = true;
  c.receiveShadow = true;
  g.add(c);
  return g;
}

export function makeCypress(kit: Kit, h: number, seed: number) {
  const r = T.rng(seed);
  const g = new THREE.Group();
  const parts: Geo[] = [];
  for (let i = 0; i < 4; i++) {
    const s = new THREE.IcosahedronGeometry(1, 1);
    at(s, (r() - 0.5) * 0.3, h * (0.3 + i * 0.17), (r() - 0.5) * 0.3, 0, 0, 0, [h * (0.16 - i * 0.025), h * 0.22, h * (0.16 - i * 0.025)]);
    parts.push(s);
  }
  const m = new THREE.Mesh(merge(parts), kit.m.foliageDark);
  m.castShadow = true;
  g.add(m);
  return g;
}

export function makeHedge(kit: Kit, w: number, h: number, d: number) {
  const m = new THREE.Mesh(boxUV(w, h, d, 2), kit.m.foliage);
  m.position.y = h / 2;
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function makeLamp(kit: Kit, lit: boolean, height = 3.6) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(merge([
    paint(at(new THREE.CylinderGeometry(0.16, 0.2, 0.5, 8), 0, 0.25, 0), "#26282a"),
    paint(at(new THREE.CylinderGeometry(0.06, 0.08, height, 8), 0, height / 2, 0), "#2b2d30"),
    paint(at(new THREE.CylinderGeometry(0.22, 0.12, 0.12, 8), 0, height + 0.06, 0), "#2b2d30"),
    paint(at(new THREE.ConeGeometry(0.26, 0.3, 8), 0, height + 0.85, 0), "#2b2d30"),
  ]), kit.people);
  pole.castShadow = true;
  g.add(pole);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.55, 8), lit ? kit.m.lampGlass : kit.m.glass);
  glass.position.y = height + 0.42;
  g.add(glass);
  if (lit) {
    const s = new THREE.Sprite(kit.m.glow as THREE.SpriteMaterial);
    s.position.y = height + 0.42;
    s.scale.setScalar(2.6);
    g.add(s);
  }
  return g;
}

export function makeCow(kit: Kit, color = "#1a1716") {
  const g = new THREE.Group();
  const m = new THREE.Mesh(merge([
    paint(at(new THREE.BoxGeometry(0.75, 0.7, 1.6), 0, 0.95, 0), color),
    paint(at(new THREE.BoxGeometry(0.4, 0.42, 0.55), 0, 1.0, 1.0, 0.5, 0, 0), color),
    paint(at(new THREE.BoxGeometry(0.3, 0.2, 0.2), 0, 0.82, 1.28, 0.5, 0, 0), "#3a2a26"),
    ...[[-0.25, -0.6], [0.25, -0.6], [-0.25, 0.6], [0.25, 0.6]].map(([x, z]) => paint(at(new THREE.BoxGeometry(0.16, 0.62, 0.16), x, 0.31, z), color)),
    paint(at(new THREE.BoxGeometry(0.5, 0.3, 0.6), 0, 1.05, -0.3), "#efe9e0"),
  ]), kit.people);
  m.castShadow = true;
  g.add(m);
  return g;
}

/** Ground plane with world UVs. */
export function ground(mat: THREE.Material, w: number, d: number, tile = TILE) {
  const g = new THREE.PlaneGeometry(w, d);
  g.rotateX(-Math.PI / 2);
  planarUV(g, "xz", tile);
  const m = new THREE.Mesh(g, mat);
  m.receiveShadow = true;
  return m;
}
