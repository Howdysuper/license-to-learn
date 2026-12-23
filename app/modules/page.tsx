// app/modules/page.tsx: all three required modules plus the optional electives.
import type { Metadata } from "next";
import Link from "next/link";
import { ELECTIVES_META, MODULES, lessonsIn } from "@/content/catalog";
import { Breadcrumb } from "@/components/lesson/Breadcrumb";
import { ModuleSign } from "@/components/signs/Sign";
import { LessonList } from "@/components/lesson/ModuleHub";

export const metadata: Metadata = { title: "Modules", description: "Three modules: how AI works, practical AI techniques for school, and ethical AI use." };

export default function ModulesPage() {
  return (
    <div className="container-road py-10">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "Modules" }]} />
      <h1 className="mt-6 text-[clamp(2.8rem,6.5vw,5rem)] font-black">Modules</h1>
      <p className="mt-3 max-w-[58ch] text-xl">Learn how the engine works, practice behind the wheel, then master the rules of the road. Take them in order; each one builds on the last.</p>
      <div className="mt-12 grid gap-16">
        {MODULES.map((m) => (
          <section key={m.slug} aria-labelledby={`m-${m.slug}`} className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div>
              <ModuleSign module={m.number} size={110} />
              <h2 id={`m-${m.slug}`} className="mt-4 text-[clamp(2rem,4vw,3rem)]">
                <Link href={`/modules/${m.slug}/`} className="text-ink no-underline hover:underline">{m.number}. {m.title}</Link>
              </h2>
              <p className="mt-2 text-lg">{m.goal}</p>
              <p className="mt-1 text-ink-soft">Theme requirement: {m.requirement.toLowerCase()}.</p>
            </div>
            <LessonList lessons={lessonsIn(m.slug)} />
          </section>
        ))}
      </div>
      <section className="mt-16 border-t-4 border-ink pt-8" aria-labelledby="el-h">
        <h2 id="el-h" className="text-3xl">Electives (optional endorsements)</h2>
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {ELECTIVES_META.map((e) => (
            <li key={e.id} className="rounded-lg border-2 border-rule-strong p-5">
              <Link href={`/electives/${e.slug}/`} className="font-display text-xl font-extrabold">{e.id}: {e.title}</Link>
              <p className="mt-1 text-ink-soft">{e.minutes} minutes. Counts toward the {e.endorsement} endorsement on your license.</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
