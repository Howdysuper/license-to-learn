"use client";
// components/labs/TruthCheck.tsx: the question the model never asks. When a sentence in Lab L3 ends, the student has to say
// whether it is true. Any answer is fine: the point is that they stopped to think about it, and the model didn't.
import { useState } from "react";
import type { Prob } from "@/lib/labs/ngram";

export function TruthCheck({ surest }: { surest: Prob | null }) {
  const [answer, setAnswer] = useState<string | null>(null);
  return (
    <section className="mt-5 rounded-md bg-yellow-tint p-4 sm:p-5" aria-labelledby="truth-h">
      <h2 id="truth-h" className="font-display text-xl font-extrabold">Is that sentence true?</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {["Yes", "No", "I can't tell"].map((a) => <button key={a} type="button" aria-pressed={answer === a} onClick={() => setAnswer(a)} className={answer === a ? "btn btn-secondary bg-ink text-paper" : "btn btn-quiet bg-sign-white"}>{a}</button>)}
      </div>
      <div aria-live="polite">
        {answer && (
          <p className="mt-4 max-w-[60ch]">
            You stopped to ask. The model never did. It gave every word odds and checked none of them.
            {surest && <> It was surest about &ldquo;{surest.word}&rdquo;, at {Math.round(surest.p * 100)}%. That comes from how often the word came next in what it read, not from what is true.</>}
          </p>
        )}
      </div>
    </section>
  );
}
