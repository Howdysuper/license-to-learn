// components/road/stage.ts: one 3D picture. It draws only when something asks it to, it can time itself, and it hands its
// memory back when the visitor leaves. Based on "Rendering on Demand" in the Three.js manual.
import { Mesh, PerspectiveCamera, Points, Scene, SRGBColorSpace, Texture, WebGLRenderer, type Material } from "three";

export type Stage = { scene: Scene; camera: PerspectiveCamera; renderer: WebGLRenderer; ask: () => void; /** Match the canvas to its place on the page. Call once when the scene is built. */ fit: () => void; timeIt: (pose: (n: number) => void) => number; dispose: () => void };

/** Throws if the browser has no WebGL, and the caller keeps the flat picture. `draw` paints one frame. */
export function createStage(canvas: HTMLCanvasElement, draw: () => void, resized: () => void): Stage {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 1500);
  let waiting = 0;
  let frames = 0;
  const paint = () => {
    waiting = 0;
    draw();
    canvas.dataset.frames = String(++frames); // the browser test reads this to prove nothing runs when nothing moves
  };
  const ask = () => {
    if (!waiting) waiting = requestAnimationFrame(paint);
  };
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    resized();
    ask();
  };
  const watch = new ResizeObserver(fit);
  watch.observe(canvas);
  return {
    scene,
    camera,
    renderer,
    ask,
    fit,
    /** Draws ten hidden frames and returns the middle time in milliseconds. Reading a pixel makes the graphics chip finish. */
    timeIt(pose) {
      const gl = renderer.getContext();
      const pixel = new Uint8Array(4);
      const times = Array.from({ length: 10 }, (_, n) => {
        pose(n / 9);
        const start = performance.now();
        draw();
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        return performance.now() - start;
      });
      return times.sort((a, b) => a - b)[5];
    },
    dispose() {
      watch.disconnect();
      cancelAnimationFrame(waiting);
      wipe(scene);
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
      if ("map" in m && m.map instanceof Texture) m.map.dispose();
      m.dispose();
    }
  });
}
