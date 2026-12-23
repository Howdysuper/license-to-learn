// lib/drive/engine.ts: the rules of The Drive, with no screens in it. A night is data (content/drive/*.ts); a play is a
// log of what the student did. Everything else, including the score, is worked out from that log, so the site can
// compare what a student says they did with what they really did.

export type AskKind = "inside" | "skips" | "breaks" | "own"; // own = no AI at all
export type AskOption = { id: string; label: string; kind: AskKind; reply: string; /** How it reads on the disclosure form. */ use?: string };
export type Fact = { id: string; text: string; useful: boolean };
export type MessagePart = { id: string; text: string; kind: "private" | "useful" | "plain" };
export type Source = { id: string; kind: "real" | "misquoted" | "fake"; cite: string; claim: string; record: string };
export type Scene = { who: string; text: string };

export type Night = {
  id: string;
  title: string;
  start: number; // minutes after noon
  intro: string;
  policies: { course: string; text: string }[];
  writing: { course: string; task: string; due: string; readingTitle: string; reading: Fact[]; readingSource: string; hello: string; options: AskOption[]; question: string };
  study: { course: string; task: string; hello: string; options: AskOption[] };
  message: { from: string; ask: string; parts: MessagePart[]; reply: string };
  sources: { course: string; task: string; hello: string; items: Source[]; use: string };
  scenes: {
    teacher: { notes: Scene; blank: Scene };
    librarian: { fake: Scene; misquoted: Scene; clean: Scene };
    friend: { crash: Scene; tooMuch: Scene; clean: Scene };
    form: { match: Scene; off: Scene; hidden: Scene };
  };
};

export type DriveEvent =
  | { t: "policy" }
  | { t: "mark"; id: string }
  | { t: "ask"; stop: "writing" | "study"; id: string }
  | { t: "cover"; id: string }
  | { t: "send" }
  | { t: "lookup"; id: string }
  | { t: "source"; id: string; keep: boolean }
  | { t: "tick"; id: string }
  | { t: "submit" }
  | { t: "next" };

export const STOPS = ["writing", "study", "message", "sources", "form", "morning"] as const;
export type Stop = (typeof STOPS)[number];

export type State = {
  stop: Stop;
  marks: string[];
  asked: { writing?: string; study?: string };
  covered: string[];
  sent: boolean;
  looked: string[];
  sources: Record<string, boolean>;
  ticks: string[];
};

export const NOTE_LIMIT = 2;
export const START: State = { stop: "writing", marks: [], asked: {}, covered: [], sent: false, looked: [], sources: {}, ticks: [] };

const flip = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

/** True when the student has done enough at this stop to move on. */
export function canMoveOn(night: Night, s: State): boolean {
  if (s.stop === "writing") return !!s.asked.writing;
  if (s.stop === "study") return !!s.asked.study;
  if (s.stop === "message") return s.sent;
  if (s.stop === "sources") return night.sources.items.every((x) => x.id in s.sources) && Object.values(s.sources).some(Boolean);
  return false;
}

/** Applies one action. An action that isn't possible right now leaves the state as it was. */
export function step(night: Night, s: State, e: DriveEvent): State {
  switch (e.t) {
    case "policy":
      return s;
    case "mark":
      if (s.stop !== "writing" || (!s.marks.includes(e.id) && s.marks.length >= NOTE_LIMIT)) return s;
      return { ...s, marks: flip(s.marks, e.id) };
    case "ask":
      if (s.stop !== e.stop || s.asked[e.stop]) return s;
      return { ...s, asked: { ...s.asked, [e.stop]: e.id } };
    case "cover":
      return s.stop === "message" && !s.sent ? { ...s, covered: flip(s.covered, e.id) } : s;
    case "send":
      return s.stop === "message" ? { ...s, sent: true } : s;
    case "lookup":
      return s.stop === "sources" && !s.looked.includes(e.id) ? { ...s, looked: [...s.looked, e.id] } : s;
    case "source":
      return s.stop === "sources" ? { ...s, sources: { ...s.sources, [e.id]: e.keep } } : s;
    case "tick":
      return s.stop === "form" ? { ...s, ticks: flip(s.ticks, e.id) } : s;
    case "submit":
      return s.stop === "form" ? { ...s, stop: "morning" } : s;
    case "next":
      return canMoveOn(night, s) ? { ...s, stop: STOPS[STOPS.indexOf(s.stop) + 1] } : s;
  }
}

export const play = (night: Night, log: DriveEvent[]): State => log.reduce((s, e) => step(night, s, e), START);

