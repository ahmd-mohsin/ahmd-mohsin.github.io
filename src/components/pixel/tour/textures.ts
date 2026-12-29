import * as THREE from "three";

/*
 * Procedural canvas textures for the low-poly Stanford tour. Every texture is drawn once from a seeded
 * random source, so the scenes look the same on every visit. One texture tile covers 4 metres unless a
 * comment says otherwise. Geometry UVs are set in metres / 4 by the kit helpers.
 */

type G = CanvasRenderingContext2D;

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const rgb = (c: number[]) => `rgb(${c.map((v) => Math.max(0, Math.min(255, Math.round(v)))).join(",")})`;
export const vary = (h: string, r: () => number, amt = 18) => {
  const c = hex(h);
  const k = (r() - 0.5) * 2 * amt;
  return rgb(c.map((v) => v + k + (r() - 0.5) * amt * 0.4));
};

function make(w: number, h: number, draw: (g: G, w: number, h: number) => void, opts: { srgb?: boolean; nearest?: boolean; repeat?: boolean } = {}) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  if (opts.repeat !== false) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = opts.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (opts.nearest) t.magFilter = THREE.NearestFilter;
  return t;
}

/** Adds per-pixel grain to the whole canvas. */
function grain(g: G, w: number, h: number, amt: number, r: () => number) {
  const img = g.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const k = (r() - 0.5) * amt;
    d[i] += k;
    d[i + 1] += k;
    d[i + 2] += k * 0.9;
  }
  g.putImageData(img, 0, 0);
}

/** Speckles: small blots of random colour from a palette. */
function speckle(g: G, w: number, h: number, n: number, cols: string[], size: number, r: () => number) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    const s = 1 + r() * size;
    g.fillRect(r() * w, r() * h, s, s);
  }
}

export function sandstone() {
  return make(256, 256, (g, w, h) => {
    const r = rng(11);
    g.fillStyle = "#a88a5e";
    g.fillRect(0, 0, w, h);
    const rowH = 21.333;
    for (let row = 0; row < 12; row++) {
      let x = row % 2 ? -26 : -6;
      const y = row * rowH;
      while (x < w) {
        const bw = 34 + Math.floor(r() * 30);
        const base = ["#c8a46c", "#cfae78", "#bf9a62", "#d4b582", "#c39f69", "#b99460"][Math.floor(r() * 6)];
        g.fillStyle = vary(base, r, 10);
        g.fillRect(x + 1, y + 1, bw - 2, rowH - 2);
        g.fillStyle = "rgba(255,240,210,0.18)";
        g.fillRect(x + 1, y + 1, bw - 2, 2);
        g.fillStyle = "rgba(70,45,20,0.16)";
        g.fillRect(x + 1, y + rowH - 4, bw - 2, 3);
        for (let k = 0; k < 6; k++) {
          g.fillStyle = r() < 0.5 ? "rgba(120,85,45,0.12)" : "rgba(240,220,180,0.1)";
          g.beginPath();
          g.ellipse(x + r() * bw, y + r() * rowH, 2 + r() * 6, 1 + r() * 3, 0, 0, Math.PI * 2);
          g.fill();
        }
        x += bw;
      }
    }
    grain(g, w, h, 22, r);
  });
}

/** Plain sandstone without block joints, for trim, columns and capitals. */
export function stoneSmooth() {
  return make(128, 128, (g, w, h) => {
    const r = rng(12);
    g.fillStyle = "#c7a46e";
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, 500, ["#b9955f", "#d3b27e", "#c09c66", "#ab8857"], 3, r);
    grain(g, w, h, 20, r);
  });
}

