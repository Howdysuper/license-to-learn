// components/world/car.ts: the student-driver car, built from math instead of a downloaded model. The body is one smooth
// skin shaped by a few curves; wheel arches, door gaps and window edges are cut by a small shader, so they stay sharp up close.
import { BufferGeometry, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, Shape, ShapeGeometry, SphereGeometry, SpotLight, TorusGeometry, Vector2, type Texture } from "three";
import { block, clamp, kit, matte, mix, picture, place, plain, rounded, skin, smooth, steel, tube, write, type Colors } from "./parts";

const LONG = 2.06; // half the length
const AXLE = [-1.27, 1.29], WHEEL = 0.335, ARCH = 0.405, TRACK = 0.79;
/** Reads a smooth curve through [place, value] pairs. */
const curve = (points: [number, number][]) => (x: number) => {
  let i = points.findIndex(([p]) => p >= x);
  if (i <= 0) return points[i < 0 ? points.length - 1 : 0][1];
  const [a, va] = points[i - 1], [b, vb] = points[i--];
  const t = (x - a) / (b - a);
  return mix(va, vb, t * t * (3 - 2 * t));
};
const bow = (t: number, e: number) => Math.sign(t) * Math.abs(t) ** e;
const roofline = curve([[-2.06, 0.8], [-1.7, 0.895], [-1.0, 1.005], [-0.4, 1.02], [1.0, 1.05], [1.75, 1.06], [2.06, 1.0]]);
const waist = curve([[-2.06, 0.83], [-1.5, 0.885], [0, 0.9], [1.5, 0.895], [2.06, 0.85]]);
const belly = curve([[-2.06, 0.3], [-1.5, 0.21], [1.5, 0.21], [2.06, 0.33]]);

/** Lower body: a soft box whose outline follows the three curves above. */
function bodySkin() {
  return smooth(skin(96, 72, (u, v) => {
    const a = (u - 0.5) * Math.PI, b = v * Math.PI * 2;
    const z = LONG * bow(Math.sin(a), 0.62) , end = bow(Math.cos(a), 0.24);
    const cos = bow(Math.cos(b), 0.34), sin = bow(Math.sin(b), 0.42);
    const top = roofline(z), low = belly(z), middle = mix(low, top, 0.52);
    const y = middle + (sin > 0 ? top - middle : middle - low) * sin * end;
    const tuck = 1 - 0.075 * clamp((0.55 - y) / 0.35) - 0.05 * clamp((y - 0.8) / 0.25) ** 1.5;
    const crease = 0.011 * Math.exp(-(((y - 0.79) / 0.035) ** 2)) * Math.abs(cos);
    const x = (waist(z) * tuck + crease) * cos * end;
    const bulge = 0.06 * Math.max(0, 1 - (x / 0.85) ** 2) * Math.sign(z) * (1 - end); // front and back bow outward a little
    return [x, y, z + bulge - (z < 0 ? 0 : 0.05 * clamp((y - 0.7) / 0.35) * (1 - end))];
  }));
}
/** The cabin: rounded outlines stacked from the doors up to the roof, leaning in as they rise. */
const FRONT = [-1.04, -0.2], REAR = [1.84, 1.27], WIDE = [0.815, 0.605], BASE = 0.98, ROOF = 1.475;
function cabinSkin(grow = 0) {
  return smooth(skin(80, 30, (u, v) => {
    const a = u * Math.PI * 2, over = clamp((v - 0.62) / 0.38);
    const h = v < 0.62 ? (v / 0.62) * 0.86 : mix(0.86, 1, Math.sin((over * Math.PI) / 2) ** 0.72);
    const y = mix(BASE, ROOF, h) + 0.03 * over ** 2;
    const lean = Math.min(1, h * 1.02) ** 0.94;
    const f = mix(FRONT[0], FRONT[1], lean), r = mix(REAR[0], REAR[1], lean), w = mix(WIDE[0], WIDE[1], lean ** 1.15);
    const pull = over > 0 ? Math.max(0, 1 - over ** 2.4) ** 0.62 : 1;
    const cos = bow(Math.cos(a), 0.3), sin = bow(Math.sin(a), 0.36);
    const nose = 0.07 * (1 - cos * cos) ; // glass curves forward in the middle
    return [(w + grow) * cos * pull, y + grow, mix(f, r, 0.5) + ((r - f) / 2 + grow) * sin * pull + (sin < 0 ? -nose : nose * 0.6) * pull];
  }));
}
/** Where glass is: 1 inside a window, 0 on paint. Shared by the paint (which leaves holes) and the glass. */
const GLASS = `
  float edgeOf(float a, float b, float r) { vec2 q = vec2(r) - vec2(a, b); return r - length(max(q, 0.0)) - max(min(q.x, q.y) * -1.0, 0.0) * 0.0 + min(0.0, 0.0); }
  float glassAt(vec3 p) {
    float t = clamp((p.y - ${BASE}) / ${(ROOF - BASE).toFixed(3)}, 0.0, 1.0);
    float f = mix(${FRONT[0]}, ${FRONT[1]}, pow(t, 0.94)), r = mix(${REAR[0]}, ${REAR[1]}, pow(t, 0.94)), w = mix(${WIDE[0]}, ${WIDE[1]}, pow(t, 1.08));
    float tall = min(p.y - 1.055, 1.402 - p.y);
    float s1 = edgeOf(min(p.z - f - 0.17, 0.335 - p.z), tall, 0.05), s2 = edgeOf(min(p.z - 0.415, r - 0.2 - p.z), tall, 0.07);
    float side = min(max(s1, s2), (abs(p.x) - w * 0.9) * 2.0);
    float ends = edgeOf(w - 0.115 - abs(p.x), min(p.y - 1.05, 1.415 - p.y), 0.07);
    float front = min(ends, (f + 0.12 - p.z) * 2.0), back = min(edgeOf(w - 0.13 - abs(p.x), min(p.y - 1.1, 1.38 - p.y), 0.08), (p.z - r + 0.12) * 2.0);
    return max(side, max(front, back));
  }`;

