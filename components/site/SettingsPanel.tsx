"use client";
// components/site/SettingsPanel.tsx: reading and motion settings (reduce motion, dyslexia-friendly font, text size).
// Saved with progress on this device; applied to <html> by Providers.
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { useProgress } from "@/lib/progress/store";

export function SettingsPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const settings = useProgress((s) => s.progress.settings);
  const update = useProgress((s) => s.update);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const set = (patch: Partial<typeof settings>) => update((p) => ({ ...p, settings: { ...p.settings, ...patch } }));

  return (
    <dialog ref={ref} onClose={onClose} onCancel={onClose} aria-labelledby="settings-title" className="m-auto w-[min(27.5rem,calc(100vw-2rem))] rounded-lg border-2 border-ink bg-sign-white p-0 text-ink shadow-[6px_6px_0_var(--asphalt)] backdrop:bg-asphalt/60">
      <div className="flex items-center justify-between border-b border-rule px-5 py-4">
        <h2 id="settings-title" className="text-2xl">Reading settings</h2>
        <button type="button" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-md hover:bg-paper-2" aria-label="Close settings">
          <X size={20} aria-hidden />
        </button>
      </div>
      <div className="grid gap-5 px-5 py-5">
        <label className="flex items-start gap-3">
          <input type="checkbox" checked={settings.reduceMotion} onChange={(e) => set({ reduceMotion: e.target.checked })} className="mt-1" />
          <span>
            <span className="block font-semibold">Reduce motion</span>
            <span className="block text-sm text-ink-soft">Stops the moving road, confetti and rolling numbers. Your device setting is respected too.</span>
          </span>
        </label>
        <label className="flex items-start gap-3">
          <input type="checkbox" checked={settings.dyslexiaFont} onChange={(e) => set({ dyslexiaFont: e.target.checked })} className="mt-1" />
          <span>
            <span className="block font-semibold">Reading-support font</span>
            <span className="block text-sm text-ink-soft">Switches to Atkinson Hyperlegible, designed so letters are easy to tell apart.</span>
          </span>
        </label>
        <fieldset>
          <legend className="font-semibold">Text size</legend>
          <div className="mt-2 flex gap-2">
            {([1, 1.15, 1.3] as const).map((s) => (
              <label key={s} className="flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-md border-2 border-rule-strong has-[:checked]:border-green has-[:checked]:bg-green-tint">
                <input type="radio" name="text-scale" checked={settings.textScale === s} onChange={() => set({ textScale: s })} />
                <span style={{ fontSize: `${s}rem` }}>{s === 1 ? "Default" : s === 1.15 ? "Larger" : "Largest"}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <p className="text-sm text-ink-soft">Lessons also have a Listen button that reads the page aloud.</p>
      </div>
    </dialog>
  );
}
