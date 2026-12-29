"use client";
// components/lesson/RouteBar.tsx: the strip at the top of a lesson. Green means finished, and nothing else does.
// The lesson you are on gets a car above its bar, whether or not it is finished.
import Link from "next/link";
import { Car } from "lucide-react";
import { useProgress } from "@/lib/progress/store";
import { lessonHref, type LessonMeta } from "@/content/catalog";
import { cx } from "@/lib/site";

export function RouteBar({ lessons, current, moduleTitle }: { lessons: LessonMeta[]; current: string; moduleTitle: string }) {
  const done = useProgress((s) => s.progress.lessons);
  const pos = lessons.findIndex((l) => l.id === current);
  return (
    <div className="no-print sticky top-[var(--header-h)] z-30 border-b border-rule bg-paper/95 backdrop-blur-sm">
      <div className="container-road flex items-center gap-3 py-1 sm:gap-4">
        <span className="shrink-0 whitespace-nowrap text-sm font-semibold">Lesson {pos + 1} of {lessons.length}</span>
        <ol className="flex min-w-0 flex-1 items-center gap-1 sm:gap-1.5" aria-label={`${moduleTitle} lessons`}>
          {lessons.map((l) => {
            const finished = !!done[l.id]?.done;
            const here = l.id === current;
            return (
              <li key={l.id} className="flex-1">
                <Link href={lessonHref(l.id)} aria-label={`Lesson ${l.id}: ${l.title}${finished ? ", finished" : ""}`} aria-current={here ? "step" : undefined} className="relative block pb-2 pt-6">
                  {here && <Car size={20} className="absolute left-1/2 top-0 -translate-x-1/2 text-ink" aria-hidden />}
                  <span className={cx("block h-3 rounded-full border-2", finished ? "border-green bg-green" : here ? "border-ink bg-yellow" : "border-rule-strong bg-paper-3", here && "outline-2 outline-offset-2 outline-ink")} />
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
