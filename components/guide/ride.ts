import { create } from "zustand";

export const ASK_DOT = "ltl:ask-dot";
const KEY = "ltl.instructor.route";
export function touring() {
  try { return sessionStorage.getItem(KEY) === "yes"; } catch { return false; }
}
export const useTour = create<{active:boolean; speak:boolean; setActive:(active:boolean)=>void}>((set)=>({
  active:false, speak:false,
  setActive(active) {
    try { if (active) sessionStorage.setItem(KEY,"yes"); else sessionStorage.removeItem(KEY); } catch { /* memory-only tour */ }
    set({active});
  },
}));
