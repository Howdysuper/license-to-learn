"use client";
// lib/progress/store.ts: the one place React components read and change progress.
// Zustand keeps it in memory; every change is saved to localStorage (key ltl.progress.v1) on this device only.
import { create } from "zustand";
import { applyEvent, migrate, type LearningEvent, type Reward } from "./rules";
import { emptyProgress, parseProgress, STORAGE_KEY, type Progress } from "./model";

type Toast = Reward & { key: number };

type Store = {
  cloud: boolean;
  progress: Progress;
  hydrated: boolean;
  toasts: Toast[];
  /** While the sample student is showing, the visitor's own progress waits here and nothing is saved. */
  mine: Progress | null;
  showSample: () => Promise<void>;
  hideSample: () => void;
  hydrate: () => void;
  dispatch: (e: LearningEvent) => Reward[];
  update: (fn: (p: Progress) => Progress) => void;
  replace: (p: Progress) => void;
  reset: () => void;
  dismissToast: (key: number) => void;
};

let toastKey = 0;

function save(p: Progress) {
  if (useProgress.getState().mine || useProgress.getState().cloud) return; // the sample student is only ever in memory
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    /* private mode or full storage: progress still works for this visit */
  }
}

export const useProgress = create<Store>((set, get) => ({
  cloud: false,
  progress: emptyProgress(),
  hydrated: false,
  toasts: [],
  mine: null,
  showSample: async () => {
    const { sampleProgress } = await import("./sample"); // it needs every lesson, so it loads only when asked for
    const { mine, progress } = get();
    if (!mine) set({ mine: progress, progress: { ...sampleProgress(), settings: progress.settings }, toasts: [] });
  },
  hideSample: () => {
    const { mine, progress } = get();
    if (!mine) return;
    const back = { ...mine, settings: progress.settings };
    set({ progress: back, mine: null, toasts: [] });
    save(back);
  },
  hydrate: () => {
    if (get().hydrated) return;
    let loaded: Progress | null = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) loaded = parseProgress(JSON.parse(raw));
    } catch {
      loaded = null;
    }
    set({ progress: migrate(loaded ?? emptyProgress()), hydrated: true });
  },
  dispatch: (e) => {
    const { next, rewards } = applyEvent(get().progress, e, new Date());
    save(next);
    set((s) => ({ progress: next, toasts: [...s.toasts, ...rewards.map((r) => ({ ...r, key: ++toastKey }))].slice(-6) }));
    return rewards;
  },
  update: (fn) => {
    const next = fn(structuredClone(get().progress));
    save(next);
    set({ progress: next });
  },
  replace: (imported) => {
    const p = migrate(imported);
    set({ mine: null }); // importing or starting over is about your own progress, so the sample steps aside
    save(p);
    set({ progress: p });
  },
  reset: () => {
    const fresh = migrate(emptyProgress());
    fresh.settings = get().progress.settings;
    set({ mine: null });
    save(fresh);
    set({ progress: fresh, toasts: [] });
  },
  dismissToast: (key) => set((s) => ({ toasts: s.toasts.filter((t) => t.key !== key) })),
}));
