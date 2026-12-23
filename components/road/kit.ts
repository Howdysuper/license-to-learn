// components/road/kit.ts: the few things both 3D scenes are made of: flat metal signs, a strip of road and the car. The
// colors and the lettering come from the site's own CSS, so the 3D world and the page can't drift apart.
import { BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, Shape, ShapeGeometry, SpotLight, SRGBColorSpace, Vector2, type Material } from "three";
import type { BadgeShape } from "@/content/types";


const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const names = { asphalt: "--asphalt", asphalt2: "--asphalt-2", asphalt3: "--asphalt-3", green: "--guide-green", yellow: "--bus-yellow", blue: "--route-blue", red: "--stop-red", brown: "--sign-brown", white: "--white-sign", gray: "--lane-gray", soft: "--on-dark-soft" } as const;
export type Colors = Record<keyof typeof names, string>;
export const colors = () => Object.fromEntries(Object.entries(names).map(([k, v]) => [k, css(v)])) as Colors;

/** Signs are painted on a small canvas, so the font has to be loaded first. */
export const loadFont = () => document.fonts.load(`900 40px ${css("--font-overpass")}`, "RULES");
export const lambert = (color: string) => new MeshLambertMaterial({ color });
export const basic = (color: string, more = {}) => new MeshBasicMaterial({ color, ...more });

// ── Signs ──
type Point = [number, number];
type Pen = CanvasRenderingContext2D;
const octagon = (r: number): Point[] => Array.from({ length: 8 }, (_, i) => [60 + r * Math.cos((Math.PI / 8) * (2 * i + 1)), 60 + r * Math.sin((Math.PI / 8) * (2 * i + 1))]);
const box = (w: number, h: number): Point[] => [[60 - w / 2, 60 - h / 2], [60 + w / 2, 60 - h / 2], [60 + w / 2, 60 + h / 2], [60 - w / 2, 60 + h / 2]];
const diamond = (r: number): Point[] => [[60, 60 - r], [60 + r, 60], [60, 60 + r], [60 - r, 60]];

/** Writes text as large as fits in `width`. */
export function write(pen: Pen, text: string, x: number, y: number, width: number, max: number) {
  const font = (size: number) => (pen.font = `900 ${size}px ${css("--font-overpass")}`);
  font(100);
  const size = Math.min(max, (width / pen.measureText(text).width) * 100);
  font(size);
  pen.textAlign = "center";
  pen.fillText(text, x, y + size * 0.35);
}
/** A picture for a sign, painted in a 120 by 120 square like the site's flat signs. */
export function paint(draw: (pen: Pen) => void, w = 120, h = 120, scale = 4) {
  const canvas = Object.assign(document.createElement("canvas"), { width: w * scale, height: h * scale });
  const pen = canvas.getContext("2d")!;
  pen.scale(scale, scale);
  draw(pen);
  const picture = new CanvasTexture(canvas);
  picture.colorSpace = SRGBColorSpace;
  picture.anisotropy = 8;
  return picture;
}
function trace(pen: Pen, points: Point[]) {
  pen.beginPath();
  points.forEach(([x, y]) => pen.lineTo(x, y));
  pen.closePath();
}

type Look = { outline: Point[]; border: Point[]; fill: keyof Colors; ink: keyof Colors; width: number; max: number };
const LOOKS: Record<"octagon" | "diamond" | "rectangle", Look> = {
  octagon: { outline: octagon(56), border: octagon(49), fill: "red", ink: "white", width: 82, max: 26 },
  diamond: { outline: diamond(56), border: diamond(48), fill: "yellow", ink: "asphalt", width: 66, max: 25 },
  rectangle: { outline: box(112, 70), border: box(103, 61), fill: "green", ink: "white", width: 86, max: 28 },
};
export type Plate = Group & { face: Mesh<ShapeGeometry, MeshBasicMaterial>; blank: Mesh<ShapeGeometry, MeshBasicMaterial> };

/** A flat metal plate with a gray back. `face` is the printed side; `blank` is the same plate with no light on it. */
export function signPlate(c: Colors, look: Look, text: string, size: number): Plate {
  const shape = new Shape(look.outline.map(([x, y]) => new Vector2(((x - 60) / 120) * size, ((60 - y) / 120) * size)));
  const flat = new ShapeGeometry(shape);
  const at = flat.attributes.position;
  for (let i = 0; i < at.count; i++) flat.attributes.uv.setXY(i, at.getX(i) / size + 0.5, at.getY(i) / size + 0.5);
  const picture = paint((pen) => {
    pen.fillStyle = c[look.fill];
    pen.fillRect(0, 0, 120, 120);
    pen.strokeStyle = pen.fillStyle = c[look.ink];
    pen.lineWidth = 3;
    trace(pen, look.border);
    pen.stroke();
    write(pen, text, 60, 60, look.width, look.max);
  });
  const face = new Mesh(flat, new MeshBasicMaterial({ map: picture, fog: false, transparent: true }));
  const blank = new Mesh(flat.clone(), basic(c.asphalt, { fog: false }));
  const back = new Mesh(new ExtrudeGeometry(shape, { depth: 0.02, bevelEnabled: false }), lambert("#a4aab2"));
  face.position.z = 0.01;
  back.position.z = -0.03;
  return Object.assign(new Group().add(blank, face, back), { face, blank });
}
/** The lesson sign, with its colors and shape from the site's rule: octagon = ethics, diamond = concept, rectangle = tool. */
export const roadSign = (c: Colors, shape: BadgeShape, text: string, blue: boolean) => signPlate(c, { ...LOOKS[shape as keyof typeof LOOKS], ...(blue ? { fill: "blue" as const } : {}) }, text, 2.7);
export const smallPlate = (c: Colors, text: string, fill: keyof Colors) => signPlate(c, { outline: box(96, 34), border: box(89, 27), fill, ink: "white", width: 74, max: 19 }, text, 2);

