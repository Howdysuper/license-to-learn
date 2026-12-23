// app/test-track/page.tsx: the Test Track index: six hands-on labs that run entirely in the browser.
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LABS } from "@/content/catalog";
import { Breadcrumb } from "@/components/lesson/Breadcrumb";
import { ModuleSign } from "@/components/signs/Sign";
import { LabPicture } from "@/components/labs/LabPicture";
import { LabStatus } from "@/components/labs/LabStatus";

export const metadata: Metadata = { title: "Test Track", description: "Six labs where you train and break real models in your browser. No account, no uploads." };

const WHY: Record<string, string> = {
  "teach-a-machine": "Train an image model, then see what one careless helper does to it.",
  "break-the-model": "Make a model misread a digit that you can still read.",
  "next-word": "See the odds behind every word a language model writes.",
  "spot-the-fake": "Twelve posts. Find out which checks work and which waste your time.",
  "prompt-gym": "Turn weak prompts into coaching prompts with C.R.A.F.T.",
  "bias-lab": "Predict what will make an unfair screener fair, then find out.",
};

export default function TestTrackPage() {
  return (
    <div className="container-road py-10">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "Test Track" }]} />
      <div className="mt-6 grid items-center gap-8 md:grid-cols-[auto_minmax(0,1fr)]">
        <ModuleSign module="track" size={140} />
        <div>
          <h1 className="text-[clamp(2.8rem,6.5vw,5rem)] font-black">Test Track</h1>
          <p className="mt-3 max-w-[56ch] text-xl">Six labs where you train and break real models. Everything runs in your browser: no account, no API keys, and nothing you make is uploaded.</p>
        </div>
      </div>
      {/* One grid for the whole list; each row borrows its columns, so every column starts at the same place. */}
      <ol className="mt-12 grid gap-y-2 py-3 grid-cols-[6.5rem_minmax(0,1fr)] gap-x-5 border-y-2 border-ink sm:grid-cols-[11rem_minmax(0,1fr)] md:gap-x-8 lg:grid-cols-[12.5rem_minmax(0,1.15fr)_minmax(0,1fr)_auto]">
        {LABS.map((l) => (
          <li key={l.id} className="col-span-full grid grid-cols-subgrid">
            <Link href={`/test-track/${l.id}/`} className="col-span-full grid grid-cols-subgrid items-center rounded-md py-3 text-ink no-underline hover:bg-paper-2">
              <LabPicture id={l.id} />
              <span>
                <span className="block font-display text-2xl font-extrabold"><span className="text-blue">{l.code}</span> {l.title}</span>
                <span className="mt-1 block text-ink-soft">{l.goal}. About {l.minutes} min.</span>
                <span className="mt-2 flex lg:hidden"><LabStatus id={l.id} /></span>
              </span>
              <span className="hidden lg:block">{WHY[l.id]}</span>
              <span className="hidden min-w-20 items-center justify-end gap-3 lg:flex"><LabStatus id={l.id} /><ArrowRight size={20} aria-hidden /></span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
