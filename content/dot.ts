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
  { stop: "start", mood: "wave", title: "Buckle up! I’m Wendy.",
    say: "I’m your instructor for License to Learn, driver’s ed for AI. Scroll to drive or tap Let’s ride. I’ll show you how to earn your license." },
  { stop: "under-the-hood", mood: "point", title: "Exit 1: Under the Hood",
    say: "Start at Lessons → 1.1 to spot AI in everyday tech. Green checks mark finished lessons.",
    ask: "Does a chatbot just copy a stored answer?", choices: [
      { label: "Yes", reply: "Not quite. It builds an answer one piece at a time. Some can look up sources, too.", mood: "think" },
      { label: "No", reply: "Right. It predicts one piece at a time. You’ll try this in the Next-Word Engine.", mood: "happy" }] },
  { stop: "behind-the-wheel", mood: "point", title: "Exit 2: Behind the Wheel",
    say: "Practice clear prompts and check sources. Let AI coach you, but keep your hands on the wheel.",
    ask: "Stuck on a math problem? Ask for…", choices: [
      { label: "The answer", reply: "You’d get there faster, but you’d miss the practice. Ask for one small hint first.", mood: "think" },
      { label: "A hint", reply: "Exactly. Try the next step yourself, then ask for feedback.", mood: "happy" }] },
  { stop: "rules-of-the-road", mood: "point", title: "Exit 3: Rules of the Road",
    say: "Before you send a prompt, check the classroom rules. Here you’ll spot private details, cite AI help and investigate suspicious posts. Two optional electives are also in Lessons." },
  { stop: "test-track", mood: "happy", title: "Take the test track",
    say: "Try three of six Labs. Pick one now and I’ll give you a shortcut at the finish line.",
    ask: "What do you want to try?", choices: [
      { label: "Train an AI", reply: "You’ll train a model with pictures. They stay on this device.", mood: "happy", lab: "teach-a-machine" },
      { label: "Fool an AI", reply: "You’ll change a drawing just enough to fool a model.", mood: "think", lab: "break-the-model" },
      { label: "Catch fakes", reply: "You’ll check the evidence behind twelve posts.", mood: "happy", lab: "spot-the-fake" }] },
  { stop: "test-track", mood: "point", title: "Pit stop: your Toolkit",
    say: "Use Toolkit to check a teacher’s policy, build a citation, save prompts or start a thinking timer. More has the glossary, teacher guides and sources. The magnifying glass searches the site." },
  { stop: "license", mood: "point", title: "Ready for the two tests?",
    say: "Open Tests after the lessons. The Road Test has 20 questions and 80% passes. In The Drive, you make decisions through a school night. You can practice and try again." },
  { stop: "license", mood: "happy", title: "You’re in the driver’s seat.", special: "finish",
    say: "My progress tracks your 18 lessons, three module checks, three labs and two tests. Finish them to print your license. Sign in only to sync devices." },
];

export type Help = { what: string; todo: string };
const PAGES: Record<string, Help> = {
  "/account/": { what: "Cloud save is optional. All lessons and tests work without it.", todo: "Use Google or your email, then choose whether to copy your guest progress." },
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
  { ask: "Will I lose my progress?", say: "Guest progress stays in this browser. Use the export code in My progress or sign in to save across devices." },
  { ask: "Are you an AI?", say: "No. I'm a drawing with a script. Everything I say was written ahead of time, so I can't answer a question that isn't on this list." },
];
