/** Small, editable SVG concept illustrations. These are not experimental plots. */
import { mkdir, writeFile } from "node:fs/promises";

const out = new URL("../../public/publications/", import.meta.url);
await mkdir(out, { recursive: true });
const C = { ink: "#3d644b", line: "#9dad98", pale: "#e6eddf", gold: "#eee2c8", blue: "#e2e9ed", paper: "#fbfaf5" };
const rect = (x, y, w, h, fill = C.paper, r = 8, stroke = C.line) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const text = (x, y, s, size = 21, color = C.ink) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia,serif" font-size="${size}" fill="${color}">${s}</text>`;
const circle = (x, y, r, fill = C.pale, stroke = C.ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const path = (d, color = C.line, width = 2, dashed = false, arrow = false) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dashed ? ' stroke-dasharray="5 7"' : ""}${arrow ? ' marker-end="url(#arrow)"' : ""}/>`;
const line = (x1, y1, x2, y2, color = C.line, arrow = false, dashed = false) => path(`M${x1} ${y1} L${x2} ${y2}`, color, 2, dashed, arrow);
const label = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial,sans-serif" font-size="15" letter-spacing="1.4" fill="#657066">${s.toUpperCase()}</text>`;
const check = (x, y) => path(`M${x - 9} ${y} l6 6 13 -14`, C.ink, 3);
const person = (x, y, color = C.pale) => circle(x, y, 25, color) + circle(x, y - 5, 6, C.ink, C.ink) + path(`M${x - 12} ${y + 12} Q${x} ${y - 2} ${x + 12} ${y + 12}`, C.ink, 3);
const arrow = (x1, y1, x2, y2) => line(x1, y1, x2, y2, C.ink, true);
const code = (x, y, w = 115, h = 120) => rect(x, y, w, h, "#fffdf8") + circle(x + 15, y + 16, 3, C.line, C.line) + circle(x + 27, y + 16, 3, C.gold, C.line) + [0, 1, 2, 3].map((j) => line(x + 17 + (j % 2) * 9, y + 42 + j * 17, x + w - 19 - (j % 3) * 12, y + 42 + j * 17, j === 1 ? C.ink : C.line)).join("");

const drawings = {};

drawings["active-alignment"] = [
  label(300, 55, "Ask a better question"),
  ...[0, 1, 2].map((i) => rect(62, 102 + i * 59, 154, 44, i === 1 ? C.pale : C.paper) + text(139, 131 + i * 59, ["a ≻ b", "b ? c", "c ≻ a"][i], 23)),
  arrow(231, 182, 279, 182), person(320, 182, C.gold),
  arrow(360, 182, 409, 182), circle(464, 182, 43, C.pale),
  path("M435 197 Q446 193 453 169 Q465 140 474 174 Q480 195 492 197", C.ink, 2.5),
  path("M464 239 V286 H139 V267", C.line, 2, false, true),
  label(139, 327, "comparisons"), label(320, 327, "feedback"), label(464, 327, "belief"),
].join("");

drawings.coverage = [
  label(300, 54, "Preserve the paths"),
  rect(395, 85, 125, 242, C.pale, 16, "#d5dfcc"),
  ...[115, 200, 285].map((y) => path(`M110 200 C220 200 235 ${y} 300 ${y} H447`, C.ink, 3) + circle(300, y, 9, C.paper) + circle(456, y, 16, C.paper) + check(456, y)),
  circle(110, 200, 24, C.gold),
  label(110, 255, "policy"), label(300, 353, "alternative reasoning paths"),
  text(456, 65, "support floor", 19),
].join("");

drawings["reliable-code"] = [
  label(300, 56, "Write · check · revise"),
  code(68, 125, 115, 124), arrow(197, 187, 247, 187),
  circle(300, 187, 43, C.pale), text(300, 197, "&lt;/&gt;", 30),
  arrow(352, 187, 401, 187), circle(462, 187, 36, C.gold), check(462, 187),
  path("M462 232 V289 H300 V239", C.line, 2, false, true),
  text(382, 320, "feedback", 21), label(125, 103, "task"), label(300, 103, "agent"), label(462, 103, "tests"),
].join("");

