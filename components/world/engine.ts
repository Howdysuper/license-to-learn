// components/world/engine.ts: draws one 3D scene like a camera would. The scene is drawn in real light levels, bright parts
// glow, and the last step turns light into screen colors. It runs only while its canvas is on screen, and it lowers its
// own sharpness if a computer can't keep up.
import { HalfFloatType, LinearFilter, LinearSRGBColorSpace, Mesh, OrthographicCamera, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Points, RGBFormat, Scene, ShaderMaterial, SRGBColorSpace, Texture, UnsignedInt101111Type, Vector2, WebGLRenderer, WebGLRenderTarget, type Material } from "three";

export type Engine = {
  scene: Scene; camera: PerspectiveCamera; renderer: WebGLRenderer;
  look: { exposure: number; glow: number; edge: number; warmth: number };
  /** Draws one frame now. */ draw: () => void;
  /** Average milliseconds for one frame, measured by drawing it for real. */ timeIt: (frames?: number) => number;
  /** Gets every material ready without freezing the page. */ prepare: () => Promise<void>;
  /** Lowers the sharpness until a frame takes less than `goal` milliseconds. */ settle: (goal: number) => number;
  /** Goes one step down in sharpness. Returns false when there is nothing left to give up. */ easier: () => boolean;
  /** Runs `step` before every frame while the canvas can be seen. */ run: (step: (seconds: number, total: number) => boolean | void) => void;
  wake: () => void; level: () => number; fit: () => void; dispose: () => void;
};
type Options = { resized?: (aspect: number) => void; tooSlow?: () => void; alpha?: boolean };

/** Sharpness steps: pixels drawn per screen pixel (at most), and samples along each edge. */
const LEVELS = [[2, 4], [1.5, 4], [1.25, 4], [1.25, 2], [1, 4], [1, 2], [1, 0], [0.8, 0]] as const;
/** On an ordinary screen a fast computer still draws 1.5 times the pixels each way, so thin lines stay clean. */
const ratio = (level: number) => Math.min(LEVELS[level][0], Math.max(window.devicePixelRatio, 1.5));
const DOWN = 5; // sizes of glow, from tight to wide

const FULL = "varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
const pass = (uniforms: ShaderMaterial["uniforms"], fragmentShader: string, more = {}) => new ShaderMaterial({ uniforms, vertexShader: FULL, fragmentShader: `precision highp float; varying vec2 at; ${fragmentShader}`, depthTest: false, depthWrite: false, ...more });

