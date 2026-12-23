"use client";
// components/widgets/NextWordMini.tsx: Lesson 1.5. The Next-Word Engine in a lesson, with a nudge to make it
// say something fluent but untrue, and a link to the full lab.
import Link from "next/link";
import { NextWordEngine } from "@/components/labs/NextWordEngine";

export default function NextWordMini() {
  return (
    <div>
      <NextWordEngine variant="mini" start="The chatbot made up a" />
      <p className="mt-3 text-ink-soft">Challenge: start with &ldquo;The answer to the question is on page&rdquo; and predict. The engine will happily name a page, sounding certain, without knowing anything. Want more? <Link href="/test-track/next-word/">Open Lab L3, the full Next-Word Engine</Link>.</p>
    </div>
  );
}
