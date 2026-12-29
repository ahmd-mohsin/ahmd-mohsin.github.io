import { makeC300 } from "./sedan";
import * as T from "three";
import { V, Kit, makePerson, pose, at, merge, paint, rod, makeOak } from "./kit";
import { rng } from "./textures";
import type { base, Shot } from "./shots";

// Batch static props by material so the number of windows and cables doesn't affect draw calls.
function batch(parent: T.Object3D, glow = false) {
  const parts: T.BufferGeometry[] = [];
  function add(g: T.BufferGeometry, color: string) { parts.push(paint(g, color)); }
  function box(x: number, y: number, z: number, w: number, h: number, d: number, color: string) {
    add(at(new T.BoxGeometry(w, h, d), x, y, z), color);
  }
  function finish() {
    const mat = glow ? new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
      : new T.MeshStandardMaterial({ vertexColors: true });
    const mesh = new T.Mesh(merge(parts), mat);
    mesh.castShadow = mesh.receiveShadow = !glow;
    parent.add(mesh);
    parts.length = 0;
  }
  return { box, add, finish };
}

const ink = "#172133", steel = "#99afbf", red = "#cd3920";
export function student(kit: Kit, lab = false) {
  const p = makePerson(kit, { shirt: lab ? "#292432" : "#a71d36", hair: "#211917", hood: true, pants: ink });
  pose.stand(p);
  const curls = batch(p.head);
  const random = rng(817);
  for (let i = 0; i < 36; i++) {
    const a = i * 2.4, radius = .12 * Math.sqrt(i / 36);
    curls.add(at(new T.DodecahedronGeometry(.045 + random() * .017), radius * Math.cos(a), .38 - radius * .38, radius * Math.sin(a)), i % 3 ? "#261a16" : "#38221c");
  }
  curls.finish();
  const hood = batch(p.torso);
  hood.add(at(new T.SphereGeometry(.17, 12, 8), 0, .51, -.11, 0, 0, 0, [1, .74, .7]), lab ? "#191a28" : "#89152c");
  hood.finish();
  p.root.rotation.y = Math.PI;
  return p;
}

function display(scene: T.Object3D, x: number, y: number, z: number, width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = Math.round(1024 * height / width);
  const ctx = canvas.getContext("2d")!;
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const panel = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({ map, toneMapped: false }));
  panel.position.set(x, y, z);
  scene.add(panel);
  return { ctx, map };
}

// The two visitors share the campus skeleton, with individualized faces and clothes.
function advisor(kit: Kit, curls: boolean) {
  const skin = curls ? "#efbb9e" : "#dca081";
  const jacket = curls ? "#efdfc5" : "#79b3e5";
  const p = makePerson(kit, { shirt: jacket, pants: curls ? "#38313d" : "#354057", skin });
  pose.stand(p);
  // Replace the standard head before it is rendered.
  for (const child of p.head.children) if (child instanceof T.Mesh) child.geometry.dispose();
  p.head.clear();
  const face = batch(p.head);
  const suit = batch(p.torso);
  const hair = curls ? "#291f21" : "#897266";
  function oval(x: number, y: number, z: number, w: number, h: number, d: number, color: string) {
    face.add(at(new T.SphereGeometry(1, 16, 12), x, y, z, 0, 0, 0, [w, h, d]), color);
  }
  oval(0, .065, 0, .064, .091, .064, skin);
  oval(0, .216, 0, .133, .167, .134, skin);
  oval(0, .157, .034, .114, .105, .104, skin);
  oval(0, .191, .136, .021, .032, .023, skin);
  oval(0, .286, -.046, .147, .124, .127, hair);
  const eyes = new T.Group();
  eyes.position.set(0, .226, .124);
  p.head.add(eyes);
  const lids = batch(eyes);
  for (const s of [-1, 1]) {
    oval(.127 * s, .198, 0, .021, .039, .022, skin);
    oval(.115 * s, .283, -.016, .026, .078, .088, curls ? hair : "#afa197");
    lids.add(at(new T.SphereGeometry(.016, 10, 8), s * .051, 0, 0, 0, 0, 0, [1.28, .76, .59]), "#fff7e8");
    lids.add(at(new T.SphereGeometry(.011, 10, 8), s * .051, 0, .007), curls ? "#322021" : "#384c61");
    face.add(rod(V(s * .031, .25, .128), V(s * .081, .255, .102), .006), hair);
    // Collar and lapels follow the torso when leaning into the conversation.
    suit.add(rod(V(s * .11, .57, .122), V(s * .035, curls ? .19 : .465, .135), curls ? .031 : .022), curls ? "#fff1d7" : "#f7faff");
  }
  lids.finish();
  const rand = rng(curls ? 36 : 15);
  if (curls) {
    for (let i = 0; i < 105; i++) {
      const a = i * 2.4, y = .105 + rand() * .302;
      const r = .16 * Math.sqrt(1 - Math.pow((y - .235) / .19, 2));
      const z = r * Math.sin(a);
      if (z > .036 && y < .328) continue;
      const size = .025 + rand() * .021;
      oval(r * Math.cos(a), y, z - .019, size, size, size, ["#18151b", "#40302e", "#2c2325"][i % 3]);
    }
    suit.box(0, .34, .122, .161, .39, .01, "#48424a");
    for (let i = -7; i <= 7; i++) {
      const x = i * .014;
      suit.add(at(new T.SphereGeometry(.015, 8, 6), x, .355 + 15 * x * x, .154), i % 2 ? "#f9f2dc" : "#d1d9d9");
    }
  } else {
    for (let i = 0; i < 13; i++) {
      const x = (i - 6) * .018;
      oval(x, .365 - 3.1 * x * x, .046, .031, .035, .057, i % 3 ? "#927869" : "#a48b7b");
    }
    suit.box(0, .519, .13, .07, .12, .012, "#e3eaf1");
    suit.box(0, .514, .144, .041, .097, .014, "#325784");
  }
  face.finish();
  suit.finish();
  const mouth = new T.Group();
  mouth.position.set(0, .139, .139);
  p.head.add(mouth);
  const smile = batch(mouth);
  for (const s of [-1, 1]) smile.add(rod(V(0, 0, 0), V(s * .043, .011, -.009), .007), "#893f39");
  smile.finish();
  function expression(t: number, speaking: number) {
    const phase = (t + (curls ? 1.1 : .3)) % 2.74;
    eyes.scale.y = Math.min(1, .07 + Math.abs(phase - 1.3) * 14);
    mouth.scale.y = 1 + speaking * (.55 + .52 * Math.sin(21 * t));
    p.torso.rotation.x = .055 + .06 * speaking + .013 * Math.sin(t * 3);
    p.head.rotation.x = .13 + .045 * Math.sin(3 * t) + .085 * (1 - speaking) * Math.sin(6 * t);
  }
  return { p, expression };
}

