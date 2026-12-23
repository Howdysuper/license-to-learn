// app/modules/[module]/[lesson]/page.tsx: the lesson template, pre-rendered for all 18 lessons.
// Hook, explain, worked example, your turn, takeaways, check, try this tonight, sources, previous and next.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { ALL_LESSONS, lessonBySlug } from "@/content/lessons";
import { LESSONS, lessonHref, moduleOf } from "@/content/catalog";
import { refById, shortCite } from "@/content/references";
import { Breadcrumb } from "@/components/lesson/Breadcrumb";
import { LessonCheck, LessonStatus, ListenButton } from "@/components/lesson/LessonView";
import { Inline, Rich } from "@/components/ui/Rich";
import { ModuleSign } from "@/components/signs/Sign";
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
      {/* sticky mini route bar */}
      <div className="no-print sticky top-[var(--header-h)] z-30 border-b border-rule bg-paper/95 backdrop-blur-sm">
        <div className="container-road flex items-center gap-4 py-0.5">
          <span className="shrink-0 text-sm font-semibold">Lesson {pos + 1} of {inModule.length}</span>
          <ol className="flex flex-1 items-center gap-1.5" aria-label={`${m.title} lessons`}>
            {inModule.map((x, i) => (
              <li key={x.id} className="flex-1">
                <Link href={lessonHref(x.id)} aria-label={`Lesson ${x.id}: ${x.title}`} aria-current={x.id === l.id ? "step" : undefined} className="block py-2.5">
                  <span className={`block h-2.5 rounded-full ${i < pos ? "bg-green" : x.id === l.id ? "bg-asphalt" : "bg-paper-3"}`} />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <header className="container-road pt-8">
        <Breadcrumb items={[{ href: "/", label: "Home" }, { href: `/modules/${m.slug}/`, label: m.title }, { label: l.id }]} />
        <div className="mt-6 grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className="font-semibold text-ink-soft">Module {m.number}: {m.title}</p>
            <h1 className="mt-2 text-[clamp(2.4rem,5.5vw,4rem)] font-black leading-[0.98]">
              <span className="text-ink-soft">{l.id}</span> {l.title}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="chip"><Clock size={14} aria-hidden /> {l.minutes} min</span>
              {l.ailit.map((d) => <span key={d} className="chip">AILit: {d}</span>)}
              <span className="chip">UNESCO: {l.unesco}</span>
              {l.bigIdea && <span className="chip">AI4K12 {l.bigIdea.replace("Big Idea", "idea").replace("Big Ideas", "ideas")}</span>}
              <LessonStatus lessonId={l.id} />
              <ListenButton targetId="lesson-body" />
            </div>
          </div>
          <div className="hidden md:block"><ModuleSign module={m.number} size={110} /></div>
        </div>
      </header>

      <div id="lesson-body" className="container-road mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_17.5rem]">
        <div className="min-w-0">
          <section aria-labelledby="hook-h" className="border-l-[6px] border-yellow bg-sign-white px-6 py-5">
            <h2 id="hook-h" className="text-base font-bold text-ink-soft">The question</h2>
            <p className="mt-1 font-display text-[clamp(1.3rem,2.4vw,1.7rem)] font-extrabold leading-snug">{l.hook}</p>
          </section>

          <section aria-labelledby="explain-h" className="prose-road measure mt-10">
            <h2 id="explain-h">How it works</h2>
            <Rich blocks={l.explain} />
          </section>

          <section aria-labelledby="example-h" className="measure mt-10 rounded-lg border-2 border-dashed border-rule-strong p-6">
            <h2 id="example-h" className="text-2xl">{l.example.title}</h2>
            <div className="prose-road mt-3"><Rich blocks={l.example.body} /></div>
          </section>

          <section aria-labelledby="turn-h" className="no-print mt-12">
            <h2 id="turn-h" className="text-[clamp(1.8rem,3vw,2.3rem)]">Your turn</h2>
            <p className="measure mt-2 text-lg">{l.yourTurn.intro}</p>
            <div className="mt-5"><Widget id={l.yourTurn.widget} lessonId={l.id} /></div>
          </section>

          <section aria-labelledby="take-h" className="mt-12 rounded-lg bg-asphalt p-6 text-on-dark on-dark">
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

          <section aria-labelledby="check-h" className="mt-12">
            <h2 id="check-h" className="text-[clamp(1.8rem,3vw,2.3rem)]">Check your understanding</h2>
            <p className="mt-2 text-ink-soft">Right on the first try earns 10 miles; a retry earns 5. Missed questions come back as Pit Stop reviews.</p>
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
                <li key={id}><Link href={`/references/#${id}`}>{shortCite(r)}</Link><span className="block text-ink-soft">{r.note.split(". ")[0]}.</span></li>
              ) : null;
            })}
          </ul>
          <p className="mt-5 text-sm text-ink-soft"><Inline text="Underlined words open short definitions from the Road Signs glossary." /></p>
        </aside>
      </div>
    </article>
  );
}
