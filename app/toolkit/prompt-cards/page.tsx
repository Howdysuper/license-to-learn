// app/toolkit/prompt-cards/page.tsx: printable prompt cards that make AI quiz and coach you, plus your saved cards.
import type { Metadata } from "next";
import { ToolPage } from "@/components/tools/ToolPage";
import { PromptCards } from "@/components/tools/PromptCards";

export const metadata: Metadata = { title: "Prompt Cards", description: "Printable, learning-safe prompt templates: quiz me, critique without rewriting, hint ladders and more." };

export default function Page() {
  return (
    <ToolPage title="Prompt Cards" lines={["PROMPT", "CARDS"]} intro="Learning-safe prompts you can copy or print. Each one makes AI ask, hint or critique instead of doing the work. Fill in the [brackets] with your own details.">
      <PromptCards />
    </ToolPage>
  );
}
