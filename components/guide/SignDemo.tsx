"use client";
// components/guide/SignDemo.tsx: the hands-on part of the tour. A real (tiny) language model guesses the next word, and the
// overhead signs on the 3D road show the same odds. Each button is a lane: press one and the car moves into it.
import { useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { useNextWord, wordLabel } from "@/components/labs/useNextWord";
import { useLanes, WELCOME } from "@/components/home/lanes";

export const LEARNED = "Sounds fine, right? But it never checked if any of that was true. It only picked likely words. That's the first thing to know about AI.";

/** `onLearn` runs once the visitor has seen enough to get the point: three words, or a finished sentence. */
export function SignDemo({ onLearn }: { onLearn: () => void }) {
  const { text, odds, ended, move, add, predict, reset } = useNextWord("The light turned", (w) => { if (w.word === "." || w.text.split(" ").length >= 6) onLearn(); });
  const show = useLanes((s) => s.show);
  const top = odds.slice(0, 3);
  useEffect(() => {
    const first = odds.slice(0, 3);
    show({ text, ended, lanes: ended ? [] : first, others: ended ? 0 : odds.length - first.length }, move);
  }, [text, ended, odds, move, show]);
  useEffect(() => () => show(WELCOME, { id: 0, word: "" }), [show]); // put the welcome signs back

  return (
    <div className="mt-3">
      <p className="rounded-md bg-paper-2 px-3 py-2 font-code font-bold leading-snug" aria-live="polite">
        {text}{!ended && <span className="ml-1 inline-block w-[0.6ch] animate-[caret_1s_steps(1)_infinite] bg-green" aria-hidden>&nbsp;</span>}
      </p>
      {!ended && (
        <ul className="mt-2 grid grid-cols-3 gap-2" aria-label="Next words to pick from">
          {/* The likeliest word hangs over the middle lane, so the buttons follow the same order as the signs. */}
          {[top[1], top[0], top[2]].map((p, i) => p ? (
            <li key={i}>
              <button type="button" onClick={() => add(p.word)} className="grid min-h-14 w-full place-items-center rounded-md bg-green px-1 py-1.5 text-center text-sign-white transition-transform hover:-translate-y-0.5 hover:bg-green-dark">
                <span className="max-w-full truncate font-display text-base font-extrabold leading-tight">{p.word === "." ? "stop here" : wordLabel(p.word)}</span>
                <span className="font-code text-sm font-bold tabular-nums text-yellow">{p.p < 0.005 ? "<1" : Math.round(p.p * 100)}%</span>
              </button>
            </li>
          ) : <li key={i} aria-hidden className="min-h-14 rounded-md border-2 border-dashed border-rule-strong" />)}
        </ul>
      )}
      <div className="mt-2 flex flex-wrap gap-2">
        {!ended && <button type="button" onClick={predict} className="btn btn-quiet btn-sm min-h-11">Let the AI pick</button>}
        {move.id > 0 && <button type="button" onClick={reset} className="btn btn-quiet btn-sm min-h-11"><RotateCcw size={16} aria-hidden /> Start over</button>}
      </div>
    </div>
  );
}
