import * as THREE from "three";
import { at, Geo, Kit, makePerson, merge, paint, rod, V } from "./kit";
import { rng } from "./textures";
import { Campus, campusPatch } from "./campusPatch";

const outfits = {
  irvine:      { skin: "#d19877", shirt: "#f4f2ff", beard: .16, seed: 84 },
  iowa:        { skin: "#e9ab79", shirt: "#345785", beard: .78, seed: 142 },
  stanford:    { skin: "#d69765", shirt: "#ab1934", beard: .96, seed: 817 },
  riverside:   { skin: "#e1ab83", shirt: "#cfc3d4", beard: .22, seed: 281 },
  oklahoma:    { skin: "#b68163", shirt: "#a4caff", beard: 1, seed: 326 },
  mississippi: { skin: "#daa07a", shirt: "#782935", beard: .3, seed: 453 },
};

function oval(parts: Geo[], color: string, x: number, y: number, z: number, w: number, h: number, d: number, tilt = 0) {
  parts.push(paint(at(new THREE.SphereGeometry(1, 10, 7), x, y, z, 0, 0, tilt, [w, h, d]), color));
}
function cloth(clothes: Geo[], color: string, x: number, y: number, z: number, w: number, h: number, d: number, tilt = 0) {
  clothes.push(paint(at(new THREE.BoxGeometry(w, h, d), x, y, z, 0, 0, tilt), color));
}

function hairstyle(campus: Campus) {
  const hair: Geo[] = [];
  const random = rng(outfits[campus].seed);
  if (campus === "riverside") {
    // Build up the curls in layers, short at the nape and swept up over the brow.
    oval(hair, "#211918", 0, .278, -.048, .152, .15, .134);
    oval(hair, "#211918", 0, .356, .013, .156, .088, .137);
    for (let i = 0; i < 134; i++) {
      const angle = i * 2.39996;
      const y = .138 + random() * .306;
      const front = Math.sin(angle);
      if ((y < .341 && front > .14) || (y < .24 && front > -.28)) continue;
      const r = Math.sqrt(Math.max(.04, 1 - ((y - .291) / .178) ** 2));
      const x = r * Math.cos(angle);
      const radius = .019 + random() * .019;
      const tint = ["#211916", "#2e201b", "#392820", "#181314"][i % 4];
      const curl = new THREE.IcosahedronGeometry(1, 1);
      hair.push(paint(at(curl, x * .15, y + .031 * x, front * .157 - .016, angle, 0, y * 8, [radius, radius * 1.24, radius]), tint));
    }
  } else {
    const fringe = campus === "irvine";
    const short = campus === "oklahoma";
    const waves = campus === "stanford";
    const base = waves ? "#1e181f" : "#13131b";
    oval(hair, base, 0, .267, -.048, .148, .156, .122);
    oval(hair, base, 0, .326, .014, .154, .099, .134);
    // Overlapping locks from the nape up to a side part. Ahmed's hair
    // sweeps up into the high, dark waves of the coding sprite.
    const lift = short ? .011 : fringe ? .024 : waves ? .079 : campus === "iowa" ? .036 : .057;
    for (let i = -5; i <= 5; i++) {
      const u = i / 5, crown = Math.sqrt(1 - .85 * u * u);
      const tint = i % 2 ? base : waves ? "#30252c" : "#23212a";
      oval(hair, tint, .12 * u, .28 + .053 * crown, -.079, .045, .077 * crown + .029, .077, -.4 * u);
      const y = .298 + crown * (.067 + lift) - (fringe ? .064 : 0) + (waves ? -.032 : .019) * u;
      const angle = (fringe ? -.7 : .74) + .11 * u;
      oval(hair, tint, .126 * u, y, .073, .046, .058 + random() * .014, .081, angle);
      if (waves || campus === "mississippi") {
        oval(hair, tint, .12 * u - .03, y - .02 + .017 * Math.sin(i), .125, .037, .066, .042, 1.02);
      } else if (campus === "iowa") {
        oval(hair, "#30292a", .122 * u, y + .007, .108, .019, .061, .028, -.59);
      }
    }
  }
  return hair;
}

