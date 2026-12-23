"use client";
// components/road/ForkRoad.tsx: shows the next-word odds as a road, with a real button for every road underneath. Until the
// 3D is ready, or if it can't run well, visitors get the odds bars passed in as `flat`.
import { useEffect, useMemo, useRef, useState } from "react";
import type { Prob } from "@/lib/labs/ngram";
import { SLOW, WAIT, prefersStill } from "./Road";
import type { ForkScene } from "./fork";
import { percent, toLanes, type Lane } from "./lanes";

type Props = { odds: Prob[]; ended: boolean; /** The last word added; `id` goes up by one each time. */ move: { id: number; word: string }; onPick: (word: string) => void; flat: React.ReactNode };

export function ForkRoad({ odds, ended, move, onPick, flat }: Props) {
  const [view, setView] = useState<"flat" | "3d">("flat");
  const [narrow, setNarrow] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ForkScene | null>(null);
  const seen = useRef(0);
  const lanes = useMemo(() => toLanes(odds, narrow ? 3 : 5), [odds, narrow]);
  // "3 others" stands for several words; choosing it takes the likeliest of them.
  const pick = (lane: Lane) => onPick(lane.rest ? lane.rest[0].word : lane.word);
  const latest = useRef(pick);
  useEffect(() => { latest.current = pick; });

  useEffect(() => {
    let gone = false;
    const surface = canvas.current!;
    const small = window.matchMedia("(max-width: 40rem)");
    const fit = () => setNarrow(small.matches);
    const stop = () => {
      scene.current?.dispose();
      scene.current = null;
      if (!gone) setView("flat");
    };
    const load = async () => {
      fit();
      if (prefersStill()) return;
      try {
        const late = new Promise<never>((_, no) => setTimeout(() => no(new Error("The 3D code took too long.")), WAIT * 2));
        const { createFork } = await Promise.race([import("./fork"), late]);
        if (gone) return;
        const made = await createFork(surface, (lane) => latest.current(lane), stop);
        if (gone) return made.dispose();
        made.show(toLanes([{ word: "green", p: 0.6 }, { word: "red", p: 0.4 }], 5));
        const ms = made.settle(13);
        surface.dataset.ms = ms.toFixed(1);
        if (ms > SLOW) return made.dispose();
        scene.current = made;
        made.start();
        setView("3d");
      } catch {
        // No 3D here. The odds bars are already on screen.
      }
    };
    small.addEventListener("change", fit);
    surface.addEventListener("webglcontextlost", stop);
    void load();
    return () => {
      gone = true;
      small.removeEventListener("change", fit);
      surface.removeEventListener("webglcontextlost", stop);
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    if (!scene.current) return;
    if (move.id !== seen.current) scene.current.drive(move.word, ended ? null : lanes, prefersStill());
    else if (!ended) scene.current.show(lanes);
    seen.current = move.id;
  }, [lanes, move, ended, view]);

  const on = view === "3d";
  return (
    <div data-fork={view} className="relative mt-4">
      <div className={on ? "overflow-hidden rounded-md bg-asphalt" : "invisible absolute inset-x-0 top-0 -z-10"}>
        <canvas ref={canvas} aria-hidden className="block h-[clamp(19rem,42vw,31rem)] w-full" />
      </div>
      {!on ? flat : (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Roads to choose from">
          {!ended && lanes.map((lane) => (
            <li key={lane.word}>
              <button type="button" onClick={() => pick(lane)} className="flex min-h-11 items-center gap-2.5 rounded-md border-2 border-rule-strong px-3 font-code text-[0.95rem] hover:border-ink hover:bg-paper-2">
                <span className="sr-only">Take the road to </span>{lane.word === "." ? "(end of sentence)" : lane.word} <span className="font-bold tabular-nums">{percent(lane.p)}</span>{lane.rest && <span className="sr-only"> Takes the likeliest one, {lane.rest[0].word}.</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
