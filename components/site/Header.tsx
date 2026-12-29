"use client";
// components/site/Header.tsx: the top bar. Wordmark, five nav items with plain names (Lessons opens a panel with
// each module's progress gauge, Tests and More open lists), search, reading settings, and a link to your progress. On a phone the menu also opens Ask Wendy.
import { ASK_DOT } from "@/components/guide/ride";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Settings2, X } from "lucide-react";
import { NAV, cx } from "@/lib/site";
import { MODULES, lessonsIn } from "@/content/catalog";
import { useAccount } from "@/lib/progress/account";
import { useProgress } from "@/lib/progress/store";
import { modulePercent } from "@/lib/progress/rules";
import { ModuleSign } from "@/components/signs/Sign";
import { SearchPalette } from "./SearchPalette";
import { SettingsPanel } from "./SettingsPanel";
import { Gauge } from "@/components/gamification/Gauge";

export function Wordmark({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 40 40" width={34} height={34} aria-hidden>
        <rect x="6" y="6" width="28" height="28" rx="4" transform="rotate(45 20 20)" fill="var(--bus-yellow)" stroke="var(--asphalt)" strokeWidth="2.5" />
        <path d="M14 26 L20 12 L26 26" fill="none" stroke="var(--asphalt)" strokeWidth="3" strokeLinejoin="round" />
        <path d="M20 17 L20 19 M20 21.5 L20 23.5" stroke="var(--asphalt)" strokeWidth="2" />
      </svg>
      <span className={cx("wordmark font-display text-lg font-black leading-none tracking-tight", onDark ? "text-on-dark" : "text-ink")}>
        License to Learn
      </span>
    </span>
  );
}

const TESTS = [
  { href: "/road-test/", title: "The Road Test", note: "20 questions. 80% passes." },
  { href: "/the-drive/", title: "The Drive", note: "One school night with an AI. Your choices are the test." },
  { href: "/license/", title: "Your AI License", note: "See your card and print it." },
];

const MORE = [
  { href: "/judges/", title: "For judges", note: "The site in five minutes." },
  { href: "/educators/", title: "For educators", note: "Lesson plans, worksheets and a standards map." },
  { href: "/about/", title: "About and process", note: "The research, and what we got wrong first." },
  { href: "/references/", title: "References", note: "Sources, permissions and the AI reflection." },
];

const LISTS: Record<string, typeof TESTS> = { Tests: TESTS, More: MORE };

/** A nav item that opens a panel. It closes on Escape, on a click outside, and when the page changes. */
function DropMenu({ label, active, width, children }: { label: string; active: boolean; width: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null), open = openOn === pathname;
  const box = useRef<HTMLDivElement>(null), id = `menu-${label.toLowerCase()}`;
  useEffect(() => {
    if (!open) return;
    const outside = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpenOn(null); };
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpenOn(null); box.current?.querySelector("button")?.focus(); } };
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("mousedown", outside); document.removeEventListener("keydown", escape); };
  }, [open]);
  return (
    <div ref={box} className="relative">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpenOn(open ? null : pathname)} className={cx("flex min-h-11 items-center gap-1 rounded-md px-3 font-semibold hover:bg-asphalt-3", active && "text-yellow")}>
        {label} <ChevronDown size={16} aria-hidden className={cx("transition-transform", open && "rotate-180")} />
      </button>
      {open && <div id={id} className={cx("animate-rise absolute left-0 top-full mt-2 rounded-xl border-2 border-ink bg-sign-white p-3 text-ink shadow-[0_24px_50px_-12px_rgb(0_0_0/0.5)]", width)}>{children}</div>}
    </div>
  );
}

