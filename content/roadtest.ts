// content/roadtest.ts: the Road Test bank (42 scenario questions, 14 per module).
// Each attempt draws 20 at random with at least 6 per module (interleaving), and the module checks reuse this bank.
import type { RoadTestQuestion } from "./types";

let n = 0;
const q = (module: 1 | 2 | 3, lesson: string, prompt: string, options: string[], answer: number, why: string): RoadTestQuestion => ({
  id: `rt-${++n}`,
  module,
  lesson,
  prompt,
  options,
  answer,
  why,
});

export const ROAD_TEST: RoadTestQuestion[] = [
  // Module 1 · Under the Hood
  q(1, "1.1", "A spam filter improves after users mark emails as spam. What is happening?", ["A programmer rewrote it overnight", "It learns from new labeled data (machine learning)", "The emails got shorter", "It copies another filter"], 1, "Marked emails are labeled examples, and the filter learns from them."),
  q(1, "1.1", "Which is NOT machine learning?", ["Face unlock", "A basic calculator", "A spam filter", "Music recommendations"], 1, "A calculator follows fixed rules a person wrote."),
  q(1, "1.1", "Your phone's map finds the shortest route and also predicts traffic delays. Which part learned from data?", ["The shortest route", "The traffic prediction", "Neither", "Both are fixed rules"], 1, "Shortest-route math is a classic algorithm; delay prediction learns from past trips."),
  q(1, "1.2", "Your image model works in class but fails at home. What's the most likely cause?", ["The camera is broken", "Training data lacked variety (lighting, backgrounds)", "The model needs a rest", "Home is too far away"], 1, "If all training photos shared one setting, the model may have learned the setting."),
  q(1, "1.2", "Two people labeled some training photos wrong. What happens?", ["Nothing; models ignore labels", "The model learns a blurrier, less accurate pattern", "The model fixes them automatically", "Accuracy always goes up"], 1, "Wrong labels teach the model wrong answers."),
  q(1, "1.2", "Why keep a test set the model never trains on?", ["To make training faster", "To measure accuracy honestly on new examples", "To hide data from users", "To make the model confident"], 1, "Only unseen examples show whether the model generalizes."),
  q(1, "1.3", "What does \"training\" a model mean?", ["Writing its rules by hand", "Repeatedly adjusting it to reduce its errors on examples", "Downloading it", "Asking it questions"], 1, "Training is the guess, measure, adjust loop."),
  q(1, "1.3", "In gradient descent, what is the model trying to make smaller?", ["Its file size", "The loss (how wrong it is)", "The number of users", "Its speed"], 1, "Each step moves the settings downhill on the loss."),
  q(1, "1.4", "In a neural network, what do weights do?", ["Hold the labels", "Control how much each input matters", "Store the final answer", "Measure the computer's mass"], 1, "Weights are the adjustable dials that training tunes."),
  q(1, "1.4", "Lab L1 trains a new image model in seconds by reusing MobileNet. This is called...", ["Overfitting", "Transfer learning", "Hallucination", "Lateral reading"], 1, "Reusing a trained network for a new task is transfer learning."),
  q(1, "1.5", "A chatbot gives a book title that doesn't exist. Why?", ["It is lying on purpose", "It predicts likely text; it doesn't look up facts", "The book was deleted", "Someone hacked it"], 1, "LLMs complete patterns, so they can produce fluent, false text."),
  q(1, "1.5", "Raising temperature in a text generator makes output...", ["More varied and less predictable", "More accurate", "Shorter", "More polite"], 0, "Higher temperature gives unlikely words a better chance."),
  q(1, "1.6", "A model labels a scribble \"7\" with 96% confidence. What does that show?", ["It must be a 7", "Confidence is not the same as correctness", "The model is broken forever", "Scribbles are 7s"], 1, "Models can be confidently wrong on unusual inputs."),
  q(1, "1.6", "What is automation bias?", ["Biased training data", "Over-trusting an answer because a computer gave it", "A robot's preferences", "A fast computer"], 1, "It's a human habit, and the reason we check AI output."),

  // Module 2 · Behind the Wheel
  q(2, "2.1", "You have a history essay due. Which use best protects your learning?", ["Ask AI to write it", "Draft your thesis first, then ask AI to critique it", "Copy a friend's essay", "Ask AI for the conclusion only"], 1, "You think first; AI supports without replacing your work."),
  q(2, "2.1", "AI helped you finish homework fast, but you can't explain it the next day. This is...", ["A hallucination", "The AI learning paradox (performance up, learning down)", "Overfitting", "Lateral reading"], 1, "Performance rose while learning fell."),
  q(2, "2.1", "What's the order of the think-first loop?", ["Ask, check, attempt, think", "Think, attempt, ask, check", "Check, ask, think, attempt", "Attempt, think, check, ask"], 1, "Your own thinking and attempt come first."),
  q(2, "2.2", "Which prompt follows C.R.A.F.T. best?", ["\"Help me with science\"", "One with context, a role, a clear ask, a format and a tone", "\"Answer quickly\"", "\"Do my homework\""], 1, "C.R.A.F.T. = Context, Role, Ask, Format, Tone."),
  q(2, "2.2", "Which line turns AI from a ghostwriter into a coach?", ["\"Write it all for me\"", "\"Don't give me the answer until I've tried\"", "\"Make it longer\"", "\"Use big words\""], 1, "The learning boundary keeps you doing the thinking."),
  q(2, "2.3", "Studying for a bio test, the most effective AI use is...", ["Having it summarize the chapter to re-read", "Having it quiz you and explain your mistakes", "Having it predict test questions", "Having it write your notes"], 1, "Being quizzed is retrieval practice."),
  q(2, "2.3", "Why does the Road Test mix questions from all three modules?", ["To be confusing", "Interleaving topics improves learning", "There weren't enough questions", "It's random"], 1, "Mixing topics in practice helps long-term learning."),
  q(2, "2.4", "You want feedback, not a rewrite. Which prompt?", ["\"Make this better\"", "\"List 3 weaknesses in my argument; do not rewrite my text\"", "\"Rewrite in a smarter voice\"", "\"Fix it\""], 1, "Specific feedback, with rewriting forbidden, keeps you the author."),
  q(2, "2.4", "The AI's feedback seems wrong to you. What now?", ["Follow it anyway", "Use your judgment; you're the author", "Delete your work", "Ask it to rewrite"], 1, "Feedback is advice; you decide."),
  q(2, "2.5", "AI cites a statistic for your report. Next step?", ["Use it as is", "Find the original source and confirm the number", "Round it", "Ask the AI if it's sure"], 1, "Only the original source confirms the number."),
  q(2, "2.5", "What is lateral reading?", ["Reading carefully top to bottom", "Checking a claim by reading what other sources say", "Reading on a phone sideways", "Skipping to the end"], 1, "Fact-checkers open new tabs to check claims and sources."),
  q(2, "2.5", "How do you check whether a cited article exists?", ["Trust the format", "Search the exact title in quotes in a database or search engine", "Check that the page numbers look real", "Ask the chatbot again"], 1, "A quick exact-title search shows whether it's real."),
  q(2, "2.6", "Best tool to check 17 × 389?", ["A chatbot", "A calculator", "A translator", "An image generator"], 1, "Calculators are deterministic and exact."),
  q(2, "2.6", "You need real, citable sources. Where do you start?", ["Ask a chatbot to list some", "A library database or search engine", "Make them up", "A translator"], 1, "Databases return sources that exist."),

  // Module 3 · Rules of the Road
  q(3, "3.1", "Teacher policy: \"AI for brainstorming only.\" Which is OK?", ["Asking AI for 10 possible topics", "Having AI write the introduction", "Having AI paraphrase a source for you", "Pasting AI text and editing it"], 0, "Brainstorming is the allowed use; writing is not."),
  q(3, "3.1", "Who is responsible for an AI-assisted essay's accuracy?", ["The AI company", "The student who submits it", "The teacher", "The search engine"], 1, "Whoever submits the work owns it."),
  q(3, "3.1", "A class policy doesn't mention AI grammar checks. Best move?", ["Assume yes", "Ask the teacher, offering to disclose how you'd use it", "Use it secretly", "Never write again"], 1, "Asking first is always safe."),
  q(3, "3.2", "You used AI to outline your paper (allowed with disclosure). What must you do?", ["Nothing", "Add a disclosure statement saying how you used it", "Remove the outline", "Cite yourself"], 1, "Disclosure states how AI helped."),
  q(3, "3.2", "In APA, who is listed as the author of ChatGPT output?", ["You", "OpenAI, the company", "ChatGPT", "No one"], 1, "APA lists the company that makes the tool."),
  q(3, "3.3", "A hiring AI trained on past hires rejects more women. Why?", ["It was told to", "Biased historical data taught the pattern", "Women applied less", "It's random"], 1, "The model learned the bias in past decisions."),
  q(3, "3.3", "Removing \"gender\" from a dataset didn't fix bias. Why?", ["The model remembered gender", "Other features acted as proxies", "Bias can't be measured", "It needed more columns"], 1, "Proxies can stand in for a removed feature."),
  q(3, "3.3", "What does demographic parity compare?", ["Model speeds", "Approval rates across groups", "Dataset sizes", "Prompt lengths"], 1, "It checks whether groups are approved at similar rates."),
  q(3, "3.4", "Which should you NOT paste into a chatbot?", ["A vocabulary word", "Your friend's phone number and address", "A practice problem", "A topic idea"], 1, "That's another person's personal data."),
  q(3, "3.4", "How can you get help with a personal essay while protecting privacy?", ["Include your full name and address", "Swap names and places for placeholders", "Share your student ID", "Upload a family photo"], 1, "Placeholders keep meaning without identifying anyone."),
  q(3, "3.5", "A shocking celebrity video goes viral. Best first check?", ["Zoom in on hands", "Lateral reading: what do trusted outlets report? Check provenance", "Share it fast", "Count the comments"], 1, "Provenance and lateral reading beat visual clues."),
  q(3, "3.5", "An image has no AI watermark. What can you conclude?", ["It's definitely real", "Nothing certain; a missing label proves nothing", "It's definitely fake", "It's copyrighted"], 1, "Absence of a label isn't evidence either way."),
  q(3, "3.6", "Which school AI policy is strongest?", ["Ban everything", "Allow everything", "AI drafts feedback, teachers grade, tool checked for bias", "Let students decide alone"], 2, "It names benefits, adds guardrails and keeps people responsible."),
  q(3, "3.6", "Which is a real environmental cost of AI?", ["Dimmer screens", "Data-center electricity and cooling water", "More paper use", "None"], 1, "Data centers use significant electricity and water."),
];

/** Fisher-Yates shuffle with an optional seed (seeded runs are used by tests). */
export function shuffle<T>(arr: T[], rand: () => number = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Draw a Road Test: `count` questions with at least `perModule` from each module. */
export function drawRoadTest(count = 20, perModule = 6, rand: () => number = Math.random): RoadTestQuestion[] {
  const picked: RoadTestQuestion[] = [];
  for (const m of [1, 2, 3] as const) picked.push(...shuffle(ROAD_TEST.filter((x) => x.module === m), rand).slice(0, perModule));
  const rest = shuffle(ROAD_TEST.filter((x) => !picked.includes(x)), rand).slice(0, count - picked.length);
  return shuffle([...picked, ...rest], rand);
}

export function moduleCheckQuestions(module: 1 | 2 | 3, count = 5, rand: () => number = Math.random) {
  return shuffle(ROAD_TEST.filter((x) => x.module === module), rand).slice(0, count);
}
