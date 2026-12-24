// content/types.ts: the shapes every piece of course content must follow.
// Content files are plain TypeScript data so the build fails loudly if a lesson is missing a field.

export type ModuleSlug = "under-the-hood" | "behind-the-wheel" | "rules-of-the-road";
export type AILitDomain = "Engage" | "Create" | "Manage" | "Shape";
export type UnescoLevel = "Understand" | "Apply" | "Create";

export type WidgetId =
  | "sorter"
  | "label-data"
  | "line-fit"
  | "neural-net"
  | "next-word-mini"
  | "judgment"
  | "think-first"
  | "prompt-builder"
  | "study-coach"
  | "feedback-compare"
  | "citation-detective"
  | "tool-picker"
  | "policy-decoder"
  | "citation-builder"
  | "bias-mini"
  | "redact"
  | "spot-fake-mini"
  | "values-sliders";

export type Question = {
  id: string;
  prompt: string;
  options: string[];
  answer: number;
  /** Shown after a wrong try. It points at the idea, and never gives the answer away. */
  hint?: string;
  /** Why the right answer is right; shown once the question is finished. */
  why: string;
};

export type Lesson = {
  id: string; // "1.5"
  module: ModuleSlug;
  slug: string;
  title: string;
  minutes: number;
  ailit: AILitDomain[];
  unesco: UnescoLevel;
  bigIdea?: string; // AI4K12 idea for Module 1
  /** Finishes the sentence "By the end you can ...". */
  goal: string;
  hook: string;
  explain: string[];
  example: { title: string; body: string[] };
  /** A drawing or chart that explains something the text can't. See components/lesson/Diagram.tsx. */
  diagram?: "variety" | "layers" | "fork" | "roundabout" | "detour" | "trace";
  yourTurn: { widget: WidgetId; intro: string };
  takeaways: [string, string, string];
  check: Question[];
  tonight: string;
  sources: string[]; // reference ids
};

export type ModuleInfo = {
  slug: ModuleSlug;
  number: 1 | 2 | 3;
  title: string;
  short: string;
  requirement: string; // the theme requirement it answers
  goal: string;
  sign: "diamond" | "rectangle" | "octagon";
  color: "yellow" | "blue" | "red";
  lab: string; // lab slug linked from the hub
};

export type BadgeShape = "diamond" | "rectangle" | "octagon" | "shield" | "pennant";

export type BadgeRule =
  | { lessonDone: string }
  | { lessonPerfect: string }
  | { moduleDone: ModuleSlug }
  | { flag: string; atLeast?: number }
  | { labGoal: string }
  | { labsDone: number }
  | { streak: number }
  | { roadTestPass: true };

export type Badge = {
  id: string;
  name: string;
  shape: BadgeShape;
  gold?: boolean;
  signText: string[]; // short lines drawn on the sign
  when: BadgeRule;
  why: string;
  href: string;
};

export type RoadTestQuestion = Question & { module: 1 | 2 | 3; lesson: string };

export type GlossaryTerm = {
  id: string;
  term: string;
  definition: string;
  example: string;
  lesson?: string; // lesson id where it appears
};

export type Reference = {
  id: string;
  group: "Research and statistics" | "Frameworks and standards" | "Rules and events" | "Style guides" | "Libraries and tools" | "Fonts and icons" | "Design inspiration" | "Datasets";
  apa: string;
  url?: string;
  note: string;
};
