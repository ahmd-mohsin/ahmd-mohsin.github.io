import * as THREE from "three";
import { rng } from "./textures";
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

// Reuse a single cube and draw the repeated masonry and joinery in one call per building.
function trimBatch(parent: THREE.Group, luminous = false) {
  const transforms: THREE.Matrix4[] = [];
  const colors: string[] = [];
  const part = new THREE.Object3D();
  function block(x: number, y: number, z: number, w: number, h: number, d: number, color: string, roll = 0, yaw = 0) {
    part.position.set(x, y, z);
    part.scale.set(w, h, d);
    part.rotation.set(0, yaw, roll, "YXZ");
    part.updateMatrix();
    transforms.push(part.matrix.clone());
    colors.push(color);
  }
  function finish() {
    const material = luminous ? new THREE.MeshBasicMaterial({ toneMapped: false }) : new THREE.MeshLambertMaterial();
    const tiles = new THREE.InstancedMesh(new THREE.BoxGeometry(), material, transforms.length);
    const tint = new THREE.Color();
    transforms.forEach((m, i) => {
      tiles.setMatrixAt(i, m);
      tiles.setColorAt(i, tint.set(colors[i]));
    });
    tiles.receiveShadow = !luminous;
    parent.add(tiles);
  }
  return { block, finish };
}

