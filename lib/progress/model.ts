// lib/progress/model.ts: the progress data model saved on the student's own device.
// Versioned and validated with zod, so a corrupted or edited save can never crash the site.
import * as z from "zod/mini"; // the small build of zod: same checks, less to download

export const STORAGE_KEY = "ltl.progress.v1";

export const MODULE_LESSONS = {
  "under-the-hood": ["1.1", "1.2", "1.3", "1.4", "1.5", "1.6"],
  "behind-the-wheel": ["2.1", "2.2", "2.3", "2.4", "2.5", "2.6"],
  "rules-of-the-road": ["3.1", "3.2", "3.3", "3.4", "3.5", "3.6"],
} as const;

export type ModuleKey = keyof typeof MODULE_LESSONS;
export const MODULE_KEYS = Object.keys(MODULE_LESSONS) as ModuleKey[];
export const ELECTIVES = ["E1", "E2"] as const;

export const LAB_IDS = ["teach-a-machine", "break-the-model", "next-word", "spot-the-fake", "prompt-gym", "bias-lab"] as const;
export type LabId = (typeof LAB_IDS)[number];

export const STAGES = ["student", "permit", "provisional", "full"] as const;
export type Stage = (typeof STAGES)[number];
export type Endorsement = "C" | "R" | "E";

/** Car colors: the same six colors real road signs use. */
export const PAINTS = ["yellow", "green", "blue", "red", "white", "asphalt"] as const;
export type PaintName = (typeof PAINTS)[number];

const count = z.int().check(z.minimum(0));

const lessonState = z.object({
  done: z.boolean(),
  firstTryCorrect: count,
  attempts: count,
  answered: z._default(z.array(z.string()), []),
  completedAt: z.optional(z.string()),
});

const labState = z.object({
  goalReached: z.boolean(),
  best: z.optional(z.number()),
  completedAt: z.optional(z.string()),
});

const reviewItem = z.object({
  questionId: z.string(),
  lessonId: z.string(),
  dueAt: z.string(),
  box: z.union([z.literal(1), z.literal(2), z.literal(3)]),
});

export const progressSchema = z.object({
  version: z.literal(1),
  createdAt: z.string(),
  miles: z.number().check(z.minimum(0)),
  stage: z.enum(STAGES),
  endorsements: z.array(z.enum(["C", "R", "E"])),
  lessons: z.record(z.string(), lessonState),
  moduleChecks: z._default(z.record(z.string(), z.object({ passed: z.boolean(), best: z.number() })), {}),
  labs: z.record(z.string(), labState),
  review: z.array(reviewItem),
  badges: z.array(z.object({ id: z.string(), earnedAt: z.string() })),
  streak: z.object({
    current: count,
    lastDay: z.string(),
    restUsedWeek: z.optional(z.string()),
    best: z._default(count, 0),
  }),
  roadTest: z.optional(z.object({ score: z.number(), best: z.number(), takenAt: z.string(), attempts: z.number(), passedAt: z.optional(z.string()) })),
  // a Road Test taken before the 18 lessons are finished: a score to learn from, never a pass
  practiceTest: z.optional(z.object({ best: z.number(), takenAt: z.string(), attempts: z.number() })),
  // The Drive: best score out of 12 per night, and whether any night was passed without a crash
  drive: z.optional(z.object({ best: z.number(), attempts: z.number(), nights: z.record(z.string(), z.number()), passedAt: z.optional(z.string()) })),
  flags: z._default(z.record(z.string(), z.number()), {}),
  toolUse: z._default(z.object({ day: z.string(), count: z.number() }), { day: "", count: 0 }),
  lastVisited: z.optional(z.object({ href: z.string(), title: z.string() })),
  driverName: z._default(z.string().check(z.maxLength(40)), ""),
  settings: z.object({
    reduceMotion: z.boolean(),
    dyslexiaFont: z.boolean(),
    textScale: z.union([z.literal(1), z.literal(1.15), z.literal(1.3)]),
    paint: z._default(z.enum(PAINTS), "yellow"), // the car's color, picked in the Garage
  }),
});

export type Progress = z.infer<typeof progressSchema>;
export type LessonState = z.infer<typeof lessonState>;
export type ReviewItem = z.infer<typeof reviewItem>;

export function emptyProgress(now: Date = new Date()): Progress {
  return {
    version: 1,
    createdAt: now.toISOString(),
    miles: 0,
    stage: "student",
    endorsements: [],
    lessons: {},
    moduleChecks: {},
    labs: {},
    review: [],
    badges: [],
    streak: { current: 0, lastDay: "", best: 0 },
    flags: {},
    toolUse: { day: "", count: 0 },
    driverName: "",
    settings: { reduceMotion: false, dyslexiaFont: false, textScale: 1, paint: "yellow" },
  };
}

/** Parse anything (a save, an import code) into valid progress, or null if it is not trustworthy. */
export function parseProgress(raw: unknown): Progress | null {
  const result = progressSchema.safeParse(raw);
  return result.success ? result.data : null;
}
