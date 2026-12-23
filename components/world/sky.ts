// components/world/sky.ts: the sky dome (color, sun, clouds, stars, far blue ridges), the sunlight with its shadows, and the
// reflections that everything shiny picks up. All of it follows one mood from mood.ts.
import { BackSide, Color, DirectionalLight, Fog, HemisphereLight, Mesh, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, Vector3, type PerspectiveCamera, type Texture, type WebGLRenderer, type WebGLRenderTarget } from "three";
import { moodAt, sunAt, type Mood } from "./mood";
import { breath } from "./parts";

const STEPS = 16; // reflection pictures kept for the whole day

export function createSky(renderer: WebGLRenderer, scene: Scene, { shadow = 34, map = 2048, ridges = 1, /** -1 puts the sun on the other side of the road. */ east = 1, /** Turns the sun around the scene, in degrees. */ turn = 0 } = {}) {
  const u = { top: { value: new Color() }, mid: { value: new Color() }, low: { value: new Color() }, glow: { value: new Color() }, haze: { value: new Color() }, sun: { value: new Vector3() }, stars: { value: 0 }, power: { value: 1 }, time: { value: 0 }, ridges: { value: ridges }, plain: { value: 0 } };
  const paint = new ShaderMaterial({
    uniforms: u, side: BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 way; void main() { way = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }",
    fragmentShader: `
      precision highp float; varying vec3 way;
      uniform vec3 top, mid, low, glow, haze, sun; uniform float stars, power, time, ridges, plain;
      float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float hash3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
      float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; } return v; }
      void main() {
        vec3 d = normalize(way);
        float h = d.y, toSun = max(dot(d, sun), 0.0);
        vec3 c = mix(low, mid, smoothstep(0.0, 0.22, h));
        c = mix(c, top, smoothstep(0.12, 0.75, h));
        float flatSun = max(dot(normalize(vec3(d.x, 0.0001, d.z)), normalize(vec3(sun.x, 0.0001, sun.z))), 0.0);
        c += glow * (pow(flatSun, 5.0) * exp(-max(h, 0.0) * 7.0) * 0.55 + pow(toSun, 24.0) * 0.4);
        if (stars > 0.01 && h > 0.0) {
          vec3 g = d * 170.0, cell = floor(g); float n = hash3(cell);
          vec3 off = vec3(hash3(cell + 7.1), hash3(cell + 3.7), hash3(cell + 11.3)) * 0.6 + 0.2;
          float spot = smoothstep(0.24, 0.0, length(fract(g) - off));
          c += vec3(0.85, 0.92, 1.0) * spot * step(0.985, n) * (0.5 + 3.0 * hash3(cell + 1.9)) * stars * smoothstep(0.02, 0.25, h);
        }
        if (h > 0.005) {
          vec2 p = d.xz / (h + 0.16) * 1.05 + vec2(time * 0.004, time * 0.0015);
          float body = fbm(p * vec2(0.9, 1.7)), puff = smoothstep(0.52, 0.86, body) * smoothstep(0.02, 0.16, h) * (1.0 - smoothstep(0.55, 0.95, h) * 0.6);
          float lit = smoothstep(0.0, 0.4, body - fbm(p * vec2(0.9, 1.7) - normalize(sun.xz + 0.001) * 0.22) + 0.16);
          vec3 cloud = mix(mix(mid, haze, 0.45) * 0.86, mix(low, vec3(1.0), 0.35) * (0.45 + 0.3 * power) + glow * pow(flatSun, 3.0) * 0.5, lit);
          c = mix(c, cloud, puff * 0.78);
        }
        float disc = smoothstep(0.99955, 0.99975, dot(d, sun));
        c += (glow + 0.35) * disc * (4.0 + power * 6.0) * (1.0 - plain) + glow * pow(toSun, 380.0) * 1.6;
        if (ridges > 0.0 && h < 0.14) {
          float edge = fwidth(h) + 0.0004; vec2 a = normalize(d.xz);
          for (int i = 0; i < 4; i++) {
            float k = float(i);
            float line = (0.098 - k * 0.021) * (0.45 + 0.9 * noise(a * (2.4 + k * 1.3) + k * 9.7)) + 0.011 * noise(a * (11.0 + k * 7.0) + k * 3.1) + 0.0045 * noise(a * (46.0 + k * 21.0) + k);
            vec3 far = mix(mix(mid, haze, 0.5) * 0.92, mix(top * 0.55 + haze * 0.1, vec3(0.05, 0.1, 0.07) * (0.25 + power * 0.18), 0.42), 0.16 + k * 0.19);
            far += glow * pow(flatSun, 6.0) * 0.16 * (1.0 - k * 0.2);
            far = mix(haze, far, smoothstep(-0.004, line * 0.9 + 0.002, h) * 0.75 + 0.25);
            c = mix(c, far, (1.0 - smoothstep(line * ridges - edge, line * ridges + edge, h)));
          }
        }
        c = mix(c, haze, smoothstep(0.004, -0.02, h));
        if (plain > 0.5 && h < 0.0) c = mix(haze, vec3(0.07, 0.075, 0.085) * (0.4 + power * 0.25), smoothstep(0.0, -0.18, h));
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const dome = new Mesh(new SphereGeometry(900, 48, 32), paint);
  dome.frustumCulled = false;
  dome.renderOrder = 10; // drawn last, so hidden sky costs nothing
  const soft = new HemisphereLight("#ffffff", "#888888", 1);
  const sun = new DirectionalLight("#ffffff", 1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(map, map);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.035;
  sun.shadow.radius = 2.2;
  Object.assign(sun.shadow.camera, { left: -shadow, right: shadow, top: shadow, bottom: -shadow, near: 1, far: 260 });
  const fog = (scene.fog = new Fog("#ffffff", 60, 500));
  scene.add(dome, soft, sun, sun.target);

  // What shiny things reflect: the same sky, blurred by how rough a surface is.
  const maker = new PMREMGenerator(renderer), stage = new Scene(), copy = new Mesh(dome.geometry, paint);
  stage.add(copy);
  const pictures: (WebGLRenderTarget | undefined)[] = [];
  const reflect = (step: number): Texture => {
    if (!pictures[step]) {
      apply(moodAt(step / STEPS));
      u.plain.value = 1;
      pictures[step] = maker.fromScene(stage, 0, 1, 1000, { size: 128 });
      u.plain.value = 0;
    }
    return pictures[step].texture;
  };
  let reach = shadow; // metres covered by shadows, in every direction
  const way = new Vector3(), side = new Vector3(), high = new Vector3();
  function apply(m: Mood) {
    for (const k of ["top", "mid", "low", "glow", "haze"] as const) u[k].value.setRGB(m[k][0], m[k][1], m[k][2]);
    const [x, y, z] = sunAt({ up: m.up, around: m.around + turn });
    u.sun.value.set(x * east, y, z);
    u.stars.value = m.stars;
    u.power.value = m.power / 4;
  }
  const gray = new Color();
  let now = moodAt(0);
  return {
    dome, sun, soft, fog,
    /** Sets the time of day. `focus` is where shadows should be sharpest. */
    set(t: number, focus: Vector3, camera: PerspectiveCamera, seconds: number) {
      scene.environment = reflect(Math.round(Math.min(1, Math.max(0, t)) * STEPS));
      const m = (now = moodAt(t));
      apply(m);
      u.time.value = seconds;
      dome.position.copy(camera.position);
      soft.color.setRGB(m.soft[0], m.soft[1], m.soft[2]).lerp(gray.setScalar(m.soft[1]), 0.5); // full blue would paint the shadows ink-blue
      soft.groundColor.setRGB(m.bounce[0], m.bounce[1], m.bounce[2]);
      soft.intensity = m.fill;
      scene.environmentIntensity = 0.55;
      sun.color.setRGB(m.sun[0], m.sun[1], m.sun[2]);
      sun.intensity = m.power;
      fog.color.setRGB(m.haze[0], m.haze[1], m.haze[2]);
      fog.near = m.near;
      fog.far = m.far;
      // Shadows move in whole steps of the shadow map, or their edges would crawl while the car drives.
      way.copy(u.sun.value);
      side.set(way.z, 0, -way.x).normalize();
      high.crossVectors(way, side);
      const texel = (reach * 2) / map;
      const a = Math.round(focus.dot(side) / texel) * texel, b = Math.round(focus.dot(high) / texel) * texel;
      sun.target.position.copy(side).multiplyScalar(a).addScaledVector(high, b).addScaledVector(way, focus.dot(way));
      sun.position.copy(sun.target.position).addScaledVector(way, 130);
      sun.target.updateMatrixWorld();
      return m;
    },
    async warm() { for (let i = 0; i <= STEPS; i++) { reflect(i); if (i % 2) await breath(); } },
    now: () => now,
    /** Stretches the shadows over a bigger area, for a view from far away. */
    spread(metres: number) {
      if (Math.abs(metres - reach) < 0.5) return;
      reach = metres;
      Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach });
      sun.shadow.camera.updateProjectionMatrix();
    },
    dispose() { pictures.forEach((p) => p?.dispose()); maker.dispose(); },
  };
}
export type Sky = ReturnType<typeof createSky>;
