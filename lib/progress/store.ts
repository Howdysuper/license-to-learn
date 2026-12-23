"use client";
// lib/progress/store.ts: the one place React components read and change progress.
// Zustand keeps it in memory; every change is saved to localStorage (key ltl.progress.v1) on this device only.
import { create } from "zustand";
import { applyEvent, type LearningEvent, type Reward } from "./rules";
import { emptyProgress, parseProgress, STORAGE_KEY, type Progress } from "./model";

type Toast = Reward & { key: number };

type Store = {
  progress: Progress;
  hydrated: boolean;
  toasts: Toast[];
  hydrate: () => void;
  dispatch: (e: LearningEvent) => Reward[];
  update: (fn: (p: Progress) => Progress) => void;
  replace: (p: Progress) => void;
  reset: () => void;
  dismissToast: (key: number) => void;
};

let toastKey = 0;

function save(p: Progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    /* private mode or full storage: progress still works for this visit */
  }
}

export const useProgress = create<Store>((set, get) => ({
  progress: emptyProgress(),
  hydrated: false,
  toasts: [],
  hydrate: () => {
    if (get().hydrated) return;
    let loaded: Progress | null = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) loaded = parseProgress(JSON.parse(raw));
    } catch {
      loaded = null;
    }
    set({ progress: loaded ?? emptyProgress(), hydrated: true });
  },
  dispatch: (e) => {
    const firstVisit = e.type === "visit" && !get().progress.streak.lastDay;
    const { next, rewards } = applyEvent(get().progress, e, new Date());
    save(next);
    // A brand-new visitor hasn't done anything yet, so don't cover the page with a reward.
    const shown = firstVisit ? [] : rewards;
    set((s) => ({ progress: next, toasts: [...s.toasts, ...shown.map((r) => ({ ...r, key: ++toastKey }))].slice(-6) }));
    return rewards;
  },
  update: (fn) => {
    const next = fn(structuredClone(get().progress));
    save(next);
    set({ progress: next });
  },
  replace: (p) => {
    save(p);
    set({ progress: p });
  },
  reset: () => {
    const fresh = emptyProgress();
    fresh.settings = get().progress.settings;
    save(fresh);
    set({ progress: fresh, toasts: [] });
  },
  dismissToast: (key) => set((s) => ({ toasts: s.toasts.filter((t) => t.key !== key) })),
}));