function outfit(campus: Campus) {
  const clothes: Geo[] = [];
  const { shirt, seed } = outfits[campus];
  const random = rng(seed);
  const vest = "#212128";
  if (campus === "riverside") {
    // Stand collar, shirt placket and a dark sleeveless outer layer.
    cloth(clothes, vest, 0, .285, -.11, .368, .57, .035);
    cloth(clothes, "#24242b", 0, .562, -.104, .372, .084, .058);
    cloth(clothes, "#334966", 0, .586, -.132, .324, .038, .014);
    cloth(clothes, "#949cac", 0, .564, -.132, .324, .01, .014);
    cloth(clothes, "#b09da8", 0, .311, .124, .041, .502, .008);
    for (let i = 0; i < 4; i++) oval(clothes, "#e6d7cc", 0, .517 - i * .103, .134, .008, .008, .004);
    for (const s of [-1, 1]) {
      cloth(clothes, vest, s * .165, .301, 0, .073, .58, .262, -s * .048);
      cloth(clothes, vest, s * .138, .321, .119, .115, .528, .029, -s * .041);
      cloth(clothes, "#c4b7ab", s * .079, .312, .139, .005, .498, .006);
      cloth(clothes, shirt, s * .045, .58, .092, .081, .058, .063, s * .32);
      // Each striped end rests just forward of the zipper.
      const stripes = ["#131621", "#bdc4cc", "#537fb6", "#87a1b5", "#131621"];
      let top = .604;
      for (let j = 0; j < 10; j++) {
        const height = [.056, .038, .074, .036, .056][j % 5];
        cloth(clothes, stripes[j % 5], s * (.147 + .01 * Math.sin(j * .8)), top - height / 2, .153, .104, height + .001, .03, s * .055);
        top -= height;
      }
      cloth(clothes, "#181822", s * .144, .585, .008, .099, .038, .274);
      cloth(clothes, "#354e70", s * .141, .602, .074, .095, .012, .138);
      for (let j = -3; j <= 3; j++) cloth(clothes, "#233247", s * .154 + j * .012, .054, .153, .006, .035 + random() * .023, .01);
    }
  } else if (campus === "stanford" || campus === "oklahoma") {
    const trim = campus === "stanford" ? "#81172c" : "#7799d4";
    oval(clothes, trim, 0, .542, -.112, .187, .094, .106);
    for (const s of [-1, 1]) {
      oval(clothes, shirt, s * .108, .578, -.022, .074, .058, .143, s * .29);
      cloth(clothes, "#fff2d8", s * .075, .481, .132, .009, .183, .009, s * .16);
    }
  } else if (campus === "mississippi") {
    cloth(clothes, "#e5ecff", 0, .59, 0, .24, .045, .19);
    cloth(clothes, "#461929", 0, .565, 0, .289, .043, .253);
  } else {
    const suit = campus === "iowa";
    cloth(clothes, "#fff", 0, .398, .122, .16, .37, .009);
    const tie = suit ? "#d80631" : "#26273b";
    cloth(clothes, tie, 0, .36, .137, .057, .418, .012);
    if (!suit) for (let i = 0; i < 8; i++) cloth(clothes, "#f5ca54", 0, .19 + i * .049, .146, .059, .013, .006, -.36);
    for (const s of [-1, 1]) {
      cloth(clothes, "#fff", s * .059, .564, .134, .089, .085, .03, s * .47);
      if (suit) cloth(clothes, "#436a9e", s * .098, .41, .144, .074, .351, .026, -s * .36);
      else cloth(clothes, "#268de0", s * .084, .397, .153, .032, .408, .01, -s * .35);
    }
  }
  return clothes;
}

