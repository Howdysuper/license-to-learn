"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, X } from "lucide-react";
import { ELECTIVES_META, LESSONS, lessonHref } from "@/content/catalog";
import { useStored } from "@/lib/useStored";
import { goToStep, guideKey } from "./LessonGuide";
import { FAQ, helpFor } from "@/content/dot";
import { nextStop } from "@/lib/progress/next";
import { useProgress } from "@/lib/progress/store";
import { Dot } from "./Dot";
import { SoundButton, Speech, useVoice } from "./Speech";
import { Tour } from "./Tour";
import { ASK_DOT, touring, useTour } from "./ride";

export function AskDot() {
  const pathname = usePathname() ?? "/";
  const active = useTour(s=>s.active), speaking=useTour(s=>s.speak);
  const [openOn,setOpenOn]=useState<string|null>(null);
  const open=openOn===pathname;
  const button=useRef<HTMLButtonElement>(null), companion=useRef<HTMLDivElement>(null);
  const [position,setPosition]=useStored("ltl.wendy.side");
  useEffect(()=>{
    if (pathname === "/") {
      // Begin with the instructor on the road; leaving via a section link
      // continues her walkthrough unless the visitor chose independent study.
      let welcome = location.hash === "#tour";
      try { welcome ||= !sessionStorage.getItem("ltl.welcome.v2"); sessionStorage.setItem("ltl.welcome.v2","seen"); } catch { /* no storage */ }
      useTour.getState().setActive(welcome);
    }
    else if (touring()) useTour.setState({active:true});
  },[pathname]);
  useEffect(()=>{
    const show=()=>{useTour.getState().setActive(false);setOpenOn(pathname);};
    window.addEventListener(ASK_DOT,show);
    return ()=>window.removeEventListener(ASK_DOT,show);
  },[pathname]);
  useEffect(()=>{
    const node=companion.current;
    if (!node) return;
    let timer=0;
    const move=(y:number)=>{
      if (open || node.matches(":hover,:focus-within") || innerWidth<900) return;
      const room=Math.max(0,innerHeight-245);
      node.style.setProperty("--follow",Math.min(room,Math.max(0,innerHeight-y-100))+"px");
    };
    const pointer=(e:PointerEvent)=>{
      if (e.pointerType!=="mouse" || (position==="left" ? e.clientX<130 : e.clientX>innerWidth-160)) return;
      move(e.clientY);
      const x= (e.clientX/innerWidth-.5)*7;
      node.style.setProperty("--gaze",(position==="left" ? x : -x)+"px");
    };
    const scroll=()=>{
      const welcome=document.querySelector(".welcome-wendy");
      node.classList.toggle("at-start", !!welcome && welcome.getBoundingClientRect().bottom>115 && !open);
      node.classList.add("keeping-up"); clearTimeout(timer);
      timer=window.setTimeout(()=>node.classList.remove("keeping-up"),360);
    };
    const focus=(e:FocusEvent)=>{ if(e.target instanceof HTMLElement && !node.contains(e.target)) move(e.target.getBoundingClientRect().top); };
    scroll(); window.addEventListener("scroll",scroll,{passive:true});window.addEventListener("pointermove",pointer,{passive:true});window.addEventListener("focusin",focus);
    return ()=>{clearTimeout(timer);window.removeEventListener("scroll",scroll);window.removeEventListener("pointermove",pointer);window.removeEventListener("focusin",focus);};
  },[pathname,open,active,position]);
  if(active && pathname!=="/") return <Tour pathname={pathname}/>;
  const close=()=>{setOpenOn(null);button.current?.focus();};
  const tour=()=>{setOpenOn(null);useTour.getState().setActive(true);};
  return <div ref={companion} className={"no-print companion"+(open?" is-open":"")+(position==="left"?" is-left":"")} onKeyDown={e=>{if(e.key==="Escape")close();}}>
    {open && <Panel pathname={pathname} close={close} tour={tour} />}
    {!open && pathname !== "/" && <Link href="/modules/" onClick={tour} className="quick-route">Site tour →</Link>}
    <div className="buddy-figure">
      <button ref={button} aria-label="Ask Wendy" aria-expanded={open} title="Ask Wendy" onClick={()=>setOpenOn(open?null:pathname)} className="wendy-friend flex">
        <Dot mood={open?"wave":"point"} talking={open || speaking} className="w-full" />
        <span className="friend-label">{open?"Close":"Ask Wendy"}</span>
      </button>
      {!open && <button type="button" title="Move Wendy to the other side" aria-label="Move Wendy to the other side" className="move-wendy" onClick={()=>setPosition(position==="left"?"right":"left")}>↔</button>}
    </div>
  </div>;
}

