"use client";
// components/labs/LabStatus.tsx: a small "Done" chip when a lab's goal has been reached on this device.
import { useProgress } from "@/lib/progress/store";

export function LabStatus({ id }: { id: string }) {
  const done = useProgress((s) => s.progress.labs[id]?.goalReached);
  const hydrated = useProgress((s) => s.hydrated);
  return hydrated && done ? <span className="chip border-green text-green">Done</span> : null;
}
