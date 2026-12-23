// content/catalog.ts: the lightweight map of the whole course (modules, lessons, labs, tools).
// Navigation, the Garage dashboard and search read this file, so it carries titles and links only.
import type { ModuleInfo, ModuleSlug } from "./types";

export const MODULES: ModuleInfo[] = [
  {
    slug: "under-the-hood",
    number: 1,
    title: "Under the Hood",
    short: "How AI actually works",
    requirement: "Fundamental AI concepts",
    goal: "Know what is going on inside the machine before you trust it.",
    sign: "diamond",
    color: "yellow",
    lab: "teach-a-machine",
  },
  {
    slug: "behind-the-wheel",
    number: 2,
    title: "Behind the Wheel",
    short: "Practical AI tools and techniques for school",
    requirement: "Practical AI tools and techniques",
    goal: "Use AI to learn more, not less.",
    sign: "rectangle",
    color: "blue",
    lab: "prompt-gym",
  },
  {
    slug: "rules-of-the-road",
    number: 3,
    title: "Rules of the Road",
    short: "Ethical AI use: integrity, bias, privacy, deepfakes",
    requirement: "Ethical AI usage",
    goal: "Use AI honestly, fairly and safely, and help decide how it should be used.",
    sign: "octagon",
    color: "red",
    lab: "bias-lab",
  },
];

export type LessonMeta = { id: string; module: ModuleSlug; slug: string; title: string; minutes: number };

export const LESSONS: LessonMeta[] = [
  { id: "1.1", module: "under-the-hood", slug: "what-counts-as-ai", title: "What counts as AI?", minutes: 5 },
  { id: "1.2", module: "under-the-hood", slug: "data-is-the-fuel", title: "Data is the fuel", minutes: 6 },
  { id: "1.3", module: "under-the-hood", slug: "how-a-model-learns", title: "How a model learns", minutes: 7 },
  { id: "1.4", module: "under-the-hood", slug: "neural-networks", title: "Neural networks without the math", minutes: 6 },
  { id: "1.5", module: "under-the-hood", slug: "how-chatbots-write", title: "How chatbots write", minutes: 7 },
  { id: "1.6", module: "under-the-hood", slug: "what-ai-cant-do", title: "What AI can't do (yet)", minutes: 5 },
  { id: "2.1", module: "behind-the-wheel", slug: "think-first", title: "Think first, then AI", minutes: 5 },
  { id: "2.2", module: "behind-the-wheel", slug: "prompting-with-craft", title: "Prompting with C.R.A.F.T.", minutes: 6 },
  { id: "2.3", module: "behind-the-wheel", slug: "ai-study-coach", title: "AI as your study coach", minutes: 7 },
  { id: "2.4", module: "behind-the-wheel", slug: "feedback-not-ghostwriting", title: "Feedback, not ghostwriting", minutes: 6 },
  { id: "2.5", module: "behind-the-wheel", slug: "fact-check-like-a-pro", title: "Fact-check like a pro", minutes: 7 },
  { id: "2.6", module: "behind-the-wheel", slug: "choosing-the-right-tool", title: "Choosing the right tool", minutes: 7 },
  { id: "3.1", module: "rules-of-the-road", slug: "academic-integrity", title: "Academic integrity in the AI era", minutes: 7 },
  { id: "3.2", module: "rules-of-the-road", slug: "disclose-and-cite", title: "Disclose and cite AI", minutes: 6 },
  { id: "3.3", module: "rules-of-the-road", slug: "bias-in-bias-out", title: "Bias in, bias out", minutes: 7 },
  { id: "3.4", module: "rules-of-the-road", slug: "privacy", title: "Privacy: what you type is data", minutes: 6 },
  { id: "3.5", module: "rules-of-the-road", slug: "deepfakes-and-misinformation", title: "Deepfakes and misinformation", minutes: 7 },
  { id: "3.6", module: "rules-of-the-road", slug: "shaping-the-ai-future", title: "Shaping the AI future", minutes: 6 },
];

export const ELECTIVES_META = [
  { id: "E1", slug: "ai-and-your-future-career", title: "AI and your future career", minutes: 12, endorsement: "R" as const },
  { id: "E2", slug: "creating-with-ai", title: "Creating with AI", minutes: 10, endorsement: "C" as const },
];

export const LABS = [
  { id: "teach-a-machine", code: "L1", title: "Teach a Machine", goal: "Train an image model to 80% accuracy", minutes: 8 },
  { id: "break-the-model", code: "L2", title: "Break the Model", goal: "Make a tiny change that breaks a digit reader, on 3 digits", minutes: 6 },
  { id: "next-word", code: "L3", title: "Next-Word Engine", goal: "Generate text and watch the odds", minutes: 6 },
  { id: "spot-the-fake", code: "L4", title: "Real or Rendered?", goal: "Judge 12 posts and find out which checks really work", minutes: 8 },
  { id: "prompt-gym", code: "L5", title: "Prompt Gym", goal: "Coach 8 weak prompts into strong ones", minutes: 10 },
  { id: "bias-lab", code: "L6", title: "Bias Garage", goal: "Predict, test and explain what closes an unfair gap", minutes: 8 },
] as const;

export const TOOLS = [
  { slug: "policy-decoder", title: "Policy Decoder", blurb: "Is this AI use allowed in my class? Get Go, Ask first or Stop, with the reason." },
  { slug: "citation-builder", title: "Citation Builder", blurb: "APA 7 and MLA 9 citations for AI output, plus an honest disclosure statement." },
  { slug: "prompt-cards", title: "Prompt Cards", blurb: "Printable study prompts that make AI quiz and coach you instead of doing the work." },
  { slug: "think-first", title: "Think-First Timer", blurb: "Three minutes of your own thinking before you ask AI anything." },
] as const;

export const lessonHref = (id: string): string => {
  const l = LESSONS.find((x) => x.id === id);
  if (l) return `/modules/${l.module}/${l.slug}/`;
  const e = ELECTIVES_META.find((x) => x.id === id);
  return e ? `/electives/${e.slug}/` : "/modules/";
};
export const labHref = (id: string) => `/test-track/${id}/`;
export const moduleOf = (slug: string) => MODULES.find((m) => m.slug === slug)!;
export const lessonsIn = (slug: ModuleSlug) => LESSONS.filter((l) => l.module === slug);
export const lessonMeta = (id: string) => LESSONS.find((l) => l.id === id);
