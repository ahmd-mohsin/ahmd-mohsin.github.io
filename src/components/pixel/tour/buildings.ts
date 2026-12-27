import * as THREE from "three";
import { Kit, Geo, boxUV, scaleUV, planarUV, paint, at, merge, rod, V, TILE } from "./kit";

/*
 * Stanford landmarks in low poly: Quad blocks with hip roofs, round-arch arcades, Memorial Church,
 * Hoover Tower, the Dish and the White Plaza fountain. Buildings face +z unless a comment says otherwise.
 */

const mesh = (g: Geo, m: THREE.Material, cast = true, recv = true) => {
  const x = new THREE.Mesh(g, m);
  x.castShadow = cast;
  x.receiveShadow = recv;
  return x;
};

/** Hip roof over a w × d footprint. Tiles run down the slope. */
export function hipRoof(w: number, d: number, h: number) {
  const pos: number[] = [], uv: number[] = [];
  const hw = w / 2, hd = d / 2;
  const ridge = Math.max(0, hw - hd);
  const slope = Math.hypot(h, Math.min(hw, hd));
  const tri = (a: number[], b: number[], c: number[], ua: number[], ub: number[], uc: number[]) => {
    pos.push(...a, ...b, ...c);
    uv.push(...ua, ...ub, ...uc);
  };
  const s = slope / TILE;
  // front (+z) and back (-z)
  for (const sz of [1, -1]) {
    const A = [-hw, 0, sz * hd], B = [hw, 0, sz * hd], C = [ridge, h, 0], D = [-ridge, h, 0];
    const u = (x: number) => x / TILE;
    if (sz > 0) { tri(A, B, C, [u(-hw), 0], [u(hw), 0], [u(ridge), s]); tri(A, C, D, [u(-hw), 0], [u(ridge), s], [u(-ridge), s]); }
    else { tri(B, A, D, [u(hw), 0], [u(-hw), 0], [u(-ridge), s]); tri(B, D, C, [u(hw), 0], [u(-ridge), s], [u(ridge), s]); }
  }
  // ends
  for (const sx of [1, -1]) {
    const A = [sx * hw, 0, -hd], B = [sx * hw, 0, hd], C = [sx * ridge, h, 0];
    const u = (z: number) => z / TILE;
    if (sx > 0) tri(B, A, C, [u(hd), 0], [u(-hd), 0], [0, s]);
    else tri(A, B, C, [u(-hd), 0], [u(hd), 0], [0, s]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

/** Gable roof running along z, with tiled slopes and no end faces. */
export function gableRoof(w: number, d: number, h: number) {
  const hw = w / 2, hd = d / 2;
  const s = Math.hypot(hw, h) / TILE;
  const pos = [
    -hw, 0, hd, -hw, 0, -hd, 0, h, -hd, -hw, 0, hd, 0, h, -hd, 0, h, hd,
    hw, 0, -hd, hw, 0, hd, 0, h, hd, hw, 0, -hd, 0, h, hd, 0, h, -hd,
  ];
  const u = (z: number) => z / TILE;
  const uv = [u(hd), 0, u(-hd), 0, u(-hd), s, u(hd), 0, u(-hd), s, u(hd), s, u(-hd), 0, u(hd), 0, u(hd), s, u(-hd), 0, u(hd), s, u(-hd), s];
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

/**
 * Wall with a row of round arches, lying in the x/y plane from x = 0 to len, extruded toward +z.
 * The wall starts 0.3 m under the floor so the openings can reach the ground.
 */
export function archWall(len: number, h: number, n: number, aw: number, spring: number, thick: number) {
  const s = new THREE.Shape();
  s.moveTo(0, -0.3);
  s.lineTo(len, -0.3);
  s.lineTo(len, h);
  s.lineTo(0, h);
  s.lineTo(0, -0.3);
  const bay = len / n;
  for (let i = 0; i < n; i++) {
    const cx = bay * (i + 0.5);
    const p = new THREE.Path();
    p.moveTo(cx - aw / 2, 0);
    p.lineTo(cx - aw / 2, spring);
    p.absarc(cx, spring, aw / 2, Math.PI, 0, true);
    p.lineTo(cx + aw / 2, 0);
    p.lineTo(cx - aw / 2, 0);
    s.holes.push(p);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 10 });
  scaleUV(g, 1 / TILE, 1 / TILE);
  return g;
}

/** Capitals and bases for the piers of an arch wall. */
function pierTrim(len: number, n: number, aw: number, spring: number, thick: number) {
  const bay = len / n;
  const gs: Geo[] = [];
  for (let i = 0; i <= n; i++) {
    const x = i * bay;
    const pw = bay - aw;
    const w = i === 0 || i === n ? pw / 2 + 0.15 : pw + 0.3;
    const cx = i === 0 ? pw / 4 : i === n ? len - pw / 4 : x;
    gs.push(at(boxUV(w, 0.35, thick + 0.3), cx, spring - 0.05, thick / 2));
    gs.push(at(boxUV(w * 0.85, 0.2, thick + 0.2), cx, spring - 0.32, thick / 2));
    gs.push(at(boxUV(w, 0.3, thick + 0.25), cx, 0.15, thick / 2));
  }
  return merge(gs);
}

export interface ArcadeOpts { len: number; depth: number; h: number; n: number; aw?: number; spring?: number; roof?: boolean; backWall?: boolean; floor?: boolean; }

/** A covered arcade: arch wall at front (z = depth), back wall at z = 0, wooden ceiling, flagstone floor, tile roof. */
export function arcade(kit: Kit, o: ArcadeOpts) {
  const g = new THREE.Group();
  const aw = o.aw ?? (o.len / o.n) * 0.72;
  const spring = o.spring ?? o.h * 0.55;
  const t = 0.7;
  const front = mesh(archWall(o.len, o.h, o.n, aw, spring, t), kit.m.sandstone);
  front.position.z = o.depth - t;
  g.add(front);
  const trim = mesh(pierTrim(o.len, o.n, aw, spring, t), kit.m.stone);
  trim.position.z = o.depth - t;
  g.add(trim);
  const cornice = mesh(at(boxUV(o.len + 0.4, 0.4, t + 0.5), o.len / 2, o.h, o.depth - t / 2), kit.m.stone);
  g.add(cornice);
  if (o.backWall !== false) {
    const back = mesh(at(boxUV(o.len, o.h + 0.3, 0.6), o.len / 2, (o.h - 0.3) / 2, -0.3), kit.m.sandstone);
    g.add(back);
    // doors and windows along the back wall
    const bay = o.len / o.n;
    const gs: Geo[] = [];
    for (let i = 0; i < o.n; i++) {
      const cx = bay * (i + 0.5);
      if (i % 3 === 1) gs.push(paint(at(new THREE.BoxGeometry(1.3, 2.5, 0.08), cx, 1.25, 0.01), "#4a2e1c"));
      else gs.push(paint(at(new THREE.BoxGeometry(0.8, 1.2, 0.08), cx, 2.2, 0.01), "#2a2622"));
    }
    g.add(mesh(merge(gs), kit.people, false, false));
  }
  const ceil = mesh(at(boxUV(o.len, 0.25, o.depth), o.len / 2, o.h + 0.05, o.depth / 2), kit.m.ceiling, false, true);
  g.add(ceil);
  if (o.floor !== false) {
    const fl = new THREE.PlaneGeometry(o.len, o.depth);
    fl.rotateX(-Math.PI / 2);
    fl.translate(o.len / 2, 0.02, o.depth / 2);
    planarUV(fl, "xz", 3);
    g.add(mesh(fl, kit.m.flag, false, true));
  }
  if (o.roof !== false) {
    const r = mesh(gableRoofShed(o.len + 0.8, o.depth + 1.2, 1.6), kit.m.roof);
    r.position.set(o.len / 2, o.h + 0.2, o.depth / 2 - 0.1);
    g.add(r);
  }
  return g;
}

/** Lean-to roof sloping down toward +z. */
function gableRoofShed(w: number, d: number, h: number) {
  const hw = w / 2, hd = d / 2;
  const g = new THREE.BufferGeometry();
  const pos = [-hw, h, -hd, -hw, 0, hd, hw, 0, hd, -hw, h, -hd, hw, 0, hd, hw, h, -hd];
  const s = Math.hypot(d, h) / TILE;
  const uv = [-hw / TILE, s, -hw / TILE, 0, hw / TILE, 0, -hw / TILE, s, hw / TILE, 0, hw / TILE, s];
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

export interface BuildingOpts { w: number; d: number; h: number; roofH?: number; floors?: number; cols?: number; arched?: boolean; }

/** A Quad-style sandstone block with windows on the front and back and a hip roof. */
export function quadBuilding(kit: Kit, o: BuildingOpts) {
  const g = new THREE.Group();
  g.add(mesh(at(boxUV(o.w, o.h, o.d), 0, o.h / 2, 0), kit.m.sandstone));
  g.add(mesh(at(boxUV(o.w + 0.5, 0.45, o.d + 0.5), 0, o.h - 0.2, 0), kit.m.stone));
  g.add(mesh(at(boxUV(o.w + 0.3, 0.6, o.d + 0.3), 0, 0.3, 0), kit.m.stone));
  const roof = mesh(hipRoof(o.w + 1.4, o.d + 1.4, o.roofH ?? Math.min(o.w, o.d) * 0.28), kit.m.roof);
  roof.position.y = o.h;
  g.add(roof);
  const floors = o.floors ?? Math.max(1, Math.floor(o.h / 4));
  const cols = o.cols ?? Math.max(2, Math.floor(o.w / 3.2));
  const glass: Geo[] = [], sills: Geo[] = [];
  for (const sz of [1, -1]) for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
    const x = -o.w / 2 + (c + 0.5) * (o.w / cols);
    const y = 1.6 + f * ((o.h - 2.4) / floors) + 0.6;
    const z = sz * (o.d / 2 + 0.02);
    const ww = 1.0, wh = f === 0 && o.arched ? 2.0 : 1.6;
    glass.push(at(new THREE.BoxGeometry(ww, wh, 0.06), x, y, z));
    if (f === 0 && o.arched) glass.push(at(new THREE.CylinderGeometry(ww / 2, ww / 2, 0.06, 10, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), x, y + wh / 2, z));
    sills.push(at(boxUV(ww + 0.3, 0.14, 0.25), x, y - wh / 2 - 0.07, z));
    sills.push(at(boxUV(ww + 0.24, 0.12, 0.16), x, y + wh / 2 + (f === 0 && o.arched ? 0.55 : 0.06), z));
  }
  g.add(mesh(merge(glass), kit.m.glass, false, false));
  g.add(mesh(merge(sills), kit.m.stone));
  return g;
}

/** Arched opening shape (for windows and portals). */
function archShape(w: number, h: number) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, h - w / 2);
  s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false);
  s.lineTo(-w / 2, 0);
  return s;
}

