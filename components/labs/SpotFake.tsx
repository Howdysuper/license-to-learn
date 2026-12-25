"use client";
// components/labs/SpotFake.tsx: Lab L4 "Real or Rendered?" (and the Lesson 3.5 preview). The evidence stays hidden
// until the student picks a way to check, so the habit being practiced is checking, not guessing from the picture.
import { useState } from "react";
import { ANSWERS, CHECKS, POSTS, type Answer, type CheckId, type Post } from "@/content/posts";
import { useProgress } from "@/lib/progress/store";
import { LabShell } from "./LabShell";
import { PostArt } from "./PostArt";
import { cx } from "@/lib/site";

type Turn = { checks: CheckId[]; answer: Answer | null };
type Summary = { right: number; firstCheck: number };

const PASS = 8; // always giving the same answer gets 4
const nameOf = (a: Answer) => ANSWERS.find((x) => x.id === a)!.label;

function summarize(posts: Post[], turns: Turn[]): Summary {
  return {
    right: turns.filter((t, k) => t.answer === posts[k].answer).length,
    firstCheck: turns.filter((t, k) => t.answer && posts[k].settles.includes(t.checks[0])).length,
  };
}

function Deck({ posts, onFinish }: { posts: Post[]; onFinish?: (s: Summary) => void }) {
  const [i, setI] = useState(0);
  const [turns, setTurns] = useState<Turn[]>(posts.map(() => ({ checks: [], answer: null })));
  const post = posts[i];
  const turn = turns[i];
  const { right, firstCheck } = summarize(posts, turns);
  const done = turns.every((t) => t.answer);

  const change = (next: Turn) => {
    const all = turns.map((t, k) => (k === i ? next : t));
    setTurns(all);
    if (next.answer && all.every((t) => t.answer)) onFinish?.(summarize(posts, all));
  };

  return (
    <div className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-5">
      <p className="flex justify-between text-sm font-semibold"><span>Post {i + 1} of {posts.length}</span><span className="font-code">{right} right</span></p>
      <article className="mt-3 grid gap-4 rounded-md border-2 border-rule-strong bg-paper p-4 md:grid-cols-2" aria-label={`${post.kind} from ${post.handle}`}>
        <PostArt id={post.id} kind={post.kind} />
        <div>
          <p className="flex flex-wrap items-center gap-2 text-sm"><span className="chip">{post.kind}</span><span className="font-code">{post.handle}</span></p>
          <p className="mt-3 text-lg">{post.content}</p>
        </div>
      </article>

      <p className="mt-5 font-display text-lg font-extrabold">1. How will you check it?</p>
            <p className="mt-1 text-sm text-ink-soft">The picture is a drawing that stands for the post. Each check tells you what it would turn up on the real one.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {CHECKS.map((c) => (
          <button key={c.id} type="button" disabled={turn.checks.includes(c.id) || !!turn.answer} aria-pressed={turn.checks.includes(c.id)} onClick={() => change({ ...turn, checks: [...turn.checks, c.id] })} className={cx("btn btn-sm", turn.checks.includes(c.id) ? "btn-secondary bg-ink text-paper" : "btn-quiet")}>{c.label}</button>
        ))}
      </div>
      <ul className="mt-3 grid gap-2" aria-live="polite">
        {turn.checks.map((id) => (
          <li key={id} className="animate-rise rounded-md bg-paper-2 px-3 py-2"><strong>{CHECKS.find((c) => c.id === id)!.label}:</strong> {post.finds[id]}</li>
        ))}
      </ul>

      <p className="mt-5 font-display text-lg font-extrabold">2. What is it?</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {ANSWERS.map((a) => (
          <button key={a.id} type="button" disabled={!turn.checks.length || !!turn.answer} aria-pressed={turn.answer === a.id} onClick={() => change({ ...turn, answer: a.id })} className={cx("btn", !turn.answer ? "btn-secondary" : a.id === post.answer ? "border-green bg-green-tint" : turn.answer === a.id ? "border-red bg-red-tint" : "btn-quiet opacity-60")}>{a.label}</button>
        ))}
      </div>
      {!turn.checks.length && <p className="mt-2 text-sm text-ink-soft">Pick at least one check first.</p>}

      <div aria-live="polite">
        {turn.answer && (
          <div className="animate-rise mt-4 grid gap-2 md:grid-cols-2">
            <p className={cx("rounded-md p-3", turn.answer === post.answer ? "bg-green-tint" : "bg-red-tint")}><strong className="block">{turn.answer === post.answer ? "Right" : "Not this time"}: {nameOf(post.answer).toLowerCase()}</strong>{post.why}</p>
            <p className="rounded-md bg-yellow-tint p-3"><strong className="block">{post.settles.includes(turn.checks[0]) ? "Your first check settled it" : "What would have settled it"}</strong>{CHECKS.find((c) => c.id === post.settles[0])!.label}: {post.finds[post.settles[0]]}</p>
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <button type="button" className="btn btn-quiet btn-sm" disabled={i === 0} onClick={() => setI(i - 1)}>Previous</button>
        {i < posts.length - 1 ? <button type="button" className="btn btn-primary btn-sm" disabled={!turn.answer} onClick={() => setI(i + 1)}>Next post</button> : done && <p className="font-semibold">{right} of {posts.length} right. Your first check settled {firstCheck} of them.</p>}
      </div>
    </div>
  );
}

export function SpotFakeMini() {
  return <Deck posts={POSTS.filter((p) => ["flood", "singer", "spider", "coach"].includes(p.id))} />;
}

export function SpotFakeLab() {
  const dispatch = useProgress((s) => s.dispatch);
  const [result, setResult] = useState<Summary | null>(null);
  const [guideRead, setGuideRead] = useState(false);
  const [round, setRound] = useState(0);
  const enough = result !== null && result.right >= PASS;
  const tally = CHECKS.map((c) => ({ ...c, n: POSTS.filter((p) => p.settles.includes(c.id)).length })).sort((a, b) => b.n - a.n);
  const complete = () => {
    setGuideRead(true);
    if (enough) dispatch({ type: "lab", labId: "spot-the-fake", score: Math.round((result.right / POSTS.length) * 100), goalReached: true });
  };
  return (
    <LabShell
      id="spot-the-fake"
      step={result === null ? 1 : guideRead ? 4 : 3}
      steps={["Look at the post", "Choose a check", "Judge all 12 posts", "See which checks worked"]}
      privacy="All 12 posts are made-up scenarios, and the pictures are drawings. No real people or real posts are shown."
      reflection="Which post fooled you, and which check would have caught it?"
      explain={
        <>
          <p>Four of these posts were <strong>real but misleading</strong>: an old photo, a cut-off quote, a tiny study, the wrong crowd. No AI was needed. Asking only &ldquo;is it AI?&rdquo; would have missed all four.</p>
          <p>Zooming in never settled a single post. What did was <strong>provenance</strong> (where it came from), <strong>lateral reading</strong> (what others report) and <strong>Content Credentials</strong> when the file had them. Those checks keep working however good the fakes get.</p>
        </>
      }
    >
      <Deck key={round} posts={POSTS} onFinish={setResult} />
      {result && (
        <section className="mt-6 rounded-lg border-2 border-ink bg-yellow-tint p-5" aria-labelledby="guide-h">
          <h2 id="guide-h" className="text-2xl">Which checks settled the 12 posts?</h2>
          <ul className="mt-4 grid gap-2">
            {tally.map((t) => (
              <li key={t.id} className="grid items-center gap-x-3 sm:grid-cols-[17rem_1fr_4rem]">
                <span className="font-semibold">{t.label}</span>
                <span className="h-4 overflow-hidden rounded-sm bg-paper-3" aria-hidden><span className="block h-full origin-left bg-green" style={{ transform: `scaleX(${t.n / POSTS.length})` }} /></span>
                <span className="font-code text-sm">{t.n} of 12</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 max-w-[62ch]">Pause when a post is built to shock you, then check in that order. And never accuse a person because of an AI detector or a writing style.</p>
          {enough ? (
            <button type="button" className="btn btn-primary mt-4" onClick={complete} disabled={guideRead}>{guideRead ? "Lab complete" : "Got it, finish the lab"}</button>
          ) : (
            <>
              <p className="mt-4 font-semibold">You got {result.right} right. You need {PASS} of 12 to finish the lab.</p>
              <button type="button" className="btn btn-primary mt-3" onClick={() => { setResult(null); setRound(round + 1); }}>Try the posts again</button>
            </>
          )}
        </section>
      )}
    </LabShell>
  );
}
