"use client";
// components/drive/Drive.tsx: runs The Drive. It keeps one thing, the log of what the student did, and works out every
// screen from it. The score goes to the license only when the night is over.
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { TUESDAY } from "@/content/drive/tuesday";
import { THURSDAY } from "@/content/drive/thursday";
import { STOPS, clock, play, score, type DriveEvent } from "@/lib/drive/engine";
import { useProgress } from "@/lib/progress/store";
import { cx } from "@/lib/site";
import { NightWindow } from "./NightWindow";
import { Backpack, Stop, stopTitle } from "./Desk";
import { Morning, Replay } from "./Replay";

const NIGHTS = [TUESDAY, THURSDAY];

export function Drive() {
  const saved = useProgress((st) => st.progress.drive);
  const dispatch = useProgress((st) => st.dispatch);
  const [nightId, setNightId] = useState<string | null>(null);
  const [log, setLog] = useState<DriveEvent[]>([]);
  const [replay, setReplay] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const top = useRef<HTMLDivElement>(null);

  const night = NIGHTS.find((n) => n.id === nightId) ?? TUESDAY;
  const other = NIGHTS.find((n) => n.id !== night.id)!;
  const s = play(night, log);
  const morning = s.stop === "morning";
  const result = useMemo(() => (morning ? score(night, log) : null), [morning, night, log]);

  useEffect(() => {
    if (!nightId) return;
    top.current?.scrollIntoView({ block: "start" });
    if (s.stop !== "morning") heading.current?.focus({ preventScroll: true });
  }, [nightId, s.stop, replay]);

  const start = (id: string) => {
    setLog([]);
    setReplay(false);
    setNightId(id);
  };
  const act = (e: DriveEvent) => {
    if (s.stop !== "morning") setLog([...log, e]);
  };
  // Saved when morning comes in the replay (or the student leaves it), so "+300 mi" can't give away the ending.
  const save = () => {
    if (result) dispatch({ type: "drive", night: night.id, score: result.total, passed: result.passed });
  };

  if (!nightId) {
    const first = saved?.nights.tuesday !== undefined && saved.nights.thursday === undefined ? THURSDAY : TUESDAY;
    return (
      <div className="overflow-hidden rounded-lg border-2 border-ink bg-sign-white">
        <div className="[&>div]:rounded-none [&>div]:border-0"><NightWindow stop="writing" time={clock(first, [])} /></div>
        <div className="p-5 sm:p-8">
          <p className="max-w-[60ch] text-xl">It&apos;s {first.title}. {first.intro} You have an AI assistant, your backpack and about four minutes of real time. Finish everything, then see how the next day goes.</p>
          <p className="mt-4 max-w-[60ch] text-ink-soft">The AI&apos;s replies were written ahead of time. It isn&apos;t a live chatbot, and nothing you do here leaves your device.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {[first, ...NIGHTS.filter((n) => n !== first)].map((n, i) => (
              <button key={n.id} type="button" className={cx("btn", i ? "btn-quiet" : "btn-primary")} onClick={() => start(n.id)}>Start {n.title} {!i && <ArrowRight size={18} aria-hidden />}</button>
            ))}
          </div>
          {saved && <p className="mt-5">{saved.passedAt ? "You have passed The Drive. " : ""}Best so far: {saved.best} of 12.</p>}
        </div>
      </div>
    );
  }

  const at = STOPS.indexOf(s.stop);
  const info = stopTitle(night, s);
  // The replay leaves the desk: it fills the page from edge to edge.
  if (result && replay) return <div ref={top} className="-scroll-mt-[4.5rem]"><Replay key={night.id} night={night} result={result} log={log} nextTitle={other.title} onSave={save} onNext={() => start(other.id)} onRetry={() => start(night.id)} /></div>;
  return (
    <div ref={top} className="scroll-mt-28">
      <NightWindow stop={s.stop} time={morning ? "The next day" : clock(night, log)} />
      <div className="rounded-b-lg border-2 border-ink bg-paper">
        {result ? (
          <Morning night={night} result={result} log={log} onDone={() => setReplay(true)} />
        ) : (
          <div className="grid gap-x-6 gap-y-4 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_16rem] lg:grid-rows-[auto_1fr]">
            <div className="min-w-0">
              <p className="text-ink-soft">{night.title}, {at + 1} of 5</p>
              <h2 ref={heading} tabIndex={-1} className="mt-1 max-w-[32ch] font-display text-[clamp(1.4rem,2.6vw,2rem)] font-extrabold leading-tight">{info.title}</h2>
              <p className="mt-2 max-w-[62ch]">{info.sub}</p>
            </div>
            <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1"><Backpack key={`${night.id}-${s.stop}`} night={night} s={s} act={act} /></div>
            <div className="min-w-0"><Stop night={night} s={s} act={act} /></div>
          </div>
        )}
      </div>
    </div>
  );
}
