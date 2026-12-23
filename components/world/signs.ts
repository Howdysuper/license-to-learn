// components/world/signs.ts: U.S. road signs as real objects. Thick aluminum plates with rounded corners, printed faces, steel
// posts, and sheeting that sends light back the way the real material does. Shapes keep the site's meaning.
import { ExtrudeGeometry, Group, InstancedMesh, Mesh, MeshStandardMaterial, PlaneGeometry, ShapeGeometry, type Shape, type Texture } from "three";
import { block, kit, picture, place, plain, rect, rounded, roundRect, steel, tube, write, type Colors, type Pen } from "./parts";

export type Face = Mesh<ShapeGeometry | PlaneGeometry, MeshStandardMaterial>;
export type Plate = Group & { face: Face; /** 0 = the paint alone, 1 = shining your light back at you. */ shine: (n: number) => void; /** Paints new words on the same metal. */ repaint: (draw: (pen: Pen) => void) => void };

const octagon = (r: number) => Array.from({ length: 8 }, (_, i): [number, number] => [r * Math.cos((Math.PI / 8) * (2 * i + 1)), r * Math.sin((Math.PI / 8) * (2 * i + 1))]);
const diamond = (r: number): [number, number][] => [[0, -r], [r, 0], [0, r], [-r, 0]];
export const OUTLINE = {
  octagon: (size: number) => rounded(octagon(size / 2 / Math.cos(Math.PI / 8)), size * 0.02),
  diamond: (size: number) => rounded(diamond(size / 2), size * 0.06),
  rectangle: (w: number, h = w * 0.62) => rect(w, h, Math.min(w, h) * 0.09),
  pennant: (size: number) => rounded([[-size / 2, size * 0.36], [-size / 2, -size * 0.36], [size / 2, 0]], size * 0.03),
};

/** One plate: printed front, gray back, softened edge. `draw` paints in a w by h box, in the plate's own units times 100. */
export function plate(shape: Shape, w: number, h: number, draw: (pen: Pen) => void, { sharp = 5, thick = 0.035 } = {}): Plate {
  const flat = new ShapeGeometry(shape, 10), at = flat.attributes.position, uv = flat.attributes.uv;
  for (let i = 0; i < at.count; i++) uv.setXY(i, at.getX(i) / w + 0.5, at.getY(i) / h + 0.5);
  const map = picture(w * 100, h * 100, (pen) => { pen.lineJoin = "round"; draw(pen); }, sharp);
  const face: Face = new Mesh(flat, new MeshStandardMaterial({ map, emissiveMap: map, emissive: "#ffffff", emissiveIntensity: 0.1, roughness: 0.48, metalness: 0, envMapIntensity: 0.7 }));
  const back = new Mesh(new ExtrudeGeometry(shape, { depth: thick, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 10 }), new MeshStandardMaterial({ color: "#a2a8b0", roughness: 0.38, metalness: 0.75 }));
  back.position.z = -thick - 0.012;
  back.castShadow = back.receiveShadow = face.receiveShadow = true;
  return Object.assign(new Group().add(back, face), { face, shine(n: number) { face.material.emissiveIntensity = 0.1 + n * 1.15; }, repaint(next: (pen: Pen) => void) { next((map.image as HTMLCanvasElement).getContext("2d")!); map.needsUpdate = true; } });
}
/** A border just inside the edge, like every real sign has. */
const border = (pen: Pen, points: [number, number][], w: number, h: number, color: string, line: number, r = 6) => {
  pen.beginPath();
  points.forEach(([x, y], i) => {
    const [ax, ay] = points[(i + points.length - 1) % points.length];
    const mx = (ax + x) / 2, my = (ay + y) / 2;
    if (!i) pen.moveTo(w / 2 + mx, h / 2 - my);
    const [bx, by] = points[(i + 1) % points.length];
    pen.arcTo(w / 2 + x, h / 2 - y, w / 2 + (x + bx) / 2, h / 2 - (y + by) / 2, r);
  });
  pen.closePath();
  pen.strokeStyle = color;
  pen.lineWidth = line;
  pen.stroke();
};
const fill = (pen: Pen, w: number, h: number, color: string) => { pen.fillStyle = color; pen.fillRect(0, 0, w, h); };
/** Real sign sheeting has a faint honeycomb. You only see it up close. */
function sheeting(pen: Pen, w: number, h: number) {
  pen.strokeStyle = "rgba(255,255,255,0.05)";
  pen.lineWidth = 0.35;
  pen.beginPath();
  for (let y = 0, k = 0; y < h + 6; y += 5.2, k++) for (let x = k % 2 ? 3 : 0; x < w + 6; x += 6) { pen.moveTo(x, y); pen.lineTo(x + 3, y + 1.7); pen.lineTo(x + 3, y + 5.2); }
  pen.stroke();
}
const lines = (pen: Pen, words: string[], x: number, y: number, width: number, max: number, color: string) => {
  pen.fillStyle = color;
  const size = Math.min(...words.map((t) => { pen.font = "900 100px " + pen.font.split("px ")[1]; return write(pen, t, -9999, -9999, width, max); }));
  words.forEach((t, i) => write(pen, t, x, y + (i - (words.length - 1) / 2) * size * 1.04, 1e4, size));
};

