// content/dot.ts: Home tour and page help for Wendy. Wendy is a drawn character with a script, not a chatbot, and says so when asked.
// TOUR is the walk down the home page. HELP explains whatever page you are on. FAQ answers the usual questions.
import { ELECTIVES_META, LABS, LESSONS, MODULES, TOOLS, labHref, lessonHref } from "./catalog";
import type { LabId } from "@/lib/progress/model";

export type Mood = "wave" | "point" | "happy" | "think" | "rest";
export type Choice = { label: string; reply: string; mood?: Mood; /** Remembered for the end of the tour. */ lab?: LabId };
export type Step = {
  /** Which stop on the home page road this happens at. */ stop: string;
  title: string; say: string; mood: Mood;
  ask?: string; choices?: Choice[];
  /** The next-word signs, or the buttons that end the tour. */ special?: "signs" | "finish";
};

export const TOUR: Step[] = [
  {
    stop: "start", mood: "wave", title: "Hi, I'm Wendy, your instructor.",
    say: "This is driver's ed, but for AI. AI is a lot like a car: it gets you places fast, and it's easy to crash if nobody taught you to drive.",
    ask: "How much do you use AI for school right now?",
    choices: [
      { label: "A lot", reply: "Then you're already on the highway. Let's make sure you're the one driving.", mood: "happy" },
      { label: "Sometimes", reply: "Good. By the end you'll know when it helps you and when it doesn't.", mood: "happy" },
      { label: "Never", reply: "That's fine. You don't need an AI account for anything here.", mood: "happy" },
    ],
  },
  {
    stop: "start", mood: "point", title: "Meet a tiny AI.", special: "signs",
    say: "All it can do is guess the next word. The percent is how likely it thinks each word is. Pick a sign and watch the sentence grow.",
  },
  {
    stop: "under-the-hood", mood: "point", title: "First, how AI works.",
    say: "Module 1 is six short lessons on what's going on inside the machine. No coding.",
    ask: "True or false: a chatbot copies its answers out of a giant database.",
    choices: [
      { label: "True", reply: "Lots of people think so. It really builds each answer one piece at a time, like those signs did. Some can search the web too, but the writing still works this way.", mood: "think" },
      { label: "False", reply: "Right. It builds each answer one piece at a time, like those signs did. Some can search the web too, but the writing still works this way.", mood: "happy" },
    ],
  },
  {
    stop: "behind-the-wheel", mood: "point", title: "Next, how to use it.",
    say: "Module 2 is about using AI so you learn more, not less.",
    ask: "You're stuck on a math problem. What do you ask AI for?",
    choices: [
      { label: "The answer", reply: "Fast, but it skips the part that teaches you, and it won't be there on test day. I'll show you better things to ask.", mood: "think" },
      { label: "A hint", reply: "That's it. You still do the thinking, so you'll still have it on test day.", mood: "happy" },
    ],
  },
  {
    stop: "rules-of-the-road", mood: "point", title: "Then, the rules.",
    say: "Module 3 covers cheating, privacy, unfair AI and deepfakes.",
    ask: "Your teacher never said if AI is okay on this essay. What now?",
    choices: [
      { label: "Use it anyway", reply: "Risky. If the rule turns out to be no, that's on you. Asking takes ten seconds.", mood: "think" },
      { label: "Ask first", reply: "Exactly. Ten seconds of asking beats a week of explaining.", mood: "happy" },
    ],
  },
  {
    stop: "test-track", mood: "point", title: "Now you practice.",
    say: "These are the six labs, where you try things on real AI models. It all runs in your browser, and nothing you make gets uploaded.",
    ask: "Which one sounds fun?",
    choices: [
      { label: "Train an AI", reply: "Good pick. You'll teach it with pictures. I'll have it ready for you at the end.", mood: "happy", lab: "teach-a-machine" },
      { label: "Fool an AI", reply: "Good pick. You'll make it misread a number. I'll have it ready for you at the end.", mood: "happy", lab: "break-the-model" },
      { label: "Catch fakes", reply: "Good pick. Twelve posts, some of them fake. I'll have it ready for you at the end.", mood: "happy", lab: "spot-the-fake" },
    ],
  },
  {
    stop: "license", mood: "think", title: "Then, two tests.",
    say: "The Road Test is 20 questions, and 80% passes. The Drive is one school night with an AI on your desk. I won't tell you what I'm grading.",
  },
  {
    stop: "license", mood: "happy", title: "Pass, and you get your license.", special: "finish",
    say: "Finish the lessons, any three labs and both tests, and you can print it. You don't have to do it all today. Your progress saves on this device, with no account.",
  },
];

