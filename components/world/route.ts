// components/world/route.ts: the plan of the home page drive, with no drawing in it: where the road goes, where each stop is,
// where the camera stands, and what time it is. trip.ts builds it; the page and the tests read it.
export type Pose = { /** Camera: metres to the side, up, and behind the car. */ eye: [number, number, number]; /** What it looks at: side, up, metres ahead. */ look: [number, number, number]; fov: number };
export type Stop = { id: string; label: string; /** Metres along the road. */ at: number; /** Time of day, 0 dawn to 1 night. */ time: number; wide: Pose; tall: Pose };

const soft = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Straight at the start so the overhead signs face you, then easy curves through the hills. */
export const bend = (d: number) => soft(d, 45, 190) * (15 * Math.sin(d * 0.0101 - 0.5) + 6 * Math.sin(d * 0.0226 + 1.1)) - soft(d, 45, 190) * 2;
export const rise = (d: number) => soft(d, 60, 240) * (3.4 * Math.sin(d * 0.0088 + 0.3) + 1.3 * Math.sin(d * 0.021));
export const wide = (d: number) => 1 - soft(d, 62, 96);
export const half = (d: number) => 4.75 + wide(d) * 1.75;
/** Which lane the car keeps to: the middle of the highway, then the right side of the two-lane road. */
export const lane = (d: number) => (1 - wide(d)) * 1.85;

export const STOPS: Stop[] = [
  { id: "start", label: "Start", at: 0, time: 0, wide: { eye: [-1.7, 2.5, 11.2], look: [0.1, 4.2, 16], fov: 37 }, tall: { eye: [-0.6, 2.7, 13], look: [0, 4.6, 16], fov: 50 } },
  { id: "why", label: "Why learn this", at: 148, time: 0.14, wide: { eye: [-4.6, 2.5, 9.5], look: [6.2, 3.7, 14], fov: 36 }, tall: { eye: [-2.6, 2.8, 14], look: [6.4, 4.4, 14], fov: 46 } },
  { id: "under-the-hood", label: "Under the hood", at: 272, time: 0.3, wide: { eye: [-7.2, 2.7, 10.5], look: [7.6, 2.4, 9], fov: 36 }, tall: { eye: [-5.6, 3.6, 17], look: [6, 2.9, 9], fov: 48 } },
  { id: "behind-the-wheel", label: "Behind the wheel", at: 398, time: 0.46, wide: { eye: [-6.4, 4.7, 12.5], look: [7.6, 1.9, 13], fov: 36 }, tall: { eye: [-5, 6.2, 18], look: [6, 2.4, 12], fov: 48 } },
  { id: "rules-of-the-road", label: "Rules of the road", at: 524, time: 0.6, wide: { eye: [-7.0, 2.6, 10.5], look: [6.4, 3.1, 15], fov: 38 }, tall: { eye: [-4.4, 3.2, 16], look: [4.4, 3.8, 14], fov: 50 } },
  { id: "test-track", label: "Test Track", at: 660, time: 0.74, wide: { eye: [-7.4, 4.4, 12], look: [8, 2.6, 17], fov: 37 }, tall: { eye: [-4.6, 5.4, 18], look: [6, 3.3, 17], fov: 50 } },
  { id: "tests", label: "The two tests", at: 792, time: 0.91, wide: { eye: [-4.2, 2.1, 9], look: [3.4, 2.1, 18], fov: 38 }, tall: { eye: [-2, 2.7, 13], look: [2.6, 2.9, 18], fov: 50 } },
  { id: "license", label: "Your license", at: 922, time: 1, wide: { eye: [-9.4, 3.1, 12.5], look: [10.4, 3.4, 13], fov: 38 }, tall: { eye: [-8, 4, 20], look: [10, 4, 12], fov: 50 } },
];
export const FROM = -70, TO = 1130;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const three = (a: [number, number, number], b: [number, number, number], t: number) => a.map((v, i) => mix(v, b[i], t)) as [number, number, number];
/** Everything about the drive at s, where s counts stops: 0 is the first, 1.5 is halfway from the second to the third. */
export function tripAt(s: number, tall: number) {
  const x = Math.min(STOPS.length - 1, Math.max(0, s)), i = Math.min(STOPS.length - 2, Math.floor(x)), a = STOPS[i], b = STOPS[i + 1], u = x - i;
  const go = soft(u, 0.06, 0.94), turn = soft(u, 0.1, 0.9), away = Math.sin(Math.PI * soft(u, 0, 1));
  const p = (k: "eye" | "look", from: Stop) => three(from.wide[k], from.tall[k], tall);
  const eye = three(p("eye", a), p("eye", b), turn), look = three(p("look", a), p("look", b), turn);
  return {
    d: mix(a.at, b.at, go), time: mix(a.time, b.time, u),
    // Between stops the camera drops back, rises and looks down the road, so you feel the distance.
    eye: [mix(eye[0], -1.2, away * 0.75), eye[1] + away * 2.1, eye[2] + away * 3.5] as [number, number, number],
    look: [mix(look[0], 0.8, away * 0.85), mix(look[1], 1.6, away * 0.6), look[2] + away * 14] as [number, number, number],
    fov: mix(mix(a.wide.fov, a.tall.fov, tall), mix(b.wide.fov, b.tall.fov, tall), turn) + away * 7, moving: away,
  };
}
