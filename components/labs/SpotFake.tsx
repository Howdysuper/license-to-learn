"use client";
// components/labs/SpotFake.tsx: Lab L4 "Real or Rendered?" (and the Lesson 3.5 preview). Twelve made-up posts:
// guess real or AI-generated, then see the clues, why each clue has limits, and the check that actually settles it.
import { useState } from "react";
import { useProgress } from "@/lib/progress/store";
import { LabShell } from "./LabShell";
import { cx } from "@/lib/site";

type Round = {
  kind: "Photo post" | "Text" | "Video clip" | "Voice message" | "Screenshot";
  handle: string;
  content: string;
  meta: string;
  answer: "real" | "ai";
  clue: string;
  limit: string;
  check: string;
};

// All rounds are scenarios written by the team; no real people or real posts are shown.
const ROUNDS: Round[] = [
  { kind: "Photo post", handle: "@citywx_updates", content: "Photo of the downtown library steps under three feet of floodwater, captioned \"Happening NOW.\"", meta: "Posted 14 minutes ago. Reverse image search: an identical photo from 2019, captioned as a different city.", answer: "real", clue: "The photo is a real photo, just old and from somewhere else.", limit: "Nothing in the pixels looks wrong, because nothing is wrong with the pixels. Clue-spotting can't catch real photos used out of context.", check: "Reverse image search found the original date and place." },
  { kind: "Photo post", handle: "@artsy.daily", content: "A golden retriever wearing a tiny graduation cap, holding a diploma in its mouth, soft studio light.", meta: "Content Credentials attached: \"Created with a generative AI tool.\"", answer: "ai", clue: "The file's Content Credentials say it was made with a generative tool.", limit: "Most images have no credentials yet, so a missing label proves nothing either way.", check: "Read the Content Credentials (when present) instead of guessing." },
  { kind: "Text", handle: "Class discussion board", content: "\"In conclusion, the Industrial Revolution was a multifaceted period of transformative change that fundamentally reshaped society in myriad ways.\"", meta: "Posted by a classmate. No other context.", answer: "ai", clue: "Vague, padded phrasing with no specific facts is common in AI text.", limit: "Plenty of humans write like this too, and AI detectors are unreliable and can wrongly flag real students. Never accuse someone based on style.", check: "Only the author can tell you; ask about their process, not their style." },
  { kind: "Video clip", handle: "@breakingclips247", content: "A famous singer appears to announce they're quitting music, speaking straight to camera. Their lips drift slightly out of sync.", meta: "Account created last week. No major outlet reports the announcement.", answer: "ai", clue: "Lip-sync drift and a brand-new account are warning signs.", limit: "Newer deepfakes sync well, and real videos can lag on a slow connection.", check: "Lateral reading: an announcement this big would be reported by the singer's official channels and the news." },
  { kind: "Photo post", handle: "@nature_journal_photos", content: "A close-up of a jumping spider with huge glossy eyes and blue iridescent scales.", meta: "Photographer's portfolio has the RAW file series from the same shoot.", answer: "real", clue: "It looks almost too perfect, which fools many people into calling it AI.", limit: "Macro photography often looks unreal. \"Too perfect\" is not evidence.", check: "Provenance: the photographer has the original series and camera data." },
  { kind: "Voice message", handle: "Forwarded voicemail", content: "A voice that sounds exactly like a principal says school is cancelled tomorrow and to tell everyone.", meta: "No announcement on the school website or official alert system.", answer: "ai", clue: "Voice cloning needs only a short sample of someone's voice.", limit: "You can't hear the difference reliably, especially on a phone.", check: "Check the official source (school website, alert system) before sharing." },
  { kind: "Screenshot", handle: "Group chat", content: "A screenshot of a news headline: \"Scientists confirm chocolate cures the common cold.\"", meta: "Searching the headline finds no article on the outlet's website.", answer: "ai", clue: "The headline is shocking and too good to be true.", limit: "Screenshots are trivial to fake without any AI at all, and the format looks real.", check: "Search the outlet's own site for the article." },
  { kind: "Photo post", handle: "@historypics", content: "A black-and-white photo of workers eating lunch on a steel beam high above a city.", meta: "Archive record and photographer credit exist; widely documented since the 1930s.", answer: "real", clue: "Some people assume it's edited because it looks staged.", limit: "Old photos can be staged and still real photos. Real vs AI is a different question from true vs posed.", check: "Archive records and the documented history of the image." },
  { kind: "Photo post", handle: "@newsfast_world", content: "A world leader shaking hands with an astronaut on the moon. One astronaut glove has six fingers.", meta: "No outlet reports the event.", answer: "ai", clue: "Extra fingers are a classic image-generator mistake.", limit: "Generators have mostly fixed hands, so absence of weird hands means little now.", check: "Lateral reading: a moon handshake would be the biggest news story in the world." },
  { kind: "Text", handle: "Product review", content: "\"Great headphones! I use them for school and the battery lasts all week. The left ear cushion squeaks a little, which annoys me in quiet rooms.\"", meta: "Reviewer has 3 years of varied reviews.", answer: "real", clue: "Specific, slightly negative details and a long review history.", limit: "AI can be prompted to add fake specific details and complaints too.", check: "Look at the reviewer's history and whether the store verifies purchases." },
  { kind: "Photo post", handle: "@protest_watch", content: "A crowd photo at a rally where several faces in the background look smudged and the sign text is gibberish.", meta: "First posted by an account that posts only AI art; caption later removed.", answer: "ai", clue: "Garbled sign text and smeared background faces.", limit: "Low-quality compression and motion blur can do similar things to real photos.", check: "Trace the first poster: the account history revealed the source." },
  { kind: "Video clip", handle: "@localnews_official", content: "A news segment about a school robotics team winning a state competition.", meta: "Same clip on the station's verified website and the school's page.", answer: "real", clue: "Ordinary story, posted by the verified station.", limit: "Verified accounts can be hacked, and they can still make mistakes.", check: "It matches across the station's site and the school's own page." },
];