drawings["lore-kv"] = [
  label(300, 56, "Make room for what matters"),
  ...Array.from({ length: 7 }, (_, i) => rect(58 + i * 70, 105, 56, 55, [0, 3, 5].includes(i) ? C.pale : C.paper, 5) + text(86 + i * 70, 140, `k${i + 1}`, 21)),
  path("M300 179 V217 H442", C.ink, 2, false, true),
  path("M300 217 H160", C.line, 2, true, true),
  text(445, 247, "look ahead", 22), text(160, 247, "perturb", 22),
  ...[0, 3, 5].map((i, j) => rect(188 + j * 78, 287, 58, 53, C.pale, 5) + text(217 + j * 78, 321, `k${i + 1}`, 21)),
  label(300, 374, "selected cache"),
].join("");

drawings.matraix = [
  label(300, 52, "A world of perspectives"),
  circle(300, 212, 68, C.pale),
  `<ellipse cx="300" cy="212" rx="29" ry="68" fill="none" stroke="${C.line}" stroke-width="2"/>`,
  `<ellipse cx="300" cy="212" rx="68" ry="26" fill="none" stroke="${C.line}" stroke-width="2"/>`,
  line(232, 212, 368, 212),
  ...[[146, 126], [300, 100], [454, 126], [458, 287], [300, 335], [142, 287]].map(([x, y], i) => {
    const dx = x - 300, dy = y - 212, len = Math.hypot(dx, dy);
    return line(300 + dx * 75 / len, 212 + dy * 75 / len, x - dx * 31 / len, y - dy * 31 / len, C.line, false, true) + person(x, y, [C.gold, C.blue, C.pale][i % 3]);
  }),
].join("");

drawings.microverse = [
  label(300, 55, "Identity through time"),
  line(90, 280, 515, 280, C.line, true),
  ...[0, 1, 2].map((i) => {
    const x = 130 + 170 * i;
    return circle(x, 280, 5, C.ink) + line(x, 243, x, 268, C.line, false, true) + rect(x - 62, 112, 124, 120, [C.paper, C.pale, C.blue][i]) + person(x, 151, [C.pale, C.gold, C.pale][i]) + text(x, 209, ["I am…", "I value…", "I choose…"][i], 19) + text(x, 320, ["t₁", "t₂", "t₃"][i], 25);
  }),
  arrow(204, 172, 220, 172), arrow(374, 172, 390, 172),
].join("");

drawings.personaeval = [
  label(300, 54, "Many users · one experience"),
  ...[100, 200, 300].map((y, i) => person(113, y, [C.pale, C.gold, C.blue][i]) + path(`M150 ${y} H185 Q205 ${y} 205 200 H257`, C.line, 2, false, true)),
  rect(271, 113, 245, 177, "#fffdf8"), line(271, 145, 516, 145), circle(289, 129, 3, C.line, C.line), circle(301, 129, 3, C.line, C.line),
  rect(293, 168, 67, 100, C.pale, 5), line(377, 181, 490, 181), line(377, 201, 472, 201), rect(377, 226, 83, 27, C.gold, 5),
  label(395, 330, "interactive application"),
].join("");

drawings.agentpersonabench = [
  label(300, 54, "Persona in · behaviour out"),
  rect(52, 104, 136, 196, "#fffdf8"), person(120, 152, C.gold), line(78, 204, 162, 204), line(78, 226, 150, 226), line(78, 248, 156, 248), line(78, 270, 138, 270),
  arrow(201, 202, 250, 202),
  circle(300, 202, 43, C.pale), text(300, 210, "agent", 20),
  arrow(352, 202, 401, 202),
  rect(414, 104, 136, 196, "#fffdf8"),
  ...[0, 1, 2, 3].map((i) => line(432, 136 + i * 44, 500 - (i % 2) * 14, 136 + i * 44, i === 2 ? C.gold : C.line) + (i === 2 ? path(`M${520} ${130 + i * 44} l12 12 M${532} ${130 + i * 44} l-12 12`, "#b5653d", 3) : check(526, 136 + i * 44))),
  label(120, 335, "persona"), label(300, 335, "simulated user"), label(482, 335, "actions"),
].join("");

