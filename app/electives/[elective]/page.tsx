// app/electives/[elective]/page.tsx: an elective: three short reads and a check; finishing counts toward an endorsement.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ELECTIVES, electiveBySlug } from "@/content/electives";
import { Breadcrumb } from "@/components/lesson/Breadcrumb";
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
    <article className="container-road py-10">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { href: "/electives/", label: "Electives" }, { label: e.id }]} />
      <h1 className="mt-6 text-[clamp(2.4rem,5.5vw,4rem)] font-black"><span className="text-ink-soft">{e.id}</span> {e.title}</h1>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="chip">{e.minutes} min</span>
        <span className="chip">Endorsement {e.endorsement}: {e.endorsementName}</span>
        <ListenButton targetId="elective-body" />
      </div>
      <p className="mt-4 max-w-[60ch] text-xl">{e.intro}</p>
      <div id="elective-body" className="measure mt-10 grid gap-10">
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
    </article>
  );
}
