// app/references/page.tsx: the Reference page with all four required items: (1) sources, (2) written permissions,
// (3) Student Copyright Checklist PDF, (4) Resources and AI Reflection PDF. Also documents every framework used.
import type { Metadata } from "next";
import { REFERENCES } from "@/content/references";
import { Breadcrumb } from "@/components/lesson/Breadcrumb";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "References", description: "Sources, permissions, the Student Copyright Checklist, the Resources and AI Reflection, and every framework and library used." };

const GROUPS = ["Research and statistics", "Frameworks and standards", "Style guides", "Rules and events", "Libraries and tools", "Fonts and icons", "Datasets"] as const;

export default function ReferencesPage() {
  let n = 0;
  const numbered = new Map(REFERENCES.map((r) => [r.id, ++n]));
  return (
    <div className="container-road py-10">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "References" }]} />
      <h1 className="mt-6 text-[clamp(2.8rem,6.5vw,5rem)] font-black">References</h1>
      <p className="mt-3 max-w-[62ch] text-xl">Every source, permission and tool behind this site. Citation chips in lessons link straight to the entries below.</p>

      <nav aria-label="On this page" className="mt-8">
        <ol className="flex flex-wrap gap-2">
          {[["#sources", "1. Sources"], ["#permissions", "2. Permissions"], ["#copyright-checklist", "3. Copyright Checklist"], ["#ai-reflection", "4. AI Reflection"], ["#technology", "Technology used"]].map(([h, l]) => (
            <li key={h}><a href={h} className="chip min-h-11 px-4 no-underline">{l}</a></li>
          ))}
        </ol>
      </nav>

      <section id="sources" className="mt-12" aria-labelledby="src-h">
        <h2 id="src-h" className="text-3xl">1. Sources (APA 7)</h2>
        <div className="mt-6 grid gap-10">
          {GROUPS.map((g) => {
            const items = REFERENCES.filter((r) => r.group === g);
            if (!items.length) return null;
            return (
              <div key={g} id={g === "Libraries and tools" ? "technology" : undefined}>
                <h3 className="border-b-2 border-ink pb-1 text-xl">{g}</h3>
                <ol className="mt-4 grid gap-4">
                  {items.map((r) => (
                    <li key={r.id} id={r.id} className="grid scroll-mt-40 grid-cols-[2.5rem_minmax(0,1fr)] gap-3">
                      <span className="font-code font-bold text-blue">{numbered.get(r.id)}</span>
                      <div>
                        <p className="pl-6 -indent-6">{r.apa} {r.url && <a href={r.url} rel="noopener noreferrer" className="break-words">{r.url}</a>}</p>
                        <p className="mt-1 text-[0.95rem] text-ink-soft">{r.note}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
        </div>
        <p className="mt-8 text-ink-soft">All links checked {SITE.lastChecked}. All pages were developed during the 2026-27 school year.</p>
      </section>

      <section id="permissions" className="mt-14 rounded-lg border-2 border-ink bg-sign-white p-6" aria-labelledby="perm-h">
        <h2 id="perm-h" className="text-3xl">2. Written permissions for copyrighted material</h2>
        <p className="mt-3 max-w-[70ch] text-lg">No copyrighted material requiring permission is used on this site. All text, lesson content, diagrams, road-sign artwork, lab data and scenarios are original work by the team. Fonts, icons and code libraries are used under the open licenses listed above (SIL Open Font License, MIT, ISC and Apache 2.0). The site contains no photographs. If we add any asset that needs permission, the signed permission letter will be linked here.</p>
      </section>

      <section id="copyright-checklist" className="mt-8 rounded-lg border-2 border-ink bg-sign-white p-6" aria-labelledby="cc-h">
        <h2 id="cc-h" className="text-3xl">3. Student Copyright Checklist</h2>
        <p className="mt-3 max-w-[70ch] text-lg">The completed TSA Student Copyright Checklist (1 page).</p>
        <a href="/pdf/student-copyright-checklist.pdf" className="btn btn-primary mt-4">Open the Student Copyright Checklist (PDF)</a>
      </section>

      <section id="ai-reflection" className="mt-8 rounded-lg border-2 border-ink bg-sign-white p-6" aria-labelledby="air-h">
        <h2 id="air-h" className="text-3xl">4. Resources and AI Reflection</h2>
        <p className="mt-3 max-w-[70ch] text-lg">Our rule: AI assists; people decide, verify and can explain every line. The reflection lists the AI and non-AI tools we used, the decisions they shaped (for example, choosing a rule-based Prompt Gym instead of a live chatbot that would need a server and an API key), where we chose not to use AI, and our reasoning on privacy, bias, accuracy, copyright and energy use.</p>
        <a href="/pdf/resources-and-ai-reflection.pdf" className="btn btn-primary mt-4">Open the Resources and AI Reflection (PDF)</a>
      </section>

      <section className="mt-8 rounded-lg bg-paper-2 p-6" aria-labelledby="tech-h">
        <h2 id="tech-h" className="text-2xl">Technology statement</h2>
        <p className="mt-2 max-w-[70ch]">Built with Next.js (static export), React, TypeScript and Tailwind CSS, with TensorFlow.js for Lab L1. These frameworks are documented above as the 2027-28 rules require. <strong>No website builder, CMS, pre-built theme, database or login is used.</strong> The site is plain static files hosted 24/7.</p>
      </section>
    </div>
  );
}