function arcadeDetails(g: THREE.Group, o: ArcadeOpts, aw: number, spring: number) {
  const { block, finish } = trimBatch(g);
  const lamps = trimBatch(g, true);
  const bay = o.len / o.n;
  const oak = "#593728", iron = "#282526", limestone = "#e3c298";
  for (let i = 0; i < o.n; i++) {
    const x = (i + .5) * bay;
    const radius = aw / 2 + .135;
    for (let j = 0; j < 17; j++) {
      const angle = (j + .5) * Math.PI / 17;
      const key = j === 8;
      block(x + radius * Math.cos(angle), spring + radius * Math.sin(angle), o.depth - .35,
        key ? .45 : .26, radius * .179, key ? .94 : .79, key ? "#ebce9c" : ["#ca9c68", "#d8ad7b", "#d2a36f"][j % 3], angle);
    }
    block(x, o.h - .28, o.depth / 2, .23, .32, o.depth, oak);
    for (let k = 0; k < 5; k++) block(x + (k - 2) * bay / 5, o.h - .24, o.depth + .18, .18, .24, .62, oak);
    if (i % 2 === 0) {
      const z = o.depth * .49;
      block(x, o.h - .72, z, .04, .84, .04, iron);
      lamps.block(x, o.h - 1.39, z, .32, .49, .32, "#ffdf9d");
      for (const s of [-1, 1]) {
        block(x, o.h - 1.39 + s * .27, z, .47, .07, .47, iron);
        for (const q of [-1, 1]) block(x + s * .16, o.h - 1.39, z + q * .16, .038, .54, .038, iron);
      }
    }
    if (o.backWall === false) continue;
    const door = i % 3 === 1;
    const w = door ? 1.64 : 1.48, h = door ? 3.1 : 1.94;
    const y = door ? h / 2 : 2.18;
    block(x, y, .04, w + .35, h + .28, .15, limestone);
    block(x, y, .13, w, h, .08, oak);
    block(x, y + h / 2 + .15, .14, w + .58, .15, .33, "#c89b69");
    block(x, y - h / 2, .15, w + .38, .13, .36, limestone);
    for (const s of [-1, 1]) {
      const cx = x + s * w * .236;
      if (door) {
        for (const cy of [.62, 1.74]) {
          block(cx, cy, .18, .63, .98, .035, "#885237");
          block(cx, cy, .2, .53, .87, .035, "#593226");
        }
        block(x + s * .13, 1.1, .25, .045, .32, .09, "#e6ad58");
      }
      const paneY = door ? 2.69 : y;
      block(cx, paneY, .18, w * .422, door ? .58 : 1.76, .035, i % 4 ? "#32404a" : "#79543a");
      block(cx, paneY, .21, .042, door ? .58 : 1.76, .045, oak);
    }
    if (!door) for (const dy of [-.31, .31]) block(x, y + dy, .21, w, .06, .04, oak);
  }
  finish();
  lamps.finish();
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
  }
  arcadeDetails(g, o, aw, spring);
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
  const joinery = trimBatch(g);
  for (const side of [-1, 1]) {
    for (let i = 0; i < cols * 3; i++) {
      joinery.block((i + .5) * o.w / (cols * 3) - o.w / 2, o.h - .36, side * (o.d / 2 + .23), .21, .31, .58, "#895737");
    }
    for (let i = 0; i < floors; i++) for (let j = 0; j < Math.floor(o.d / 3); j++) {
      const z = o.d * ((j + .5) / Math.floor(o.d / 3) - .5);
      const x = side * (o.w / 2 + .03), y = 2.2 + i * (o.h - 2.4) / floors;
      joinery.block(x, y, z, .08, 1.7, 1.12, "#303139");
      joinery.block(x, y - .89, z, .32, .14, 1.46, "#d6b181");
      joinery.block(x + side * .05, y, z, .06, 1.7, .065, "#a77d53");
      joinery.block(x + side * .05, y + .22, z, .06, .07, 1.12, "#a77d53");
    }
  }
  const glass: Geo[] = [], sills: Geo[] = [];
  for (const sz of [1, -1]) for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
    const x = -o.w / 2 + (c + 0.5) * (o.w / cols);
    const y = 1.6 + f * ((o.h - 2.4) / floors) + 0.6;
    const z = sz * (o.d / 2 + 0.02);
    const ww = 1.0, wh = f === 0 && o.arched ? 2.0 : 1.6;
    joinery.block(x, y, z + sz * .053, .067, wh, .064, "#946842");
    joinery.block(x, y + .21, z + sz * .055, ww, .068, .06, "#946842");
    for (const side of [-1, 1]) joinery.block(x + side * .55, y, z, .108, wh, .19, "#e0b780");
    glass.push(at(new THREE.BoxGeometry(ww, wh, 0.06), x, y, z));
    if (f === 0 && o.arched) glass.push(at(new THREE.CylinderGeometry(ww / 2, ww / 2, 0.06, 10, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), x, y + wh / 2, z));
    sills.push(at(boxUV(ww + 0.3, 0.14, 0.25), x, y - wh / 2 - 0.07, z));
    sills.push(at(boxUV(ww + 0.24, 0.12, 0.16), x, y + wh / 2 + (f === 0 && o.arched ? 0.55 : 0.06), z));
  }
  joinery.finish();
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
  if (night) { mosaicMat.emissive = new THREE.Color(0xffc070); mosaicMat.emissiveIntensity = 0.31; }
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
  // Bronze gates, radial fanlights and leaded glass.
  const metal = trimBatch(g);
  const panes = trimBatch(g, night);
  const bronze = "#583b26";
  for (const { x, h, w } of portals) {
    const spring = h - w / 2;
    for (let i = -2; i <= 2; i++) metal.block(x + i * w / 6, spring / 2, -.44, .092, spring, .12, bronze);
    for (const y of [.58, spring * .62, spring]) metal.block(x, y, -.44, w - .4, .1, .12, bronze);
    for (let i = 1; i < 8; i++) {
      const a = i * Math.PI / 8, r = w / 4 - .1;
      metal.block(x + r * Math.cos(a), spring + r * Math.sin(a), -.44, r * 2, .076, .1, bronze, a);
    }
    for (const side of [-1, 1]) {
      const cx = x + side * (w / 2 + .28);
      for (const y of [.43, spring]) metal.block(cx, y, .42, .82, .24, .53, "#dfbb80");
    }
  }
  // Nested archivolts with an alternating terracotta and gold bead course.
  const beads: Geo[] = [];
  for (const { x, w, h } of portals) {
    const radius = w / 2 + .68, y = h - w / 2;
    for (let j = 0; j <= 28; j++) {
      const angle = j * Math.PI / 28;
      metal.block(x + radius * Math.cos(angle), y + radius * Math.sin(angle), .18, .34, .236, .33,
        j % 2 ? "#8b6547" : "#ccb186", angle);
      beads.push(paint(at(new THREE.SphereGeometry(.071, 6, 4), x + radius * Math.cos(angle), y + radius * Math.sin(angle), .36), "#f2be62"));
    }
    for (const side of [-1, 1]) for (const d of [.17, .5]) {
      beads.push(paint(at(new THREE.CylinderGeometry(.132, .157, y - .55, 10), x + side * (w / 2 + d), y / 2 + .19, .53), "#ceab75"));
    }
  }
  g.add(mesh(merge(beads), kit.people, false, true));
  const jewels = night ? ["#ec8552", "#64b4cc", "#ffda79", "#b55a64"] : ["#683b34", "#295562", "#ac7436", "#612838"];
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    panes.block(.46 * Math.cos(a), 12.6 + .46 * Math.sin(a), .21, .38, .18, .06, jewels[i % 4], a);
  }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) {
    const x = (i - 1.5) * 1.15, y = 8.53 + j * .59;
    panes.block(x, y, .12, .94, .51, .034, jewels[(i + j) % 4]);
    metal.block(x, y, .153, .22, .22, .04, bronze, Math.PI / 4);
  }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const x = s * (4.6 + i * 1.75);
    metal.block(x, 9.94, .16, .076, 2.62, .09, bronze);
    for (let j = 0; j < 4; j++) metal.block(x, 8.98 + j * .6, .16, 1, .068, .09, bronze);
  }
  metal.finish();
  panes.finish();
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
  const H = 52;
  const shaftMat = new THREE.MeshLambertMaterial({ map: kit.tex.shaft, emissive: 0xffbd89, emissiveIntensity: lit * .24 });
  const stone = new THREE.MeshLambertMaterial({ map: kit.tex.shaft });
  const shaft = at(boxUV(10, H, 10, 10), 0, H / 2, 0);
  g.add(mesh(shaft, shaftMat));
  const carved: Geo[] = [], bronze: Geo[] = [], glass: Geo[] = [];
  const trim = trimBatch(g);
  const cream = "#e4c5a6", shadow = "#ad8066", iron = "#483436";
  const up = V(0, 1, 0);
  // Work in the plane of one face, then repeat around the square shaft or circular drum.
  function band(angle: number, x: number, y: number, z: number, w: number, h: number, d: number, color: string) {
    const pos = V(x, y, z).applyAxisAngle(up, angle);
    trim.block(pos.x, pos.y, pos.z, w, h, d, color, 0, angle);
  }
  for (let i = 0; i < 4; i++) {
    const angle = Math.PI * i / 2;
    for (const x of [-4.1, -1.34, 1.34, 4.1]) {
      band(angle, x, 28.15, 5.02, 1.02, 42.3, .21, cream);
      band(angle, x, 49.38, 5.02, 1.09, .16, .28, cream);
    }
    for (const x of [-2.68, 0, 2.68]) {
      const hood = archRing(1.49, 2.43, .099, .16);
      carved.push(hood.translate(x, 46.94, 5.01).rotateY(angle));
      for (const s of [-1, 1]) {
        const cx = x + s * .395;
        const pane = new THREE.ShapeGeometry(archShape(.57, 1.87), 8);
        glass.push(pane.translate(cx, 47.08, 5.035).rotateY(angle));
        for (let j = 0; j < 4; j++) band(angle, cx, 47.21 + j * .426, 5.07, .57, .043, .04, iron);
        band(angle, cx, 47.94, 5.075, .035, 1.67, .04, iron);
      }
      band(angle, x, 46.94, 5.04, 1.67, .118, .22, cream);
    }
    for (const x of [-.32, .32]) band(angle, x, 50.62, 5.02, .31, .84, .062, iron);
    for (let y = 13; y < 46; y += 5.25) {
      band(angle, 0, y, 5.02, .42, .91, .05, iron);
      band(angle, 0, y, 5.055, .43, .045, .047, shadow);
      band(angle, 0, y - .46, 5.05, .55, .078, .15, cream);
    }
    // The four stepped corner pinnacles are separate from the dome.
    const diagonal = angle + Math.PI / 4;
    band(diagonal, 0, 52.76, 5.91, 1.38, 2.42, 1.49, cream);
    band(diagonal, 0, 53.04, 6.67, .19, .91, .045, iron);
    const spire = new THREE.CylinderGeometry(.16, 1.03, 1.69, 4).rotateY(Math.PI / 4);
    carved.push(spire.translate(0, 54.78, 5.91).rotateY(diagonal));
    for (const y of [51.95, 53.76, 53.91]) band(diagonal, 0, y, 5.91, 1.54, .095, 1.56, cream);
  }
  for (const y of [9.34, 51.48, 51.83]) trim.block(0, y, 0, 10.47, .19, 10.47, cream);
  carved.push(at(boxUV(11.2, 9, 11.2), 0, 4.5, 0));
  // Fluted piers between the tall narrow carillon openings.
  const count = 12, radius = 4.73, step = 2 * Math.PI / count;
  const width = 2 * radius * Math.tan(step / 2);
  for (let i = 0; i < count; i++) {
    const theta = step * (i + .5);
    const wall = archWall(width, 5.64, 1, 1.31, 2.91, .57);
    carved.push(wall.translate(-width / 2, 52.78, radius - .57).rotateY(theta));
    for (let j = -3; j <= 3; j++) band(theta + step / 2, j * .121, 55.54, radius + .18, .084, 4.95, .14, cream);
    band(theta + step / 2, 0, 52.95, radius + .22, 1.04, .21, .29, cream);
    for (const y of [53, 53.76, 54.52, 55.28]) band(theta, 0, y, radius - .17, 1.3, .05, .065, iron);
    for (const x of [-.42, 0, .42]) band(theta, x, 54.33, radius - .18, .033, 2.93, .042, iron);
    carved.push(new THREE.CylinderGeometry(.183, .215, .13, 10).rotateX(Math.PI / 2).translate(0, 56.96, radius).rotateY(theta));
    bronze.push(paint(new THREE.CylinderGeometry(.19, .42, .66, 12).translate(0, 55.08, 3.94).rotateY(theta), "#aa814d"));
    bronze.push(paint(new THREE.CylinderGeometry(.04, .04, 1.32, 6).translate(0, 56, 3.94).rotateY(theta), iron));
  }
  glass.push(at(new THREE.CylinderGeometry(3.36, 3.36, 5.7, 24), 0, 55.45, 0));
  function drum(bottom: number, top: number, y: number, h: number, segments = 32) {
    carved.push(at(scaleUV(new THREE.CylinderGeometry(top, bottom, h, segments), 4, .43), 0, y + h / 2, 0));
  }
  drum(5, 4.86, 51.93, .87, 12);
  drum(4.78, 4.56, 58.04, 1.05, 12);
  drum(4.39, 4.39, 59, .32);
  const dome = new THREE.SphereGeometry(4.25, 64, 24, 0, 2 * Math.PI, 0, Math.PI / 2);
  scaleUV(dome, 7, 2.25);
  dome.translate(0, 59.3, 0);
  g.add(mesh(dome, new THREE.MeshLambertMaterial({ map: kit.tex.roof, color: "#b77679" })));
  // Lantern with open slots, a domed cap and ball finial.
  drum(1.27, 1.27, 63.33, .26);
  drum(1.35, 1.11, 63.59, .28);
  drum(1.07, .99, 63.84, .48);
  for (let j = 0; j < 10; j++) band(j * Math.PI / 5, 0, 64.98, .865, .34, 1.56, .27, cream);
  glass.push(at(new THREE.CylinderGeometry(.65, .65, 1.55, 12), 0, 64.98, 0));
  drum(1, .89, 65.61, .37);
  carved.push(at(new THREE.SphereGeometry(.89, 20, 9, 0, Math.PI * 2, 0, Math.PI / 2), 0, 65.96, 0, 0, 0, 0, [1, 1.43, 1]));
  carved.push(at(new THREE.SphereGeometry(.222, 12, 8), 0, 67.36, 0));
  trim.finish();
  g.add(mesh(merge(carved), stone), mesh(merge(glass), kit.m.glass, false), mesh(merge(bronze), kit.people, false));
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
  const R = 23, f = 17.45;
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
  // Structural hoops and diagonal ties under the wire mesh.
  for (const fraction of [.34, .62, .84]) {
    const radius = R * fraction;
    const y = radius * radius / (4 * f);
    ribs.push(paint(at(new THREE.TorusGeometry(radius, .13, 5, 60), 0, y - .6 - (1 - fraction) * 1.8, 0, Math.PI / 2), grey));
    for (let j = 0; j < 20; j++) {
      const a = j * Math.PI / 10;
      ribs.push(paint(rod(V(radius * Math.cos(a), y - .6 - (1 - fraction) * 1.8, radius * Math.sin(a)),
        V(radius * Math.cos(a + .156), y, radius * Math.sin(a + .156)), .085, 4), light));
    }
  }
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
  // Maintenance platform, rails, ladder and the concrete equipment shelter.
  ped.push(paint(at(new THREE.BoxGeometry(9.4, .24, 9.4), 0, top, 0), grey));
  for (let j = 0; j < 4; j++) {
    const angle = j * Math.PI / 2;
    for (let x = -4.5; x < 4.6; x += 1.5) ped.push(paint(at(new THREE.BoxGeometry(.078, 1.21, .078), x, top + .6, 4.5).rotateY(angle), light));
    for (const y of [top + .58, top + 1.21]) ped.push(paint(at(new THREE.BoxGeometry(9, .082, .082), 0, y, 4.5).rotateY(angle), light));
  }
  for (const x of [-.48, .48]) ped.push(paint(rod(V(x, .6, 7), V(x, top, 4.45), .096), grey));
  for (let j = 0; j < 26; j++) ped.push(paint(at(new THREE.BoxGeometry(1, .077, .1), 0, .7 + .637 * j, 7 - .099 * j), grey));
  ped.push(paint(at(new THREE.BoxGeometry(7.4, 3.72, 5.2), 6, 2.45, 8), "#d6cebc"));
  ped.push(paint(at(new THREE.BoxGeometry(7.94, .24, 5.67), 6, 4.35, 8), "#6b7079"));
  ped.push(paint(at(new THREE.BoxGeometry(1.53, 2.64, .1), 4, 1.92, 10.6), "#526479"));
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

