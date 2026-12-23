// components/home/lanes.ts: hands the next-word odds from the panel (LaneEngine) to the 3D signs (Journey).
import { create } from "zustand";
import type { Odds } from "@/components/world/trip";

type Lanes = { odds: Odds | null; picked: { id: number; word: string }; show: (odds: Odds, picked: { id: number; word: string }) => void };
export const useLanes = create<Lanes>((set) => ({ odds: null, picked: { id: 0, word: "" }, show: (odds, picked) => set({ odds, picked }) }));
