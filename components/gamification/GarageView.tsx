"use client";
// components/gamification/GarageView.tsx: the progress dashboard. Stage, odometer, streak, route map, module gauges,
// skills radar, Pit Stop reviews, badge wall, and export/import/reset. Everything reads local progress only.
import { useRef, useState } from "react";
import Link from "next/link";
import { useAccount } from "@/lib/progress/account";
import QRCode from "qrcode";
import { useProgress } from "@/lib/progress/store";
import { dueReviews, labsCompleted, MILES, modulePercent } from "@/lib/progress/rules";
import { SampleButton } from "@/components/site/SampleBar";
import { MODULES } from "@/content/catalog";
import { BADGES } from "@/content/badges";
import { ALL_LESSONS } from "@/content/lessons";
import { exportCode, importCode } from "@/lib/progress/export";
import { GarageBay } from "./GarageBay";
import { RouteMap } from "./RouteMap";
import { Gauge } from "./Gauge";
import { SkillsRadar } from "./SkillsRadar";
import { ContinueCard } from "./ContinueCard";
import { Sign } from "@/components/signs/Sign";
import { QuestionCard } from "@/components/lesson/QuestionCard";

/** The numbers come from the rules themselves, so this list can't fall behind them. */
const EARN: [string, number][] = [
  ["Finish a lesson", MILES.lessonDone],
  ["Get a question right on the first try", MILES.firstTryCorrect],
  ["Get it right on a retry", MILES.retryCorrect],
  ["Answer a quick review on time", MILES.pitStop],
  ["Reach the goal in a lab", MILES.labDone],
  ["Use a Toolkit tool (up to 3 a day)", MILES.toolUse],
  ["Pass the Road Test", MILES.roadTestPass],
  ["Pass The Drive", MILES.drivePass],
];

const TONES = { yellow: "yellow", blue: "blue", red: "red" } as const;

/** The list is fixed when the page opens, so a card stays put after you answer it and you can read why. */
function PitStops() {
  const p = useProgress((s) => s.progress);
  const dispatch = useProgress((s) => s.dispatch);
  const [due] = useState(() =>
    dueReviews(p, new Date()).flatMap((r) => {
      const lesson = ALL_LESSONS.find((l) => l.id === r.lessonId);
      const q = lesson?.check.find((x) => x.id === r.questionId);
      return q && lesson ? [{ q, lesson }] : [];
    }),
  );
  const answered = useRef(new Set<string>());
  if (due.length === 0) {
    return <p className="mt-4 rounded-md bg-paper-2 px-4 py-3">No reviews due right now. {p.review.length > 0 ? `${p.review.length} scheduled for later.` : "Missed questions will show up here."}</p>;
  }
  return (
    <div className="mt-5 grid gap-4 md:grid-cols-2">
      {due.map(({ q, lesson }, i) => (
        <div key={q.id}>
          <p className="mb-2 text-sm text-ink-soft">From Lesson {lesson.id}, {lesson.title}</p>
          <QuestionCard
            q={q}
            number={i + 1}
            onAttempt={(correct, revealed) => {
              if (answered.current.has(q.id)) return; // only the first try decides when it comes back
              answered.current.add(q.id);
              dispatch({ type: "review", questionId: q.id, correct: correct && !revealed });
            }}
          />
        </div>
      ))}
    </div>
  );
}

