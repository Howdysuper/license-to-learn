"use client";
// components/guide/AskDot.tsx: the "Ask Wendy" button in the corner of every page. It says what the page is for, what to do on it
// and where to go next, and answers five common questions. On a phone the button would cover the text, so the menu opens it. All of it is written in content/dot.ts.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, X } from "lucide-react";
import { ELECTIVES_META, LESSONS, lessonHref } from "@/content/catalog";
import { useStored } from "@/lib/useStored";
import { goToStep, guideKey } from "./LessonGuide";
import { FAQ, helpFor } from "@/content/dot";
import { nextStop } from "@/lib/progress/next";
import { useProgress } from "@/lib/progress/store";
import { Dot } from "./Dot";
import { SoundButton, Speech, useVoice } from "./Speech";
import { ASK_DOT, useTour } from "./ride";

export function AskDot() {
  const pathname = usePathname() ?? "/";
  const { step, hero, start, end } = useTour();
  const [openOn, setOpenOn] = useState<string | null>(null); // the page it was opened on, so it closes when you leave
  const button = useRef<HTMLButtonElement>(null);
  const open = openOn === pathname;
  // Avoid two full-size instructors when the lesson bubble is already visible.
  useEffect(() => {
    const el = button.current;
    if (!el || !document.getElementById("guide-read")) return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target);
      }
      el.classList.toggle("compact", visible.size > 0);
    }, { rootMargin: "-115px 0px 0px 0px" });
    document.querySelectorAll("[id^=guide-]").forEach((node) => observer.observe(node));
    return () => { observer.disconnect(); el.classList.remove("compact"); };
  }, [pathname, step]);
  useEffect(() => { if (pathname !== "/") end(); }, [pathname, end]);
  useEffect(() => {
    const show = () => setOpenOn(pathname);
    window.addEventListener(ASK_DOT, show);
    return () => window.removeEventListener(ASK_DOT, show);
  }, [pathname]);
  if (step !== null || (!open && pathname === "/" && hero)) return null; // Wendy is already on screen
  const close = () => { setOpenOn(null); button.current?.focus(); };
  return (
    <div className="no-print fixed bottom-4 right-4 z-30 flex flex-col items-end gap-3" onKeyDown={(e) => { if (e.key === "Escape" && open) close(); }}>
      {open && <Panel pathname={pathname} close={close} tour={() => { setOpenOn(null); start(); }} />}
      <button ref={button} type="button" aria-expanded={open} aria-controls="ask-dot" title="Ask Wendy" onClick={() => setOpenOn(open ? null : pathname)} className="wendy-friend group hidden sm:flex">
        <Dot mood={open ? "happy" : "point"} className="w-full" />
        <span className="friend-label">Ask Wendy</span>
      </button>
    </div>
  );
}

function Panel({ pathname, close, tour }: { pathname: string; close: () => void; tour: () => void }) {
  const [asked, setAsked] = useState<number | null>(null);
  const progress = useProgress((s) => s.progress);
  const title = useRef<HTMLHeadingElement>(null);
  const help = helpFor(pathname), next = nextStop(progress), said = asked === null ? help.what : FAQ[asked].say;
  const lesson = [...LESSONS, ...ELECTIVES_META].find((l) => lessonHref(l.id) === pathname);
  const [, setHidden] = useStored(guideKey(lesson?.id ?? ""));
  const voice = useVoice(asked === null ? `${help.what} ${help.todo}` : said);
  useEffect(() => title.current?.focus({ preventScroll: true }), [asked]);
  return (
    <section id="ask-dot" aria-labelledby="ask-dot-title" className="ask-thought animate-rise max-h-[calc(100svh-var(--header-h)-8.5rem)] w-[min(24rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border-2 border-ink bg-sign-white p-4 text-ink shadow-[0_24px_50px_-12px_rgb(0_0_0/0.5)]">
      <div className="flex items-start gap-3">
        <span className="block h-16 w-16 shrink-0 overflow-hidden rounded-full bg-yellow"><Dot face mood={asked === null ? "rest" : "happy"} talking={voice.talking} className="h-full w-full" /></span>
        <h2 ref={title} id="ask-dot-title" tabIndex={-1} className="flex-1 self-center text-xl outline-none">{asked === null ? "What's this page?" : FAQ[asked].ask}</h2>
        <div className="-mr-2 -mt-2 flex"><SoundButton voice={voice} /><button type="button" onClick={close} aria-label="Close" className="grid h-11 w-11 place-items-center rounded-md text-ink-soft hover:bg-paper-2 hover:text-ink"><X size={20} aria-hidden /></button></div>
      </div>
      <Speech text={said} className="mt-3 leading-snug" />
      {asked === null && <p className="mt-2 leading-snug"><strong>What to do:</strong> {help.todo}</p>}
      <div className="mt-4 grid gap-2">
        {lesson ? <button type="button" className="btn btn-primary" onClick={() => { setHidden(""); close(); goToStep("guide-read"); }}>Walk me through this lesson</button> : next.href !== pathname && <Link href={next.href} className="btn btn-primary btn-sm min-h-11">{next.kind === "resume" ? "Back to" : next.kind === "first" ? "Start" : "Next:"} {next.title} <ArrowRight size={16} aria-hidden /></Link>}
      </div>
      <h3 className="mt-4 text-base">Ask me something</h3>
      <ul className="mt-1.5 flex flex-wrap gap-1.5">
        {asked !== null && <li><Ask onClick={() => setAsked(null)}>What&apos;s this page?</Ask></li>}
        {FAQ.map((f, i) => i !== asked && <li key={f.ask}><Ask onClick={() => setAsked(i)}>{f.ask}</Ask></li>)}
        <li>{pathname === "/" ? <Ask onClick={tour}>Take the tour</Ask> : <Link href="/#tour" className={CHIP}>Tour the home page</Link>}</li>
      </ul>
    </section>
  );
}
const CHIP = "inline-flex items-center text-ink no-underline min-h-10 rounded-full border border-rule-strong bg-sign-white px-3.5 py-1 text-left text-base font-semibold leading-snug hover:border-ink hover:bg-yellow-tint";
const Ask = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => <button type="button" onClick={onClick} className={CHIP}>{children}</button>;
