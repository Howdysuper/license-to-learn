// app/toolkit/think-first/page.tsx: the Think-First Timer: three minutes of your own thinking before AI.
import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage } from "@/components/tools/ToolPage";
import { ThinkFirstTimer } from "@/components/tools/ThinkFirst";

export const metadata: Metadata = { title: "Think-First Timer", description: "Three minutes of your own ideas before you ask AI, then a learning-safe prompt." };

export default function Page() {
  return (
    <ToolPage title="Think-First Timer" lines={["THINK", "FIRST"]} intro="AI can raise your grade and lower your learning. Three minutes of your own thinking first keeps the learning. Then this tool turns your notes into a prompt that coaches instead of answers.">
      <ThinkFirstTimer />
      <p className="mt-6 text-ink-soft">Why this works: <Link href="/modules/behind-the-wheel/think-first/">Lesson 2.1, Think first, then AI</Link>.</p>
    </ToolPage>
  );
}
