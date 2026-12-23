// components/road/night.ts: last night's drive in 3D, from the driver's seat. It draws exactly what frame() in story.ts
// says and decides nothing itself. At dawn the camera lifts out of the car and the whole road comes into view.
import { Group, HalfFloatType, Matrix4, Mesh, MeshBasicMaterial, type MeshStandardMaterial, PerspectiveCamera, Quaternion, ShapeGeometry, SpotLight, Vector3, WebGLRenderTarget, type Object3D } from "three";
import { createCar } from "@/components/world/car";
import { EYE, createCockpit } from "@/components/world/cockpit";
import { createEngine } from "@/components/world/engine";
import { createLand } from "@/components/world/land";
import { breath, colors, ease, loadFont, rect } from "@/components/world/parts";
import { createPanes, house, streetLamp } from "@/components/world/props";
import { guide, post, stopSign, warning, type Plate } from "@/components/world/signs";
import { createSky } from "@/components/world/sky";
import { GAP, LENGTH, PLATE, SHAPE, between, clamp, frame, mix, type RoadSign, type Story } from "./story";

/** How a missed sign feels. The team compares these three; see design/missed-sign. */
export type Miss = "shape" | "stars" | "mirror";
export type NightScene = { show: (t: number, highBeams: boolean) => void; settle: (goal: number) => number; start: () => void; dispose: () => void };

const PLATE_COLOR = ["red", "brown", "green"] as const;
const HALF = 4.75, LANE = 1.85, SIDE = HALF + 1.5; // metres from the middle: the edge of the road, the car, the signs
/** Houses across the street: metres along, metres back, two floors, and which light in the story keeps them awake. */
const HOUSES: [number, number, boolean, number][] = [[4, -17, true, 5], [22, -18.5, false, 0], [40, -17, true, 3], [58, -18, true, 1], [76, -17.5, false, 4], [95, -18, true, 2]];
const WALLS = [["#8f9aa6", "#3b3f49"], ["#b98f6a", "#4a3a34"], ["#a7b09a", "#38423c"], ["#c0b39a", "#443b3a"], ["#7f8ea6", "#333845"], ["#b5a7a0", "#3d3b45"]];

