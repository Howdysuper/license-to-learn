// app/about/page.tsx: About and process: mission, the research behind the site, how it was designed and built,
// and the team by role only (no names, per TSA rules).
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/lesson/Breadcrumb";
import { Inline } from "@/components/ui/Rich";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "About and process", description: "Why License to Learn exists, the research behind it, how it was designed and built, and how AI was used." };

const PROCESS = [
  { when: "Research", what: "Studied the 2027-28 Webmaster rules, past national finalists and this year's rival AI portals. Chose a single concept, driver's ed, so the gamification means something." },
  { when: "Learning design", what: "Mapped every lesson to the AILit framework, UNESCO competency levels and the AI4K12 Five Big Ideas. Built in retrieval practice, spaced Pit Stop reviews and a mixed Road Test." },
  { when: "Visual system", what: "Road-sign language where shape carries meaning; Overpass, an open typeface inspired by U.S. highway lettering; a palette checked for WCAG 2.2 AA contrast." },
  { when: "Build", what: "A static Next.js site: no server, no database, no login. Progress lives on the student's device. Labs run real models in the browser." },
  { when: "Testing", what: "Unit tests cover the miles, stage and badge rules, the Policy Decoder table, the citation formats and the lab algorithms. Student user-testing rounds are planned for January, February and April; results will be posted here." },
];

const ROLES = [
  ["Project lead", "Schedule, submissions, References page, AI log"],
  ["Design lead", "Brand, road-sign badges, user testing sessions"],
  ["Front-end lead", "Site structure, components, progress engine, performance"],
  ["Labs engineer", "In-browser models: transfer learning, n-gram, bias lab"],
  ["Content lead", "Lessons, research citations, Road Test, educator materials"],
  ["QA and accessibility", "Test plans, browser checks, accessibility audits"],
];

export default function AboutPage() {
  return (
    <div className="container-road py-10">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "About" }]} />
      <h1 className="mt-6 max-w-[16ch] text-[clamp(2.8rem,6.5vw,5rem)] font-black leading-[0.95]">Students are already driving AI. Nobody gave them driver&apos;s ed.</h1>
      <p className="mt-6 max-w-[62ch] text-xl">License to Learn teaches how AI works, how to use it to learn more (not less), and the rules of the road, then lets students prove it.</p>

      <section className="mt-14 grid gap-10 lg:grid-cols-2" aria-labelledby="research-h">
        <div>
          <h2 id="research-h" className="text-3xl">The research behind it</h2>
          <div className="prose-road mt-4 text-lg">
            <p><Inline text="In a 2025 survey, 54% of U.S. teens said they had used chatbots for schoolwork, and about 1 in 10 said they do all or most of their schoolwork with chatbot help {{pew-2026}}." /></p>
            <p><Inline text="The OECD describes an **AI learning paradox**: general-purpose AI can improve task performance while reducing learning {{oecd-2026}}. Researchers also separate using AI to get answers from using AI for help without the answer {{csm-2026}}. Module 2 is built on that difference." /></p>
            <p><Inline text="A meta-analysis found small positive effects of gamification on learning, and that a story around the game elements helped shape behavior {{sailer-2020}}. That's why there is one story, driver's ed. Miles reward correct first tries, labs and spaced reviews, never time spent clicking, and why there is no leaderboard." /></p>
          </div>
        </div>
        <div>
          <h2 className="text-3xl">Design principles</h2>
          <ul className="prose-road mt-4 list-disc text-lg">
            <li><strong>No login, ever.</strong> Every lesson, lab and the dashboard work without an account.</li>
            <li><strong>Private by default.</strong> No analytics, no uploads; progress stays on the device.</li>
            <li><strong>Real, not illustrative.</strong> Labs train and break real models in the browser.</li>
            <li><strong>Honest about limits.</strong> The Next-Word Engine says it is a toy model; the deepfake lab teaches that clue-spotting fails.</li>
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

      <section className="mt-6 rounded-lg border-2 border-ink bg-yellow-tint p-6" aria-labelledby="ai-h">
        <h2 id="ai-h" className="text-2xl">How we used AI (practicing what we teach)</h2>
        <p className="mt-2 max-w-[70ch] text-lg">Generative AI is permitted in this event with disclosure, and our site is about using it honestly, so here is ours: an AI coding assistant (Claude) wrote much of the code and drafted lesson text from the team&apos;s research and design plan. Our rule is that AI assists while people decide: the team reviews, tests and edits everything, and checks every statistic against its source before submission. The full account is in our <Link href="/references/#ai-reflection">Resources and AI Reflection</Link>.</p>
      </section>

      <section className="mt-14" aria-labelledby="team-h">
        <h2 id="team-h" className="text-3xl">The team</h2>
        <p className="mt-2 text-ink-soft">{SITE.teamId}. Listed by role only, following TSA rules.</p>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ROLES.map(([r, d]) => (
            <div key={r} className="rounded-lg border border-rule bg-sign-white p-4"><dt className="font-display text-lg font-extrabold">{r}</dt><dd className="mt-1 text-ink-soft">{d}</dd></div>
          ))}
        </dl>
      </section>
    </div>
  );
}