/** Stone archivolt ring around an arched opening. */
function archRing(w: number, h: number, band: number, depth: number) {
  const s = archShape(w + band * 2, h + band);
  s.holes.push(archShape(w, h) as unknown as THREE.Path);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 12 });
  scaleUV(g, 1 / TILE, 1 / TILE);
  g.translate(0, 0, 0);
  return g;
}

/**
 * Memorial Church facade, nave and flanking arcades. Returns the group and the warm materials
 * the night shot lights up.
 */
export function memorialChurch(kit: Kit, night = false) {
  const g = new THREE.Group();
  const W = 24, eave = 13, peak = 20.5, T = 1.4;
  const s = new THREE.Shape();
  s.moveTo(-W / 2, -0.3);
  s.lineTo(W / 2, -0.3);
  s.lineTo(W / 2, eave);
  s.lineTo(0, peak);
  s.lineTo(-W / 2, eave);
  s.lineTo(-W / 2, -0.3);
  const portals = [{ x: -6.6, w: 3.2, h: 5.4 }, { x: 0, w: 4.0, h: 6.2 }, { x: 6.6, w: 3.2, h: 5.4 }];
  for (const p of portals) {
    const hole = archShape(p.w, p.h);
    const path = new THREE.Path(hole.getPoints(12).map((v) => new THREE.Vector2(v.x + p.x, v.y)));
    s.holes.push(path);
  }
  const facade = new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false, curveSegments: 12 });
  scaleUV(facade, 1 / TILE, 1 / TILE);
  facade.translate(0, 0, -T);
  g.add(mesh(facade, kit.m.sandstone));
  // portal recesses (warm at night)
  const recess: Geo[] = [];
  for (const p of portals) {
    const rs = new THREE.ShapeGeometry(archShape(p.w, p.h), 12);
    rs.translate(p.x, 0, -T + 0.05);
    recess.push(rs);
    const ring = archRing(p.w, p.h, 0.55, 0.5);
    ring.translate(p.x, 0, 0);
    g.add(mesh(ring, kit.m.stone));
    const inner = archRing(p.w - 0.3, p.h - 0.15, 0.2, T);
    inner.translate(p.x, 0, -T);
    g.add(mesh(inner, kit.m.stone));
  }
  const glassWarm = night ? (kit.m.glassWarm as THREE.MeshLambertMaterial).clone() : (kit.m.glass as THREE.Material);
  if (night) { (glassWarm as THREE.MeshLambertMaterial).emissiveIntensity = 0.85; (glassWarm as THREE.MeshLambertMaterial).emissive = new THREE.Color(0xff9a40); }
  g.add(mesh(merge(recess), glassWarm, false, false));
  // cornice bands
  g.add(mesh(at(boxUV(W + 0.6, 0.55, 0.6), 0, 7.0, 0.25), kit.m.stone));
  g.add(mesh(at(boxUV(W + 0.4, 0.4, 0.5), 0, 0.2, 0.2), kit.m.stone));
  // mosaic panel over the gable
  const ms = new THREE.Shape();
  const y0 = 7.35, inset = 0.7;
  ms.moveTo(-W / 2 + inset, y0);
  ms.lineTo(W / 2 - inset, y0);
  ms.lineTo(W / 2 - inset, eave - 0.1);
  ms.lineTo(0, peak - 0.9);
  ms.lineTo(-W / 2 + inset, eave - 0.1);
  ms.lineTo(-W / 2 + inset, y0);
  const mg = new THREE.ShapeGeometry(ms);
  const mp = mg.attributes.position as THREE.BufferAttribute;
  const muv = new Float32Array(mp.count * 2);
  for (let i = 0; i < mp.count; i++) {
    muv[i * 2] = (mp.getX(i) + W / 2 - inset) / (W - inset * 2);
    muv[i * 2 + 1] = (mp.getY(i) - y0) / (peak - 0.9 - y0);
  }
  mg.setAttribute("uv", new THREE.BufferAttribute(muv, 2));
  mg.translate(0, 0, 0.02);
  const mosaicMat = (kit.m.mosaic as THREE.MeshLambertMaterial).clone();
  if (night) { mosaicMat.emissive = new THREE.Color(0xffc070); mosaicMat.emissiveIntensity = 0.55; }
  g.add(mesh(mg, mosaicMat, false, true));
  // gable coping
  const cop = (x0: number, y0c: number, x1: number, y1c: number) => {
    const a = V(x0, y0c, 0.2), b = V(x1, y1c, 0.2);
    const len = a.distanceTo(b);
    const bx = boxUV(len + 0.6, 0.6, 1.0);
    bx.rotateZ(Math.atan2(y1c - y0c, x1 - x0));
    bx.translate((x0 + x1) / 2, (y0c + y1c) / 2, -0.2);
    return bx;
  };
  g.add(mesh(merge([cop(-W / 2, eave, 0, peak), cop(0, peak, W / 2, eave)]), kit.m.stone));
  // windows: big central arch and three small arches on each side
  const win: Geo[] = [];
  const frames: Geo[] = [];
  const addWin = (x: number, y: number, w: number, h: number) => {
    const sg = new THREE.ShapeGeometry(archShape(w, h), 10);
    sg.translate(x, y, 0.06);
    win.push(sg);
    const r = archRing(w, h, 0.22, 0.25);
    r.translate(x, y, 0.02);
    frames.push(r);
  };
  addWin(0, 8.2, 4.6, 5.6);
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) addWin(sx * (4.6 + i * 1.75), 8.6, 1.05, 2.9);
  g.add(mesh(merge(win), glassWarm, false, false));
  g.add(mesh(merge(frames), kit.m.stone));
  // tracery in the big window
  const tr: Geo[] = [];
  for (const x of [-1.15, 0, 1.15]) tr.push(at(boxUV(0.14, 4.4, 0.1), x, 10.4, 0.12));
  tr.push(at(boxUV(4.4, 0.14, 0.1), 0, 11.3, 0.12));
  const rose = new THREE.TorusGeometry(0.75, 0.09, 4, 16);
  rose.translate(0, 12.6, 0.14);
  tr.push(rose);
  g.add(mesh(merge(tr.map((x) => { if (!x.attributes.uv) planarUV(x); return x; })), kit.m.stone));
  // cross on the peak
  g.add(mesh(merge([at(boxUV(0.25, 1.6, 0.25), 0, peak + 0.8, -0.2), at(boxUV(0.9, 0.25, 0.25), 0, peak + 1.1, -0.2)]), kit.m.stone));
  // nave behind
  g.add(mesh(at(boxUV(W - 1, eave, 36), 0, eave / 2, -T - 18), kit.m.sandstone));
  const nr = mesh(gableRoof(W + 0.6, 36, peak - eave - 0.6), kit.m.roof);
  nr.position.set(0, eave, -T - 18);
  g.add(nr);
  // flanking arcades
  for (const sx of [-1, 1]) {
    const a = arcade(kit, { len: 30, depth: 4.5, h: 5.2, n: 8, spring: 3.0, floor: false });
    a.position.set(sx > 0 ? W / 2 : -W / 2 - 30, 0, -4.5);
    g.add(a);
    const back = quadBuilding(kit, { w: 30, d: 12, h: 9, floors: 2, cols: 8 });
    back.position.set(sx * (W / 2 + 15), 0, -11.5);
    g.add(back);
  }
  return { group: g, mosaic: mosaicMat, glass: glassWarm };
}