export type Paint = { color: string; name: string };
export function createCar(c: Colors, { paint = c.yellow, topper = true, lights = true, detail = 1 }: { paint?: string; topper?: boolean; lights?: boolean; detail?: number } = {}) {
  const car = new Group(), shell = new Group(); // the shell leans on its springs; the wheels stay on the road
  car.add(shell);
  const cut = (m: MeshPhysicalMaterial | MeshStandardMaterial, vertex: string, fragment: string) => {
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 spot;").replace("#include <begin_vertex>", `#include <begin_vertex>\nspot = position;${vertex}`);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 spot;\n${GLASS}\nfloat flake(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }`).replace("#include <color_fragment>", `#include <color_fragment>\n${fragment}`);
    };
    m.customProgramCacheKey = () => fragment;
    return m;
  };
  const coat = { color: paint, roughness: 0.34, metalness: 0.08, clearcoat: 1, clearcoatRoughness: 0.035, envMapIntensity: 1.35 };
  const line = (d: string) => `(1.0 - smoothstep(0.003, 0.003 + fwidth(${d}) * 1.3, abs(${d})))`;
  const bodyPaint = cut(new MeshPhysicalMaterial(coat), "", `
    float rf = length(vec2(spot.z - (${AXLE[0]}), spot.y - ${WHEEL})), rr = length(vec2(spot.z - ${AXLE[1]}, spot.y - ${WHEEL}));
    if (min(rf, rr) < ${ARCH} && abs(spot.x) > 0.5) discard;
    float onSide = step(0.62, abs(spot.x)), onTop = step(0.9, spot.y) * (1.0 - step(0.74, abs(spot.x)));
    float dSill = spot.y - 0.335, tallDoor = step(0.335, spot.y);
    float gaps = max(max(${line("(spot.z + 0.83 + (spot.y - 0.6) * 0.1)")}, ${line("(spot.z - 0.375)")}) * tallDoor, ${line("dSill")} * step(-0.83, spot.z) * step(spot.z, 0.98)) * onSide * step(-0.9, spot.z);
    float rearDoor = ${line("(length(vec2(spot.z - 1.29, spot.y - 0.335)) - 0.475)")} * step(0.335, spot.y) * step(spot.y, 0.80) * step(spot.z, 1.3) * onSide;
    float rearTop = ${line("(spot.z - 1.255)")} * step(0.80, spot.y) * onSide;
    float hood = ${line("(abs(spot.x) - 0.70 - (spot.z + 1.9) * 0.06)")} * step(spot.z, -1.02) * step(-1.86, spot.z) * step(0.8, spot.y);
    float hatch = ${line("(abs(spot.x) - 0.66)")} * step(1.9, spot.z) * step(0.62, spot.y) + ${line("(spot.y - 0.62)")} * step(1.9, spot.z) * step(abs(spot.x), 0.66);
    float dark = clamp(gaps + rearDoor + rearTop + hood + hatch, 0.0, 1.0);
    float trim = smoothstep(0.305, 0.295, spot.y) ;
    float grille = step(spot.z, -1.9) * smoothstep(0.012, 0.0, max(abs(spot.x) - 0.56 + abs(spot.y - 0.46) * 0.5, abs(spot.y - 0.46) - 0.075));
    float slats = 0.6 + 0.4 * step(0.45, fract(spot.y * 42.0));
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.07, dark * 0.9);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.016, 0.018, 0.022), max(trim, grille));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03) * slats, grille);
    diffuseColor.rgb *= 0.985 + 0.03 * flake(floor(spot.xz * 900.0) + floor(spot.y * 900.0));
  `);
  const cabinPaint = cut(new MeshPhysicalMaterial(coat), "", `
    float g = glassAt(spot);
    if (g > 0.012) discard;
    float rim = smoothstep(-0.022, -0.018, g);
    float pillar = step(1.05, spot.y) * step(spot.y, 1.405) * step(0.31, spot.z) * step(spot.z, 0.44) * step(0.55, abs(spot.x));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.012, 0.013, 0.016), max(rim, pillar));
  `);
  const windows = cut(new MeshPhysicalMaterial({ color: "#0c1418", roughness: 0.02, metalness: 0, transparent: true, opacity: 0.62, envMapIntensity: 2.1, specularIntensity: 1, side: DoubleSide, depthWrite: false }), "", "if (glassAt(spot) < 0.004) discard;");
  const body = new Mesh(bodySkin(), bodyPaint), cabin = new Mesh(cabinSkin(), cabinPaint), glass = new Mesh(cabin.geometry, windows);
  body.castShadow = cabin.castShadow = body.receiveShadow = cabin.receiveShadow = true;
  glass.scale.setScalar(0.998);
  glass.renderOrder = 3;
  shell.add(body, cabin, glass);

  // Inside: seats, wheel, dash. Mostly dark, but you notice when it's missing.
  const rubber = "#0b0c0e", cloth = "#23262d";
  const inside = kit();
  inside.add(plain(1.45, 0.05, 2.6), "#121317", place(0, 0.62, 0.4)).add(block(1.34, 0.2, 0.34, 0.06), "#17191e", place(0, 0.98, -0.66));
  for (const [x, z] of [[-0.36, 0.0], [0.36, 0.0], [-0.36, 0.8], [0.36, 0.8]]) inside.add(block(0.5, 0.18, 0.5, 0.07), cloth, place(x, 0.74, z)).add(block(0.48, 0.58, 0.16, 0.07), cloth, place(x, 1.02, z + 0.3, 0, 0.18)).add(block(0.24, 0.15, 0.09, 0.04), cloth, place(x, 1.3, z + 0.36, 0, 0.12));
  inside.add(new TorusGeometry(0.17, 0.018, 8, 28), "#0d0e11", place(-0.36, 1.03, -0.42, 0, -0.45));
  // Under and around: arches, floor, mirrors, handles, bumper trim.
  for (const z of AXLE) for (const s of [-1, 1]) {
    const lip = new TorusGeometry(ARCH + 0.004, 0.016, 8, 40, Math.PI * 1.12);
    inside.add(lip, rubber, new Matrix4().makeRotationY(Math.PI / 2).multiply(new Matrix4().makeRotationZ(-Math.PI * 0.06)).setPosition(s * waist(z) * 0.985, WHEEL, z));
    inside.add(new CylinderGeometry(ARCH + 0.004, ARCH + 0.004, 0.4, 28, 1, true, -Math.PI * 0.07, Math.PI * 1.14).rotateZ(Math.PI / 2), "#08090a", place(s * 0.68, WHEEL, z));
  }
  inside.add(plain(1.3, 0.1, 3.5), "#08090a", place(0, 0.27, 0));
  shell.add(inside.mesh(matte({ roughness: 0.9, side: DoubleSide })));

  const shiny = new MeshPhysicalMaterial({ ...coat, vertexColors: false });
  const mirror = new SphereGeometry(1, 24, 16).scale(0.095, 0.062, 0.07);
  for (const s of [-1, 1]) {
    const cap = new Mesh(mirror, shiny);
    cap.position.set(s * 0.985, 1.08, -0.66);
    cap.castShadow = true;
    shell.add(cap);
  }
  const trim = kit();
  for (const s of [-1, 1]) {
    trim.add(block(0.2, 0.03, 0.05, 0.012), rubber, place(s * 0.87, 1.045, -0.65));
    for (const z of [0.2, 1.0]) trim.add(block(0.022, 0.03, 0.17, 0.01), "#1a1c21", place(s * 0.905, 0.9, z));
    trim.add(block(0.04, 0.06, 1.9, 0.02), rubber, place(s * 0.845, 0.275, 0.02));
  }
  trim.add(block(1.1, 0.09, 0.08, 0.03), rubber, place(0, 0.35, 1.965)).add(block(1.0, 0.05, 0.06, 0.02), rubber, place(0, 0.32, -1.97));
  trim.add(block(0.74, 0.03, 0.2, 0.015), rubber, place(0, 1.462, 1.36, 0, 0.12)); // small wing over the back window
  shell.add(trim.mesh(matte({ roughness: 0.55 })));

  // Lamps.
  const lampOf = (color: string) => new MeshStandardMaterial({ color: "#1a1a1a", emissive: color, emissiveIntensity: 1, roughness: 0.25 });
  const white = lampOf("#fff3dc"), red = lampOf("#ff1f1a"), amber = lampOf("#ff9a1f"), clear = new MeshPhysicalMaterial({ color: "#0d0f13", roughness: 0.05, clearcoat: 1, envMapIntensity: 2 });
  const lamps = new Map<MeshStandardMaterial, ReturnType<typeof kit>>(), into = (m: MeshStandardMaterial) => lamps.get(m) ?? lamps.set(m, kit()).get(m)!;
  const bar = (w: number, h: number, d: number, m: MeshStandardMaterial, x: number, y: number, z: number, turn = 0, tilt = 0) => { into(m).add(block(w, h, d, Math.min(h, d) * 0.45, 3), "#ffffff", place(x, y, z, turn, tilt)); };
  for (const s of [-1, 1]) {
    bar(0.46, 0.19, 0.12, clear, s * 0.575, 0.7, -1.945, s * -0.34, -0.1);
    bar(0.4, 0.026, 0.06, white, s * 0.575, 0.772, -1.985, s * -0.34, -0.1);
    for (const k of [0, 1]) into(white).add(new SphereGeometry(0.05, 24, 16).scale(1, 1, 0.6), "#ffffff", place(s * (0.5 + k * 0.135), 0.688, -2.018 + k * 0.048));
    bar(0.36, 0.1, 0.09, clear, s * 0.59, 0.835, 1.985, s * 0.3);
    bar(0.33, 0.034, 0.06, red, s * 0.59, 0.858, 2.022, s * 0.3);
    bar(0.12, 0.024, 0.06, amber, s * 0.65, 0.808, 2.006, s * 0.3);
  }
  bar(0.86, 0.018, 0.05, red, 0, 0.862, 2.08);
  for (const [m, k] of lamps) shell.add(k.mesh(m, false));

  // Number plates.
  const tag = picture(240, 120, (pen) => {
    pen.fillStyle = c.white; pen.fillRect(0, 0, 240, 120);
    pen.fillStyle = c.blue; pen.fillRect(0, 0, 240, 26);
    pen.fillStyle = c.white; write(pen, "STATE OF LEARNING", 120, 13, 190, 17);
    pen.fillStyle = c.asphalt; write(pen, "LEARN 1", 120, 71, 208, 62);
  }, 2);
  const tagPaint = new MeshStandardMaterial({ map: tag, roughness: 0.5 });
  for (const [y, z, turn] of [[0.44, -2.128, Math.PI], [0.7, 2.124, 0]]) { const p = new Mesh(new PlaneGeometry(0.34, 0.17), tagPaint); p.position.set(0, y, z); p.rotation.y = turn; shell.add(p); }

  // The magnetic roof sign. A full license takes it off.
  const roof = new Group(), words = picture(360, 110, (pen) => {
    pen.fillStyle = c.white; pen.fillRect(0, 0, 360, 110);
    pen.strokeStyle = c.asphalt; pen.lineWidth = 5; pen.strokeRect(8, 8, 344, 94);
    pen.fillStyle = c.asphalt; write(pen, "STUDENT DRIVER", 180, 56, 312, 54);
  }, 2);
  const glowing = new MeshStandardMaterial({ color: "#c9c9c9", map: words, emissiveMap: words, emissive: "#ffffff", emissiveIntensity: 0.12, roughness: 0.95 });
  const wedge = new Mesh(new ExtrudeGeometry(rounded([[-0.17, 0], [0.17, 0], [0.06, 0.285], [-0.06, 0.285]], 0.035), { depth: 0.98, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }).translate(0, 0, -0.49).rotateY(Math.PI / 2), new MeshStandardMaterial({ color: "#c9c7c1", roughness: 0.6 }));
  wedge.castShadow = true;
  roof.add(wedge);
  const slope = Math.atan2(0.11, 0.285);
  for (const s of [-1, 1]) { const face = new Mesh(new PlaneGeometry(0.93, 0.25), glowing); face.position.set(0, 0.145, s * 0.131); face.rotation.order = "YXZ"; face.rotation.set(-slope, s > 0 ? 0 : Math.PI, 0); roof.add(face); }
  roof.position.set(0, 1.5, 0.5);
  roof.visible = topper;
  shell.add(roof);

  // Wheels.
  const tire = new LatheGeometry([[0.205, -0.1], [0.29, -0.108], [0.322, -0.098], [WHEEL, -0.07], [WHEEL, 0.07], [0.322, 0.098], [0.29, 0.108], [0.205, 0.1]].map(([r, x]) => new Vector2(r, x)), 48).rotateZ(Math.PI / 2);
  const rim = kit();
  rim.add(new LatheGeometry([[0.225, -0.09], [0.235, 0.085], [0.222, 0.1], [0.205, 0.094], [0.198, -0.07]].map(([r, x]) => new Vector2(r, x)), 48).rotateZ(-Math.PI / 2), "#c9cdd4");
  const spoke = (() => { const s = new Shape(); s.moveTo(-0.026, 0.03); s.lineTo(-0.014, 0.212); s.lineTo(0.014, 0.212); s.lineTo(0.026, 0.03); s.closePath(); return new ExtrudeGeometry(s, { depth: 0.018, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 1 }); })();
  for (let i = 0; i < 5; i++) for (const k of [-0.16, 0.16]) rim.add(spoke, "#d4d8de", new Matrix4().makeRotationX((i / 5) * Math.PI * 2 + k).multiply(new Matrix4().makeRotationY(Math.PI / 2)).setPosition(0.055, 0, 0));
  rim.add(tube(0.052, 0.06, 24).rotateZ(Math.PI / 2), "#b8bcc4", place(0.07, 0, 0)).add(tube(0.158, 0.022, 32).rotateZ(Math.PI / 2), "#6f747d", place(0.0, 0, 0));
  const rims = rim.shape(), alloy = steel({ roughness: 0.28, metalness: 0.92, side: DoubleSide }), black = new MeshStandardMaterial({ color: "#131417", roughness: 0.88 });
  const wheels = AXLE.flatMap((z) => [-1, 1].map((s) => {
    const hub = new Group(), spin = new Group(), t = new Mesh(tire, black), r = new Mesh(rims, alloy);
    t.castShadow = true;
    r.rotation.y = s > 0 ? 0 : Math.PI;
    spin.add(t, r);
    hub.position.set(s * TRACK, WHEEL, z);
    hub.add(spin);
    car.add(hub);
    return { hub, spin, front: z < 0 };
  }));

  // A soft dark patch right under the car, where sunlight never reaches.
  const patch = new Mesh(new PlaneGeometry(2.7, 5).rotateX(-Math.PI / 2), new MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0.62, polygonOffset: true, polygonOffsetFactor: -2, map: picture(64, 118, (pen) => { const g = pen.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.55, "rgba(0,0,0,.72)"); g.addColorStop(1, "rgba(0,0,0,0)"); pen.scale(1, 118 / 64); pen.fillStyle = g; pen.fillRect(0, 0, 64, 64); }) }));
  patch.position.y = 0.02;
  car.add(patch);

  const beam = new SpotLight("#ffefd0", 0, 75, 0.5, 0.75, 1.15);
  beam.position.set(0, 0.8, -1.9);
  beam.target.position.set(0, -0.35, -15);
  if (lights) car.add(beam, beam.target);

  let blink = 0;
  return {
    car, shell, roof, beam, detail,
    /** The painted color. */
    paint(color: string) { for (const m of [bodyPaint, cabinPaint, shiny]) m.color = new Color(color); },
    /** Rolls the wheels `metres` and steers. `sway` leans the body, `dip` tips the nose. */
    roll(metres: number, steer = 0, sway = 0, dip = 0) {
      for (const w of wheels) { w.spin.rotation.x -= metres / WHEEL; if (w.front) w.hub.rotation.y = steer; }
      shell.rotation.z = sway;
      shell.rotation.x = dip;
    },
    /** Lamps: how dark it is outside (0 to 1), whether the brakes are on, and which way it's turning. */
    lamps(dark: number, brake = 0, turn = 0, seconds = 0) {
      blink = turn ? (Math.floor(seconds * 2.8) % 2 ? 0 : 1) : 0;
      white.emissiveIntensity = 0.7 + dark * 7;
      red.emissiveIntensity = 0.35 + dark * 2.2 + brake * 3.6;
      amber.emissiveIntensity = 0.15 + blink * 5;
      glowing.emissiveIntensity = 0.12 + dark * 0.75;
      beam.intensity = dark * 190;
    },
  };
}
export type Car = ReturnType<typeof createCar>;
export type { BufferGeometry, Texture, ShapeGeometry };