export type Help = { what: string; todo: string };
const PAGES: Record<string, Help> = {
  "/": { what: "This is the start of the course. Scroll and the car drives past every part of it.", todo: "New here? Take my tour. In a hurry? Go straight to Lesson 1.1." },
  "/modules/": { what: "Every lesson is on this page: 18 of them, in three modules. Each takes about five to seven minutes.", todo: "Start at 1.1 and go in order. Finish a module's six lessons, then take its short check." },
  "/electives/": { what: "Two extra lessons. You don't need them for your license, but each one counts toward an extra mark on it.", todo: "Save these for after the three modules, unless one really interests you." },
  "/test-track/": { what: "Six labs. In each one you try something on an AI model and see what happens.", todo: "Pick any lab. You need three for the full license, and you can do them in any order." },
  "/toolkit/": { what: "Four small tools for real homework, like checking if AI is allowed or citing it.", todo: "Come back here whenever an assignment comes up. The Policy Decoder is a good first stop." },
  "/road-test/": { what: "The written test: 20 school situations from all three modules. 80% passes.", todo: "Finish all 18 lessons first. You can take it sooner, but then it only counts as practice." },
  "/the-drive/": { what: "The second test. You get one school night, three assignments and an AI, and your choices decide the morning.", todo: "Do what you'd really do. When it's over, the replay shows what you noticed and what you missed." },
  "/license/": { what: "This is your license card. It updates by itself as you finish parts of the course.", todo: "Add your name, then print it or save it as a picture." },
  "/garage/": { what: "This is your progress page: your miles, badges, license stage and any questions to review.", todo: "Check what's next, then keep going. You can paint the car too." },
  "/glossary/": { what: "AI words, explained in plain English.", todo: "Search for a word you don't know. In lessons, you can also press any word with dots under it." },
  "/educators/": { what: "This page is for teachers: ready lesson plans, worksheets and a standards map.", todo: "Student? You can skip this one." },
  "/judges/": { what: "A five-minute path through the site, and where each part of the challenge is.", todo: "Start with the sample student. It fills in My progress so you can see what progress looks like." },
  "/about/": { what: "Who this site is for and how it was made.", todo: "Read it if you're curious, or go back to your lessons." },
  "/references/": { what: "Every source we used. The small numbers in lessons link here.", todo: "Check one. Looking up sources is part of the course." },
  "/accessibility/": { what: "How the site is built to work for everyone, and what we haven't tested yet.", todo: "Need bigger text or less motion? Use the settings button at the top of any page." },
};

/** What Wendy says about the page you are on. */
export function helpFor(pathname: string): Help {
  const path = pathname.endsWith("/") ? pathname : pathname + "/";
  if (PAGES[path]) return PAGES[path];
  const lesson = [...LESSONS, ...ELECTIVES_META].find((l) => lessonHref(l.id) === path);
  if (lesson) return { what: `This is Lesson ${lesson.id}, “${lesson.title}${/[?.]$/.test(lesson.title) ? "" : "."}” It takes about ${lesson.minutes} minutes.`, todo: lesson.id.startsWith("E") ? "Read the three sections, then answer each check question. You can try again." : "Start with the question, read the example, then try the activity. Answer every check question correctly to finish. You can retry." };
  const lab = LABS.find((l) => labHref(l.id) === path);
  if (lab) return { what: `This is a lab. Your goal: ${lab.goal[0].toLowerCase() + lab.goal.slice(1)}. It takes about ${lab.minutes} minutes.`, todo: "Follow the steps on the page. You can start over as many times as you like." };
  const unit = MODULES.find((m) => `/modules/${m.slug}/` === path);
  if (unit) return { what: `This is Module ${unit.number}. ${unit.goal}`, todo: "Do the six lessons in order, then take the check at the end to finish the module." };
  const tool = TOOLS.find((t) => `/toolkit/${t.slug}/` === path);
  if (tool) return { what: tool.blurb, todo: "Use it with a real assignment. It works right here, with no account." };
  return { what: "I don't know this page.", todo: "Let's go back to your next stop." };
}

export const FAQ: { ask: string; say: string }[] = [
  { ask: "What is this site?", say: "A free course that teaches high schoolers how AI works, how to use it for school, and how to use it honestly. It ends with a license you can print." },
  { ask: "How do I get the license?", say: "Finish all 18 lessons and the three module checks, any three labs, the Road Test and The Drive. You move up in stages along the way." },
  { ask: "What are miles?", say: "A record of what you've studied, like a car's odometer. A lesson is 50 miles and a lab is 100. Miles are for keeping track. They don't unlock anything." },
  { ask: "Will I lose my progress?", say: "It saves in this browser on this device. If you clear your browser data, it's gone, so use the export code under My progress to back it up." },
  { ask: "Are you an AI?", say: "No. I'm a drawing with a script. Everything I say was written ahead of time, so I can't answer a question that isn't on this list." },
];