export function createEngine(canvas: HTMLCanvasElement, { resized, tooSlow }: Options = {}): Engine {
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance", stencil: false });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.info.autoReset = false;
  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.2, 1400);
  const look = { exposure: 1, glow: 0.55, edge: 0.32, warmth: 0 };

  const packed = !!renderer.extensions.get("EXT_color_buffer_float"); // 4 bytes a pixel instead of 8, with no visible difference
  const light = { type: packed ? UnsignedInt101111Type : HalfFloatType, ...(packed ? { format: RGBFormat } : {}), colorSpace: LinearSRGBColorSpace, minFilter: LinearFilter, magFilter: LinearFilter } as const;
  let level = 0; // everyone starts at the sharpest step; settle() finds what this computer can hold
  let raw = new WebGLRenderTarget(4, 4, { ...light, samples: LEVELS[level][1] });
  const glow = Array.from({ length: DOWN }, () => new WebGLRenderTarget(2, 2, { ...light, depthBuffer: false }));

  const flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const sheet = new Mesh(new PlaneGeometry(2, 2));
  sheet.frustumCulled = false;
  const paint = (material: ShaderMaterial, to: WebGLRenderTarget | null) => {
    sheet.material = material as never;
    renderer.setRenderTarget(to);
    renderer.render(sheet, flat);
  };
  // Shrinks the picture with 13 samples so small bright spots don't flicker, then grows it back softly.
  const shrink = pass({ map: { value: null }, texel: { value: new Vector2() }, first: { value: 0 } }, `
    uniform sampler2D map; uniform vec2 texel; uniform float first;
    vec3 s(float x, float y) { return min(texture2D(map, at + texel * vec2(x, y)).rgb, vec3(24.0)); }
    void main() {
      vec3 c = s(0., 0.) * 0.125 + (s(-2., 2.) + s(2., 2.) + s(-2., -2.) + s(2., -2.)) * 0.03125 + (s(0., 2.) + s(-2., 0.) + s(2., 0.) + s(0., -2.)) * 0.0625 + (s(-1., 1.) + s(1., 1.) + s(-1., -1.) + s(1., -1.)) * 0.125;
      if (first > 0.5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(0.95, 2.4, l); }
      gl_FragColor = vec4(c, 1.0);
    }`);
  const grow = pass({ map: { value: null }, texel: { value: new Vector2() } }, `
    uniform sampler2D map; uniform vec2 texel;
    void main() {
      vec3 c = texture2D(map, at).rgb * 4.0;
      c += (texture2D(map, at + texel * vec2(-1., 0.)).rgb + texture2D(map, at + texel * vec2(1., 0.)).rgb + texture2D(map, at + texel * vec2(0., 1.)).rgb + texture2D(map, at + texel * vec2(0., -1.)).rgb) * 2.0;
      c += texture2D(map, at + texel * vec2(-1., -1.)).rgb + texture2D(map, at + texel * vec2(1., -1.)).rgb + texture2D(map, at + texel * vec2(-1., 1.)).rgb + texture2D(map, at + texel * vec2(1., 1.)).rgb;
      gl_FragColor = vec4(c / 16.0 * 0.86, 1.0);
    }`, { blending: 2, transparent: true });
  // Light into screen colors with the Khronos "PBR Neutral" curve, picked because it keeps sign colors true.
  const develop = pass({ map: { value: null }, bloom: { value: null }, exposure: { value: 1 }, glow: { value: 0 }, edge: { value: 0 }, warmth: { value: 0 }, aspect: { value: 1 }, texel: { value: new Vector2() } }, `
    uniform sampler2D map, bloom; uniform vec2 texel; uniform float exposure, glow, edge, warmth, aspect;
    vec3 neutral(vec3 c) {
      float x = min(c.r, min(c.g, c.b)), offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
      c -= offset;
      float peak = max(c.r, max(c.g, c.b)), start = 0.76;
      if (peak < start) return c;
      float d = 1.0 - start, next = 1.0 - d * d / (peak + d - start);
      c *= next / peak;
      return mix(vec3(next), c, 1.0 / (0.15 * (peak - next) + 1.0));
    }
    float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
    // Finds stair-stepped edges and blends along them (the idea behind NVIDIA's FXAA). Very bright pixels count for less.
    vec4 tap(vec2 p) { vec3 c = texture2D(map, p).rgb; float l = dot(c, vec3(0.3, 0.59, 0.11)) * exposure; return vec4(c, l / (1.0 + l)); }
    vec3 smoothEdges() {
      vec4 m = tap(at); float a = tap(at + texel * vec2(-1., 1.)).a, b = tap(at + texel).a, c = tap(at - texel).a, d = tap(at + texel * vec2(1., -1.)).a;
      float low = min(m.a, min(min(a, b), min(c, d))), high = max(m.a, max(max(a, b), max(c, d)));
      if (high - low < max(0.018, high * 0.09)) return m.rgb;
      vec2 way = vec2((c + d) - (a + b), (a + c) - (b + d));
      way = clamp(way / (min(abs(way.x), abs(way.y)) + max((a + b + c + d) * 0.03, 0.008)), -6.0, 6.0) * texel;
      vec4 e = tap(at + way * -0.1667), f = tap(at + way * 0.1667), g = tap(at + way * -0.5), h = tap(at + way * 0.5);
      vec3 near = (e.rgb * (1.0 - e.a) + f.rgb * (1.0 - f.a)) / (2.0 - e.a - f.a);
      float w = 4.0 - e.a - f.a - g.a - h.a;
      vec3 far = (e.rgb * (1.0 - e.a) + f.rgb * (1.0 - f.a) + g.rgb * (1.0 - g.a) + h.rgb * (1.0 - h.a)) / w;
      float all = (e.a + f.a + g.a + h.a) * 0.25;
      return all < low || all > high ? near : far;
    }
    void main() {
      vec3 c = smoothEdges() + texture2D(bloom, at).rgb * glow;
      vec2 q = (at - 0.5) * vec2(min(aspect, 1.6), 1.0);
      c *= exposure * (1.0 - edge * smoothstep(0.25, 1.05, length(q)));
      c *= vec3(1.0 + warmth * 0.06, 1.0, 1.0 - warmth * 0.07);
      c = neutral(c);
      c = mix(c, c * c * (3.0 - 2.0 * c), 0.22);
      c = mix(12.92 * c, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
      gl_FragColor = vec4(c + (grain(gl_FragCoord.xy) - 0.5) / 255.0, 1.0);
    }`);

  let width = 0, height = 0, alive = true;
  const size = () => {
    const samples = LEVELS[level][1];
    renderer.setPixelRatio(ratio(level));
    renderer.setSize(width, height, false);
    const w = renderer.domElement.width, h = renderer.domElement.height;
    if (raw.samples !== samples) {
      raw.dispose();
      raw = new WebGLRenderTarget(w, h, { ...light, samples });
    } else raw.setSize(w, h);
    glow.forEach((g, i) => g.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))));
  };
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h || (w === width && h === height)) return;
    width = w;
    height = h;
    size();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    resized?.(w / h);
    wake();
  };

  const draw = () => {
    renderer.info.reset();
    renderer.setRenderTarget(raw);
    renderer.render(scene, camera);
    let from: WebGLRenderTarget = raw;
    glow.forEach((g, i) => {
      shrink.uniforms.map.value = from.texture;
      shrink.uniforms.texel.value.set(1 / from.width, 1 / from.height);
      shrink.uniforms.first.value = i ? 0 : 1;
      paint(shrink, g);
      from = g;
    });
    renderer.autoClear = false;
    for (let i = DOWN - 1; i > 0; i--) {
      grow.uniforms.map.value = glow[i].texture;
      grow.uniforms.texel.value.set(1 / glow[i].width, 1 / glow[i].height);
      paint(grow, glow[i - 1]);
    }
    renderer.autoClear = true;
    const u = develop.uniforms;
    u.map.value = raw.texture;
    u.bloom.value = glow[0].texture;
    u.exposure.value = look.exposure;
    u.glow.value = look.glow;
    u.edge.value = look.edge;
    u.warmth.value = look.warmth;
    u.aspect.value = camera.aspect;
    u.texel.value.set(1 / raw.width, 1 / raw.height);
    paint(develop, null);
  };
  const timeIt = (frames = 5) => {
    const gl = renderer.getContext(), pixel = new Uint8Array(4);
    const wait = () => { renderer.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); }; // makes the graphics chip finish
    draw();
    wait();
    const start = performance.now();
    for (let i = 0; i < frames; i++) draw();
    wait();
    return (performance.now() - start) / frames;
  };
  const easier = () => {
    if (level >= LEVELS.length - 1) return false;
    const same = ratio(level) * 10 + LEVELS[level][1];
    do level++; while (level < LEVELS.length - 1 && ratio(level) * 10 + LEVELS[level][1] === same);
    size();
    return true;
  };

  const settle = (goal: number) => {
    let ms = timeIt(2);
    while (ms > goal && easier()) { if (ms > goal * 2.2) easier(); ms = timeIt(2); } // far too slow: skip a step
    return ms;
  };

  // The clock. It stops when the canvas scrolls away, the tab is hidden, or `step` returns false.
  let step: ((seconds: number, total: number) => boolean | void) | null = null;
  let id = 0, last = 0, total = 0, frames = 0, seen = true;
  let gaps: number[] = [], capped = 0, trying: { gap: number; level: number } | null = null;
  const tick = (now: number) => {
    id = 0;
    if (!alive || !step) return;
    const gap = last ? now - last : 16;
    last = now;
    if (gap < 250) gaps.push(gap);
    if (gaps.length >= 45) {
      const middle = [...gaps].sort((a, b) => a - b)[22];
      gaps = [];
      // Some browsers cap every page at 30 frames a second to save battery. If lowering the sharpness didn't help, the
      // graphics weren't the problem, so the sharpness goes back up and stays there.
      if (trying && middle > trying.gap * 0.9) { level = trying.level; capped = middle; size(); }
      trying = null;
      if (!capped && middle > 24 && timeIt(2) < middle * 0.55) {
        // The drawing takes much less time than the browser leaves between frames, so spend the rest on sharpness.
        capped = middle;
        for (let safe = level; level > 0; safe = level) { level--; size(); if (timeIt(2) > middle * 0.55) { level = safe; size(); break; } }
      } else if (middle > 24 && middle > capped * 1.15) { const from = level; if (easier()) trying = { gap: middle, level: from }; else if (middle > 60 && timeIt(2) > 55) tooSlow?.(); } // give up only if the drawing itself is slow, not a busy or resting browser
    }
    const seconds = Math.min(gap / 1000, 0.05);
    total += seconds;
    const more = step(seconds, total);
    if (!alive) return;
    draw();
    canvas.dataset.frames = String(++frames); // the browser test reads this to prove nothing runs when it shouldn't
    if (more !== false && seen && !document.hidden) id = requestAnimationFrame(tick);
    else last = 0;
  };
  const wake = () => {
    if (id || !alive || !step || !seen || document.hidden) return;
    last = 0;
    gaps = [];
    id = requestAnimationFrame(tick);
  };
  const watch = new ResizeObserver(fit);
  watch.observe(canvas);
  const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }, { rootMargin: "80px" });
  eye.observe(canvas);
  document.addEventListener("visibilitychange", wake);

  return {
    scene, camera, renderer, look, draw, timeIt, settle, easier,
    async prepare() { renderer.setRenderTarget(raw); await renderer.compileAsync(scene, camera); renderer.setRenderTarget(null); }, fit, wake,
    level: () => level,
    run(next) { step = next; wake(); },
    dispose() {
      alive = false;
      cancelAnimationFrame(id);
      watch.disconnect();
      eye.disconnect();
      document.removeEventListener("visibilitychange", wake);
      wipe(scene);
      [raw, ...glow].forEach((t) => t.dispose());
      [shrink, grow, develop].forEach((m) => m.dispose());
      sheet.geometry.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

/** Frees the shapes, colors and pictures of everything inside `root`. */
export function wipe(root: { traverse: (f: (o: unknown) => void) => void }) {
  root.traverse((o) => {
    if (!(o instanceof Mesh || o instanceof Points)) return;
    o.geometry.dispose();
    for (const m of ([] as Material[]).concat(o.material)) {
      for (const v of Object.values(m)) if (v instanceof Texture) v.dispose();
      m.dispose();
    }
  });
}
