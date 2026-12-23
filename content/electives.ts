// content/electives.ts: the two optional electives that earn license endorsements (R and C).
// Short readings plus a check; same markup rules as lessons.
import type { Question } from "./types";

export type Elective = {
  id: "E1" | "E2";
  slug: string;
  title: string;
  minutes: number;
  endorsement: "R" | "C";
  endorsementName: string;
  needs: string;
  intro: string;
  readings: { title: string; body: string[] }[];
  check: Question[];
};

export const ELECTIVES: Elective[] = [
  {
    id: "E1",
    slug: "ai-and-your-future-career",
    title: "AI and your future career",
    minutes: 12,
    endorsement: "R",
    endorsementName: "Researcher",
    needs: "Finish this elective and Lesson 2.5 (Fact-check like a pro).",
    intro: "Three short reads on how AI is changing work, and the skills that keep growing in value no matter which job you pick.",
    readings: [
      {
        title: "Read 1: Tasks change before jobs do",
        body: [
          "Most jobs are bundles of tasks. AI usually takes over some tasks inside a job, not the whole job. A radiologist still makes the call; AI may flag the scan to look at first. An electrician still wires the house; AI may help read the code book faster.",
          "So the useful question isn't \"Will AI take this job?\" It's \"Which tasks in this job will change, and which ones need a person?\"",
        ],
      },
      {
        title: "Read 2: Six career clusters",
        body: [
          "- **Health:** AI helps sort images and paperwork; people still examine, decide and care for patients.",
          "- **Skilled trades:** diagnostics and estimates get faster; hands-on work and safety judgment stay human.",
          "- **Law:** AI can search documents quickly, and has produced fake case citations in real court filings, so checking matters more than ever.",
          "- **Design:** fast mock-ups and variations; taste, client understanding and originality stay valuable.",
          "- **Engineering:** AI writes draft code and runs simulations; engineers own the requirements, testing and safety.",
          "- **Teaching:** AI can draft materials and practice questions; relationships and knowing each student remain the core of the job.",
        ],
      },
      {
        title: "Read 3: Skills that compound",
        body: [
          "Some skills get **more** valuable when AI is everywhere, because they're what you need to direct and check AI:",
          "- **Writing:** clear thinking on paper, and clear prompts.",
          "- **Judgment:** knowing when an answer is wrong, unfair or risky.",
          "- **Domain expertise:** real knowledge of a field, so you can spot what AI gets wrong in it.",
          "- **Verification:** the fact-checking habits from Lesson 2.5.",
          "These skills compound like interest: every year you practice them, they're worth more.",
        ],
      },
    ],
    check: [
      { id: "E1-a", prompt: "How does AI usually change a job first?", options: ["It replaces the whole job overnight", "It changes some tasks inside the job", "It has no effect on any job", "It only affects tech jobs"], answer: 1, why: "Jobs are bundles of tasks; AI usually changes some tasks first." },
      { id: "E1-b", prompt: "Which skill becomes more valuable as AI spreads?", options: ["Memorizing phone numbers", "Judgment about when an answer is wrong", "Typing speed only", "Avoiding all technology"], answer: 1, why: "Judgment is what lets people direct and check AI." },
      { id: "E1-c", prompt: "Why does domain expertise still matter?", options: ["AI never makes mistakes", "You need real knowledge of a field to spot AI errors in it", "Experts don't use AI", "It doesn't matter anymore"], answer: 1, why: "Only someone who knows the field can tell when AI output is subtly wrong." },
    ],
  },
  {
    id: "E2",
    slug: "creating-with-ai",
    title: "Creating with AI",
    minutes: 10,
    endorsement: "C",
    endorsementName: "Creator",
    needs: "Finish this elective and the Prompt Gym lab.",
    intro: "Responsible creative use: AI as a sketchbook, not a signature. Plus the copyright basics every creator should know.",
    readings: [
      {
        title: "Read 1: AI as a sketchbook",
        body: [
          "Creative AI is at its best early in the process: brainstorming a dozen song titles, generating a mood board for a set design, trying color palettes for a poster, or producing practice backing tracks.",
          "The creative choices (which idea, why, what to change) are where your voice lives. Keep them. Use AI to explore more options, then make the decisions yourself.",
        ],
      },
      {
        title: "Read 2: Who owns AI art?",
        body: [
          "In the United States, copyright protects work by a human author. The U.S. Copyright Office has said that **purely AI-generated material is not protected**, while the human creative parts of a work (your selection, arrangement and edits) can be {{copyright-office-2025}}.",
          "That means a poster you designed with one AI-generated background is still yours in the parts you made. A fully AI-generated image isn't really \"yours\" in the copyright sense, so label it and don't claim it.",
        ],
      },
      {
        title: "Read 3: Labels and respect",
        body: [
          "- **Label AI-made media** in school projects and posts, especially anything realistic.",
          "- **Don't imitate a living artist's style on purpose** to pass work off as theirs or to sell it.",
          "- **Never make realistic media of real people** without their permission. That's how deepfakes start (Lesson 3.5).",
          "- **Check your class and contest rules.** Many art and writing contests ban or restrict AI.",
        ],
      },
    ],
    check: [
      { id: "E2-a", prompt: "According to the U.S. Copyright Office, purely AI-generated images are...", options: ["Owned by whoever typed the prompt", "Not protected by copyright", "Owned by the government", "Protected for 100 years"], answer: 1, why: "Copyright needs a human author; purely AI output is not protected." },
      { id: "E2-b", prompt: "What's a responsible way to use AI for a poster project?", options: ["Generate the whole poster and sign your name", "Use AI for a mood board, design the poster yourself and label any AI parts", "Copy a famous artist's style and claim it", "Use a classmate's face without asking"], answer: 1, why: "You keep the creative decisions and disclose AI-made parts." },
      { id: "E2-c", prompt: "Where do your creative choices matter most?", options: ["Nowhere; AI decides", "Choosing ideas, editing and deciding why", "Only in the file name", "Only in the font size"], answer: 1, why: "Selection, arrangement and editing are where your voice and authorship live." },
    ],
  },
];

export const electiveBySlug = (slug: string) => ELECTIVES.find((e) => e.slug === slug);
