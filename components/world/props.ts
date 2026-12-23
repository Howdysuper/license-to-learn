// components/world/props.ts: the places beside the road. Each one is a handful of simple blocks glued into one shape by the
// kit, plus "panes": the windows and lamps that light up when it gets dark.
import { BufferGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Shape, SphereGeometry, TorusGeometry, Vector2, type Material } from "three";
import { block, kit, matte, picture, place, plain, rounded, roundRect, steel, tube, write, type Colors, type Kit, type Pen } from "./parts";
import { plate, type Plate } from "./signs";
import { rect } from "./parts";

export type Panes = { material: MeshStandardMaterial; heads: MeshStandardMaterial; pool: MeshBasicMaterial; dusk: (n: number) => void };
export function createPanes(): Panes {
  const material = new MeshStandardMaterial({ color: "#1d2731", emissive: "#ffbf6b", emissiveIntensity: 0, roughness: 0.08, metalness: 0.2, envMapIntensity: 1.6 });
  const heads = new MeshStandardMaterial({ color: "#d9dbd6", emissive: "#ffdca6", emissiveIntensity: 0, roughness: 0.4 });
  const pool = new MeshBasicMaterial({ color: "#ffcf8a", transparent: true, opacity: 0, depthWrite: false, blending: 2, map: picture(128, 128, (pen) => { const g = pen.createRadialGradient(64, 64, 2, 64, 64, 63); g.addColorStop(0, "#fff"); g.addColorStop(0.35, "#8a8a8a"); g.addColorStop(1, "#000"); pen.fillStyle = g; pen.fillRect(0, 0, 128, 128); }) });
  return { material, heads, pool, dusk(n) { material.emissiveIntensity = n * 1.7; heads.emissiveIntensity = 0.5 + n * 6.5; pool.opacity = n * 0.3; } };
}

