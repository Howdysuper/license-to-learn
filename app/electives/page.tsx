// app/electives/page.tsx: the two optional electives that add endorsements to your license.
import type { Metadata } from "next";
import Link from "next/link";
import { ELECTIVES } from "@/content/electives";
import { Breadcrumb } from "@/components/lesson/Breadcrumb";

export const metadata: Metadata = { title: "Electives", description: "Optional endorsements: AI and your future career, and creating with AI." };

export default function ElectivesPage() {
  return (
    <div className="container-road py-10">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { href: "/modules/", label: "Modules" }, { label: "Electives" }]} />
      <h1 className="mt-6 text-[clamp(2.8rem,6.5vw,5rem)] font-black">Electives</h1>
      <p className="mt-3 max-w-[56ch] text-xl">Like a motorcycle or commercial endorsement on a real license: optional extras that show something more.</p>
      <ul className="mt-10 grid gap-6 md:grid-cols-2">
        {ELECTIVES.map((e) => (
          <li key={e.id} className="rounded-lg border-2 border-ink bg-sign-white p-6">
            <p className="font-code font-bold text-blue">{e.id}, {e.minutes} min</p>
            <h2 className="mt-1 text-3xl"><Link href={`/electives/${e.slug}/`} className="text-ink">{e.title}</Link></h2>
            <p className="mt-2">{e.intro}</p>
            <p className="mt-3 text-ink-soft">Endorsement {e.endorsement} ({e.endorsementName}): {e.needs}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
