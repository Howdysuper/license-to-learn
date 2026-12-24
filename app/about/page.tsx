// app/about/page.tsx: About and process: mission, the research behind the site, how it was designed and built,
// what was wrong with the first version, and how AI was used. No names or roles.
import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/site/PageHead";
import { Inline } from "@/components/ui/Rich";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "About and process", description: "Why License to Learn exists, the research behind it, how it was designed and built, and how AI was used." };

const PROCESS = [
  { when: "Research", what: "Read the 2027-28 Webmaster rules and recent studies of how teens use AI. Chose one idea, driver's ed, so that miles and signs stand for something." },
  { when: "Learning design", what: "Matched every lesson to the AILit framework, the UNESCO competency levels and the AI4K12 Five Big Ideas. Built in retrieval practice, spaced Pit Stop reviews and a mixed Road Test." },
  { when: "Visual system", what: "Road signs, where shape carries meaning. Overpass, an open typeface inspired by U.S. highway lettering. Colors checked for WCAG 2.2 AA contrast. The home page is one 3D drive from dawn to night, built from our own shapes, with still pictures for anyone who prefers less motion." },
  { when: "Build", what: "A static Next.js site with no server, database or login. Progress stays on the student's device, and the labs run real models in the browser." },
  { when: "Break it and rebuild it", what: "A review of the first version found real problems, so we rebuilt the parts that failed. They are listed below." },
  { when: "Testing", what: "Automatic tests cover the questions, the license rules, all six labs, the citation formats and The Drive. Tests with student users come next, and the results will be posted here." },
];

const FIXED = [
  { was: "The right answer was B in 39 of the 42 test questions.", now: "Anyone could pass by always picking B. We rewrote all 102 questions, shuffled the choices and added a test that fails if guessing tricks work." },
  { was: "You could earn a license without learning much.", now: "Miles alone don't count anymore. You need the lessons, the labs, the Road Test and a pass on The Drive." },
  { was: "The \"break it\" step in Lab L1 barely hurt the model.", now: "A careless helper now mislabels 18 of 20 pictures, and accuracy drops every time we test it." },
  { was: "Our Prompt Gym passed a prompt that asked the AI to write a whole essay.", now: "It now fails any prompt that asks for finished work, checked with 12 good and 12 bad prompts." },
];

export default function AboutPage() {
  return (
    <>
    <PageHead scene="start" small crumbs={[{ href: "/", label: "Home" }, { label: "About" }]} title="Most teens already drive AI. Here is the driver&apos;s ed." lead="License to Learn teaches how AI works, how to use it to learn more (not less), and the rules of the road, then lets students prove it." />
    <div className="container-road py-12">
      <section className="grid gap-10 lg:grid-cols-2" aria-labelledby="research-h">
        <div>
          <h2 id="research-h" className="text-3xl">The research behind it</h2>
          <div className="prose-road mt-4 text-lg">
            <p><Inline text="In a late 2025 survey, 54% of U.S. teens said they had used chatbots for schoolwork, and about 1 in 10 said they do all or most of their schoolwork with chatbot help {{pew-2026}}." /></p>
            <p><Inline text="The OECD describes a paradox: AI can improve the work students hand in without improving what they learn {{oecd-2026}}. In one experiment, students who practiced with plain GPT-4 did 48% better in practice and 17% worse on the exam {{bastani-2025}}. Researchers also separate using AI to get answers from using AI for help without the answer {{csm-2026}}. Module 2 is built on that difference." /></p>
            <p><Inline text="A meta-analysis found small positive effects of gamification on learning, and that a story around the game elements helped shape behavior {{sailer-2020}}. That's why there is one story, driver's ed. We were not the first to compare the two: a New York Times article did in February 2026 {{nyt-2026}}. Miles reward correct first tries, labs and spaced reviews, not time spent clicking. There is no leaderboard." /></p>
          </div>
        </div>
        <div>
          <h2 className="text-3xl">Design principles</h2>
          <ul className="prose-road mt-4 list-disc text-lg">
            <li><strong>No login, ever.</strong> Every lesson, lab and the dashboard work without an account.</li>
            <li><strong>Private by default.</strong> No analytics, no uploads; progress stays on the device.</li>
            <li><strong>Real, not illustrative.</strong> Labs train and break real models in the browser.</li>
            <li><strong>Honest about limits.</strong> The Next-Word Engine says it is a toy model; the lab on fakes shows that looking for glitches fails.</li>
            <li><strong>Works for everyone.</strong> Target WCAG 2.2 AA. See the <Link href="/accessibility/">accessibility statement</Link>.</li>
          </ul>
        </div>
      </section>

      <section className="mt-14" aria-labelledby="process-h">
        <h2 id="process-h" className="text-3xl">How we built it</h2>
        <ol className="mt-6 grid gap-0 border-l-4 border-dashed border-ink">
          {PROCESS.map((s, i) => (
            <li key={s.when} className="relative pb-8 pl-8">
              <span className="absolute -left-[0.875rem] top-0 grid h-6 w-6 place-items-center rounded-full bg-yellow font-code text-xs font-bold text-asphalt ring-2 ring-ink">{i + 1}</span>
              <h3 className="text-xl">{s.when}</h3>
              <p className="mt-1 max-w-[70ch]">{s.what}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-6" aria-labelledby="fixed-h">
        <h2 id="fixed-h" className="text-3xl">What was wrong, and what we did</h2>
        <dl className="mt-5 grid gap-x-10 gap-y-6 md:grid-cols-2">
          {FIXED.map((f) => (
            <div key={f.was} className="border-t-2 border-ink pt-3"><dt className="font-display text-lg font-extrabold">{f.was}</dt><dd className="mt-1 max-w-[60ch]">{f.now}</dd></div>
          ))}
        </dl>
      </section>

      <section className="mt-14 rounded-lg border-2 border-ink bg-yellow-tint p-6" aria-labelledby="ai-h">
        <h2 id="ai-h" className="text-2xl">How we used AI</h2>
        <p className="mt-2 max-w-[70ch] text-lg">This event allows generative AI if you disclose it, so here is ours. An AI coding assistant (Claude) wrote most of the code and drafted the lessons, questions and lab data from the team&apos;s plan. Some of what it wrote was wrong, including every problem in the list above. The full account is in our <Link href="/references/#ai-reflection">Resources and AI Reflection</Link>.</p>
      </section>

      <p className="mt-10 text-ink-soft">{SITE.teamId}. TSA rules ask teams not to publish names or schools, so you won&apos;t find any here.</p>
    </div>
    </>
  );
}