/** White Plaza fountain: octagonal basin, water, and an branching bronze sculpture. */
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
  // Irregular tapered bronze fins. The branches turn in depth around two open
  // spaces, so the negative space changes as the camera moves across the plaza.
  const patina = new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x608e8e, shininess: 23 });
  const parts: Geo[] = [];
  function fin(path: [number, number, number, number][]) {
    const spine = new THREE.CatmullRomCurve3(path.map(([x, y, z]) => V(x, y, z)));
    const count = (path.length - 1) * 6;
    const xyz: number[] = [], indices: number[] = [], colors: number[] = [];
    const shade = new THREE.Color();
    for (let i = 0; i <= count; i++) {
      const t = i / count, j = Math.min(path.length - 2, Math.floor(i / 6));
      const radius = THREE.MathUtils.lerp(path[j][3], path[j + 1][3], i / 6 - j);
      const centre = spine.getPoint(t), tangent = spine.getTangent(t);
      const axis = tangent.clone().cross(V(0, 0, 1)).normalize();
      const normal = tangent.clone().cross(axis);
      for (let k = 0; k < 10; k++) {
        const a = k * Math.PI / 5 + t * 2.2;
        const v = centre.clone().addScaledVector(axis, radius * Math.cos(a)).addScaledVector(normal, radius * .59 * Math.sin(a));
        xyz.push(v.x, v.y, v.z);
        shade.setHSL(.452 + .027 * Math.sin(i + k), .29, .18 + .055 * Math.cos(k * 2 + i * .46));
        colors.push(shade.r, shade.g, shade.b);
        if (i) {
          const a = (i - 1) * 10 + k, b = (i - 1) * 10 + (k + 1) % 10;
          indices.push(a, b, b + 10, a, b + 10, a + 10);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(xyz, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    parts.push(geo);
  }
  fin([[0, .18, 0, .77], [.69, 1.1, .05, .55], [1.61, 2.63, -.16, .4], [1.11, 4.08, .06, .34], [.79, 5.18, .19, .18], [1.03, 6.24, .08, .12], [.65, 6.87, 0, .012]]);
  fin([[0, .28, 0, .54], [-1.61, 1.43, .4, .35], [-2.17, 2.82, .1, .17], [-1.33, 3.85, -.11, .51], [-.34, 4.14, -.16, .18], [.55, 3.39, .18, .018]]);
  fin([[0, .3, 0, .38], [-.25, 1.82, .23, .21], [.13, 3.28, .18, .23], [-.45, 4.5, .1, .25], [-1.04, 5.51, 0, .2], [-.78, 6.45, -.22, .135], [0, 7.23, -.19, .015]]);
  fin([[.94, 6.15, 0, .115], [.72, 5.45, .19, .18], [.13, 5.33, .26, .13], [-.16, 5.66, .24, .032]]);
  fin([[-1.27, 1.11, .34, .37], [-.84, 1.65, .41, .19], [-1.13, 2.08, .46, .018]]);
  fin([[-.65, 6.61, -.2, .12], [-.18, 6.58, -.1, .14], [.22, 6.18, .17, .017]]);
  const sculpt = mesh(merge(parts), patina);
  g.add(sculpt);
  return { group: g, water: w, patina };
}

/** Water jets: particles thrown from the sculpture base into the basin. */
export function waterJets(n = 700) {
  const pos = new Float32Array(n * 3);
  const seeds = new Float32Array(n * 3);
  const random = rng(284);
  for (let i = 0; i < n; i++) { seeds[i * 3] = random() * Math.PI * 2; seeds[i * 3 + 1] = random(); seeds[i * 3 + 2] = 0.7 + random() * 0.6; }
  const geo = new THREE.BufferGeometry();
  const sources = [[0, 1.36], [-.32, 3.96], [.75, 5.61]];
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: 0xe8f4ff, size: 0.063, transparent: true, opacity: 0.75, depthWrite: false });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return {
    points: pts,
    update(t: number) {
      for (let i = 0; i < n; i++) {
        const a = seeds[i * 3], ph = (t * 0.7 * seeds[i * 3 + 2] + seeds[i * 3 + 1]) % 1, sp = seeds[i * 3 + 2];
        // Each stream travels a full ballistic arc and resets on impact.
        const source = i % 3;
        const y = sources[source][1];
        const speed = (source === 0 ? 7.2 : 3.85) * sp;
        const life = ph * (speed + Math.sqrt(speed * speed + 19.62 * (y - .5))) / 9.81;
        const r = life * (1.4 + .58 * sp);
        pos[i * 3] = sources[source][0] + Math.cos(a) * r;
        pos[i * 3 + 1] = y + life * speed - 4.905 * life * life;
        pos[i * 3 + 2] = Math.sin(a) * r;
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}
