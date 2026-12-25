// app/page.tsx: Home. The first half is one drive: a 3D road that scrolls from dawn to night past every part of the course
// (components/home/Journey.tsx), and Dot offers new visitors a tour of it (components/guide/). The second half is for people who want proof before they start.
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MODULES, lessonHref, lessonsIn } from "@/content/catalog";
import { GuideSign, type Tone } from "@/components/home/GuideSign";
import { Journey, JourneyStop } from "@/components/home/Journey";
import { HeroDot } from "@/components/guide/HeroDot";
import { HoloCard } from "@/components/gamification/HoloCard";
import { LicenseCard } from "@/components/gamification/LicenseCard";
import { ExamGuess } from "@/components/widgets/ExamGuess";
import { Inline } from "@/components/ui/Rich";

const LEARN: Record<string, string[]> = {
  "under-the-hood": ["What counts as AI, and what doesn't", "How data and training shape a model", "Why chatbots sound sure when they're wrong"],
  "behind-the-wheel": ["Think first, then AI", "Prompts that coach instead of cheat", "Fact-checking and choosing the right tool"],
  "rules-of-the-road": ["Class AI policies, disclosure and citation", "Bias, privacy and deepfakes", "Your say in how AI should be used"],
};
const TITLE = "text-[clamp(1.9rem,3.4vw,2.9rem)] leading-[1.02]";
const button: Record<Tone, string> = { yellow: "btn-dark", blue: "btn-white", red: "btn-white", green: "btn-white", dark: "btn-yellow", white: "btn-primary" };

/** A little open road between two stops. */
const GAP = "mt-[3svh] lg:mt-[6svh]";

export default function Home() {
  return (
    <>
      <Journey>
        <section id="start" data-stop aria-labelledby="hero-title" className="pointer-events-none relative flex min-h-[calc(100svh-var(--header-h))] scroll-mt-[var(--header-h)]">
          <div className="container-road flex flex-col justify-between gap-5 pb-4 pt-6 lg:pb-0 lg:pt-[clamp(1.5rem,6svh,4rem)]">
            <div className="lg:max-w-[36rem]">
              <h1 id="hero-title" className="text-[clamp(2.7rem,5.4vw,4.8rem)] font-black leading-[0.94] text-on-dark"><span className="block">Driver&apos;s ed</span> <span className="block text-yellow">for AI.</span></h1>
              <p className="mt-3 max-w-[44ch] text-lg text-on-dark lg:text-xl">A free AI learning portal for grades 9 to 12. Learn how AI works and how to use it without letting it think for you. Then pass two tests and print your license.</p>
            </div>
            {/* On a phone the gap here is where the overhead signs show through. */}
            <div className="pointer-events-auto pt-[max(0rem,calc(40svh-15rem))] lg:pt-0"><HeroDot /></div>
          </div>
        </section>
        <a href="#guess" className="skip-link">Skip the drive</a>

        {MODULES.map((m) => {
          const lessons = lessonsIn(m.slug), tone = m.color as Tone;
          return (
            <JourneyStop key={m.slug} id={m.slug} className={GAP}>
              <GuideSign tone={tone} tab={`EXIT ${m.number}`}>
                <p className="font-semibold">{m.requirement}: {lessons.length} lessons, about {lessons.reduce((s, l) => s + l.minutes, 0)} minutes</p>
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

        <JourneyStop id="test-track" className={GAP}>
          <GuideSign tone="blue" tab="LABS">
            <h2 id="test-track-title" className={TITLE}>Six labs: train and break real models</h2>
            <p className="mt-3 text-lg">Six hands-on labs that run entirely in your browser. No account, no uploads: your images never leave your device.</p>
            <Link href="/test-track/" className="btn btn-white mt-5">Open the labs <ArrowRight size={18} aria-hidden /></Link>
          </GuideSign>
        </JourneyStop>

        <JourneyStop id="license" className={GAP}>
          <HoloCard strong><LicenseCard sample name="Your name here" stage="full" endorsements={["C", "R"]} miles={2480} badges={17} roadTest={92} drive={11} issued="When you earn it" /></HoloCard>
          <div className="mt-3 rounded-xl bg-asphalt/90 p-4">
            <h2 id="license-title" className="text-[clamp(1.6rem,2.6vw,2.1rem)] text-on-dark">Two tests, then your license</h2>
            <p className="mt-2 text-on-dark-soft"><strong className="text-yellow">The Road Test</strong> is 20 scenario questions, and 80% passes. <strong className="text-yellow">The Drive</strong> is one school night with three assignments, one AI and nobody watching.</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Link href="/the-drive/" className="btn btn-yellow">Take The Drive</Link>
              <Link href="/road-test/" className="btn btn-ghost-dark">See the Road Test</Link>
            </div>
          </div>
        </JourneyStop>
      </Journey>
      <div className="lane-line bg-asphalt" aria-hidden />

      <section id="guess" tabIndex={-1} className="container-road scroll-mt-[var(--header-h)] py-[var(--space-3xl)] outline-none" aria-labelledby="guess-title">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 id="guess-title" className="text-[clamp(2.2rem,4.6vw,3.8rem)]">Does AI help you learn? It depends how you drive.</h2>
            <p className="mt-5 max-w-[48ch] text-xl"><Inline text="In a late 2025 survey, 54% of U.S. teens had used a chatbot for schoolwork {{pew-2026}}. Does it help them learn? One experiment tried it with about a thousand high school math students. Guess how they did." /></p>
            <Link href={lessonHref("2.1")} className="mt-5 inline-flex items-center gap-1 font-semibold">Read the lesson behind it <ArrowRight size={16} aria-hidden /></Link>
          </div>
          <ExamGuess source={<Inline text="Source: {{bastani-2025}}" />} />
        </div>
      </section>

      <section className="container-road" aria-labelledby="edu-title">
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
