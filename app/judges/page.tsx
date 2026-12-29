// app/judges/page.tsx: for judges and other visitors with five minutes. Four things to try, where each part of the TSA challenge
// lives, and the framework statement. The challenge is quoted from tsaweb.org/competitions/themes-and-problems.
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHead } from "@/components/site/PageHead";
import { SampleButton } from "@/components/site/SampleBar";
import { BADGES } from "@/content/badges";
import { LABS, MODULES, labHref, lessonsIn } from "@/content/catalog";

export const metadata: Metadata = { title: "For judges", description: "The site in five minutes: four things to try, and where each part of the challenge lives." };

const TRY = [
  { title: "Break a real model", minutes: 1, text: "Erase or add a few dots until a digit reader gets a number wrong that you can still read.", href: labHref("break-the-model"), go: "Open the lab" },
  { title: "Spend a school night with an AI", minutes: 2, text: "Three assignments, one AI, nobody watching. In the morning you see what your choices did.", href: "/the-drive/", go: "Take The Drive" },
  { title: "Ask if AI is allowed", minutes: 1, text: "Pick a class rule and a task. The decoder says go, ask first or stop, and gives the reason.", href: "/toolkit/policy-decoder/", go: "Open the Policy Decoder" },
];

export default function JudgesPage() {
  const parts: { need: string; where: React.ReactNode }[] = [
    ...MODULES.map((m) => ({ need: m.requirement, where: <><Link href={`/modules/${m.slug}/`}>Module {m.number}: {m.title}</Link>, {lessonsIn(m.slug).length} lessons with a check at the end</> })),
    { need: "Digital badges", where: <><Link href="/garage/#badges-h">{BADGES.length} badges</Link>, each for one thing you showed you can do</> },
    { need: "Experience points", where: <>Miles. <Link href="/garage/#miles-h">What earns them</Link></> },
    { need: "Progress dashboard", where: <><Link href="/garage/">My progress</Link>: a route map, a gauge for each module and a skills chart</> },
    { need: "Sources, permissions, checklist and AI reflection", where: <Link href="/references/">References</Link> },
  ];
  return (
    <>
      <PageHead scene="license" small crumbs={[{ href: "/", label: "Home" }, { label: "For judges" }]} title="Five minutes? Start here." lead="No account or password required. Everything on this site is open." />
      <div className="container-road py-12">
        <section aria-labelledby="try-h">
          <h2 id="try-h" className="text-3xl">Four things to try</h2>
          <ol className="mt-6 grid gap-5 md:grid-cols-2">
            <li className="flex flex-col items-start rounded-lg border-2 border-ink bg-yellow-tint p-5">
              <h3 className="text-xl">See a student&apos;s progress <span className="font-body text-base font-normal text-ink-soft">(1 min)</span></h3>
              <p className="mt-1 flex-1">A new visitor starts with no progress. This fills it with a made-up student who has finished 13 of 18 lessons, scored by the same rules as everyone else.</p>
              <SampleButton className="btn btn-primary mt-4">Show the sample student</SampleButton>
            </li>
            {TRY.map((t) => (
              <li key={t.title} className="flex flex-col items-start rounded-lg border-2 border-rule-strong bg-sign-white p-5">
                <h3 className="text-xl">{t.title} <span className="font-body text-base font-normal text-ink-soft">({t.minutes} min)</span></h3>
                <p className="mt-1 flex-1">{t.text}</p>
                <Link href={t.href} className="btn btn-quiet mt-4">{t.go} <ArrowRight size={18} aria-hidden /></Link>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-14" aria-labelledby="where-h">
          <h2 id="where-h" className="text-3xl">Where each part of the challenge is</h2>
          <dl className="mt-5 border-t-2 border-ink">
            {parts.map((p) => (
              <div key={p.need} className="grid gap-x-8 gap-y-1 border-b border-rule py-3 md:grid-cols-[18rem_1fr]"><dt className="font-semibold">{p.need}</dt><dd>{p.where}</dd></div>
            ))}
          </dl>
        </section>

        <section className="mt-14 max-w-[70ch]" aria-labelledby="built-h">
          <h2 id="built-h" className="text-3xl">What it is built with</h2>
          <p className="mt-3 text-lg">Next.js, React, TypeScript and Tailwind CSS, with Three.js for the road and TensorFlow.js for one of the {LABS.length} labs. No website builder, no CMS, no template and no bought theme. Every library is on the <Link href="/references/#technology">References page</Link>, and how we used AI is in the <Link href="/references/#ai-reflection">Resources and AI Reflection</Link>.</p>
        </section>
      </div>
    </>
  );
}
