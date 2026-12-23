// app/modules/[module]/page.tsx: a module hub. Goal, theme requirement, lessons with checkmarks, linked lab, module check.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LABS, MODULES, lessonHref, lessonsIn, moduleOf } from "@/content/catalog";
import type { ModuleSlug } from "@/content/types";
import { Breadcrumb } from "@/components/lesson/Breadcrumb";
import { LessonList, ModuleCheck } from "@/components/lesson/ModuleHub";
import { ModuleSign } from "@/components/signs/Sign";

export const dynamicParams = false;
export function generateStaticParams() {
  return MODULES.map((m) => ({ module: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ module: string }> }): Promise<Metadata> {
  const { module } = await params;
  const m = MODULES.find((x) => x.slug === module);
  return m ? { title: `Module ${m.number}: ${m.title}`, description: m.goal } : {};
}

export default async function ModulePage({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params;
  if (!MODULES.some((x) => x.slug === module)) notFound();
  const m = moduleOf(module as ModuleSlug);
  const lessons = lessonsIn(m.slug);
  const minutes = lessons.reduce((s, l) => s + l.minutes, 0);
  const lab = LABS.find((x) => x.id === m.lab)!;
  return (
    <div className="container-road py-10">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { href: "/modules/", label: "Modules" }, { label: m.title }]} />
      <header className="mt-8 grid items-center gap-8 md:grid-cols-[auto_minmax(0,1fr)]">
        <ModuleSign module={m.number} size={150} />
        <div>
          <p className="font-semibold text-ink-soft">Module {m.number}, {lessons.length} lessons, about {minutes} minutes</p>
          <h1 className="mt-1 text-[clamp(2.8rem,6.5vw,5rem)] font-black leading-[0.95]">{m.title}</h1>
          <p className="mt-3 max-w-[50ch] text-xl">Goal: {m.goal}</p>
          <p className="mt-2 text-ink-soft">Covers the theme requirement: {m.requirement}.</p>
          <Link href={lessonHref(lessons[0].id)} className="btn btn-primary mt-5">Start with {lessons[0].id}</Link>
        </div>
      </header>

      <section className="mt-14" aria-labelledby="lessons-h">
        <h2 id="lessons-h" className="text-3xl">Lessons</h2>
        <div className="mt-5"><LessonList lessons={lessons} /></div>
      </section>

      <section className="mt-12 grid gap-6 rounded-lg bg-paper-2 p-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center" aria-labelledby="lab-h">
        <div>
          <h2 id="lab-h" className="text-2xl">Linked lab: {lab.code} {lab.title}</h2>
          <p className="mt-1">{lab.goal}. Practice this module&apos;s ideas on the Test Track.</p>
        </div>
        <Link href={`/test-track/${lab.id}/`} className="btn btn-secondary">Open the lab</Link>
      </section>

      <section id="module-check" className="mt-12" aria-labelledby="check-h">
        <h2 id="check-h" className="text-3xl">Module check</h2>
        <p className="mt-1 max-w-[60ch] text-ink-soft">Five mixed questions. Get 4 right to complete the module and earn its gold sign.</p>
        <div className="mt-5"><ModuleCheck module={m.slug} number={m.number} lessonIds={lessons.map((l) => l.id)} /></div>
      </section>
    </div>
  );
}