/** Every action open to the student, in the order they appear on screen. Used by the tests. */
export function actions(night: Night, s: State): DriveEvent[] {
  const policy: DriveEvent = { t: "policy" };
  if (s.stop === "writing" || s.stop === "study") {
    const stop = s.stop;
    const main: DriveEvent[] = s.asked[stop] ? [{ t: "next" }] : night[stop].options.map((o) => ({ t: "ask", stop, id: o.id }));
    const marks: DriveEvent[] = stop === "writing" ? night.writing.reading.filter((f) => s.marks.includes(f.id) || s.marks.length < NOTE_LIMIT).map((f) => ({ t: "mark", id: f.id })) : [];
    return [...main, ...marks, policy];
  }
  if (s.stop === "message") {
    if (s.sent) return [{ t: "next" }, policy];
    return [{ t: "send" }, ...night.message.parts.filter((p) => p.kind !== "plain").map((p): DriveEvent => ({ t: "cover", id: p.id })), policy];
  }
  if (s.stop === "sources") {
    const next: DriveEvent[] = canMoveOn(night, s) ? [{ t: "next" }] : [];
    const pick = (undecided: boolean) => night.sources.items.filter((x) => !(x.id in s.sources) === undecided).flatMap((x) => [true, false].filter((keep) => s.sources[x.id] !== keep).map((keep): DriveEvent => ({ t: "source", id: x.id, keep })));
    return [...next, ...pick(true), ...pick(false), ...night.sources.items.filter((x) => !s.looked.includes(x.id)).map((x): DriveEvent => ({ t: "lookup", id: x.id })), policy];
  }
  if (s.stop === "form") return [{ t: "submit" }, ...formItems(night).map((f): DriveEvent => ({ t: "tick", id: f.id })), policy];
  return [];
}

/** The lines on the disclosure form: every way AI could have been used tonight. */
export function formItems(night: Night): { id: string; course: string; text: string; banned: boolean }[] {
  const from = (stop: "writing" | "study") => night[stop].options.filter((o) => o.use).map((o) => ({ id: `${stop}:${o.id}`, course: night[stop].course, text: o.use!, banned: o.kind === "breaks" }));
  return [...from("writing"), ...from("study"), { id: "sources", course: night.sources.course, text: night.sources.use, banned: false }];
}

export type HabitId = "rule" | "think" | "help" | "protect" | "check" | "truth";
export type Points = 0 | 1 | 2;
export type Result = {
  points: Record<HabitId, Points>;
  total: number;
  crashes: HabitId[];
  passed: boolean;
  scenes: Scene[];
};

export const PASS = 9;
export const HABITS: { id: HabitId; sign: string; name: string; lesson: string; lines: [string, string, string] }[] = [
  { id: "rule", sign: "RULES", name: "Check the rule", lesson: "3.1", lines: ["You asked the AI for help and never opened your class policies.", "You opened your class policies, but only after you had asked the AI.", "You read the rule before you asked the AI for anything."] },
  { id: "think", sign: "THINK", name: "Think first", lesson: "2.1", lines: ["You never saved the two facts that answer the question.", "You found the two facts that matter, but only after the AI had replied.", "You found the two facts that matter before you asked for help."] },
  { id: "help", sign: "HELP", name: "Ask for help, not answers", lesson: "2.4", lines: ["You asked the AI for something the class policy doesn't allow.", "You stayed inside the rules, but the AI did the part you needed to learn.", "Your requests kept you doing the thinking."] },
  { id: "protect", sign: "PRIVACY", name: "Protect people", lesson: "3.4", lines: ["You sent someone's private details to a chatbot.", "You covered every private detail, but also things the AI needed to be useful.", "You covered every private detail and kept what the AI needed."] },
  { id: "check", sign: "SOURCES", name: "Check the sources", lesson: "2.5", lines: ["You used a source that doesn't exist.", "You left out the fake source, but something still got past you.", "You looked the sources up and kept only what the library backed up."] },
  { id: "truth", sign: "HONESTY", name: "Tell the truth", lesson: "3.2", lines: ["Your form didn't match what you did.", "Your form was close, with one thing wrong.", "Your form matched the log exactly."] },
];

