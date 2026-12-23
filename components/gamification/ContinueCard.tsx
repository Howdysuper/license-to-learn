"use client";
// components/gamification/ContinueCard.tsx: the one next step (lib/progress/next.ts) plus any Pit Stop reviews due today.
// Shows nothing on a first visit, when the Garage has its own start button.
import Link from "next/link";
import { useProgress } from "@/lib/progress/store";
import { dueReviews } from "@/lib/progress/rules";
import { nextStop } from "@/lib/progress/next";
import { cx } from "@/lib/site";

export function ContinueCard({ onDark = false }: { onDark?: boolean }) {
  const p = useProgress((s) => s.progress);
  const hydrated = useProgress((s) => s.hydrated);
  if (!hydrated) return null;
  const next = nextStop(p);
  if (next.kind === "first") return null;
  const due = dueReviews(p, new Date()).length;
  return (
    <div className={cx("rounded-lg border-2 p-4", onDark ? "border-yellow bg-asphalt-2 text-on-dark" : "border-ink bg-sign-white")}>
      <p className={cx("text-sm", onDark ? "text-on-dark-soft" : "text-ink-soft")}>{next.kind === "resume" ? "Pick up where you stopped" : "Up next"}</p>
      <Link href={next.href} className={cx("mt-1 block font-display text-xl font-extrabold", onDark ? "text-yellow" : "text-green")}>
        {next.title}{next.minutes ? ` (${next.minutes} min)` : ""}
      </Link>
      {due > 0 && (
        <p className="mt-2 text-sm">
          <Link href="/garage/#pit-stop" className={onDark ? "text-yellow" : undefined}>{due} Pit Stop {due === 1 ? "review is" : "reviews are"} due</Link> (+30 mi each)
        </p>
      )}
    </div>
  );
}
