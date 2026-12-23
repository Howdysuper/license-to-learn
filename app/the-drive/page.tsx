// app/the-drive/page.tsx: The Drive, the behind-the-wheel half of the license test. One school night, three
// assignments and an AI assistant. The student isn't told what is scored until the replay.
import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/site/PageHead";
import { Drive } from "@/components/drive/Drive";

export const metadata: Metadata = { title: "The Drive", description: "The behind-the-wheel half of the AI license test: one school night, three assignments, an AI assistant, and a morning that depends on what you did." };

export default function TheDrivePage() {
  return (
    <>
    <PageHead scene="tests" small crumbs={[{ href: "/", label: "Home" }, { label: "The Drive" }]} title="The Drive" lead="Every license has a written test and a driving test. This is the driving test." />
    <div className="container-road py-8">
      <Drive />
      <p className="mt-8 max-w-[70ch] text-ink-soft">The people, classes and AI replies are made up. The history facts and the real studies are listed on the <Link href="/references/#erie-canal">References page</Link>. One of the AI&apos;s sources each night is invented on purpose.</p>
    </div>
    </>
  );
}