/** Hoover Tower with the Hoover Institution wings at its base. Tower centre at x = 0, z = 0. */
export function hooverTower(kit: Kit, lit = 0) {
  const g = new THREE.Group();
  const S = 10, H = 52;
  const shaftMat = (kit.m.shaft as THREE.MeshLambertMaterial).clone();
  shaftMat.emissive = new THREE.Color(0xffc070);
  shaftMat.emissiveIntensity = lit;
  const shaft = boxUV(S, H, S, 12);
  shaft.translate(0, H / 2, 0);
  scaleUV(shaft, 1, 1);
  g.add(mesh(shaft, shaftMat));
  g.add(mesh(at(boxUV(S + 1.2, 9, S + 1.2), 0, 4.5, 0), kit.m.sandstone));
  g.add(mesh(at(boxUV(S + 1.6, 0.6, S + 1.6), 0, 9.2, 0), kit.m.stone));
  // belfry: four arched walls around a dark core with bells
  const bh = 8.5;
  for (let k = 0; k < 4; k++) {
    const w = archWall(S + 0.8, bh, 3, 2.0, 5.2, 0.7);
    w.translate(-(S + 0.8) / 2, 0, (S + 0.8) / 2 - 0.7);
    w.rotateY((k * Math.PI) / 2);
    w.translate(0, H, 0);
    g.add(mesh(w, kit.m.sandstone));
  }
  g.add(mesh(at(new THREE.BoxGeometry(S - 1.5, bh, S - 1.5), 0, H + bh / 2, 0), new THREE.MeshLambertMaterial({ color: lit > 0 ? 0x6a4a2a : 0x1c1814, emissive: new THREE.Color(0xffa040), emissiveIntensity: lit * 0.35 }), false, false));
  const bells: Geo[] = [];
  for (const x of [-2.6, 0, 2.6]) for (const z of [-2.6, 2.6]) bells.push(at(new THREE.CylinderGeometry(0.35, 0.8, 1.2, 8), x, H + 3.4, z));
  g.add(mesh(merge(bells.map((b) => paint(b, "#6a5228"))), kit.people, false, false));
  g.add(mesh(at(boxUV(S + 2.0, 0.7, S + 2.0), 0, H + bh + 0.35, 0), kit.m.stone));
  g.add(mesh(at(boxUV(S + 1.2, 1.1, S + 1.2), 0, H + bh + 1.2, 0), kit.m.sandstone));
  for (let k = 0; k < 4; k++) {
    const corner = new THREE.Mesh(at(boxUV(0.9, 1.8, 0.9), 0, 0, 0), kit.m.stone);
    corner.position.set((k % 2 ? 1 : -1) * (S / 2 + 0.3), H + bh + 2.0, (k < 2 ? 1 : -1) * (S / 2 + 0.3));
    g.add(corner);
  }
  // drum, dome, lantern
  const top = H + bh + 1.75;
  g.add(mesh(at(scaleUV(new THREE.CylinderGeometry(4.3, 4.5, 1.8, 12), 4, 0.5), 0, top + 0.9, 0), kit.m.sandstone));
  const dome = new THREE.SphereGeometry(4.3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  scaleUV(dome, 6, 2.2);
  dome.scale(1, 1.2, 1);
  dome.translate(0, top + 1.8, 0);
  g.add(mesh(dome, kit.m.roof));
  const ribs: Geo[] = [];
  for (let k = 0; k < 8; k++) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); pts.push(V(Math.cos(a) * 4.35, top + 1.8 + Math.sin(a) * 5.2, 0)); }
    for (let i = 0; i < 8; i++) ribs.push(at(rod(pts[i], pts[i + 1], 0.12, 4), 0, 0, 0, 0, (k * Math.PI) / 4, 0));
  }
  g.add(mesh(merge(ribs.map((r) => planarUV(r))), kit.m.stone));
  const lt = top + 1.8 + 5.0;
  g.add(mesh(at(scaleUV(new THREE.CylinderGeometry(0.95, 1.05, 2.2, 8), 1, 0.6), 0, lt + 1.1, 0), kit.m.stone));
  g.add(mesh(at(new THREE.SphereGeometry(1.05, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), 0, lt + 2.2, 0), kit.m.roof));
  g.add(mesh(merge([paint(at(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 5), 0, lt + 3.6, 0), "#d8b24a"), paint(at(new THREE.SphereGeometry(0.2, 6, 4), 0, lt + 4.4, 0), "#e8c25a")]), kit.people));
  // Hoover Institution wings
  const wing = quadBuilding(kit, { w: 46, d: 14, h: 9.5, floors: 2, cols: 12, arched: true });
  wing.position.set(0, 0, 9);
  g.add(wing);
  const ent = quadBuilding(kit, { w: 12, d: 6, h: 11, floors: 2, cols: 3, arched: true });
  ent.position.set(0, 0, 18);
  g.add(ent);
  return { group: g, shaftMat };
}