function discussion(scene: T.Scene, kit: Kit) {
  const first = advisor(kit, false), second = advisor(kit, true);
  const a = first.p, b = second.p;
  a.root.position.set(1.18, 0, -.065);
  a.root.rotation.y = -.96;
  b.root.position.set(1.04, 0, 1.13);
  b.root.rotation.y = -1.73;
  b.root.scale.setScalar(.955);
  scene.add(a.root, b.root);
  const key = new T.PointLight("#fff0d8", 2.4, 3.6);
  key.position.set(.14, 2.38, 1.05);
  scene.add(key);
  const smooth = T.MathUtils.smoothstep;
  return (t: number) => {
    const point = smooth(t, .18, 1.25) - smooth(t, 2.52, 3.43);
    const reply = smooth(t, 2.67, 3.65) - smooth(t, 5.22, 6.19);
    first.expression(t, point);
    second.expression(t, reply);
    a.head.rotation.y = -.35 * point + .52 * reply;
    b.head.rotation.y = .13 - .44 * point + .18 * reply;
    a.armR.rotation.set(-.21 - .99 * point, 0, -.08 - .19 * point);
    a.foreR.rotation.x = -.28 - .19 * point + .085 * point * Math.sin(t * 5);
    a.armL.rotation.x = -.14 + .055 * Math.sin(t * 2);
    b.armR.rotation.set(-.16 - .66 * reply, 0, -.12 - .22 * reply);
    b.foreR.rotation.x = -.42 - 1.05 * reply + .13 * reply * Math.sin(t * 6);
    b.armL.rotation.x = -.16 - .23 * reply;
    b.foreL.rotation.x = -.29 - .77 * reply;
    return smooth(t, .54, 1.65) - smooth(t, 5.25, 6.31);
  };
}

