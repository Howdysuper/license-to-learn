"use client";
// components/gamification/RouteMap.tsx: the course drawn as a highway. Each lesson is a mile marker,
// finished stretches turn green, and the small car sits at your next stop.
import Link from "next/link";
import { LESSONS, MODULES, lessonHref } from "@/content/catalog";
import type { Progress } from "@/lib/progress/model";

export function RouteMap({ p }: { p: Progress }) {
  const nextIndex = LESSONS.findIndex((l) => !p.lessons[l.id]?.done);
  const doneCount = LESSONS.filter((l) => p.lessons[l.id]?.done).length;
  return (
    <div>
      <p className="sr-only">{doneCount} of {LESSONS.length} lessons finished.</p>
      <div className="grid gap-6 md:grid-cols-3">
        {MODULES.map((m) => {
          const lessons = LESSONS.filter((l) => l.module === m.slug);
          const n = lessons.length;
          // Lessons finished in a row from the start. The green stretch runs from the first marker to the last finished one.
          const firstOpen = lessons.findIndex((l) => !p.lessons[l.id]?.done);
          const doneRun = firstOpen === -1 ? n : firstOpen;
          return (
            <div key={m.slug} className="min-w-0">
              <p className="font-display font-extrabold">{m.number}. {m.title}</p>
              <ol className="relative mt-3 flex items-stretch rounded-full bg-asphalt px-2 py-3" aria-label={`${m.title} lessons`}>
                <span aria-hidden className="absolute inset-x-2 top-1/2 h-[0.1875rem] -translate-y-1/2 bg-[linear-gradient(90deg,var(--bus-yellow)_0_10px,transparent_10px_18px)] bg-[length:18px_3px]" />
                {doneRun > 1 && (
                  <span aria-hidden className="absolute top-1/2 h-[0.3125rem] -translate-y-1/2 rounded-full bg-green shadow-[0_0_0_1px_var(--white-sign)]" style={{ left: `calc(0.5rem + (100% - 1rem) * ${0.5 / n})`, width: `calc((100% - 1rem) * ${(doneRun - 1) / n})` }} />
                )}
                {lessons.map((l) => {
                  const done = !!p.lessons[l.id]?.done;
                  const here = LESSONS[nextIndex]?.id === l.id;
                  return (
                    <li key={l.id} className="relative z-10 flex min-w-0 flex-1 justify-center">
                      <Link href={lessonHref(l.id)} className="grid h-11 w-full max-w-[2.75rem] place-items-center rounded-full no-underline" aria-label={`Lesson ${l.id}, ${l.title}: ${done ? "finished" : here ? "next stop" : "not started"}`} aria-current={here ? "step" : undefined}>
                        {here ? (
                          <svg viewBox="0 0 32 20" width={28} height={18} aria-hidden>
                            <rect x="2" y="6" width="28" height="9" rx="3" fill="var(--bus-yellow)" stroke="var(--white-sign)" strokeWidth="1.5" />
                            <path d="M9 6 L13 1 L21 1 L25 6" fill="var(--bus-yellow)" stroke="var(--white-sign)" strokeWidth="1.5" />
                            <circle cx="9" cy="16" r="3" fill="var(--white-sign)" />
                            <circle cx="23" cy="16" r="3" fill="var(--white-sign)" />
                          </svg>
                        ) : (
                          <span className={`grid h-7 w-7 place-items-center rounded-full border-2 font-code text-[0.7rem] font-bold ${done ? "border-sign-white bg-green text-sign-white" : "border-on-dark-soft bg-asphalt-2 text-on-dark"}`}>
                            {l.id.split(".")[1]}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </div>
          );
        })}
      </div>
    </div>
  );
}
