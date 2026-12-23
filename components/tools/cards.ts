"use client";
// components/tools/cards.ts: prompt card templates and the saved-card list (stored on this device only).
import { useMemo } from "react";
import { useStored } from "@/lib/useStored";

export type SavedCard = { title: string; text: string };
const KEY = "ltl.cards.v1";

export function studyCards(subject: string, topic: string) {
  return [
    { title: "Quiz me", text: `I'm a high school student studying ${subject}, specifically ${topic}. Act as a patient tutor. Quiz me with 5 questions, one at a time. Wait for my answer, tell me if I'm right and why, and don't give the answer until I've tried.` },
    { title: "Explain like I'm 15", text: `Explain ${topic} (${subject}) at a 10th-grade level in under 150 words, with one everyday example. Then ask me one question to check I understood. Keep the tone friendly and simple.` },
    { title: "Find my misconception", text: `Here is how I understand ${topic} in ${subject}: [write your explanation here]. Act as a teacher. Point out anything I have wrong or missing, and ask me a question that would reveal the gap. Don't rewrite my explanation for me.` },
  ];
}

export const LIBRARY_CARDS: SavedCard[] = [
  { title: "Critique, don't rewrite", text: "Here's my draft paragraph: [paste]. Act as a tough but fair editor. List the 3 weakest points in my argument in a short bulleted list. Do not rewrite my text." },
  { title: "Spaced review plan", text: "I have a test on [topic] in [number] days. Act as a study coach. Make a short day-by-day review plan that uses self-quizzing and mixes topics. Keep each day under 20 minutes." },
  { title: "Hint ladder", text: "I'm stuck on this problem: [paste]. Act as a tutor. Give me only the first hint. Wait for my next try before giving a second hint. Don't solve it for me." },
  { title: "Steelman the other side", text: "I'm writing an argument that [your position]. Act as a debate coach. Give me the 3 strongest counterarguments, one short paragraph each, so I can respond to them myself." },
  { title: "Check my sources", text: "For my report on [topic] I plan to use these sources: [list]. Act as a librarian. For each, tell me what to check to confirm it's real and reliable. Don't add new sources I haven't verified." },
  { title: "Teach-back", text: "I'm going to explain [concept] as if teaching a younger student. Act as a curious 8th grader: ask me 3 follow-up questions, one at a time, that test whether I really understand it." },
];

export function useSavedCards() {
  const [raw, setRaw] = useStored(KEY);
  const saved = useMemo<SavedCard[]>(() => {
    try {
      const list = JSON.parse(raw || "[]");
      return Array.isArray(list) ? list.filter((c) => typeof c?.title === "string" && typeof c?.text === "string") : [];
    } catch {
      return [];
    }
  }, [raw]);
  const persist = (next: SavedCard[]) => setRaw(JSON.stringify(next));
  const save = (c: SavedCard) => {
    const next = saved.some((p) => p.text === c.text) ? saved : [...saved, c];
    persist(next);
    return next.length;
  };
  const remove = (text: string) => persist(saved.filter((s) => s.text !== text));
  return { saved, save, remove };
}
