"use client";
// components/widgets/Widget.tsx: picks the "Your turn" interactive for a lesson and loads it only when needed,
// so each lesson page downloads just the code for its own activity.
import dynamic from "next/dynamic";
import type { WidgetId } from "@/content/types";

const loading = () => <div className="h-48 animate-pulse rounded-lg bg-paper-2" aria-busy="true" aria-label="Loading activity" />;

const MAP: Record<WidgetId, React.ComponentType<{ lessonId: string }>> = {
  sorter: dynamic(() => import("./Sorter"), { loading }),
  "label-data": dynamic(() => import("./LabelData"), { loading }),
  "line-fit": dynamic(() => import("./LineFit"), { loading }),
  "neural-net": dynamic(() => import("./NeuralNet"), { loading }),
  "next-word-mini": dynamic(() => import("./NextWordMini"), { loading }),
  judgment: dynamic(() => import("./Scenarios").then((m) => m.HumanOrAi), { loading }),
  "tool-picker": dynamic(() => import("./Scenarios").then((m) => m.ToolPicker), { loading }),
  "citation-detective": dynamic(() => import("./Scenarios").then((m) => m.CitationDetective), { loading }),
  "think-first": dynamic(() => import("../tools/ThinkFirst").then((m) => m.ThinkFirstWidget), { loading }),
  "prompt-builder": dynamic(() => import("./PromptBuilder"), { loading }),
  "study-coach": dynamic(() => import("./StudyCoach"), { loading }),
  "feedback-compare": dynamic(() => import("./FeedbackCompare"), { loading }),
  "policy-decoder": dynamic(() => import("../tools/PolicyDecoder").then((m) => m.PolicyScenarios), { loading }),
  "citation-builder": dynamic(() => import("../tools/CitationBuilder").then((m) => m.CitationGuided), { loading }),
  "bias-mini": dynamic(() => import("../labs/BiasLab").then((m) => m.BiasMini), { loading }),
  redact: dynamic(() => import("./Redact"), { loading }),
  "spot-fake-mini": dynamic(() => import("../labs/SpotFake").then((m) => m.SpotFakeMini), { loading }),
  "values-sliders": dynamic(() => import("./ValuesSliders"), { loading }),
};

export function Widget({ id, lessonId }: { id: WidgetId; lessonId: string }) {
  const C = MAP[id];
  return <C lessonId={lessonId} />;
}
