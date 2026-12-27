import * as THREE from "three";
import { createKit } from "./kit";
import { SHOTS, Shot } from "./shots";

/*
 * Runs the tour: one WebGL renderer, a shared camera, and six shots that play in a loop with a short dip
 * to black between them. Shots are built lazily, the first one at once and the rest when the browser is
 * idle. Renders at up to 30 frames per second and stops while hidden.
 */

export interface TourOptions {
  onLabel?: (label: string) => void;
  onFade?: (alpha: number) => void;
  /** Render one frame of one shot and stop (for previews and reduced motion). */
  still?: { shot: number; t: number };
}

export function createTour(canvas: HTMLCanvasElement, o: TourOptions = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.25));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const kit = createKit();
  const cam = new THREE.PerspectiveCamera(45, 2, 0.15, 5000);
  const built: (Shot | undefined)[] = [];
  const get = (i: number) => {
    if (!built[i]) {
      built[i] = SHOTS[i](kit);
      built[i]!.scene.traverse((x) => {
        const l = x as THREE.DirectionalLight;
        if (l.isDirectionalLight && small) l.shadow.mapSize.set(1024, 1024);
      });
    }
    return built[i]!;
  };
  let W = 1, H = 1;

  function frame(i: number, t: number) {
    const s = get(i);
    const aspect = W / H;
    const hmax = 98;
    const vfromH = (2 * Math.atan(Math.tan((hmax * Math.PI) / 360) / aspect) * 180) / Math.PI;
    cam.fov = Math.min(s.fov, Math.max(30, vfromH));
    cam.aspect = aspect;
    // On wide layouts the name card sits on the left, so the subject moves right.
    const shift = W > 640 ? Math.min(1, Math.max(0, (aspect - 1.5) / 1.3)) * 0.15 : 0;
    cam.filmOffset = -shift * aspect * 2 * Math.tan((cam.fov * Math.PI) / 360) * cam.getFilmWidth();
    cam.updateProjectionMatrix();
    s.update(t, cam);
    renderer.render(s.scene, cam);
  }

  function resize() {
    const r = canvas.parentElement!.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    renderer.setSize(W, H, false);
  }
  resize();

  const total = SHOTS.reduce((a, _, i) => a + (i === 0 ? 6.5 : 6.5), 0);
  let raf = 0, running = false, visible = true, last = 0, clock = 0, prevT = performance.now(), label = "";
  const durations = SHOTS.map(() => 6.5);

  function locate(time: number) {
    let tt = time % total;
    for (let i = 0; i < durations.length; i++) {
      if (tt < durations[i]) return { i, t: tt };
      tt -= durations[i];
    }
    return { i: 0, t: 0 };
  }

  function tick(now: number) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.1, (now - prevT) / 1000);
    prevT = now;
    clock += dt;
    if (now - last < 1000 / 31) return;
    last = now;
    const { i, t } = locate(clock);
    const s = get(i);
    if (s.label !== label) { label = s.label; o.onLabel?.(label); }
    const d = durations[i];
    const fade = t < 0.35 ? 1 - t / 0.35 : t > d - 0.3 ? (t - (d - 0.3)) / 0.3 : 0;
    o.onFade?.(Math.max(0, Math.min(1, fade)));
    frame(i, t);
  }

  function start() {
    if (running || !visible || o.still) return;
    running = true;
    prevT = performance.now();
    raf = requestAnimationFrame(tick);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  // Build the rest of the shots in idle time so cuts do not stall.
  let idle = 0;
  const ric: (cb: () => void) => number = (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback ?? ((cb) => window.setTimeout(cb, 120));
  function warm(k: number) {
    if (k >= SHOTS.length) return;
    idle = ric(() => {
      get(k);
      renderer.compile(get(k).scene, cam);
      warm(k + 1);
    });
  }

  if (o.still) {
    const s = get(o.still.shot);
    o.onLabel?.(s.label);
    frame(o.still.shot, o.still.t);
  } else {
    o.onLabel?.(get(0).label);
    frame(0, 0);
    warm(1);
    start();
  }

  return {
    setVisible(v: boolean) { visible = v; if (v) start(); else stop(); },
    resize() { resize(); if (o.still) frame(o.still.shot, o.still.t); },
    renderAt(i: number, t: number) { frame(i, t); },
    dispose() {
      stop();
      const cic = (window as unknown as { cancelIdleCallback?: (n: number) => void }).cancelIdleCallback;
      if (cic) cic(idle); else clearTimeout(idle);
      const seen = new Set<THREE.BufferGeometry>();
      built.forEach((s) => s?.scene.traverse((x) => {
        const m = x as THREE.Mesh;
        if (m.geometry && !seen.has(m.geometry)) { seen.add(m.geometry); m.geometry.dispose(); }
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (mat && !Array.isArray(mat)) mat.dispose();
        const l = x as THREE.DirectionalLight;
        if (l.shadow && l.shadow.map) l.shadow.map.dispose();
      }));
      kit.dispose();
      renderer.dispose();
    },
  };
}

export type Tour = ReturnType<typeof createTour>;
