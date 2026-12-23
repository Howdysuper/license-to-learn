// components/road/story.ts: what the replay shows at any moment, with no drawing in it. One number t runs from 0 (last
// night) to 1 (morning). The slider, the play button, the flat picture, the 3D picture and the tests all call frame().
import { HABITS, STOPS, clock, play, type DriveEvent, type HabitId, type Night, type Points, type Result } from "@/lib/drive/engine";
import type { BadgeShape } from "@/content/types";

export const FIRST = 18; // metres to the first sign
export const GAP = 14; // metres between signs
export const LENGTH = FIRST + GAP * 5 + 9; // the whole drive
export const DAWN = 0.75; // the night is the first three quarters of t
export const SECONDS = 21; // long enough to read six captions

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 before a, 1 after b, and a smooth climb in between. */
export const between = (x: number, a: number, b: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export const SHAPE: Record<HabitId, BadgeShape> = { rule: "octagon", think: "diamond", help: "rectangle", protect: "octagon", check: "rectangle", truth: "octagon" };
export const PLATE: Record<Points, string> = { 0: "MISSED", 1: "LATE", 2: "SEEN" };

export type RoadSign = { id: HabitId; sign: string; line: string; points: Points; at: number; time: string; stop: number };
export type Story = { signs: RoadSign[]; bend: 1 | -1 };
export type Caption = { time: string; text: string; points: Points | "dawn" };
export type Frame = { distance: number; dawn: number; light: number[]; awake: number; caption: Caption | null };

/** The choice each sign stands beside. */
const MOMENT: Record<HabitId, (e: DriveEvent) => boolean> = {
  rule: (e) => e.t === "ask",
  think: (e) => e.t === "ask",
  help: (e) => e.t === "ask" && e.stop === "study",
  protect: (e) => e.t === "send",
  check: (e) => e.t === "source",
  truth: (e) => e.t === "submit",
};

/** Turns a finished night into six signs along a road. The points come from score(); nothing is worked out again here. */
export function tell(night: Night, log: DriveEvent[], result: Result): Story {
  const signs = HABITS.map((h, i) => {
    const before = log.slice(0, Math.max(0, log.findIndex(MOMENT[h.id])));
    const points = result.points[h.id];
    return { id: h.id, sign: h.sign, line: h.lines[points], points, at: FIRST + GAP * i, time: clock(night, before), stop: STOPS.indexOf(play(night, before).stop) };
  });
  return { signs, bend: night.id === "tuesday" ? 1 : -1 }; // two nights, two sets of rules, two roads
}

/** The whole idea in one function: how much of your light a sign sends back, 0 to 1. `left` is the metres still to go. */
export function shine(points: Points, left: number): number {
  const far = points === 2 ? 28 : 10; // seen: from far away. late: only when you are almost past it
  const near = points === 2 ? 20 : 7;
  return points === 0 ? 0 : 1 - between(left, near, far); // missed: never
}

const PASSED = ["Something went by on your right.", "Another one went by.", "And another.", "You didn't slow down.", "Another one.", "The last one."];

/** How far into dawn the sky is bright enough for dark words. */
export const DAY = 0.68;

/** Everything on screen at time t. High beams light every sign, so you see what you missed where you missed it. */
export function frame(story: Story, t: number, highBeams = false): Frame {
  const { signs } = story;
  const distance = clamp(t / DAWN) * LENGTH;
  const dawn = between(t, DAWN + 0.005, 0.985);
  const light = signs.map((s) => Math.max(dawn, shine(highBeams ? 2 : s.points, s.at - distance)));
  // A sign you saw is named as you reach it. One you missed is only felt once it is behind you.
  const near = signs.filter((s) => (highBeams || s.points > 0 ? distance > s.at - 11 && distance < s.at + 3 : distance > s.at - 1 && distance < s.at + 9)).pop();
  const last = signs.filter((s) => s.at < distance).pop();
  let caption: Caption | null = null;
  if (dawn > DAY) {
    const seen = signs.filter((s) => s.points === 2).length;
    caption = { time: "The next day", text: seen === 6 ? "Every sign was there all night. You saw all six." : "Every sign was there all night.", points: "dawn" };
  } else if (near && dawn < 0.1) {
    const nth = signs.filter((s) => s.points === 0 && s.at <= near.at).length;
    const hidden = near.points === 0 && !highBeams;
    caption = { time: near.time, points: near.points, text: hidden ? PASSED[nth - 1] : highBeams && near.points < 2 ? `${near.sign}. ${near.line}` : near.line };
  }
  return { distance, dawn, light, awake: 6 - (last?.stop ?? 0), caption };
}


// The color of the sky and the ground. Both go from asphalt to daylight through real blue and warm sand, never through
// gray, and the page behind the picture uses the same two colors, so the night fills the page and morning gives it back.
const SKY = ["#1c1f26", "#1d3866", "#5b8fd6", "#e4ecf7"]; // --asphalt ... --route-blue-tint
const GROUND = ["#1c1f26", "#3a3526", "#c9b98a", "#f7f5f0"]; // --asphalt ... --paper
function along(stops: string[], t: number) {
  const x = clamp(t) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(x));
  const part = (hex: string, k: number) => parseInt(hex.slice(1 + k * 2, 3 + k * 2), 16);
  return `#${[0, 1, 2].map((k) => Math.round(mix(part(stops[i], k), part(stops[i + 1], k), x - i)).toString(16).padStart(2, "0")).join("")}`;
}
export const skyAt = (dawn: number) => along(SKY, dawn);
export const groundAt = (dawn: number) => along(GROUND, dawn);
