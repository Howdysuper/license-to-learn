// components/world/trip.ts: the home page drive in 3D. Scrolling moves the car along route.ts, from dawn to night, past one
// real place for each part of the course. The overhead signs at the start show the live next-word odds.
import { Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PointLight, TorusGeometry, Vector3 } from "three";
import { createCar } from "./car";
import { createEngine } from "./engine";
import { createLand } from "./land";
import { between, breath, clamp, colors, ease, kit, loadFont, matte, mix, picture, place, plain, rect, roundRect, write, type Pen } from "./parts";
import { arch, billboard, bus, cone, createPanes, house, office, school, shop, signals, streetLamp } from "./props";
import { FROM, STOPS, TO, bend, half, lane, rise, tripAt, wide } from "./route";
import { board, gantry, guide, legs, pennant, plate, post, shield, stopSign, warning, type Plate } from "./signs";
import { createSky } from "./sky";

export type Odds = { text: string; ended: boolean; /** `note` is printed instead of the percent. */ lanes: { word: string; p: number; note?: string }[]; others: number; /** The second line of the message board. */ note?: string };
export type Trip = {
  /** Where the page is scrolled to, counted in stops. */ go: (s: number, now?: boolean) => void;
  /** Where the picture's middle should sit on the canvas: -0.5 to 0.5 across and down. */ shift: (x: number, y: number) => void;
  say: (odds: Odds) => void; /** Drives into the lane of the word that was picked. */ take: (word: string) => void;
  paint: (color: string, topper: boolean) => void; point: (x: number, y: number) => void;
  still: (s: number) => void; settle: (goal: number) => number; /** Starts the clock. From the start, the car rolls into view. */ start: (fromStart: boolean) => void; dispose: () => void; level: () => number;
};
const GANTRY = 25;

