"use client";
// components/gamification/ContinueCard.tsx: "Continue where you left off" plus any Pit Stop reviews due today.
// Shows nothing on a first visit, so new visitors only see the start actions.
import Link from "next/link";
import { useProgress } from "@/lib/progress/store";
import { dueReviews } from "@/lib/progress/rules";
import { LESSONS, lessonHref } from "@/content/catalog";
import { cx } from "@/lib/site";

export function nextLesson(done: (id: string) => boolean) {
  return LESSONS.find((l) => !done(l.id));
}

export function ContinueCard({ onDark = false }: { onDark?: boolean }) {
  const p = useProgress((s) => s.progress);
  const hydrated = useProgress((s) => s.hydrated);
  if (!hydrated) return null;
  const started = Object.keys(p.lessons).length > 0 || Object.keys(p.labs).length > 0 || !!p.lastVisited;
  if (!started) return null;
  const next = nextLesson((id) => !!p.lessons[id]?.done);
  const due = dueReviews(p, new Date()).length;
  const target = p.lastVisited ?? (next ? { href: lessonHref(next.id), title: `${next.id} ${next.title}` } : p.roadTest?.passedAt && !p.drive?.passedAt ? { href: "/the-drive/", title: "Take The Drive" } : p.roadTest?.passedAt ? { href: "/license/", title: "See your AI License" } : { href: "/road-test/", title: "Take the Road Test" });
  return (
    <div className={cx("rounded-lg border-2 p-4", onDark ? "border-yellow bg-asphalt-2 text-on-dark" : "border-ink bg-sign-white")}>
      <p className={cx("text-sm", onDark ? "text-on-dark-soft" : "text-ink-soft")}>Continue where you left off</p>
      <Link href={target.href} className={cx("mt-1 block font-display text-xl font-extrabold", onDark ? "text-yellow" : "text-green")}>
        {target.title}
      </Link>
      {next && target.href !== lessonHref(next.id) && (
        <p className="mt-2 text-sm">
          Next exit: <Link href={lessonHref(next.id)} className={onDark ? "text-yellow" : undefined}>Lesson {next.id}, {next.title}</Link> ({next.minutes} min)
        </p>
      )}
      {due > 0 && (
        <p className="mt-2 text-sm">
          <Link href="/garage/#pit-stop" className={onDark ? "text-yellow" : undefined}>{due} Pit Stop {due === 1 ? "review is" : "reviews are"} due</Link> (+30 mi each)
        </p>
      )}
    </div>
  );
}
