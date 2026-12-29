// components/home/flatDrive.ts: the drive as a flat 2D picture, for browsers with no WebGL or too slow for the 3D. It reads the
// same plan as the 3D (components/world/route.ts and mood.ts): the same bends and hills, the same stops and the same time of
// day, so scrolling drives the car here too. It draws with a plain 2D canvas, draws only while it is on screen, and lowers
// its resolution if frames come slowly.
import { moodAt } from "@/components/world/mood";
import { STOPS, bend, half, lane, rise, tripAt } from "@/components/world/route";
import type { Odds } from "@/components/world/trip";
import { WELCOME } from "./lanes";

export type FlatDrive = {
  /** Where the page is scrolled to, in stops (the same numbers the 3D takes). `now` jumps there without easing. */
  go: (s: number, now?: boolean) => void;
  /** Puts the live lane words on the overhead signs at the start. */
  say: (odds: Odds) => void;
  /** The car's paint, as a CSS color. */
  paint: (color: string) => void;
  /** Starts or resumes the picture. It only draws while it is on screen. */
  play: () => void;
  /** Stops drawing (the 3D has taken over). */
  pause: () => void;
  dispose: () => void;
};

type RGB = number[];
type Mood = ReturnType<typeof moodAt>;

const CAM = 2.4; // metres above the road: the camera's height
const FAR = 300; // metres drawn ahead
const ROW = 2; // css pixels per row of road
const GANTRY = 25; // metres along the road where the overhead signs hang (same as trip.ts)
const FOCAL = 1.05; // the scene's height in metres of view, relative to the picture's height
const ORDER = [1, 0, 2]; // which lane word hangs over which sign, left to right (same as trip.ts)
const YELLOW = "#f2c230";
const TONES = [YELLOW, "#2f6fc4", "#c9452f", "#2f8c55"];
const GRASS: [RGB, RGB] = [[104, 150, 78], [20, 34, 42]];
const ROAD_A: [RGB, RGB] = [[74, 78, 86], [36, 40, 50]];
const ROAD_B: [RGB, RGB] = [[66, 70, 78], [31, 35, 45]];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: RGB, b: RGB, t: number) => a.map((v, i) => v + (b[i] - v) * t);
const pick = (pair: [RGB, RGB], dark: number) => mix(pair[0], pair[1], dark);
/** Mood colors are in linear light; the screen wants sRGB. */
const srgb = (lin: RGB) => lin.map((v) => 255 * clamp(v) ** (1 / 2.2));
const css = (c: RGB, a = 1) => `rgba(${c.map((v) => Math.round(clamp(v, 0, 255))).join(",")},${clamp(a).toFixed(3)})`;
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** Returns null when the canvas has no 2D context, so the caller can fall back to a still picture. */
export function createFlatDrive(canvas: HTMLCanvasElement, opts: { paint?: string; odds?: Odds } = {}): FlatDrive | null {
  const found = canvas.getContext("2d");
  if (!found) return null;
  const ctx: CanvasRenderingContext2D = found; // typed non-null for the drawing helpers below
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  let paint = opts.paint || YELLOW;
  let odds: Odds = opts.odds ?? WELCOME;
  let want = 0, s = 0, speed = 0, clock = 0, d = 0, cw = 1, ch = 1, quality = 1, slow = 0;
  let raf = 0, last = 0, playing = false, alive = true, seen = true;

  /** Sizes the bitmap to the box on screen, at the current sharpness. */
  const fit = () => {
    cw = Math.max(1, canvas.clientWidth);
    ch = Math.max(1, canvas.clientHeight);
    const W = Math.round(cw * dpr * quality), H = Math.round(ch * dpr * quality);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
  };

  const setFont = (text: string, maxW: number, size: number, weight = 800) => {
    ctx.font = `${weight} ${size}px system-ui, sans-serif`;
    const w = ctx.measureText(text).width;
    if (w > maxW) ctx.font = `${weight} ${Math.max(4, (size * maxW) / w)}px system-ui, sans-serif`;
  };

  /** A flat sign: colored panel, white inset border, one title and an optional line under it. */
  const board = (xc: number, yc: number, w: number, h: number, fill: string, title: string, sub?: string) => {
    if (w < 10 || h < 6) return;
    const ink = fill === YELLOW ? "#14171f" : "#ffffff";
    ctx.fillStyle = fill;
    ctx.fillRect(xc - w / 2, yc - h / 2, w, h);
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1, h * 0.05);
    ctx.strokeRect(xc - w / 2 + h * 0.07, yc - h / 2 + h * 0.07, w - h * 0.14, h - h * 0.14);
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    setFont(title, w * 0.8, h * (sub ? 0.3 : 0.36));
    ctx.fillText(title, xc, sub ? yc - h * 0.15 : yc);
    if (sub) { setFont(sub, w * 0.7, h * 0.2, 700); ctx.fillText(sub, xc, yc + h * 0.24); }
  };

  function scene(m: Mood) {
    const k = dpr * quality, W = cw, H = ch;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    const dark = clamp(m.stars * 0.85 + m.lamps * 0.1), lamps = clamp(m.lamps);
    const hz = Math.round(H * (W < 1024 && W / H < 1.3 ? 0.25 : 0.5));
    const f = H * FOCAL;
    // Wide screens: the car sits at 72% across, clear of the stop card on the left. Phones: the road and car sit higher, above the card.
    const wideView = W >= 1024 || W / H >= 1.3, ox = wideView ? W * 0.72 : W * 0.46, carBase = wideView ? H * 0.93 : H * 0.435;
    const bendNow = bend(d), slope = (bend(d + 1) - bend(d - 1)) / 2, aside = lane(d);
    /** Where the middle of the road is, sideways from the car, `z` metres ahead. */
    const mid = (z: number) => bend(d + z) - bendNow - z * slope - aside;
    /** Screen x of a point `off` metres from the middle of the road, `z` metres ahead. */
    const xOf = (z: number, off: number) => ox + (mid(z) + off) * (f / z);
    /** Screen y of something `h` metres up, `z` metres ahead. */
    const yOf = (z: number, h: number) => hz + (CAM - h) * (f / z);

    // Sky, with the sun or moon and the glow around it.
    const sky = ctx.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, css(srgb(m.top)));
    sky.addColorStop(0.75, css(srgb(m.mid)));
    sky.addColorStop(1, css(srgb(m.low)));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, hz + 1);
    if (dark > 0.05) for (let i = 0; i < 90; i++) {
      const a = m.stars * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(clock * 2 + i))) * 0.9;
      ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
      ctx.fillRect(hash(i) * W, hash(i + 200) * hz * 0.85, 1.6, 1.6);
    }
    const sunX = W * (0.5 + 0.3 * Math.cos((m.around * Math.PI) / 180));
    const sunY = hz - (clamp(m.up / 45) * 0.8 + 0.06) * hz;
    const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, H * 0.5);
    glow.addColorStop(0, css(srgb(m.glow), 0.6));
    glow.addColorStop(1, css(srgb(m.glow), 0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, hz + 1);
    ctx.fillStyle = css(srgb(m.sun));
    ctx.beginPath();
    ctx.arc(sunX, sunY, H * 0.045, 0, Math.PI * 2);
    ctx.fill();

    // Clouds drift all the time, and slide sideways on the bends.
    const cloud = (1 - dark) * (1 - 0.35 * lamps) * 0.75;
    if (cloud > 0.02) for (let i = 0; i < 5; i++) {
      const span = W * 1.5;
      const x = ((((hash(i * 7 + 1) * span + clock * (4 + i * 1.5) - bendNow * 6 * (i + 1)) % span) + span) % span) - W * 0.25;
      const y = hz * (0.12 + 0.13 * hash(i * 3 + 2)), r = H * (0.02 + 0.015 * hash(i + 9));
      ctx.fillStyle = `rgba(255,255,255,${cloud.toFixed(3)})`;
      for (const [dx, dy, rr] of [[0, 0, 1], [1.4, -0.3, 0.8], [-1.3, 0.2, 0.75], [2.6, 0.2, 0.55]]) {
        ctx.beginPath();
        ctx.ellipse(x + dx * r, y + dy * r * 0.6, r * rr * 1.6, r * rr, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Two layers of hills. They slide sideways as the road bends and rise and fall with the land.
    const ridge = (layer: number, color: RGB, amp: number) => {
      ctx.fillStyle = css(color);
      ctx.beginPath();
      ctx.moveTo(0, hz + 1);
      for (let x = 0; x <= W + 10; x += 10) {
        const u = ((x - W / 2) / W) * (1 + layer * 0.7) + bendNow * 0.03 * (layer + 1) + layer * 1.9;
        const h = 0.55 + 0.3 * Math.sin(u * 3.1 + layer) + 0.15 * Math.sin(u * 8.7 - layer * 1.3) + 0.05 * Math.sin(u * 19 + 0.6);
        ctx.lineTo(x, hz - amp * clamp(h, 0, 1.2) - rise(d) * H * 0.004 * (layer + 1));
      }
      ctx.lineTo(W, hz + 1);
      ctx.closePath();
      ctx.fill();
    };
    const grass = pick(GRASS, dark);
    ridge(0, mix(srgb(m.mid), srgb(m.haze), 0.4), H * 0.13);
    ridge(1, mix(grass, [10, 14, 20], 0.2), H * 0.07);

    // Ground, then the road one row at a time from the horizon down.
    const ground = ctx.createLinearGradient(0, hz, 0, H);
    ground.addColorStop(0, css(mix(grass, srgb(m.haze), 0.35)));
    ground.addColorStop(1, css(mix(grass, [0, 0, 0], 0.3)));
    ctx.fillStyle = ground;
    ctx.fillRect(0, hz, W, H - hz + 1);
    const roadA = pick(ROAD_A, dark), roadB = pick(ROAD_B, dark), paintLine = mix([236, 236, 228], [140, 132, 110], dark);
    const hh = ROW + 0.6;
    for (let y = Math.ceil(hz + (CAM * f) / FAR); y <= H; y += ROW) {
      const z = (CAM * f) / (y - hz), kx = f / z, dd = d + z;
      const cx = ox + mid(z) * kx, hw = half(dd) * kx, lw = Math.max(1, 0.2 * kx), edge = (half(dd) - 0.35) * kx;
      ctx.fillStyle = css(Math.floor(dd / 5) % 2 ? roadA : roadB);
      ctx.fillRect(cx - hw, y, 2 * hw, hh);
      ctx.fillStyle = css(paintLine);
      ctx.fillRect(cx - edge - lw / 2, y, lw, hh);
      ctx.fillRect(cx + edge - lw / 2, y, lw, hh);
      if (Math.floor(dd / 6) % 2 === 0) ctx.fillRect(cx - lw / 2, y, lw, hh); // dashes run past as you drive
    }
    // Distance haze over the far road.
    const fog = ctx.createLinearGradient(0, hz, 0, hz + H * 0.2);
    fog.addColorStop(0, css(srgb(m.haze), 0.9));
    fog.addColorStop(1, css(srgb(m.haze), 0));
    ctx.fillStyle = fog;
    ctx.fillRect(0, hz, W, H * 0.2);

    // Everything beside the road, drawn far to near so the near things cover the far ones.
    const post = (z: number, side: number) => {
      const kx = f / z, x = xOf(z, side * (half(d + z) + 1.7)), yb = yOf(z, 0), yt = yOf(z, 1.05);
      ctx.strokeStyle = css(mix([226, 226, 220], [60, 64, 72], dark));
      ctx.lineWidth = Math.max(1, 0.12 * kx);
      ctx.beginPath();
      ctx.moveTo(x, yb);
      ctx.lineTo(x, yt);
      ctx.stroke();
      const q = Math.max(0.6, 0.1 * kx);
      ctx.fillStyle = `rgba(255,255,255,${(0.95 - 0.5 * dark).toFixed(2)})`;
      ctx.fillRect(x - q, yt - q, 2 * q, 2 * q);
      if (lamps > 0.25 && side > 0) {
        ctx.fillStyle = `rgba(255,216,150,${(0.55 * lamps).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, yt - 0.5 * kx, 0.9 * kx, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    const tuft = (z: number, side: number) => {
      const kx = f / z, j = Math.round(z * 3.7) % 3, sway = Math.sin(clock * 1.6 + z * 0.21) * 0.18;
      const x = xOf(z, side * (half(d + z) + 4.2 + j * 0.5) + sway), y = yOf(z, 0), w = 0.5 * kx, t = (0.8 + 0.25 * j) * kx;
      ctx.fillStyle = css(mix(grass, [0, 0, 0], 0.25));
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y);
      ctx.lineTo(x + w / 2, y);
      ctx.lineTo(x, y - t);
      ctx.closePath();
      ctx.fill();
    };
    const sign = (z: number, label: string, tone: string) => {
      const kx = f / z, x = xOf(z, half(d + z) + 2.6), yb = yOf(z, 0), yc = yOf(z, 3.75), bh = 1.7 * kx;
      ctx.strokeStyle = css([120, 126, 134]);
      ctx.lineWidth = Math.max(1, 0.18 * kx);
      ctx.beginPath();
      ctx.moveTo(x, yb);
      ctx.lineTo(x, yc + bh / 2);
      ctx.stroke();
      board(x, yc, 3.6 * kx, bh, tone, label);
    };
    const gantry = (z: number) => {
      const kx = f / z, y = yOf(z, 8.45);
      ctx.strokeStyle = css([60, 64, 72]);
      ctx.lineWidth = Math.max(1, 0.3 * kx);
      ctx.beginPath();
      ctx.moveTo(xOf(z, -6.4), y);
      ctx.lineTo(xOf(z, 6.4), y);
      for (const o of [-6.4, 6.4]) { ctx.moveTo(xOf(z, o), y); ctx.lineTo(xOf(z, o), yOf(z, 0)); }
      ctx.stroke();
      [-3.6, 0, 3.6].forEach((o, i) => {
        const it = odds.lanes[ORDER[i]];
        const pct = it ? (it.p > 0 && it.p < 0.005 ? "<1%" : `${Math.round(it.p * 100)}%`) : undefined;
        board(xOf(z, o), yOf(z, 7.1), 3.42 * kx, 2.7 * kx, "#2f8c55", it?.word ?? "", it ? (it.note ?? pct) : undefined);
      });
    };

    const things: [number, () => void][] = [];
    const P = 22, r = ((d % P) + P) % P;
    for (let z = ((P - r) % P) + 4; z < FAR; z += P) for (const side of [-1, 1]) things.push([z, () => post(z, side)]);
    const T = 7, rt = ((d % T) + T) % T;
    for (let z = ((T - rt) % T) + 2; z < 200; z += T) for (const side of [-1, 1]) things.push([z, () => tuft(z, side)]);
    STOPS.forEach((stop, i) => {
      if (i === 0) return; // the start has the overhead signs instead
      const z = stop.at - d;
      if (z > 3 && z < FAR) things.push([z, () => sign(z, stop.label, TONES[i % TONES.length])]);
    });
    const gz = GANTRY - d;
    if (gz > 3 && gz < FAR) things.push([gz, () => gantry(gz)]);
    things.sort((a, b) => b[0] - a[0]).forEach(([, draw]) => draw());

    // The student's car, from behind, parked in its lane.
    const w = Math.min(W * 0.26, 320), h = w * 0.46, cx = ox, bottom = carBase + Math.sin(clock * 2.1) * H * 0.002;
    const top = bottom - h, braking = speed < -0.02;
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(cx, bottom, w * 0.58, h * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#15171b";
    for (const sx of [-1, 1]) ctx.fillRect(cx + sx * w * 0.36 - w * 0.07, bottom - h * 0.2, w * 0.14, h * 0.2);
    ctx.fillStyle = paint;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(cx - w / 2, top + h * 0.3, w, h * 0.7, w * 0.06); else ctx.rect(cx - w / 2, top + h * 0.3, w, h * 0.7);
    ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(cx - w / 2, bottom - h * 0.14, w, h * 0.14);
    ctx.fillStyle = paint;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.36, top + h * 0.32);
    ctx.lineTo(cx - w * 0.26, top);
    ctx.lineTo(cx + w * 0.26, top);
    ctx.lineTo(cx + w * 0.36, top + h * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(18,24,34,0.92)";
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.3, top + h * 0.3);
    ctx.lineTo(cx - w * 0.22, top + h * 0.06);
    ctx.lineTo(cx + w * 0.22, top + h * 0.06);
    ctx.lineTo(cx + w * 0.3, top + h * 0.3);
    ctx.closePath();
    ctx.fill();
    const lit = clamp(0.35 + 0.65 * dark + (braking ? 0.5 : 0));
    if (dark > 0.2) { ctx.shadowColor = "rgba(255,40,30,0.9)"; ctx.shadowBlur = w * 0.12; }
    ctx.fillStyle = `rgba(230,32,28,${lit.toFixed(3)})`;
    for (const sx of [-1, 1]) ctx.fillRect(cx + sx * (w / 2 - w * 0.12) - w * 0.07, top + h * 0.46, w * 0.14, h * 0.14);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#f4f2ea";
    ctx.fillRect(cx - w * 0.1, top + h * 0.7, w * 0.2, h * 0.12);
  }

  const frame = (now: number) => {
    raf = 0;
    if (!alive || !playing || !seen || document.hidden) return;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    last = now;
    clock += dt;
    const was = s;
    s += (want - s) * (1 - Math.exp(-6.5 * dt)); // the same easing the 3D car uses
    if (Math.abs(want - s) < 2e-4) s = want;
    speed = (s - was) / Math.max(dt, 1e-3);
    const aspect = cw / ch, tall = aspect < 0.75 ? 1 : aspect > 1.35 ? 0 : (1.35 - aspect) / 0.6;
    const at = tripAt(s, tall);
    d = at.d;
    scene(moodAt(at.time));
    // Frames coming slowly for a while: draw fewer pixels, down to 60 percent.
    if (dt > 0.045) { if (++slow > 30 && quality > 0.6) { quality = Math.max(0.6, Math.round((quality - 0.15) * 100) / 100); slow = 0; fit(); } }
    else slow = Math.max(0, slow - 1);
    raf = requestAnimationFrame(frame);
  };
  const kick = () => {
    if (raf || !alive || !playing || !seen || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  };
  const size = new ResizeObserver(() => { fit(); kick(); });
  size.observe(canvas);
  const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; kick(); }, { rootMargin: "80px" });
  eye.observe(canvas);
  document.addEventListener("visibilitychange", kick);
  fit();

  return {
    go(next, now) { want = next; if (now) { s = next; speed = 0; } },
    say(next) { odds = next; },
    paint(color) { paint = color || YELLOW; },
    play() { playing = true; fit(); kick(); },
    pause() { playing = false; cancelAnimationFrame(raf); raf = 0; },
    dispose() {
      alive = false;
      cancelAnimationFrame(raf);
      size.disconnect();
      eye.disconnect();
      document.removeEventListener("visibilitychange", kick);
    },
  };
}