export type Prop = Group;
type Tools = { k: Kit; metal: Kit; glass: BufferGeometry[]; heads: BufferGeometry[] };
/** Runs a small building plan and returns it as one object. */
function make(panes: Panes, plan: (t: Tools) => void, extra: (g: Group) => void = () => {}): Group {
  const t: Tools = { k: kit(), metal: kit(), glass: [], heads: [] }, group = new Group();
  plan(t);
  if (!t.k.empty()) group.add(t.k.mesh(matte({ side: DoubleSide })));
  if (!t.metal.empty()) group.add(t.metal.mesh(steel({ roughness: 0.45 })));
  for (const [list, m] of [[t.glass, panes.material], [t.heads, panes.heads]] as [BufferGeometry[], Material][]) if (list.length) { const g = kit(); list.forEach((x) => g.add(x, "#ffffff")); group.add(g.mesh(m, false)); }
  extra(group);
  return group;
}
const flatText = (w: number, h: number, draw: (pen: Pen) => void, more: { glow?: number; sharp?: number } = {}) => {
  const map = picture(w * 100, h * 100, draw, more.sharp ?? 2);
  return new Mesh(new PlaneGeometry(w, h), new MeshStandardMaterial({ map, emissiveMap: map, emissive: "#ffffff", emissiveIntensity: more.glow ?? 0.08, roughness: 0.6 }));
};
/** A pitched roof, w wide and d deep, with eaves. */
const gable = (w: number, d: number, up: number) => new ExtrudeGeometry(rounded([[-w / 2, 0], [w / 2, 0], [w / 2, 0.14], [0, up], [-w / 2, 0.14]], 0.02), { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2);
const windowAt = (t: Tools, x: number, y: number, z: number, w: number, h: number, frame = "#e9e6de", turn = 0) => {
  const out = (dx: number, dz: number) => place(x + Math.cos(turn) * dx + Math.sin(turn) * dz, y, z - Math.sin(turn) * dx + Math.cos(turn) * dz, turn);
  t.k.add(plain(w + 0.16, h + 0.16, 0.07), frame, out(0, 0.03));
  t.glass.push(plain(w, h, 0.05).applyMatrix4(out(0, 0.06)));
  t.k.add(plain(w, 0.045, 0.03), frame, out(0, 0.095)).add(plain(0.045, h, 0.03), frame, out(0, 0.095)).add(plain(w + 0.28, 0.07, 0.16), frame, out(0, 0.08).multiply(place(0, -h / 2 - 0.1, 0)));
};

/** Module 1: a repair shop with its doors open. */
export function shop(c: Colors, panes: Panes) {
  return make(panes, (t) => {
    const { k, metal } = t;
    k.add(plain(15, 0.18, 12), "#a5a29a", place(0, 0.0, 2)).add(plain(12, 4.4, 0.25), "#d8cfbc", place(0, 2.2, -3.9)).add(plain(0.25, 4.4, 8), "#cfc5b0", place(-6, 2.2, 0)).add(plain(0.25, 4.4, 8), "#cfc5b0", place(6, 2.2, 0));
    k.add(plain(12.6, 0.3, 8.2), "#54483b", place(0, 4.5, 0)).add(plain(12.6, 1.05, 0.3), c.yellow, place(0, 4.62, 4.15)).add(plain(12.7, 0.1, 0.36), c.asphalt, place(0, 4.08, 4.17)).add(plain(12.7, 0.1, 0.36), c.asphalt, place(0, 5.17, 4.17));
    for (const x of [-5.85, -2.0, 2.0, 5.85]) k.add(plain(0.42, 4.1, 0.42), "#bfb49c", place(x, 2.05, 3.9));
    k.add(plain(3.5, 1.9, 0.16), "#c9bfa9", place(3.93, 0.95, 3.9)); windowAt(t, 3.93, 2.7, 3.95, 3.0, 1.25);
    for (const x of [-3.93, 0]) { for (let i = 0; i < 4; i++) metal.add(block(3.35, 0.36, 0.06, 0.02), i % 2 ? "#d5d8dc" : "#c8ccd1", place(x, 3.86 - 0.02, 3.3 - i * 0.42, 0, Math.PI / 2)); }
    // inside: a lift, a tool chest, shelves, an engine on a stand
    for (const x of [-5.1, -2.8]) metal.add(plain(0.24, 3.1, 0.3), c.red, place(x, 1.55, -0.5));
    metal.add(plain(2.1, 0.12, 0.24), "#7d838b", place(-3.95, 1.1, -0.5));
    k.add(block(1.5, 1.15, 0.7, 0.04), c.red, place(0.2, 0.65, -3.1)); for (let i = 0; i < 4; i++) metal.add(plain(1.3, 0.03, 0.03), "#e0e2e5", place(0.2, 0.35 + i * 0.25, -2.73));
    metal.add(block(0.9, 0.62, 0.7, 0.08), "#8d939c", place(-0.3, 1.15, 0.4)).add(plain(0.1, 0.9, 0.1), c.blue, place(-0.3, 0.45, 0.4)).add(plain(1.1, 0.08, 0.8), c.blue, place(-0.3, 0.12, 0.4));
    for (let i = 0; i < 4; i++) metal.add(tube(0.1, 0.24, 12), "#d7dade", place(-0.62 + i * 0.21, 1.54, 0.4));
    for (const y of [1.2, 2.1, 3]) k.add(plain(3.4, 0.07, 0.5), "#7b6a52", place(3.9, y, -3.5)); for (let i = 0; i < 11; i++) k.add(block(0.24, 0.36, 0.3, 0.03), [c.blue, c.green, c.yellow, c.red, "#ddd"][i % 5], place(2.5 + (i % 6) * 0.52, i < 6 ? 1.42 : 2.32, -3.5));
    t.heads.push(plain(2.6, 0.07, 0.22).applyMatrix4(place(-3.9, 3.95, 0)), plain(2.6, 0.07, 0.22).applyMatrix4(place(0, 3.95, 0)));
    // outside: tires, barrels, a lit walk
    for (const [x, z, n] of [[6.9, 3.2, 4], [7.7, 3.9, 3], [-6.9, 3.6, 5]]) for (let i = 0; i < n; i++) k.add(new TorusGeometry(0.31, 0.13, 10, 22).rotateX(Math.PI / 2), "#1a1b1e", place(x + (i % 2) * 0.05, 0.24 + i * 0.245, z));
    for (const [x, z, p] of [[7.4, 1.4, c.blue], [8.1, 1.9, c.green]] as const) k.add(tube(0.3, 0.92, 18), p, place(x, 0.55, z)).add(new TorusGeometry(0.305, 0.018, 6, 22).rotateX(Math.PI / 2), "#20232a", place(x, 0.7, z));
    metal.add(tube(0.045, 0.6, 8), "#8f959d", place(-6.4, 5.4, 3.9)).add(tube(0.045, 0.6, 8), "#8f959d", place(6.4, 5.4, 3.9));
  }, (g) => { const s = flatText(11, 0.86, (pen) => { pen.fillStyle = c.yellow; pen.fillRect(0, 0, 1100, 86); pen.fillStyle = c.asphalt; write(pen, "UNDER THE HOOD  AUTO & AI", 550, 45, 900, 62); }); s.position.set(0, 4.63, 4.32); g.add(s); });
}

/** Module 3: a brick school with a flagpole and a bus loop. */
export function school(c: Colors, panes: Panes) {
  return make(panes, (t) => {
    const { k, metal } = t, brick = "#a5573f", stone = "#e2dccd";
    k.add(plain(26, 0.16, 17), "#a9a69e", place(0, 0, 3.4)).add(plain(23, 5.6, 7), brick, place(0, 2.8, -2)).add(plain(23.5, 0.42, 7.5), stone, place(0, 5.75, -2)).add(plain(23.2, 0.5, 7.2), "#8d8a83", place(0, 0.3, -2)).add(plain(23.1, 0.22, 7.1), stone, place(0, 2.95, -2));
    k.add(plain(5.6, 6.7, 1.7), brick, place(0, 3.35, 1.9)).add(gable(6.3, 2.2, 1.35), stone, place(0, 6.7, 1.9));
    for (const x of [-2.15, -0.75, 0.75, 2.15]) k.add(tube(0.17, 3.0, 14, 0.15), stone, place(x, 1.65, 3.55)); k.add(plain(5.4, 0.42, 1.5), stone, place(0, 3.35, 3.2)).add(plain(5.6, 0.24, 2.3), "#c9c4b7", place(0, 0.12, 3.6));
    t.glass.push(plain(1.9, 2.4, 0.08).applyMatrix4(place(0, 1.45, 2.78)));
    for (const y of [1.75, 4.35]) for (const x of [-10, -7.7, -5.4, 5.4, 7.7, 10]) windowAt(t, x, y, 1.5, 1.45, 1.45, stone);
    windowAt(t, 0, 5.1, 2.75, 1.5, 1.4, stone);
    metal.add(tube(0.07, 9.5, 12, 0.045), "#c9cdd2", place(-8.6, 4.75, 7.4)).add(new SphereGeometry(0.12, 14, 10), c.gold, place(-8.6, 9.55, 7.4));
    k.add(plain(2.3, 1.35, 0.03), c.green, place(-7.42, 8.7, 7.4)).add(plain(2.3, 0.2, 0.034), c.yellow, place(-7.42, 8.7, 7.4));
    for (const x of [-4.6, 4.6]) k.add(block(2.8, 0.5, 0.9, 0.1), "#7d5a43", place(x, 0.3, 3.6)).add(new SphereGeometry(0.62, 14, 10).scale(1.9, 0.75, 0.7), "#58752f", place(x, 0.72, 3.6));
  }, (g) => { const s = flatText(4.4, 0.62, (pen) => { pen.fillStyle = "#e2dccd"; pen.fillRect(0, 0, 440, 62); pen.fillStyle = c.asphalt; write(pen, "HIGH SCHOOL", 220, 33, 380, 46); }); s.position.set(0, 3.36, 3.97); g.add(s); });
}
export function bus(c: Colors, panes: Panes) {
  return make(panes, (t) => {
    const { k, metal } = t, y = "#f2ab1d";
    k.add(block(2.35, 2.05, 7.9, 0.22, 4), y, place(0, 1.95, 0.6)).add(block(2.2, 1.0, 1.8, 0.2, 4), y, place(0, 1.25, -3.9)).add(plain(2.2, 0.3, 9.4), "#17181b", place(0, 0.62, 0));
    for (const h of [1.38, 1.72]) for (const s of [-1, 1]) k.add(plain(0.03, 0.07, 7.6), "#1a1b1e", place(s * 1.185, h, 0.6));
    for (const s of [-1, 1]) for (let i = 0; i < 8; i++) t.glass.push(plain(0.05, 0.66, 0.76).applyMatrix4(place(s * 1.165, 2.32, -2.55 + i * 0.92)));
    t.glass.push(plain(1.95, 0.86, 0.05).applyMatrix4(place(0, 2.35, -3.36)), plain(1.6, 0.7, 0.05).applyMatrix4(place(0, 2.35, 4.56)));
    for (const z of [-3.7, 3.0]) for (const s of [-1, 1]) { k.add(tube(0.5, 0.3, 28).rotateZ(Math.PI / 2), "#141518", place(s * 0.98, 0.5, z)); metal.add(tube(0.25, 0.32, 20).rotateZ(Math.PI / 2), "#c5c9ce", place(s * 0.98, 0.5, z)); }
    k.add(block(2.4, 0.26, 0.14, 0.05), "#17181b", place(0, 0.62, -4.86)).add(block(2.3, 0.26, 0.14, 0.05), "#17181b", place(0, 0.62, 4.62)); metal.add(plain(1.2, 0.5, 0.05), "#2b2d32", place(0, 1.15, -4.81));
    for (const s of [-1, 1]) { t.heads.push(new SphereGeometry(0.13, 14, 10).applyMatrix4(place(s * 0.85, 1.2, -4.76))); for (const z of [-3.34, 4.56]) k.add(new SphereGeometry(0.1, 12, 8), z < 0 ? c.red : c.red, place(s * 0.8, 2.85, z)); }
  }, (g) => { for (const [z, turn] of [[4.585, 0], [-3.375, Math.PI]] as const) { const s = flatText(1.7, 0.24, (pen) => { pen.fillStyle = "#f2ab1d"; pen.fillRect(0, 0, 170, 24); pen.fillStyle = c.asphalt; write(pen, "SCHOOL BUS", 85, 12.5, 150, 21); }, { sharp: 5 }); s.position.set(0, 2.86, z); s.rotation.y = turn; g.add(s); } });
}

/** A house. The Drive happens in one of these. */
export function house(panes: Panes, look: { wall: string; roof: string; w?: number; two?: boolean; lit?: boolean }) {
  const w = look.w ?? 7.4, h = look.two ? 5.2 : 2.9, d = 6;
  const dark = { ...panes, material: new MeshStandardMaterial({ color: "#141a22", roughness: 0.1 }) } as Panes;
  return make(look.lit === false ? dark : panes, (t) => {
    const { k } = t, trim = "#ece7dc";
    k.add(plain(w, h, d), look.wall, place(0, h / 2, 0)).add(plain(w + 0.1, 0.35, d + 0.1), "#7f7b73", place(0, 0.15, 0)).add(gable(w + 0.9, d + 0.8, 2.3), look.roof, place(0, h, 0)).add(plain(w + 0.95, 0.16, 0.1), trim, place(0, h + 0.06, d / 2 + 0.42));
    k.add(plain(0.8, 1.9, 0.8), "#8a5a48", place(w * 0.27, h + 1.7, -1)).add(plain(2.9, 0.18, 1.7), "#b0a99c", place(-w * 0.22, 0.16, d / 2 + 0.85)).add(gable(3.1, 1.8, 0.85), look.roof, place(-w * 0.22, 2.5, d / 2 + 0.85));
    for (const x of [-1.25, 1.25]) k.add(plain(0.14, 2.35, 0.14), trim, place(-w * 0.22 + x, 1.3, d / 2 + 1.55));
    k.add(plain(1.0, 2.05, 0.1), "#5b2f28", place(-w * 0.22, 1.22, d / 2 + 0.03)); t.glass.push(plain(0.6, 0.34, 0.05).applyMatrix4(place(-w * 0.22, 1.95, d / 2 + 0.09)));
    windowAt(t, w * 0.23, 1.55, d / 2, 1.8, 1.25, trim);
    if (look.two) { windowAt(t, w * 0.23, 4.05, d / 2, 1.2, 1.2, trim); windowAt(t, -w * 0.22, 4.15, d / 2, 1.2, 1.1, trim); }
    for (const z of [-1.4, 1.2]) for (const s of [-1, 1]) windowAt(t, (s * w) / 2, 1.55, z, 1.1, 1.15, trim, (s * Math.PI) / 2);
    for (let i = 0; i < 3; i++) k.add(new SphereGeometry(0.42, 12, 8).scale(1.2, 0.8, 0.9), "#4c6a2f", place(w * 0.08 + i * 0.95, 0.35, d / 2 + 0.55));
  });
}

/** The end of the road: the license office, bright at night. */
export function office(c: Colors, panes: Panes) {
  return make(panes, (t) => {
    const { k, metal } = t, stone = "#ece6d8";
    k.add(plain(25, 0.18, 19), "#8f8d87", place(0, 0, 4)).add(plain(18, 4.6, 8), stone, place(0, 2.3, -1)).add(plain(18.4, 0.5, 8.4), "#d6cfbe", place(0, 4.75, -1)).add(plain(17, 0.7, 0.4), "#9a978f", place(0, 0.35, 3.1));
    k.add(plain(19.6, 0.36, 3.4), c.green, place(0, 3.72, 4.5)).add(plain(19.7, 0.08, 3.5), c.white, place(0, 3.5, 4.5));
    for (const x of [-9.2, -5.5, 5.5, 9.2]) k.add(plain(0.36, 3.6, 0.36), stone, place(x, 1.8, 5.8));
    for (const x of [-6.7, -3.9, 3.9, 6.7]) { t.glass.push(plain(2.4, 2.35, 0.08).applyMatrix4(place(x, 1.95, 3.03))); for (const e of [-1.24, 0, 1.24]) metal.add(plain(0.07, 2.45, 0.12), "#3a3f49", place(x + e, 1.95, 3.07)); metal.add(plain(2.55, 0.07, 0.12), "#3a3f49", place(x, 3.15, 3.07)).add(plain(2.55, 0.07, 0.12), "#3a3f49", place(x, 0.76, 3.07)); }
    t.glass.push(plain(2.5, 2.7, 0.08).applyMatrix4(place(0, 1.5, 3.06))); metal.add(plain(0.07, 2.7, 0.14), "#3a3f49", place(0, 1.5, 3.1)).add(plain(2.7, 0.1, 0.14), "#3a3f49", place(0, 2.88, 3.1));
    for (const x of [-7, -3.5, 0, 3.5, 7]) t.heads.push(plain(1.5, 0.05, 0.24).applyMatrix4(place(x, 3.45, 4.5)));
    for (let i = 0; i < 7; i++) k.add(plain(0.1, 0.02, 4.4), "#e9e6de", place(-9 + i * 3, 0.105, 10.4));
    for (const x of [-8, 8]) k.add(block(3.4, 0.5, 1, 0.1), "#7d5a43", place(x, 0.3, 7)).add(new SphereGeometry(0.6, 14, 10).scale(2.3, 0.7, 0.72), "#4e6c30", place(x, 0.7, 7));
  }, (g) => {
    const s = flatText(12.6, 1.55, (pen) => { pen.fillStyle = "#0b6e4f"; roundRect(pen, 0, 0, 1260, 155, 18); pen.fill(); pen.strokeStyle = c.white; pen.lineWidth = 6; roundRect(pen, 9, 9, 1242, 137, 12); pen.stroke(); pen.fillStyle = c.white; write(pen, "STATE OF LEARNING LICENSE OFFICE", 630, 80, 1120, 88); }, { glow: 0.55, sharp: 1.5 });
    s.position.set(0, 5.95, 4.0); g.add(s);
    const back = new Mesh(plain(12.8, 1.72, 0.3), new MeshStandardMaterial({ color: "#2b3038", roughness: 0.5 })); back.position.set(0, 5.95, 3.82); g.add(back);
    const light = new Mesh(new PlaneGeometry(30, 17).rotateX(-Math.PI / 2), panes.pool); light.position.set(0, 0.14, 8); g.add(light);
  });
}

export function streetLamp(panes: Panes, reach = 2.6) {
  return make(panes, ({ metal, heads }) => {
    metal.add(tube(0.1, 7.4, 12, 0.065), "#737982", place(0, 3.7, 0)).add(tube(0.17, 0.5, 12), "#5d636c", place(0, 0.25, 0)).add(tube(0.045, reach, 8).rotateZ(Math.PI / 2), "#737982", place(-reach / 2, 7.35, 0)).add(block(0.85, 0.13, 0.3, 0.05), "#4a4f58", place(-reach, 7.37, 0));
    heads.push(plain(0.62, 0.04, 0.2).applyMatrix4(place(-reach, 7.29, 0)));
  }, (g) => { const p = new Mesh(new PlaneGeometry(13, 13).rotateX(-Math.PI / 2), panes.pool); p.position.set(-reach, 0.07, 0); g.add(p); });
}
export function cone() {
  const k = kit(), orange = "#f0641e";
  k.add(block(0.42, 0.045, 0.42, 0.02), "#25272b", place(0, 0.03, 0)).add(tube(0.15, 0.24, 20, 0.115), orange, place(0, 0.17, 0)).add(tube(0.115, 0.12, 20, 0.095), "#f7f5f0", place(0, 0.35, 0)).add(tube(0.095, 0.12, 20, 0.075), orange, place(0, 0.47, 0)).add(tube(0.075, 0.1, 20, 0.06), "#f7f5f0", place(0, 0.58, 0)).add(tube(0.06, 0.16, 20, 0.035), orange, place(0, 0.71, 0));
  return k.shape();
}
/** A mast with three signals over the lanes. `set` picks the lit lamp. */
export function signals(long = 8.5) {
  const k = kit(), group = new Group(), lamps: MeshStandardMaterial[] = ["#ff2a1f", "#ffb21e", "#22e58a"].map((e) => new MeshStandardMaterial({ color: "#16181b", emissive: e, emissiveIntensity: 0.04, roughness: 0.3 }));
  k.add(tube(0.17, 6.4, 14, 0.13), "#7c828b", place(0, 3.2, 0)).add(tube(0.1, long, 12, 0.07).rotateZ(Math.PI / 2), "#7c828b", place(-long / 2, 6.1, 0)).add(tube(0.3, 0.3, 14), "#696f78", place(0, 0.15, 0));
  for (const x of [-long * 0.55, -long * 0.95]) {
    k.add(block(0.46, 1.36, 0.34, 0.06), "#23262c", place(x, 5.55, 0.05)).add(plain(0.74, 1.62, 0.04), "#101215", place(x, 5.55, -0.1));
    lamps.forEach((m, i) => { const y = 5.98 - i * 0.43; const lens = new Mesh(new SphereGeometry(0.155, 20, 12, 0, 6.29, 0, 1.2).rotateX(Math.PI / 2), m); lens.position.set(x, y, 0.13); group.add(lens); k.add(new CylinderGeometry(0.18, 0.18, 0.26, 20, 1, true, Math.PI * 0.5, Math.PI).rotateX(Math.PI / 2), "#17191d", place(x, y, 0.3)); });
  }
  group.add(k.mesh(matte({ side: DoubleSide, roughness: 0.55 })));
  return Object.assign(group, { set(n: 0 | 1 | 2) { lamps.forEach((m, i) => { m.emissiveIntensity = i === n ? 5.5 : 0.04; }); } });
}
/** A checkered start arch for the Test Track. */
export function arch(c: Colors, width = 11) {
  const k = kit(), group = new Group();
  for (const s of [-1, 1]) k.add(block(0.7, 5.4, 0.7, 0.06), c.asphalt2, place((s * width) / 2, 2.7, 0)).add(block(0.74, 0.5, 0.74, 0.06), c.yellow, place((s * width) / 2, 1.0, 0)).add(block(1.1, 0.4, 1.1, 0.08), "#a9a69e", place((s * width) / 2, 0.2, 0));
  k.add(block(width + 0.9, 1.5, 0.62, 0.06), c.asphalt2, place(0, 5.7, 0));
  group.add(k.mesh(matte({ roughness: 0.5 })));
  const front = (turn: number) => { const f = flatText(width + 0.6, 1.24, (pen) => { const W = (width + 0.6) * 100; for (let i = 0; i < W / 31; i++) for (let j = 0; j < 4; j++) { pen.fillStyle = (i + j) % 2 ? c.white : c.asphalt; pen.fillRect(i * 31, j * 31, 31, 31); } pen.fillStyle = c.blue; roundRect(pen, W * 0.17, 12, W * 0.66, 100, 10); pen.fill(); pen.fillStyle = c.white; write(pen, "TEST TRACK", W / 2, 64, W * 0.6, 84); }); f.position.set(0, 5.7, turn ? -0.32 : 0.32); f.rotation.y = turn; group.add(f); };
  front(0);
  return group;
}
/** A billboard on two wooden legs with lamps along the bottom. */
export function billboard(panes: Panes, w: number, h: number, draw: (pen: Pen) => void) {
  const lift = 2.6, group = make(panes, ({ k, metal, heads }) => {
    for (const x of [-0.36, 0.36]) k.add(plain(0.3, lift + h, 0.3), "#6b5642", place(x * w, (lift + h) / 2, -0.35)).add(plain(0.2, lift + h * 0.7, 0.2), "#5c4937", place(x * w, (lift + h * 0.6) / 2, -1.3, 0, 0.32));
    k.add(block(w + 0.4, h + 0.4, 0.2, 0.05), "#e7e2d6", place(0, lift + h / 2, -0.1)).add(plain(w + 0.5, 0.1, 0.9), "#7a6652", place(0, lift - 0.28, 0.35));
    for (const x of [-0.3, 0, 0.3]) { metal.add(tube(0.03, 1.1, 8).rotateX(Math.PI / 2.6), "#555b64", place(x * w, lift - 0.02, 0.6)); heads.push(plain(0.44, 0.07, 0.16).applyMatrix4(place(x * w, lift + 0.2, 1.05))); }
  });
  const s: Plate = plate(rect(w, h, 0.02), w, h, draw, { sharp: 1.4 });
  s.position.set(0, lift + h / 2, 0.06);
  group.add(s);
  return Object.assign(group, { plate: s });
}
export { Shape, Vector2 };
