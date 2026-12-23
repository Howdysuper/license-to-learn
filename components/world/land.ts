// components/world/land.ts: the ground a scene is built on. Give it a route (how the road bends and climbs) and it grows the
// highway, hills, grass, trees, guard rails and power lines around it. Everything comes from numbers, so nothing is downloaded.
import { BufferAttribute, BufferGeometry, Color, DoubleSide, Group, InstancedMesh, Mesh, MeshLambertMaterial, MeshStandardMaterial, Object3D, Quaternion, Vector3, type Material } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { between, breath, bumps, clamp, dice, kit, layers, matte, mix, place, plain, skin, steel, tube, type Colors } from "./parts";

export type Route = {
  from: number; to: number;
  /** Metres left or right, and up, after d metres of road. */ bend: (d: number) => number; rise: (d: number) => number;
  /** Half the paved width, and 1 where the road is a three-lane highway (0 is one lane each way). */ half: (d: number) => number; wide: (d: number) => number;
  /** Flat, treeless places for buildings: how far along, how far to the side, and how big. */ pads?: [number, number, number][];
  trees?: number; grass?: number; seed?: number; rails?: [number, number, 1 | -1][]; poles?: [number, number][]; /** Views to keep open: from, to, and how far left and right. No trees grow here. */ views?: [number, number, number, number][]; pines?: boolean; far?: boolean;
};
export const NOISE = `
  float rnd(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float bump(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(rnd(i), rnd(i + vec2(1., 0.)), f.x), mix(rnd(i + vec2(0., 1.)), rnd(i + vec2(1., 1.)), f.x), f.y); }`;
