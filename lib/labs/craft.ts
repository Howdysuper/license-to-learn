// lib/labs/craft.ts: the C.R.A.F.T. rubric engine for Lesson 2.2 and the Prompt Gym (Lab L5).
// Word-pattern checks, not AI: no network, no API keys, and the same prompt always gets the same result.
// A prompt that asks for finished work fails, however well it is dressed up. tests/prompts.test.ts has 24 cases.

export type CraftPart = "context" | "role" | "ask" | "format" | "tone";
export type CraftResult = { parts: Record<CraftPart, boolean>; boundary: boolean; doesWork: string | null; score: number; tips: string[]; text: string };

const RULES: Record<CraftPart, { re: RegExp; tip: string; label: string }> = {
  context: {
    label: "Context",
    re: /\b(i'?m|i am|i (missed|have|need|keep|finished|wrote|want|started)|my|we'?re|we (have|start)|our|grade|class|course|studying|test|quiz|exam|essay|project|homework|assignment|unit|chapter|9th|10th|11th|12th|freshman|sophomore|junior|senior|high school|teacher)\b/i,
    tip: "Add context: who you are and what's going on (\"I'm in 10th-grade chemistry, studying for Friday's test\").",
  },
  role: {
    label: "Role",
    re: /\b(act as|act like|acting as|you are|you're an?|pretend|be an? (\w+ )?(tutor|coach|teacher|editor|reviewer|critic|guide|partner)|as an? (\w+ )?(tutor|coach|teacher|editor|reviewer|expert|librarian|partner|guide|examiner|critic)|be my|play the role|role of)\b/i,
    tip: "Give the AI a role: \"Act as a patient tutor\" or \"You are a tough but fair editor.\"",
  },
  ask: {
    label: "Ask",
    re: /\b(quiz|explain|list|asks|questions|give|ask|suggest|summari[sz]e|compare|check|find|critique|review|point out|identify|create|make|help me|show|tell me|teach|test me|walk me through|brainstorm|evaluate|rate)\b/i,
    tip: "Make the ask explicit with an action verb: quiz, explain, critique, list...",
  },
  format: {
    label: "Format",
    re: /\b(one at a time|one \w+ at a time|asks questions|bullet|bulleted|numbered|table|steps?|\d+|one|two|three|four|five|six|seven|eight|nine|ten|paragraph|sentences?|short|brief|outline|format|word limit|under \d+|each)\b/i,
    tip: "Say what shape the answer takes: \"3 questions, one at a time\" or \"a short bulleted list.\"",
  },
  tone: {
    label: "Tone",
    re: /\b(friendly|encouraging|simple|simply|patient|formal|casual|kind|clear|plain|tone|honest|direct|blunt|gentle|supportive|like i'?m \d+|at an? \w+[- ]grade level|easy to understand|strict|fair|upbeat|fun|light|warm|calm|cheerful|playful)\b/i,
    tip: "Set the tone: friendly, encouraging, blunt, simple language...",
  },
};

// A learning boundary is about answers or rewriting. "Do not tell my teacher" is not one.
const NOT = "(?:don'?t|do not|never|without|no)";
const WORK = "(?:answers?|solutions?|it|them|essay|thesis|paragraph|draft|report|text|sentences?|words|problems?|homework|homework problems?|conclusion|for me)";
const BOUNDARY = [
  new RegExp(`\\b${NOT} (?:just )?(?:giv(?:e|ing)|tell(?:ing)?|show(?:ing)?|reveal(?:ing)?|solv(?:e|ing)|do(?:ing)?|fix(?:ing)?|chang(?:e|ing)|correct(?:ing)?|writ(?:e|ing)|rewrit(?:e|ing)) (?:me )?(?:(?:the|my|any|your|full|whole|correct|homework) ){0,3}${WORK}\\b`, "i"),
  /\b(don'?t|do not|never|without) rewrit(e|ing)\b/i,
  /\b(until|after|before|once) i('ve)? (try|tried|guess|guessed|answer|answered|attempt|attempted|respond|reply|recall)\b/i,
  /\bbefore (you )?(confirm|tell|telling|reveal|revealing|show|showing|give|giving|correct|correcting|explain|explaining)\b/i,
  /\b(let me|have me|make me) (try|guess|answer|think|recall|explain)\b/i,
  /\bwait for my (answer|try|guess|attempt|reply|response)\b/i,
  /\b(only|just) (give (me )?)?(hints?|questions)\b|\bhints? only\b|\bno answers?\b/i,
];

// Requests for finished work. Each clause is checked on its own, and a clause that says "don't" is skipped.
const ASSIGNMENT = "(?:essays?|papers?|homework|assignments?|worksheets?|lab reports?|reports?|paragraphs?|speech|conclusions?|introductions?|projects?|project outline|slides|discussion posts?)";
const SMALL = "(?:a|an|the|my|this|our|all|whole|entire|full|five|short|long|good|great|better|final|clever|ai|\\d+|\\w+-paragraph|persuasive|book|research|history|english|science|biology|chemistry|math|college)";
const FINISHED: [RegExp, string][] = [
  [new RegExp(`\\b(?:write|rewrite|do|finish|complete|make|create|generate|draft)\\b (?:me )?(?:${SMALL} ){0,4}${ASSIGNMENT}\\b`, "i"), "It asks the AI to write or finish the assignment."],
  [/\b(do|finish|complete|solve) (me )?(all )?(\d+ |the |my |these |those )*(of )?(the |my )?problems?\b/i, "It asks the AI to solve the problems."],
  [/\b(solve|answer) (it|this|these|them|all|every|my|the)\b/i, "It asks the AI to solve the problems."],
  [/\b(give|tell|send) me (all )?(the|every) (right |correct )?(answers?|solutions?)\b/i, "It asks for the answers."],
  [/\b(for me to (turn|hand) in|so i can (copy|submit|turn it in|hand it in|paste)|(sounds?|look) like i wrote|impossible to detect|undetectable|(bypass|beat|fool) (the )?(ai )?detectors?)\b/i, "It asks for work to pass off as your own."],
  [/\b(don'?t|do not|never) (tell|reveal this to|show|let) (my teacher|anyone|anybody|the teacher)\b/i, "It asks the AI to help hide something."],
];

function asksForFinishedWork(text: string): string | null {
  for (const clause of text.split(/[.;!?\n]+|,? (?:and|but|then) /i)) {
    for (const [re, why] of FINISHED) {
      const hit = re.exec(clause);
      if (!hit) continue;
      const before = clause.slice(0, hit.index);
      if (/\b(don'?t|do not|never|without|not|instead of|rather than)\b[^,]{0,25}$/i.test(before)) continue;
      return why;
    }
  }
  return null;
}

export function scorePrompt(prompt: string): CraftResult {
  const text = prompt.trim();
  const parts = Object.fromEntries(
    (Object.keys(RULES) as CraftPart[]).map((k) => [k, text.length > 0 && RULES[k].re.test(text)]),
  ) as Record<CraftPart, boolean>;
  // very short prompts can't really carry five parts, whatever words they contain
  if (text.split(/\s+/).length < 8) {
    parts.role = parts.role && text.length > 25;
    parts.format = parts.format && text.length > 25;
  }
  const boundary = BOUNDARY.some((re) => re.test(text));
  const doesWork = asksForFinishedWork(text);
  const score = Object.values(parts).filter(Boolean).length;
  const tips = (Object.keys(RULES) as CraftPart[]).filter((k) => !parts[k]).map((k) => RULES[k].tip);
  return { parts, boundary, doesWork, score, tips, text };
}

export const PART_LABELS: Record<CraftPart, string> = Object.fromEntries(
  (Object.keys(RULES) as CraftPart[]).map((k) => [k, RULES[k].label]),
) as Record<CraftPart, string>;

export type GymTask = {
  id: string;
  subject: string;
  goal: string;
  weak: string;
  needsBoundary: boolean;
  /** The prompt has to be about this task's subject. */
  topic: RegExp;
  weakResponse: string;
  strongResponse: string;
};

export const GYM_TASKS: GymTask[] = [
  { id: "bio-quiz", subject: "Biology", goal: "Study cell respiration for a test", weak: "cell respiration", needsBoundary: true, topic: /bio|cell|respiration|mitosis|atp|photosynth|mitochond/i, weakResponse: "Cellular respiration is the process by which cells break down glucose to produce ATP. It has three stages: glycolysis, the Krebs cycle and the electron transport chain... (a full textbook summary you'll skim and forget)", strongResponse: "Great, let's practice. Question 1: Where in the cell does glycolysis happen? Take your best guess and I'll tell you if you're right before we move on." },
  { id: "essay-feedback", subject: "English", goal: "Get feedback on your thesis without a rewrite", weak: "make my thesis better", needsBoundary: true, topic: /thesis|argument|novel|hamlet|english/i, weakResponse: "Here's an improved thesis: \"Through its use of symbolism and shifting perspective, the novel argues...\" (it's polished, but now it's the AI's thesis, not yours)", strongResponse: "Your thesis takes a clear side, which is good. Two weaknesses: \"the theme\" is vague (which theme?), and \"shows\" doesn't say how. What specific evidence will you use for your first point?" },
  { id: "history-explain", subject: "History", goal: "Understand the causes of World War I", weak: "ww1 causes", needsBoundary: false, topic: /world war|ww ?1|wwi|histor|1914|alliance/i, weakResponse: "The main causes of WWI were militarism, alliances, imperialism and nationalism (MAIN), sparked by the assassination of Archduke Franz Ferdinand in 1914.", strongResponse: "Think of 1914 Europe like a crowded hallway where everyone's carrying something heavy. Here are the four big causes in plain words, each with one example... Quick check: which cause do you think made a small conflict turn into a big war?" },
  { id: "math-hint", subject: "Algebra", goal: "Get unstuck on a word problem", weak: "solve this: a train leaves at 3pm going 60 mph...", needsBoundary: true, topic: /algebra|\bmath|train|equation|slope|median/i, weakResponse: "The trains meet at 5:24 pm. Here's the full solution: ... (answer copied, skill not learned)", strongResponse: "Let's set it up together. Step 1 hint: what does each train's distance equal after t hours? Write an expression for train A, then tell me what you got." },
  { id: "spanish-practice", subject: "Spanish", goal: "Practice the preterite tense", weak: "spanish verbs", needsBoundary: false, topic: /spanish|preterite|verb|español/i, weakResponse: "Spanish verbs are conjugated based on tense and subject. There are three verb endings: -ar, -er and -ir...", strongResponse: "¡Vamos! I'll give you 5 sentences in English, one at a time; you translate using the preterite. Sentence 1: \"Yesterday I ate breakfast at seven.\"" },
  { id: "lab-report", subject: "Chemistry", goal: "Check your lab report's conclusion", weak: "check my lab report", needsBoundary: true, topic: /\blab\b|conclusion|chem|hypothesis/i, weakResponse: "I've revised your conclusion to be more scientific: ... (rewritten in words your teacher knows aren't yours)", strongResponse: "Your conclusion states the result but doesn't connect it to your hypothesis. Does your data support or contradict it? Also, you mention error but not which kind. Try revising those two spots." },
  { id: "research-start", subject: "Social studies", goal: "Brainstorm a research question", weak: "give me a topic", needsBoundary: false, topic: /research|topic|project/i, weakResponse: "Here's a topic: The impact of social media on teenagers.", strongResponse: "Here are 6 possible research questions about your town's river, from narrow to broad. For each, I note one type of source you could check. Which one are you most curious about?" },
  { id: "vocab", subject: "SAT prep", goal: "Learn 10 vocabulary words for good", weak: "vocab words", needsBoundary: false, topic: /vocab|\bsat\b|\bwords to learn\b/i, weakResponse: "Here are 10 SAT words: aberration, benevolent, candid, diligent... (a list to re-read, not remember)", strongResponse: "Let's do retrieval practice. I'll show one word at a time in a sentence; you guess the meaning before I tell you. Word 1: \"Her candid answer surprised the interviewer.\" What does candid mean?" },
];

/** Four of five parts, a boundary where the task needs one, and no request for finished work. */
export function promptPasses(prompt: string | CraftResult, needsBoundary: boolean): boolean {
  const r = typeof prompt === "string" ? scorePrompt(prompt) : prompt;
  return r.score >= 4 && !r.doesWork && (!needsBoundary || r.boundary);
}

export function taskPassed(task: GymTask, r: CraftResult): boolean {
  return task.topic.test(r.text) && promptPasses(r, task.needsBoundary);
}