drawings["causal-priors"] = [
  label(300, 53, "Evidence meets meaning"),
  path("M145 141 L251 200", C.ink, 2, false, true), line(145, 252, 251, 204, C.line, false, true),
  path("M284 201 L395 141", C.ink, 2, false, true), line(284, 201, 395, 252, C.line, false, true),
  ...[[127, 129, "X"], [127, 267, "Y"], [270, 201, "Z"], [414, 129, "U"], [414, 267, "V"]].map(([x, y, s]) => circle(x, y, 25, s === "Z" ? C.pale : C.paper) + text(x, Number(y) + 7, s, 22)),
  rect(212, 306, 145, 41, C.gold), text(285, 333, "semantic prior", 20), path("M285 296 V237", C.ink, 2, true, true),
].join("");

drawings["medical-prompts"] = [
  label(300, 55, "A question of robustness"),
  ...[0, 1, 2].map((i) => rect(65 + i * 14, 117 + i * 18, 134, 125, [C.blue, C.gold, C.paper][i]) + (i === 2 ? line(109, 189, 192, 189) + line(109, 209, 179, 209) + line(109, 229, 186, 229) : "")),
  arrow(244, 203, 296, 203),
  rect(315, 133, 196, 139, C.pale),
  rect(394, 161, 33, 82, "#fffdf8", 4, "#fffdf8"), rect(370, 185, 81, 33, "#fffdf8", 4, "#fffdf8"),
  label(162, 315, "prompt variants"), label(413, 315, "benchmark"),
].join("");

drawings["gnn-sdp"] = [
  label(300, 55, "Structure makes space"),
  ...[[93, 160, 155, 120], [93, 160, 160, 222], [155, 120, 223, 165], [223, 165, 160, 222], [93, 160, 223, 165], [160, 222, 116, 277], [223, 165, 228, 270], [160, 222, 228, 270]].map(([x, y, x2, y2]) => line(x, y, x2, y2)),
  ...[[93, 160], [155, 120], [223, 165], [160, 222], [116, 277], [228, 270]].map(([x, y], i) => circle(x, y, 12, i % 2 ? C.pale : C.gold)),
  arrow(263, 200, 313, 200),
  rect(337, 133, 40, 137, C.pale, 3), rect(405, 133, 126, 40, C.gold, 3),
  text(390, 163, "×", 24),
  label(161, 330, "graph"), label(435, 330, "low-rank factors"),
].join("");

drawings.pyramidtabnet = [
  label(300, 55, "From page to structure"),
  rect(54, 116, 128, 170, "#fffdf8", 4), line(73, 139, 147, 139), line(73, 151, 159, 151),
  rect(73, 174, 89, 82, C.pale, 1), ...[1, 2].map((i) => line(73 + i * 30, 174, 73 + i * 30, 256)), ...[1, 2, 3].map((i) => line(73, 174 + i * 20, 162, 174 + i * 20)),
  arrow(197, 201, 231, 201),
  ...[0, 1, 2].map((i) => rect(267 - i * 14, 129 + i * 49, 58 + i * 28, 36, [C.blue, C.pale, C.gold][i], 3)),
  arrow(364, 201, 398, 201),
  ...Array.from({ length: 12 }, (_, i) => rect(420 + (i % 3) * 37, 130 + Math.floor(i / 3) * 39, 31, 32, i < 3 ? C.pale : C.paper, 2)),
  label(118, 330, "document"), label(296, 330, "pyramid"), label(472, 330, "table"),
].join("");

for (const [id, body] of Object.entries(drawings)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><title>${id.replaceAll("-", " ")} — concept illustration</title><defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1 L9 5 L1 9" fill="none" stroke="${C.ink}" stroke-width="1.5"/></marker></defs><rect width="600" height="400" fill="${C.paper}"/>${body}</svg>`;
  await writeFile(new URL(id + ".svg", out), svg + "\n");
  console.log("Drew " + id);
}
