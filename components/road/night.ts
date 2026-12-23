// components/road/night.ts: last night's drive in 3D, from the driver's seat. It draws exactly what frame() in story.ts
// says and decides nothing itself. At dawn the camera lifts out of the car and the whole road comes into view.
import { BoxGeometry, BufferAttribute, BufferGeometry, CircleGeometry, Color, DirectionalLight, ExtrudeGeometry, Fog, Group, HemisphereLight, Matrix4, Mesh, PerspectiveCamera, PlaneGeometry, Points, PointsMaterial, Quaternion, Shape, ShapeGeometry, SpotLight, SRGBColorSpace, Vector2, Vector3, WebGLRenderTarget } from "three";
import { basic, buildCar, colors, dashes, lamp, lambert, loadFont, post, ribbon, roadSign, smallPlate } from "./kit";
import { createStage } from "./stage";
import { GAP, LENGTH, PLATE, SHAPE, between, clamp, frame, groundAt, mix, skyAt, type Story } from "./story";

/** How a missed sign feels. The team compared these three; see design/missed-sign. */
export type Miss = "shape" | "stars" | "mirror";
export type NightScene = { show: (t: number, highBeams: boolean) => void; timeIt: () => number; dispose: () => void };

const PLATE_COLOR = ["red", "brown", "green"] as const;
const SIDE = 3.9; // metres from the middle of the road to a sign
/** House: metres along the road, width, height, roof, and which windows it has. A higher window stays awake longer. */
const HOUSES: [number, number, number, boolean, number[]][] = [[10, 6, 3.6, true, [0, 1]], [30, 5, 4.6, false, [2, 3]], [50, 6.4, 6, true, [4]], [68, 5, 3.8, false, [5]], [86, 7, 3.2, true, []]];

