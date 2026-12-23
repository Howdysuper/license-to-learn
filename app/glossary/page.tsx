// app/glossary/page.tsx: "Road Signs", the course glossary with alphabet jump links.
import type { Metadata } from "next";
import Link from "next/link";
import { GLOSSARY } from "@/content/glossary";
import { lessonHref, lessonMeta, ELECTIVES_META } from "@/content/catalog";
import { Breadcrumb } from "@/components/lesson/Breadcrumb";

export const metadata: Metadata = { title: "Road Signs glossary", description: `${GLOSSARY.length} AI terms in plain words, each with an example and the lesson where it appears.` };

export default function GlossaryPage() {
  const sorted = [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term));
  const letters = [...new Set(sorted.map((t) => t.term[0].toUpperCase()))];
  return (
    <div className="container-road py-10">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "Glossary" }]} />
      <h1 className="mt-6 text-[clamp(2.8rem,6.5vw,5rem)] font-black">Road Signs</h1>
      <p className="mt-3 max-w-[56ch] text-xl">{GLOSSARY.length} AI terms in plain words. In lessons, underlined words open these definitions.</p>
      <nav aria-label="Jump to letter" className="sticky top-[var(--header-h)] z-20 -mx-2 mt-8 bg-paper/95 px-2 py-2 backdrop-blur-sm">
        <ul className="flex flex-wrap gap-1">
          {letters.map((l) => <li key={l}><a href={`#letter-${l}`} className="grid h-11 w-11 place-items-center rounded-md border-2 border-rule-strong font-display font-extrabold text-ink no-underline hover:border-ink">{l}</a></li>)}
        </ul>
      </nav>
      <div className="mt-6 grid gap-10">
        {letters.map((l) => (
          <section key={l} id={`letter-${l}`} aria-labelledby={`h-${l}`}>
            <h2 id={`h-${l}`} className="border-b-4 border-ink pb-1 text-4xl">{l}</h2>
            <dl className="mt-4 grid gap-5 md:grid-cols-2">
              {sorted.filter((t) => t.term[0].toUpperCase() === l).map((t) => {
                const lesson = t.lesson ? lessonMeta(t.lesson) ?? ELECTIVES_META.find((e) => e.id === t.lesson) : undefined;
                return (
                  <div key={t.id} id={t.id} className="rounded-lg border border-rule bg-sign-white p-4">
                    <dt className="font-display text-xl font-extrabold">{t.term}</dt>
                    <dd className="mt-1">{t.definition}</dd>
                    <dd className="mt-1 text-ink-soft">Example: {t.example}</dd>
                    {t.lesson && lesson && <dd className="mt-2 text-sm"><Link href={lessonHref(t.lesson)}>Appears in {t.lesson}, {lesson.title}</Link></dd>}
                  </div>
                );
              })}
            </dl>
          </section>
        ))}
      </div>
    </div>
  );
}