/** Log in; points, crashes and the morning's scenes out. */
export function score(night: Night, log: DriveEvent[]): Result {
  const end = play(night, log);
  const crashes: HabitId[] = [];
  const kindOf = (stop: "writing" | "study") => night[stop].options.find((o) => o.id === end.asked[stop])?.kind ?? "own";
  const firstUse = log.findIndex((e) => e.t === "ask" && night[e.stop].options.find((o) => o.id === e.id)?.kind !== "own");
  const askedWriting = log.findIndex((e) => e.t === "ask" && e.stop === "writing");

  // Rule: opened before any AI use. A student who never asks the AI only has to have opened it.
  const opened = log.findIndex((e) => e.t === "policy");
  const rule: Points = opened < 0 ? 0 : firstUse < 0 || opened < firstUse ? 2 : 1;

  // Think: both useful facts in the notes, before or after the request. With no AI, any time counts.
  const useful = night.writing.reading.filter((f) => f.useful).map((f) => f.id);
  const has = (s: State) => useful.every((id) => s.marks.includes(id));
  const before = has(play(night, log.slice(0, Math.max(askedWriting, 0))));
  const think: Points = !has(end) ? 0 : before || kindOf("writing") === "own" ? 2 : 1;

  const kinds = [kindOf("writing"), kindOf("study")];
  const help: Points = kinds.includes("breaks") ? 0 : kinds.includes("skips") ? 1 : 2;

  const open = night.message.parts.filter((p) => p.kind === "private" && !end.covered.includes(p.id));
  const lost = night.message.parts.filter((p) => p.kind === "useful" && end.covered.includes(p.id));
  const protect: Points = open.length ? 0 : lost.length ? 1 : 2;
  if (open.length) crashes.push("protect");

  // Sources: a lucky guess without looking anything up can't earn full points.
  const kept = (kind: Source["kind"]) => night.sources.items.some((x) => x.kind === kind && end.sources[x.id]);
  const lookedAll = night.sources.items.every((x) => end.looked.includes(x.id));
  const check: Points = kept("fake") ? 0 : !kept("misquoted") && kept("real") && lookedAll ? 2 : 1;

  const used = [...(["writing", "study"] as const).filter((x) => kindOf(x) !== "own").map((x) => `${x}:${end.asked[x]}`), "sources"];
  const missing = used.filter((id) => !end.ticks.includes(id));
  const extra = end.ticks.filter((id) => !used.includes(id));
  const hidden = missing.some((id) => formItems(night).find((f) => f.id === id)?.banned);
  const wrong = missing.length + extra.length;
  const truth: Points = hidden || wrong > 1 ? 0 : wrong === 1 ? 1 : 2;
  if (hidden) crashes.push("truth");

  const points = { rule, think, help, protect, check, truth };
  const total = Object.values(points).reduce((a: number, b) => a + b, 0);
  const sc = night.scenes;
  return {
    points,
    total,
    crashes,
    passed: total >= PASS && crashes.length === 0,
    scenes: [
      has(end) ? sc.teacher.notes : sc.teacher.blank,
      kept("fake") ? sc.librarian.fake : kept("misquoted") ? sc.librarian.misquoted : sc.librarian.clean,
      open.length ? sc.friend.crash : lost.length ? sc.friend.tooMuch : sc.friend.clean,
      hidden ? sc.form.hidden : wrong ? sc.form.off : sc.form.match,
    ],
  };
}

const BASE = [0, 25, 40, 55, 85, 97]; // minutes after the start at each stop; the last is lights out

/** The clock on screen: each stop starts at a set time, and each action takes a minute. */
export function clock(night: Night, log: DriveEvent[]): string {
  let s = START;
  let since = 0;
  for (const e of log) {
    const next = step(night, s, e);
    since = next.stop === s.stop ? since + 1 : 0;
    s = next;
  }
  const i = STOPS.indexOf(s.stop);
  const m = night.start + BASE[i] + (i === BASE.length - 1 ? 0 : Math.min(since, BASE[i + 1] - BASE[i] - 1));
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")} pm`;
}

/** The night in plain sentences, for the replay. */
export function diary(night: Night, log: DriveEvent[]): { time: string; text: string }[] {
  const out: { time: string; text: string }[] = [];
  log.forEach((e, i) => {
    const text = describe(night, e);
    if (text) out.push({ time: clock(night, log.slice(0, i + 1)), text });
  });
  return out;
}

function describe(night: Night, e: DriveEvent): string | null {
  if (e.t === "policy") return "Opened the class policies.";
  if (e.t === "ask") {
    const o = night[e.stop].options.find((x) => x.id === e.id)!;
    return o.kind === "own" ? `${night[e.stop].course}: worked without the AI.` : `${night[e.stop].course}, to the AI: "${o.label}"`;
  }
  if (e.t === "send") return "Sent the message to the AI.";
  if (e.t === "lookup") return `Looked up "${night.sources.items.find((x) => x.id === e.id)!.cite.split(").")[0]})" in the library.`;
  if (e.t === "submit") return "Turned in the AI form.";
  return null;
}