export function roofTiles() {
  return make(256, 256, (g, w, h) => {
    const r = rng(21);
    g.fillStyle = "#7a3018";
    g.fillRect(0, 0, w, h);
    const cw = 16, rh = 25.6;
    for (let row = 0; row < 10; row++) {
      for (let col = 0; col < 16; col++) {
        const x = col * cw + (row % 2 ? 0 : 0);
        const y = row * rh;
        const base = ["#b4532e", "#c0623a", "#a8482a", "#c96d40", "#9e4426", "#b85a32"][Math.floor(r() * 6)];
        const grd = g.createLinearGradient(x, 0, x + cw, 0);
        grd.addColorStop(0, "rgba(60,20,8,0.55)");
        grd.addColorStop(0.35, "rgba(255,190,140,0.18)");
        grd.addColorStop(0.6, "rgba(0,0,0,0)");
        grd.addColorStop(1, "rgba(60,20,8,0.5)");
        g.fillStyle = vary(base, r, 14);
        g.fillRect(x, y, cw, rh);
        g.fillStyle = grd;
        g.fillRect(x, y, cw, rh);
        g.fillStyle = "rgba(40,12,4,0.45)";
        g.fillRect(x, y + rh - 3, cw, 3);
        if (r() < 0.25) {
          g.fillStyle = "rgba(70,60,40,0.25)";
          g.fillRect(x + 2, y + 4, cw - 4, rh * 0.5);
        }
      }
    }
    grain(g, w, h, 26, r);
  });
}

export function grass(dry = false) {
  return make(256, 256, (g, w, h) => {
    const r = rng(dry ? 32 : 31);
    g.fillStyle = dry ? "#a87a3a" : "#4b7a2c";
    g.fillRect(0, 0, w, h);
    const cols = dry ? ["#b88a44", "#9a6c30", "#c69a52", "#8c6230", "#b0843e", "#7e5a2c"] : ["#5a8a34", "#3f6a24", "#6a9a3c", "#4a7a2a", "#7aa846", "#365e20"];
    for (let i = 0; i < 2600; i++) {
      g.strokeStyle = cols[Math.floor(r() * cols.length)];
      g.lineWidth = 1;
      const x = r() * w, y = r() * h, l = 2 + r() * 5;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (r() - 0.5) * 2, y - l);
      g.stroke();
    }
    for (let i = 0; i < 40; i++) {
      g.fillStyle = dry ? "rgba(90,60,25,0.12)" : "rgba(20,50,10,0.12)";
      g.beginPath();
      g.ellipse(r() * w, r() * h, 8 + r() * 20, 6 + r() * 14, 0, 0, Math.PI * 2);
      g.fill();
    }
    grain(g, w, h, 18, r);
  });
}

/** Lawn with mowing stripes. One tile covers 8 metres. */
export function lawn() {
  return make(256, 256, (g, w, h) => {
    const r = rng(33);
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? "#4f8030" : "#5d9038";
      g.fillRect(i * 64, 0, 64, h);
    }
    const cols = ["#5a8a34", "#3f6a24", "#6a9a3c", "#4a7a2a", "#78a644"];
    for (let i = 0; i < 2600; i++) {
      g.strokeStyle = cols[Math.floor(r() * cols.length)];
      g.globalAlpha = 0.7;
      const x = r() * w, y = r() * h;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (r() - 0.5) * 2, y - 2 - r() * 4);
      g.stroke();
    }
    g.globalAlpha = 1;
    grain(g, w, h, 16, r);
  });
}

/** Terracotta pavers in a basket weave, for plazas. */
export function pavers() {
  return make(256, 256, (g, w, h) => {
    const r = rng(41);
    g.fillStyle = "#6e4426";
    g.fillRect(0, 0, w, h);
    const s = 32;
    for (let by = 0; by < 8; by++) {
      for (let bx = 0; bx < 8; bx++) {
        const vert = (bx + by) % 2 === 0;
        for (let k = 0; k < 2; k++) {
          const base = ["#b8794a", "#a86a3e", "#c48654", "#9c5f36", "#b07246"][Math.floor(r() * 5)];
          g.fillStyle = vary(base, r, 12);
          if (vert) g.fillRect(bx * s + k * 16 + 1, by * s + 1, 14, s - 2);
          else g.fillRect(bx * s + 1, by * s + k * 16 + 1, s - 2, 14);
        }
      }
    }
    grain(g, w, h, 22, r);
  });
}

