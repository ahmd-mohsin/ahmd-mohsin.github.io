import * as THREE from "three";
import { at, Geo, Kit, makePerson, merge, paint, rod, V } from "./kit";
import { rng } from "./textures";

// Full-color UC Riverside monogram for dark apparel, in the proportions of
// https://brand.ucr.edu/ucr-monogram. The embroidery follows the fabric lighting.
function riversidePatch() {
  const canvas = document.createElement("canvas");
  canvas.width = 224;
  canvas.height = 240;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffb81c";
  ctx.fill(new Path2D("M46 188 L217 155 V161 L46 234 Z"));
  ctx.fillStyle = "#fff";
  ctx.fill(new Path2D("M7 39 L217 8 V156 L7 203 Z"));
  ctx.fillStyle = "#003da5";
  ctx.fill(new Path2D("M31 55 H46 V123 Q46 131 53 131 Q61 131 61 123 V55 H76 V124 Q76 143 53 143 Q31 143 31 124 Z"));
  ctx.fill(new Path2D("M119 89 V75 Q119 67 111 67 Q103 67 103 75 V123 Q103 131 111 131 Q119 131 119 123 V107 H133 V124 Q133 143 111 143 Q89 143 89 124 V73 Q89 54 111 54 Q133 54 133 73 V89 Z"));
  ctx.fill(new Path2D("M147 55 H171 Q192 55 192 74 V89 Q192 101 182 105 L195 142 H180 L169 108 H162 V142 H147 Z M162 68 V95 H170 Q178 95 178 87 V76 Q178 68 170 68 Z"), "evenodd");
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(.078, .084),
    new THREE.MeshLambertMaterial({ map, transparent: true, depthWrite: false, emissiveMap: map, emissive: 0x626477 }));
  patch.position.set(0, .456, -.132);
  patch.rotation.y = Math.PI;
  patch.material.addEventListener("dispose", () => map.dispose());
  return patch;
}

