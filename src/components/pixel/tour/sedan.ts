import * as T from "three";
import { at, merge, paint, rod, V } from "./kit";

// Longitudinal stations in metres, from the nose (-Z) to the boot (+Z).
// Each row describes half-width, shoulder height and the edge of the wheel arch.
type Section = [z: number, halfWidth: number, y: number, sill: number];

function skin(sections: Section[], glass = false) {
  const vertices: number[] = [], indices: number[] = [];
  for (const [z, w, h, bottom] of sections) {
    const profile = glass
      ? [[0, h], [.55 * w, h - .012], [.82 * w, h - .048], [w, bottom]]
      : [[0, h], [.68 * w, h - .018], [.9 * w, h - .049], [.99 * w, h - .115],
      [w, h - .2], [.985 * w, (bottom + h - .2) / 2], [.949 * w, bottom]];
    const row = [...profile.slice(1).reverse().map(([x, y]) => [-x, y]), ...profile];
    const start = vertices.length / 3;
    row.forEach(([x, y], j) => {
      vertices.push(x, y, z);
      if (!start || !j) return;
      const a = start + j - 1, b = a - row.length;
      indices.push(b, a, a + 1, b, a + 1, b + 1);
    });
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// Analytic sky, road and passing suspension cables reflected in the clear coat.
// Using the moving surface position keeps the reflections in step with the drive.
function clearcoat(color: string, gloss: number) {
  const mat = new T.MeshPhongMaterial({ color, specular: 0x7a8494, shininess: 75, side: T.DoubleSide });
  mat.onBeforeCompile = shader => {
    shader.uniforms.coatStrength = { value: gloss };
    shader.fragmentShader = "uniform float coatStrength;\n" + shader.fragmentShader.replace(
      "#include <opaque_fragment>", `
      vec3 ray = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix);
      vec3 pos = (vec4(-vViewPosition, 1.0) - vec4(viewMatrix[3].xyz, 0.0)).xyz * mat3(viewMatrix);
      float fresnel = 1.0 - abs(dot(normalize(vViewPosition), normal));
      vec3 tint = mix(vec3(.049,.052,.061),vec3(.62,.69,.76),smoothstep(-.12,.06,ray.y));
      tint *= 1.0 - .81 * smoothstep(.07,.85,ray.y);
      // Red guardrails just below the horizon and a broad highlight on the sill.
      float rail = 1. - smoothstep(.005,.025,abs(ray.y + .095));
      tint += vec3(.115,.018,.009) * rail * abs(ray.x);
      tint += vec3(.039,.041,.047) * (1. - smoothstep(.0,.13,abs(ray.y + .43)));
      float travel = (sign(ray.x)*10.6 - pos.x) / (ray.x + .0001);
      float spacing = abs(mod(pos.z + ray.z * travel + 2.,4.) - 2.);
      float cable = (1. - smoothstep(.04,.18,spacing)) * smoothstep(.25,.8,abs(ray.x))
                    * smoothstep(-.14,.02,ray.y);
      tint = mix(tint, vec3(.32,.061,.022), cable*.68);
      outgoingLight += tint * coatStrength * (.24 + .76 * fresnel * fresnel);
      #include <opaque_fragment>`);
  };
  return mat;
}

function badgeText(text: string, width: number, x: number, y: number, z: number, plate = false) {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = plate ? 160 : 82;
  const c = canvas.getContext("2d")!;
  c.textAlign = "center";
  if (plate) {
    c.fillStyle = "#e6e5df";
    c.fillRect(0, 0, 320, 160);
    c.fillStyle = "#ba2632";
    c.font = "italic bold 36px serif";
    c.fillText("California", 160, 39);
  }
  c.font = plate ? "bold 79px monospace" : "bold 70px sans-serif";
  c.fillStyle = plate ? "#183461" : "#f1f3fa";
  c.fillText(text, 160, plate ? 125 : 68, 297);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const badge = new T.Mesh(new T.PlaneGeometry(width, width * canvas.height / canvas.width),
    new T.MeshBasicMaterial({ map, transparent: true, toneMapped: false }));
  badge.position.set(x, y, z);
  return badge;
}

/** W206 C 300. The camera follows the car from the rear and sweeps past its left flank. */
export function makeC300() {
  const root = new T.Group();
  const details: T.BufferGeometry[] = [], lamps: T.BufferGeometry[] = [];
  const chrome = "#d7e3ef", black = "#0d0d0e", rubber = "#17171b";
  const body = clearcoat(black, .34);
  const windows = clearcoat("#0c121a", .49);
  const add = (geo: T.BufferGeometry, color: string) => details.push(paint(geo, color));
  const strip = (a: T.Vector3, b: T.Vector3, r: number, color: string) => add(rod(a, b, r, 8), color);
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, color: string) =>
    add(at(new T.BoxGeometry(w, h, d), x, y, z), color);
  const panel = (geometry: T.BufferGeometry, material: T.Material) => {
    const part = new T.Mesh(geometry, material);
    part.castShadow = part.receiveShadow = true;
    root.add(part);
  };
  const wheelbase = 2.865, axles = [-wheelbase / 2, wheelbase / 2];
  const sections: Section[] = [[-2.38, .68, .671, .3], [-2.31, .818, .784, .22], [-2.04, .891, .846, .18]];
  for (const axle of axles) {
    const height = axle < 0 ? .904 : 1.01;
    sections.push([axle - .41, .909, height - .024, .176]);
    for (let j = 0; j <= 16; j++) {
      const a = Math.PI * j / 16;
      sections.push([axle - .384 * Math.cos(a), .918, height - .02 * Math.cos(a), .331 + .385 * Math.sin(a)]);
    }
    sections.push([axle + .41, .909, height + .018, .176]);
    if (axle < 0) sections.push([0, .895, .954, .168]);
  }
  sections.push([2.11, .902, 1.029, .184], [2.27, .858, 1.019, .217], [2.36, .774, 1.002, .29]);
  panel(skin(sections), body);
  // Rolled rear shoulders and curved bumper with a recess for the California plate.
  const rear: Section[] = [[2.36, .774, 1.002, .29], [2.392, .71, .975, .3], [2.406, .675, .942, .32]];
  panel(skin(rear), body);
  // Lower valance and diffuser connect the exhaust surrounds beneath the bumper.
  box(0, .275, 2.292, 1.39, .143, .209, rubber);
  strip(V(-.59, .338, 2.409), V(.59, .338, 2.409), .014, chrome);
  for (const x of [-.28, -.14, 0, .14, .28]) box(x, .229, 2.358, .035, .102, .099, "#20202b");
  const cap = new T.Shape();
  cap.moveTo(-.644, .299);
  cap.lineTo(-.682, .78);
  cap.quadraticCurveTo(-.68, .943, -.53, .948);
  cap.lineTo(.53, .948);
  cap.quadraticCurveTo(.68, .943, .682, .78);
  cap.lineTo(.644, .299);
  panel(new T.ShapeGeometry(cap).translate(0, 0, 2.405), body);
  panel(skin([[-1.19, .786, .971, .924], [-.55, .788, 1.354, .923], [-.25, .78, 1.432, .926],
  [.4, .794, 1.442, .943], [.76, .792, 1.397, .96], [1.28, .763, 1.196, .993], [1.71, .696, 1.039, 1.012]], true), windows);
  panel(skin([[-.55, .643, 1.368, 1.309], [-.28, .661, 1.45, 1.372], [.37, .67, 1.463, 1.386],
  [.73, .645, 1.417, 1.336], [.875, .619, 1.373, 1.31]], true), body);
  // High-mounted stop light, roof antenna and the seam along the glass.
  lamps.push(paint(at(new T.BoxGeometry(.313, .019, .021), 0, 1.097, 1.574), "#a11929"));
  add(at(new T.ConeGeometry(.057, .105, 8), 0, 1.478, .525, .31, 0, 0, [.65, 1, 1.86]), black);
  strip(V(-.574, 1.034, 1.71), V(.574, 1.034, 1.71), .012, rubber);
  box(0, .233, 0, 1.43, .14, 4.32, rubber);
  box(0, .55, -2.362, 1.36, .486, .034, black);
  box(0, .552, 2.409, .405, .213, .025, rubber);
  root.add(badgeText("C 300", .285, -.463, .902, 2.418), badgeText("STNFRD", .375, 0, .553, 2.424, true));
  strip(V(-.67, 1, 2.369), V(.67, 1, 2.369), .018, black);
  strip(V(-.2, .678, 2.419), V(.2, .678, 2.419), .009, chrome);
  // Circular boot emblem and the three radial spokes.
  add(at(new T.TorusGeometry(.077, .009, 6, 32), 0, .841, 2.42), chrome);
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3;
    strip(V(0, .841, 2.426), V(.074 * Math.sin(a), .841 + .074 * Math.cos(a), 2.426), .011, chrome);
  }
  const wheelGroups: T.Group[] = [];
  for (const s of [-1, 1]) {
    // Window surround, centre pillar, mirror, rocker trim and handles.
    const surround = [[.8, .927, -1.15], [.646, 1.318, -.55], [.561, 1.397, -.23],
    [.58, 1.401, .39], [.613, 1.345, .76], [.71, 1.119, 1.27], [.764, 1.001, 1.32], [.8, .927, -1.15]];
    for (let j = 1; j < surround.length; j++) {
      const [x, y, z] = surround[j], [px, py, pz] = surround[j - 1];
      strip(V(s * px, py, pz), V(s * x, y, z), .013, chrome);
    }
    strip(V(s * .798, .942, .014), V(s * .638, 1.379, .055), .045, rubber);
    strip(V(s * .608, 1.342, .788), V(s * .723, 1.012, 1.59), .072, black);
    strip(V(s * .809, .945, -.968), V(s * .968, 1.03, -.859), .037, rubber);
    add(at(new T.SphereGeometry(1, 12, 8), s * .967, 1.043, -.851, 0, 0, 0, [.12, .059, .077]), black);
    for (const z of [-1.015, .034, 1.005]) {
      strip(V(s * .903, .83, z), V(s * .896, .57, z - .037), .006, rubber);
      strip(V(s * .896, .57, z - .037), V(s * .869, .221, z - .066), .006, rubber);
    }
    strip(V(s * .881, .232, -1.01), V(s * .887, .232, 1.015), .014, chrome);
    for (const z of [-.128, .812]) box(s * .904, .799, z, .026, .035, .174, chrome);
    // Tapered wraparound lamps follow the curvature of the luggage lid.
    const lens = [[.39, .767, 2.426], [.644, .84, 2.426], [.79, .879, 2.369], [.872, .898, 2.224],
    [.852, .728, 2.342], [.74, .691, 2.405], [.462, .726, 2.428]];
    const points = lens.map(([x, y, z]) => V(s * x, y, z));
    const tris = new T.BufferGeometry().setFromPoints(points);
    tris.setIndex([0, 1, 6, 1, 2, 5, 1, 5, 6, 2, 3, 4, 2, 4, 5]);
    lamps.push(paint(tris, "#920621"));
    for (let j = 0; j < points.length; j++) {
      const p = points[j].clone(), q = points[(j + 1) % points.length].clone();
      p.z += .008; q.z += .008;
      lamps.push(paint(rod(p, q, .009, 6), "#f71332"));
    }
    // Two banks of LED elements split at the trunk seam, wrapping over the fender.
    for (let j = 0; j < 8; j++) {
      const u = j / 7;
      const x = .451 + .05 * j + (j >= 4 ? .017 : 0);
      const z = 2.443 - Math.max(0, x - .64) * .34 - Math.max(0, x - .78) * .58;
      const led = at(new T.BoxGeometry(.041, .014 + .029 * u, .012), s * x,
        .761 + .068 * u * u, z, 0, s * (j < 4 ? 0 : j < 7 ? .36 : .86), s * (.08 + .19 * u));
      lamps.push(paint(led, j < 4 ? "#ff9b90" : "#fff3d9"));
    }
    strip(V(s * .627, .834, 2.449), V(s * .655, .705, 2.436), .007, black);
    box(s * .544, .399, 2.412, .217, .026, .009, "#ae1420");
    for (const [scale, color, z] of [[1, chrome, 2.4], [.79, rubber, 2.409]] as const) {
      add(at(new T.SphereGeometry(1, 16, 8), s * .54, .273, z, 0, 0, s * .095, [.163 * scale, .058 * scale, .019]), color);
    }
    for (const axle of axles) {
      const wheel = new T.Group();
      const components: T.BufferGeometry[] = [];
      const part = (geo: T.BufferGeometry, color: string) => components.push(paint(geo, color));
      part(new T.CylinderGeometry(.344, .344, .224, 32).rotateZ(Math.PI / 2), "#12141c");
      part(new T.CylinderGeometry(.244, .244, .229, 32).rotateZ(Math.PI / 2), "#303641");
      part(at(new T.TorusGeometry(.245, .012, 6, 32), s * .117, 0, 0, 0, Math.PI / 2), chrome);
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8;
        part(rod(V(s * .134, 0, 0), V(s * .119, .242 * Math.cos(a), .242 * Math.sin(a)), .009, 5), chrome);
      }
      part(new T.CylinderGeometry(.051, .051, .28, 16).rotateZ(Math.PI / 2), chrome);
      wheel.add(new T.Mesh(merge(components), new T.MeshPhongMaterial({ vertexColors: true })));
      wheel.position.set(s * .804, .344, axle);
      wheelGroups.push(wheel);
      root.add(wheel);
    }
  }
  panel(merge(details), new T.MeshPhongMaterial({ vertexColors: true, shininess: 50 }));
  root.add(new T.Mesh(merge(lamps), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, toneMapped: false })));
  return {
    root,
    drive(distance: number) {
      for (const wheel of wheelGroups) wheel.rotation.x = -distance / .344;
    },
  };
}
