// content/dot.ts: Home tour and page help for Wendy. Wendy is a drawn character with a script, not a chatbot, and says so when asked.
// TOUR is the walk down the home page. HELP explains whatever page you are on. FAQ answers the usual questions.
import { ELECTIVES_META, LABS, LESSONS, MODULES, TOOLS, labHref, lessonHref } from "./catalog";

export type Mood = "wave" | "point" | "happy" | "think" | "rest";
/** Each stop opens a real page. Targets are ordinary, usable parts of that page. */
export type Visit = { path: string; title: string; target: string; say: string };
export const TOUR: Visit[] = [
  { path: "/", title: "Welcome", target: "#start", say: "Buckle up! I’m Wendy, your driving instructor. Let’s visit the actual pages together. First stop: Lessons." },
  { path: "/modules/", title: "Lessons", target: "#m-under-the-hood", say: "Here’s our course map. Three modules, six lessons each. Start under the hood to find out what makes a machine intelligent." },
  { path: "/modules/under-the-hood/", title: "Your first module", target: "main a[aria-current=step], #lessons-h", say: "Green checks mark finished lessons. The yellow row is your next stop. Pass the check at the bottom after all six." },
  { path: lessonHref("1.1"), title: "Inside a lesson", target: "#guide-read", say: "Start reading, try the activity, then check your answers. I’ll stay beside you. Touring doesn’t finish a lesson or change your last stop." },
  { path: "/electives/", title: "Electives", target: "main h2", say: "Choose a detour into creative work or careers. These two lessons add marks to your license, but neither is required." },
  { path: "/test-track/", title: "Labs", target: "main a[href*='teach-a-machine']", say: "This is the test track. Complete any three of six labs. Let’s pull into one and see how a chatbot picks its next word." },
  { path: labHref("next-word"), title: "A working lab", target: "main input.field, main h2", say: "Try changing the opening words and watch the predictions change. Look for the goal on each lab page to earn credit." },
  { path: "/toolkit/", title: "Toolkit", target: "main a[href*='policy-decoder']", say: "Keep these four tools handy. Check a class policy, build a citation, save a prompt or set a timer to think before asking AI." },
  { path: "/glossary/", title: "Road signs", target: "main input, #letter-A", say: "Lost in the vocabulary? Search here for a plain definition. In a lesson, tap a dotted word without leaving the page." },
  { path: "/road-test/", title: "Road Test", target: "main h1", say: "This written test has 20 scenarios. Finish the 18 lessons first so your score counts. 80% passes. We won’t start an attempt on this tour." },
  { path: "/the-drive/", title: "The Drive", target: "main h1", say: "The second test puts you in charge for a school night. Decide when to use AI and what to check. You can replay your decisions afterward." },
  { path: "/garage/", title: "My progress", target: "#route-h", say: "The little car marks your next lesson. Scroll down for reviews, badges and your mileage. This is also where you can repaint your car." },
  { path: "/account/", title: "Saving your place", target: "main h1", say: "Guest progress stays on this device. Google or email sign-in lets you sync it. We’ll keep driving without signing in." },
  { path: "/educators/", title: "Teacher resources", target: "#plans-h", say: "Teaching a class? These three 45-minute plans include activities. You’ll find the standards map and printable worksheets just below." },
  { path: "/about/", title: "Backstage", target: "#process-h", say: "Here’s how License to Learn was built, what shaped the course and what changed after testing." },
  { path: "/references/", title: "Sources", target: "#src-h", say: "Follow the numbered links in lessons back to these sources. This page also holds permissions and the AI reflection." },
  { path: "/accessibility/", title: "Reading controls", target: "#built-h", say: "Use the settings gear to change text size, switch fonts or reduce motion. The keyboard can take you through the course too." },
  { path: "/judges/", title: "Quick preview", target: "#try-h", say: "Short on time? This five-minute route shows key activities. The sample student lets you explore a filled dashboard without changing your own work." },
  { path: "/license/", title: "Your license", target: "main h1", say: "You’ve made it! Finish 18 lessons, three module checks, three labs and both tests to print your license. Now let’s pick up at your own next stop." },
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