// All details live on the same skeleton as the other students. The scarf and
// jacket follow the torso, while the face and hair turn independently.
export function makeCompanion(kit: Kit) {
  const skin = "#e1ab83", shirt = "#cfc3d4", vest = "#212128";
  const person = makePerson(kit, { shirt, skin, pants: "#323442", shoes: "#24232a" });
  const { head, torso } = person;
  // Keep the standard joint hierarchy while replacing the visible upper body.
  for (const joint of [head, person.armL, person.armR, person.foreL, person.foreR]) {
    for (const obj of [...joint.children]) {
      if (obj instanceof THREE.Mesh) {
        joint.remove(obj);
        obj.geometry.dispose();
      }
    }
  }
  const random = rng(281);
  const face: Geo[] = [], hair: Geo[] = [], eyes: Geo[] = [], clothes: Geo[] = [];
  function solid(parent: THREE.Object3D, parts: Geo[], material: THREE.Material = kit.people) {
    const mesh = new THREE.Mesh(merge(parts), material);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function oval(parts: Geo[], color: string, x: number, y: number, z: number, w: number, h: number, d: number, tilt = 0) {
    parts.push(paint(at(new THREE.SphereGeometry(1, 14, 10), x, y, z, 0, 0, tilt, [w, h, d]), color));
  }
  function cloth(color: string, x: number, y: number, z: number, w: number, h: number, d: number, tilt = 0) {
    clothes.push(paint(at(new THREE.BoxGeometry(w, h, d), x, y, z, 0, 0, tilt), color));
  }
  // Wide forehead, tapered jaw and a soft shadow of stubble at the chin.
  const contour = [
    [.052, .031], [.062, .074], [.087, .103], [.14, .123], [.19, .136],
    [.245, .138], [.30, .135], [.35, .115], [.39, .064], [.4, .001],
  ];
  const skull = new THREE.LatheGeometry(contour.map(([y, r]) => new THREE.Vector2(r, y)), 32);
  const pos = skull.attributes.position;
  const colors: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i), z = pos.getZ(i);
    const chin = 1 - THREE.MathUtils.smoothstep(y, .06, .19);
    pos.setZ(i, z * (1.01 - .22 * chin) + .058 * chin);
    const shade = new THREE.Color(skin).lerp(new THREE.Color("#795240"), .53 * chin);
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
    oval(face, "#34231e", side * .052, .246, .128, .043, .007, .008, -side * .042);
    oval(face, "#94674d", side * .019, .139, .141, .022, .004, .005, -side * .14);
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
  const smile = solid(lips, [-1, 1].map(s => paint(rod(V(0, 0, 0), V(.033 * s, .004, -.006), .0037, 7), "#763f37")), features);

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
  solid(head, hair, new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 14, specular: 0x251c17 }));

  // Stand collar, shirt placket and a dark sleeveless outer layer.
  cloth(vest, 0, .285, -.11, .368, .57, .035);
  cloth("#24242b", 0, .562, -.104, .372, .084, .058);
  cloth("#334966", 0, .586, -.132, .324, .038, .014);
  cloth("#949cac", 0, .564, -.132, .324, .01, .014);
  cloth("#b09da8", 0, .311, .124, .041, .502, .008);
  for (let i = 0; i < 4; i++) oval(clothes, "#e6d7cc", 0, .517 - i * .103, .134, .008, .008, .004);
  for (const s of [-1, 1]) {
    cloth(vest, s * .165, .301, 0, .073, .58, .262, -s * .048);
    cloth(vest, s * .138, .321, .119, .115, .528, .029, -s * .041);
    cloth("#c4b7ab", s * .079, .312, .139, .005, .498, .006);
    cloth(shirt, s * .045, .58, .092, .081, .058, .063, s * .32);
    // Each striped end rests just forward of the zipper.
    const stripes = ["#131621", "#bdc4cc", "#537fb6", "#87a1b5", "#131621"];
    let top = .604;
    for (let j = 0; j < 10; j++) {
      const height = [.056, .038, .074, .036, .056][j % 5];
      cloth(stripes[j % 5], s * (.147 + .01 * Math.sin(j * .8)), top - height / 2, .153, .104, height + .001, .03, s * .055);
      top -= height;
    }
    cloth("#181822", s * .144, .585, .008, .099, .038, .274);
    cloth("#354e70", s * .141, .602, .074, .095, .012, .138);
    for (let j = -3; j <= 3; j++) cloth("#233247", s * .154 + j * .012, .054, .153, .006, .035 + random() * .023, .01);

    // The elbow, cuff and hand remain attached as he lifts his forearm.
    const upper = [paint(at(new THREE.CylinderGeometry(.067, .055, .302, 12), 0, -.151, 0), shirt)];
    oval(upper, shirt, 0, 0, 0, .069, .065, .07);
    oval(upper, shirt, 0, -.302, 0, .056, .057, .057);
    solid(s > 0 ? person.armL : person.armR, upper);
    const lower = [
      paint(at(new THREE.CylinderGeometry(.055, .043, .24, 12), 0, -.12, 0), shirt),
      paint(at(new THREE.CylinderGeometry(.047, .047, .04, 12), 0, -.25, 0), "#b6aabd"),
    ];
    oval(lower, skin, 0, -.307, 0, .032, .057, .045);
    oval(lower, skin, -s * .025, -.313, .036, .015, .034, .014, -s * .46);
    for (let j = 0; j < 4; j++) oval(lower, skin, 0, -.353, .03 - j * .02, .019, .03 + .008 * Math.sin(j), .011, s * .2);
    solid(s > 0 ? person.foreL : person.foreR, lower);
  }
  solid(torso, clothes);
  torso.add(riversidePatch());
  return {
    person,
    animate(t: number, turn: number) {
      const settle = THREE.MathUtils.smoothstep(t, 4.4, 6.25);
      // Shift his weight onto the near hip, then turn the shoulders and head.
      person.hips.rotation.y = .39 * turn - .14 * settle;
      torso.rotation.set(.104 - .089 * turn + .014 * Math.sin(2.7 * t), 1.23 * turn - .34 * settle, 0, "YXZ");
      head.rotation.set(-.06 + .09 * turn + .077 * turn * Math.sin(4.5 * t),
        .03 + .70 * turn - .36 * settle, -.056 * turn * Math.sin(t * 2), "YXZ");
      const blink = Math.min(Math.abs(t - 2.68), Math.abs(t - 5.27));
      lids.scale.y = .055 + .945 * THREE.MathUtils.smoothstep(blink, .015, .103);
      smile.scale.y = 1 + turn * (1.33 + .37 * Math.sin(4 * t));
      const gesture = THREE.MathUtils.smoothstep(t, 1.24, 2.45) - THREE.MathUtils.smoothstep(t, 2.71, 3.64);
      // Fold the nearer arm back across his lap after the gesture.
      person.armL.rotation.set(-.86 - .35 * gesture + .65 * turn, -.7 * turn * (1 - gesture), .1, "YXZ");
      person.foreL.rotation.x = -.56 - .88 * gesture - .38 * turn;
      person.armR.rotation.x = -.91 + .42 * turn;
      person.foreR.rotation.x = -.62 - .09 * turn;
    }
  };
}