export async function createNight(canvas: HTMLCanvasElement, story: Story, miss: Miss = "mirror"): Promise<NightScene> {
  await loadFont();
  const c = colors();
  let t = 0;
  let highBeams = false;
  const stage = createStage(canvas, draw, () => pose());
  const { scene, camera, renderer } = stage;
  const middle = -(story.signs[0].at + GAP * 2.5);
  const fog = (scene.fog = new Fog(c.asphalt, 14, 52));
  const sky = new HemisphereLight("#9fb0d8", "#3a4152", 1.3);
  const sun = new DirectionalLight("#fff3d6", 0);
  sun.position.set(30, 26, -10);
  scene.add(camera, sky, sun);

  // The road bends one way on Tuesday and the other way on Thursday.
  const bend = (d: number) => Math.sin(d * 0.075) * 1.7 * story.bend;
  const heading = (d: number) => Math.atan2(bend(d - 0.5) - bend(d + 0.5), 1);
  const line = (count: number, x: number) => Array.from({ length: count }, (_, i): [number, number] => { const d = -30 + (i * (LENGTH + 130)) / (count - 1); return [bend(d) + x, -d]; });
  const ground = new Mesh(new PlaneGeometry(900, 900).rotateX(-Math.PI / 2), basic(c.asphalt));
  ground.position.y = -0.04;
  const tar = lambert("#4a5160");
  const road = ribbon(140, tar);
  road.lay(line(140, 0), () => 2.5);
  const yellow = lambert(c.yellow), white = lambert("#d9dad6");
  const center = dashes(70, yellow);
  center.lay(line(140, 0), () => 0.06);
  scene.add(ground, road, center);
  for (const x of [-2.2, 2.2]) {
    const edge = ribbon(140, white, 0.025);
    edge.lay(line(140, x), () => 0.05);
    scene.add(edge);
  }

  // Houses across the street, the same idea as the window above the desk: their lights go out as it gets late.
  const wall = lambert(c.asphalt2);
  const windows: { k: number; pane: Mesh<PlaneGeometry, ReturnType<typeof basic>> }[] = [];
  for (const [d, w, h, roof, panes] of HOUSES) {
    const house = new Group();
    house.position.set(-13 - (d % 3), 0, -d);
    const walls = new Mesh(new BoxGeometry(5, h, w), wall);
    walls.position.y = h / 2;
    house.add(walls);
    if (roof) {
      const top = new Mesh(new ExtrudeGeometry(new Shape([[-w / 2 - 0.3, 0], [w / 2 + 0.3, 0], [0, 2.1]].map(([x, y]) => new Vector2(x, y))), { depth: 5.4, bevelEnabled: false }).rotateY(Math.PI / 2), wall);
      top.position.set(-2.7, h, 0);
      house.add(top);
    }
    panes.forEach((k, i) => {
      const pane = new Mesh(new PlaneGeometry(1, 1.1).rotateY(Math.PI / 2), basic(c.yellow, { fog: false }));
      pane.position.set(2.52, 1.9, (i ? 1 : -1) * 1.2);
      windows.push({ k, pane });
      house.add(pane);
    });
    scene.add(house);
  }

  // Stars, spread evenly and low, so that a sign with no light on it can be a gap in them.
  const spots = Float32Array.from({ length: 900 }, (_, i) => { const n = Math.floor(i / 3), a = n * 2.39996, up = ((n * 0.754877) % 1) ** 1.5 * 0.9 + 0.015; return [Math.cos(a), up, Math.sin(a)][i % 3] * 200; });
  const starPaint = new PointsMaterial({ color: c.soft, size: 1.7 * renderer.getPixelRatio(), sizeAttenuation: false, fog: false, transparent: true });
  const stars = new Points(new BufferGeometry().setAttribute("position", new BufferAttribute(spots, 3)), starPaint);
  stars.frustumCulled = false;
  const disc = new Mesh(new CircleGeometry(12, 48).rotateY(Math.PI / 2), basic(c.yellow, { fog: false }));
  scene.add(stars, disc);

  const signs = story.signs.map((s) => {
    const face = roadSign(c, SHAPE[s.id], s.sign, s.id === "help");
    const plate = smallPlate(c, PLATE[s.points], PLATE_COLOR[s.points]);
    const pole = post(3.4);
    const group = new Group().add(pole, face, plate);
    face.position.y = 2.9;
    plate.position.y = 1.15;
    scene.add(group);
    return { ...s, group, face, plate };
  });

  const car = buildCar(c);
  const headlights = lamp("#fff1cf", 0, 60, 0.52, -13);
  const taillights = lamp("#ff4a3d", 0, 26, 0.8, 9);
  const beam = headlights.children[0] as SpotLight, glow = taillights.children[0] as SpotLight;
  const wheels = new Group().add(car, headlights, taillights);
  scene.add(wheels);

  // The mirror: a second camera looks back, and its picture is pinned to the top of the windshield.
  const MIRROR = 3.4; // width divided by height
  const behind = new PerspectiveCamera(21, MIRROR, 0.1, 200);
  const glass = new WebGLRenderTarget(612, 180, { samples: 4, colorSpace: SRGBColorSpace });
  const rounded = (w: number, h: number, r: number) => { const s = new Shape(); s.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2).absarc(r - w / 2, h / 2 - r, r, Math.PI / 2, Math.PI).absarc(r - w / 2, r - h / 2, r, Math.PI, Math.PI * 1.5).absarc(w / 2 - r, r - h / 2, r, Math.PI * 1.5, Math.PI * 2); return new ShapeGeometry(s, 8); };
  const pane = rounded(1, 1 / MIRROR, 0.06);
  for (let i = 0, p = pane.attributes.position; i < p.count; i++) pane.attributes.uv.setXY(i, 0.5 - p.getX(i), p.getY(i) * MIRROR + 0.5); // left and right swap, like a real mirror
  const onTop = { depthTest: false, depthWrite: false, fog: false, transparent: true };
  const mirror = new Group();
  const frameOf = new Mesh(rounded(1.05, 1 / MIRROR + 0.05, 0.08), basic("#0b0c0f", onTop));
  const image = new Mesh(pane, basic("#ffffff", { ...onTop, map: glass.texture }));
  frameOf.renderOrder = 10;
  image.renderOrder = 11;
  mirror.add(frameOf, image);
  camera.add(mirror);

  const eye = new Vector3(), side = new Vector3(), over = new Vector3(), up = new Vector3(0, 1, 0), aim = new Matrix4();
  const turnFrom = new Quaternion(), turnTo = new Quaternion(), color = new Color();
  const look = (from: Vector3, x: number, y: number, z: number, out: Quaternion) => out.setFromRotationMatrix(aim.lookAt(from, new Vector3(x, y, z), up));

  /** Puts everything where time t says it should be. */
  function pose() {
    const now = frame(story, t, highBeams);
    const { distance: d, dawn } = now;
    const narrow = camera.aspect < 1.5;
    // In the morning the signs step closer together and grow, so all six can be read at once.
    const step = narrow ? 4.6 : 7.6, big = narrow ? 2.2 : 2.05;
    signs.forEach((s, i) => {
      s.group.position.set(mix(bend(s.at) + SIDE, 5.4, dawn), 0, mix(-s.at, middle - (i - 2.5) * step, dawn));
      s.group.rotation.y = mix(heading(s.at), Math.PI / 2, between(dawn, 0.4, 1)); // each sign turns on its post to face you
      s.group.scale.setScalar(mix(1, big, dawn));
      const lift = narrow && i % 2 ? 2.7 * dawn : 0; // on a phone every other post is taller, so the signs overlap less
      s.face.position.y = 2.9 + lift;
      s.plate.position.y = 1.15 + lift;
      s.group.children[0].scale.y = (3.4 + lift) / 3.4;
      s.group.children[0].position.y = (3.4 + lift) / 2;
      s.face.face.material.opacity = now.light[i];
      s.face.blank.material.color.set(miss === "shape" ? "#07080a" : skyAt(dawn));
      const named = Math.max(dawn, highBeams && s.points < 2 ? now.light[i] : 0);
      s.plate.visible = named > 0.02;
      s.plate.face.material.opacity = named;
    });
    const carD = mix(d, -middle + step * 2.5 + (narrow ? 5 : 7), dawn);
    wheels.position.set(bend(carD) + 1.1, 0, -carD);
    wheels.rotation.y = heading(carD);
    beam.intensity = (highBeams ? 110 : 60) * (1 - dawn);
    beam.angle = highBeams ? 0.72 : 0.52;
    glow.intensity = 34 * (1 - dawn);

    // Dawn: up out of the driver's seat, back over the whole road as if rewinding the night, then around to its side.
    const wide = 2 * Math.atan(Math.tan(0.62) / camera.aspect);
    camera.fov = mix(clamp((wide * 180) / Math.PI, 44, 64), 34, dawn);
    camera.updateProjectionMatrix();
    const half = step * 2.5 + (narrow ? 4 : 9.5);
    const away = half / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
    eye.set(bend(d) + 0.85, 1.42, -d - 0.1);
    look(eye, bend(d + 16) + 1.5, 1.75, -d - 16, turnFrom);
    side.set(5.4 + away, narrow ? 6 : 4.2, middle - (narrow ? 0.4 : 1.4));
    const u = dawn, w1 = 2 * u * (1 - u);
    camera.position.copy(eye).multiplyScalar((1 - u) ** 2).addScaledVector(side, u * u).add(over.set(6 * w1, 26 * w1, 34 * w1));
    look(camera.position, 5.4, mix(2, narrow ? 12.5 : 7.2, dawn), middle - (narrow ? 0.4 : 1.4) * dawn, turnTo);
    camera.quaternion.slerpQuaternions(turnFrom, turnTo, between(dawn, 0.2, 0.55));

    fog.color.set(skyAt(dawn));
    fog.near = mix(14, 120, dawn);
    fog.far = mix(52, 420, dawn);
    ground.material.color.set(groundAt(dawn));
    tar.color.set("#4a5160").lerp(color.set("#7b828f"), dawn);
    wall.color.set(c.asphalt2).lerp(color.set("#c3cad6"), dawn);
    sky.intensity = mix(1.3, 2.6, dawn);
    sky.color.set("#9fb0d8").lerp(color.set("#ffffff"), dawn);
    sky.groundColor.set("#3a4152").lerp(color.set("#e9e4d8"), dawn);
    sun.intensity = dawn * 1.1;
    stars.position.copy(camera.position);
    starPaint.opacity = 1 - between(dawn, 0, 0.4);
    disc.position.set(-90, mix(-16, 3, dawn), middle - (narrow ? 6 : 9));
    windows.forEach(({ k, pane: p }) => p.material.color.set(dawn < 0.35 && k >= 6 - now.awake ? c.yellow : c.asphalt));

    mirror.visible = miss === "mirror" && dawn < 0.25;
    const tall = 2 * Math.tan((camera.fov * Math.PI) / 360);
    const w = tall * camera.aspect * (narrow ? 0.54 : 0.31);
    mirror.scale.setScalar(w);
    mirror.position.set(tall * camera.aspect * (narrow ? -0.18 : -0.13), tall / 2 - (w / MIRROR) * 0.66 + dawn * 2, -1);
    behind.position.set(eye.x + 0.3, 1.9, -d + 0.4);
    behind.rotation.set(0, Math.PI + heading(d - 9), 0);
  }

  function draw() {
    if (mirror.visible) {
      car.visible = false; // the lights stay on; only the car's body steps out of its own mirror
      mirror.visible = false;
      renderer.setRenderTarget(glass);
      renderer.setClearColor(c.asphalt, 1);
      renderer.clear();
      renderer.render(scene, behind);
      renderer.setRenderTarget(null);
      renderer.setClearColor("#000000", 0);
      car.visible = mirror.visible = true;
    }
    renderer.render(scene, camera);
  }

  stage.fit();
  return {
    show(next, beams) {
      t = next;
      highBeams = beams;
      pose();
      stage.ask();
    },
    timeIt: () => stage.timeIt((n) => { t = n; pose(); }),
    dispose() {
      glass.dispose();
      stage.dispose();
    },
  };
}