export function asphalt() {
  return make(256, 256, (g, w, h) => {
    const r = rng(51);
    g.fillStyle = "#56575a";
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, 3000, ["#4a4b4e", "#626366", "#6e6f72", "#444548", "#5c5a56"], 2, r);
    for (let i = 0; i < 18; i++) {
      g.fillStyle = "rgba(30,30,32,0.12)";
      g.beginPath();
      g.ellipse(r() * w, r() * h, 10 + r() * 30, 6 + r() * 20, r() * 3, 0, Math.PI * 2);
      g.fill();
    }
    grain(g, w, h, 14, r);
  });
}

/** Large worn stone slabs for the arcade floor. */
export function flagstone() {
  return make(256, 256, (g, w, h) => {
    const r = rng(61);
    g.fillStyle = "#3e3a34";
    g.fillRect(0, 0, w, h);
    const s = 64;
    for (let y = 0; y < 4; y++) {
      const off = y % 2 ? 32 : 0;
      for (let x = -1; x < 4; x++) {
        g.fillStyle = vary(["#77716a", "#6b655d", "#837c72", "#625c55"][Math.floor(r() * 4)], r, 10);
        g.fillRect(x * s + off + 1.5, y * s + 1.5, s - 3, s - 3);
        g.fillStyle = "rgba(255,255,255,0.05)";
        g.fillRect(x * s + off + 2, y * s + 2, s - 4, 3);
      }
    }
    speckle(g, w, h, 900, ["rgba(40,36,30,0.3)", "rgba(150,140,125,0.25)"], 3, r);
    grain(g, w, h, 18, r);
  });
}

export function woodBeams() {
  return make(128, 128, (g, w, h) => {
    const r = rng(71);
    g.fillStyle = "#2a1d14";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) {
      g.fillStyle = vary("#4a3424", r, 10);
      g.fillRect(0, i * 32 + 4, w, 20);
      g.fillStyle = "rgba(0,0,0,0.35)";
      g.fillRect(0, i * 32 + 21, w, 3);
    }
    for (let i = 0; i < 200; i++) {
      g.fillStyle = "rgba(20,12,6,0.25)";
      g.fillRect(r() * w, r() * h, 6 + r() * 20, 1);
    }
    grain(g, w, h, 14, r);
  });
}

/** Arcade ceiling: warm planks crossed by dark beams. One tile = 4 m. */
export function ceilingWood() {
  return make(128, 128, (g, w, h) => {
    const r = rng(72);
    for (let y = 0; y < h; y += 8) {
      g.fillStyle = vary(["#9a7450", "#8a6644", "#a67e58", "#94704c"][Math.floor(r() * 4)], r, 10);
      g.fillRect(0, y, w, 8);
      g.fillStyle = "rgba(40,22,10,0.35)";
      g.fillRect(0, y + 7, w, 1);
    }
    for (let x = 0; x < w; x += 32) {
      g.fillStyle = "#4a3020";
      g.fillRect(x, 0, 9, h);
      g.fillStyle = "rgba(255,220,180,0.15)";
      g.fillRect(x, 0, 2, h);
    }
    grain(g, w, h, 16, r);
  });
}

/** Canary palm trunk. U wraps around, V runs up; one tile is 2 metres of trunk. */
export function palmTrunk() {
  return make(128, 128, (g, w, h) => {
    const r = rng(81);
    g.fillStyle = "#6e5638";
    g.fillRect(0, 0, w, h);
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const x = col * 16 + (row % 2 ? 8 : 0);
        const y = row * 16;
        g.fillStyle = vary(["#7e6442", "#8a6e48", "#6a5234", "#75603e"][Math.floor(r() * 4)], r, 10);
        g.beginPath();
        g.moveTo(x, y + 8);
        g.lineTo(x + 8, y);
        g.lineTo(x + 16, y + 8);
        g.lineTo(x + 8, y + 16);
        g.closePath();
        g.fill();
        g.fillStyle = "rgba(40,28,15,0.45)";
        g.fillRect(x + 3, y + 9, 10, 2);
      }
    }
    grain(g, w, h, 20, r);
  });
}

