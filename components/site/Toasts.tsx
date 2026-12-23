"use client";
// components/site/Toasts.tsx: announces miles, badges, stage changes and endorsements.
// They appear at the top, under the header, so they never cover the buttons people are about to press.
// Toasts sit in an aria-live region so screen readers hear rewards too; badges get the stamp animation.
import { useEffect } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { useProgress } from "@/lib/progress/store";
import { badgeById } from "@/content/badges";
import { STAGE_INFO } from "@/lib/progress/rules";
import { Sign } from "@/components/signs/Sign";

const MAX_VISIBLE = 3; // the rest wait their turn, so a burst of rewards never covers the page

export function Toasts() {
  const toasts = useProgress((s) => s.toasts);
  const dismiss = useProgress((s) => s.dismissToast);

  useEffect(() => {
    if (!toasts.length) return;
    const t = setTimeout(() => dismiss(toasts[0].key), toasts[0].kind === "miles" ? 3200 : 6000);
    return () => clearTimeout(t);
  }, [toasts, dismiss]);

  return (
    <div aria-live="polite" aria-atomic="false" className="no-print pointer-events-none fixed right-4 top-[calc(var(--header-h)+0.75rem)] z-50 flex w-[min(22.5rem,calc(100vw-2rem))] flex-col gap-2">
      {toasts.slice(0, MAX_VISIBLE).map((t) => {
        let body: React.ReactNode;
        if (t.kind === "miles") {
          body = (
            <p className="flex items-baseline gap-2">
              <span className="font-display text-xl font-black text-green">+{t.amount} mi</span>
              <span className="text-sm text-ink-soft">{t.reason}</span>
            </p>
          );
        } else if (t.kind === "badge") {
          const b = badgeById(t.id)!;
          body = (
            <div className="flex items-center gap-3">
              <span className="animate-stamp shrink-0">
                <Sign shape={b.shape} lines={b.signText} gold={b.gold} size={56} />
              </span>
              <span>
                <span className="block font-display font-extrabold">Badge earned: {b.name}</span>
                <span className="block text-sm text-ink-soft">{b.why}</span>
              </span>
            </div>
          );
        } else if (t.kind === "stage") {
          body = (
            <p>
              <span className="block font-display font-extrabold">New stage: {STAGE_INFO[t.stage].name}</span>
              <Link href="/license/" className="pointer-events-auto text-sm">See your license</Link>
            </p>
          );
        } else {
          body = <p className="font-display font-extrabold">Endorsement added: {t.endorsement}</p>;
        }
        return (
          <div key={t.key} className="animate-rise pointer-events-auto relative rounded-md border-2 border-ink bg-sign-white p-3 pr-10 shadow-[0.25rem_0.25rem_0_var(--asphalt)]">
            {body}
            <button type="button" onClick={() => dismiss(t.key)} aria-label="Dismiss" className="absolute right-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-sm text-ink-soft hover:bg-paper-2 hover:text-ink">
              <X size={16} aria-hidden />
            </button>
          </div>
        );
      })}
      {toasts.length > MAX_VISIBLE && <p className="self-end rounded-md bg-asphalt px-3 py-1 text-sm font-semibold text-on-dark">{toasts.length - MAX_VISIBLE} more on the way</p>}
    </div>
  );
}
