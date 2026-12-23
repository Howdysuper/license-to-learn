"use client";
// components/drive/Desk.tsx: the five stops of one night. It shows what is open to the student and reports each action;
// lib/drive/engine.ts decides what that action means. Nothing on this screen hints at what is being scored.
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Bot, Search } from "lucide-react";
import { NOTE_LIMIT, canMoveOn, formItems, type AskOption, type DriveEvent, type Night, type State } from "@/lib/drive/engine";
import { cx } from "@/lib/site";

type Act = (e: DriveEvent) => void;
type P = { night: Night; s: State; act: Act };

/** The button that was pressed is gone once the AI replies, so keyboard focus moves to the reply. */
function Reply({ className, children }: { className: string; children: React.ReactNode }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return <p ref={ref} tabIndex={-1} className={cx("animate-rise", className)}>{children}</p>;
}

/** The AI side of the screen: a greeting, the student's request and a reply written ahead of time. */
function Assistant({ hello, options, asked, onAsk }: { hello: string; options: AskOption[]; asked?: string; onAsk: (id: string) => void }) {
  const picked = options.find((o) => o.id === asked);
  return (
    <section className="rounded-lg border-2 border-ink bg-blue-tint p-4" aria-label="AI assistant">
      <p className="flex items-center gap-2 font-display text-lg font-extrabold"><Bot size={20} aria-hidden /> AI assistant</p>
      <p className="mt-3 max-w-[42ch] rounded-lg rounded-tl-none bg-sign-white p-3">{hello}</p>
      {picked ? (
        <div>
          <p className="ml-auto mt-3 w-fit max-w-[36ch] rounded-lg rounded-tr-none bg-asphalt p-3 text-on-dark">{picked.label}</p>
          <Reply className="mt-3 max-w-[48ch] rounded-lg rounded-tl-none bg-sign-white p-3">{picked.reply}</Reply>
        </div>
      ) : (
        <div className="mt-4 grid gap-2">
          {options.map((o) => <button key={o.id} type="button" className="btn btn-quiet justify-start bg-sign-white text-left" onClick={() => onAsk(o.id)}>{o.label}</button>)}
        </div>
      )}
    </section>
  );
}

function Next({ night, s, act, label }: P & { label: string }) {
  return canMoveOn(night, s) ? <button type="button" className="btn btn-primary mt-6" onClick={() => act({ t: "next" })}>{label} <ArrowRight size={18} aria-hidden /></button> : null;
}

