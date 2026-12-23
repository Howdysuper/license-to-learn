// app/page.tsx: Home. Explains the site in five seconds and lets visitors try a real model above the fold.
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LABS, MODULES, lessonHref, lessonsIn } from "@/content/catalog";
import { NextWordEngine } from "@/components/labs/NextWordEngine";
import { RoadStrip } from "@/components/site/RoadStrip";
import { ContinueCard } from "@/components/gamification/ContinueCard";
import { LicenseCard } from "@/components/gamification/LicenseCard";
import { ExamGuess } from "@/components/widgets/ExamGuess";
import { ModuleSign, Sign } from "@/components/signs/Sign";
import { Inline } from "@/components/ui/Rich";

const LEARN: Record<string, string[]> = {
  "under-the-hood": ["What counts as AI, and what doesn't", "How data and training shape a model", "Why chatbots sound sure when they're wrong"],
  "behind-the-wheel": ["Think first, then AI", "Prompts that coach instead of cheat", "Fact-checking and choosing the right tool"],
  "rules-of-the-road": ["Class AI policies, disclosure and citation", "Bias, privacy and deepfakes", "Your say in how AI should be used"],
};

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="on-dark bg-asphalt text-on-dark" aria-labelledby="hero-title">
        <div className="container-road grid items-center gap-10 py-14 md:py-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <div>
            <h1 id="hero-title" className="text-[clamp(2.8rem,5.4vw,5rem)] font-black leading-[0.95] text-on-dark">
              AI is a powerful car. <span className="text-yellow">Learn to drive it.</span>
            </h1>
            <p className="mt-6 max-w-[34ch] text-xl text-on-dark-soft">
              AI driver&apos;s ed for high school: learn how it works, use it to learn more, then earn your license.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={lessonHref("1.1")} className="btn btn-yellow">
                Get your permit <ArrowRight size={18} aria-hidden />
              </Link>
              <Link href="/test-track/" className="btn btn-ghost-dark">Try a lab</Link>
            </div>
            <div className="mt-8 max-w-md">
              <ContinueCard onDark />
            </div>
          </div>
          <div>
            <p className="mb-3 text-on-dark-soft">
              Try it now: a real (tiny) language model guessing the next word. Press predict, or pick a word.
            </p>
            <NextWordEngine variant="hero" />
          </div>
        </div>
        <RoadStrip label="A student-driver car on a road with moving lane lines" />
      </section>

      {/* Why this matters */}
      <section className="container-road py-[var(--space-3xl)]" aria-labelledby="why-title">
        <h2 id="why-title" className="max-w-[20ch] text-[clamp(2.2rem,5vw,4rem)]">More than half of teens have used chatbots for schoolwork. Here is the driver&apos;s ed.</h2>
        <div className="mt-10 grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="min-w-0 text-lg">
            <p className="font-display text-[clamp(5rem,14vw,9rem)] font-black leading-[0.85] tabular-nums">54%</p>
            <p className="mt-4 max-w-[52ch] text-xl">
              <Inline text="of U.S. teens have used chatbots for schoolwork {{pew-2026}}. About 1 in 10 do all or most of their schoolwork with chatbot help." />
            </p>
            <p className="mt-6 max-w-[56ch]">
              <Inline text="In 2026 a New York Times headline called AI literacy the new drivers' ed {{nyt-2026}}. This course is free, and it ends with a real test." />
            </p>
            <p className="mt-4 max-w-[56ch]">Does AI help you learn? It depends how you drive. Take a guess, then see what one experiment found.</p>
            <Link href={lessonHref("2.1")} className="mt-5 inline-flex items-center gap-1 font-semibold">
              Read the lesson behind it <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
          <ExamGuess source={<Inline text="Source: {{bastani-2025}}" />} />
        </div>
      </section>

      {/* The route */}
      <section className="defer-paint border-y border-rule bg-paper-2 py-[var(--space-3xl)]" aria-labelledby="route-title">
        <div className="container-road">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="route-title" className="text-[clamp(2rem,4vw,3.2rem)]">Your route to an AI license</h2>
            <p className="max-w-md text-ink-soft">Three modules, 18 short lessons of 5 to 7 minutes. Every lesson ends with a quick check.</p>
          </div>
          <ol className="relative mt-12 grid gap-10">
            <span aria-hidden className="absolute bottom-0 left-[2.4375rem] top-0 hidden w-1 bg-[linear-gradient(var(--asphalt)_0_24px,transparent_24px_40px)] bg-[length:4px_40px] md:block" />
            {MODULES.map((m) => {
              const minutes = lessonsIn(m.slug).reduce((s, l) => s + l.minutes, 0);
              return (
                <li key={m.slug} className="relative grid gap-5 md:grid-cols-[5rem_minmax(0,1fr)_minmax(0,1fr)] md:gap-8">
                  <div className="relative z-10 grid justify-items-start bg-paper-2 md:place-items-center md:py-2">
                    <ModuleSign module={m.number} size={80} />
                  </div>
                  <div>
                    <p className="text-ink-soft">Module {m.number}, {lessonsIn(m.slug).length} lessons, about {minutes} minutes</p>
                    <h3 className="mt-1 text-[clamp(1.6rem,3vw,2.3rem)]">
                      <Link href={`/modules/${m.slug}/`} className="text-ink no-underline hover:underline">{m.title}</Link>
                    </h3>
                    <p className="mt-2 text-lg">{m.goal}</p>
                  </div>
                  <ul className="grid content-start gap-2 border-l-2 border-rule-strong pl-5">
                    {LEARN[m.slug].map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </li>
              );
            })}
            <li className="relative grid gap-5 md:grid-cols-[5rem_minmax(0,1fr)_minmax(0,1fr)] md:gap-8">
              <div className="relative z-10 grid justify-items-start bg-paper-2 md:place-items-center md:py-2">
                <Sign shape="pennant" lines={["ROAD", "TEST"]} size={80} />
              </div>
              <div>
                <p className="text-ink-soft">The written test</p>
                <h3 className="mt-1 text-[clamp(1.6rem,3vw,2.3rem)]">
                  <Link href="/road-test/" className="text-ink no-underline hover:underline">The Road Test</Link>
                </h3>
                <p className="mt-2 text-lg">20 mixed scenario questions. Score 80% or more to pass.</p>
              </div>
            </li>
            <li className="relative grid gap-5 md:grid-cols-[5rem_minmax(0,1fr)_minmax(0,1fr)] md:gap-8">
              <div className="relative z-10 grid justify-items-start bg-paper-2 md:place-items-center md:py-2">
                <Sign shape="pennant" lines={["THE", "DRIVE"]} size={80} />
              </div>
              <div>
                <p className="text-ink-soft">The behind-the-wheel test</p>
                <h3 className="mt-1 text-[clamp(1.6rem,3vw,2.3rem)]">
                  <Link href="/the-drive/" className="text-ink no-underline hover:underline">The Drive</Link>
                </h3>
                <p className="mt-2 text-lg">It&apos;s 8:40 on a school night. Three assignments, one AI, nobody watching. What you do decides what happens in the morning.</p>
              </div>
              <ul className="grid content-start gap-2 border-l-2 border-rule-strong pl-5">
                <li>Take it any time, about four minutes</li>
                <li>Six habits, scored by what you do</li>
                <li>A replay that shows every sign you missed</li>
              </ul>
            </li>
          </ol>
        </div>
      </section>

      {/* Test Track */}
      <section className="defer-paint container-road py-[var(--space-3xl)]" aria-labelledby="track-title">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div>
            <ModuleSign module="track" size={88} />
            <h2 id="track-title" className="mt-4 text-[clamp(2rem,4vw,3.2rem)]">Test Track: train and break real models</h2>
            <p className="mt-4 max-w-[46ch] text-lg">Six hands-on labs that run entirely in your browser. No account, no uploads: your images never leave your device.</p>
            <Link href="/test-track/" className="btn btn-primary mt-6">Go to the Test Track</Link>
          </div>
          <ol className="divide-y divide-rule border-y-2 border-ink">
            {LABS.map((lab) => (
              <li key={lab.id}>
                <Link href={`/test-track/${lab.id}/`} className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-4 py-4 text-ink no-underline hover:bg-paper-2">
                  <span className="font-code font-bold text-blue">{lab.code}</span>
                  <span>
                    <span className="block font-display text-xl font-extrabold">{lab.title}</span>
                    <span className="block text-ink-soft">{lab.goal}</span>
                  </span>
                  <ArrowRight size={20} aria-hidden className="mr-2" />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* License */}
      <section className="bg-asphalt py-[var(--space-3xl)] text-on-dark on-dark" aria-labelledby="license-title">
        <div className="container-road grid items-center gap-12 lg:grid-cols-2">
          <LicenseCard name="Your name here" stage="full" endorsements={["C", "R"]} miles={2480} badges={17} roadTest={92} drive={11} issued="When you earn it" />
          <div>
            <h2 id="license-title" className="text-[clamp(2rem,4vw,3.2rem)] text-on-dark">Earn a license you can print</h2>
            <ol className="mt-6 grid gap-3 text-lg">
              <li><strong className="text-yellow">Student Driver</strong>: where everyone starts.</li>
              <li><strong className="text-yellow">Learner&apos;s Permit</strong>: finish Module 1.</li>
              <li><strong className="text-yellow">Provisional License</strong>: Modules 1 and 2 plus two labs.</li>
              <li><strong className="text-yellow">Full AI License</strong>: all modules, three labs, the Road Test and The Drive.</li>
            </ol>
            <p className="mt-6 text-on-dark-soft">Miles, 24 road-sign badges and endorsements track every step. There&apos;s no leaderboard, and your progress never leaves your device.</p>
            <Link href="/garage/" className="btn btn-yellow mt-6">Open your Garage</Link>
          </div>
        </div>
      </section>

      {/* Educators */}
      <section className="defer-paint container-road pt-[var(--space-3xl)]" aria-labelledby="edu-title">
        <div className="grid items-center gap-6 rounded-lg border-2 border-ink p-8 md:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <h2 id="edu-title" className="text-[clamp(1.6rem,3vw,2.3rem)]">Teaching AI literacy this year?</h2>
            <p className="mt-2 max-w-[60ch] text-lg">Three ready 45-minute lesson plans, a standards map (AILit, UNESCO, ISTE) and printable worksheets. Students need no accounts.</p>
          </div>
          <Link href="/educators/" className="btn btn-secondary">For educators</Link>
        </div>
      </section>
    </>
  );
}
