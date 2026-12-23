// components/world/bay.ts: your garage in 3D. The car stands on a turntable you can drag, and every badge you earn hangs on the
// back wall as a real sign. Badges you don't have yet are blank metal, so the empty places are something to fill.
import { AdditiveBlending, DoubleSide, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PMREMGenerator, RepeatWrapping, RingGeometry, SpotLight, TorusGeometry, Vector3, type ShaderMaterial } from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { Reflector } from "three/addons/objects/Reflector.js";
import type { Badge } from "@/content/types";
import { createCar } from "./car";
import { createEngine } from "./engine";
import { block, breath, clamp, colors, ease, kit, loadFont, matte, mix, picture, place, plain, roundRect, steel, tube, write } from "./parts";
import { guide, pennant, shield, stopSign, warning, type Plate } from "./signs";

export type Bay = {
  paint: (color: string, topper: boolean) => void; badges: (earned: Set<string>) => void; lights: (on: boolean) => void;
  /** Where the middle of the car should sit on the canvas: -0.5 to 0.5 across and down. */ shift: (x: number, y: number) => void;
  settle: (goal: number) => number; start: () => void; still: (angle: number) => void; dispose: () => void;
};
const BACK = -3.9, ACROSS = 8, STEP = 1.08;

/** The polish on the floor: the room again, upside down, blurred, and stronger at a low angle like real sealed concrete. */
const POLISH = {
  name: "Polish",
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vAt;
    void main() { vUv = textureMatrix * vec4(position, 1.0); vec4 at = modelMatrix * vec4(position, 1.0); vAt = at.xyz; gl_Position = projectionMatrix * viewMatrix * at; }`,
  fragmentShader: `uniform sampler2D tDiffuse; varying vec4 vUv; varying vec3 vAt;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec2 uv = vUv.xy / vUv.w; vec3 sum = vec3(0.0); float turn = hash(gl_FragCoord.xy) * 6.2832;
      for (int i = 0; i < 16; i++) { float r = sqrt((float(i) + 0.5) / 16.0), a = float(i) * 2.39996 + turn; sum += min(texture2D(tDiffuse, uv + vec2(cos(a) * 0.0045, sin(a) * 0.016) * r).rgb, vec3(3.0)); }
      float low = pow(1.0 - clamp(normalize(cameraPosition - vAt).y, 0.0, 1.0), 3.0);
      gl_FragColor = vec4(sum / 16.0 * mix(0.1, 0.62, low) * mix(1.0, 0.2, smoothstep(2.4, 5.6, vAt.z)), 1.0);
    }`,
};

export async function createBay(canvas: HTMLCanvasElement, all: Badge[], tooSlow?: () => void): Promise<Bay> {
  await loadFont();
  let ready = false;
  const c = colors(), engine = createEngine(canvas, { tooSlow, resized: () => ready && frame() });
  const { scene, camera, renderer, look } = engine;
  look.glow = 0.34;
  look.edge = 0.5;
  camera.near = 0.5;
  let shiftX = 0, shiftY = 0;
  const maker = new PMREMGenerator(renderer), room = maker.fromScene(new RoomEnvironment(), 0.03);
  scene.environment = room.texture;
  scene.environmentIntensity = 0.3;

  // ── The room ──
  const floor = new Mesh(new PlaneGeometry(40, 22).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: "#6a6e76", roughness: 0.5, map: picture(1024, 512, (pen) => {
    pen.fillStyle = "#b9bab8"; pen.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 2600; i++) { pen.fillStyle = `rgba(${i % 2 ? "40,42,48" : "255,255,255"},${0.02 + (i % 7) * 0.006})`; pen.beginPath(); pen.arc((i * 397.3) % 1024, (i * 211.7) % 512, 2 + (i % 13) * 2.4, 0, 7); pen.fill(); }
    pen.strokeStyle = "rgba(20,22,28,.5)"; pen.lineWidth = 1.5; for (let x = 128; x < 1024; x += 256) { pen.beginPath(); pen.moveTo(x, 0); pen.lineTo(x, 512); pen.stroke(); }
  }) }));
  floor.receiveShadow = true;
  // Painted concrete block. The same picture shades the joints as dents.
  const blocks = picture(512, 512, (pen) => {
    pen.fillStyle = "#8d8d8d"; pen.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) { const v = 218 + ((x * 37 + y * 53 + 96) % 5) * 7; pen.fillStyle = `rgb(${v},${v},${v})`; roundRect(pen, x * 128 + (y % 2) * 64 + 3, y * 64 + 3, 122, 58, 4); pen.fill(); }
    for (let i = 0; i < 5000; i++) { pen.fillStyle = `rgba(0,0,0,${0.02 + (i % 5) * 0.012})`; pen.fillRect((i * 173.3) % 512, (i * 317.9) % 512, 2, 2); }
  }, 2);
  blocks.wrapS = blocks.wrapT = RepeatWrapping;
  blocks.repeat.set(40 / 3.2, 9 / 3.2);
  const wall = new Mesh(new PlaneGeometry(40, 9), new MeshStandardMaterial({ color: "#59606c", roughness: 0.78, map: blocks, bumpMap: blocks, bumpScale: 1.6 }));
  wall.position.set(0, 4.5, BACK);
  wall.receiveShadow = true;
  scene.add(floor, wall);
  const k = kit(), metal = kit();
  k.add(plain(40, 1.15, 0.05), c.asphalt2, place(0, 0.57, BACK + 0.03)).add(plain(40, 0.09, 0.07), c.yellow, place(0, 1.18, BACK + 0.04));
  for (const x of [-4.95, 4.95, -10.4, 10.4]) metal.add(plain(0.24, 9, 0.26), "#4c525c", place(x, 4.5, BACK + 0.13));
  metal.add(plain(40, 0.26, 0.3), "#4c525c", place(0, 6.3, BACK + 0.15));
  // Workbench and tool chest on the right, tires and shelves on the left.
  const chest = (x: number, w: number) => { k.add(block(w, 1.0, 0.62, 0.03), c.red, place(x, 0.62, BACK + 0.5)); for (let i = 0; i < 5; i++) { k.add(block(w - 0.12, 0.15, 0.02, 0.008), "#a90d26", place(x, 0.28 + i * 0.18, BACK + 0.82)); metal.add(plain(w - 0.5, 0.02, 0.03), "#d5d9de", place(x, 0.33 + i * 0.18, BACK + 0.84)); } k.add(block(w + 0.08, 0.05, 0.68, 0.015), "#2b2e35", place(x, 1.15, BACK + 0.5)); };
  chest(6.1, 1.5);
  chest(7.7, 1.5);
  k.add(block(0.5, 0.26, 0.24, 0.04), c.yellow, place(5.8, 1.31, BACK + 0.5)).add(tube(0.09, 0.26, 20), "#3f6fb0", place(6.5, 1.3, BACK + 0.45)).add(tube(0.09, 0.22, 20), c.green, place(6.75, 1.28, BACK + 0.55)).add(block(0.62, 0.34, 0.3, 0.03), "#3a3f4a", place(7.7, 1.35, BACK + 0.5));
  const tire = new TorusGeometry(0.31, 0.135, 14, 40).rotateX(Math.PI / 2);
  for (const [x, z, n] of [[-6.2, BACK + 0.75, 4], [-7.1, BACK + 0.7, 3], [-6.6, BACK + 1.6, 1]] as const) for (let i = 0; i < n; i++) k.add(tire, "#1b1c20", place(x + (i % 2) * 0.03, 0.14 + i * 0.26, z));
  for (const y of [1.7, 2.6, 3.5]) { metal.add(plain(2.6, 0.05, 0.5), "#8d939b", place(-7.6, y, BACK + 0.35)); for (let i = 0; i < 6; i++) { const x = -8.6 + i * 0.4, color = [c.blue, c.yellow, c.red, c.white, c.green, "#e8541c"][(i * 5 + Math.round(y * 3)) % 6]; if ((i + Math.round(y)) % 3) { metal.add(tube(0.13, 0.3, 28), "#c3c8cf", place(x, y + 0.175, BACK + 0.35)).add(tube(0.14, 0.025, 28), "#e2e5e9", place(x, y + 0.33, BACK + 0.35)); k.add(tube(0.133, 0.19, 28), color, place(x, y + 0.17, BACK + 0.35)); } else k.add(block(0.32, 0.24, 0.32, 0.015), "#a98a5c", place(x, y + 0.145, BACK + 0.35)); } }
  scene.add(k.mesh(matte({ roughness: 0.6 })), metal.mesh(steel({ roughness: 0.45 })));
  const cone = kit();
  for (const [x, z] of [[4.3, -1.7], [-4.6, -1.2]]) cone.add(tube(0.17, 0.62, 24, 0.035), "#e8541c", place(x, 0.34, z)).add(tube(0.125, 0.12, 24, 0.1), "#f3f1ec", place(x, 0.4, z)).add(block(0.46, 0.05, 0.46, 0.015), "#e8541c", place(x, 0.03, z));
  scene.add(cone.mesh(matte({ roughness: 0.5, side: DoubleSide })));

  const key = new SpotLight("#ffe9cc", 118, 24, 0.7, 0.9, 1.6);
  key.position.set(3.2, 6.8, 5.2);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.03;
  key.shadow.radius = 5;
  key.shadow.camera.near = 2;
  key.shadow.camera.far = 20;
  const fill = new SpotLight("#a9c6ff", 46, 24, 0.95, 0.9, 1.6);
  fill.position.set(-6.4, 5, 5);
  const rim = new SpotLight("#ffd9a0", 95, 20, 0.7, 0.8, 1.6);
  rim.position.set(-3.6, 5.4, -3.2);
  const wash = new SpotLight("#fff1dc", 26, 20, 0.95, 1, 1.5);
  wash.position.set(0, 8.6, -0.7);
  wash.target.position.set(0, 3.2, BACK);
  scene.add(key, key.target, fill, fill.target, rim, rim.target, wash, wash.target, new HemisphereLight("#cfdcf4", "#3a3c44", 0.42));

  // ── The turntable, set flush into the floor ──
  const stand = new Group();
  const marks = picture(512, 512, (pen) => {
    pen.fillStyle = "#30333b"; pen.fillRect(0, 0, 512, 512);
    pen.translate(256, 256);
    pen.strokeStyle = "rgba(255,255,255,.07)"; pen.lineWidth = 1; for (let r = 40; r < 225; r += 12) { pen.beginPath(); pen.arc(0, 0, r, 0, 7); pen.stroke(); }
    for (let i = 0; i < 48; i++) { pen.rotate((Math.PI * 2) / 48); pen.fillStyle = i % 2 ? c.yellow : "#17191f"; pen.beginPath(); pen.arc(0, 0, 252, 0, (Math.PI * 2) / 48 + 0.01); pen.arc(0, 0, 234, (Math.PI * 2) / 48 + 0.01, 0, true); pen.fill(); }
  }, 3);
  const top = new Mesh(new RingGeometry(0, 2.66, 128, 1).rotateX(-Math.PI / 2), new MeshStandardMaterial({ map: marks, roughness: 0.46, metalness: 0.25 }));
  top.position.y = 0.006;
  top.receiveShadow = true;
  const lip = new Mesh(new TorusGeometry(2.67, 0.022, 10, 160).rotateX(Math.PI / 2), steel({ color: "#c3c8cf", roughness: 0.3 }));
  lip.position.y = 0.006;
  stand.add(top, lip);
  const made = createCar(c, {});
  made.car.position.y = 0.012;
  stand.add(made.car);
  scene.add(stand);
  const polish = new Reflector(new PlaneGeometry(26, 12), { textureWidth: 1280, textureHeight: 640, clipBias: 0.002, multisample: 4, shader: POLISH });
  polish.rotation.x = -Math.PI / 2;
  polish.position.set(0, 0.012, 1.9);
  Object.assign(polish.material as ShaderMaterial, { transparent: true, depthWrite: false, blending: AdditiveBlending });
  scene.add(polish);

  await breath();
  // ── The badge wall ──
  const gold = { ...c, yellow: c.gold, green: c.gold, red: c.gold, blue: c.gold, white: c.asphalt };
  const hung = all.map((b, i) => {
    const from = b.gold ? gold : c;
    const sign: Plate = b.shape === "octagon" ? stopSign(from, b.signText, 0.82) : b.shape === "diamond" ? warning(from, b.signText, 1.02) : b.shape === "shield" ? shield(b.gold ? { ...c, blue: c.gold, white: c.asphalt } : c, b.signText, 0.92) : b.shape === "pennant" ? pennant(from, b.signText, 1.0) : guide(from, { w: 0.96, h: 0.62, fill: b.gold ? c.gold : c.green, words: b.signText });
    sign.position.set(((i % ACROSS) - (ACROSS - 1) / 2) * STEP, 4.4 - Math.floor(i / ACROSS) * 1.02, BACK + 0.1);
    sign.face.material.roughness = 0.9; // so no light turns into a white spot over the words
    scene.add(sign);
    return { id: b.id, sign, on: 0, want: 0 };
  });
  // A neon sign over the wall.
  const glass = picture(900, 140, (pen) => { pen.clearRect(0, 0, 900, 140); pen.lineJoin = "round"; pen.fillStyle = "#fff"; write(pen, "BADGE WALL", 450, 72, 860, 118); }, 1);
  const neon = new MeshBasicMaterial({ map: glass, transparent: true, depthWrite: false, toneMapped: false });
  const title = new Mesh(new PlaneGeometry(2.7, 0.42), neon);
  title.position.set(0, 5.33, BACK + 0.12);
  scene.add(title);

  // ── Camera and dragging ──
  let angle = 3.72, speed = 0, held: number | null = null, idle = 0, dark = 0, wantDark = 0, tone = "", total = 0;
  const eye = new Vector3(), aim = new Vector3();
  function frame() {
    const { clientWidth: w, clientHeight: h } = canvas, narrow = clamp((1.7 - w / h) / 0.9);
    camera.fov = mix(31, 40, narrow);
    eye.set(0, mix(1.55, 2.0, narrow), mix(10.2, 11.4, narrow));
    aim.set(0, mix(2.0, 2.1, narrow), 0);
    for (const thing of [title, ...hung.map((h) => h.sign)]) thing.visible = narrow < 0.5; // on a phone your miles are written over this wall
    camera.position.copy(eye);
    camera.lookAt(aim);
    camera.setViewOffset(w, h, -shiftX * w, -shiftY * h, w, h);
    camera.updateProjectionMatrix();
  }
  const down = (e: PointerEvent) => { held = e.clientX; speed = 0; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing"; };
  const move = (e: PointerEvent) => { if (held === null) return; const dx = e.clientX - held; held = e.clientX; angle += dx * 0.0085; speed = mix(speed, dx * 0.0085 * 60, 0.4); idle = 0; };
  const up = () => { held = null; idle = 0; canvas.style.cursor = "grab"; };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.style.cursor = "grab";
  canvas.style.touchAction = "pan-y"; // up and down still scrolls the page

  function pose(seconds: number) {
    if (held === null) {
      idle += seconds;
      speed = ease(speed, idle > 2.5 ? 0.16 : 0, idle > 2.5 ? 0.8 : 2.6, seconds); // glides to a stop, then turns slowly on its own
      angle += speed * seconds;
    }
    stand.rotation.y = angle;
    dark = ease(dark, wantDark, 5, seconds || 1);
    key.intensity = mix(118, 5, dark);
    fill.intensity = mix(46, 9, dark);
    rim.intensity = mix(95, 22, dark);
    wash.intensity = mix(26, 4, dark);
    scene.environmentIntensity = mix(0.3, 0.07, dark);
    neon.color.set(c.yellow).multiplyScalar(mix(2.1, 2.8, dark));
    made.lamps(dark, 0, 0, total);
    made.beam.intensity = dark * 46;
    for (const h of hung) {
      h.on = ease(h.on, h.want, 3, seconds || 1);
      h.sign.face.material.color.setScalar(mix(0.16, 1, h.on));
      h.sign.face.material.emissiveIntensity = h.on * mix(0.12, 0.42, dark);
      h.sign.rotation.y = (1 - h.on) * h.want * 1.2; // a new badge swings into place
    }
  }
  ready = true;
  frame();
  pose(0);
  await engine.prepare();
  return {
    paint(color, topper) { if (color !== tone) made.paint((tone = color)); made.roof.visible = topper; },
    badges(earned) { hung.forEach((h) => { h.want = earned.has(h.id) ? 1 : 0; }); },
    lights(on) { wantDark = on ? 1 : 0; },
    shift(x, y) { shiftX = x; shiftY = y; frame(); },
    settle: engine.settle,
    start() { engine.run((seconds, all_) => { total = all_; pose(seconds); }); },
    still(at) { angle = at; pose(0); engine.draw(); },
    dispose() {
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      room.dispose();
      maker.dispose();
      engine.dispose();
    },
  };
}