export function makeCompanion(kit: Kit, campus: Campus, side: number) {
  const { skin, shirt, beard, seed } = outfits[campus];
  const person = makePerson(kit, { shirt, skin, pants: "#323442", shoes: "#24232a" });
  const { head, torso } = person;
  if (campus === "irvine") head.scale.set(.96, 1.03, 1);
  if (campus === "oklahoma") head.scale.set(1.06, .99, 1);
  if (campus === "iowa") head.scale.set(.99, 1.06, 1);
  // Keep the standard joint hierarchy while replacing the visible upper body.
  for (const joint of [head, person.armL, person.armR, person.foreL, person.foreR]) {
    for (const obj of [...joint.children]) {
      if (obj instanceof THREE.Mesh) {
        joint.remove(obj);
        obj.geometry.dispose();
      }
    }
  }
  const face: Geo[] = [], eyes: Geo[] = [];
  function solid(parent: THREE.Object3D, parts: Geo[], material: THREE.Material = kit.people) {
    const mesh = new THREE.Mesh(merge(parts), material);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }
  // The beard follows the jaw up to the ears. Keep the mouth clear.
  const full = campus === "oklahoma";
  const contour = [
    [full ? .034 : .052, .031], [.062, .074], [.087, campus === "iowa" ? .109 : .103], [.107, .113], [.14, .123], [.19, .136],
    [.245, .138], [.30, .135], [.35, .115], [.39, .064], [.4, .001],
  ];
  const skull = new THREE.LatheGeometry(contour.map(([y, r]) => new THREE.Vector2(r, y)), 32);
  const pos = skull.attributes.position;
  const colors: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i), z = pos.getZ(i);
    const chin = 1 - THREE.MathUtils.smoothstep(y, .06, .19);
    pos.setZ(i, z * (1.01 - .22 * chin) + .058 * chin);
    const line = (full ? .121 : .097) + .09 * Math.max(0, 1 - z / .11);
    const stubble = 1 - THREE.MathUtils.smoothstep(y, line - .022, line + .032);
    const shade = new THREE.Color(skin).lerp(new THREE.Color("#20181b"), beard * stubble);
    colors.push(shade.r, shade.g, shade.b);
  }
  skull.computeVertexNormals();
  skull.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  face.push(skull);
  oval(face, skin, 0, .034, 0, .081, .097, .076);
  oval(face, skin, 0, .19, .134, .016, .041, .017);
  oval(face, skin, 0, .169, .143, .021, .016, .016);
  for (const side of [-1, 1]) {
    oval(face, skin, side * .132, .172, -.008, .022, .038, .016, side * .18);
    oval(face, "#b5795a", side * .14, .175, .003, .009, .021, .007);
    oval(face, "#34231e", side * .052, .25, .129, .043, full ? .012 : .008, .008, -side * .042);
    oval(face, beard > .7 ? "#34201c" : "#94674d", side * .021, .144, .141, .026, beard * .008 + .002, .005, -side * .21);
    if (campus === "irvine" || campus === "mississippi") {
      const shades = campus === "mississippi";
      const rim = "#191723";
      const lens = new THREE.TorusGeometry(.049, shades ? .009 : .005, 6, 24);
      // Flatten the rims into the rounded rectangular frames in the photos.
      const rimPos = lens.attributes.position;
      for (let i = 0; i < rimPos.count; i++) {
        const a = i % 25 * Math.PI / 12;
        rimPos.setX(i, rimPos.getX(i) + .007 * Math.cos(a) * Math.sin(a) ** 2);
        rimPos.setY(i, rimPos.getY(i) + .025 * Math.sin(a) * Math.cos(a) ** 2);
      }
      face.push(paint(at(lens, side * .057, .213, .149, 0, -side * .18, 0, [1.04, .74, 1]), rim));
      face.push(paint(rod(V(0, .225, .155), V(side * .016, .225, .155), .005), rim));
      face.push(paint(rod(V(side * .107, .23, .14), V(side * .145, .205, 0), .006), rim));
      if (shades) {
        oval(face, "#0c1c2c", side * .057, .213, .149, .052, .037, .011);
        oval(face, "#527187", side * .057 - .017, .226, .159, .019, .003, .002, .3);
      }
    }
    oval(eyes, "#fff5ec", side * .053, 0, .13, .026, .012, .006);
    oval(eyes, "#352219", side * .053, .001, .135, .0105, .0106, .005);
    oval(eyes, "#fff8df", side * .053 - .002, .004, .139, .0025, .0025, .001);
    oval(eyes, "#503328", side * .053, .011, .131, .022, .0024, .004);
  }
  const features = new THREE.MeshLambertMaterial({ vertexColors: true });
  solid(head, face, features);
  const lids = solid(head, eyes, features);
  lids.position.y = .217;
  const lips = new THREE.Group();
  lips.position.set(0, .122, .143);
  head.add(lips);
  const smile = solid(lips, [-1, 1].map(s => paint(rod(V(0, 0, 0), V(.04 * s, .006, -.008), .003, 7), "#763f37")), features);

  solid(head, hairstyle(campus), new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 14, specular: 0x251c22 }));
  solid(torso, outfit(campus));
  for (const s of [-1, 1]) {
    // The elbow, cuff and hand remain attached as he lifts his forearm.
    const upper = [paint(at(new THREE.CylinderGeometry(.067, .055, .302, 12), 0, -.151, 0), shirt)];
    oval(upper, shirt, 0, 0, 0, .069, .065, .07);
    oval(upper, shirt, 0, -.302, 0, .056, .057, .057);
    solid(s > 0 ? person.armL : person.armR, upper);
    const lower = [
      paint(at(new THREE.CylinderGeometry(.055, .043, .24, 12), 0, -.12, 0), shirt),
      paint(at(new THREE.CylinderGeometry(.047, .047, .04, 12), 0, -.25, 0), campus === "riverside" ? "#b6aabd" : shirt),
    ];
    oval(lower, skin, 0, -.307, 0, .032, .057, .045);
    oval(lower, skin, -s * .025, -.313, .036, .015, .034, .014, -s * .46);
    for (let j = 0; j < 4; j++) oval(lower, skin, 0, -.353, .03 - j * .02, .019, .03 + .008 * Math.sin(j), .011, s * .2);
    solid(s > 0 ? person.foreL : person.foreR, lower);
  }
  const { back, sleeve } = campusPatch(campus, side);
  const nearArm = side > 0 ? person.armL : person.armR;
  const nearFore = side > 0 ? person.foreL : person.foreR;
  const farArm = side > 0 ? person.armR : person.armL;
  const farFore = side > 0 ? person.foreR : person.foreL;
  torso.add(back);
  nearArm.add(sleeve);

  const phase = seed * .37;
  const brace = campus === "stanford" || campus === "irvine" || campus === "mississippi";
  return {
    person,
    animate(t: number, start: number, yaw: number, pitch: number) {
      const elapsed = t - start;
      const turn = THREE.MathUtils.smoothstep(elapsed, 0, 1.31);
      const shoulders = THREE.MathUtils.smoothstep(elapsed, .09, 1.45);
      const glance = THREE.MathUtils.smoothstep(elapsed, -.09, 1.14);
      const breath = Math.sin(t * 2.5 + phase);
      person.hips.rotation.y = side * .53 * shoulders;
      torso.rotation.set(.11 - .09 * shoulders + .013 * breath, side * 1.08 * shoulders, 0, "YXZ");
      const nod = campus === "stanford" ? .12 * Math.exp(-(((t - 3.45) / .23) ** 2)) : 0;
      head.rotation.set(-.065 + (pitch + .065) * turn + .026 * breath + nod,
        (yaw - side * 1.61) * glance + .038 * Math.sin(1.9 * t + phase),
        .046 * turn * Math.sin(2 * t + phase), "YXZ");
      const blink = Math.min(Math.abs(elapsed - .54), Math.abs(elapsed - 3.26 - (seed % 7) * .19));
      lids.scale.y = .055 + .945 * THREE.MathUtils.smoothstep(blink, .015, .103);
      smile.scale.y = 1 + turn * (1.83 + .4 * breath);
      // Leave the far wrist over the raised knee while the shoulders turn.
      farArm.rotation.set(-.38, -side * 1.16 * shoulders, -side * .09, "YXZ");
      farFore.rotation.x = -.75;
      // Some lean on one hand, others rest their forearm across their lap.
      const gesture = campus === "riverside"
        ? THREE.MathUtils.smoothstep(elapsed, 1, 1.7) - THREE.MathUtils.smoothstep(elapsed, 2.08, 2.8) : 0;
      nearArm.rotation.set(-.56 + (brace ? 1.08 : .4) * shoulders - .4 * gesture,
        brace ? 0 : -side * .7 * shoulders, side * .1, "YXZ");
      nearFore.rotation.x = -.83 + (brace ? .57 : -.16) * turn - .87 * gesture;
    },
  };
}
