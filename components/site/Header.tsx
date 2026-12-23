"use client";
// components/site/Header.tsx: the top bar. Wordmark, five nav items (Modules opens a panel with each module's
// progress gauge), search, reading settings, and the progress pill showing miles and license stage.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Settings2, X } from "lucide-react";
import { NAV, cx } from "@/lib/site";
import { MODULES, lessonsIn } from "@/content/catalog";
import { useProgress } from "@/lib/progress/store";
import { STAGE_INFO, modulePercent } from "@/lib/progress/rules";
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
      <span className={cx("font-display text-lg font-black leading-none tracking-tight", onDark ? "text-on-dark" : "text-ink")}>
        License to Learn
      </span>
    </span>
  );
}

export function Header() {
  const pathname = usePathname() ?? "/";
  const progress = useProgress((s) => s.progress);
  const hydrated = useProgress((s) => s.hydrated);
  const [modulesOpen, setModulesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const modulesRef = useRef<HTMLDivElement>(null);

  // Close the menus when the page changes.
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setModulesOpen(false);
    setMobileOpen(false);
  }

  useEffect(() => {
    if (!modulesOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (!modulesRef.current?.contains(e.target as Node)) setModulesOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setModulesOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [modulesOpen]);

  const isActive = (href: string) => pathname.startsWith(href);

  return (
    <header role="banner" className="on-dark no-print sticky top-0 z-40 bg-asphalt text-on-dark">
      <div className="container-road flex h-[var(--header-h)] items-center gap-4">
        <Link href="/" className="shrink-0 rounded-sm no-underline" aria-label="License to Learn, home">
          <Wordmark onDark />
        </Link>

        <nav aria-label="Main" className="ml-4 hidden items-center gap-1 lg:flex">
          {NAV.map((item) =>
            item.label === "Modules" ? (
              <div key={item.href} ref={modulesRef} className="relative">
                <button type="button" aria-expanded={modulesOpen} aria-controls="modules-panel" onClick={() => setModulesOpen((o) => !o)} className={cx("flex min-h-11 items-center gap-1 rounded-md px-3 font-semibold hover:bg-asphalt-3", isActive("/modules") && "text-yellow")}>
                  Modules <ChevronDown size={16} aria-hidden className={cx("transition-transform", modulesOpen && "rotate-180")} />
                </button>
                {modulesOpen && (
                  <div id="modules-panel" className="animate-rise absolute left-0 top-full mt-2 w-[32.5rem] rounded-xl border-2 border-ink bg-sign-white p-3 text-ink shadow-[0_24px_50px_-12px_rgb(0_0_0/0.5)]">
                    <ul className="grid gap-1">
                      {MODULES.map((m) => (
                        <li key={m.slug}>
                          <Link href={`/modules/${m.slug}/`} className="flex items-center gap-4 rounded-md p-2 text-ink no-underline hover:bg-paper-2">
                            <ModuleSign module={m.number} size={52} />
                            <span className="min-w-0 flex-1">
                              <span className="block font-display font-extrabold">Module {m.number}: {m.title}</span>
                              <span className="block text-sm text-ink-soft">{m.short}, {lessonsIn(m.slug).length} lessons</span>
                            </span>
                            <Gauge value={hydrated ? modulePercent(progress, m.slug) : 0} size={48} label={`${m.title} progress`} />
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-2 flex gap-4 border-t border-rule px-2 pt-2">
                      <Link href="/modules/">All modules</Link>
                      <Link href="/electives/">Electives</Link>
                      <Link href="/road-test/">Road Test</Link>
                      <Link href="/the-drive/">The Drive</Link>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined} className={cx("flex min-h-11 items-center whitespace-nowrap rounded-md px-3 font-semibold no-underline hover:bg-asphalt-3", isActive(item.href) ? "text-yellow" : "text-on-dark")}>
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <SearchPalette />
          <button type="button" onClick={() => setSettingsOpen(true)} className="btn btn-bar btn-sm min-h-11 min-w-11" aria-label="Reading and motion settings">
            <Settings2 size={18} aria-hidden />
          </button>
          <Link href="/garage/" className="hidden items-center gap-2 whitespace-nowrap min-h-11 rounded-full bg-yellow px-4 py-1 text-ink no-underline hover:bg-[var(--bus-yellow-dark)] sm:flex">
            <span className="font-code text-sm font-bold tabular-nums">{hydrated ? progress.miles.toLocaleString() : "0"} mi</span>
            <span className="text-sm font-semibold">{hydrated ? STAGE_INFO[progress.stage].name : "Student Driver"}</span>
            <span className="sr-only">Open the Garage</span>
          </Link>
          <button type="button" className="btn btn-bar btn-sm min-h-11 min-w-11 lg:hidden" aria-expanded={mobileOpen} aria-controls="mobile-nav" onClick={() => setMobileOpen((o) => !o)} aria-label={mobileOpen ? "Close menu" : "Open menu"}>
            {mobileOpen ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav id="mobile-nav" aria-label="Main" className="animate-rise max-h-[calc(100svh-var(--header-h))] overflow-y-auto border-t border-rule-dark bg-asphalt lg:hidden">
          <ul className="container-road grid gap-1 py-3">
            <li><Link href="/garage/" className="flex min-h-11 items-center rounded-md px-2 font-semibold text-on-dark no-underline hover:bg-asphalt-3">Garage ({hydrated ? progress.miles.toLocaleString() : 0} mi)</Link></li>
            {MODULES.map((m) => (
              <li key={m.slug}><Link href={`/modules/${m.slug}/`} className="flex min-h-11 items-center rounded-md px-2 font-semibold text-on-dark no-underline hover:bg-asphalt-3">Module {m.number}: {m.title}</Link></li>
            ))}
            {NAV.filter((n) => n.label !== "Garage" && n.label !== "Modules").map((n) => (
              <li key={n.href}><Link href={n.href} className="flex min-h-11 items-center rounded-md px-2 font-semibold text-on-dark no-underline hover:bg-asphalt-3">{n.label}</Link></li>
            ))}
            <li><Link href="/road-test/" className="flex min-h-11 items-center rounded-md px-2 font-semibold text-on-dark no-underline hover:bg-asphalt-3">Road Test</Link></li>
            <li><Link href="/the-drive/" className="flex min-h-11 items-center rounded-md px-2 font-semibold text-on-dark no-underline hover:bg-asphalt-3">The Drive</Link></li>
          </ul>
        </nav>
      )}
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </header>
  );
}
