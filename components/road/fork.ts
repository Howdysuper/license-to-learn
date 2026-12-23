// components/road/fork.ts: the next-word engine as a road. Each lane is exactly as wide as its word is likely (lanes.ts).
// The car takes the word that was chosen, the road widens again, and the next fork appears. When the sentence ends, the
// camera rises to show the whole sentence, with every road the car didn't take.
import { Group, MeshStandardMaterial, Raycaster, Vector2, Vector3, type Mesh } from "three";
import { createCar } from "@/components/world/car";
import { createEngine, wipe } from "@/components/world/engine";
import { NOISE, patch } from "@/components/world/land";
import { createMeadow } from "@/components/world/meadow";
import { colors, ease, loadFont, rect, roundRect, write, type Pen } from "@/components/world/parts";
import { guide, plate, post, stopSign, type Plate } from "@/components/world/signs";
import { createSky } from "@/components/world/sky";
import { TRUNK, percent, type Lane } from "./lanes";
import { dashes, ribbon, type Ribbon } from "./ribbon";
import { between, clamp, mix } from "./story";

const LONG = 14; // metres from the split to the signs
const MERGE = 9; // metres for a lane to widen back into a full road
const POINTS = 34;
const DRIVE = 1.9, RISE = 2.6; // seconds

type Board = { group: Group; face: Mesh; plates: Plate[]; stop: boolean; paint: (lane: Lane) => void };
type Way = Lane & { road: Ribbon; line: Ribbon; edges: Ribbon[]; board: Board; end: number; lift: number };
type Fork = { group: Group; ways: Way[]; x: number; z: number };
export type ForkScene = { show: (lanes: Lane[]) => void; drive: (word: string, next: Lane[] | null, still: boolean) => void; settle: (goal: number) => number; start: () => void; dispose: () => void };

