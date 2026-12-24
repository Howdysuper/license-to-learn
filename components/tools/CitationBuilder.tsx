"use client";
// components/tools/CitationBuilder.tsx: builds APA 7 and MLA 9 citations for AI output plus a disclosure statement,
// with copy buttons. Guided mode (Lesson 3.2) checks you can pick the correct APA and MLA versions.
import { useMemo, useState } from "react";
import { TOOL_PRESETS, apaChat, apaInText, apaTool, disclosure, mla, mlaInText, type CitationInput } from "@/lib/tools/citation";
import { useProgress } from "@/lib/progress/store";
import { cx } from "@/lib/site";

const USES = ["brainstorm topics", "quiz me on my notes", "explain a concept", "give feedback on my draft", "check my grammar", "suggest counterarguments"];

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function CopyRow({ label, text }: { label: string; text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="rounded-md border-2 border-rule-strong bg-sign-white p-3">
      <p className="text-sm font-semibold">{label}</p>
      <p className="mt-1 break-words font-code text-[0.9rem]">{text}</p>
      <button type="button" className="btn btn-quiet btn-sm mt-2" onClick={() => { navigator.clipboard?.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

export function CitationBuilder() {
  const [c, setC] = useState<CitationInput>({ ...TOOL_PRESETS[0], version: "GPT-5", date: today(), prompt: "Explain the causes of the Dust Bowl", chatTitle: "Causes of the Dust Bowl", shareUrl: "" });
  const [uses, setUses] = useState<string[]>(["brainstorm topics"]);
  const [own, setOwn] = useState("All writing and analysis are my own.");
  const dispatch = useProgress((s) => s.dispatch);
  const [counted, setCounted] = useState(false);
  const set = (patch: Partial<CitationInput>) => {
    setC((o) => ({ ...o, ...patch }));
    if (!counted) {
      dispatch({ type: "tool", tool: "citation" });
      setCounted(true);
    }
  };

  return (
    <div className="grid gap-6 rounded-lg border-2 border-ink bg-paper-2 p-4 sm:p-5 lg:grid-cols-2">
      <div className="grid content-start gap-3">
        <label className="block">
          <span className="text-sm font-semibold">AI tool</span>
          <select className="field mt-1" value={c.tool} onChange={(e) => { const p = TOOL_PRESETS.find((t) => t.tool === e.target.value); set(p ? { ...p } : { tool: e.target.value }); }}>
            {TOOL_PRESETS.map((t) => <option key={t.tool}>{t.tool}</option>)}
          </select>
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block"><span className="text-sm font-semibold">Company</span><input className="field mt-1" value={c.company} onChange={(e) => set({ company: e.target.value })} /></label>
          <label className="block"><span className="text-sm font-semibold">Model</span><input className="field mt-1" value={c.version} onChange={(e) => set({ version: e.target.value })} /></label>
          <label className="block"><span className="text-sm font-semibold">Date you used it</span><input type="date" className="field mt-1" value={c.date} onChange={(e) => set({ date: e.target.value || today() })} /></label>
          <label className="block"><span className="text-sm font-semibold">Web address</span><input className="field mt-1" value={c.url} onChange={(e) => set({ url: e.target.value })} /></label>
        </div>
        <label className="block"><span className="text-sm font-semibold">Title of the chat (for APA)</span><input className="field mt-1" value={c.chatTitle} onChange={(e) => set({ chatTitle: e.target.value })} /></label>
        <label className="block"><span className="text-sm font-semibold">Share link to the chat</span><input className="field mt-1" value={c.shareUrl} placeholder="https://chatgpt.com/share/..." onChange={(e) => set({ shareUrl: e.target.value })} /></label>
        <label className="block"><span className="text-sm font-semibold">Your prompt (for MLA)</span><input className="field mt-1" value={c.prompt} onChange={(e) => set({ prompt: e.target.value })} /></label>
        <fieldset>
          <legend className="text-sm font-semibold">How did you use it? (for the disclosure)</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {USES.map((u) => (
              <label key={u} className="chip cursor-pointer has-[:checked]:border-green has-[:checked]:bg-green-tint">
                <input type="checkbox" className="h-4 w-4" checked={uses.includes(u)} onChange={(e) => setUses((s) => (e.target.checked ? [...s, u] : s.filter((x) => x !== u)))} /> {u}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block"><span className="text-sm font-semibold">What was your own work?</span><input className="field mt-1" value={own} onChange={(e) => setOwn(e.target.value)} /></label>
      </div>
      <div className="grid content-start gap-3" aria-live="polite">
        <CopyRow label="APA 7, for the chat you quoted" text={apaChat(c)} />
        <CopyRow label="APA 7, for the tool in general" text={apaTool(c)} />
        <CopyRow label="APA in-text citation" text={apaInText(c)} />
        <CopyRow label="MLA 9 works-cited entry" text={mla(c)} />
        <CopyRow label="MLA in-text citation" text={mlaInText(c)} />
        <CopyRow label="Disclosure statement" text={disclosure(c, uses, own)} />
        <p className="text-sm text-ink-soft">A share link lets anyone who has it read that chat, so check it for private details first. In APA, put the chat title and tool name in italics. In MLA, only the tool name. Your teacher&apos;s format rules come first.</p>
      </div>
    </div>
  );
}

export function CitationGuided() {
  const dispatch = useProgress((s) => s.dispatch);
  const base: CitationInput = { tool: "Claude", company: "Anthropic", version: "Claude Opus", date: "2027-03-03", prompt: "Summarize the main causes of the Dust Bowl", url: "https://claude.ai", chatTitle: "Causes of the Dust Bowl", shareUrl: "https://claude.ai/share/example" };
  const options = useMemo(() => ({
    apa: [
      { text: "Claude. (2027, March 3). Causes of the Dust Bowl. Anthropic.", ok: false, why: "The company is the author, not the tool. It also needs the bracketed description and the link." },
      { text: apaChat(base), ok: true, why: "You quoted one chat, so: company, full date, chat title, [Generative AI chat], tool, share link." },
      { text: "Anthropic. (2027). Claude [Large language model]. https://claude.ai", ok: false, why: "That cites the tool in general. You quoted one chat, so point your reader to that chat." },
    ],
    mla: [
      { text: mla(base), ok: true, why: "Prompt description, tool, model, company, date, share link." },
      { text: "Anthropic. Claude. 3 Mar. 2027, claude.ai.", ok: false, why: "MLA starts with a description of your prompt in quotation marks." },
      { text: "\"Summarize the main causes of the Dust Bowl.\" Claude, 2027.", ok: false, why: "Missing the word prompt, the model, the company, the full date and the link." },
    ],
  }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [pick, setPick] = useState<{ apa: number | null; mla: number | null }>({ apa: null, mla: null });
  const choose = (k: "apa" | "mla", i: number) => {
    const next = { ...pick, [k]: i };
    setPick(next);
    if (next.apa !== null && next.mla !== null && options.apa[next.apa].ok && options.mla[next.mla].ok) dispatch({ type: "flag", flag: "cite-apa-mla" });
  };

  return (
    <div className="grid gap-5">
      <div className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-5">
        <p>On March 3, 2027 you asked <strong>Claude</strong> (Anthropic, Claude Opus model, claude.ai): &ldquo;Summarize the main causes of the Dust Bowl.&rdquo; You quoted one sentence and saved a share link. The chat is titled &ldquo;Causes of the Dust Bowl.&rdquo; Pick the correct citation in each style.</p>
        {(["apa", "mla"] as const).map((k) => (
          <fieldset key={k} className="mt-5">
            <legend className="font-display text-lg font-extrabold">{k === "apa" ? "APA 7" : "MLA 9"}</legend>
            <div className="mt-2 grid gap-2">
              {options[k].map((o, i) => {
                const chosen = pick[k] === i;
                return (
                  <button key={i} type="button" onClick={() => choose(k, i)} aria-pressed={chosen} className={cx("rounded-md border-2 p-3 text-left font-code text-[0.88rem]", !chosen ? "border-rule-strong hover:border-ink" : o.ok ? "border-green bg-green-tint" : "border-red bg-red-tint")}>
                    {o.text}
                    {chosen && <span className="mt-1 block font-body text-[0.9rem]">{o.ok ? "Correct. " : "Not quite. "}{o.why}</span>}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>
      <details className="rounded-lg border-2 border-rule-strong p-4" open>
        <summary className="cursor-pointer font-semibold">Now build your own with the Citation Builder</summary>
        <div className="mt-4"><CitationBuilder /></div>
      </details>
    </div>
  );
}
