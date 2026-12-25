"use client";
// components/site/Toasts.tsx: announces miles, badges, stage changes and endorsements.
// They appear at the top, under the header, so they never cover the buttons people are about to press. All the miles from
// one moment are added up in one small line, so a finished lesson does not cover the page with cards.
// Toasts sit in an aria-live region so screen readers hear rewards too; badges get the stamp animation.
import { useEffect } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { useProgress } from "@/lib/progress/store";
import { badgeById } from "@/content/badges";
import { STAGE_INFO } from "@/lib/progress/rules";
import { Sign } from "@/components/signs/Sign";

const MAX_VISIBLE = 2; // the rest wait their turn, so a burst of rewards never covers the page

export function Toasts() {
  const toasts = useProgress((s) => s.toasts);
  const dismiss = useProgress((s) => s.dismissToast);
  const miles = toasts.filter((t) => t.kind === "miles"), cards = toasts.filter((t) => t.kind !== "miles");
  const total = miles.reduce((sum, t) => sum + t.amount, 0), latest = miles.at(-1);

  useEffect(() => {
    if (!latest) return;
    const t = setTimeout(() => miles.forEach((m) => dismiss(m.key)), 2600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new mile starts the clock again
  }, [latest?.key, dismiss]);
  const first = cards[0]?.key;
  useEffect(() => {
    if (first === undefined) return;
    const t = setTimeout(() => dismiss(first), 6000);
    return () => clearTimeout(t);
  }, [first, dismiss]);

  return (
    <div aria-live="polite" aria-atomic="false" className="no-print pointer-events-none fixed right-4 top-[calc(var(--header-h)+0.75rem)] z-50 flex w-[min(22.5rem,calc(100vw-2rem))] flex-col gap-2">
      {latest && (
        <p key={latest.key} className="animate-rise flex items-baseline gap-2 self-end rounded-full border-2 border-ink bg-sign-white px-3 py-0.5 text-sm">
          <strong className="font-display font-black text-green">+{total} mi</strong>
          <span className="text-ink-soft">{latest.reason}</span>
        </p>
      )}
      {cards.slice(0, MAX_VISIBLE).map((t) => {
        let body: React.ReactNode;
        if (t.kind === "badge") {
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
      {cards.length > MAX_VISIBLE && <p className="self-end rounded-md bg-asphalt px-3 py-1 text-sm font-semibold text-on-dark">{cards.length - MAX_VISIBLE} more on the way</p>}
    </div>
  );
}