export type Shader = { uniforms: Record<string, { value: unknown }>; vertexShader: string; fragmentShader: string };
export const patch = <M extends Material>(m: M, key: string, edit: (s: Shader) => void) => { m.onBeforeCompile = edit as M["onBeforeCompile"]; m.customProgramCacheKey = () => key; return m; };
/** Leaves are lit as if they were part of a round tree, not as flat cards with a dark side. */
const roundLight = (s: Shader) => { s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;"); };

export async function createLand(c: Colors, route: Route) {
  const { from, to, bend, rise, half, wide, pads = [], trees = 1, grass = 1, seed = 5 } = route;
  const group = new Group(), wind = { value: 0 }, rand = dice(seed);
  const heading = (d: number) => Math.atan2(bend(d - 0.5) - bend(d + 0.5), 1);
  const height = (d: number, off: number) => {
    const edge = Math.abs(off) - half(d), away = between(edge, 5, 70);
    let y = -0.16 * between(edge, -0.4, 1.2) - 0.35 * between(edge, 1, 4) * (1 - between(edge, 5, 9)) + away * (layers(off * 0.011 + 3 + seed, d * 0.011) - 0.36) * 34 + between(edge, 3, 14) * (bumps(off * 0.09, d * 0.09) - 0.5) * 0.9;
    for (const [pd, po, r] of pads) y = mix(rise(pd) - rise(d), y, Math.max(between(Math.hypot(d - pd, off - po), r, r + 16), 1 - between(edge, 0.5, 5)));
    return y - (edge < 0 ? 0.1 : 0);
  };
  const at = (d: number, off = 0, up = 0) => new Vector3(bend(d) + off, rise(d) + up, -d);
  const ground = (d: number, off: number) => at(d, off, height(d, off));
  const free = (d: number, off: number, room: number) => Math.abs(off) - half(d) > room && pads.every(([pd, po, r]) => Math.hypot(d - pd, off - po) > r + room * 0.6) && (room < 2 || (route.views ?? []).every(([a, b, l, q]) => d < a || d > b || off < l || off > q));

  // ── Hills ── rows across the road; close together near it, far apart at the horizon
  const across = 38, side = (v: number) => { const s = v * 2 - 1; return Math.sign(s) * (Math.abs(s) * 9 + Math.abs(s) ** 3.1 * 250); };
  const rows = Math.round((to - from) / 3.4);
  const hills = skin(across * 2, rows, (u, v) => { const d = from + v * (to - from), off = side(1 - u); const p = ground(d, off); return [p.x, p.y, p.z]; });
  hills.computeVertexNormals();
  const tones = [new Color("#5f7a34"), new Color("#7e8f3c"), new Color("#a39a4e"), new Color("#4c6a30")], tone = new Color(), tint = new Float32Array(hills.attributes.position.count * 3);
  const shade = (x: number, z: number) => tone.copy(tones[0]).lerp(tones[1], bumps(x * 0.03, z * 0.03)).lerp(tones[2], between(bumps(x * 0.013 + 9, z * 0.013), 0.5, 0.95) * 0.75).lerp(tones[3], between(bumps(x * 0.05 + 40, z * 0.05), 0.62, 1) * 0.7);
  for (let i = 0, p = hills.attributes.position; i < p.count; i++) { shade(p.getX(i), p.getZ(i)); const near = between(Math.abs(side((i % (across * 2 + 1)) / (across * 2))) - half(-p.getZ(i)), 0.1, 1.6); tone.lerp(new Color("#8d8064"), (1 - near) * 0.8); tint.set([tone.r, tone.g, tone.b], i * 3); }
  hills.setAttribute("color", new BufferAttribute(tint, 3));
  const soil = new Mesh(hills, patch(new MeshLambertMaterial({ vertexColors: true }), "soil", (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 spot;").replace("#include <begin_vertex>", "#include <begin_vertex>\nspot = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 spot;${NOISE}`).replace("#include <color_fragment>", `#include <color_fragment>
      float close = 1.0 - smoothstep(20.0, 90.0, length(vViewPosition));
      diffuseColor.rgb *= 0.86 + 0.28 * bump(spot.xz * 0.7) + close * 0.22 * (bump(spot.xz * vec2(9.0, 7.0)) - 0.5);`);
  }));
  soil.receiveShadow = true;
  group.add(soil);

  await breath();
  // ── Road ── one strip; the paint lines, tire marks and speckle are drawn by its shader, so they stay crisp
  const steps = Math.round((to - from) / 1.5), road = skin(4, steps, (u, v) => { const d = from + v * (to - from); const p = at(d, (1 - u * 2) * half(d), 0.02 - Math.abs(u * 2 - 1) * 0.05); return [p.x, p.y, p.z]; });
  const lay = new Float32Array((steps + 1) * 5 * 4);
  for (let j = 0, k = 0; j <= steps; j++) { const d = from + (j / steps) * (to - from); for (let i = 0; i <= 4; i++, k += 4) lay.set([(1 - i / 2) * half(d), d, half(d), wide(d)], k); }
  road.setAttribute("lay", new BufferAttribute(lay, 4));
  road.computeVertexNormals();
  const tar = new Mesh(road, patch(new MeshStandardMaterial({ color: "#474b53", roughness: 0.86, metalness: 0, envMapIntensity: 0.8 }), "tar", (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 lay; varying vec4 way;").replace("#include <begin_vertex>", "#include <begin_vertex>\nway = lay;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec4 way;${NOISE}
      float stripe(float x, float w) { float f = fwidth(x); return 1.0 - smoothstep(w, w + f * 1.1 + 0.002, abs(x)); }
      float dash(float d, float on, float gap) { float t = mod(d, on + gap), f = fwidth(d) + 0.001; return smoothstep(0.0, f, t) * (1.0 - smoothstep(on, on + f, t)); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        float x = way.x, d = way.y, h = way.z, big = step(0.5, way.w), near = 1.0 - smoothstep(12.0, 60.0, length(vViewPosition));
        float worn = bump(vec2(x * 0.8, d * 0.09)) * 0.5 + bump(vec2(x * 2.6, d * 0.5)) * 0.5, speck = bump(vec2(x, d) * 34.0);
        diffuseColor.rgb *= 0.88 + 0.22 * worn + near * 0.34 * (speck - 0.5);
        float lane = big > 0.5 ? mod(x + 1.8, 3.6) - 1.8 : abs(x) - 1.85;
        diffuseColor.rgb *= 1.0 - 0.13 * (exp(-pow((abs(lane) - 0.78) * 3.2, 2.0)));
        float joint = stripe(mod(d + 31.0, 47.0) - 23.0, 0.02) * 0.5; diffuseColor.rgb *= 1.0 - joint;
        float rub = 0.72 + 0.28 * smoothstep(0.2, 0.5, bump(vec2(x * 11.0, d * 4.0)));
        float edge = stripe(abs(x) - (h - 1.0), 0.06);
        float mid = big > 0.5 ? stripe(abs(x) - 1.8, 0.065) * dash(d, 3.0, 6.0) : 0.0;
        float yellow = (1.0 - big) * max(stripe(x - 0.11, 0.05), stripe(x + 0.11, 0.05) * max(dash(d, 3.0, 5.0), step(0.5, fract(d / 190.0))));
        yellow = max(yellow, big * edge * step(x, 0.0)); edge *= 1.0 - big * step(x, 0.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.80, 0.77), max(edge, mid) * rub);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.56, 0.06), yellow * rub);
        float painted = max(max(edge, mid), yellow);`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor - 0.16 * worn, 0.55, painted * 0.7);");
  }));
  tar.receiveShadow = true;
  group.add(tar);

  // ── Things that repeat ── drawn as one group per stretch of road, so stretches behind you cost nothing
  const spare = new Object3D(), STRETCH = 70;
  const bins_: { many: InstancedMesh; d: number; near: number; far: number }[] = [];
  const scatter = (shape: BufferGeometry, material: Material, spots: { p: Vector3; size: number; turn: number; tall?: number; tint?: Color }[], shadows = true, near = -999, far = 500) => {
    const bins = new Map<number, typeof spots>();
    for (const s of spots) { const b = Math.floor(-s.p.z / STRETCH) * 2 + (s.p.x > bend(-s.p.z) ? 1 : 0); bins.set(b, [...(bins.get(b) ?? []), s]); }
    for (const [bin, list] of bins) {
      const many = new InstancedMesh(shape, material, list.length);
      list.forEach((s, i) => {
        spare.position.copy(s.p); spare.rotation.set(0, s.turn, 0); spare.scale.set(s.size, s.size * (s.tall ?? 1), s.size); spare.updateMatrix();
        many.setMatrixAt(i, spare.matrix);
        if (s.tint) many.setColorAt(i, s.tint);
      });
      many.castShadow = shadows;
      many.receiveShadow = !shadows;
      many.computeBoundingSphere();
      many.matrixAutoUpdate = false;
      bins_.push({ many, d: (Math.floor(bin / 2) + 0.5) * STRETCH, near, far });
      group.add(many);
    }
  };
  const { blades, leaves } = growing(wind);

  await breath();
  if (grass > 0) {
    const g = tuft();
    const tufts = [];
    for (let n = Math.round((to - from) * 42 * grass); n > 0; n--) {
      const d = from + rand() * (to - from), out = 0.5 + rand() ** 1.7 * 17, off = (rand() < 0.5 ? -1 : 1) * (half(d) + out);
      if (!free(d, off, 0.35) || bumps(off * 0.3, d * 0.3) < 0.24) continue;
      const p = ground(d, off);
      tufts.push({ p, size: 0.75 + rand() * 0.9, turn: rand() * 6.28, tint: shade(p.x, p.z).clone().multiplyScalar(0.95 + rand() * 0.35) });
    }
    scatter(g, blades, tufts, false, -999, 118);
  }

  await breath();
  if (trees > 0) {
    const kinds = [leafy(11), leafy(23), leafy(37)], light = [leafy(11, 0.26), leafy(23, 0.26), leafy(37, 0.26)], pine = [conifer(3), conifer(8)], thin = [conifer(3, 5, 9), conifer(8, 5, 9)];
    await breath();
    const greens = ["#ffffff", "#e8f0c8", "#d9e8b0", "#fff0b8", "#ffd98a", "#f4a860", "#cfe0c0"].map((h) => new Color(h));
    const near: Record<string, { p: Vector3; size: number; turn: number; tall: number; tint: Color }[]> = {};
    const grow = (kind: string, d: number, off: number, size: number) => { const p = ground(d, off); p.y -= 0.15; (near[kind] ??= []).push({ p, size, turn: rand() * 6.28, tall: 0.9 + rand() * 0.3, tint: greens[Math.floor(rand() ** 1.5 * greens.length)].clone().multiplyScalar(0.85 + rand() * 0.3) }); };
    for (let n = Math.round((to - from) * 0.62 * trees); n > 0; n--) {
      const d = from + rand() * (to - from), off = (rand() < 0.5 ? -1 : 1) * (half(d) + 7 + rand() ** 1.5 * 48);
      if (!free(d, off, 6) || bumps(off * 0.045 + 7, d * 0.045) < 0.36) continue;
      const pines = route.pines || bumps(off * 0.02 + 70, d * 0.02) > 0.56;
      grow(pines ? `p${n % 2}` : `l${n % 3}`, d, off, pines ? 0.8 + rand() * 0.75 : 0.72 + rand() * 0.62);
    }
    // Close trees have every leaf; far ones have a quarter as many, but bigger. You can't tell at that distance.
    for (const [k, list] of Object.entries(near)) { const n = +k[1], p = k[0] === "p"; scatter(p ? pine[n] : kinds[n], leaves, list, true, -999, 125); scatter(p ? thin[n] : light[n], leaves, list, false, 125, 420); }
    await breath();
    if (route.far !== false) {
      const wood = [], small = conifer(5, 5, 9), dark = new Color("#c9d6c4");
      for (let n = Math.round((to - from) * 3.4 * trees); n > 0; n--) {
        const d = from + rand() * (to - from), off = (rand() < 0.5 ? -1 : 1) * (half(d) + 44 + rand() * 170);
        if (bumps(off * 0.016 + 3, d * 0.016) < 0.42) continue;
        const p = ground(d, off); p.y -= 0.3;
        wood.push({ p, size: 0.9 + rand() * 0.9, turn: rand() * 6.28, tall: 0.9 + rand() * 0.4, tint: dark.clone().multiplyScalar(0.75 + rand() * 0.45) });
      }
      scatter(small, leaves, wood, false, -999, 640);
    }
  }

  await breath();
  // ── Guard rails, markers and power lines ──
  const metal = kit(), dull = kit();
  for (const [a, b, s] of route.rails ?? []) {
    const profile: [number, number][] = [[0.0, 0.42], [0.075, 0.46], [0.075, 0.52], [0, 0.575], [0.075, 0.63], [0.075, 0.69], [0, 0.73]], n = Math.ceil((b - a) / 2);
    const rail = skin(profile.length - 1, n, (u, v) => { const d = a + v * (b - a), [o, y] = profile[Math.round(u * (profile.length - 1))], end = 1 - between(Math.min(d - a, b - d), 0, 5); const p = at(d, s * (half(d) + 0.75 - o), y - end * 0.62); return [p.x, p.y, p.z]; });
    rail.computeVertexNormals();
    metal.add(rail, "#b6bbc2");
    for (let d = a + 3; d < b - 3; d += 2) metal.add(plain(0.11, 0.78, 0.14), "#8b9098", place(...at(d, s * (half(d) + 0.86), 0.32).toArray(), heading(d)));
  }
  for (const [a, b] of route.poles ?? []) {
    let last: Vector3[] | null = null;
    for (let d = a; d <= b; d += 36) {
      const off = -(half(d) + 9.5), foot = ground(d, off), y = foot.y, turn = heading(d);
      dull.add(tube(0.15, 9.6, 10, 0.1), "#6d5844", place(foot.x, y + 4.6, foot.z)).add(plain(2.5, 0.12, 0.1), "#5f4c3a", place(foot.x, y + 8.7, foot.z, turn)).add(plain(1.7, 0.1, 0.09), "#5f4c3a", place(foot.x, y + 7.8, foot.z, turn));
      const ends = [-1.1, 0, 1.1].map((x) => new Vector3(foot.x + Math.cos(turn) * x, y + 8.86, foot.z - Math.sin(turn) * x));
      ends.forEach((e) => dull.add(tube(0.045, 0.16, 8), "#c9d2d6", place(e.x, e.y, e.z)));
      if (last) ends.forEach((e, i) => dull.add(skin(3, 10, (u, v) => { const p = last![i].clone().lerp(e, v), q = u * 6.283; return [p.x + Math.cos(q) * 0.014, p.y + 0.08 - Math.sin(v * Math.PI) * 0.75 + Math.sin(q) * 0.014, p.z]; }), "#24262a"));
      last = ends;
    }
  }
  if (!metal.empty()) group.add(metal.mesh(steel({ roughness: 0.5, side: DoubleSide })));
  if (!dull.empty()) group.add(dull.mesh(matte()));

  return { group, at, ground, height, heading, half, route, blow: (seconds: number) => { wind.value = seconds; },
    /** Shows only the stretches the camera at `d` could see. */ see(d: number) { for (const b of bins_) { const ahead = b.d - d, away = Math.abs(ahead); b.many.visible = ahead > -STRETCH && away >= b.near && away < b.far; } } };
}
export type Land = Awaited<ReturnType<typeof createLand>>;