export function post(height: number, x = 0) {
  const pole = new Mesh(new BoxGeometry(0.1, height, 0.06), lambert("#8c929b"));
  pole.position.set(x, height / 2, -0.12);
  return pole;
}

// ── Road ──
export type Ribbon = Mesh<BufferGeometry, Material> & { lay: (line: Point[], half: (i: number) => number) => void };
/** A flat strip that follows a line of [x, z] points. `lay` can be called again to reshape it while you watch. */
export function ribbon(count: number, material: Material, y = 0): Ribbon {
  const shape = new BufferGeometry();
  const at = new BufferAttribute(new Float32Array(count * 6), 3);
  shape.setAttribute("position", at);
  shape.setAttribute("normal", new BufferAttribute(Float32Array.from({ length: count * 6 }, (_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  shape.setIndex(Array.from({ length: count - 1 }, (_, i) => [0, 1, 2, 1, 3, 2].map((k) => i * 2 + k)).flat());
  const mesh = new Mesh(shape, material);
  mesh.frustumCulled = false;
  return Object.assign(mesh, {
    lay(line: Point[], half: (i: number) => number) {
      line.forEach(([x, z], i) => {
        const a = line[Math.max(0, i - 1)];
        const b = line[Math.min(count - 1, i + 1)];
        const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const sideX = ((b[1] - a[1]) / long) * half(i);
        const sideZ = ((b[0] - a[0]) / long) * half(i);
        at.setXYZ(i * 2, x + sideX, y, z - sideZ);
        at.setXYZ(i * 2 + 1, x - sideX, y, z + sideZ);
      });
      at.needsUpdate = true;
    },
  });
}
/** The yellow center line: every other piece of a thin ribbon. */
export function dashes(count: number, material: Material): Ribbon {
  const strip = ribbon(count * 2, material, 0.03);
  strip.geometry.setIndex(Array.from({ length: count }, (_, i) => [0, 1, 2, 1, 3, 2].map((k) => i * 4 + k)).flat());
  return strip;
}

// ── Car ──
/** The site's yellow student-driver car, given a width. Its nose points down the road (-z). */
export function buildCar(c: Colors) {
  const car = new Group();
  const yellow = lambert(c.yellow), dark = lambert("#11141a"), trim = lambert("#c9ccd1");
  const body = (outline: Point[], width: number, material: Material, round: number) => {
    const shape = new ExtrudeGeometry(new Shape(outline.map(([x, y]) => new Vector2(x, y))), { depth: width - round * 2, bevelSize: round, bevelThickness: round, bevelSegments: 3 });
    car.add(new Mesh(shape.translate(0, 0, round - width / 2).rotateY(Math.PI / 2), material));
  };
  body([[-1.6, 0.36], [-1.62, 0.8], [-1.5, 0.92], [-0.9, 0.95], [0.75, 0.93], [1.5, 0.82], [1.66, 0.68], [1.66, 0.36]], 1.5, yellow, 0.08);
  body([[-1.12, 0.92], [-0.72, 1.4], [0.22, 1.42], [0.78, 0.92]], 1.3, dark, 0.05);
  body([[-0.74, 1.4], [-0.68, 1.47], [0.18, 1.49], [0.24, 1.42]], 1.24, yellow, 0.03);
  const part = (w: number, h: number, d: number, x: number, y: number, z: number, material: Material | Material[]) => {
    const mesh = new Mesh(new BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    car.add(mesh);
    return mesh;
  };
  for (const z of [-1.02, 1.02]) for (const x of [-0.72, 0.72]) for (const [r, w, m] of [[0.33, 0.22, dark], [0.17, 0.24, trim]] as const) {
    const wheel = new Mesh(new CylinderGeometry(r, r, w, 24).rotateZ(Math.PI / 2), m);
    wheel.position.set(x, 0.33, z);
    car.add(wheel);
  }
  part(1.5, 0.14, 0.1, 0, 0.42, 1.74, trim);
  for (const x of [-0.55, 0.55]) {
    part(0.3, 0.15, 0.05, x, 0.72, 1.72, basic("#ff3b30"));
    part(0.3, 0.16, 0.05, x, 0.66, -1.76, basic("#fff6d8"));
  }
  const label = basic("#ffffff", { map: paint((pen) => { pen.fillStyle = c.white; pen.fillRect(0, 0, 120, 32); pen.fillStyle = c.asphalt; write(pen, "STUDENT DRIVER", 60, 16, 108, 24); }, 120, 32) });
  part(1.15, 0.3, 0.34, 0, 1.66, 0.12, [label, label, dark, dark, label, label]);
  const shadow = new Mesh(new PlaneGeometry(1.9, 3.8).rotateX(-Math.PI / 2), basic("#000000", { transparent: true, opacity: 0.3, depthWrite: false }));
  shadow.position.y = 0.035;
  car.add(shadow);
  return car;
}
/** One lamp stands in for both headlights: half the work, and nobody can tell. */
export function lamp(color: string, power: number, reach: number, angle: number, ahead: number) {
  const light = new SpotLight(color, power, reach, angle, 0.8, 1);
  light.position.set(0, 0.9, Math.sign(ahead) * 1.7);
  light.target.position.set(0, -0.4, ahead);
  return new Group().add(light, light.target);
}
