// app/modules/[module]/[lesson]/page.tsx: the lesson template, pre-rendered for all 18 lessons.
// Hook, goal, explain, worked example, your turn, takeaways, check, try this tonight, sources, previous and next.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { ALL_LESSONS, lessonBySlug } from "@/content/lessons";
import { LESSONS, lessonHref, moduleOf } from "@/content/catalog";
import { refById, shortCite } from "@/content/references";
import { PageHead } from "@/components/site/PageHead";
import { LessonCheck, LessonStatus, ListenButton } from "@/components/lesson/LessonView";
import { Inline, Rich } from "@/components/ui/Rich";
import { Diagram } from "@/components/lesson/Diagram";
import { RouteBar } from "@/components/lesson/RouteBar";
import { ExamGuess } from "@/components/widgets/ExamGuess";
import { LessonGuide, NextStep } from "@/components/guide/LessonGuide";
import { Widget } from "@/components/widgets/Widget";

export const dynamicParams = false;

export function generateStaticParams() {
  return ALL_LESSONS.map((l) => ({ module: l.module, lesson: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ module: string; lesson: string }> }): Promise<Metadata> {
  const { module, lesson } = await params;
  const l = lessonBySlug(module, lesson);
  return l ? { title: `${l.id} ${l.title}`, description: l.hook } : {};
}

export default async function LessonPage({ params }: { params: Promise<{ module: string; lesson: string }> }) {
  const { module, lesson } = await params;
  const l = lessonBySlug(module, lesson);
  if (!l) notFound();
  const guide = { lessonId: l.id, questions: l.check.map((q) => q.id) };
  const m = moduleOf(l.module);
  const inModule = LESSONS.filter((x) => x.module === l.module);
  const pos = inModule.findIndex((x) => x.id === l.id);
  const idx = LESSONS.findIndex((x) => x.id === l.id);
  const prev = LESSONS[idx - 1];
  const next = LESSONS[idx + 1];
  const nextStop = next
    ? { href: lessonHref(next.id), label: `Next: ${next.id} ${next.title}` }
    : { href: "/road-test/", label: "Next: the Road Test" };
  const moduleEnd = pos === inModule.length - 1 ? { href: `/modules/${m.slug}/#module-check`, label: "Take the module check" } : nextStop;

  return (
    <article className="pb-8">
      <RouteBar lessons={inModule} current={l.id} moduleTitle={m.title} />

      <PageHead scene={m.slug} small className="max-md:[&>.container-road]:pb-6" crumbs={[{ href: "/", label: "Home" }, { href: `/modules/${m.slug}/`, label: m.title }, { label: l.id }]} over={`Module ${m.number}: ${m.requirement}`} title={<><span className="text-yellow">{l.id}</span> {l.title}</>}>
              <span className="chip"><Clock size={14} aria-hidden /> {l.minutes} min</span>
              <LessonStatus lessonId={l.id} />
              <ListenButton targetId="lesson-body" />
      </PageHead>

      <div id="lesson-body" className="container-road mt-5 grid gap-12 lg:grid-cols-[minmax(0,1fr)_17.5rem]">
        <div className="min-w-0">
          <LessonGuide {...guide} step="read" />
          <section id="lesson-read" tabIndex={-1} aria-labelledby="hook-h" className="mt-6 border-l-[0.375rem] border-yellow bg-sign-white px-6 py-5">
            <h2 id="hook-h" className="text-base font-bold text-ink-soft">The question</h2>
            <p className="mt-1 font-display text-[clamp(1.3rem,2.4vw,1.7rem)] font-extrabold leading-snug">{l.hook}</p>
            <p className="mt-3 max-w-[60ch] text-lg"><strong>By the end you can</strong> {l.goal.replace(/\.$/, "")}.</p>
          </section>

          <section aria-labelledby="explain-h" className="prose-road measure mt-10">
            <h2 id="explain-h">How it works</h2>
            <Rich blocks={l.explain} />
          </section>

          {l.id === "2.1" && <div className="measure no-print mt-10"><ExamGuess source={<Inline text="Source: {{bastani-2025}}" />} /></div>}
          {l.diagram && <Diagram id={l.diagram} />}

          <section aria-labelledby="example-h" className="measure mt-10 rounded-lg border-2 border-dashed border-rule-strong p-6">
            <h2 id="example-h" className="text-2xl">{l.example.title}</h2>
            <div className="prose-road mt-3"><Rich blocks={l.example.body} /></div>
          </section>

          <NextStep lessonId={l.id} to="guide-practice" label="Next: try the activity" />
          <section aria-labelledby="turn-h" className="no-print mt-12">
            <h2 id="turn-h" className="text-[clamp(1.8rem,3vw,2.3rem)]">Your turn</h2>
            <div className="mt-3"><LessonGuide {...guide} step="practice" fallback={l.yourTurn.intro} /></div>
            <div className="mt-5"><Widget id={l.yourTurn.widget} lessonId={l.id} /></div>
          </section>

          <NextStep lessonId={l.id} to="lesson-recap" label="Next: review three ideas" />
          <section id="lesson-recap" tabIndex={-1} aria-labelledby="take-h" className="mt-12 rounded-lg bg-asphalt p-6 text-on-dark on-dark">
            <h2 id="take-h" className="text-2xl text-yellow">Three things to keep</h2>
            <ol className="mt-4 grid gap-3">
              {l.takeaways.map((t, i) => (
                <li key={i} className="grid grid-cols-[2rem_1fr] gap-2 text-lg">
                  <span className="font-code font-bold text-yellow">{i + 1}</span>
                  <span>{t}</span>
                </li>
              ))}
            </ol>
          </section>

          <NextStep lessonId={l.id} to="guide-check" label="Next: the lesson check" />
          <section aria-labelledby="check-h" className="mt-12">
            <h2 id="check-h" className="text-[clamp(1.8rem,3vw,2.3rem)]">Check your understanding</h2>
            <p className="mt-2 text-ink-soft">Right on the first try earns 10 miles; a retry earns 5. Missed questions come back as quick reviews.</p>
            <div className="mt-5"><LessonCheck lessonId={l.id} questions={l.check} next={moduleEnd} /></div>
          </section>

          <section aria-labelledby="tonight-h" className="mt-10 rounded-lg border-2 border-ink bg-yellow-tint p-6">
            <h2 id="tonight-h" className="text-xl">Try this tonight</h2>
            <p className="mt-2 text-lg">{l.tonight}</p>
          </section>

          <nav aria-label="Lesson navigation" className="no-print mt-12 grid gap-3 border-t border-rule pt-6 sm:grid-cols-2">
            {prev ? (
              <Link href={lessonHref(prev.id)} className="flex items-center gap-2 rounded-md border-2 border-rule-strong p-4 text-ink no-underline hover:border-ink">
                <ArrowLeft size={18} aria-hidden /> <span><span className="block text-sm text-ink-soft">Previous</span>{prev.id} {prev.title}</span>
              </Link>
            ) : <span />}
            <Link href={nextStop.href} className="flex items-center justify-end gap-2 rounded-md border-2 border-rule-strong p-4 text-right text-ink no-underline hover:border-ink">
              <span><span className="block text-sm text-ink-soft">Next</span>{next ? `${next.id} ${next.title}` : "The Road Test"}</span> <ArrowRight size={18} aria-hidden />
            </Link>
          </nav>
        </div>

        <aside className="no-print lg:sticky lg:top-[calc(var(--header-h)+4rem)] lg:self-start">
          <h2 className="font-display text-lg font-extrabold">Sources for this lesson</h2>
          <ul className="mt-3 grid gap-3 text-sm">
            {l.sources.map((id) => {
              const r = refById(id);
              return r ? (
                <li key={id}><Link href={`/references/#${id}`}>{shortCite(r)}</Link><span className="block text-ink-soft">{r.note.split(". ")[0].replace(/\.$/, "")}.</span></li>
              ) : null;
            })}
          </ul>
          {/* Standards are for teachers, so they sit here and not above the lesson. */}
          <h2 className="mt-6 font-display text-lg font-extrabold">For teachers</h2>
          <p className="mt-2 text-sm text-ink-soft">AILit: {l.ailit.join(", ")}. UNESCO: {l.unesco}.{l.bigIdea && ` AI4K12: ${l.bigIdea}.`} <Link href="/educators/">See the standards map</Link></p>
          <p className="mt-5 text-sm text-ink-soft"><Inline text="Underlined words open short definitions from the Road Signs glossary." /></p>
        </aside>
      </div>
    </article>
  );
}