// Fine city lights share a single point buffer. A warm line through the blocks
// leads from the foreground toward the Ferry Building and the bay.
function marketStreet(scene: T.Scene) {
  const random = rng(829);
  const positions: number[] = [], colors: number[] = [];
  const tint = new T.Color();
  function point(x: number, y: number, z: number, color: string) {
    positions.push(x, y, z);
    tint.set(color).multiplyScalar(.48 + random() * .73);
    colors.push(tint.r, tint.g, tint.b);
  }
  // A solid ridge keeps the East Bay lights above the waterline.
  const crest = (x: number) => -2 + 3 * Math.sin(x * .063) + 2 * Math.sin(x * .17) + Math.sin(x * .26);
  const hills = new T.PlaneGeometry(520, 1, 260, 1);
  const verts = hills.attributes.position;
  for (let j = 0; j < verts.count; j++) {
    const x = verts.getX(j);
    verts.setXYZ(j, x, verts.getY(j) > 0 ? crest(x) : -22, -207);
  }
  scene.add(new T.Mesh(hills, new T.MeshBasicMaterial({ color: "#302e51", fog: false })));
  for (let i = 0; i < 3800; i++) {
    const x = (random() - .5) * 460, z = -200 - random() * 5;
    const slope = crest(x) + 14;
    point(x, -14 + slope * random(), z, random() > .25 ? "#ba6e39" : "#78769b");
  }
  for (let i = 0; i < 210; i++) {
    const f = i / 210;
    const z = -11 - 104 * f, y = -5.2 - 11 * f;
    for (const side of [-1, 1]) {
      point(side * .66, y, z, "#ffb255");
      point(side * .276, y, z, side === 1 ? "#ff3b12" : "#ff9d29");
    }
  }
  for (let i = 0; i < 4200; i++) {
    const z = -30 - random() * 86;
    const x = (random() - .5) * 187;
    const y = -18 + random() * 6.2;
    if (Math.abs(x) > 1.1) point(x, y, z, random() > .22 ? "#ffc67e" : "#bad6ff");
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  scene.add(new T.Points(geo, new T.PointsMaterial({
    size: 1.14 * Math.min(1.5, window.devicePixelRatio), sizeAttenuation: false, vertexColors: true,
    toneMapped: false, blending: T.AdditiveBlending, transparent: true, opacity: .82, depthWrite: false, fog: false,
  })));
}

export function bayScenes(environment: typeof base) {
  function lab(kit: Kit): Shot {
    const dir = V(-1, .32, -.6);
    const b = environment({
      sky: { top: "#434576", mid: "#fc9776", horizon: "#ffce91", sun: "#ffe8ad", sunDir: dir, clouds: .25 },
      fog: ["#ffcda2", 5, 44], hemi: ["#d6dcff", "#ffad82", 1.4], sun: ["#ffb775", 3], sunDir: dir, shadow: 6
    });
    const scene = b.scene;
    const { box, add, finish } = batch(scene);
    const wood = "#995936";
    const random = rng(27);
    box(0, -.06, 0, 108, .12, 9, wood);
    box(26, 2.5, -1.4, 53, 5, .1, "#343347");
    for (let i = 0; i < 7; i++) {
      const oak = makeOak(kit, 4 + i % 3, 2, 36 + i);
      oak.position.set(-10 + i * 2, -4, -9 - i % 2 * 3);
      scene.add(oak);
    }
    for (let i = 0; i < 6; i++) box(-.5 - i * 1.2, 2.5, -1.4, .055, 5, .12, ink);
    box(-4, .48, -1.4, 7, .96, .14, ink);
    box(-4, 2.3, -1.4, 7, .05, .14, ink);

    // Floating shelves along the far wall.
    for (const y of [1.17, 1.93]) {
      box(2.62, y, -1.1, 2.46, .058, .5, wood);
      for (let i = 0; i < 19; i++) {
        const h = .28 + random() * .27;
        const x = 1.52 + i * .118;
        box(x, y + .03 + h / 2, -1.09, .104, h, .32, [ink, "#922736", "#426472", "#c29760", "#5c456c"][Math.floor(random() * 5)]);
        for (const dy of [.09, .12, h - .035]) box(x, y + dy, -.926, .08, .009, .009, "#f1c689");
      }
    }
    const discuss = discussion(scene, kit);
    box(-.52, .76, -.12, 2.86, .07, 1.44, wood);
    for (const x of [-1.8, .81]) box(x, .38, 0, .08, .76, .96, ink);
    for (let i = 0; i < 115; i++) {
      box(random() * 2.13 - 1.52, .796, random() * 1.4 - .82, .08 + random() * .72, .001, .002 + random() * .004, i % 2 ? "#86452d" : "#b57047");
    }
    const led = batch(scene, true);
    led.box(-.52, .84, -.79, 2.76, .023, .03, "#de69ff");
    for (const x of [-1, 0, 1]) {
      const backlight = new T.PointLight("#b138ff", 1.3, 1.45);
      backlight.position.set(x, 1.04, -.94);
      scene.add(backlight);
    }
    // Each screen has its own local frame so the glass and bezel rotate together.
    function monitor(x: number, y: number, z: number, w: number, h: number, yaw: number, stand = true) {
      const group = new T.Group();
      group.position.set(x, y, z);
      group.rotation.y = yaw;
      scene.add(group);
      const shell = batch(group);
      shell.box(0, 0, 0, w + .038, h + .046, .044, "#0b101a");
      shell.box(0, -h / 2 - .014, .024, w + .03, .016, .004, "#343749");
      shell.box(w * .45, -h / 2 - .014, .028, .014, .005, .003, "#85ffe8");
      if (stand) {
        const rise = y - .8;
        shell.box(0, -rise / 2, -.06, .054, rise, .078, ink);
        shell.box(0, -rise + .012, 0, .29, .022, .19, "#202331");
      }
      shell.finish();
      return display(group, 0, 0, .024, w, h);
    }
    const vertical = monitor(-1.06, 1.35, -.035, .49, .89, .48);
    const editor = monitor(-.47, 1.335, -.56, .91, .51, .23);
    const chart = monitor(.49, 1.335, -.57, .93, .51, -.17);
    const laptop = monitor(.54, .966, -.12, .42, .25, -.17, false);
    box(.56, .814, .015, .45, .026, .29, steel);
    box(.56, .83, -.012, .39, .008, .18, ink);
    const tablet = monitor(-.06, .94, -.13, .34, .217, .12, false);


    led.box(.49, 1.634, -.55, .58, .015, .037, "#fff1ca");

    box(.49, 1.655, -.55, .61, .031, .05, ink);

    function codeScreen(screen: ReturnType<typeof display>, lines: number) {
      const c = screen.ctx;
      const h = c.canvas.height;
      c.fillStyle = "#101823"; c.fillRect(0, 0, 1024, h);
      c.fillStyle = "#283349"; c.fillRect(0, 0, 1024, 56);
      c.fillStyle = "#becce9"; c.font = "bold 27px monospace"; c.fillText("  ●   ●   ●      train.py     /     eval.py", 16, 37);
      const colors = ["#84e0e7", "#e4a1fa", "#ffd48a", "#93a9d1", "#ed7894"];
      for (let j = 0; j < lines; j++) {
        const y = 78 + j * (h - 86) / lines;
        c.fillStyle = "#445675"; c.fillRect(22, y, 30, 11);
        let x = 90 + (j % 6) * 39;
        for (let k = 0; k < 2 + random() * 5; k++) {
          const width = 36 + random() * 109;
          c.fillStyle = colors[Math.floor(random() * 5)];
          c.fillRect(x, y, width, 13);
          x += width + 19;
        }
      }
    }
    codeScreen(vertical, 45); codeScreen(editor, 17); codeScreen(laptop, 14);
    // Small activity lights on the external keyboard.
    const keys = batch(scene, true);
    for (let i = 0; i < 14; i++) keys.box(-.096 + i * .036, .856, .256, .011, .002, .005, "#79dcef");
    keys.finish();
    const pad = tablet.ctx;
    pad.fillStyle = "#1e2445"; pad.fillRect(0, 0, 1024, 660);
    pad.strokeStyle = "#caa1ff"; pad.lineWidth = 9; pad.beginPath();
    for (let i = 0; i < 1024; i++)pad.lineTo(i, 320 + Math.sin(i * .034) * Math.exp(-((i - 510) ** 2) / 60000) * 215);
    pad.stroke();
    const { ctx, map } = chart;

    // Mechanical keyboard, stitched desk mat, mouse and lab notebook.
    box(.05, .801, .315, 1.24, .01, .51, "#242337");
    box(.05, .807, .55, 1.2, .002, .004, "#b99066");
    box(.15, .824, .327, .56, .032, .191, ink);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 15; i++) {
      box(-.102 + i * .036, .847, .255 + j * .036, .03, .017, .029, (i === 0 || i === 14) ? "#a37baf" : "#74819a");
    }
    add(at(new T.SphereGeometry(.058, 16, 10), .53, .823, .33, 0, 0, 0, [.84, .54, 1.4]), "#434354");
    box(-.78, .82, .39, .39, .025, .335, "#f3dd78");
    for (let i = 0; i < 10; i++) {
      box(-.79, .834, .274 + i * .026, .24 + random() * .064, .002, .003, "#8e6a47");
      add(at(new T.TorusGeometry(.012, .003, 5, 10), -.96, .828, .274 + i * .026), "#403b36");
    }
    add(rod(V(-.73, .846, .53), V(-.58, .846, .3), .009), "#342645");
    add(at(new T.TorusGeometry(.112, .017, 8, 32, Math.PI), -.56, .84, .085, -Math.PI / 2), "#171622");
    for (const x of [-.667, -.453]) {
      add(at(new T.CylinderGeometry(.071, .07, .064, 18), x, .841, .09), "#171923");
      add(at(new T.CylinderGeometry(.049, .05, .008, 18), x, .876, .09), "#515368");
    }
    add(at(new T.CylinderGeometry(.064, .065, .34, 24), .787, .967, .34), steel);
    add(at(new T.CylinderGeometry(.05, .062, .052, 24), .787, 1.16, .34), ink);
    led.finish();
    const light = new T.PointLight("#72cdff", .65, 2);
    light.position.set(.28, 1.34, .13); scene.add(light);
    const fill = new T.PointLight("#c5cfff", 3.2, 4.5);
    fill.position.set(-.95, 2.18, 1.35);
    scene.add(fill);
    const p = student(kit, true);
    const beard = batch(p.head);
    beard.box(0, .105, .094, .213, .07, .054, "#24181b");
    for (const side of [-1, 1]) {
      beard.box(side * .102, .153, .057, .018, .115, .105, "#24181b");
      beard.box(side * .054, .253, .115, .069, .014, .009, "#291819");
    }
    beard.finish();
    p.root.position.set(.15, 0, .94);
    p.hips.position.y = .54;
    for (const leg of [p.legL, p.legR]) leg.rotation.x = -1.55;
    for (const shin of [p.shinL, p.shinR]) shin.rotation.x = 1.55;
    box(.15, .47, .94, .53, .08, .5, ink);
    box(.15, .24, .94, .09, .48, .09, steel);
    box(.15, .73, 1.14, .5, .5, .07, ink);
    box(.15, 1.025, 1.16, .49, .25, .09, "#282737");
    for (const side of [-1, 1]) {
      box(.15 + side * .205, .84, 1.18, .04, .63, .065, "#505064");
      box(.15 + side * .31, .757, .926, .077, .05, .36, ink);
      box(.15 + side * .31, .611, .942, .04, .28, .06, steel);
    }
    scene.add(p.root);
    finish();
    let step = -1;
    return {
      scene, label: "", duration: 6.5, fov: 46, update(t, cam) {
        const next = Math.floor(t * 8);
        if (step !== next) {
          step = next;
          ctx.fillStyle = "#0c192a"; ctx.fillRect(0, 0, 1024, 580);
          ctx.font = "bold 46px monospace"; ctx.fillStyle = "#f2f7ff";
          ctx.fillText("Coding agents  /  evaluation", 45, 78);
          ctx.fillStyle = "#98b7d8"; ctx.font = "35px monospace";
          ctx.fillText("reward", 45, 162); ctx.fillText("training steps →", 620, 522);
          for (let i = 0; i < 5; i++) { ctx.fillStyle = "#24425b"; ctx.fillRect(48, 198 + i * 65, 918, 2); }
          for (let k = 0; k < 2; k++) {
            ctx.beginPath(); ctx.strokeStyle = k ? "#68f4d4" : "#ff996e"; ctx.lineWidth = 7;
            for (let i = 0; i <= 40 + step; i++)ctx.lineTo(50 + i * 10, 445 - (k ? 240 : 120) * (1 - Math.exp(-i / 33)) + Math.sin(i * 2.3 + k) * 12 + Math.cos(i * .5) * 8);
            ctx.stroke();
          }
          map.needsUpdate = true;
        }
        const listen = discuss(t);
        const typing = 1 - listen;
        p.torso.rotation.y = -.32 * listen;
        p.torso.rotation.x = .14 + .04 * typing;
        p.head.rotation.set(.23 * typing, .35 - 1.32 * listen, 0);
        [p.armL, p.armR].forEach((arm, i) => {
          arm.rotation.x = -.78 + .25 * listen + .018 * Math.cos(3 * t + i);
          arm.rotation.z = i ? .19 : -.19;
          (i ? p.foreR : p.foreL).rotation.x = -1.08 + .046 * typing * Math.sin(17 * t + i * 3);
        });
        const narrow = cam.filmOffset === 0;
        cam.position.set(-2.62 + .14 * t, 1.88 + .1 * Math.cos(t * .55), narrow ? 2.88 : 2.3);
        cam.lookAt(narrow ? .26 : .1, 1.24, .36); b.follow(V(0, 1, 0), cam, t);
      }
    };
  }

  function bridge(kit: Kit): Shot {
    const dir = V(-.65, .55, -.75);
    const b = environment({
      sky: { top: "#1264c0", mid: "#54a3ef", horizon: "#ffe5c1", sun: "#fff6de", sunDir: dir, clouds: .3 },
      fog: ["#c3d6e0", 42, 550], hemi: ["#deebff", "#c9a691", 1.68], sun: ["#ffe2bc", 2.5], sunDir: dir, shadow: 42
    });
    const scene = b.scene;
    const { box, add, finish } = batch(scene);
    box(0, -.5, -140, 22, 1, 560, "#464955");
    box(0, -26, -140, 1400, .1, 1200, "#347494");
    // Layer the Marin headlands instead of leaving the road silhouetted against open water.
    const hills = rng(719);
    for (let row = 0; row < 3; row++) {
      const ridge = new T.PlaneGeometry(1480, 380, 185, 16);
      const coords = ridge.attributes.position;
      for (let i = 0; i < coords.count; i++) {
        const x = coords.getX(i);
        const f = .5 + coords.getY(i) / 380;
        const z = -252 - row * 68 - f * 109;
        const h = 22 + row * 14 + 23 * Math.sin(x * .016 + row) ** 2 + 8 * Math.sin(x * .086) + hills() * 4;
        coords.setXYZ(i, x, -31 + f * h, z);
      }
      ridge.computeVertexNormals();
      add(ridge, ["#787453", "#917452", "#786f72"][row]);
    }
    for (let z = 40; z > -385; z -= 8) {
      for (const x of [-6.8, -3.4, 3.4, 6.8]) box(x, .012, z, .13, .02, 4, "#faf7dd");
    }
    box(0, .32, -150, .48, .64, 440, "#baaa92");
    // Expansion joints, lane reflectors and the paint along the movable median.
    for (const x of [-.42, .42]) box(x, .013, -150, .12, .018, 440, "#edb54c");
    for (let z = 0; z >= -144; z -= 8) {
      box(0, .33, z, .5, .62, .045, "#605952");
      for (const x of [-6.8, -3.4, 3.4, 6.8]) box(x, .028, z + 3, .115, .04, .19, "#fff1b8");
      if (z % 32 === 0) for (const dz of [-.13, .13]) box(0, .009, z + dz, 21, .016, .08, "#212330");
    }
    for (const side of [-1, 1]) {
      const x = 10.6 * side;
      for (const z of [-64, -252]) {
        box(x, 23, z, 2.9, 63, 4, red);
        box(x, 54.8, z, 3.24, .72, 4.38, "#e05b36");
        box(x, 55.6, z, 1.95, .94, 2.62, red);
        for (let y = 1; y < 54; y += 3) {
          box(x, y, z + 2.18, 2.82, .105, .1, "#8a271c");
          box(x - side * 1.46, y, z, .08, .12, 4, "#8a271c");
        }
        for (let i = -1; i <= 1; i++)box(x + i * .88, 24, z + 2, .32, 61, .42, "#ac2f1b");
        if (side === 1) for (let y = 15; y < 54; y += 7.5) {
          box(0, y, z, 20, 1.65, 2.3, red);
          for (const sign of [-1, 1]) {
            for (const up of [-1, 1]) {
              add(rod(V(sign * 7.4, y, z), V(sign * 9.6, y + up * 2.37, z), .57, 6), "#b5341c");
            }
          }
          box(0, y + .8, z, 20, .24, 2.7, "#eb5534");
          box(0, y - .75, z, 20, .18, 2.65, "#982717");
          for (let x = -9; x <= 9; x += 1.5) {
            box(x, y, z + 1.18, .13, 1.52, .18, "#e54d29");
          }
        }
      }
      for (const y of [.35, .82, 1.26]) box(x, y, -150, .18, .15, 440, red);
      const height = (z: number) => 4 + 48 * Math.pow(((z + 440) % 188 - 94) / 94, 2);
      for (let z = 36; z > -336; z -= 4) {
        add(rod(V(x, height(z), z), V(x, height(z - 4), z - 4), .33), red);
        box(x, height(z) / 2, z, .091, height(z), .091, red);
        if (z > -160) {
          box(x, height(z), z, .81, .85, .27, "#9a271c");
          box(x, .71, z + 2, .13, 1.42, .14, "#b1321a");
          box(x, .16, z, .51, .32, 4, "#a39989");
        }
        if (z % 24 === 0) {
          box(x * .91, 3.5, z, .14, 7, .14, red);
          box(x * .84, 7, z, 1.6, .14, .26, red);
          add(rod(V(x * .91, 6.51, z), V(x * .814, 7, z), .054), red);
          box(x * .78, 6.88, z, .64, .15, .28, "#fff8de");
        }
      }
    }
    finish();
    function car(color: string) {
      const root = new T.Group();
      const body = batch(root);
      body.box(0, .55, 0, 1.89, .62, 4.42, color);
      body.box(0, .86, -1.48, 1.86, .18, 1.4, color);
      body.box(0, .86, 1.65, 1.87, .18, 1.09, color);
      body.add(at(new T.BoxGeometry(1.66, .826, .064), 0, 1.189, -1.056, -.75), "#4b7087");
      body.add(at(new T.BoxGeometry(1.66, .828, .062), 0, 1.191, 1.355, .75), "#335069");
      body.box(0, 1.15, .15, 1.7, .64, 1.86, "#26415b");
      body.box(0, 1.48, .15, 1.76, .09, 1.94, color);
      for (const s of [-1, 1]) {
        body.box(s * .95, .69, 0, .018, .052, 4.26, steel);
        body.box(s * 1.01, 1.01, -.65, .19, .094, .072, steel);
        body.box(s * .89, 1.17, -.78, .05, .65, .08, steel);
        body.box(s * .863, 1.174, .12, .035, .58, .082, color);
        body.box(s * .86, 1.465, .15, .053, .045, 1.92, steel);
        body.box(s * .859, 1.162, 1.042, .05, .635, .08, color);
        body.box(s * .953, .76, .625, .02, .043, .192, steel);
        body.box(s * .95, .76, -.103, .02, .043, .192, steel);
        body.box(s * .65, .67, 2.22, .48, .2, .045, "#ff3922");
        body.box(s * .65, .67, -2.22, .48, .2, .045, "#fff8cd");
        body.box(0, .37, s * 2.21, 1.94, .12, .11, steel);
        for (const z of [-1.42, 1.42]) {
          body.add(at(new T.CylinderGeometry(.36, .36, .23, 20), s * .9, .36, z, 0, 0, Math.PI / 2), "#14151a");
          body.add(at(new T.CylinderGeometry(.19, .19, .24, 14), s * .9, .36, z, 0, 0, Math.PI / 2), steel);
        }
      }
      body.box(0, .608, -2.229, .79, .31, .052, ink);
      for (let j = -1; j <= 1; j++) body.box(0, .61 + .086 * j, -2.257, .752, .018, .01, steel);
      body.box(0, .61, 2.23, .44, .21, .03, "#fff3cd");
      body.finish(); scene.add(root); return root;
    }
    const sedan = makeC300();
    const contact = new T.Mesh(new T.PlaneGeometry(3.55, 7.45).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({ color: 0x050919, map: kit.tex.glow, transparent: true, depthWrite: false, opacity: .91 }));
    contact.position.y = .024;
    sedan.root.add(contact);
    scene.add(sedan.root);
    const traffic = [red, steel, ink, "#f5e0be", "#dc9546", steel].map(c => car(c));
    return {
      scene, label: "Golden Gate Bridge · SF", duration: 6.5, fov: 53, update(t, cam) {
        const z = -16 * t;
        const x = 5.08 + .13 * Math.sin(t);
        sedan.root.position.set(x, .003, z);
        sedan.root.rotation.y = -.008 * Math.cos(t);
        sedan.drive(-z);
        traffic.forEach((c, i) => {
          c.position.set(i < 2 ? 1.8 + i * 6.26 : -1.8 - (i % 3) * 3.4, 0, i < 2 ? -37 - i * 39 - t * 10 : -27 - (i - 2) * 52 + t * 18);
          c.rotation.y = i < 2 ? 0 : Math.PI;
        });
        const angle = -.63 + .77 * T.MathUtils.smoothstep(t, .16, 4.65);
        const distance = (cam.filmOffset ? 6.75 : 6.2) - .51 * Math.sin(.84 * t);
        cam.position.set(x + distance * Math.sin(angle), 1.85 + .34 * Math.cos(t * .95), z + distance * Math.cos(angle));
        cam.lookAt(x, cam.filmOffset ? 1.18 : 1.14, z + 1.02); b.follow(V(0, 0, z), cam, t);
      }
    };
  }

  function overlook(kit: Kit): Shot {
    const dir = V(.5, .46, -1);
    const b = environment({
      sky: { top: "#030821", mid: "#0d1644", horizon: "#71547a", sun: "#e1f5ff", sunDir: dir, stars: 1, clouds: .12, cloudDark: "#333662" },
      fog: ["#6c6087", 100, 360], hemi: ["#babfff", "#c58167", .75], sun: ["#aecbff", 1.4], sunDir: dir, shadow: 10
    });
    const scene = b.scene, rand = rng(813), roofs = rng(951);
    marketStreet(scene);
    const city = batch(scene), lights = batch(scene, true);
    city.box(0, -.35, 0, 40, .7, 6, "#51404a");
    city.box(0, -19, -130, 600, .4, 340, "#102955");
    for (let i = -10; i <= 10; i++)city.box(i * 2, .54, -2.2, .13, 1.08, .13, ink);
    for (const y of [.3, .65, 1.02]) city.box(0, y, -2.2, 40, .08, .08, steel);
    for (let i = -24; i <= 24; i++)for (let j = 0; j < 9; j++) {
      const x = i * 5, z = -30 - j * 10;
      const h = 2 + rand() * 5 + Math.exp(-((x - 8) ** 2) / 420) * j * rand() * 3;
      if (i === 0) continue;
      const tone = ["#25314a", "#353048", "#273444", "#42405a"][Math.floor(roofs() * 4)];
      city.box(x, h / 2 - 18, z, 4, h, 6, tone);
      if (roofs() > .43) city.box(x + .3, h - 17.62, z, 2.32, .8, 3.7, tone);
      if (h > 10) {
        city.box(x, h - 18, z, 4.18, .27, 6.2, "#66647a");
        city.box(x + .6, h - 16.72, z, .085, 2.56, .085, steel);
        lights.box(x + .6, h - 15.42, z, .156, .16, .156, "#ff6253");
      }
      for (let r = 1; r < h; r += 1.25)for (let k = -1; k <= 1; k++)
        if (rand() > .51) lights.box(x + k, -18 + r, z + 3.05, .63, .39, .06, rand() > .3 ? "#ffbe70" : "#ffe7bd");
    }
    city.add(at(new T.ConeGeometry(5, 36, 4), -9, 0, -90, 0, .78), "#d4c5ab");
    city.add(at(new T.CylinderGeometry(3, 5, 38, 20), 12, 1, -86), "#687993");
    for (let i = 0; i < 26; i++)lights.add(at(new T.CylinderGeometry(3.08 + i * .077, 3.08 + i * .077, .19, 20), 12, 19.55 - i * 1.45, -86), "#a8dfff");
    // Transamerica's tapering lit floors and side wings, and the illuminated crown downtown.
    for (const s of [-1, 1]) city.box(-9 + s * 1.58, 3, -90, .72, 13, 1.42, "#b1a3a6");
    for (let i = 0; i < 23; i++) {
      const y = 13 - i * 1.15, w = (18 - y) * .098;
      lights.box(-9, y, -90 + w + .09, w * 1.8, .126, .085, i % 3 ? "#ffc489" : "#ed9f61");
    }
    lights.add(at(new T.CylinderGeometry(3.02, 3.09, .85, 20), 12, 19.76, -86), "#e1f4ff");
    city.box(99, -8.6, -140, 150, 1, 2.6, "#55617d");
    for (let i = 0; i < 150; i++) {
      const x = 24 + i;
      lights.box(x, -8, -140, .65, .23, .3, "#ffd29b");
      lights.box(x, -8 + 12 * ((i % 60 - 30) / 30) ** 2, -140, .53, .23, .3, "#ffeae2");
      if (i % 60 === 0) {
        for (const s of [-1, 1]) city.box(x + s * 1.25, -6, -140, .59, 25, 2, steel);
        for (let y = -6; y < 6; y += 3) city.box(x, y, -140, 2.54, .48, 1.4, steel);
        lights.box(x, 6.16, -140, .36, .35, .35, "#ff674a");
      }
      if (i % 3 === 0) {
        const rise = 12 * ((i % 60 - 30) / 30) ** 2;
        city.box(x, -8 + rise / 2, -140, .09, rise + .05, .1, steel);
      }
      lights.box(x, -18.75, -132 + rand() * 13, .5, .05, rand() * 4, "#eb955a");
    }
    // Street lights climb the foreground hill toward the overlook.
    for (let i = -16; i <= 16; i++) {
      for (let j = 0; j < 38; j++) {
        const z = -8 - j * .56;
        const y = -3.9 - j * .29;
        const x = i * 2.4 + .55 * Math.sin(j * .18);
        lights.box(x, y, z, .065, .045, .12, j % 5 ? "#ffc073" : "#ffeed5");
        if (j % 6 === 0 && i !== -1) city.box(x + 1, y - .87, z, 1.58, 1.6 + rand(), 2.3, "#282038");
      }
    }
    city.finish(); lights.finish();
    const commuters = new T.Group();
    const headlights = batch(commuters, true);
    for (let i = 0; i < 28; i++) {
      headlights.box(32 + i * 4.5, -7.56, -138.7, .63, .25, .3, i % 3 ? "#fff7c2" : "#ff7953");
    }
    headlights.finish();
    scene.add(commuters);
    const p = student(kit); scene.add(p.root);
    p.root.position.set(-.85, 0, -1.55);
    const rim = new T.PointLight("#ff9960", 5, 6); rim.position.set(-2, 2, 0); scene.add(rim);
    const beacon = new T.Mesh(new T.SphereGeometry(.32), new T.MeshBasicMaterial({ color: "#ff5035" }));
    beacon.position.set(-9, 18, -90); scene.add(beacon);
    return {
      scene, label: "Twin Peaks · San Francisco", duration: 6.5, fov: 43, update(t, cam) {
        commuters.position.x = 1.42 * t;
        beacon.visible = t % 1.6 < .36;
        p.head.rotation.y = -.34 * Math.sin(t * .72);
        p.torso.rotation.x = .05 + .014 * Math.sin(3 * t);
        cam.position.set(-1.5 + .45 * t, 1.62 + .11 * t, 4.7 - .32 * t);
        cam.lookAt(.12, cam.filmOffset === 0 ? 1.87 : 1.59, -2); b.follow(V(0, 0, 0), cam, t);
      }
    };
  }
  return { lab, bridge, overlook };
}
