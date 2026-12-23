"use client";
// components/site/SearchPalette.tsx: Ctrl/Cmd+K site search across lessons, labs, tools and the glossary.
// Adapted from the open-source "Command Palette" by vovalopuh13 (21st.dev): kept its fuzzy match and
// combobox/listbox keyboard model; restyled with our tokens and removed decorative tilt and glow.
import * as React from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { ELECTIVES_META, LABS, LESSONS, MODULES, TOOLS, labHref, lessonHref } from "@/content/catalog";
import type { GlossaryTerm } from "@/content/types";

type Item = { id: string; group: string; title: string; subtitle?: string; keywords?: string; href: string };

function buildItems(glossary: GlossaryTerm[]): Item[] {
  const items: Item[] = [];
  for (const l of LESSONS) {
    const m = MODULES.find((x) => x.slug === l.module)!;
    items.push({ id: `l-${l.id}`, group: "Lessons", title: `${l.id} ${l.title}`, subtitle: `${m.title}, ${l.minutes} min`, href: lessonHref(l.id) });
  }
  for (const e of ELECTIVES_META) items.push({ id: `e-${e.id}`, group: "Lessons", title: `${e.id} ${e.title}`, subtitle: "Elective", href: lessonHref(e.id) });
  for (const m of MODULES) items.push({ id: `m-${m.slug}`, group: "Modules", title: `Module ${m.number}: ${m.title}`, subtitle: m.short, href: `/modules/${m.slug}/` });
  for (const lab of LABS) items.push({ id: `lab-${lab.id}`, group: "Test Track labs", title: `${lab.code} ${lab.title}`, subtitle: lab.goal, href: labHref(lab.id) });
  for (const t of TOOLS) items.push({ id: `t-${t.slug}`, group: "Toolkit", title: t.title, subtitle: t.blurb, href: `/toolkit/${t.slug}/` });
  const pages: [string, string, string][] = [
    ["Garage", "Your dashboard: miles, badges, route map", "/garage/"],
    ["Road Test", "20 mixed questions, the written test", "/road-test/"],
    ["The Drive", "One school night, the driving test", "/the-drive/"],
    ["AI License", "Your printable license card", "/license/"],
    ["For Educators", "Lesson plans, standards map, worksheets", "/educators/"],
    ["Road Signs glossary", "64 AI terms in plain words", "/glossary/"],
    ["About and process", "Mission, research and how we built it", "/about/"],
    ["References", "Sources, permissions and documentation", "/references/"],
    ["Accessibility", "Our WCAG 2.2 AA statement and settings", "/accessibility/"],
  ];
  for (const [title, subtitle, href] of pages) items.push({ id: `p-${href}`, group: "Pages", title, subtitle, href });
  for (const g of glossary) items.push({ id: `g-${g.id}`, group: "Glossary", title: g.term, subtitle: g.definition, keywords: g.example, href: `/glossary/#${g.id}` });
  return items;
}

/** Subsequence match: matched indexes and a score (lower is better), or null. From the 21st.dev original. */
function fuzzy(text: string, q: string): { idx: number[]; score: number } | null {
  if (!q) return { idx: [], score: 0 };
  const t = text.toLowerCase();
  const s = q.toLowerCase().trim();
  const at = t.indexOf(s);
  if (at >= 0) return { idx: Array.from({ length: s.length }, (_, i) => at + i), score: at };
  const idx: number[] = [];
  let j = 0;
  for (let i = 0; i < t.length && j < s.length; i++) if (t[i] === s[j]) { idx.push(i); j++; }
  if (j < s.length) return null;
  return { idx, score: 20 + idx[idx.length - 1] - idx[0] };
}

function Lit({ text, idx }: { text: string; idx: number[] }) {
  if (!idx.length) return <>{text}</>;
  const set = new Set(idx);
  return <>{Array.from(text).map((c, i) => (set.has(i) ? <mark key={i} className="bg-transparent font-bold text-ink underline decoration-yellow decoration-[3px] underline-offset-2">{c}</mark> : c))}</>;
}