/** The Stanford Dish: lattice reflector, backing ribs, feed legs, a braced pedestal and a slab. */
export function dish(kit: Kit) {
  const g = new THREE.Group();
  const R = 23, f = 11.5;
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) { const r = (i / 12) * R; pts.push(new THREE.Vector2(Math.max(r, 0.01), (r * r) / (4 * f))); }
  const refl = new THREE.LatheGeometry(pts, 40);
  const dishG = new THREE.Group();
  const rm = mesh(refl, kit.m.lattice);
  rm.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: kit.tex.lattice, alphaTest: 0.3 });
  dishG.add(rm);
  const light = "#e8e2d0", grey = "#c8c2b2";
  const ribs: Geo[] = [];
  for (let k = 0; k < 20; k++) {
    const a = (k / 20) * Math.PI * 2;
    const c = Math.cos(a), s = Math.sin(a);
    for (let i = 0; i < 12; i++) {
      const p0 = pts[i], p1 = pts[i + 1];
      ribs.push(paint(rod(V(c * p0.x, p0.y - 0.6 - (1 - i / 12) * 1.8, s * p0.x), V(c * p1.x, p1.y - 0.6 - (1 - (i + 1) / 12) * 1.8, s * p1.x), 0.16, 4), grey));
    }
    ribs.push(paint(rod(V(c * R, (R * R) / (4 * f), s * R), V(c * R * 0.98, (R * R) / (4 * f) - 0.6, s * R * 0.98), 0.15, 4), grey));
  }
  const rim = new THREE.TorusGeometry(R, 0.25, 4, 48);
  rim.rotateX(Math.PI / 2);
  rim.translate(0, (R * R) / (4 * f), 0);
  ribs.push(paint(rim, light));
  // feed legs to the focus
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    ribs.push(paint(rod(V(Math.cos(a) * R * 0.55, (R * R * 0.3) / (4 * f), Math.sin(a) * R * 0.55), V(0, f, 0), 0.18, 4), light));
  }
  ribs.push(paint(at(new THREE.BoxGeometry(1.8, 1.6, 1.8), 0, f + 0.6, 0), light));
  ribs.push(paint(at(new THREE.CylinderGeometry(2.5, 3.2, 2.5, 8), 0, -1.2, 0), grey));
  const rb = new THREE.Mesh(merge(ribs), kit.people);
  rb.castShadow = true;
  dishG.add(rb);
  // pedestal
  const ped: Geo[] = [];
  const top = 17;
  const legs = [[-7, -7], [7, -7], [7, 7], [-7, 7]];
  legs.forEach(([x, z]) => {
    ped.push(paint(rod(V(x, 0.6, z), V(x * 0.32, top, z * 0.32), 0.55, 4), light));
  });
  for (const y of [5, 10.5]) {
    const k = 1 - (y / top) * 0.68;
    for (let i = 0; i < 4; i++) {
      const [x0, z0] = legs[i], [x1, z1] = legs[(i + 1) % 4];
      ped.push(paint(rod(V(x0 * k, y, z0 * k), V(x1 * k, y, z1 * k), 0.3, 4), light));
    }
  }
  for (let i = 0; i < 4; i++) {
    const [x0, z0] = legs[i], [x1, z1] = legs[(i + 1) % 4];
    const k0 = 1, k1 = 1 - (10.5 / top) * 0.68;
    ped.push(paint(rod(V(x0 * k0, 0.6, z0 * k0), V(x1 * k1, 10.5, z1 * k1), 0.2, 4), grey));
  }
  ped.push(paint(at(new THREE.BoxGeometry(7, 3.2, 7), 0, top + 1.6, 0), light));
  ped.push(paint(at(new THREE.BoxGeometry(1.2, 6, 5), -2.6, top + 5, 0), light));
  ped.push(paint(at(new THREE.BoxGeometry(1.2, 6, 5), 2.6, top + 5, 0), light));
  const pm = new THREE.Mesh(merge(ped), kit.people);
  pm.castShadow = true;
  pm.receiveShadow = true;
  g.add(pm);
  g.add(mesh(at(boxUV(22, 0.8, 22), 0, 0.2, 0), kit.m.concrete, false, true));
  dishG.position.set(0, top + 7.5, 0);
  dishG.rotation.x = 0.85;
  g.add(dishG);
  return { group: g, reflector: dishG };
}