export async function createFork(canvas: HTMLCanvasElement, onPick: (lane: Lane) => void, tooSlow?: () => void): Promise<ForkScene> {
  await loadFont();
  const c = colors(), engine = createEngine(canvas, { tooSlow });
  const { scene, camera, look } = engine;
  camera.fov = 28; // a long lens, so lanes far away still show their true share of the width
  camera.near = 0.5;
  const sky = createSky(engine.renderer, scene, { shadow: 30, turn: 85 }), meadow = createMeadow(), car = createCar(c, {});
  scene.add(meadow.group, car.car);

  /** Asphalt with a little speckle, so it doesn't look like gray paper. */
  const asphalt = (color: string) => patch(new MeshStandardMaterial({ color, roughness: 0.88 }), "fork-tar", (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 spot;").replace("#include <begin_vertex>", "#include <begin_vertex>\nspot = (modelMatrix * vec4(position, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 spot;${NOISE}`).replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= 0.86 + 0.2 * bump(spot.xz * vec2(1.6, 0.5)) + 0.16 * (bump(spot.xz * 24.0) - 0.5);");
  });
  const tar = asphalt("#454a53"), taken = asphalt("#5f6673"), white = new MeshStandardMaterial({ color: "#e6e4dc", roughness: 0.6 });
  const yellow = new MeshStandardMaterial({ color: c.yellow, roughness: 0.55 }), chosen = new MeshStandardMaterial({ color: c.yellow, emissive: c.yellow, emissiveIntensity: 0.55 });

  let forks: Fork[] = [], run: { way: Way; from: Fork; to: Fork | null; t: number } | null = null, ended = false, rise = 0, words = 0, time = 0.34, hot: Way | null = null, dirty = true, total = 0;
  const here = () => forks[forks.length - 1];
  const gap = () => (canvas.clientWidth < 560 ? 4.4 : 6);
  /** Where the middle of a lane is, u of the way from the split (0) to its sign (1). */
  const along = (w: Way, u: number) => ({ x: mix(w.start, w.end, between(u, 0, 1)), z: -LONG * u });

  function makeBoard(lane: Lane): Board {
    if (lane.word === ".") {
      const stop = stopSign(c, ["STOP"], 2.2), odds = guide(c, { w: 1.7, h: 0.72, fill: c.red, words: [percent(lane.p)] }), group = new Group().add(post(3.6), stop, odds);
      stop.position.y = 3.1;
      odds.position.y = 1.45;
      return { group, face: stop.face, plates: [stop, odds], stop: true, paint: (l) => odds.repaint((pen) => { pen.setTransform(2.6, 0, 0, 2.6, 0, 0); pen.fillStyle = c.red; pen.fillRect(0, 0, 170, 72); pen.strokeStyle = pen.fillStyle = c.white; pen.lineWidth = 4; roundRect(pen, 6, 6, 158, 60, 10); pen.stroke(); write(pen, percent(l.p), 85, 37, 130, 44); }) };
    }
    const draw = (l: Lane) => (pen: Pen) => {
      pen.fillStyle = l.rest ? c.gray : c.green; pen.fillRect(0, 0, 410, 216);
      pen.strokeStyle = c.white; pen.lineWidth = 6; roundRect(pen, 8, 8, 394, 200, 13); pen.stroke();
      pen.fillStyle = c.white; write(pen, l.word, 205, 78, 352, 92);
      pen.fillStyle = c.yellow; roundRect(pen, 125, 134, 160, 56, 9); pen.fill();
      pen.fillStyle = c.asphalt; write(pen, percent(l.p), 205, 163, 140, 50);
    };
    const sign = plate(rect(4.1, 2.16, 0.15), 4.1, 2.16, draw(lane), { sharp: 2.2, thick: 0.05 });
    sign.position.y = 2.5;
    return { group: new Group().add(post(2.4, -1.35), post(2.4, 1.35), sign), face: sign.face, plates: [sign], stop: false, paint: (l) => sign.repaint((pen) => { pen.setTransform(2.2, 0, 0, 2.2, 0, 0); draw(l)(pen); }) };
  }

  /** Lays every lane at its exact width and repaints its sign. Runs again while the temperature slider moves. */
  function shape(fork: Fork, lanes: Lane[]) {
    const likeliest = Math.max(...lanes.map((l) => l.p));
    fork.ways = lanes.map((lane, i) => {
      const old = fork.ways[i];
      let sign = old?.board;
      if (sign && sign.stop === (lane.word === ".")) sign.paint(lane);
      else {
        if (sign) { fork.group.remove(sign.group); wipe(sign.group); }
        sign = makeBoard(lane);
        fork.group.add(sign.group);
      }
      const way: Way = { ...lane, road: old?.road ?? ribbon(POINTS, tar), line: old?.line ?? dashes(POINTS / 2, yellow), edges: old?.edges ?? [ribbon(POINTS, white, 0.03), ribbon(POINTS, white, 0.03)], board: sign, end: (lane.place - (lanes.length - 1) / 2) * gap(), lift: 0 };
      const path = Array.from({ length: POINTS }, (_, k): [number, number] => { const at = along(way, k / (POINTS - 1)); return [at.x, at.z]; });
      way.road.lay(path, () => way.width / 2);
      way.road.position.y = 0.005 + lane.p * 0.012; // the likeliest road is drawn on top where they overlap
      way.road.visible = lane.p > 0.002;
      way.line.lay(path, () => 0.05);
      way.line.position.y = way.road.position.y;
      way.line.visible = way.width > 0.6;
      way.edges.forEach((e, k) => { e.lay(path.map(([x, z]) => [x + (k ? 1 : -1) * (way.width / 2 - 0.09), z]), () => 0.035); e.position.y = way.road.position.y; e.visible = way.width > 0.42; });
      sign.group.position.set(way.end, 0, -LONG - 0.6);
      const dim = mix(0.6, 1, Math.sqrt(lane.p / likeliest));
      sign.plates.forEach((p) => p.face.material.color.setScalar(dim));
      sign.face.userData.way = way;
      if (!old) { [way.road, way.line, ...way.edges].forEach((m) => { m.receiveShadow = true; }); fork.group.add(way.road, way.line, ...way.edges); }
      return way;
    });
    dirty = true;
  }
  function build(lanes: Lane[], x: number, z: number, from = TRUNK, back = MERGE): Fork {
    const fork: Fork = { group: new Group(), ways: [], x, z }, count = 24;
    const path = Array.from({ length: count }, (_, i): [number, number] => [0, i < 12 ? mix(back, MERGE, i / 12) : MERGE * (1 - (i - 12) / (count - 13))]);
    const wide = (i: number) => mix(from, TRUNK, i < 12 ? 0 : between((i - 12) / (count - 13), 0.15, 0.8)) / 2;
    const trunk = ribbon(count, tar), middle = dashes(count / 2, yellow);
    trunk.lay(path, wide);
    middle.lay(path, () => 0.05);
    const sides = [-1, 1].map((s) => { const e = ribbon(count, white, 0.03); e.lay(path.map(([px, pz], i) => [px + s * (wide(i) - 0.12), pz]), () => 0.04); return e; });
    [trunk, middle, ...sides].forEach((m) => { m.receiveShadow = true; });
    fork.group.add(trunk, middle, ...sides);
    fork.group.position.set(x, 0, z);
    scene.add(fork.group);
    shape(fork, lanes);
    return fork;
  }
  function drop(fork: Fork) {
    scene.remove(fork.group);
    fork.group.traverse((o) => { const m = (o as Mesh).geometry; m?.dispose(); });
  }
  /** Keeps grass off the roads and trees away from the signs. */
  const open = (x: number, z: number, room: number) => forks.every((f) => {
    const dx = x - f.x, u = (f.z - z) / LONG;
    if (room) return Math.abs(dx) > (f.ways.length * gap()) / 2 + 9 || u < -3.4 || u > 3;
    if (u < (f === forks[0] ? -5 : -0.7) || u > 1.05) return true;
    if (u < 0) return Math.abs(dx) > TRUNK / 2 + 0.3;
    return f.ways.every((w) => !w.road.visible || Math.abs(dx - along(w, u).x) > w.width / 2 + 0.28);
  });

  const a = new Vector3(), b = new Vector3(), lookA = new Vector3(), lookB = new Vector3(), focus = new Vector3();
  let lastX = 0, lastZ = 0, steer = 0, moved = 0;
  /** The view behind the car at one fork: far enough back to fit every sign. */
  function parked(fork: Fork, at: Vector3, to: Vector3) {
    const half = (fork.ways.length * gap()) / 2 + 0.3;
    const back = Math.max(half / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect), 24);
    at.set(fork.x, back * 0.21, fork.z - LONG + back * 0.94);
    to.set(fork.x, 1.9, fork.z - LONG * 0.86);
  }
  function place(seconds: number) {
    const fork = run?.from ?? here();
    if (!fork) return;
    parked(fork, a, lookA);
    const spot = car.car;
    if (run) {
      const { way, to, t } = run, far = between(t, 0, 1) * (LONG + (to ? MERGE * 0.72 : -2.4));
      const on = along(way, Math.min(far / LONG, 1)), next = along(way, Math.min(far / LONG + 0.03, 1));
      const start = mix(2.8, 0, between(t, 0, 0.3)); // the car waits just before the split
      spot.position.set(fork.x + on.x, 0.03, fork.z + (far > LONG ? -far : on.z) + start);
      spot.rotation.y = far >= LONG ? 0 : Math.atan2(on.x - next.x, LONG * 0.03);
      if (to) parked(to, b, lookB); else { b.copy(a); lookB.copy(lookA); }
      a.lerp(b, between(t, 0, 1));
      lookA.lerp(lookB, between(t, 0, 1));
    } else if (!ended) {
      spot.position.set(fork.x, 0.03, fork.z + 2.8);
      spot.rotation.y = 0;
    }
    const went = Math.hypot(spot.position.x - lastX, spot.position.z - lastZ);
    steer = ease(steer, clamp(spot.rotation.y * 0.8, -0.4, 0.4), 8, seconds || 1);
    car.roll(went < 5 ? went : 0, steer, clamp(-steer * 0.05, -0.02, 0.02));
    lastX = spot.position.x;
    lastZ = spot.position.z;

    if (rise > 0) {
      // From the side, high up, so the sentence reads from left to right. The words it took turn to face you and grow.
      const xs = forks.flatMap((f) => f.ways.map((w) => f.x + w.end)), first = forks[0].z, end = here().z - LONG;
      const across = first - end + 22, up = Math.max(...xs) - Math.min(...xs) + 12;
      const away = Math.max(across / camera.aspect, up * 0.75) / (2 * Math.tan((camera.fov * Math.PI) / 360));
      const turn = between(rise, 0.2, 0.9);
      forks.forEach((f) => f.ways.filter((w) => w.board.group.visible).forEach((w) => {
        w.board.group.rotation.y = (turn * Math.PI) / 2;
        w.board.group.scale.setScalar(mix(1, clamp(away / 20, 1, 5), turn));
      }));
      sky.spread(mix(30, across * 0.75, rise));
      lookB.set((Math.max(...xs) + Math.min(...xs)) / 2, 0, (first + end) / 2);
      b.set(lookB.x + away * 0.78, away * 0.62, lookB.z);
      a.lerp(b, between(rise, 0, 1));
      lookA.lerp(lookB, between(rise, 0, 1));
    }
    camera.position.copy(a);
    camera.lookAt(lookA);

    // Every word you add makes it a little later in the day.
    time = ease(time, 0.34 + Math.min(words, 12) * 0.03, 1.2, seconds || 1);
    const m = sky.set(time, focus.set(mix(spot.position.x, lookA.x, mix(0.5, 1, rise)), 0, mix(spot.position.z - 6, lookA.z, rise)), camera, total);
    look.exposure = m.exposure * 1.18;
    look.glow = 0.45;
    car.lamps(clamp(m.lamps * 0.5), !run && !ended ? 1 : 0, run ? (steer > 0.05 ? -1 : steer < -0.05 ? 1 : 0) : 0, total);
    for (const w of here().ways) {
      w.lift = ease(w.lift, w === hot ? 1 : 0, 12, seconds || 1);
      w.board.plates.forEach((p) => p.shine(0.1 + w.lift * 0.4));
      if (!run && !ended) w.board.group.scale.setScalar(1 + w.lift * 0.07);
    }
    moved += went;
    if (dirty || moved > 1.2) {
      moved = 0;
      meadow.around(mix(spot.position.x, lookA.x, rise), mix(spot.position.z, lookA.z, rise) - 12, open);
      dirty = false;
    }
    meadow.blow(total);
  }

  /** The car has arrived. The signs it passed go away, except the word it took. */
  function arrive() {
    if (!run) return;
    run.t = 1;
    place(0);
    if (!run.to) ended = true;
    run = null;
    dirty = true;
  }
  function step(seconds: number, all: number) {
    total = all;
    if (run) {
      run.t = Math.min(1, run.t + seconds / DRIVE);
      if (run.t >= 1) arrive();
    } else if (ended && rise < 1) { rise = Math.min(1, rise + seconds / RISE); dirty = true; }
    place(seconds);
  }

  const ray = new Raycaster(), at = new Vector2();
  const under = (e: MouseEvent): Way | null => {
    if (run || ended || !here()) return null;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(at.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    return ray.intersectObjects(here().ways.map((w) => w.board.face))[0]?.object.userData.way ?? null;
  };
  const press = (e: MouseEvent) => { const lane = under(e); if (lane) onPick(lane); };
  const point = (e: MouseEvent) => { hot = under(e); canvas.style.cursor = hot ? "pointer" : ""; };
  const leave = () => { hot = null; };
  canvas.addEventListener("click", press);
  canvas.addEventListener("pointermove", point);
  canvas.addEventListener("pointerleave", leave);
  engine.fit();
  await sky.warm();

  return {
    show(lanes) {
      arrive();
      const same = here() && !ended && here().ways.length === lanes.length && here().ways.every((w, i) => w.word === lanes[i].word);
      if (same) shape(here(), lanes);
      else {
        forks.forEach(drop);
        ended = false;
        rise = words = 0;
        sky.spread(30);
        hot = null;
        forks = [build(lanes, 0, 0, TRUNK, 70)];
      }
      engine.wake();
    },
    drive(word, next, still) {
      arrive(); // a new press always wins: finish the last move, then start this one
      const from = here();
      const way = from?.ways.find((w) => w.word === word || w.rest?.some((r) => r.word === word));
      if (!way) return;
      if (way.rest) { // the leftover road now has a name
        const named = { ...way, word, rest: undefined };
        if (word === ".") {
          from.group.remove(way.board.group);
          wipe(way.board.group);
          way.board = makeBoard(named);
          way.board.group.position.set(way.end, 0, -LONG - 0.6);
          from.group.add(way.board.group);
        } else way.board.paint(named);
      }
      hot = null;
      words++;
      way.road.material = taken;
      way.line.material = chosen;
      way.line.visible = true;
      from.ways.forEach((w) => { w.board.group.visible = w === way; w.board.group.scale.setScalar(1); });
      let to: Fork | null = null;
      if (next) forks.push((to = build(next, from.x + way.end, from.z - LONG - MERGE, way.width)));
      if (forks.length > 24) drop(forks.shift()!);
      run = { way, from, to, t: 0 };
      if (still) { arrive(); rise = ended ? 1 : 0; }
      engine.wake();
    },
    settle(goal) { place(0); return engine.settle(goal); },
    start() { engine.run(step); },
    dispose() {
      canvas.removeEventListener("click", press);
      canvas.removeEventListener("pointermove", point);
      canvas.removeEventListener("pointerleave", leave);
      [tar, taken, white, yellow, chosen].forEach((m) => m.dispose());
      sky.dispose();
      engine.dispose();
    },
  };
}