export function SearchPalette() {
  const router = useRouter();
  const [glossary, setGlossary] = React.useState<GlossaryTerm[] | null>(null); // null until it has loaded
  const items = React.useMemo(() => buildItems(glossary ?? []), [glossary]);
  const uid = React.useId();
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState("");
  const [active, setActive] = React.useState(0);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);

  const results = React.useMemo(() => {
    const scored = items
      .map((it) => {
        const a = fuzzy(it.title, q);
        const b = q ? fuzzy(`${it.subtitle ?? ""} ${it.keywords ?? ""}`, q) : null;
        if (!a && !b) return null;
        return { it, idx: a?.idx ?? [], score: a ? a.score : 60 + (b?.score ?? 0) };
      })
      .filter(Boolean) as { it: Item; idx: number[]; score: number }[];
    if (q) scored.sort((x, y) => x.score - y.score);
    const limited = q ? scored.slice(0, 40) : scored.filter((r) => r.it.group !== "Glossary");
    const groups: { name: string; rows: typeof limited }[] = [];
    for (const r of limited) {
      let g = groups.find((x) => x.name === r.it.group);
      if (!g) { g = { name: r.it.group, rows: [] }; groups.push(g); }
      g.rows.push(r);
    }
    return groups;
  }, [items, q]);
  const flat = results.flatMap((g) => g.rows);
  const cur = flat[Math.min(active, flat.length - 1)];

  const close = React.useCallback(() => {
    setOpen(false);
    setQ("");
    setActive(0);
    setTimeout(() => trigger.current?.focus(), 0);
  }, []);

  React.useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);
  // The glossary is only downloaded the first time someone opens search.
  React.useEffect(() => {
    if (open) import("@/content/glossary").then((m) => setGlossary(m.GLOSSARY)).catch(() => setGlossary([]));
  }, [open]);
  React.useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 20); }, [open]);
  React.useEffect(() => { listRef.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" }); }, [active]);

  const go = (it?: Item) => {
    if (!it) return;
    close();
    router.push(it.href);
  };
  const onKey = (e: React.KeyboardEvent) => {
    const n = flat.length;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % Math.max(1, n)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a - 1 + n) % Math.max(1, n)); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(Math.max(0, n - 1)); }
    else if (e.key === "Enter") { e.preventDefault(); go(cur?.it); }
    else if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "Tab") { e.preventDefault(); input.current?.focus(); }
  };

  let counter = -1;
  return (
    <>
      <button ref={trigger} type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open} className="btn btn-quiet btn-sm min-h-11 min-w-11 gap-2 bg-sign-white sm:min-h-9">
        <Search size={16} aria-hidden />
        <span className="sr-only sm:not-sr-only">Search</span>
        <kbd className="hidden shrink-0 whitespace-nowrap rounded-sm border border-rule-strong px-1.5 font-code text-xs text-ink-soft lg:inline">Ctrl K</kbd>
      </button>
      {open && (
        <div className="fixed inset-0 z-[60] grid place-items-start justify-items-center px-4 pt-[9vh]">
          <div aria-hidden onClick={close} className="absolute inset-0 bg-asphalt/60" />
          <div role="dialog" aria-modal="true" aria-label="Search the site" onKeyDown={onKey} className="animate-rise relative w-full max-w-2xl overflow-hidden rounded-lg border-2 border-ink bg-sign-white shadow-[6px_6px_0_var(--asphalt)]">
            <div className="flex items-center gap-3 border-b-2 border-rule px-4 focus-within:border-green">
              <Search size={20} className="text-green" aria-hidden />
              <input ref={input} role="combobox" aria-expanded="true" aria-controls={`${uid}-l`} aria-activedescendant={cur ? `${uid}-o-${cur.it.id}` : undefined} aria-label="Search lessons, labs, tools and terms" value={q} onChange={(e) => { setQ(e.target.value); setActive(0); }} placeholder="Search lessons, labs, tools, terms" autoComplete="off" spellCheck={false} className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink-soft" />
              <kbd className="rounded-sm border border-rule-strong px-1.5 font-code text-xs text-ink-soft">Esc</kbd>
            </div>
            <div className="grid sm:grid-cols-[1.2fr_1fr]">
              <ul ref={listRef} role="listbox" id={`${uid}-l`} aria-label="Results" className="max-h-[24rem] scroll-pb-2 scroll-pt-10 overflow-y-auto p-2 [scrollbar-color:var(--rule-strong)_transparent] [scrollbar-width:thin]">
                {flat.length === 0 && <li className="grid h-40 place-items-center px-6 text-center text-ink-soft">{glossary ? <>Nothing matches &ldquo;{q}&rdquo;. Try fewer letters.</> : "Searching the glossary..."}</li>}
                {results.map((g) => (
                  <li key={g.name} role="presentation">
                    <p className="sticky top-0 z-10 bg-sign-white px-3 pb-1 pt-2 text-sm font-semibold text-ink-soft">{g.name}</p>
                    <ul role="group" aria-label={g.name}>
                      {g.rows.map(({ it, idx }) => {
                        counter++;
                        const i = counter;
                        const on = i === active;
                        return (
                          <li key={it.id} id={`${uid}-o-${it.id}`} data-i={i} role="option" aria-selected={on} onMouseMove={() => setActive(i)} onClick={() => go(it)} className={`relative flex min-h-11 cursor-pointer flex-col justify-center rounded-md px-3 py-1.5 ${on ? "bg-yellow-tint shadow-[inset_4px_0_0_var(--bus-yellow)]" : ""}`}>
                            <span className="block truncate"><Lit text={it.title} idx={idx} /></span>
                            {it.subtitle && <span className="block truncate text-sm text-ink-soft">{it.subtitle}</span>}
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                ))}
              </ul>
              <div className="hidden border-l border-rule p-4 sm:block" aria-hidden>
                {cur && (
                  <div>
                    <p className="text-sm text-ink-soft">{cur.it.group}</p>
                    <p className="mt-1 font-display text-xl font-extrabold leading-tight">{cur.it.title}</p>
                    <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-soft">{cur.it.subtitle}</p>
                    <p className="mt-4 text-sm text-ink-soft">Press Enter to open</p>
                  </div>
                )}
              </div>
            </div>
            <p className="border-t border-rule px-4 py-2 text-sm text-ink-soft" aria-live="polite">
              {flat.length} {flat.length === 1 ? "result" : "results"}. Use the arrow keys to move and Enter to open.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