/** White Plaza fountain: octagonal basin, water, and an abstract bronze sculpture with a ring. */
export function fountain(kit: Kit) {
  const g = new THREE.Group();
  const prof = [new THREE.Vector2(4.2, 0), new THREE.Vector2(4.9, 0), new THREE.Vector2(4.95, 0.72), new THREE.Vector2(4.7, 0.8), new THREE.Vector2(4.3, 0.78), new THREE.Vector2(4.2, 0.2)];
  const rim = new THREE.LatheGeometry(prof, 8);
  rim.rotateY(Math.PI / 8);
  scaleUV(rim, 8, 1);
  g.add(mesh(rim, kit.m.stone));
  const wg = new THREE.CircleGeometry(4.3, 8);
  wg.rotateX(-Math.PI / 2);
  wg.rotateY(Math.PI / 8);
  planarUV(wg, "xz", 3);
  const w = mesh(wg, kit.m.water, false, true);
  w.position.y = 0.5;
  g.add(w);
  const patina = new THREE.MeshPhongMaterial({ color: 0x4f7f66, specular: new THREE.Color(0x6a7a5a), shininess: 30, flatShading: true });
  const parts: Geo[] = [];
  parts.push(at(scaleUV(new THREE.CylinderGeometry(1.2, 1.4, 2.2, 8), 1, 1), 0, 1.1, 0));
  const ring = new THREE.TorusGeometry(2.2, 0.48, 6, 14);
  ring.translate(0, 5.0, 0);
  parts.push(ring);
  parts.push(at(new THREE.BoxGeometry(1.4, 2.0, 1.1), 0, 2.9, 0, 0, 0.3, 0.1));
  parts.push(at(new THREE.BoxGeometry(0.7, 2.6, 0.8), -0.7, 5.0, 0, 0, 0.2, 0.6));
  parts.push(at(new THREE.BoxGeometry(0.7, 2.2, 0.8), 0.6, 5.6, 0.1, 0.2, 0, -0.5));
  parts.push(at(new THREE.BoxGeometry(1.6, 0.6, 0.8), 0.2, 6.3, 0, 0, 0, 0.4));
  parts.push(at(new THREE.BoxGeometry(2.4, 1.0, 1.6), 1.2, 2.4, 0.4, 0.2, 0.5, -0.6));
  parts.push(at(new THREE.BoxGeometry(2.0, 0.9, 1.4), -1.4, 2.0, -0.3, -0.1, -0.4, 0.5));
  const sculpt = mesh(merge(parts.map((p) => (p.attributes.uv ? p : planarUV(p)))), patina);
  g.add(sculpt);
  return { group: g, water: w, patina };
}

/** Water jets: particles thrown from the sculpture base into the basin. */
export function waterJets(n = 700) {
  const pos = new Float32Array(n * 3);
  const seeds = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { seeds[i * 3] = Math.random() * Math.PI * 2; seeds[i * 3 + 1] = Math.random(); seeds[i * 3 + 2] = 0.7 + Math.random() * 0.6; }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: 0xe8f4ff, size: 0.11, transparent: true, opacity: 0.85, depthWrite: false });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return {
    points: pts,
    update(t: number) {
      for (let i = 0; i < n; i++) {
        const a = seeds[i * 3], ph = (t * 0.7 * seeds[i * 3 + 2] + seeds[i * 3 + 1]) % 1, sp = seeds[i * 3 + 2];
        const life = ph * 1.4;
        const r = 1.3 + life * 2.2 * sp;
        pos[i * 3] = Math.cos(a) * r;
        pos[i * 3 + 1] = 1.9 + life * 3.2 * sp - 4.9 * life * life;
        pos[i * 3 + 2] = Math.sin(a) * r;
        if (pos[i * 3 + 1] < 0.5) pos[i * 3 + 1] = 0.5;
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}
