"use client";
// components/guide/HeroDot.tsx: what Wendy says when you arrive. New visitors get the tour and Lesson 1.1. Returning visitors get
// one clear answer to "where was I?".
import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { dueReviews, STAGE_INFO } from "@/lib/progress/rules";
import { nextStop } from "@/lib/progress/next";
import { useProgress } from "@/lib/progress/store";
import { cx } from "@/lib/site";
import { Bubble } from "./Bubble";
import { Speech, useVoice } from "./Speech";
import { useTour } from "./ride";

export function HeroDot() {
  const p = useProgress((s) => s.progress), hydrated = useProgress((s) => s.hydrated);
  const start = useTour((s) => s.start), running = useTour((s) => s.step !== null);
  useEffect(() => {
    if (location.hash || window.scrollY > 60) return;
    try {
      if (sessionStorage.getItem("ltl.tour.seen")) return;
      sessionStorage.setItem("ltl.tour.seen", "1");
    } catch { /* storage is optional */ }
    start();
  }, [start]);
  const next = nextStop(p), back = hydrated && next.kind !== "first";
  const say = back
    ? `Welcome back${p.stage === "student" ? "" : `. You have your ${STAGE_INFO[p.stage].name}`}. ${next.kind === "resume" ? "You stopped partway through this one:" : "Here's what's next:"}`
    : "Scroll to drive past the exits or let me show you around.";
  const { talking } = useVoiceless(say);
  const due = back ? dueReviews(p, new Date()).length : 0;
  return (
    <Bubble mood="wave" talking={talking && !running}>
      <p className="font-display text-xl font-black leading-tight">{back ? "Hey, it's Wendy." : "Hi, I'm Wendy, your instructor."}</p>
      <Speech text={say} className="mt-1" />
      {back && <p className="mt-1 font-display text-lg font-extrabold leading-snug">{next.title}{next.minutes ? <span className="font-body text-base font-normal text-ink-soft"> ({next.minutes} min)</span> : null}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {back && <Link href={next.href} className="btn btn-primary">{next.kind === "resume" ? "Keep going" : "Go there"} <ArrowRight size={18} aria-hidden /></Link>}
        <button type="button" onClick={start} className={cx("whitespace-nowrap max-sm:flex-1 max-sm:px-3", back ? "btn btn-quiet" : "btn btn-primary")}>Replay the tour</button>
        {!back && <Link href={next.href} className="btn btn-quiet whitespace-nowrap max-sm:flex-1 max-sm:px-3">Start Lesson 1.1</Link>}
      </div>
      <p className="mt-2.5 text-sm text-ink-soft empty:hidden">
        {due > 0 ? <Link href="/garage/#pit-stop">{due} review {due === 1 ? "question is" : "questions are"} ready for you</Link> : <span className="max-sm:hidden">The tour takes about 2 minutes. Or scroll to look around on your own.</span>}
      </p>
    </Bubble>
  );
}
/** Wendy never reads the greeting aloud: a page that talks when it opens is rude. Only her mouth moves. */
const useVoiceless = (text: string) => useVoice(text, true);
