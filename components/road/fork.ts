// components/road/fork.ts: the next-word engine as a road. Each lane is exactly as wide as its word is likely (lanes.ts).
// The car takes the word that was chosen, the road widens again, and the next fork appears. When the sentence ends, the
// camera rises to show the whole sentence, with every road the car didn't take.
import { Fog, Group, HemisphereLight, Mesh, MeshBasicMaterial, PlaneGeometry, Raycaster, Vector2, Vector3 } from "three";
import { buildCar, colors, dashes, lambert, lamp, loadFont, paint, post, ribbon, roadSign, smallPlate, write, type Ribbon } from "./kit";
import { TRUNK, percent, type Lane } from "./lanes";
import { createStage, wipe } from "./stage";
import { between, clamp, mix } from "./story";

const LONG = 14; // metres from the split to the signs
const MERGE = 9; // metres for a lane to widen back into a full road
const POINTS = 34;
const DRIVE = 1.7, RISE = 2.2; // seconds

type Way = Lane & { road: Ribbon; line: Ribbon; sign: Group; board: Mesh; end: number };
type Fork = { group: Group; ways: Way[]; x: number; z: number };
export type ForkScene = { show: (lanes: Lane[]) => void; drive: (word: string, next: Lane[] | null, still: boolean) => void; timeIt: () => number; dispose: () => void };

