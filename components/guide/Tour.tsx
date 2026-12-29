"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { TOUR, helpFor } from "@/content/dot";
import { nextStop } from "@/lib/progress/next";
import { useProgress } from "@/lib/progress/store";
import { useTour } from "./ride";
import { Dot } from "./Dot";
import { SoundButton, useVoice } from "./Speech";

// One navigator in the shared layout, not a dialog. Nothing covers or disables the page.
export function Tour({ pathname }: { pathname: string }) {
  const index = TOUR.findIndex(s => s.path === pathname);
  const visit = TOUR[index];
  const next = nextStop(useProgress(s => s.progress));
  const line = visit?.say ?? helpFor(pathname).todo;
  const voice = useVoice(line);
  const end = () => useTour.getState().setActive(false);
  const target = visit?.target ?? "main h1";
  const buddy = useRef<HTMLDivElement>(null);
  const last = index === TOUR.length - 1;
  useEffect(() => {
    const el = buddy.current;
    let focus: HTMLElement | null = null, timer = 0, count = 0, raf = 0;
    const follow = () => {
      raf = 0;
      if (!focus || !el) return;
      const r = focus.getBoundingClientRect();
      const y = Math.min(innerHeight - 130, Math.max(160, r.top + Math.min(68,r.height/2)));
      el.style.setProperty("--guide-y", y + "px");
      el.dataset.aim = r.top < 72 ? "up" : r.top > innerHeight - 100 ? "down" : "across";
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(follow); };
    const find = () => {
      focus = target.split(", ").map(selector => document.querySelector<HTMLElement>(selector)).find(node => node && node.getBoundingClientRect().height) ?? null;
      if (!focus && count++ < 24) { timer = window.setTimeout(find,80); return; }
      focus ??= document.querySelector<HTMLElement>("main h1");
      if (!focus) return;
      focus.classList.add("wendy-target");
      const b = focus.getBoundingClientRect();
      const room = innerHeight - (matchMedia("(min-width: 1050px)").matches ? 90 : 290);
      window.scrollTo({top:scrollY + b.top - 98 - Math.max(0,(room - Math.min(320,b.height))/3), behavior:"instant"});
      follow();
    };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.querySelector("dialog[open]")) useTour.getState().setActive(false); };
    timer=window.setTimeout(find,65);
    window.addEventListener("scroll",queue,{passive:true}); window.addEventListener("resize",queue); window.addEventListener("keydown",key);
    return () => { clearTimeout(timer); cancelAnimationFrame(raf); focus?.classList.remove("wendy-target"); window.removeEventListener("scroll",queue); window.removeEventListener("resize",queue); window.removeEventListener("keydown",key); };
  },[pathname,target]);
  const show = () => document.querySelector(".wendy-target")?.scrollIntoView({block:"center",behavior:"instant"});
  return <aside className="no-print guide-rail" aria-label="Wendy’s site tour">
    <div className="coach-pilot" ref={buddy}>
      <button className="guide-figure" title="Point out this stop again" aria-label="Show me where" onClick={show}><Dot mood="point" talking={voice.talking} className="w-full" /></button>
      <div className="coach-speech">
        <div className="flex items-center gap-1"><span className="mr-auto font-bold text-green">{index < 0 ? 'Detour' : `Stop ${index+1} / ${TOUR.length}`}</span><SoundButton voice={voice}/><button aria-label="End tour" className="grid h-11 w-11 place-items-center" onClick={end}><X size={20}/></button></div>
        <div aria-live="polite" aria-atomic="true"><h2 className="font-display text-xl font-black">{visit?.title ?? "A quick detour"}</h2><p className="mt-1 leading-snug">{line}</p></div>
        <div className="coach-actions flex items-center gap-2">
          {index>0 && <Link className="btn btn-quiet" href={TOUR[index-1].path} onClick={index===1 ? end : undefined} aria-label="Previous tour stop"><ArrowLeft size={18}/></Link>}
          <Link className="btn btn-primary grow" href={last ? next.href : TOUR[Math.max(1,index+1)].path} onClick={last ? end : undefined}>{last ? "Finish tour" : index<0 ? "Restart tour" : "Next stop"} <ArrowRight size={17} /></Link>
        </div>
      </div>
    </div>
  </aside>;
}
