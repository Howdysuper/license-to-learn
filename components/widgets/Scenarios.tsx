"use client";
// components/widgets/Scenarios.tsx: scenario cards for Lessons 1.6 (human or AI?), 2.5 (citation detective)
// and 2.6 (right tool). Pick an answer, see the expert pick and why; results can unlock badges.
import { useState } from "react";
import { useProgress } from "@/lib/progress/store";
import { cx } from "@/lib/site";

type Card = { prompt: string; detail?: string; options: string[]; answer: number; why: string; steps?: string[] };

function ScenarioDeck({ cards, title, onDone }: { cards: Card[]; title: string; onDone?: (score: number, picks: (number | null)[]) => void }) {
  const [picks, setPicks] = useState<(number | null)[]>(cards.map(() => null));
  const [i, setI] = useState(0);
  const card = cards[i];
  const pick = picks[i];
  const answered = picks.filter((p) => p !== null).length;
  const score = picks.filter((p, k) => p === cards[k].answer).length;

  const choose = (opt: number) => {
    if (pick !== null) return;
    const next = picks.map((p, k) => (k === i ? opt : p));
    setPicks(next);
    if (next.every((p) => p !== null)) onDone?.(next.filter((p, k) => p === cards[k].answer).length, next);
  };

  return (
    <div className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold">{title}: card {i + 1} of {cards.length}</p>
        <p className="font-code text-sm">Score {score}/{answered}</p>
      </div>
      <div className="mt-2 flex gap-1" aria-hidden>
        {cards.map((c, k) => (
          <span key={k} className={cx("h-2 flex-1 rounded-full", picks[k] === null ? "bg-paper-3" : picks[k] === c.answer ? "bg-green" : "bg-red")} />
        ))}
      </div>
      <p className="mt-5 font-display text-xl font-extrabold leading-snug">{card.prompt}</p>
      {card.detail && <p className="mt-2 rounded-md bg-paper-2 px-3 py-2 font-code text-[0.9rem]">{card.detail}</p>}
      {card.steps && (
        <details className="mt-3 rounded-md border border-rule-strong px-3 py-2">
          <summary className="cursor-pointer font-semibold">Search steps for this one</summary>
          <ol className="mt-2 list-decimal pl-5 text-[0.95rem]">{card.steps.map((s) => <li key={s}>{s}</li>)}</ol>
        </details>
      )}
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {card.options.map((o, k) => (
          <button key={o} type="button" onClick={() => choose(k)} disabled={pick !== null} aria-pressed={pick === k} className={cx("btn justify-start text-left font-body font-semibold", pick === null ? "btn-quiet" : k === card.answer ? "border-green bg-green-tint" : pick === k ? "border-red bg-red-tint" : "btn-quiet opacity-60")}>
            {o}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {pick !== null && (
          <p className={cx("mt-4 rounded-md px-3 py-2", pick === card.answer ? "bg-green-tint" : "bg-red-tint")}>
            <strong>{pick === card.answer ? "Good call. " : `Expert pick: ${card.options[card.answer]}. `}</strong>
            {card.why}
          </p>
        )}
      </div>
      <div className="mt-4 flex justify-between gap-2">
        <button type="button" className="btn btn-quiet btn-sm" disabled={i === 0} onClick={() => setI(i - 1)}>Previous</button>
        {i < cards.length - 1 ? (
          <button type="button" className="btn btn-primary btn-sm" disabled={pick === null} onClick={() => setI(i + 1)}>Next card</button>
        ) : (
          answered === cards.length && <p className="font-semibold">Finished: {score} of {cards.length}.</p>
        )}
      </div>
    </div>
  );
}

const HUMAN_OR_AI: Card[] = [
  { prompt: "Sort 10,000 photos into folders by what's in them.", options: ["Good job for AI", "Human only", "Both: AI drafts, human checks"], answer: 0, why: "Pattern-matching at scale is a strength. Spot-check a few, but this is AI's lane." },
  { prompt: "Decide whether a student should be suspended.", options: ["Good job for AI", "Human only", "Both: AI drafts, human checks"], answer: 1, why: "High-stakes decisions about people need human judgment, context and accountability." },
  { prompt: "Write a first draft of a thank-you email to your coach.", options: ["Good job for AI", "Human only", "Both: AI drafts, human checks"], answer: 1, why: "A thank-you is personal; its value is that it came from you. AI could help with spelling at most." },
  { prompt: "Translate a museum sign for a visitor.", options: ["Good job for AI", "Human only", "Both: AI drafts, human checks"], answer: 0, why: "Quick translation is a solid AI use. For legal or medical text, a person should check." },
  { prompt: "Summarize a 40-page court ruling for a news story.", options: ["Good job for AI", "Human only", "Both: AI drafts, human checks"], answer: 2, why: "AI can draft a summary, but errors would mislead readers, so a person must verify against the ruling." },
  { prompt: "Know what happened in the news this morning (no search tool).", options: ["Good job for AI", "Human only", "Both: AI drafts, human checks"], answer: 1, why: "A model's knowledge stops at its training cutoff. Check a news source." },
  { prompt: "Suggest five practice questions for your chemistry test.", options: ["Good job for AI", "Human only", "Both: AI drafts, human checks"], answer: 2, why: "Great study use, but check the questions match your class and the answers are right." },
  { prompt: "Comfort a friend who just lost a pet.", options: ["Good job for AI", "Human only", "Both: AI drafts, human checks"], answer: 1, why: "Empathy comes from lived experience and relationship, which AI doesn't have." },
];

const TOOLS: Card[] = [
  { prompt: "Check 17 × 389 for your math homework.", options: ["Chatbot", "Calculator", "Search engine", "Image tool"], answer: 1, why: "Calculators are deterministic: exact every time." },
  { prompt: "Find three peer-reviewed sources on ocean plastics.", options: ["Chatbot", "Library database", "Translator", "Calculator"], answer: 1, why: "Databases only return sources that exist. Chatbots can invent them." },
  { prompt: "Brainstorm a name for your robotics team.", options: ["Chatbot", "Calculator", "Library database", "Nobody, just you"], answer: 0, why: "Brainstorming is a chatbot strength, and you pick the winner." },
  { prompt: "Understand a paragraph of a Spanish news article.", options: ["Translator", "Calculator", "Image tool", "Library database"], answer: 0, why: "A translator gives a fast gist. Double-check anything important." },
  { prompt: "Graph your science fair measurements.", options: ["Spreadsheet", "Chatbot", "Translator", "Image tool"], answer: 0, why: "A spreadsheet calculates and graphs your real numbers exactly." },
  { prompt: "Write your personal college essay.", options: ["Chatbot writes it", "You write it, then get feedback", "Translator", "Image tool"], answer: 1, why: "It's your story and your voice; use AI only for critique-only feedback, if allowed." },
  { prompt: "Make a mood board for your art project.", options: ["Image tool (labeled AI-made)", "Calculator", "Library database", "Translator"], answer: 0, why: "Image tools are great for exploring looks. Label AI-made images." },
  { prompt: "Find out if school is cancelled for snow today.", options: ["Chatbot", "School website or official alert", "Image tool", "Translator"], answer: 1, why: "Current, official facts come from the source, not from a model's training data." },
];

const CITATIONS: Card[] = [
  { prompt: "Citation 1 of 5", detail: "Carskadon, M. A. (2011). Sleep in adolescents: The perfect storm. Pediatric Clinics of North America, 58(3), 637-647.", options: ["Real", "Fabricated"], answer: 0, why: "This is a real, widely cited review. Searching the exact title finds it in PubMed and the journal.", steps: ["Search the exact title in quotes.", "Check the journal's site for volume 58, issue 3.", "Confirm the author studies sleep."] },
  { prompt: "Citation 2 of 5", detail: "Ramirez, L. (2021). Sleep and test scores in teens. Journal of Adolescent Learning, 14(2), 45-61.", options: ["Real", "Fabricated"], answer: 1, why: "No such article or journal turns up anywhere. Perfect format, no substance: a classic hallucination.", steps: ["Search the exact title in quotes: no results.", "Search the journal name: it doesn't exist.", "A real citation would appear in a library database."] },
  { prompt: "Citation 3 of 5", detail: "American Academy of Pediatrics. (2014). School start times for adolescents. Pediatrics, 134(3), 642-649.", options: ["Real", "Fabricated"], answer: 0, why: "This is a real policy statement recommending later school start times.", steps: ["Search the title plus 'Pediatrics 2014'.", "Find it on the journal's website.", "Check the year and volume match."] },
  { prompt: "Citation 4 of 5", detail: "Chen, D., & Okafor, T. (2022). Smartphone light and the teenage brain: A 10,000-student study. Nature Sleep Science, 3(1), 1-19.", options: ["Real", "Fabricated"], answer: 1, why: "There's no journal called Nature Sleep Science, and no trace of the study. Impressive numbers are a common hallucination tell.", steps: ["Search the journal name: not a real journal.", "Search the title in quotes: nothing.", "Big round numbers without a findable source are a red flag."] },
  { prompt: "Citation 5 of 5", detail: "Wolfson, A. R., & Carskadon, M. A. (1998). Sleep schedules and daytime functioning in adolescents. Child Development, 69(4), 875-887.", options: ["Real", "Fabricated"], answer: 0, why: "A real, classic study of high school students' sleep and grades.", steps: ["Search the exact title.", "Find it in Child Development, 1998.", "Confirm both authors."] },
];

export function HumanOrAi() {
  return <ScenarioDeck cards={HUMAN_OR_AI} title="Human or AI?" />;
}

export function ToolPicker() {
  const dispatch = useProgress((s) => s.dispatch);
  return <ScenarioDeck cards={TOOLS} title="Right tool" onDone={(score) => dispatch({ type: "flag", flag: "right-tool", value: score })} />;
}

export function CitationDetective() {
  const dispatch = useProgress((s) => s.dispatch);
  return (
    <ScenarioDeck
      cards={CITATIONS}
      title="Citation detective"
      onDone={(_score, picks) => {
        // both fabricated citations (cards 2 and 4) must be caught for the badge
        if (picks[1] === 1 && picks[3] === 1) dispatch({ type: "flag", flag: "fakes-found" });
      }}
    />
  );
}
