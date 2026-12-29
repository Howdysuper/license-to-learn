// components/guide/ride.ts: where the tour is right now. Home, the 3D road and the "Ask Dot" button all read it.
// ASK_DOT is the event that the phone menu sends to open her panel.
import { create } from "zustand";
import { TOUR } from "@/content/dot";
import type { LabId } from "@/lib/progress/model";

type Tour = {
  /** The step on screen, or null when no tour is running. */ step: number | null;
  /** The lab picked during the tour, offered again at the end. */ lab: LabId | null;
  /** True while the page is scrolled to the very top, where Dot is already standing. */ hero: boolean;
  start: () => void; go: (by: number) => void; pick: (lab: LabId) => void; end: () => void;
};
export const useTour = create<Tour>((set) => ({
  step: null,
  lab: null,
  hero: true,
  start: () => set({ step: 0, lab: null }),
  go: (by) => set((s) => (s.step === null ? s : { step: Math.min(TOUR.length - 1, Math.max(0, s.step + by)) })),
  pick: (lab) => set({ lab }),
  end: () => set({ step: null }),
}));

/** Drives to a stop on the home page. It takes longer than a normal scroll, so you can enjoy the ride. */
let ride = 0;
export function driveTo(id: string, jump: boolean) {
  const el = document.getElementById(id);
  if (!el) return;
  stopDriving();
  const box = el.getBoundingClientRect(), from = window.scrollY;
  const to = id === "start" ? 0 : from + box.top + box.height / 2 - (window.innerHeight / 2 + 34); // the same middle Journey.tsx uses
  const far = Math.abs(to - from) / window.innerHeight, ms = Math.min(3200, 900 + far * 700);
  if (jump || far < 0.02) return window.scrollTo({ top: to, behavior: "instant" });
  let begin = 0, last = from;
  const frame = (now: number) => {
    begin ||= now;
    if (Math.abs(window.scrollY - last) > 40) { ride = 0; return; } // the visitor scrolled: let them
    const t = Math.min(1, (now - begin) / ms), e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
    window.scrollTo({ top: from + (to - from) * e, behavior: "instant" });
    last = window.scrollY;
    ride = t < 1 ? requestAnimationFrame(frame) : 0;
  };
  ride = requestAnimationFrame(frame);
}
export const stopDriving = () => { cancelAnimationFrame(ride); ride = 0; };
export const driving = () => ride !== 0;

/** Sent by the phone menu to open Ask Dot. */
export const ASK_DOT = "ltl:ask-dot";
