// components/world/parts.ts: small tools every 3D file shares: the site's colors, painted pictures, rounded shapes, and a
// "kit" that glues hundreds of small pieces into one, so the graphics chip draws them all at once.
import { BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, Matrix4, Mesh, MeshStandardMaterial, Shape, SRGBColorSpace, Vector2, type Material } from "three";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const names = { asphalt: "--asphalt", asphalt2: "--asphalt-2", asphalt3: "--asphalt-3", green: "--guide-green", yellow: "--bus-yellow", blue: "--route-blue", red: "--stop-red", brown: "--sign-brown", white: "--white-sign", gray: "--lane-gray", soft: "--on-dark-soft", gold: "--sign-gold" } as const;
export type ColorName = keyof typeof names;
export type Colors = Record<ColorName, string>;
export const colors = () => Object.fromEntries(Object.entries(names).map(([k, v]) => [k, css(v)])) as Colors;
export const displayFont = () => css("--font-overpass");
/** Signs are painted on a small canvas, so the font has to be loaded first. */
export const loadFont = () => document.fonts.load(`900 40px ${displayFont()}`, "RULES");

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 before a, 1 after b, and a smooth climb in between. */
export const between = (x: number, a: number, b: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Moves toward a target at the same pace on fast and slow screens. */
export const ease = (from: number, to: number, speed: number, seconds: number) => mix(from, to, 1 - Math.exp(-speed * seconds));
/** Random numbers that come out the same on every visit. */
export function dice(seed: number) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = (x: number, y: number) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
/** Smooth bumps, 0 to 1: the base of hills and color patches. */
export function bumps(x: number, y: number) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}
export const layers = (x: number, y: number) => bumps(x, y) * 0.55 + bumps(x * 2.1 + 5, y * 2.1) * 0.28 + bumps(x * 4.3, y * 4.3 + 9) * 0.17;

/** Lets the page answer clicks and scrolls between two pieces of building work. */
export const breath = () => new Promise<void>((ok) => setTimeout(ok));

// ── Painted pictures ──
export type Pen = CanvasRenderingContext2D;
export function picture(w: number, h: number, draw: (pen: Pen) => void, scale = 1) {
  const canvas = Object.assign(document.createElement("canvas"), { width: Math.round(w * scale), height: Math.round(h * scale) });
  const pen = canvas.getContext("2d")!;
  pen.scale(scale, scale);
  draw(pen);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 16;
  return map;
}
/** Writes text as large as fits in `width`, centered on x and y. */
export function write(pen: Pen, text: string, x: number, y: number, width: number, max: number, align: CanvasTextAlign = "center") {
  const font = (size: number) => (pen.font = `900 ${size}px ${displayFont()}`);
  font(100);
  const size = Math.min(max, (width / pen.measureText(text).width) * 100);
  font(size);
  pen.textAlign = align;
  pen.fillText(text, x, y + size * 0.355);
  return size;
}
export function roundRect(pen: Pen, x: number, y: number, w: number, h: number, r: number) { pen.beginPath(); pen.roundRect(x, y, w, h, r); }

// ── Shapes ──
/** A shape from corner points, with every corner rounded by r. */
export function rounded(points: [number, number][], r: number) {
  const shape = new Shape(), n = points.length;
  points.forEach(([x, y], i) => {
    const [ax, ay] = points[(i + n - 1) % n], [bx, by] = points[(i + 1) % n];
    const la = Math.hypot(ax - x, ay - y), lb = Math.hypot(bx - x, by - y), k = Math.min(r, la / 2, lb / 2);
    const from = new Vector2(x + ((ax - x) / la) * k, y + ((ay - y) / la) * k), to = new Vector2(x + ((bx - x) / lb) * k, y + ((by - y) / lb) * k);
    if (i) shape.lineTo(from.x, from.y); else shape.moveTo(from.x, from.y);
    shape.quadraticCurveTo(x, y, to.x, to.y);
  });
  shape.closePath();
  return shape;
}
export const rect = (w: number, h: number, r = 0.05) => rounded([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], r);
/** A block with softened edges, centered. Soft edges catch the light, which is most of what makes a model look real. */
export function block(w: number, h: number, d: number, r = 0.03, steps = 2): BufferGeometry {
  const b = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
  const g = new ExtrudeGeometry(rect(w - b * 2, h - b * 2, b), { depth: d - b * 2, bevelSize: b, bevelThickness: b, bevelSegments: steps, curveSegments: 3 });
  return g.translate(0, 0, -(d - b * 2) / 2);
}
export const plain = (w: number, h: number, d: number): BufferGeometry => new BoxGeometry(w, h, d);
export const tube = (r: number, h: number, sides = 12, top = r): BufferGeometry => new CylinderGeometry(top, r, h, sides);
export const place = (x: number, y: number, z: number, turn = 0, tilt = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(tilt)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z);

/** Rounds off the shading of a surface built from a grid, joining the seam. */
export function smooth(g: BufferGeometry) {
  for (const k of Object.keys(g.attributes)) if (k !== "position") g.deleteAttribute(k);
  const out = mergeVertices(g, 1e-4);
  out.computeVertexNormals();
  return out;
}
/** A grid of points pulled into a surface by `at(u, v)`, both from 0 to 1. */
export function skin(us: number, vs: number, at: (u: number, v: number) => [number, number, number]) {
  const spots = new Float32Array((us + 1) * (vs + 1) * 3), index: number[] = [];
  for (let j = 0, k = 0; j <= vs; j++) for (let i = 0; i <= us; i++) {
    spots.set(at(i / us, j / vs), k); k += 3;
    if (i < us && j < vs) { const a = j * (us + 1) + i, b = a + us + 1; index.push(a, b, a + 1, b, b + 1, a + 1); }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(spots, 3));
  g.setIndex(index);
  return g;
}

// ── The kit ──
/** Collects colored pieces, then hands back one mesh. */
export function kit() {
  const parts: BufferGeometry[] = [];
  const color = new Color();
  const self = {
    add(shape: BufferGeometry, paint: string, at?: Matrix4) {
      const g = shape.index ? shape.toNonIndexed() : shape.clone();
      if (!g.attributes.normal) g.computeVertexNormals();
      for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
      if (at) g.applyMatrix4(at);
      color.set(paint);
      const n = g.attributes.position.count, tint = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) tint.set([color.r, color.g, color.b], i * 3);
      g.setAttribute("color", new Float32BufferAttribute(tint, 3));
      parts.push(g);
      return self;
    },
    shape: () => mergeGeometries(parts)!,
    mesh(material: Material, shadows = true) {
      const m = new Mesh(self.shape(), material);
      m.castShadow = shadows;
      m.receiveShadow = true;
      return m;
    },
    empty: () => parts.length === 0,
  };
  return self;
}
export type Kit = ReturnType<typeof kit>;
export const matte = (more = {}) => new MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0, ...more });
export const steel = (more = {}) => new MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.85, ...more });
