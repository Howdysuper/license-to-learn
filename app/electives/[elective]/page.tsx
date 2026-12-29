// app/electives/[elective]/page.tsx: an elective: three short reads and a check; finishing counts toward an endorsement.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ELECTIVES, electiveBySlug } from "@/content/electives";
import { PageHead } from "@/components/site/PageHead";
import { LessonCheck, ListenButton } from "@/components/lesson/LessonView";
import { LessonGuide, NextStep } from "@/components/guide/LessonGuide";
import { Rich } from "@/components/ui/Rich";

export const dynamicParams = false;
export function generateStaticParams() {
  return ELECTIVES.map((e) => ({ elective: e.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ elective: string }> }): Promise<Metadata> {
  const { elective } = await params;
  const e = electiveBySlug(elective);
  return e ? { title: `${e.id} ${e.title}`, description: e.intro } : {};
}

export default async function ElectivePage({ params }: { params: Promise<{ elective: string }> }) {
  const { elective } = await params;
  const e = electiveBySlug(elective);
  if (!e) notFound();
  return (
    <article>
      <PageHead scene="electives" small className="max-md:[&>.container-road]:pb-6" crumbs={[{ href: "/", label: "Home" }, { href: "/electives/", label: "Electives" }, { label: e.id }]} over={`Elective ${e.id}`} title={e.title} lead={e.intro}>
        <span className="chip">{e.minutes} min</span>
        <span className="chip">Endorsement {e.endorsement}: {e.endorsementName}</span>
        <ListenButton targetId="elective-body" />
      </PageHead>
      <div className="container-road py-5">
      <div className="mb-6 max-w-3xl"><LessonGuide lessonId={e.id} step="read" questions={e.check.map((q) => q.id)} /></div>
      <div id="elective-body" className="measure grid gap-10">
        {e.readings.map((r, i) => (
          <section key={r.title} className="prose-road">
            <h2 id={i === 0 ? "lesson-read" : undefined} tabIndex={-1}>{r.title}</h2>
            <Rich blocks={r.body} />
          </section>
        ))}
      </div>
      <NextStep lessonId={e.id} to="guide-check" label="Next: the lesson check" />
      <section className="mt-12 max-w-3xl" aria-labelledby="ch-h">
        <h2 id="ch-h" className="text-3xl">Check</h2>
        <p className="mt-1 text-ink-soft">{e.needs}</p>
        <div className="mt-5"><LessonCheck lessonId={e.id} questions={e.check} next={{ href: "/license/", label: "See your license" }} /></div>
      </section>
      </div>
    </article>
  );
}
