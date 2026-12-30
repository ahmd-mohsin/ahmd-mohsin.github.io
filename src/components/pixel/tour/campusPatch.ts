import * as THREE from "three";

// Full-color UC Riverside monogram for dark apparel, in the proportions of
// https://brand.ucr.edu/ucr-monogram. The embroidery follows the fabric lighting.
function riverside(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#ffb81c";
  ctx.fill(new Path2D("M46 188 L217 155 V161 L46 234 Z"));
  ctx.fillStyle = "#fff";
  ctx.fill(new Path2D("M7 39 L217 8 V156 L7 203 Z"));
  ctx.fillStyle = "#003da5";
  ctx.fill(new Path2D("M31 55 H46 V123 Q46 131 53 131 Q61 131 61 123 V55 H76 V124 Q76 143 53 143 Q31 143 31 124 Z"));
  ctx.fill(new Path2D("M119 89 V75 Q119 67 111 67 Q103 67 103 75 V123 Q103 131 111 131 Q119 131 119 123 V107 H133 V124 Q133 143 111 143 Q89 143 89 124 V73 Q89 54 111 54 Q133 54 133 73 V89 Z"));
  ctx.fill(new Path2D("M147 55 H171 Q192 55 192 74 V89 Q192 101 182 105 L195 142 H180 L169 108 H162 V142 H147 Z M162 68 V95 H170 Q178 95 178 87 V76 Q178 68 170 68 Z"), "evenodd");
}

// Simplified embroidery for the small projected size of the jackets.
function stanford(ctx: CanvasRenderingContext2D) {
  const block = new Path2D("M55 10 H169 L199 40 V84 H148 V57 H76 V99 H169 L199 129 V200 L169 230 H55 L25 200 V156 H76 V183 H148 V141 H55 L25 111 V40 Z");
  ctx.lineWidth = 17;
  ctx.strokeStyle = "#fff";
  ctx.stroke(block);
  ctx.fillStyle = "#b1040e";
  ctx.fill(block);
  const tree = new Path2D("M112 18 L88 83 L98 80 L74 119 L88 116 L58 160 L76 155 L56 178 L104 171 V214 H120 V171 L168 178 L148 155 L166 160 L136 116 L150 119 L126 80 L136 83 Z");
  ctx.lineJoin = "round";
  ctx.lineWidth = 12;
  ctx.stroke(tree);
  ctx.fillStyle = "#006241";
  ctx.fill(tree);
}

function oklahoma(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#a20e2b";
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 13;
  const ou = new Path2D("M20 36 L45 11 H119 L144 36 V131 L119 156 H45 L20 131 Z M56 44 V123 H108 V44 Z M80 82 H94 V203 L119 228 H185 L210 203 V82 H222 V52 H158 V82 H174 V195 H130 V82 H142 V52 H80 Z");
  ctx.stroke(ou);
  ctx.fill(ou, "nonzero");
}

function lettering(ctx: CanvasRenderingContext2D, text: string, fill: string, edge: string) {
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = text === "Ole Miss" ? "italic bold 122px Georgia, serif" : "900 134px Arial, sans-serif";
  ctx.lineWidth = 13;
  ctx.lineJoin = "round";
  ctx.strokeStyle = edge;
  ctx.strokeText(text, 112, 128, 208);
  ctx.fillStyle = fill;
  ctx.fillText(text, 112, 128, 208);
}

const designs = {
  stanford, riverside, oklahoma,
  irvine: (ctx: CanvasRenderingContext2D) => lettering(ctx, "UCI", "#ffcf38", "#003563"),
  iowa: (ctx: CanvasRenderingContext2D) => lettering(ctx, "IOWA", "#ffcd00", "#111"),
  mississippi: (ctx: CanvasRenderingContext2D) => lettering(ctx, "Ole Miss", "#d0203d", "#fff"),
  oracle: (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = "#a91107";
    ctx.fillRect(0, 55, 224, 130);
    lettering(ctx, "ORACLE", "#fff", "#a91107");
  },
  sandisk: (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 55, 224, 130);
    lettering(ctx, "SanDisk", "#aa001b", "#fff");
  },
};
export type Campus = keyof typeof designs;

export function campusPatch(campus: Campus, side: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 224;
  canvas.height = 240;
  designs[campus](canvas.getContext("2d")!);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const company = campus === "oracle" || campus === "sandisk";
  // Keep fine lettering high-contrast under the orange sunset light.
  const fabric = company ? new THREE.MeshBasicMaterial({
    map, transparent: true, depthWrite: false, toneMapped: false,
  }) : new THREE.MeshLambertMaterial({
    map, transparent: true, depthWrite: false, emissiveMap: map, emissive: 0x898997,
  });
  fabric.addEventListener("dispose", () => map.dispose());
  const wide = campus !== "stanford" && campus !== "oklahoma" && campus !== "riverside";
  const back = new THREE.Mesh(new THREE.PlaneGeometry(company ? .394 : wide ? .358 : .246, company ? .32 : .258), fabric);
  back.position.set(0, company ? .394 : .312, campus === "riverside" ? -.131 : -.125);
  back.rotation.y = Math.PI;
  // Wrap a second, smaller badge around the sleeve facing the camera after the turn.
  const arc = new THREE.CylinderGeometry(.071, company ? .06 : .063, company ? .247 : .114, 12, 1, true, side * Math.PI / 2 - 1, 2);
  if (company) {
    // Run longer names down the sleeve, using the full upper arm for the text.
    const uv = arc.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 1 - uv.getY(i), uv.getX(i));
  }
  const sleeve = new THREE.Mesh(arc, fabric);
  sleeve.position.y = company ? -.138 : -.1;
  if (company) sleeve.rotation.y = side * .52;
  return { back, sleeve };
}
