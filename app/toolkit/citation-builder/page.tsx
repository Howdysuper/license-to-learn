// app/toolkit/citation-builder/page.tsx: APA 7 and MLA 9 citations for AI output plus a disclosure statement.
import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage } from "@/components/tools/ToolPage";
import { CitationBuilder } from "@/components/tools/CitationBuilder";

export const metadata: Metadata = { title: "Citation Builder", description: "Cite AI output in APA 7 and MLA 9 and write an honest disclosure statement." };

export default function Page() {
  return (
    <ToolPage title="Citation Builder" lines={["CITE", "NEXT EXIT"]} intro="Fill in what you used and when. Copy an APA 7 or MLA 9 citation and a disclosure statement that says exactly how AI helped.">
      <CitationBuilder />
      <p className="mt-6 max-w-[66ch] text-ink-soft">Formats follow the <Link href="/references/#apa-chatgpt">APA Style blog</Link> and the <Link href="/references/#mla-genai">MLA Style Center</Link>. Learn when to cite and when to disclose in <Link href="/modules/rules-of-the-road/disclose-and-cite/">Lesson 3.2</Link>.</p>
    </ToolPage>
  );
}
