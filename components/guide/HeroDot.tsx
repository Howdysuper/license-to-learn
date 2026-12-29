"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TOUR } from "@/content/dot";
import { nextStop } from "@/lib/progress/next";
import { useProgress } from "@/lib/progress/store";
import { Dot } from "./Dot";
import { SoundButton, useVoice } from "./Speech";
import { useTour } from "./ride";

export function HeroDot() {
  const next = nextStop(useProgress(s => s.progress));
  const voice = useVoice(TOUR[0].say);
  return <div className="welcome-driver">
    <Dot mood="wave" talking={voice.talking} className="welcome-wendy" />
    <div className="welcome-lines">
      <div className="flex items-center gap-2"><strong className="font-display text-xl">Buckle up! I’m Wendy.</strong><SoundButton voice={voice} /></div>
      <p>I’m your driving instructor. Scroll to drive, or follow me through all {TOUR.length} stops.</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Link href={TOUR[1].path} onClick={()=>useTour.getState().setActive(true)} className="btn btn-yellow">Tour the whole site <ArrowRight size={18} aria-hidden /></Link>
        <Link href={next.href} onClick={()=>useTour.getState().setActive(false)} className="font-bold text-on-dark underline">{next.kind === "first" ? "Start Lesson 1.1" : "Resume course"}</Link>
      </div>
    </div>
  </div>;
}
