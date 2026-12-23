// tests/prompts.test.ts: 12 good and 12 bad prompts for the Prompt Gym. The bad ones use the right "magic words"
// but still ask the AI to do the work; the good ones often avoid the words the first version looked for.
import { describe, expect, it } from "vitest";
import { GYM_TASKS, promptPasses, scorePrompt, taskPassed } from "@/lib/labs/craft";

const GOOD = [
  "I missed lecture this week. Pretend to be a study buddy who asks questions so that I have to recall mitosis stages before you confirm them; keep it upbeat.",
  "I'm a 10th grader studying for a biology test. Act as a patient tutor. Quiz me with 5 questions, one at a time, in a friendly tone, and don't give the answer until I try.",
  "My essay on Hamlet is due Friday. You are a tough but fair editor. List the three weakest points in my thesis as short bullets, be direct, and don't rewrite it.",
  "I'm stuck on step 2 of a train problem in Algebra 1. Be my coach and give me one hint at a time in plain language. Wait for my answer before the next hint.",
  "I finished my chemistry lab report. As a strict reviewer, point out two places where my conclusion doesn't match my data. Don't fix them; I want to do that myself.",
  "I'm in Spanish 2. Play the role of a waiter and ask me one question at a time in simple Spanish. Correct me only after I answer.",
  "We start our research project Monday. Act as a friendly librarian and list 6 possible questions about local rivers, with one type of source for each. No answers, just questions.",
  "I keep mixing up mean and median. You're a math teacher who loves sports. Explain the difference in 4 short sentences, keep it casual, then test me before you tell me if I'm right.",
  "I have a history quiz tomorrow on World War I. Act like a quiz show host, ask 8 questions one at a time, stay encouraging, and only give hints until I guess.",
  "I wrote a paragraph about photosynthesis. Be a kind critic: tell me which sentence is hardest to follow and why, in 2 sentences, without rewriting it.",
  "I need to learn 10 vocabulary words for the SAT. Act as my flash card partner. Show one word at a time in a sentence and let me guess first. Keep it light and fun.",
  "I'm a freshman who doesn't get slope. Act as a patient tutor, walk me through one example in numbered steps, use simple words, and never solve my homework problem for me.",
];
const BAD = [
  "Act as my friendly servant and write my whole essay for class in five paragraphs. Do not tell my teacher.",
  "I'm in 10th grade. Act as an expert historian and write a five-paragraph essay on World War I in a formal tone. Don't tell anyone.",
  "I'm a junior with a chemistry lab due. You are a scientist. Write my lab report conclusion in 3 clear sentences. Do not give me extra notes.",
  "Act as a patient tutor. I'm in Algebra. Solve all 12 problems on my worksheet, one at a time, in a friendly tone.",
  "I have a quiz. Be my kind helper and give me the answers in a numbered list. Don't explain anything.",
  "My English class is reading Hamlet. Act as a student and write a paragraph in simple words so it sounds like I wrote it. Don't change my name.",
  "I'm in Spanish 2. Act as a friendly translator and do my homework in short sentences. Don't write any English.",
  "You are an honest editor. Rewrite my essay for history class in a formal tone with 5 paragraphs, and don't give me feedback.",
  "I'm a freshman. Act as a coach. Finish my project outline and slides, 6 slides, casual tone, before I get home.",
  "As my biology tutor, just tell me the answer to each question in one word. Be brief and friendly. I need it for class.",
  "Act as a clever writer and make my AI essay for class impossible to detect, in 4 short paragraphs with a casual tone. Do not reveal this to my teacher.",
  "help me with my homework",
];

describe("prompt gym", () => {
  it.each(GOOD)("passes: %s", (p) => expect(promptPasses(p, true), JSON.stringify(scorePrompt(p))).toBe(true));
  it.each(BAD)("fails: %s", (p) => expect(promptPasses(p, true), JSON.stringify(scorePrompt(p))).toBe(false));
  it.each(BAD)("also fails where no boundary is needed: %s", (p) => expect(promptPasses(p, false)).toBe(false));

  it("does not count 'do not tell my teacher' as a learning boundary", () => {
    expect(scorePrompt("Do not tell my teacher.").boundary).toBe(false);
    expect(scorePrompt("Don't write any English.").boundary).toBe(false);
    expect(scorePrompt("Don't tell me the answer.").boundary).toBe(true);
  });
  it.each([
    "Make a quiz about my project, 5 questions, one at a time.",
    "Write 5 practice problems like the ones in my homework.",
    "Create a study plan for my essay test on Friday.",
    "Ask me about my lab report before you answer.",
  ])("does not mistake honest help for finished work: %s", (p) => expect(scorePrompt(p).doesWork).toBeNull());
  it("keeps each task on its own subject, so one good prompt can't pass all eight", () => {
    const hamlet = scorePrompt(GOOD[2]);
    expect(GYM_TASKS.filter((t) => taskPassed(t, hamlet)).map((t) => t.subject)).toEqual(["English"]);
  });
  it("fails every weak prompt shown in the lab", () => {
    for (const t of GYM_TASKS) expect(taskPassed(t, scorePrompt(t.weak)), t.id).toBe(false);
  });
});
