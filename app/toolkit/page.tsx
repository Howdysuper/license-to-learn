// app/toolkit/page.tsx: the Glovebox: four tools for real schoolwork decisions.
import type { Metadata } from "next";
import Link from "next/link";
import { TOOLS } from "@/content/catalog";
import { Breadcrumb } from "@/components/lesson/Breadcrumb";
import { Sign } from "@/components/signs/Sign";

export const metadata: Metadata = { title: "Toolkit", description: "Policy Decoder, Citation Builder, Prompt Cards and the Think-First Timer: tools for using AI honestly on real homework." };
const LINES: Record<string, string[]> = { "policy-decoder": ["POLICY", "DECODER"], "citation-builder": ["CITE", "NEXT EXIT"], "prompt-cards": ["PROMPT", "CARDS"], "think-first": ["THINK", "FIRST"] };

export default function ToolkitPage() {
  return (
    <div className="container-road py-10">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "Toolkit" }]} />
      <h1 className="mt-6 text-[clamp(2.8rem,6.5vw,5rem)] font-black">The Glovebox</h1>
      <p className="mt-3 max-w-[58ch] text-xl">Four tools to keep handy for real homework. Each takes under a minute and none of them needs an account.</p>
      <ul className="mt-12 grid gap-6 md:grid-cols-2">
        {TOOLS.map((t) => (
          <li key={t.slug}>
            <Link href={`/toolkit/${t.slug}/`} className="grid h-full grid-cols-[auto_minmax(0,1fr)] items-center gap-5 rounded-lg border-2 border-ink bg-sign-white p-5 text-ink no-underline hover:bg-paper-2">
              <Sign shape="rectangle" lines={LINES[t.slug]} size={96} />
              <span>
                <span className="block font-display text-2xl font-extrabold">{t.title}</span>
                <span className="mt-1 block text-ink-soft">{t.blurb}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
