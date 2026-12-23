// app/the-drive/page.tsx: The Drive, the behind-the-wheel half of the license test. One school night, three
// assignments and an AI assistant. The student isn't told what is scored until the replay.
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/lesson/Breadcrumb";
import { Drive } from "@/components/drive/Drive";

export const metadata: Metadata = { title: "The Drive", description: "The behind-the-wheel half of the AI license test: one school night, three assignments, an AI assistant, and a morning that depends on what you did." };

export default function TheDrivePage() {
  return (
    <div className="container-road py-10">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "The Drive" }]} />
      <h1 className="mt-6 text-[clamp(2.8rem,6.5vw,5rem)] font-black">The Drive</h1>
      <p className="mt-3 max-w-[56ch] text-xl">Every license has a written test and a driving test. This is the driving test.</p>
      <div className="mt-8"><Drive /></div>
      <p className="mt-8 max-w-[70ch] text-ink-soft">The people, classes and AI replies are made up. The history facts and the real studies are listed on the <Link href="/references/#erie-canal">References page</Link>. One of the AI&apos;s sources each night is invented on purpose.</p>
    </div>
  );
}
