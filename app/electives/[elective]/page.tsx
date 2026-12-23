// app/electives/[elective]/page.tsx: an elective: three short reads and a check; finishing counts toward an endorsement.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ELECTIVES, electiveBySlug } from "@/content/electives";
import { PageHead } from "@/components/site/PageHead";
import { LessonCheck, ListenButton } from "@/components/lesson/LessonView";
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
      <PageHead scene="electives" small crumbs={[{ href: "/", label: "Home" }, { href: "/electives/", label: "Electives" }, { label: e.id }]} over={`Elective ${e.id}`} title={e.title} lead={e.intro}>
        <span className="chip">{e.minutes} min</span>
        <span className="chip">Endorsement {e.endorsement}: {e.endorsementName}</span>
        <ListenButton targetId="elective-body" />
      </PageHead>
      <div className="container-road py-10">
      <div id="elective-body" className="measure grid gap-10">
        {e.readings.map((r) => (
          <section key={r.title} className="prose-road">
            <h2>{r.title}</h2>
            <Rich blocks={r.body} />
          </section>
        ))}
      </div>
      <section className="mt-12 max-w-3xl" aria-labelledby="ch-h">
        <h2 id="ch-h" className="text-3xl">Check</h2>
        <p className="mt-1 text-ink-soft">{e.needs}</p>
        <div className="mt-5"><LessonCheck lessonId={e.id} questions={e.check} next={{ href: "/license/", label: "See your license" }} /></div>
      </section>
      </div>
    </article>
  );
}