/** Paint for grass and leaves that bends in the wind. `wind` is the clock, shared by everything that sways. */
export function growing(wind: { value: number }) {
  const sway = (strength: string, more = "") => (s: Shader) => {
    s.uniforms.wind = wind;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float wind;").replace("#include <begin_vertex>", `#include <begin_vertex>
      { vec4 root = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float gust = sin(wind * 1.3 + root.x * 0.11 + root.z * 0.07) * 0.6 + sin(wind * 3.1 + root.x * 0.9 + root.z * 0.6) * 0.4;
        ${more} transformed.x += gust * ${strength}; transformed.z += gust * 0.6 * ${strength}; }`);
    roundLight(s);
  };
  return {
    blades: patch(new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), "blades", sway("position.y * 0.16", "float far = length((modelViewMatrix * root).xyz); transformed *= 1.0 - smoothstep(50.0, 85.0, far);")),
    leaves: patch(new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), "leaves", sway("smoothstep(1.0, 7.0, position.y) * 0.09")),
  };
}
/** A tuft of grass: six leaning blades, dark at the root. */
export function tuft() {
  const blades = 6, spots = new Float32Array(blades * 9), color = new Float32Array(blades * 9), up = new Float32Array(blades * 9), g = new BufferGeometry(), r = dice(9);
  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * 6.28 + r(), lean = 0.08 + r() * 0.2, h = 0.3 + r() * 0.34, w = 0.035 + r() * 0.03, cx = Math.cos(a) * 0.1 * r(), cz = Math.sin(a) * 0.1 * r();
    spots.set([cx - Math.sin(a) * w, -0.05, cz + Math.cos(a) * w, cx + Math.sin(a) * w, -0.05, cz - Math.cos(a) * w, cx + Math.cos(a) * lean, h, cz + Math.sin(a) * lean], i * 9);
    color.set([0.62, 0.62, 0.6, 0.62, 0.62, 0.6, 1.35, 1.32, 1.1], i * 9);
    up.set([0, 1, 0, 0, 1, 0, Math.cos(a) * 0.3, 0.95, Math.sin(a) * 0.3], i * 9);
  }
  g.setAttribute("position", new BufferAttribute(spots, 3)); g.setAttribute("color", new BufferAttribute(color, 3)); g.setAttribute("normal", new BufferAttribute(up, 3));
  return g;
}
/** A round tree: a trunk, and hundreds of little leaves spread over a few overlapping balls. */
export function leafy(seed: number, share = 1) {
  const r = dice(seed), trunk = tube(0.17, 2.7, 8, 0.1).toNonIndexed(), balls: [number, number, number, number][] = [[0, 4.5, 0, 1.75]];
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + r(), out = 0.9 + r() * 0.6; balls.push([Math.cos(a) * out, 3.4 + r() * 2.1, Math.sin(a) * out, 0.95 + r() * 0.55]); }
  const spots: number[] = [], norms: number[] = [], tints: number[] = [], p = new Vector3(), n = new Vector3(), a = new Vector3(), b = new Vector3(), v = new Vector3(), q = new Quaternion(), base = new Color("#53742c"), lit = new Color("#93ac45"), t = new Color();
  for (const [bx, by, bz, br] of balls) for (let i = 0, count = Math.max(8, Math.round(62 * br * br * share)), big = 1 / Math.sqrt(share); i < count; i++) {
    const up = 1 - (2 * (i + 0.5)) / count, turn = i * 2.39996, flat = Math.sqrt(1 - up * up);
    n.set(Math.cos(turn) * flat, up, Math.sin(turn) * flat);
    p.set(bx, by, bz).addScaledVector(n, br * (0.8 + r() * 0.24));
    q.setFromUnitVectors(new Vector3(0, 0, 1), n);
    const size = (0.2 + r() * 0.17) * big * 0.98, spin = r() * 6.28, tip = (r() - 0.5) * 1.3;
    a.set(Math.cos(spin), Math.sin(spin), tip * 0.5).normalize().applyQuaternion(q).multiplyScalar(size);
    b.set(-Math.sin(spin), Math.cos(spin), tip * 0.4).normalize().applyQuaternion(q).multiplyScalar(size * 0.72);
    v.set(p.x, (p.y - 3.6) * 0.8, p.z).normalize().lerp(n, 0.55).normalize();
    t.copy(base).lerp(lit, clamp((p.y - 2.6) / 3.6) * 0.75 + r() * 0.25).multiplyScalar(0.62 + 0.42 * clamp((p.y - 2.4) / 3));
    for (const [x, y] of [[-1, 0], [0, -1], [1, 0], [-1, 0], [1, 0], [0, 1]]) { spots.push(p.x + a.x * x + b.x * y, p.y + a.y * x + b.y * y, p.z + a.z * x + b.z * y); norms.push(v.x, v.y, v.z); tints.push(t.r, t.g, t.b); }
  }
  trunk.translate(0, 1.35, 0);
  const bark = new Color("#4f3d2c"), m = trunk.attributes.position.count, trunkTint = new Float32Array(m * 3).map((_, i) => [bark.r, bark.g, bark.b][i % 3]);
  trunk.deleteAttribute("uv"); trunk.setAttribute("color", new BufferAttribute(trunkTint, 3));
  const crown = new BufferGeometry();
  crown.setAttribute("position", new BufferAttribute(new Float32Array(spots), 3)); crown.setAttribute("normal", new BufferAttribute(new Float32Array(norms), 3)); crown.setAttribute("color", new BufferAttribute(new Float32Array(tints), 3));
  return mergeGeometries([trunk, crown])!;
}
/** A pine: ragged skirts of branches, each smaller than the one below. */
export function conifer(seed: number, skirts = 9, points = 15) {
  const r = dice(seed), spots: number[] = [], norms: number[] = [], tints: number[] = [], deep = new Color("#23412a"), tip = new Color("#5f8246"), t = new Color();
  const put = (x: number, y: number, z: number, nx: number, ny: number, nz: number, k: number) => { spots.push(x, y, z); const l = Math.hypot(nx, ny, nz) || 1; norms.push(nx / l, ny / l, nz / l); t.copy(deep).lerp(tip, k); tints.push(t.r, t.g, t.b); };
  for (let s = 0; s < skirts; s++) {
    const f = s / skirts, y = 0.9 + f * 6.2, wide = mix(1.75, 0.3, f ** 0.85), drop = 0.75 - f * 0.25, top = y + 1.15 - f * 0.2, off = r() * 6;
    for (let i = 0; i < points; i++) {
      const a = (i / points) * 6.283 + off, b = ((i + 0.5) / points) * 6.283 + off, e = ((i + 1) / points) * 6.283 + off, long = wide * (0.82 + r() * 0.34), dip = drop * (0.7 + r() * 0.5);
      for (const [q, w] of [[a, b], [b, e]] as const) {
        const first = q === a;
        put(0, top, 0, Math.cos(b) * 0.4, 1, Math.sin(b) * 0.4, 0.25 + f * 0.3);
        const inner = wide * 0.55;
        if (first) { put(Math.cos(w) * long, y - dip * 0.35, Math.sin(w) * long, Math.cos(w), 0.55, Math.sin(w), 1); put(Math.cos(q) * inner, y + 0.12, Math.sin(q) * inner, Math.cos(q), 0.4, Math.sin(q), 0.1); }
        else { put(Math.cos(w) * inner, y + 0.12, Math.sin(w) * inner, Math.cos(w), 0.4, Math.sin(w), 0.1); put(Math.cos(q) * long, y - dip * 0.35, Math.sin(q) * long, Math.cos(q), 0.55, Math.sin(q), 1); }
      }
    }
  }
  const trunk = tube(0.14, 1.6, 6, 0.1).toNonIndexed(), bark = new Color("#463628"), m = trunk.attributes.position.count;
  trunk.translate(0, 0.7, 0); trunk.deleteAttribute("uv");
  trunk.setAttribute("color", new BufferAttribute(new Float32Array(m * 3).map((_, i) => [bark.r, bark.g, bark.b][i % 3]), 3));
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(spots), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(norms), 3)); g.setAttribute("color", new BufferAttribute(new Float32Array(tints), 3));
  return mergeGeometries([trunk, g])!;
}
