"use client";
// components/labs/useNextWord.ts: the live next-word model as a hook. Home, Lesson 1.5 and Lab L3 all use it, so they can
// never disagree about the odds.
import { useMemo, useState } from "react";
import { CORPUS } from "@/content/corpus";
import { applyTemperature, buildModel, nextProbs, sample, seeded, type Prob } from "@/lib/labs/ngram";

let cached: ReturnType<typeof buildModel> | null = null;
const getModel = () => (cached ??= buildModel(CORPUS));

export type Added = { word: string; rank: number; temperature: number; text: string; picked: boolean };

export function useNextWord(start: string, onWord?: (info: Added) => void) {
  const model = useMemo(() => getModel(), []);
  const [text, setText] = useState(start);
  const [temp, setTemp] = useState(1);
  const [rand] = useState(() => seeded(Date.now() % 100000));
  const [last, setLast] = useState<string | null>(null);
  const [move, setMove] = useState({ id: 0, word: "" });
  const [surest, setSurest] = useState<Prob | null>(null); // the word the model was most confident about

  const { probs, source } = useMemo(() => nextProbs(model, text), [model, text]);
  const odds = useMemo(() => applyTemperature(probs, temp), [probs, temp]);
  const ended = /\.\s*$/.test(text);

  const add = (word: string, picked = true) => {
    const rank = probs.findIndex((p) => p.word === word);
    const next = word === "." ? text.trimEnd() + "." : `${text.trimEnd()} ${word}`;
    setText(next);
    setLast(word);
    setMove({ id: move.id + 1, word });
    const p = odds.find((x) => x.word === word)?.p ?? 0;
    if (word !== "." && p > (surest?.p ?? 0)) setSurest({ word, p });
    onWord?.({ word, rank, temperature: temp, text: next, picked });
  };
  /** Rolls the dice, weighted by the odds. */
  const predict = () => add(sample(odds, rand), false);
  const reset = () => {
    setText(start);
    setLast(null);
    setSurest(null);
  };
  return { text, setText, temp, setTemp, odds, source, ended, last, move, surest, add, predict, reset };
}
export const wordLabel = (w: string) => (w === "." ? "(end of sentence)" : w);
