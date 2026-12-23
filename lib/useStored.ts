"use client";
// lib/useStored.ts: a string saved in localStorage that React can read safely in pre-rendered pages.
// The server and first paint use "", then the saved value appears. If storage is blocked, it still works in memory.
import { useCallback, useSyncExternalStore } from "react";

const memory = new Map<string, string>();
const listeners = new Set<() => void>();

function read(key: string) {
  if (memory.has(key)) return memory.get(key)!;
  let value = "";
  try { value = localStorage.getItem(key) ?? ""; } catch { /* storage blocked */ }
  memory.set(key, value);
  return value;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null) memory.clear();
    else memory.delete(e.key);
    cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useStored(key: string): [string, (value: string) => void] {
  const value = useSyncExternalStore(subscribe, () => read(key), () => "");
  const set = useCallback((next: string) => {
    memory.set(key, next);
    try { localStorage.setItem(key, next); } catch { /* storage blocked */ }
    listeners.forEach((l) => l());
  }, [key]);
  return [value, set];
}