export async function createTrip(canvas: HTMLCanvasElement, { tooSlow, paint }: { tooSlow?: () => void; paint?: string } = {}): Promise<Trip> {
  await loadFont();
  const c = colors();
  // How upright the screen is (0 wide, 1 phone), and where the picture's middle sits now and should sit.
  let tall = 0, shiftX = 0, shiftY = 0, wantX = 0, wantY = 0;
  const engine = createEngine(canvas, { tooSlow, resized: (a) => { tall = 1 - between(a, 0.75, 1.35); frameIt(); } });
  const { scene, camera, look } = engine;
  const sky = createSky(engine.renderer, scene, { shadow: 36 });
  await breath();
  const land = await createLand(c, {
    from: FROM, to: TO, bend, rise, half, wide,
    pads: [[300, 25, 17], [418, 21, 17], [572, 32, 20], [560, 20, 10], [690, 21, 21], [812, 16, 9], [846, 17, 9], [812, -17, 9], [842, -18, 9], [878, -17, 9], [950, 29, 20], [170, 17, 9], [150, 15, 9], [128, 14, 7]],
    views: [[120, 200, 5, 26], [262, 345, 5, 34], [392, 446, 5, 30], [515, 610, 5, 42], [652, 730, 5, 34], [905, 990, 5, 44], [-20, 60, -13, 13]], rails: [[92, 142, -1], [190, 246, 1], [312, 380, -1], [446, 500, 1], [590, 640, -1], [720, 772, -1]], poles: [[196, 484]],
  });
  scene.add(land.group);
  const panes = createPanes(), glowing: { sign: Plate; d: number; always?: number }[] = [];
  const places: { thing: Group; d: number }[] = [];
  /** Puts something beside the road, turned to face drivers. */
  const stand = (thing: Group, d: number, off: number, turn = 0, flat = false) => { const p = flat ? land.at(d, off, 0) : land.ground(d, off); thing.position.copy(p); thing.rotation.y = land.heading(d) + turn; scene.add(thing); places.push({ thing, d }); return thing; };
  const raise = (sign: Plate, height: number, posts: Mesh, d: number, off: number, turn = 0) => { sign.position.y = height; glowing.push({ sign, d }); return stand(new Group().add(posts, sign), d, off, turn); };

  // ── Start: the overhead signs, one per lane ──
  const span = gantry(15.4, 7.35), message = board(9.4, 1.95), lanes = [-3.6, 0, 3.6];
  message.position.set(0, 9.72, 0.2);
  const over = new Group().add(span, message), heads: Plate[] = lanes.map((x) => {
    const s = plate(rect(3.42, 2.7, 0.14), 3.42, 2.7, () => {}, { sharp: 2.4, thick: 0.06 });
    s.position.set(x, 7.1, 0.72);
    over.add(s);
    return s;
  });
  stand(over, GANTRY, 0, 0, true);
  let odds: Odds = { text: "The light turned", ended: false, lanes: [], others: 0 };
  /** Which word hangs over which lane: the likeliest in the middle. */
  const order = [1, 0, 2];
  const face = (i: number) => (pen: Pen) => {
    const it = odds.lanes[order[i]], W = 342, H = 270;
    pen.fillStyle = it ? c.green : c.asphalt2; pen.fillRect(0, 0, W, H);
    pen.strokeStyle = c.white; pen.lineWidth = 5; roundRect(pen, 7, 7, W - 14, H - 14, 12); pen.stroke();
    pen.fillStyle = c.white;
    if (!it) { write(pen, odds.ended ? "END" : "CLOSED", W / 2, H / 2, W * 0.6, 60); return; }
    write(pen, it.word === "." ? "stop here" : it.word, W / 2, 76, W * 0.84, 78);
    const wide = it.note ? 0.8 : 0.6;
    pen.fillStyle = c.yellow; roundRect(pen, W * (0.5 - wide / 2), 126, W * wide, 62, 8); pen.fill();
    pen.fillStyle = c.asphalt; write(pen, it.note ?? `${it.p > 0 && it.p < 0.005 ? "<1" : Math.round(it.p * 100)}%`, W / 2, 158, W * 0.54, 54);
    pen.fillStyle = c.white; pen.beginPath(); for (const [x, y] of [[0, 28], [-26, -2], [-9, -2], [-9, -24], [9, -24], [9, -2], [26, -2]]) pen.lineTo(W / 2 + x, 224 + y); pen.closePath(); pen.fill();
  };
  let flip = 1, caret = true, picked = 0, pickX = 0, words = "";
  const printBoard = () => message.say([{ text: odds.text.length > 24 ? "…" + odds.text.slice(-23) : odds.text }, { text: odds.note ?? (odds.ended ? "SENTENCE FINISHED" : odds.others > 0 ? "PICK A LANE" : "NEXT WORD AHEAD"), color: "#ff8a1e" }], false);
  const printSigns = () => heads.forEach((s, i) => s.repaint((pen) => { pen.setTransform(2.4, 0, 0, 2.4, 0, 0); face(i)(pen); }));

  // ── Why: one number, as big as a billboard ──
  const ad = billboard(panes, 9.6, 5, (pen) => {
    pen.fillStyle = c.white; pen.fillRect(0, 0, 960, 500);
    pen.fillStyle = c.asphalt; pen.fillRect(0, 392, 960, 108);
    pen.fillStyle = c.asphalt; write(pen, "54%", 335, 205, 590, 330);
    pen.fillStyle = c.gray; write(pen, "OF U.S.", 790, 120, 260, 60); write(pen, "TEENS", 790, 190, 260, 74); write(pen, "HAVE", 790, 262, 260, 60);
    pen.fillStyle = c.yellow; write(pen, "USED CHATBOTS FOR SCHOOLWORK", 480, 447, 860, 60);
  });
  stand(ad, 170, 16.5, -0.24);
  glowing.push({ sign: ad.plate, d: 170 });

  await breath();
  // ── Module 1: the repair shop ──
  stand(shop(c, panes), 300, 25, -0.5);
  raise(warning(c, ["UNDER", "THE HOOD"], 3.4), 3.7, post(4), 289, 7.6, -0.1);
  raise(guide(c, { w: 3.1, h: 0.85, fill: c.yellow, ink: c.asphalt, words: ["MODULE 1"] }), 1.35, post(1.2), 289, 7.6, -0.1);

  await breath();
  // ── Module 2: the practice lot ──
  const lot = kit();
  lot.add(plain(24, 0.12, 24), "#4c5058", place(0, 0.02, 0));
  for (let i = 0; i < 7; i++) lot.add(plain(0.12, 0.02, 4.8), "#e4e2da", place(-10.5 + i * 3, 0.1, -8.6));
  lot.add(plain(18.2, 0.02, 0.12), "#e4e2da", place(-1.5, 0.1, -11));
  const practice = new Group().add(lot.mesh(matte({ roughness: 0.92 })));
  const cones = new InstancedMesh(cone(), matte({ roughness: 0.55 }), 26), at = new Matrix4();
  for (let i = 0; i < 26; i++) { const line = i % 2 ? 1.75 : -1.75, z = 9 - Math.floor(i / 2) * 1.35; cones.setMatrixAt(i, at.makeRotationY(i).setPosition(Math.sin(z * 0.5) * 4.2 - 1 + line, 0.09, z)); }
  cones.castShadow = true;
  practice.add(cones);
  const learner = createCar(c, { paint: c.blue, lights: false });
  learner.car.position.set(Math.sin(0.4) * 4.2 - 1, 0.09, 1.4);
  learner.car.rotation.y = -0.85;
  learner.roll(0, 0.42);
  practice.add(learner.car);
  stand(practice, 418, 22, -0.12);
  raise(guide(c, { w: 6.4, h: 2.7, fill: c.blue, tab: "EXIT 2", words: ["Behind the", "Wheel"], arrow: "right" }), 4.5, legs(4.4, 5.6), 432, 9.6, -0.12);

  await breath();
  // ── Module 3: the school crossing ──
  const cross = kit(), P = 550;
  cross.add(plain(90, 0.05, 9.4), "#484c54", place(0, 0.005, 0));
  for (let i = -5; i <= 5; i++) for (const z of [7.4, -7.4]) if (Math.abs(i) < 5) cross.add(plain(0.52, 0.02, 2.6), "#dcdad2", place(i * 1.02, 0.045, z));
  cross.add(plain(4.1, 0.02, 0.5), "#e4e2da", place(2.35, 0.045, 10.2));
  stand(new Group().add(cross.mesh(matte({ roughness: 0.9 }), false)), P, 0, 0, true);
  stand(school(c, panes), P + 25, 33, -0.46);
  stand(bus(c, panes), P + 10, 22.5, Math.PI / 2 + 0.06, true);
  const lights = signals(7.4);
  stand(lights, P + 6, half(P) + 1.4, 0);
  raise(stopSign(c, ["STOP", "& THINK"], 2.9), 3.2, post(3.2), P - 9.4, 7.7, -0.08);

  await breath();
  // ── The Test Track ──
  stand(arch(c, 11.5), 692, 20.5, -0.35);
  const course = kit();
  course.add(plain(15, 0.06, 34), "#43474f", place(0, 0.02, -8));
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) course.add(plain(0.6, 0.14, 1.4), i % 2 ? c.red : "#f2f0ea", place(s * 7.3, 0.09, 7.6 - i * 1.4));
  for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++) course.add(plain(0.72, 0.015, 0.72), (i + j) % 2 ? "#f2f0ea" : "#17191d", place(-4.7 + i * 0.72, 0.065, 0.9 + j * 0.72));
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) course.add(new TorusGeometry(0.31, 0.135, 9, 18).rotateX(Math.PI / 2), i % 3 === 0 ? "#f2f0ea" : i % 3 === 1 ? c.red : "#1b1c20", place(s * 8.6, 0.2 + j * 0.25, 6 - i * 0.78));
  stand(new Group().add(course.mesh(matte({ roughness: 0.88 }))), 692, 20.5, -0.35);
  raise(shield(c, ["TEST", "TRACK"], 3.4), 3.6, post(3.8), 683, 7.2, -0.12);

  await breath();
  // ── Night: a quiet street, and signs that only light up when your headlights reach them ──
  const walls = [["#8f9aa6", "#3b3f49"], ["#b98f6a", "#4a3a34"], ["#a7b09a", "#38423c"], ["#c0b39a", "#443b3a"], ["#7f8ea6", "#333845"]];
  [[812, 16.5, -0.28, 1], [847, 17.5, -0.22, 0], [812, -17.5, 0.4, 1], [843, -18.5, 0.35, 0], [879, -17.5, 0.3, 1]].forEach(([d, off, turn, two], i) => stand(house(panes, { wall: walls[i][0], roof: walls[i][1], two: !!two, lit: i !== 3 }), d, off, turn));
  raise(pennant(c, ["ROAD", "TEST"], 3.4), 3.2, post(3.2, -0.4), 806, 7.4, -0.06);
  raise(stopSign(c, ["RULES"], 2.2), 2.9, post(2.8), 822, 6.9);
  raise(warning(c, ["THINK"], 2.6), 2.9, post(2.8), 838, 6.9);
  raise(guide(c, { w: 2.7, h: 1.5, fill: c.green, words: ["CHECK"] }), 2.7, post(2.6), 855, 6.9);
  for (const [d, off] of [[776, -6.9], [828, -6.9], [872, 7.0], [902, -6.9], [512, -6.9], [578, 7.2]]) stand(streetLamp(panes), d, off, off < 0 ? Math.PI : 0);

  await breath();
  // ── The license office ──
  stand(office(c, panes), 950, 29.5, -0.5);
  raise(guide(c, { w: 5, h: 2, fill: c.green, words: ["License", "Office"], arrow: "right" }), 3.7, legs(3.2, 4.5), 936, 8.8, -0.12);
  const warm = new PointLight("#ffcb86", 0, 46, 1.6);
  warm.position.copy(land.at(943, 22, 4.6));
  scene.add(warm);

  // Little posts with reflectors, all along the road.
  const pins = kit(), dots = kit();
  for (let d = 60; d < 1080; d += 22) for (const s of [-1, 1]) { const off = s * (half(d) + 1.7); if (Math.abs(d - P) < 14) continue; const p = land.ground(d, off); pins.add(plain(0.1, 1, 0.03), "#e8e6df", place(p.x, p.y + 0.5, p.z, land.heading(d))); dots.add(plain(0.07, 0.13, 0.02), "#ffffff", place(p.x, p.y + 0.86, p.z + 0.025, land.heading(d))); }
  scene.add(pins.mesh(matte()));
  const reflectors = new MeshStandardMaterial({ color: "#ffcf5a", emissive: "#ffc64a", emissiveIntensity: 0, roughness: 0.3 });
  scene.add(dots.mesh(reflectors, false));

  await breath();
  // ── The car ──
  const made = createCar(c, { paint }), { car } = made;
  scene.add(car);
  // Soft puffs of light in front of the headlights at night.
  const haze = new MeshBasicMaterial({ color: "#ffe9bd", transparent: true, opacity: 0, depthWrite: false, blending: 2, side: 2, map: picture(64, 256, (pen) => { const g = pen.createLinearGradient(0, 256, 0, 0); g.addColorStop(0, "#777"); g.addColorStop(0.25, "#2c2c2c"); g.addColorStop(1, "#000"); pen.fillStyle = g; pen.beginPath(); pen.moveTo(26, 256); pen.lineTo(38, 256); pen.lineTo(64, 0); pen.lineTo(0, 0); pen.fill(); }) });
  for (const s of [-1, 1]) { const ray = new Mesh(new PlaneGeometry(3.4, 11).rotateX(-Math.PI / 2), haze); ray.position.set(s * 0.6, 0.62, -7.4); ray.rotation.x = 0.035; car.add(ray); }

  // ── Moving through it ──
  let want = 0, s = 0, total = 0, lastD = 0, speed = 0, side = 0, mouseX = 0, mouseY = 0, leanX = 0, leanY = 0, enter = 1;
  const eye = new Vector3(), aim = new Vector3(), focus = new Vector3();
  function frameIt() {
    const { clientWidth: w, clientHeight: h } = canvas;
    camera.setViewOffset(w, h, -shiftX * w, -shiftY * h, w, h);
  }
  function pose(seconds: number) {
    const now = tripAt(s, tall), d = now.d - enter * 26, step = d - lastD;
    lastD = d;
    if (seconds > 0) speed = ease(speed, step / seconds, 7, seconds);
    side = ease(side, picked ? pickX : 0, 3.2, seconds || 1);
    const off = lane(d) + side * (1 - between(s, 0.02, 0.4)), turn = land.heading(d);
    const follow = off - lane(d); // the camera slides over with the car, so a car in the far lane stays in the picture
    const veer = picked && s < 0.05 ? clamp((pickX - side) * 0.12, -0.2, 0.2) : 0;
    car.position.copy(land.at(d, off, 0.035));
    car.rotation.set(Math.atan2(rise(d + 1.4) - rise(d - 1.4), 2.8), turn - veer, 0, "YXZ");
    const curve = land.heading(d + 6) - turn;
    made.roll(step, clamp(curve * 1.6 - veer * 1.4, -0.5, 0.5), clamp(-curve * Math.abs(speed) * 0.004, -0.03, 0.03), Math.sin(total * 9) * 0.0008 + clamp(-speed * 0.0002, -0.012, 0.012));
    eye.copy(land.at(now.d - now.eye[2], lane(now.d) + now.eye[0] + follow * 0.62 + leanX * 0.55, now.eye[1] - leanY * 0.3));
    const floor = land.ground(now.d - now.eye[2], lane(now.d) + now.eye[0]).y + 0.9;
    eye.y = Math.max(eye.y, floor);
    aim.copy(land.at(now.d + now.look[2], lane(now.d) + now.look[0] + follow * 0.4 + leanX * 0.12, now.look[1]));
    camera.position.copy(eye);
    camera.up.set(0, 1, 0);
    camera.lookAt(aim);
    camera.fov = now.fov;
    shiftX = ease(shiftX, wantX, 4, seconds || 1);
    shiftY = ease(shiftY, wantY, 4, seconds || 1);
    frameIt();
    camera.updateProjectionMatrix();

    land.see(now.d - now.eye[2]);
    for (const p of places) p.thing.visible = p.d - now.d > -45 && p.d - now.d < 330;
    focus.copy(land.at(now.d + 14, 4, 0));
    const m = sky.set(now.time, focus, camera, total);
    look.exposure = m.exposure;
    look.glow = mix(0.5, 0.85, m.lamps);
    panes.dusk(m.lamps);
    warm.intensity = m.lamps * 60 * between(s, 6.2, 6.9);
    haze.opacity = clamp((m.lamps - 0.5) * 2) * 0.55;
    made.lamps(clamp((m.lamps - 0.45) * 1.9), speed < -0.5 || (Math.abs(speed) < 1 && s > 3.7 && s < 4.3) ? 1 : 0, veer > 0.02 ? 1 : veer < -0.02 ? -1 : 0, total);
    reflectors.emissiveIntensity = m.lamps * 1.6;
    // A sign sends light back only while your headlights are on it.
    const beams = clamp((m.lamps - 0.4) * 1.7);
    for (const g of glowing) { const ahead = g.d - d; g.sign.shine(beams * (0.1 + 0.6 * between(ahead, -3, 6) * (1 - between(ahead, 30, 62)))); }
    lights.set(s > 4.25 || Math.floor(total / 6) % 2 ? 2 : 0);
  }
  const step = (seconds: number, all: number) => {
    total = all;
    land.blow(all);
    s = ease(s, want, 6.5, seconds);
    if (Math.abs(s - want) < 0.0002) s = want;
    enter = ease(enter, 0, 1.7, seconds);
    leanX = ease(leanX, mouseX, 3, seconds);
    leanY = ease(leanY, mouseY, 3, seconds);
    if (flip < 1) {
      // The signs turn over like slats, and the new words are on the other side.
      const before = flip;
      flip = Math.min(1, flip + seconds * 2.6);
      if (before < 0.5 && flip >= 0.5) printSigns();
      heads.forEach((h, i) => { const u = clamp(flip * 1.25 - i * 0.12); h.scale.y = Math.max(0.02, Math.abs(Math.cos(Math.PI * u))); });
    }
    const on = Math.floor(all * 1.6) % 2 === 0;
    if (on !== caret) { caret = on; message.screen.material.emissiveIntensity = on ? 2.35 : 2.2; }
    pose(seconds);
  };
  engine.fit();
  pose(0);
  await breath();
  await sky.warm();
  await engine.prepare();
  // One unseen lap past every stop, so no building has to be sent to the graphics chip in the middle of a scroll.
  enter = 0;
  for (let i = 0; i < STOPS.length - 0.5; i += 0.5) { s = i; lastD = tripAt(s, tall).d; pose(0); engine.draw(); await breath(); }
  s = 0;
  enter = 1;
  return {
    go(next, now) { want = next; if (now) { s = next; lastD = tripAt(s, tall).d; enter = 0; } engine.wake(); },
    shift(x, y) { wantX = x; wantY = y; },
    say(next) {
      const same = next.text === words && !next.ended === !odds.ended;
      odds = next;
      if (same) return printSigns();
      const first = !words;
      words = next.text;
      printBoard();
      if (first) printSigns(); else flip = 0;
    },
    take(word) { const i = order.findIndex((o) => odds.lanes[o]?.word === word); picked++; pickX = i < 0 ? side : lanes[i]; },
    paint(color, topper) { made.paint(color); made.roof.visible = topper; },
    point(x, y) { mouseX = x; mouseY = y; },
    still(at) { s = want = at; enter = 0; shiftX = wantX; shiftY = wantY; lastD = tripAt(s, tall).d; total = 2; pose(0); engine.draw(); },
    settle: (goal) => { enter = 0; pose(0); return engine.settle(goal); },
    start(fromStart) { enter = fromStart ? 1 : 0; lastD = tripAt(s, tall).d - enter * 26; engine.run(step); },
    level: engine.level,
    dispose() { sky.dispose(); engine.dispose(); },
  };
}
export { STOPS };
