// components/home/lanes.ts: hands the words on the overhead signs from the page to the 3D road (Journey). When you arrive they
// say what the course is made of. During the tour they show the next-word model's odds (components/guide/SignDemo.tsx).
import { create } from "zustand";
import type { Odds } from "@/components/world/trip";

/** The first sign hangs over the middle lane, the second over the left one. Read left to right: learn, practice, pass. */
export const WELCOME: Odds = {
  text: "WELCOME, NEW DRIVERS", note: "3 STEPS TO YOUR LICENSE", ended: false, others: 0,
  lanes: [{ word: "Practice", p: 0, note: "6 LABS" }, { word: "Learn", p: 0, note: "18 LESSONS" }, { word: "Pass", p: 0, note: "2 TESTS" }],
};
type Picked = { id: number; word: string };
type Lanes = { odds: Odds; picked: Picked; show: (odds: Odds, picked: Picked) => void };
export const useLanes = create<Lanes>((set) => ({ odds: WELCOME, picked: { id: 0, word: "" }, show: (odds, picked) => set({ odds, picked }) }));
