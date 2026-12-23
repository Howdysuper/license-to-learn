// app/page.tsx: Home. The first half is one drive: a 3D road that scrolls from dawn to night past every part of the course
// (components/home/Journey.tsx). The second half is for people who want proof before they start.
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LABS, MODULES, lessonHref, lessonsIn } from "@/content/catalog";
import { GuideSign, type Tone } from "@/components/home/GuideSign";
import { Journey, JourneyStop } from "@/components/home/Journey";
import { LaneEngine } from "@/components/home/LaneEngine";
import { ContinueCard } from "@/components/gamification/ContinueCard";
import { HoloCard } from "@/components/gamification/HoloCard";
import { LicenseCard } from "@/components/gamification/LicenseCard";
import { LabPicture } from "@/components/labs/LabPicture";
import { ExamGuess } from "@/components/widgets/ExamGuess";
import { Inline } from "@/components/ui/Rich";

const LEARN: Record<string, string[]> = {
  "under-the-hood": ["What counts as AI, and what doesn't", "How data and training shape a model", "Why chatbots sound sure when they're wrong"],
  "behind-the-wheel": ["Think first, then AI", "Prompts that coach instead of cheat", "Fact-checking and choosing the right tool"],
  "rules-of-the-road": ["Class AI policies, disclosure and citation", "Bias, privacy and deepfakes", "Your say in how AI should be used"],
};
const TITLE = "text-[clamp(1.9rem,3.4vw,2.9rem)] leading-[1.02]";
const button: Record<Tone, string> = { yellow: "btn-dark", blue: "btn-white", red: "btn-white", green: "btn-white", dark: "btn-yellow", white: "btn-primary" };