export function Header() {
  const pathname = usePathname() ?? "/";
  const progress = useProgress((s) => s.progress);
  const hydrated = useProgress((s) => s.hydrated);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Close the menus when the page changes.
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMobileOpen(false);
  }

  const account = useAccount((s) => s.error || s.state === "offline" || s.state === "conflict" ? "Sync issue" : s.state === "new" ? "Set up save" : s.email ? "Account" : "Sign in");
  const isActive = (href: string) => pathname.startsWith(href);

  return (
    <header role="banner" className="on-dark no-print sticky top-0 z-40 bg-asphalt text-on-dark">
      <div className="container-road flex h-[var(--header-h)] items-center gap-2 sm:gap-4">
        <Link href="/" className="shrink-0 rounded-sm no-underline" aria-label="License to Learn, home">
          <Wordmark onDark />
        </Link>

        <nav aria-label="Main" className="ml-4 hidden items-center gap-1 min-[1200px]:flex">
          {NAV.map((item) =>
            item.label === "Lessons" ? (
              <DropMenu key={item.href} label="Lessons" active={isActive("/modules") || isActive("/electives")} width="w-[32.5rem]">
                <ul className="grid gap-1">
                  {MODULES.map((m) => (
                    <li key={m.slug}>
                      <Link href={`/modules/${m.slug}/`} className="flex items-center gap-4 rounded-md p-2 text-ink no-underline hover:bg-paper-2">
                        <ModuleSign module={m.number} size={52} />
                        <span className="min-w-0 flex-1">
                          <span className="block font-display font-extrabold">{m.requirement}</span>
                          <span className="block text-sm text-ink-soft">Module {m.number}, {m.title}. {lessonsIn(m.slug).length} lessons</span>
                        </span>
                        <Gauge value={hydrated ? modulePercent(progress, m.slug) : 0} size={48} label={`${m.title} progress`} />
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 flex gap-4 border-t border-rule px-2 pt-2"><Link href="/modules/">All 18 lessons</Link><Link href="/electives/">Extra lessons</Link></div>
              </DropMenu>
            ) : item.label === "Tests" || item.label === "More" ? (
              <DropMenu key={item.href} label={item.label} active={LISTS[item.label].some((t) => isActive(t.href))} width="w-[24rem]">
                <ul className="grid gap-1">
                  {LISTS[item.label].map((t) => (
                    <li key={t.href}>
                      <Link href={t.href} className="block rounded-md p-2.5 text-ink no-underline hover:bg-paper-2">
                        <span className="block font-display font-extrabold">{t.title}</span>
                        <span className="block text-sm text-ink-soft">{t.note}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </DropMenu>
            ) : (
              <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined} className={cx("min-h-11 items-center whitespace-nowrap rounded-md px-3 font-semibold no-underline hover:bg-asphalt-3", "flex", isActive(item.href) ? "text-yellow" : "text-on-dark")}>
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <Link className="hidden min-h-11 items-center whitespace-nowrap px-1 font-bold text-on-dark no-underline hover:text-yellow min-[1200px]:flex" href="/account/">{account}</Link>
          <SearchPalette />
          <button type="button" onClick={() => setSettingsOpen(true)} className="btn btn-bar btn-sm min-h-11 min-w-11" aria-label="Reading and motion settings">
            <Settings2 size={18} aria-hidden />
          </button>
          <Link href="/garage/" className="hidden items-center gap-2 whitespace-nowrap min-h-11 rounded-full bg-yellow px-4 py-1 text-ink no-underline hover:bg-[var(--bus-yellow-dark)] sm:flex">
            <span className="text-sm font-semibold">My progress</span>
            <span className="font-code text-sm font-bold tabular-nums">{hydrated ? progress.miles.toLocaleString() : "0"} mi</span>
          </Link>
          <button type="button" className="btn btn-bar btn-sm min-h-11 min-w-11 min-[1200px]:hidden" aria-expanded={mobileOpen} aria-controls="mobile-nav" onClick={() => setMobileOpen((o) => !o)} aria-label={mobileOpen ? "Close menu" : "Open menu"}>
            {mobileOpen ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav id="mobile-nav" aria-label="Main" className="animate-rise max-h-[calc(100svh-var(--header-h))] overflow-y-auto border-t border-rule-dark bg-asphalt min-[1200px]:hidden">
          <ul className="container-road grid gap-1 py-3">
            <li><Link href="/account/" className="flex min-h-11 items-center px-2 font-semibold text-yellow">{account} · Optional cloud save</Link></li>
            <li className="sm:hidden"><button type="button" onClick={() => { setMobileOpen(false); window.dispatchEvent(new Event(ASK_DOT)); }} className="flex min-h-11 w-full items-center gap-3 rounded-md px-2 text-left font-semibold text-yellow hover:bg-asphalt-3">Ask Wendy about this page</button></li>
            <li><Link href="/garage/" className="flex min-h-11 items-center rounded-md px-2 font-semibold text-on-dark no-underline hover:bg-asphalt-3">My progress ({hydrated ? progress.miles.toLocaleString() : 0} mi)</Link></li>
            {MODULES.map((m) => (
              <li key={m.slug}><Link href={`/modules/${m.slug}/`} className="flex min-h-11 items-center rounded-md px-2 font-semibold text-on-dark no-underline hover:bg-asphalt-3"><span>{m.requirement}<span className="block text-sm font-normal text-on-dark-soft">Module {m.number}, {m.title}</span></span></Link></li>
            ))}
            {NAV.filter((n) => !["Lessons", "Tests", "More"].includes(n.label)).map((n) => (
              <li key={n.href}><Link href={n.href} className="flex min-h-11 items-center rounded-md px-2 font-semibold text-on-dark no-underline hover:bg-asphalt-3">{n.label}</Link></li>
            ))}
            {[...TESTS, ...MORE].map((t) => (
              <li key={t.href}><Link href={t.href} className="flex min-h-11 items-center rounded-md px-2 font-semibold text-on-dark no-underline hover:bg-asphalt-3">{t.title}</Link></li>
            ))}
          </ul>
        </nav>
      )}
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </header>
  );
}