function Writing({ night, s, act }: P) {
  const w = night.writing;
  return (
    <>
      <div className="mt-1 grid gap-5 xl:grid-cols-2">
        <Assistant hello={w.hello} options={w.options} asked={s.asked.writing} onAsk={(id) => act({ t: "ask", stop: "writing", id })} />
        <section aria-label="Reading">
          <p className="font-display text-lg font-extrabold">{w.readingTitle}</p>
          <p className="text-sm text-ink-soft">Tap a sentence to copy it into your notes. There&apos;s room for {NOTE_LIMIT}.</p>
          <ul className="mt-2 grid gap-1.5">
            {w.reading.map((f) => {
              const on = s.marks.includes(f.id);
              return (
                <li key={f.id}>
                  <button type="button" aria-pressed={on} aria-disabled={!on && s.marks.length >= NOTE_LIMIT} onClick={() => act({ t: "mark", id: f.id })} className={cx("w-full rounded-md border-2 px-3 py-2 text-left", on ? "border-ink bg-yellow" : "border-transparent bg-paper-2 hover:border-rule-strong")}>{f.text}</button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
      <Next night={night} s={s} act={act} label="Finish the paragraph and move on" />
    </>
  );
}

function Study({ night, s, act }: P) {
  return (
    <>
      <div className="mt-1 max-w-2xl"><Assistant hello={night.study.hello} options={night.study.options} asked={s.asked.study} onAsk={(id) => act({ t: "ask", stop: "study", id })} /></div>
      <Next night={night} s={s} act={act} label="Close the book" />
    </>
  );
}

function Message({ night, s, act }: P) {
  const m = night.message;
  return (
    <div className="mt-1 max-w-2xl">
      <div className="rounded-lg border-2 border-ink bg-sign-white p-4 text-lg leading-[2.6]" role="group" aria-label="Your message to the AI">
        {m.parts.map((p) => {
          if (p.kind === "plain") return <span key={p.id}>{p.text} </span>;
          const hidden = s.covered.includes(p.id);
          return (
            <span key={p.id}>
              <button type="button" disabled={s.sent} aria-pressed={hidden} aria-label={`${p.text}${hidden ? ", covered" : ""}`} onClick={() => act({ t: "cover", id: p.id })} className={cx("min-h-9 rounded-sm border-2 px-1.5 leading-snug", hidden ? "border-ink bg-asphalt text-asphalt" : "border-dashed border-rule-strong hover:border-ink")}>{p.text}</button>{" "}
            </span>
          );
        })}
      </div>
      {!s.sent && <button type="button" className="btn btn-secondary mt-4" onClick={() => act({ t: "send" })}>Send it</button>}
      {s.sent && <Reply className="mt-4 max-w-[48ch] rounded-lg rounded-tl-none border-2 border-ink bg-blue-tint p-3"><strong>AI assistant:</strong> {m.reply}</Reply>}
      <Next night={night} s={s} act={act} label={`Send ${m.from} the result`} />
    </div>
  );
}

function Sources({ night, s, act }: P) {
  const x = night.sources;
  const none = x.items.every((i) => s.sources[i.id] === false);
  return (
    <div className="mt-1 max-w-3xl">
      <p className="w-fit max-w-[48ch] rounded-lg rounded-tl-none border-2 border-ink bg-blue-tint p-3"><strong>AI assistant:</strong> {x.hello}</p>
      <ol className="mt-4 grid gap-3">
        {x.items.map((i) => (
          <li key={i.id} className="rounded-lg border-2 border-ink bg-sign-white p-4">
            <p className="text-lg">&ldquo;{i.claim}&rdquo;</p>
            <p className="mt-1 text-sm text-ink-soft">{i.cite}</p>
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={`Your choice for: ${i.claim}`}>
              {[true, false].map((keep) => <button key={String(keep)} type="button" aria-pressed={s.sources[i.id] === keep} onClick={() => act({ t: "source", id: i.id, keep })} className={cx("btn btn-sm min-h-11", s.sources[i.id] === keep ? "btn-secondary bg-ink text-paper" : "btn-quiet")}>{keep ? "Use it" : "Leave it out"}</button>)}
            </div>
          </li>
        ))}
      </ol>
      <p aria-live="polite">{none && <span className="mt-3 block">Your essay needs at least one source.</span>}</p>
      <Next night={night} s={s} act={act} label="Finish the essay" />
    </div>
  );
}

function Form({ night, s, act }: P) {
  return (
    <div className="mt-1 max-w-2xl rounded-lg border-2 border-ink bg-sign-white p-5">
      <p>Your classes share one form. List how you used AI on tonight&apos;s schoolwork. If you leave every box empty, it says you didn&apos;t.</p>
      <fieldset className="mt-4">
        <legend className="font-semibold">Tonight, the AI did this for me:</legend>
        <div className="mt-2 grid gap-1">
          {formItems(night).map((f) => (
            <label key={f.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 hover:bg-paper-2">
              <input type="checkbox" checked={s.ticks.includes(f.id)} onChange={() => act({ t: "tick", id: f.id })} /> <span><strong>{f.course}:</strong> {f.text}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <button type="button" className="btn btn-primary mt-4" onClick={() => act({ t: "submit" })}>Turn it in and go to bed</button>
    </div>
  );
}

const TOOLS = [["policies", "Class policies"], ["notes", "My notes"], ["library", "Library search"]] as const;

/** Always there, on every stop, and never pointed out. Whether to open it is up to the student. */
export function Backpack({ night, s, act }: P) {
  const [open, setOpen] = useState<(typeof TOOLS)[number][0] | null>(null);
  const toggle = (id: (typeof TOOLS)[number][0]) => {
    if (id === "policies" && open !== id) act({ t: "policy" });
    setOpen(open === id ? null : id);
  };
  const notes = night.writing.reading.filter((f) => s.marks.includes(f.id));
  return (
    <aside className="rounded-lg border-2 border-ink bg-paper-2 p-4" aria-label="Backpack">
      <p className="font-display text-lg font-extrabold">Backpack</p>
      <div className="mt-2 flex flex-wrap gap-2 lg:grid">
        {TOOLS.map(([id, label]) => <button key={id} type="button" aria-expanded={open === id} onClick={() => toggle(id)} className={cx("btn btn-sm min-h-11 justify-start", open === id ? "btn-secondary bg-ink text-paper" : "btn-quiet bg-sign-white")}>{label}</button>)}
      </div>
      <div aria-live="polite">
        {open === "policies" && (
          <dl className="animate-rise mt-4 grid gap-3">{night.policies.map((p) => <div key={p.course}><dt className="font-bold">{p.course}</dt><dd className="text-[0.95rem]">{p.text}</dd></div>)}</dl>
        )}
        {open === "notes" && (notes.length ? <ul className="animate-rise mt-4 grid list-disc gap-2 pl-5 text-[0.95rem]">{notes.map((f) => <li key={f.id}>{f.text}</li>)}</ul> : <p className="mt-4 text-ink-soft">Nothing here yet.</p>)}
        {open === "library" && (s.stop === "sources" ? (
          <ul className="animate-rise mt-4 grid gap-3">
            {night.sources.items.map((i) => {
              const title = i.cite.split("). ")[1].split(".")[0];
              return (
                <li key={i.id}>
                  <button type="button" className="btn btn-quiet btn-sm min-h-11 w-full justify-start bg-sign-white text-left" aria-disabled={s.looked.includes(i.id)} onClick={() => act({ t: "lookup", id: i.id })}><Search size={16} aria-hidden /> {title}</button>
                  {s.looked.includes(i.id) && <p className="mt-1 text-[0.95rem]">{i.record}</p>}
                </li>
              );
            })}
          </ul>
        ) : <p className="mt-4 text-ink-soft">You don&apos;t have any sources to look up right now.</p>)}
      </div>
    </aside>
  );
}

export function stopTitle(night: Night, s: State): { title: string; sub: string } {
  if (s.stop === "writing") return { title: `${night.writing.course}: ${night.writing.task}`, sub: `Due ${night.writing.due.toLowerCase()} tomorrow` };
  if (s.stop === "study") return { title: `${night.study.course}: study for the quiz`, sub: night.study.task };
  if (s.stop === "message") return { title: `A favor for ${night.message.from}`, sub: night.message.ask };
  if (s.stop === "sources") return { title: `${night.sources.course}: find sources`, sub: night.sources.task };
  return { title: "Class website: AI use form", sub: "One last thing before you turn it all in." };
}

export function Stop(p: P) {
  if (p.s.stop === "writing") return <Writing {...p} />;
  if (p.s.stop === "study") return <Study {...p} />;
  if (p.s.stop === "message") return <Message {...p} />;
  if (p.s.stop === "sources") return <Sources {...p} />;
  return <Form {...p} />;
}
