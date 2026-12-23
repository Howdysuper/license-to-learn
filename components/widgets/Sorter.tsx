"use client";
// components/widgets/Sorter.tsx: Lesson 1.1 drag-and-drop sort: rule-based vs learned from data.
// Every card also has buttons, so the activity works fully by keyboard and touch (no drag needed).
import { useState } from "react";
import { cx } from "@/lib/site";

type Bin = "rules" | "learned";
const ITEMS: { id: string; label: string; answer: Bin; why: string }[] = [
  { id: "calculator", label: "Calculator", answer: "rules", why: "People wrote the math rules; it never learns." },
  { id: "spam", label: "Spam filter", answer: "learned", why: "It learns from emails people mark as spam." },
  { id: "gps", label: "GPS shortest route", answer: "rules", why: "Shortest-path math is a fixed algorithm (traffic predictions are the learned part)." },
  { id: "face", label: "Face unlock", answer: "learned", why: "It learned what your face looks like from examples." },
  { id: "autocorrect", label: "Autocorrect that learns your slang", answer: "learned", why: "It adapts to words you type often." },
  { id: "chatbot", label: "Chatbot", answer: "learned", why: "It learned language patterns from huge amounts of text." },
  { id: "alarm", label: "Alarm clock", answer: "rules", why: "It rings at the time you set. Pure rules." },
  { id: "recs", label: "Video recommendations", answer: "learned", why: "It learns from what you and similar viewers watched." },
];

export default function Sorter() {
  const [placed, setPlaced] = useState<Record<string, Bin>>({});
  const [dragging, setDragging] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const place = (id: string, bin: Bin) => {
    setPlaced((p) => ({ ...p, [id]: bin }));
    setChecked(false);
    // The card moves to another list, so put keyboard focus back on the same button.
    requestAnimationFrame(() => document.getElementById(`sort-${id}-${bin}`)?.focus({ preventScroll: true }));
  };
  const unplaced = ITEMS.filter((i) => !placed[i.id]);
  const score = ITEMS.filter((i) => placed[i.id] === i.answer).length;

  const card = (it: (typeof ITEMS)[number]) => {
    const bin = placed[it.id];
    const right = checked && bin === it.answer;
    const wrong = checked && bin && bin !== it.answer;
    return (
      <li key={it.id} draggable onDragStart={() => setDragging(it.id)} onDragEnd={() => setDragging(null)} className={cx("rounded-md border-2 bg-sign-white p-3", right ? "border-green" : wrong ? "border-red" : "border-ink", "cursor-grab active:cursor-grabbing")}>
        <p className="font-semibold">{it.label}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <button type="button" className={cx("btn btn-sm", bin === "rules" ? "btn-secondary bg-ink text-paper" : "btn-quiet")} id={`sort-${it.id}-rules`} aria-pressed={bin === "rules"} onClick={() => place(it.id, "rules")}>Rules</button>
          <button type="button" className={cx("btn btn-sm", bin === "learned" ? "btn-secondary bg-ink text-paper" : "btn-quiet")} id={`sort-${it.id}-learned`} aria-pressed={bin === "learned"} onClick={() => place(it.id, "learned")}>Learned</button>
        </div>
        {checked && bin && <p className={cx("mt-2 text-sm", right ? "text-green" : "text-red")}>{right ? "Right. " : "Not quite. "}{it.why}</p>}
      </li>
    );
  };

  const zone = (bin: Bin, title: string, hint: string) => (
    <section onDragOver={(e) => e.preventDefault()} onDrop={() => dragging && place(dragging, bin)} className={cx("min-h-40 rounded-lg border-2 border-dashed p-4", bin === "rules" ? "border-blue bg-blue-tint" : "border-green bg-green-tint")} aria-label={title}>
      <h3 className="font-display text-lg font-extrabold">{title}</h3>
      <p className="text-sm text-ink-soft">{hint}</p>
      <ul className="mt-3 grid gap-2">{ITEMS.filter((i) => placed[i.id] === bin).map(card)}</ul>
    </section>
  );

  return (
    <div className="rounded-lg border-2 border-ink bg-paper-2 p-4 sm:p-5">
      {unplaced.length > 0 && (
        <>
          <p className="text-sm font-semibold">To sort ({unplaced.length} left)</p>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{unplaced.map(card)}</ul>
        </>
      )}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {zone("rules", "Rule-based", "A person wrote every rule.")}
        {zone("learned", "Learned from data", "Machine learning found the pattern.")}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3" aria-live="polite">
        <button type="button" className="btn btn-primary" disabled={unplaced.length > 0} onClick={() => setChecked(true)}>Check my sort</button>
        {checked && <p className="font-semibold">{score} of {ITEMS.length} correct. {score === ITEMS.length ? "Perfect sort." : "Fix the red ones and check again."}</p>}
      </div>
    </div>
  );
}