function Panel({ pathname, close, tour }: { pathname: string; close: () => void; tour: () => void }) {
  const [asked, setAsked] = useState<number | null>(null);
  const progress = useProgress((s) => s.progress);
  const title = useRef<HTMLHeadingElement>(null);
  const help = helpFor(pathname), next = nextStop(progress), said = asked === null ? help.what : FAQ[asked].say;
  const lesson = [...LESSONS, ...ELECTIVES_META].find((l) => lessonHref(l.id) === pathname);
  const [, setHidden] = useStored(guideKey(lesson?.id ?? ""));
  const voice = useVoice(asked === null ? `${help.what} ${help.todo}` : said);
  useEffect(() => title.current?.focus({ preventScroll: true }), [asked]);
  return (
    <section id="ask-dot" aria-labelledby="ask-dot-title" className="ask-thought animate-rise max-h-[calc(100svh-var(--header-h)-8.5rem)] w-[min(24rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border-2 border-ink bg-sign-white p-4 text-ink shadow-[0_24px_50px_-12px_rgb(0_0_0/0.5)]">
      <div className="flex items-start gap-3">
        <h2 ref={title} id="ask-dot-title" tabIndex={-1} className="flex-1 self-center text-xl outline-none">{asked === null ? "What's this page?" : FAQ[asked].ask}</h2>
        <div className="-mr-2 -mt-2 flex"><SoundButton voice={voice} /><button type="button" onClick={close} aria-label="Close" className="grid h-11 w-11 place-items-center rounded-md text-ink-soft hover:bg-paper-2 hover:text-ink"><X size={20} aria-hidden /></button></div>
      </div>
      <Speech text={said} className="mt-3 leading-snug" />
      {asked === null && <p className="mt-2 leading-snug"><strong>What to do:</strong> {help.todo}</p>}
      <div className="mt-4 grid gap-2">
        <Link className="btn btn-yellow" href="/modules/" onClick={tour}>Tour the whole site <ArrowRight size={17}/></Link>
        {lesson ? <button type="button" className="btn btn-primary" onClick={() => { setHidden(""); close(); goToStep("guide-read"); }}>Walk me through this lesson</button> : next.href !== pathname && <Link href={next.href} className="btn btn-primary btn-sm min-h-11">{next.kind === "resume" ? "Back to" : next.kind === "first" ? "Start" : "Next:"} {next.title} <ArrowRight size={16} aria-hidden /></Link>}
      </div>
      <h3 className="mt-4 text-base">Ask me something</h3>
      <ul className="mt-1.5 flex flex-wrap gap-1.5">
        {asked !== null && <li><Ask onClick={() => setAsked(null)}>What&apos;s this page?</Ask></li>}
        {FAQ.map((f, i) => i !== asked && <li key={f.ask}><Ask onClick={() => setAsked(i)}>{f.ask}</Ask></li>)}
      </ul>
    </section>
  );
}
const CHIP = "inline-flex items-center text-ink no-underline min-h-10 rounded-full border border-rule-strong bg-sign-white px-3.5 py-1 text-left text-base font-semibold leading-snug hover:border-ink hover:bg-yellow-tint";
const Ask = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => <button type="button" onClick={onClick} className={CHIP}>{children}</button>;
