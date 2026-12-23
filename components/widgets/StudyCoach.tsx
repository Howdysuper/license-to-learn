"use client";
// components/widgets/StudyCoach.tsx: Lesson 2.3. Pick a subject and topic; get three learning-safe prompt cards
// (quiz me, explain like I'm 15, find my misconception). Saved cards appear in Toolkit > Prompt Cards.
import { useState } from "react";
import Link from "next/link";
import { useProgress } from "@/lib/progress/store";
import { studyCards, useSavedCards } from "@/components/tools/cards";

const SUBJECTS = ["Biology", "Chemistry", "Physics", "Algebra", "Geometry", "U.S. History", "World History", "English", "Spanish", "Computer Science"];

export default function StudyCoach() {
  const [subject, setSubject] = useState("Biology");
  const [topic, setTopic] = useState("");
  const dispatch = useProgress((s) => s.dispatch);
  const { saved, save } = useSavedCards();
  const cards = studyCards(subject, topic.trim() || "the topic we're studying");

  const onSave = (text: string, title: string) => {
    const count = save({ title: `${title}: ${subject}`, text });
    dispatch({ type: "flag", flag: "cards-saved", value: count });
  };

  return (
    <div className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold">Subject</span>
          <select className="field mt-1" value={subject} onChange={(e) => setSubject(e.target.value)}>
            {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Topic</span>
          <input className="field mt-1" value={topic} placeholder="e.g. photosynthesis" onChange={(e) => setTopic(e.target.value)} maxLength={60} />
        </label>
      </div>
      <ul className="mt-5 grid gap-4 lg:grid-cols-3">
        {cards.map((c) => {
          const isSaved = saved.some((s) => s.text === c.text);
          return (
            <li key={c.title} className="flex flex-col rounded-md border-2 border-blue bg-blue-tint p-4">
              <p className="font-display text-lg font-extrabold text-blue">{c.title}</p>
              <p className="mt-2 flex-1 font-code text-[0.88rem] leading-relaxed">{c.text}</p>
              <div className="mt-3 flex gap-2">
                <button type="button" className="btn btn-sm btn-quiet bg-sign-white" onClick={() => navigator.clipboard?.writeText(c.text)}>Copy</button>
                <button type="button" className="btn btn-sm btn-primary" disabled={isSaved} onClick={() => onSave(c.text, c.title)}>{isSaved ? "Saved" : "Save card"}</button>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-sm text-ink-soft" aria-live="polite">{saved.length} saved {saved.length === 1 ? "card" : "cards"}. Save three for the Study Coach badge. They live in <Link href="/toolkit/prompt-cards/">Toolkit: Prompt Cards</Link>.</p>
    </div>
  );
}
