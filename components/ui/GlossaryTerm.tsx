"use client";
// components/ui/GlossaryTerm.tsx: a glossary word in a lesson; tap it to see the definition. Escape or a click outside closes it.
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import type { GlossaryTerm as Term } from "@/content/types";

export function GlossaryTerm({ term, text }: { term: Pick<Term, "id" | "term" | "definition" | "example">; text: string }) {
  const [open, setOpen] = useState(false);
  const pid = useId();
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== "Escape") return;
      if (e instanceof MouseEvent && ref.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("mousedown", close);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("mousedown", close);
    };
  }, [open]);
  return (
    <span ref={ref} className="relative inline">
      <button type="button" className="term" aria-expanded={open} aria-controls={pid} onClick={() => setOpen((o) => !o)}>
        {text}
      </button>
      {open && (
        <span id={pid} role="note" className="animate-rise absolute left-0 top-full z-30 mt-2 block w-[min(20rem,80vw)] rounded-md border-2 border-ink bg-sign-white p-3 text-left text-[0.95rem] leading-snug shadow-[4px_4px_0_var(--asphalt)]">
          <span className="block font-display font-extrabold">{term.term}</span>
          <span className="mt-1 block">{term.definition}</span>
          <span className="mt-1 block text-ink-soft">Example: {term.example}</span>
          <Link href={`/glossary/#${term.id}`} className="mt-2 inline-block text-sm">Open in the glossary</Link>
        </span>
      )}
    </span>
  );
}