export default function Home() {
  return (
    <>
      <Journey>
        <section id="start" data-stop aria-labelledby="hero-title" className="pointer-events-none relative flex min-h-[calc(100svh-var(--header-h))] scroll-mt-[var(--header-h)] items-stretch lg:items-center">
          <div className="container-road flex flex-col justify-between gap-6 py-6 lg:block lg:py-0">
            <div className="lg:max-w-[33rem]">
              <h1 id="hero-title" className="text-[clamp(2.5rem,5.2vw,4.6rem)] font-black leading-[0.94] text-on-dark">
                AI is a powerful car. <span className="text-yellow">Learn to drive it.</span>
              </h1>
              <p className="mt-4 max-w-[36ch] text-lg text-on-dark lg:text-xl">AI driver&apos;s ed for high school: learn how it works, use it to learn more, then earn your license.</p>
              <div className="pointer-events-auto mt-5 flex flex-wrap gap-2 sm:gap-3 [&>a]:max-sm:px-3.5">
                <Link href={lessonHref("1.1")} className="btn btn-yellow">Get your permit <ArrowRight size={18} aria-hidden /></Link>
                <a href="#why" className="btn btn-ghost-dark">Take the drive</a>
              </div>
              <div className="pointer-events-auto mt-4 hidden lg:block lg:max-w-[29rem] lg:empty:hidden"><ContinueCard onDark /></div>
            </div>
            {/* On a phone the gap here is where the overhead signs show through. */}
            <div className="pointer-events-auto grid gap-3 pt-44 lg:mt-4 lg:max-w-[29rem] lg:pt-0"><LaneEngine /><div className="empty:hidden lg:hidden"><ContinueCard onDark /></div></div>
          </div>
        </section>
        <a href="#guess" className="skip-link">Skip the drive</a>

        <JourneyStop id="why" className="mt-[55svh]">
          <GuideSign tone="white">
            <h2 id="why-title" className={TITLE}>More than half of teens use chatbots for schoolwork</h2>
            <p className="mt-3 text-lg"><Inline text="In a late 2025 survey, 54% of U.S. teens had used one for school, and about 1 in 10 did all or most of their schoolwork with chatbot help {{pew-2026}}." /></p>
            <p className="mt-3 text-lg"><Inline text="A New York Times headline called AI literacy the new drivers' ed {{nyt-2026}}. This course is free, and it ends with a real test." /></p>
          </GuideSign>
        </JourneyStop>

        {MODULES.map((m) => {
          const lessons = lessonsIn(m.slug), tone = m.color as Tone;
          return (
            <JourneyStop key={m.slug} id={m.slug} className="mt-[60svh]">
              <GuideSign tone={tone} tab={`EXIT ${m.number}`}>
                <p className="font-semibold">{lessons.length} lessons, about {lessons.reduce((s, l) => s + l.minutes, 0)} minutes</p>
                <h2 id={`${m.slug}-title`} className={`mt-1 ${TITLE}`}>{m.title}</h2>
                <p className="mt-2 text-lg font-semibold">{m.goal}</p>
                <ul className="mt-4 grid gap-1.5 border-t-2 border-[var(--line)] pt-4">
                  {LEARN[m.slug].map((x) => <li key={x} className="flex gap-3"><ArrowRight size={18} strokeWidth={3} className="mt-1 shrink-0" aria-hidden />{x}</li>)}
                </ul>
                <Link href={`/modules/${m.slug}/`} className={`btn mt-5 ${button[tone]}`}>Take exit {m.number} <ArrowRight size={18} aria-hidden /></Link>
              </GuideSign>
            </JourneyStop>
          );
        })}

        <JourneyStop id="test-track" className="mt-[60svh]">
          <GuideSign tone="blue" tab="LABS">
            <h2 id="test-track-title" className={TITLE}>Test Track: train and break real models</h2>
            <p className="mt-3 text-lg">Six hands-on labs that run entirely in your browser. No account, no uploads: your images never leave your device.</p>
            <Link href="/test-track/" className="btn btn-white mt-5">Go to the Test Track <ArrowRight size={18} aria-hidden /></Link>
          </GuideSign>
        </JourneyStop>

        <JourneyStop id="tests" className="mt-[60svh]">
          <GuideSign tone="dark">
            <h2 id="tests-title" className={`${TITLE} text-on-dark`}>Two tests, like any license</h2>
            <h3 className="mt-5 text-xl text-yellow">The Road Test</h3>
            <p className="mt-1">20 mixed scenario questions. Score 80% or more to pass.</p>
            <h3 className="mt-4 text-xl text-yellow">The Drive</h3>
            <p className="mt-1">It&apos;s 8:40 on a school night. Three assignments, one AI, nobody watching. What you do decides what happens in the morning.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/the-drive/" className="btn btn-yellow">Take The Drive</Link>
              <Link href="/road-test/" className="btn btn-ghost-dark">See the Road Test</Link>
            </div>
          </GuideSign>
        </JourneyStop>

        <JourneyStop id="license" className="mt-[60svh]">
          <HoloCard strong><LicenseCard name="Your name here" stage="full" endorsements={["C", "R"]} miles={2480} badges={17} roadTest={92} drive={11} issued="When you earn it" /></HoloCard>
          <div className="mt-5 rounded-xl bg-asphalt/90 p-5">
            <h2 id="license-title" className="text-[clamp(1.7rem,3vw,2.4rem)] text-on-dark">Earn a license you can print</h2>
            <p className="mt-2 text-on-dark-soft">Start as a Student Driver. Finish Module 1 for your Learner&apos;s Permit, then two modules and two labs for a Provisional. Pass everything for the full license.</p>
            <Link href="/garage/" className="btn btn-yellow mt-4">Open your Garage</Link>
          </div>
        </JourneyStop>
      </Journey>
      <div className="lane-line bg-asphalt" aria-hidden />

      <section id="guess" tabIndex={-1} className="container-road scroll-mt-[var(--header-h)] py-[var(--space-3xl)] outline-none" aria-labelledby="guess-title">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 id="guess-title" className="text-[clamp(2.2rem,4.6vw,3.8rem)]">Does AI help you learn? It depends how you drive.</h2>
            <p className="mt-5 max-w-[48ch] text-xl">In one experiment, about a thousand high school math students practiced with AI, then took the exam without it. Guess what happened, then see the result.</p>
            <Link href={lessonHref("2.1")} className="mt-5 inline-flex items-center gap-1 font-semibold">Read the lesson behind it <ArrowRight size={16} aria-hidden /></Link>
          </div>
          <ExamGuess source={<Inline text="Source: {{bastani-2025}}" />} />
        </div>
      </section>

      <section className="defer-paint border-y border-rule bg-paper-2 py-[var(--space-3xl)]" aria-labelledby="labs-title">
        <div className="container-road">
          <h2 id="labs-title" className="text-[clamp(2rem,4vw,3.2rem)]">Six labs, real models</h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {LABS.map((lab) => (
              <li key={lab.id}>
                <Link href={`/test-track/${lab.id}/`} className="lift group flex h-full flex-col overflow-hidden rounded-xl border-2 border-ink bg-sign-white text-ink no-underline">
                  <span className="block border-b-2 border-ink"><LabPicture id={lab.id} /></span>
                  <span className="flex flex-1 flex-col p-5">
                    <span className="font-display text-xl font-extrabold group-hover:underline">{lab.title}</span>
                    <span className="mt-1 text-ink-soft">{lab.goal}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-road pt-[var(--space-3xl)]" aria-labelledby="edu-title">
        <div className="scene-band on-dark relative overflow-hidden rounded-2xl bg-asphalt p-8 text-on-dark sm:p-12">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/scenes/school-band.webp" alt="" loading="lazy" width={1600} height={600} className="absolute inset-0 h-full w-full object-cover object-right" />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgb(16_19_27/0.94),rgb(16_19_27/0.8)_45%,rgb(16_19_27/0.25))]" />
          <div className="relative max-w-[34rem]">
            <h2 id="edu-title" className="text-[clamp(1.8rem,3.2vw,2.7rem)] text-on-dark">Teaching AI literacy this year?</h2>
            <p className="mt-3 text-lg">Three ready 45-minute lesson plans, a standards map (AILit, UNESCO, ISTE) and printable worksheets. Students need no accounts.</p>
            <Link href="/educators/" className="btn btn-yellow mt-6">For educators</Link>
          </div>
        </div>
      </section>
    </>
  );
}