export function stopSign(c: Colors, words: string[], size = 2.4) {
  const u = size * 100;
  return plate(OUTLINE.octagon(size), size, size, (pen) => { fill(pen, u, u, c.red); sheeting(pen, u, u); border(pen, octagon((u / 2 / Math.cos(Math.PI / 8)) * 0.93), u, u, c.white, u * 0.022, 4); lines(pen, words, u / 2, u / 2, u * 0.76, u * (words.length > 1 ? 0.24 : 0.36), c.white); });
}
export function warning(c: Colors, words: string[], size = 3) {
  const u = size * 100;
  return plate(OUTLINE.diamond(size), size, size, (pen) => { fill(pen, u, u, c.yellow); sheeting(pen, u, u); border(pen, diamond(u * 0.448), u, u, c.asphalt, u * 0.016, u * 0.05); lines(pen, words, u / 2, u / 2, u * (words.length > 2 ? 0.5 : 0.62), u * 0.17, c.asphalt); });
}
export type Guide = { w: number; h: number; fill: string; ink?: string; tab?: string; top?: string; words: string[]; foot?: string; arrow?: "down" | "right"; plainWords?: boolean };
/** A big highway guide sign: white border, large words, and an exit tab on top when it has one. */
export function guide(c: Colors, g: Guide): Plate {
  const ink = g.ink ?? c.white, W = g.w * 100, H = g.h * 100;
  const sign = plate(rect(g.w, g.h, 0.16), g.w, g.h, (pen) => {
    fill(pen, W, H, g.fill);
    sheeting(pen, W, H);
    pen.strokeStyle = ink; pen.lineWidth = 5;
    roundRect(pen, 7, 7, W - 14, H - 14, 12); pen.stroke();
    let y = H * 0.5;
    if (g.top) { pen.fillStyle = ink; write(pen, g.top, W / 2, H * 0.2, W * 0.8, H * 0.16); y = H * 0.56; }
    if (g.foot) y -= H * 0.1;
    if (g.arrow === "down") y -= H * 0.12;
    const box = g.arrow === "right" ? W * 0.7 : W * 0.86;
    lines(pen, g.words, g.arrow === "right" ? W * 0.42 : W / 2, y, box, (H * (g.top || g.foot || g.arrow === "down" ? 0.42 : 0.6)) / g.words.length, ink);
    if (g.foot) { pen.fillStyle = ink; write(pen, g.foot, W / 2, H * 0.84, W * 0.8, H * 0.15); }
    pen.fillStyle = ink;
    if (g.arrow === "down") arrow(pen, W / 2, H * 0.82, H * 0.13, Math.PI / 2);
    if (g.arrow === "right") arrow(pen, W * 0.86, H * 0.5, H * 0.2, -Math.PI / 4);
  }, { sharp: 2.6, thick: 0.06 });
  if (g.tab) {
    const tw = Math.min(g.w * 0.46, 2), th = 0.52;
    const tab = plate(rect(tw, th, 0.08), tw, th, (pen) => { fill(pen, tw * 100, th * 100, g.fill); pen.strokeStyle = ink; pen.lineWidth = 3.5; roundRect(pen, 4, 4, tw * 100 - 8, th * 100 - 8, 7); pen.stroke(); pen.fillStyle = ink; write(pen, g.tab!, tw * 50, th * 50, tw * 78, th * 56); }, { sharp: 4, thick: 0.05 });
    tab.position.set(g.w / 2 - tw / 2 - 0.1, g.h / 2 + th / 2 + 0.02, 0);
    sign.add(tab);
    const both = sign.shine;
    sign.shine = (n) => { both(n); tab.shine(n); };
  }
  return sign;
}
function arrow(pen: Pen, x: number, y: number, r: number, turn: number) {
  pen.save(); pen.translate(x, y); pen.rotate(turn);
  pen.beginPath();
  for (const [px, py] of [[1, 0], [0.12, -0.78], [0.12, -0.26], [-1, -0.26], [-1, 0.26], [0.12, 0.26], [0.12, 0.78]]) pen.lineTo(px * r, py * r);
  pen.closePath(); pen.fill(); pen.restore();
}
/** The red and blue shield used for labs. */
export function shield(c: Colors, words: string[], size = 3) {
  const u = size * 100, half: [number, number][] = [[0.0, 0.40], [0.24, 0.46], [0.42, 0.37], [0.45, 0.1], [0.33, -0.2], [0.0, -0.47]];
  const full = [...half, ...half.slice(1, -1).reverse().map(([x, y]): [number, number] => [-x, y])];
  const shape = rounded(full.map(([x, y]) => [x * size, y * size]), size * 0.09);
  return plate(shape, size, size, (pen) => {
    fill(pen, u, u, c.white);
    const path = (k: number) => { pen.beginPath(); full.forEach(([x, y], i) => { const [bx, by] = full[(i + 1) % full.length], [ax, ay] = full[(i + full.length - 1) % full.length]; if (!i) pen.moveTo(u / 2 + ((ax + x) / 2) * u * k, u / 2 - ((ay + y) / 2) * u * k); pen.arcTo(u / 2 + x * u * k, u / 2 - y * u * k, u / 2 + ((x + bx) / 2) * u * k, u / 2 - ((y + by) / 2) * u * k, u * 0.08); }); pen.closePath(); };
    pen.save(); path(0.9); pen.clip();
    fill(pen, u, u, c.blue); sheeting(pen, u, u);
    pen.fillStyle = c.red; pen.fillRect(0, 0, u, u * 0.31);
    pen.fillStyle = c.white; pen.fillRect(0, u * 0.31, u, u * 0.022);
    pen.restore();
    pen.fillStyle = c.white; write(pen, "TRAIN IT", u / 2, u * 0.225, u * 0.5, u * 0.1);
    lines(pen, words, u / 2, u * 0.53, u * 0.62, u * 0.2, c.white);
  });
}
export function pennant(c: Colors, words: string[], size = 3.2) {
  const u = size * 100;
  return plate(OUTLINE.pennant(size), size, size, (pen) => { fill(pen, u, u, c.yellow); sheeting(pen, u, u); border(pen, [[-0.45 * u, 0.3 * u], [-0.45 * u, -0.3 * u], [0.4 * u, 0]], u, u, c.asphalt, u * 0.016, u * 0.03); lines(pen, words, u * 0.33, u / 2, u * 0.42, u * 0.15, c.asphalt); });
}