export async function createNight(canvas: HTMLCanvasElement, story: Story, miss: Miss = "mirror", tooSlow?: () => void): Promise<NightScene> {
  await loadFont();
  const c = colors(), engine = createEngine(canvas, { tooSlow });
  const { scene, camera, renderer, look } = engine;
  camera.near = 0.06;
  const sky = createSky(renderer, scene, { shadow: 34, east: -1 });
  await breath();
  // The road bends one way on Tuesday and the other way on Thursday.
  const bend = (d: number) => Math.sin(d * 0.062) * 2.3 * story.bend;
  const middle = story.signs[0].at + GAP * 2.5; // halfway between the first sign and the last
  const land = await createLand(c, {
    from: -90, to: 330, bend, rise: () => 0, half: () => HALF, wide: () => 0, seed: 8,
    pads: [[10, 40, 34], [45, 40, 34], [80, 40, 34], [115, 40, 34], ...HOUSES.map(([d, off]): [number, number, number] => [d, off, 9])],
    views: [[-60, LENGTH + 60, 4, 90]],
  });
  scene.add(land.group);

  const awake = HOUSES.map(([d, off, two, k], i) => {
    const panes = createPanes(), home = house(panes, { wall: WALLS[i][0], roof: WALLS[i][1], two });
    home.position.copy(land.ground(d, off));
    home.rotation.y = land.heading(d) + Math.PI / 2 - 0.25;
    scene.add(home);
    return { panes, k, lit: 1 };
  });
  const street = createPanes();
  for (const d of [-22, 31, 86]) { const s = streetLamp(street); s.position.copy(land.ground(d, -HALF - 1.6)); s.rotation.y = land.heading(d) + Math.PI; scene.add(s); }

  await breath();
  const signs = story.signs.map((s) => {
    const face = make(s), plate = guide(c, { w: 1.7, h: 0.56, fill: c[PLATE_COLOR[s.points]], words: [PLATE[s.points]] }), pole = post(3.6), group = new Group();
    face.position.y = 3.05;
    group.add(pole, face, plate);
    scene.add(group);
    return { ...s, group, face, plate, pole, metalPole: pole.material as MeshStandardMaterial };
  });
  function make(s: RoadSign): Plate {
    if (SHAPE[s.id] === "octagon") return stopSign(c, [s.sign], 2);
    return SHAPE[s.id] === "diamond" ? warning(c, [s.sign], 2.5) : guide(c, { w: 2.5, h: 1.35, fill: s.id === "help" ? c.blue : c.green, words: [s.sign] });
  }

  await breath();
  const made = createCar(c, {}), { car, beam } = made, cockpit = createCockpit(c);
  const body: Object3D[] = car.children.filter((o) => o !== beam && o !== beam.target);
  car.add(cockpit.group);
  const tail = new SpotLight("#ff3b2e", 0, 30, 0.85, 0.8, 1.2);
  tail.position.set(0, 1, 2.2);
  tail.target.position.set(1.5, 1.2, 12);
  car.add(tail, tail.target);
  scene.add(car);

  // The mirror: a second camera looks back, and its picture is pinned to the top of the windshield.
  const MIRROR = 3.5, behind = new PerspectiveCamera(25, MIRROR, 0.2, 400);
  const glass = new WebGLRenderTarget(840, 240, { samples: 4, type: HalfFloatType });
  const pane = new ShapeGeometry(rect(1, 1 / MIRROR, 0.07), 10);
  for (let i = 0, p = pane.attributes.position; i < p.count; i++) pane.attributes.uv.setXY(i, 0.5 - p.getX(i), p.getY(i) * MIRROR + 0.5); // left and right swap, like a real mirror
  const onTop = { depthTest: false, depthWrite: false, fog: false, transparent: true }, mirror = new Group();
  const shell = new Mesh(new ShapeGeometry(rect(1.045, 1 / MIRROR + 0.045, 0.09), 10), new MeshBasicMaterial({ color: "#050608", ...onTop }));
  const image = new Mesh(pane, new MeshBasicMaterial({ map: glass.texture, ...onTop }));
  shell.renderOrder = 20;
  image.renderOrder = 21;
  mirror.add(shell, image);
  camera.add(mirror);
  scene.add(camera);

  let want = 0, t = 0, highBeams = false, high = 0, lastD = 0;
  const eye = new Vector3(), side = new Vector3(), over = new Vector3(), up = new Vector3(0, 1, 0), focus = new Vector3(), target = new Vector3(), aim = new Matrix4();
  const from = new Quaternion(), to = new Quaternion();
  const facing = (at: Vector3, x: number, y: number, z: number, out: Quaternion) => out.setFromRotationMatrix(aim.lookAt(at, target.set(x, y, z), up));

  /** Puts everything where time t says it should be. */
  function pose(seconds: number, total: number) {
    const now = frame(story, t, highBeams), { distance: d, dawn } = now, narrow = camera.aspect < 1.5;
    high = ease(high, highBeams ? 1 : 0, 9, seconds || 1);
    // Sunrise runs the sunset backwards: night, violet, orange, then clear morning light.
    const m = sky.set(mix(1, 0.4, between(dawn, 0, 1)), focus.set(mix(bend(d), SIDE - 4, dawn), 0, -mix(d + 12, middle, dawn)), camera, total);
    look.exposure = m.exposure * mix(1.32, 1.04, dawn);
    look.glow = mix(0.8, 0.45, dawn);

    // In the morning the signs step closer together and grow, so all six can be read at once.
    const step = narrow ? 4.7 : 7.4, big = narrow ? 2.05 : 1.95;
    signs.forEach((s, i) => {
      const spot = mix(s.at, middle + (i - 2.5) * step, dawn), lift = narrow && i % 2 ? 2.4 * dawn : 0; // on a phone every other post is taller, so the signs overlap less
      s.group.position.copy(land.ground(spot, mix(SIDE, HALF + 2.2 - bend(spot), dawn)));
      s.group.rotation.y = mix(land.heading(s.at) - 0.06, Math.PI / 2, between(dawn, 0.35, 0.95)); // each sign turns on its post to face you
      s.group.scale.setScalar(mix(1, big, dawn));
      s.face.position.y = 3.05 + lift;
      s.plate.position.y = 1.42 + lift;
      s.pole.scale.y = (3.6 + lift) / 3.6;
      // A sign you missed sends nothing back, no matter how bright your lights are.
      const light = now.light[i], paint = s.face.face.material;
      // Black metal reflects nothing at all; the lit sign glows by itself, so bright headlights can't wash out its words.
      const caught = mix(mix(0.22, 0.02, high), 1, dawn); // how much of the headlights the paint itself takes
      paint.color.setScalar(light * caught);
      s.plate.face.material.color.setScalar(caught);
      paint.roughness = s.plate.face.material.roughness = mix(1, 0.48, dawn);
      paint.envMapIntensity = s.plate.face.material.envMapIntensity = 0.7 * dawn;
      paint.metalness = 1 - light;
      s.metalPole.color.setScalar(mix(0.12, 1, light));
      s.face.shine(light * mix(0.72, 0, dawn));
      if (light < 0.02) paint.emissiveIntensity = 0;
      const named = Math.max(between(dawn, 0.6, 0.95), highBeams && s.points < 2 ? light : 0);
      s.plate.visible = named > 0.03;
      s.plate.scale.x = named; // the verdict unfolds
      s.plate.shine(0.5 * (1 - dawn));
    });

    const carD = mix(d, middle - step * 2.5 - (narrow ? 5 : 8), dawn), turn = land.heading(carD), curve = land.heading(carD + 8) - turn;
    car.position.copy(land.at(carD, LANE, 0.035));
    car.rotation.y = turn;
    made.roll(d - lastD, clamp(curve * 1.4, -0.4, 0.4));
    lastD = d;
    cockpit.steer(curve * 3.2);
    const inside = dawn < 0.012, near = [...story.signs].reverse().find((s) => s.at - 11 < d) ?? story.signs[0];
    cockpit.group.visible = inside;
    body.forEach((o) => { o.visible = dawn > 0.05; });
    cockpit.clock(now.caption && !dawn ? now.caption.time : near.time, highBeams); // the same time the caption shows
    made.lamps(1 - dawn);
    beam.intensity = mix(230, 420, high) * (1 - between(dawn, 0, 0.6));
    beam.angle = mix(0.42, 0.62, high);
    beam.position.set(0, 0.8, -2.05);
    beam.target.position.set(mix(0.4, 1.4, high), mix(-0.35, 1.2, high), -16);
    tail.intensity = 70 * (1 - between(dawn, 0, 0.3));

    // Dawn: up out of the driver's seat, back over the whole road as if rewinding the night, then around to its side.
    const seat = clamp((2 * Math.atan(Math.tan(0.72) / camera.aspect) * 180) / Math.PI, 47, 66);
    camera.fov = mix(seat, 33, dawn);
    camera.near = inside ? 0.06 : 0.6; // close for the dashboard, farther outside so thin signs keep their depth
    camera.updateProjectionMatrix();
    const span = step * 2.5 + (narrow ? 3 : 9), away = span / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
    eye.set(...EYE).applyAxisAngle(up, turn).add(car.position);
    if (dawn > 0) eye.copy(land.at(d, LANE + EYE[0], EYE[1]));
    facing(eye, bend(d + 17) + LANE + 0.75, 1.72, -d - 17, from);
    side.set(HALF + 2.2 + away, narrow ? 6.4 : 4.4, -middle - (narrow ? 0.4 : 1.2));
    const w = 2 * dawn * (1 - dawn);
    camera.position.copy(eye).multiplyScalar((1 - dawn) ** 2).addScaledVector(side, dawn * dawn).add(over.set(6 * w, 26 * w, 34 * w));
    facing(camera.position, HALF + 2.2, mix(2, narrow ? 8.8 : 6.2, dawn), -middle - (narrow ? 0.4 : 1.2) * dawn, to);
    camera.quaternion.slerpQuaternions(from, to, between(dawn, 0.2, 0.55));

    // Lights in the windows go out as it gets late.
    for (const h of awake) { h.lit = ease(h.lit, h.k >= 6 - now.awake ? 1 : 0, 2.4, seconds || 1); h.panes.dusk(h.lit * (1 - between(dawn, 0.1, 0.6))); }
    street.dusk(1 - between(dawn, 0.2, 0.7));
    land.see(mix(d, middle, dawn));
    land.blow(total);

    mirror.visible = miss === "mirror" && dawn < 0.03;
    if (mirror.visible) {
      const tall = 2 * Math.tan((camera.fov * Math.PI) / 360), wide = tall * camera.aspect * (narrow ? 0.5 : 0.25);
      mirror.scale.setScalar(wide);
      mirror.position.set(tall * camera.aspect * (narrow ? -0.17 : -0.02), tall / 2 - (wide / MIRROR) * 0.66 + dawn * 9, -1);
      behind.position.copy(land.at(d - 2.4, LANE, 1.55));
      behind.rotation.set(0.035, Math.PI + land.heading(d - 12) + 0.13, 0, "YXZ");
      reflect();
    }
  }
  function reflect() {
    cockpit.group.visible = mirror.visible = false;
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(glass);
    renderer.render(scene, behind);
    renderer.shadowMap.autoUpdate = true;
    cockpit.group.visible = mirror.visible = true;
  }

  engine.fit();
  pose(0, 0);
  await sky.warm();
  await engine.prepare();
  return {
    show(next, beams) { want = next; highBeams = beams; engine.wake(); },
    settle(goal) { t = 0.3; pose(0, 0); const ms = engine.settle(goal); t = 0; pose(0, 0); return ms; },
    start() { engine.run((seconds, total) => { t = Math.abs(want - t) > 0.2 ? want : ease(t, want, 16, seconds); if (Math.abs(want - t) < 0.0001) t = want; pose(seconds, total); }); },
    dispose() { glass.dispose(); sky.dispose(); engine.dispose(); },
  };
}
