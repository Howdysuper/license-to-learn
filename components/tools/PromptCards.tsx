"use client";
// components/tools/PromptCards.tsx: the card library plus cards you saved in Lesson 2.3, with copy and print.
import Link from "next/link";
import { Printer, Trash2 } from "lucide-react";
import { LIBRARY_CARDS, useSavedCards, type SavedCard } from "./cards";
import { useProgress } from "@/lib/progress/store";

function Card({ c, onRemove }: { c: SavedCard; onRemove?: () => void }) {
  const dispatch = useProgress((s) => s.dispatch);
  return (
    <li className="flex break-inside-avoid flex-col rounded-lg border-2 border-blue bg-sign-white p-4 print:border-ink">
      <p className="font-display text-lg font-extrabold text-blue print:text-ink">{c.title}</p>
      <p className="mt-2 flex-1 font-code text-[0.88rem] leading-relaxed">{c.text}</p>
      <div className="no-print mt-3 flex gap-2">
        <button type="button" className="btn btn-quiet btn-sm" onClick={() => { navigator.clipboard?.writeText(c.text); dispatch({ type: "tool", tool: "prompt-cards" }); }}>Copy</button>
        {onRemove && <button type="button" className="btn btn-quiet btn-sm" onClick={onRemove} aria-label={`Remove ${c.title}`}><Trash2 size={16} aria-hidden /></button>}
      </div>
    </li>
  );
}

export function PromptCards() {
  const { saved, remove } = useSavedCards();
  return (
    <div>
      <button type="button" className="btn btn-secondary no-print" onClick={() => window.print()}><Printer size={18} aria-hidden /> Print the cards</button>
      {saved.length > 0 && (
        <section className="mt-8" aria-labelledby="saved-h">
          <h2 id="saved-h" className="text-2xl">Your saved cards</h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{saved.map((c) => <Card key={c.text} c={c} onRemove={() => remove(c.text)} />)}</ul>
        </section>
      )}
      <section className="mt-8" aria-labelledby="lib-h">
        <h2 id="lib-h" className="text-2xl">Card library</h2>
        <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{LIBRARY_CARDS.map((c) => <Card key={c.title} c={c} />)}</ul>
      </section>
      <p className="mt-6 text-ink-soft">Make subject-specific cards in <Link href="/modules/behind-the-wheel/ai-study-coach/">Lesson 2.3, AI as your study coach</Link>.</p>
    </div>
  );
}