// ── What holds signs up ──
/** Perforated U-channel post for small signs. */
export function post(height: number, x = 0) {
  const k = kit();
  k.add(plain(0.085, height, 0.014), "#8f959d", place(x, height / 2, -0.075)).add(plain(0.014, height, 0.05), "#9aa0a8", place(x - 0.04, height / 2, -0.09)).add(plain(0.014, height, 0.05), "#80868e", place(x + 0.04, height / 2, -0.09));
  return k.mesh(steel({ roughness: 0.5 }));
}
/** Two heavy steel legs with braces, for large guide signs. */
export function legs(width: number, height: number) {
  const k = kit();
  for (const s of [-1, 1]) k.add(plain(0.2, height, 0.06), "#8d939b", place((s * width) / 2, height / 2, -0.2)).add(plain(0.05, height, 0.22), "#9aa0a8", place((s * width) / 2, height / 2, -0.24)).add(plain(0.5, 0.16, 0.5), "#b9b6ae", place((s * width) / 2, 0.06, -0.22));
  return k.mesh(steel({ roughness: 0.55 }));
}
/** The steel frame over the highway: two legs and an open truss. */
export function gantry(width: number, height: number) {
  const k = kit(), bar = (r: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, tone = "#9ba1a9") => {
    const dx = bx - ax, dy = by - ay, dz = bz - az, long = Math.hypot(dx, dy, dz);
    k.add(tube(r, long, 8).rotateX(Math.PI / 2), tone, place((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, Math.atan2(dx, dz), -Math.asin(dy / long)));
  };
  const w = width / 2, top = height + 0.62, low = height - 0.62, d = 0.55;
  for (const s of [-1, 1]) { for (const z of [-d, d]) bar(0.15, s * w, 0, z, s * w, top + 0.1, z); for (let y = 1; y < height; y += 1.7) bar(0.05, s * w, y, y % 3.4 < 1.7 ? -d : d, s * w, y + 1.7 > top ? top : y + 1.7, y % 3.4 < 1.7 ? d : -d); k.add(plain(0.9, 0.5, 2.1), "#c3c0b8", place(s * w, 0.1, 0)); }
  for (const y of [low, top]) for (const z of [-d, d]) bar(0.075, -w, y, z, w, y, z);
  const n = Math.round(width / 1.25);
  for (let i = 0; i < n; i++) { const a = -w + (i * width) / n, b = -w + ((i + 1) * width) / n, up = i % 2 === 0; for (const z of [-d, d]) bar(0.038, a, up ? low : top, z, b, up ? top : low, z, "#8a9098"); bar(0.03, a, top, -d, a, top, d); bar(0.03, a, low, up ? -d : d, b, low, up ? d : -d); }
  return k.mesh(steel({ roughness: 0.48 }));
}
/** An amber dot-matrix message board. `say` repaints it. */
export function board(w: number, h: number) {
  const map = picture(w * 100, h * 100, () => {}, 2.4), pen = (map.image as HTMLCanvasElement).getContext("2d")!;
  const group = new Group(), k = kit();
  k.add(block(w + 0.36, h + 0.34, 0.42, 0.05), "#1b1d22", place(0, 0, -0.24)).add(plain(w + 0.5, 0.07, 0.3), "#24272d", place(0, h / 2 + 0.2, -0.02));
  const box = k.mesh(steel({ roughness: 0.6, metalness: 0.4 }));
  const screen = new Mesh(new PlaneGeometry(w, h), new MeshStandardMaterial({ color: "#050505", emissiveMap: map, emissive: "#ffffff", emissiveIntensity: 2.3, roughness: 0.3 }));
  screen.position.z = 0.0;
  group.add(box, screen);
  const small = Object.assign(document.createElement("canvas"), { width: 1, height: 1 });
  return Object.assign(group, {
    screen,
    say(rows: { text: string; color?: string }[], caret = false) {
      // The words are drawn tiny, then every pixel becomes one round light.
      const across = Math.round(w * 13), down = Math.round(h * 13), dot = (w * 100) / across;
      small.width = across; small.height = down;
      const p = small.getContext("2d", { willReadFrequently: true })!, row = down / rows.length;
      p.clearRect(0, 0, across, down);
      p.textBaseline = "alphabetic";
      rows.forEach((r, i) => { p.fillStyle = "#fff"; const size = write(p, r.text, across / 2 - (caret && i === rows.length - 1 ? 2 : 0), row * (i + 0.5) + (i ? -0.6 : 0.6), across * 0.92, row * 0.84); if (caret && i === rows.length - 1) { const wide = p.measureText(r.text).width; p.fillRect(across / 2 + wide / 2, row * (i + 0.5) - size * 0.34, 3, size * 0.7); } });
      const on = p.getImageData(0, 0, across, down).data;
      pen.setTransform(2.4, 0, 0, 2.4, 0, 0);
      pen.fillStyle = "#060605"; pen.fillRect(0, 0, w * 100, h * 100);
      for (let y = 0; y < down; y++) { const tone = rows[Math.min(rows.length - 1, Math.floor(y / row))].color ?? "#ffb21e"; for (let x = 0; x < across; x++) { const a = on[(y * across + x) * 4 + 3]; pen.fillStyle = a > 100 ? tone : "#17130a"; pen.globalAlpha = a > 100 ? Math.min(1, a / 190) : 1; pen.beginPath(); pen.arc((x + 0.5) * dot, (y + 0.5) * dot, dot * (a > 100 ? 0.43 : 0.3), 0, 7); pen.fill(); } }
      pen.globalAlpha = 1;
      map.needsUpdate = true;
    },
  });
}
export type Board = ReturnType<typeof board>;
export type { InstancedMesh, Texture };