export async function createFork(canvas: HTMLCanvasElement, onPick: (lane: Lane) => void): Promise<ForkScene> {
  await loadFont();
  const c = colors();
  const stage = createStage(canvas, draw, () => place());
  const { scene, camera, renderer } = stage;
  const fog = (scene.fog = new Fog(c.asphalt, 44, 95));
  const tar = lambert("#565d6c"), taken = lambert("#8a92a3"), yellow = lambert(c.yellow);
  const car = new Group().add(buildCar(c), lamp("#fff1cf", 26, 40, 0.5, -13));
  scene.add(new HemisphereLight("#ffffff", "#8a8d96", 2.1), car);

  let forks: Fork[] = [];
  let run: { way: Way; from: Fork; to: Fork | null; t: number } | null = null;
  let ended = false;
  let rise = 0;
  let last = 0;
  const here = () => forks[forks.length - 1];
  const gap = () => (canvas.clientWidth < 560 ? 4.3 : 6);
  /** Where the middle of a lane is, u of the way from the split (0) to its sign (1). */
  const along = (w: Way, u: number) => ({ x: mix(w.start, w.end, between(u, 0, 1)), z: -LONG * u });

  function board(lane: Lane): { sign: Group; face: Mesh } {
    if (lane.word === ".") {
      const stop = roadSign(c, "octagon", "STOP", false), odds = smallPlate(c, percent(lane.p), "red");
      stop.position.y = 3.1;
      odds.position.y = 1.35;
      return { sign: new Group().add(post(3.4), stop, odds), face: stop.face };
    }
    const picture = paint((pen) => {
      pen.fillStyle = c.white;
      pen.fillRect(0, 0, 120, 60);
      pen.fillStyle = lane.rest ? c.gray : c.green;
      pen.fillRect(3, 3, 114, 54);
      pen.fillStyle = c.white;
      write(pen, lane.word, 60, 21, 104, 27);
      write(pen, percent(lane.p), 60, 45, 80, 20);
    }, 120, 60);
    const face = new Mesh(new PlaneGeometry(4, 2), new MeshBasicMaterial({ map: picture, fog: false }));
    face.position.y = 2.4;
    return { sign: new Group().add(post(1.5, -1.3), post(1.5, 1.3), face), face };
  }

  /** Lays every lane at its exact width and repaints its sign. Runs again while the temperature slider moves. */
  function shape(fork: Fork, lanes: Lane[]) {
    const likeliest = Math.max(...lanes.map((l) => l.p));
    fork.ways = lanes.map((lane, i) => {
      const old = fork.ways[i];
      if (old) {
        fork.group.remove(old.sign);
        wipe(old.sign);
      }
      const made = board(lane);
      const way: Way = { ...lane, road: old?.road ?? ribbon(POINTS, tar), line: old?.line ?? dashes(POINTS / 2, yellow), sign: made.sign, board: made.face, end: (lane.place - (lanes.length - 1) / 2) * gap() };
      const path = Array.from({ length: POINTS }, (_, k): [number, number] => { const at = along(way, k / (POINTS - 1)); return [at.x, at.z]; });
      way.road.lay(path, () => way.width / 2);
      way.road.position.y = lane.p * 0.01; // the likeliest road is drawn on top where they overlap
      way.road.visible = lane.p > 0.002;
      way.line.lay(path, () => 0.055);
      way.line.visible = way.width > 0.34;
      way.sign.position.set(way.end, 0, -LONG - 0.6);
      (way.board as Mesh<PlaneGeometry, MeshBasicMaterial>).material.color.setScalar(mix(0.5, 1, Math.sqrt(lane.p / likeliest)));
      way.board.userData.lane = lane;
      fork.group.add(way.road, way.line, way.sign);
      return way;
    });
  }
  function build(lanes: Lane[], x: number, z: number, from = TRUNK): Fork {
    const fork: Fork = { group: new Group(), ways: [], x, z };
    const trunk = ribbon(12, tar);
    trunk.lay(Array.from({ length: 12 }, (_, i): [number, number] => [0, MERGE * (1 - i / 11)]), (i) => mix(from, TRUNK, between(i / 11, 0.15, 0.8)) / 2);
    fork.group.add(trunk);
    fork.group.position.set(x, 0, z);
    scene.add(fork.group);
    shape(fork, lanes);
    return fork;
  }
  function drop(fork: Fork) {
    scene.remove(fork.group);
    wipe(fork.group);
  }

  const a = new Vector3(), b = new Vector3(), lookA = new Vector3(), lookB = new Vector3();
  /** The view behind the car at one fork: far enough back to fit every sign. */
  function parked(fork: Fork, at: Vector3, look: Vector3) {
    const half = (fork.ways.length * gap()) / 2 + 0.3;
    const back = Math.max(half / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect), 25);
    at.set(fork.x, back * 0.44, fork.z - LONG + back * 0.94);
    look.set(fork.x, 0, fork.z - LONG * 0.42);
  }
  function place() {
    const fork = run?.from ?? here();
    if (!fork) return;
    parked(fork, a, lookA);
    if (run) {
      const { way, to, t } = run;
      const far = between(t, 0, 1) * (LONG + (to ? MERGE * 0.72 : -2.4));
      const on = along(way, Math.min(far / LONG, 1)), next = along(way, Math.min(far / LONG + 0.03, 1));
      const start = mix(2.6, 0, between(t, 0, 0.3)); // the car waits just before the split
      car.position.set(fork.x + on.x, 0, fork.z + (far > LONG ? -far : on.z) + start);
      car.rotation.y = far >= LONG ? 0 : Math.atan2(on.x - next.x, LONG * 0.03);
      if (to) parked(to, b, lookB);
      else {
        b.copy(a);
        lookB.copy(lookA);
      }
      a.lerp(b, between(t, 0, 1));
      lookA.lerp(lookB, between(t, 0, 1));
    } else if (!ended) {
      car.position.set(fork.x, 0, fork.z + 2.6);
      car.rotation.y = 0;
    }
    if (rise > 0) {
      // From the side, high up, so the sentence reads from left to right. The words it took turn to face you and grow.
      const xs = forks.flatMap((f) => f.ways.map((w) => f.x + w.end)), first = forks[0].z, end = here().z - LONG;
      const across = first - end + 22, up = Math.max(...xs) - Math.min(...xs) + 12;
      const away = Math.max(across / camera.aspect, up * 0.75) / (2 * Math.tan((camera.fov * Math.PI) / 360));
      const turn = between(rise, 0.2, 0.9);
      forks.forEach((f) => f.ways.filter((w) => w.sign.visible).forEach((w) => {
        w.sign.rotation.y = (turn * Math.PI) / 2;
        w.sign.scale.setScalar(mix(1, clamp(away / 20, 1, 5), turn));
      }));
      lookB.set((Math.max(...xs) + Math.min(...xs)) / 2, 0, (first + end) / 2);
      b.set(lookB.x + away * 0.72, away * 0.72, lookB.z);
      a.lerp(b, between(rise, 0, 1));
      lookA.lerp(lookB, between(rise, 0, 1));
      fog.near = mix(44, 900, rise);
      fog.far = mix(95, 1200, rise);
    }
    camera.position.copy(a);
    camera.lookAt(lookA);
  }

  /** The car has arrived. The signs it passed go away, except the word it took. */
  function arrive() {
    if (!run) return;
    run.t = 1;
    place();
    if (!run.to) ended = true;
    run = null;
    place();
  }
  function draw() {
    const now = performance.now();
    const step = last ? clamp((now - last) / 1000, 0, 0.05) : 0;
    last = now;
    if (run) {
      run.t = Math.min(1, run.t + step / DRIVE);
      if (run.t >= 1) arrive();
    } else if (ended && rise < 1) rise = Math.min(1, rise + step / RISE);
    place();
    renderer.render(scene, camera);
    if (run || (ended && rise < 1)) stage.ask();
    else last = 0; // nothing is moving, so nothing is drawn
  }

  const ray = new Raycaster(), at = new Vector2();
  const under = (e: MouseEvent): Lane | undefined => {
    if (run || ended || !here()) return;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(at.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    return ray.intersectObjects(here().ways.map((w) => w.board))[0]?.object.userData.lane;
  };
  const press = (e: MouseEvent) => { const lane = under(e); if (lane) onPick(lane); };
  const point = (e: MouseEvent) => { canvas.style.cursor = under(e) ? "pointer" : ""; };
  canvas.addEventListener("click", press);
  canvas.addEventListener("pointermove", point);
  stage.fit();

  return {
    show(lanes) {
      arrive();
      const same = here() && !ended && here().ways.length === lanes.length && here().ways.every((w, i) => w.word === lanes[i].word);
      if (same) shape(here(), lanes);
      else {
        forks.forEach(drop);
        ended = false;
        rise = 0;
        fog.near = 44;
        fog.far = 95;
        forks = [build(lanes, 0, 0)];
      }
      place();
      stage.ask();
    },
    drive(word, next, still) {
      arrive(); // a new press always wins: finish the last move, then start this one
      const from = here();
      const way = from?.ways.find((w) => w.word === word || w.rest?.some((r) => r.word === word));
      if (!way) return;
      if (way.rest) { // the leftover road now has a name
        from.group.remove(way.sign);
        wipe(way.sign);
        const { sign, face } = board({ ...way, word, rest: undefined });
        sign.position.copy(way.sign.position);
        Object.assign(way, { sign, board: face });
        from.group.add(sign);
      }
      way.road.material = taken;
      from.ways.forEach((w) => { w.sign.visible = w === way; });
      let to: Fork | null = null;
      if (next) forks.push((to = build(next, from.x + way.end, from.z - LONG - MERGE, way.width)));
      if (forks.length > 24) drop(forks.shift()!);
      run = { way, from, to, t: 0 };
      if (still) {
        arrive();
        rise = ended ? 1 : 0;
      }
      stage.ask();
    },
    timeIt: () => stage.timeIt(() => {}),
    dispose() {
      canvas.removeEventListener("click", press);
      canvas.removeEventListener("pointermove", point);
      stage.dispose();
    },
  };
}