export function GarageView() {
  const p = useProgress((s) => s.progress);
  const sync = useAccount((s) => s.state);
  const hydrated = useProgress((s) => s.hydrated);
  const replace = useProgress((s) => s.replace);
  const reset = useProgress((s) => s.reset);
  const [code, setCode] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [importText, setImportText] = useState("");
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!hydrated) return (
    <div className="on-dark min-h-[min(44rem,calc(100svh-var(--header-h)))] bg-asphalt text-on-dark" aria-busy="true">
      <div className="container-road py-8 lg:py-10"><h1 className="text-[clamp(2.8rem,6.5vw,5rem)] font-black leading-[0.95]">My progress</h1><p className="mt-3 text-xl">Loading your miles...</p></div>
    </div>
  );

  const fresh = p.miles === 0 && Object.keys(p.lessons).length === 0;
  const earned = new Set(p.badges.map((b) => b.id));

  const makeCode = async () => {
    const c = exportCode(p);
    setCode(c);
    try {
      setQr(await QRCode.toDataURL(c, { margin: 1, width: 220, errorCorrectionLevel: "L" }));
    } catch {
      setQr(null); // very large progress may not fit in a QR; the text code still works
    }
  };
  const doImport = () => {
    const next = importCode(importText);
    if (!next) {
      setImportMsg("That code didn't check out. Make sure you copied the whole thing, starting with LTL1-.");
      return;
    }
    replace(next);
    setImportMsg("Progress imported. Welcome back.");
    setImportText("");
  };

  return (
    <>
    <GarageBay />
    <div className="container-road py-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rule bg-sign-white p-4">
        <div><h2 className="text-xl">Save across devices</h2><p>{sync === "ready" ? "Your progress is saved to your account." : sync === "saving" ? "Saving your progress…" : sync === "guest" ? "Optional. Keep using this browser or sign in to sync your progress." : sync === "loading" ? "Checking your save…" : "Open your account to finish setting up or resume your save."}</p></div>
        <Link href="/account/" className="btn btn-quiet">Account &amp; cloud save</Link>
      </div>
      {fresh && (
        <div className="rounded-lg border-2 border-ink bg-yellow-tint p-6">
          <h2 className="text-2xl">Nothing here yet. Let&apos;s get you on the road.</h2>
          <p className="mt-2 max-w-[60ch]">Finish Module 1 and pass its check to earn your Learner&apos;s Permit. Miles and badges keep a record of what you studied; they can&apos;t buy you a stage. Guest progress stays on this device.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/modules/under-the-hood/what-counts-as-ai/" className="btn btn-primary">Start Lesson 1.1</Link>
            <SampleButton />
          </div>
        </div>
      )}
      {!fresh && (
        <div className="max-w-xl">
          <ContinueCard />
        </div>
      )}

      <section className="mt-12" aria-labelledby="route-h">
        <h2 id="route-h" className="text-3xl">Route map</h2>
        <p className="mt-1 text-ink-soft">Each marker is a lesson. Green means finished; the car is your next stop.</p>
        <div className="mt-5"><RouteMap p={p} /></div>
      </section>

      <section className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]" aria-labelledby="gauges-h">
        <div>
          <h2 id="gauges-h" className="text-3xl">Progress in each module</h2>
          <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {MODULES.map((m) => (
              <li key={m.slug} className="rounded-lg border-2 border-rule-strong bg-sign-white p-3 text-center">
                <Gauge value={modulePercent(p, m.slug)} size={96} label={m.title} tone={TONES[m.color]} />
                <Link href={`/modules/${m.slug}/`} className="mt-1 block text-sm font-semibold">{m.title}</Link>
              </li>
            ))}
            <li className="rounded-lg border-2 border-rule-strong bg-sign-white p-3 text-center">
              <Gauge value={Math.round((labsCompleted(p) / 6) * 100)} size={96} label="Labs" />
              <Link href="/test-track/" className="mt-1 block text-sm font-semibold">Labs {labsCompleted(p)}/6</Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-3xl">Skills radar</h2>
          <div className="mt-5"><SkillsRadar p={p} /></div>
        </div>
      </section>

      <section id="pit-stop" className="mt-14" aria-labelledby="pit-h">
        <h2 id="pit-h" className="text-3xl">Quick reviews</h2>
        <p className="mt-1 max-w-[62ch] text-ink-soft">Questions you missed come back after 1, then 3, then 7 days. Spacing reviews out helps you remember. On-time reviews earn 30 miles.</p>
        <PitStops key={p.createdAt} />
      </section>

      <section className="mt-14" aria-labelledby="badges-h">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="badges-h" className="text-3xl">Badge wall</h2>
          <p className="text-ink-soft">{earned.size} of {BADGES.length} earned. Sign shape tells you the kind: diamond concept, rectangle tool, octagon ethics, shield lab, pennant streak.</p>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {BADGES.map((b) => {
            const got = earned.has(b.id);
            return (
              <li key={b.id} className="flex flex-col items-center rounded-lg border border-rule bg-sign-white p-3 text-center">
                <Sign shape={b.shape} lines={b.signText} gold={b.gold} locked={!got} size={84} label={`${b.name}${got ? "" : " (locked)"}`} />
                <p className="mt-2 font-display text-[0.95rem] font-extrabold leading-tight">{b.name}</p>
                <p className="mt-1 text-sm text-ink-soft">{got ? b.why : <Link href={b.href}>How to earn it</Link>}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-14 grid gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]" aria-labelledby="miles-h">
        <div>
          <h2 id="miles-h" className="scroll-mt-28 text-3xl">What earns miles</h2>
          <p className="mt-2 max-w-[48ch]">Miles count what you showed you know, not time on the page. Seeing an answer first earns nothing. Miles never unlock a license stage: only lessons, labs and tests do.</p>
        </div>
        <dl className="border-t-2 border-ink">
          {EARN.map(([what, miles]) => (
            <div key={what} className="flex justify-between gap-4 border-b border-rule py-2"><dt>{what}</dt><dd className="shrink-0 font-code font-bold">{miles} mi</dd></div>
          ))}
        </dl>
      </section>

      <section className="mt-14 grid gap-8 border-t border-rule pt-10 lg:grid-cols-2" aria-labelledby="move-h">
        <div>
          <h2 id="move-h" className="text-3xl">Move to another device</h2>
          <p className="mt-2 max-w-[56ch] text-ink-soft">You can transfer progress without an account. Make a code, then paste it into the Garage on another device. It contains only course progress.</p>
          <button type="button" onClick={makeCode} className="btn btn-secondary mt-4">Make my export code</button>
          {code && (
            <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto]">
              <label className="block">
                <span className="text-sm font-semibold">Your code (copy all of it)</span>
                <textarea readOnly className="field mt-1 font-code text-base sm:text-sm" value={code} onFocus={(e) => e.currentTarget.select()} />
                <button type="button" className="btn btn-quiet btn-sm mt-2" onClick={() => navigator.clipboard?.writeText(code)}>Copy code</button>
              </label>
              {qr && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qr} alt="QR code of your export code; scan it on another device" width={160} height={160} className="rounded-md border-2 border-ink" />
              )}
            </div>
          )}
          <label className="mt-6 block">
            <span className="text-sm font-semibold">Paste a code to import</span>
            <textarea className="field mt-1 font-code text-base sm:text-sm" value={importText} onChange={(e) => setImportText(e.target.value)} placeholder="LTL1-..." />
          </label>
          <button type="button" className="btn btn-primary btn-sm mt-2" onClick={doImport} disabled={!importText.trim()}>Import progress</button>
          {importMsg && <p className="mt-2" aria-live="polite">{importMsg}</p>}
        </div>
        <div>
          <h2 className="text-3xl">Start over</h2>
          <p className="mt-2 max-w-[56ch] text-ink-soft">Resetting clears all miles, badges and answers on this device. Make an export code first if you might want them back.</p>
          {!confirmReset ? (
            <button type="button" onClick={() => setConfirmReset(true)} className="btn btn-quiet mt-4">Reset progress</button>
          ) : (
            <div className="mt-4 rounded-md border-2 border-red bg-red-tint p-4" role="alert">
              <p className="font-semibold">Erase all progress on this device? This can&apos;t be undone.</p>
              <div className="mt-3 flex gap-2">
                <button type="button" className="btn btn-sm bg-red text-sign-white hover:bg-asphalt" onClick={() => { reset(); setConfirmReset(false); }}>Yes, erase it</button>
                <button type="button" className="btn btn-quiet btn-sm" onClick={() => setConfirmReset(false)}>Keep my progress</button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
    </>
  );
}
