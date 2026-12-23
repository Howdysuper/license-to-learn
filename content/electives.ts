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
      { id: "E1-a", prompt: "A clinic buys AI that reads X-rays. What is most likely to change first for the radiologist?", options: ["Who is to blame when a scan is misread", "Which scans they look at first each day", "Whether patients need X-rays any longer", "Whether the clinic still needs a doctor"], answer: 1, why: "AI usually changes tasks inside a job before it changes the job." },
      { id: "E1-b", prompt: "You can practice one skill this year. Which gains the most value as AI spreads?", options: ["Spotting when an answer in your field is wrong", "Memorizing prompts that work in one chatbot", "Doing by hand what a calculator does quickly", "Typing so fast that you can keep up with AI"], answer: 0, why: "Judgment and real knowledge are what let you direct and check AI." },
      { id: "E1-c", prompt: "A lawyer uses AI to find past cases. What must the lawyer still do?", options: ["Use only the cases that sound the newest", "Read each case to confirm that it is real", "Ask the AI to promise that each is real", "Cite the AI and let the judge check them"], answer: 1, why: "AI has put made-up cases into real court filings. The person who files is responsible." },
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
      { id: "E2-a", prompt: "You type one prompt and sell the AI image as a print. Someone copies it. What is likely true in the United States?", options: ["The first person to sell it owns the image", "You own it, because you typed the prompt", "You may have no copyright in it to enforce", "The AI owns it, because it made the image"], answer: 2, why: "The U.S. Copyright Office says purely AI-generated material is not protected." },
      { id: "E2-b", prompt: "You used an AI background in a poster for a contest that restricts AI. What should you do?", options: ["Check the contest rules and label that part", "Enter it, because you made the rest yourself", "Blur the background, so it looks handmade", "Enter it, and mention AI only if you win"], answer: 0, why: "Rules differ, and hiding the AI part is the real problem." },
      { id: "E2-c", prompt: "You want help with a song and still want it to be yours. Which use fits?", options: ["Ask for the lyrics, then change one line", "Ask for a song in a living artist's style", "Ask for a full song, then add your name", "Ask for 12 titles, then write it yourself"], answer: 3, why: "Use AI to explore ideas early. Keep the creative choices for yourself." },
    ],
  },
];

export const electiveBySlug = (slug: string) => ELECTIVES.find((e) => e.slug === slug);