function Deck({ rounds, onFinish }: { rounds: Round[]; onFinish?: (score: number) => void }) {
  const [i, setI] = useState(0);
  const [guesses, setGuesses] = useState<("real" | "ai" | null)[]>(rounds.map(() => null));
  const r = rounds[i];
  const g = guesses[i];
  const score = guesses.filter((x, k) => x === rounds[k].answer).length;
  const done = guesses.every(Boolean);

  const guess = (v: "real" | "ai") => {
    if (g) return;
    const next = guesses.map((x, k) => (k === i ? v : x));
    setGuesses(next);
    if (next.every(Boolean)) onFinish?.(next.filter((x, k) => x === rounds[k].answer).length);
  };

  return (
    <div className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-5">
      <div className="flex justify-between text-sm font-semibold"><span>Round {i + 1} of {rounds.length}</span><span className="font-code">Score {score}</span></div>
      <article className="mt-4 rounded-md border-2 border-rule-strong bg-paper p-4" aria-label={`${r.kind} from ${r.handle}`}>
        <p className="flex flex-wrap items-center gap-2 text-sm"><span className="chip">{r.kind}</span><span className="font-code">{r.handle}</span></p>
        <p className="mt-3 text-lg">{r.content}</p>
        <p className="mt-3 rounded-sm bg-paper-2 px-3 py-2 text-[0.95rem]"><strong>What you can check:</strong> {r.meta}</p>
      </article>
      <div className="mt-4 flex flex-wrap gap-2">
        {(["real", "ai"] as const).map((v) => (
          <button key={v} type="button" disabled={!!g} aria-pressed={g === v} onClick={() => guess(v)} className={cx("btn", !g ? "btn-secondary" : v === r.answer ? "border-green bg-green-tint" : g === v ? "border-red bg-red-tint" : "btn-quiet opacity-60")}>
            {v === "real" ? "Real" : "AI-generated or fake"}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {g && (
          <div className="animate-rise mt-4 grid gap-2 sm:grid-cols-3">
            <p className="rounded-md bg-paper-2 p-3"><strong className="block">{g === r.answer ? "Correct" : `It was ${r.answer === "real" ? "real" : "AI or fake"}`}</strong>{r.clue}</p>
            <p className="rounded-md bg-yellow-tint p-3"><strong className="block">Limit of that clue</strong>{r.limit}</p>
            <p className="rounded-md bg-green-tint p-3"><strong className="block">What settled it</strong>{r.check}</p>
          </div>
        )}
      </div>
      <div className="mt-4 flex justify-between">
        <button type="button" className="btn btn-quiet btn-sm" disabled={i === 0} onClick={() => setI(i - 1)}>Previous</button>
        {i < rounds.length - 1 ? <button type="button" className="btn btn-primary btn-sm" disabled={!g} onClick={() => setI(i + 1)}>Next round</button> : done && <p className="font-semibold">Final score: {score} of {rounds.length}</p>}
      </div>
    </div>
  );
}

export function SpotFakeMini() {
  return <Deck rounds={[ROUNDS[0], ROUNDS[3], ROUNDS[4], ROUNDS[8]]} />;
}

export function SpotFakeLab() {
  const dispatch = useProgress((s) => s.dispatch);
  const [score, setScore] = useState<number | null>(null);
  const [guideRead, setGuideRead] = useState(false);
  const finish = (sc: number) => setScore(sc);
  const complete = () => {
    setGuideRead(true);
    if (score !== null) dispatch({ type: "lab", labId: "spot-the-fake", score: Math.round((score / ROUNDS.length) * 100), goalReached: true });
  };
  return (
    <LabShell
      id="spot-the-fake"
      step={score === null ? 1 : guideRead ? 3 : 2}
      steps={["Read the post", "Guess: real or AI?", "Read the clue guide", "Badge: Reality Check"]}
      privacy="All 12 posts are scenarios written by the team. No real people or real posts are shown."
      reflection="Which round fooled you, and what check would have caught it?"
      explain={
        <>
          <p>If some rounds fooled you, that&apos;s the point: <strong>visual clues are unreliable</strong>, and they get less reliable as generators improve.</p>
          <p>What settled every round wasn&apos;t a pixel. It was <strong>provenance</strong> (where it came from), <strong>lateral reading</strong> (what other sources say) and <strong>Content Credentials</strong> when present. Those checks keep working no matter how good the fakes get.</p>
        </>
      }
    >
      <Deck rounds={ROUNDS} onFinish={finish} />
      {score !== null && (
        <section className="mt-6 rounded-lg border-2 border-ink bg-yellow-tint p-5" aria-labelledby="guide-h">
          <h2 id="guide-h" className="text-2xl">Clue guide: what actually works</h2>
          <ol className="mt-3 grid list-decimal gap-1 pl-5">
            <li><strong>Pause</strong> when content is built to shock or rush you.</li>
            <li><strong>Read laterally</strong>: what do trusted outlets and official sources say?</li>
            <li><strong>Trace the source</strong>: who posted it first, and what else do they post?</li>
            <li><strong>Reverse image search</strong> to find older copies and original context.</li>
            <li><strong>Check Content Credentials</strong> when present; a missing label proves nothing.</li>
            <li><strong>Treat visual clues as hints</strong>, never as proof, and never accuse a person based on an AI detector.</li>
          </ol>
          <button type="button" className="btn btn-primary mt-4" onClick={complete} disabled={guideRead}>{guideRead ? "Guide read" : "I've read the guide"}</button>
        </section>
      )}
    </LabShell>
  );
}