/** Feather palm frond with alpha. U across the frond, V from base (0) to tip (1). */
export function frond(dry = false) {
  return make(128, 512, (g, w, h) => {
    const r = rng(dry ? 92 : 91);
    g.clearRect(0, 0, w, h);
    const cx = w / 2;
    for (let i = 0; i < 70; i++) {
      const v = i / 70;
      const y = h - 20 - v * (h - 30);
      const len = (w * 0.48) * Math.sin(Math.min(1, v * 1.3 + 0.12) * Math.PI) * (0.85 + r() * 0.3);
      for (const side of [-1, 1]) {
        const base = dry ? ["#8c7a3e", "#a08a48", "#7a6834"] : ["#3f7a26", "#4f8a2e", "#2f6a1e", "#5a9636", "#46802a"];
        g.strokeStyle = base[Math.floor(r() * base.length)];
        g.lineWidth = 3.2;
        g.beginPath();
        g.moveTo(cx, y);
        g.quadraticCurveTo(cx + side * len * 0.5, y - 10, cx + side * len, y - 22 - r() * 8);
        g.stroke();
      }
    }
    g.strokeStyle = dry ? "#7a6a3a" : "#6a7a34";
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(cx, h);
    g.lineTo(cx, 8);
    g.stroke();
  });
}

/** Leafy canopy colour for broadleaf trees, oaks and hedges. */
export function foliage(seed = 101, dark = false) {
  return make(256, 256, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = dark ? "#1f3e1a" : "#2f5a22";
    g.fillRect(0, 0, w, h);
    const cols = dark ? ["#2a4e22", "#183614", "#33582a", "#244a1e"] : ["#3f7a2c", "#2a5a1e", "#4f8a34", "#5c9a3c", "#36682a", "#6aa646"];
    for (let i = 0; i < 1600; i++) {
      g.fillStyle = cols[Math.floor(r() * cols.length)];
      g.beginPath();
      g.ellipse(r() * w, r() * h, 2 + r() * 5, 1.5 + r() * 3, r() * 3, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 300; i++) {
      g.fillStyle = "rgba(8,20,6,0.35)";
      g.beginPath();
      g.ellipse(r() * w, r() * h, 2 + r() * 4, 2 + r() * 3, 0, 0, Math.PI * 2);
      g.fill();
    }
    grain(g, w, h, 16, r);
  });
}

/** Light grain for cloth, skin and painted metal. Multiplies vertex colours. */
export function cloth() {
  return make(64, 64, (g, w, h) => {
    const r = rng(111);
    g.fillStyle = "#e8e8e8";
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      g.fillStyle = "rgba(0,0,0,0.05)";
      g.fillRect(0, y, w, 1);
    }
    grain(g, w, h, 34, r);
  });
}

// The gable mosaic follows the arch of the central window. The field, foliage,
// drapery and stone borders are drawn into a single texture shared by both shots.
export function mosaic() {
  return make(768, 448, (g, w, h) => {
    const r = rng(121);
    const sky = g.createLinearGradient(0, 0, 0, 270);
    sky.addColorStop(0, "#ecc580");
    sky.addColorStop(.54, "#959ab1");
    sky.addColorStop(1, "#635562");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    for (const x of [243, 280, 457, 514, 540]) {
      const y = 99 + r() * 35;
      g.strokeStyle = "#53464a";
      g.lineWidth = 6;
      g.beginPath(); g.moveTo(x + 12, 210); g.lineTo(x, y); g.stroke();
      g.strokeStyle = "#374f48";
      for (let i = -4; i <= 4; i++) {
        g.beginPath(); g.moveTo(x, y);
        g.quadraticCurveTo(x + 10 * i, y - 42 + r() * 30, x + 13 * i, y - 19 + r() * 50);
        g.stroke();
      }
    }
    const robes = ["#923f3b", "#344872", "#9d7754", "#325952", "#593953", "#ded2ae"];
    function figure(x: number, y: number, scale: number, central = false) {
      g.save(); g.translate(x, y); g.scale(scale, scale);
      const tone = central ? "#fff0cd" : robes[Math.floor(r() * robes.length)];
      g.fillStyle = "#e9c77a";
      g.beginPath(); g.arc(0, -49, 13, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#452d26";
      g.beginPath(); g.ellipse(0, -46, 9, 13, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#cf9462";
      g.beginPath(); g.ellipse(0, -47, 6, 8, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = tone;
      g.fill(new Path2D("M-10 -36 Q0 -41 11 -36 L19 24 L-19 24 Z"));
      g.fillStyle = "#3e232957";
      g.fill(new Path2D("M-7 -29 L-3 -22 L-9 24 L-15 24 Z M4 -24 L14 24 L7 24 Z"));
      g.lineWidth = 8;
      g.strokeStyle = tone;
      g.beginPath(); g.moveTo(-7, -32); g.lineTo(central ? -37 : -16, central ? -22 : -8); g.stroke();
      g.strokeStyle = central ? "#a5483c" : "#eed79c";
      g.lineWidth = central ? 6 : 3;
      g.beginPath(); g.moveTo(-11, -33); g.lineTo(12, -10); g.lineTo(13, 21); g.stroke();
      g.restore();
    }
    for (let i = -9; i <= 9; i++) {
      const x = w / 2 + i * 36;
      const y = 132 + Math.abs(i) * 12;
      if (i) figure(x, y, .84 + r() * .25);
    }
    for (let i = -8; i <= 8; i++) if (i) figure(w / 2 + i * 43, 150 + Math.abs(i) * 14, 1.06);
    figure(w / 2, 139, 1.24, true);
    for (const x of [35, 731]) {
      figure(x, 308, 1.16);
      figure(x, 404, 1.12);
    }
    function arch(x: number, y: number, radius: number) {
      for (const [extra, color] of [[12, "#644435"], [8, "#e3bd81"], [2, "#89603f"]] as const) {
        g.fillStyle = color;
        g.beginPath(); g.arc(x, y, radius + extra, Math.PI, 2 * Math.PI);
        g.lineTo(x + radius + extra, h); g.lineTo(x - radius - extra, h); g.fill();
      }
      g.fillStyle = "#e1b77c";
      for (let i = 0; i <= 30; i++) {
        const a = i * Math.PI / 30;
        g.beginPath(); g.arc(x + radius * Math.cos(a), y - radius * Math.sin(a), 3.8, 0, 2 * Math.PI); g.fill();
      }
    }
    arch(169, 304, 108); arch(599, 304, 108); arch(384, 301, 142);
    g.fillStyle = "#c3a279"; g.fillRect(65, 406, 638, 42);
    for (let i = 0; i < 23; i++) {
      g.fillStyle = "#77513e"; g.fillRect(66 + i * 28, 412, 20, 26);
      g.fillStyle = "#d2b384"; g.fillRect(69 + i * 28, 415, 14, 20);
    }
    for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) {
      g.fillStyle = r() < .5 ? "#34141e3b" : "#ffeca32b"; g.fillRect(x, y, 3.5, 3.5);
    }
    grain(g, w, h, 25, r);
  }, { repeat: false });
}

export function glowDot() {
  return make(64, 64, (g, w, h) => {
    const grd = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    grd.addColorStop(0, "rgba(255,240,200,1)");
    grd.addColorStop(0.25, "rgba(255,200,120,0.55)");
    grd.addColorStop(1, "rgba(255,170,80,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
  }, { repeat: false });
}

export function moon() {
  return make(256, 256, (g, w, h) => {
    const r = rng(131);
    const cx = w / 2, cy = h / 2, R = w * 0.38;
    const halo = g.createRadialGradient(cx, cy, R * 0.9, cx, cy, w / 2);
    halo.addColorStop(0, "rgba(220,225,240,0.35)");
    halo.addColorStop(1, "rgba(220,225,240,0)");
    g.fillStyle = halo;
    g.fillRect(0, 0, w, h);
    g.save();
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.clip();
    const base = g.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
    base.addColorStop(0, "#f4f2ea");
    base.addColorStop(1, "#c8c6be");
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 14; i++) {
      g.fillStyle = `rgba(120,120,125,${0.15 + r() * 0.2})`;
      g.beginPath();
      g.ellipse(cx + (r() - 0.5) * R * 1.5, cy + (r() - 0.5) * R * 1.5, 6 + r() * 26, 5 + r() * 22, r() * 3, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 40; i++) {
      g.strokeStyle = "rgba(90,90,95,0.25)";
      g.beginPath();
      g.arc(cx + (r() - 0.5) * R * 1.8, cy + (r() - 0.5) * R * 1.8, 2 + r() * 5, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  }, { repeat: false });
}

/** Pale stucco on the tower. The recessed windows and pilasters are geometry. */
export function hooverShaft() {
  return make(256, 256, (g, w, h) => {
    const r = rng(141);
    g.fillStyle = "#e5c5ad";
    g.fillRect(0, 0, w, h);
    speckle(g, w, h, 1300, ["#dcb8a1", "#efceb3", "#dfbfae"], 3, r);
    grain(g, w, h, 13, r);
  });
}

/** Dish lattice with alpha. U runs around the dish, V from centre to rim. */
export function dishLattice() {
  return make(512, 256, (g, w, h) => {
    const r = rng(151);
    g.clearRect(0, 0, w, h);
    g.fillStyle = "rgba(225,220,200,0.18)";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#ece6d2";
    g.lineWidth = 3;
    for (let i = 0; i <= 48; i++) {
      const x = (i / 48) * w;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, h);
      g.stroke();
    }
    for (let j = 0; j <= 10; j++) {
      const y = (j / 10) * h;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }
    g.lineWidth = 1.6;
    for (let i = 0; i < 48; i++) for (let j = 0; j < 10; j++) {
      const x = (i / 48) * w, y = (j / 10) * h, cw = w / 48, ch = h / 10;
      g.beginPath();
      if ((i + j) % 2) { g.moveTo(x, y); g.lineTo(x + cw, y + ch); } else { g.moveTo(x + cw, y); g.lineTo(x, y + ch); }
      g.stroke();
      if (r() < 0.12) {
        g.fillStyle = "rgba(230,224,206,0.55)";
        g.fillRect(x + 2, y + 2, cw - 4, ch - 4);
      }
    }
  });
}

/** Night city seen from the Dish: dark blocks, a street grid and warm lights. One tile = 400 m. Emissive. */
export function cityLights() {
  return make(1024, 1024, (g, w, h) => {
    const r = rng(161);
    g.fillStyle = "#000";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      const vertical = r() < 0.5;
      const p = r() * w;
      for (let k = 0; k < 220; k++) {
        const q = r() * w;
        g.fillStyle = r() < 0.8 ? "rgba(255,196,110,0.9)" : "rgba(255,240,220,0.9)";
        if (vertical) g.fillRect(p, q, 2, 2); else g.fillRect(q, p, 2, 2);
      }
    }
    for (let i = 0; i < 9000; i++) {
      const a = r();
      g.fillStyle = a < 0.7 ? "rgba(255,190,100,0.75)" : a < 0.92 ? "rgba(255,236,200,0.8)" : "rgba(170,200,255,0.7)";
      const s = r() < 0.9 ? 1.5 : 2.5;
      g.fillRect(r() * w, r() * h, s, s);
    }
  }, { srgb: true });
}

/** Ground colour under the city: dusky ochre fields and blocks. */
export function cityGround() {
  return make(512, 512, (g, w, h) => {
    const r = rng(171);
    g.fillStyle = "#5a4630";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = vary(["#6a5236", "#4a3a2a", "#7a6040", "#3e3428", "#5e5a44"][Math.floor(r() * 5)], r, 8);
      g.fillRect(r() * w, r() * h, 6 + r() * 26, 6 + r() * 26);
    }
    grain(g, w, h, 14, r);
  });
}

export function water() {
  return make(256, 256, (g, w, h) => {
    const r = rng(181);
    g.fillStyle = "#3d7f9e";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) {
      g.strokeStyle = r() < 0.5 ? "rgba(190,230,245,0.35)" : "rgba(20,60,80,0.3)";
      g.lineWidth = 1 + r() * 1.5;
      const x = r() * w, y = r() * h, l = 6 + r() * 16;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + l / 2, y - 2, x + l, y);
      g.stroke();
    }
  });
}

/** Simple banded cloth for picnic blankets. */
export function blanket() {
  return make(64, 64, (g, w, h) => {
    g.fillStyle = "#3a6ab0";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#e8e4dc";
    for (let i = 0; i < 8; i += 2) {
      g.fillRect(i * 8, 0, 6, h);
      g.fillRect(0, i * 8, w, 6);
    }
  });
}
