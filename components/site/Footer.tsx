// components/site/Footer.tsx: the footer. Wordmark, the route through the site, support pages and the team ID.
// No school or student names appear anywhere on the site (TSA rule).
import Link from "next/link";
import { MODULES, TOOLS } from "@/content/catalog";
import { SITE } from "@/lib/site";
import { Wordmark } from "./Header";

export function Footer() {
  return (
    <footer role="contentinfo" className="no-print mt-[var(--space-3xl)] bg-asphalt text-on-dark">
      <div className="lane-line" aria-hidden />
      <div className="container-road grid gap-10 py-14 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Wordmark onDark />
          <p className="mt-4 max-w-xs text-on-dark-soft">{SITE.tagline} AI driver&apos;s ed for grades 9 to 12. No account required. <Link href="/account/">Optional cloud save</Link>.</p>
          <p className="mt-4 text-sm text-on-dark-soft">{SITE.teamId}. Built for the TSA Webmaster event, 2026-27 school year.</p>
        </div>
        <nav aria-label="Modules">
          <h2 className="font-display text-base font-extrabold text-on-dark">The route</h2>
          <ul className="mt-3 grid gap-2">
            {MODULES.map((m) => (
              <li key={m.slug}><Link className="text-on-dark-soft hover:text-on-dark" href={`/modules/${m.slug}/`}>{m.number}. {m.title}</Link></li>
            ))}
            <li><Link className="text-on-dark-soft hover:text-on-dark" href="/test-track/">Labs</Link></li>
            <li><Link className="text-on-dark-soft hover:text-on-dark" href="/road-test/">Road Test</Link></li>
            <li><Link className="text-on-dark-soft hover:text-on-dark" href="/the-drive/">The Drive</Link></li>
            <li><Link className="text-on-dark-soft hover:text-on-dark" href="/electives/">Electives</Link></li>
          </ul>
        </nav>
        <nav aria-label="Toolkit">
          <h2 className="font-display text-base font-extrabold text-on-dark">Toolkit</h2>
          <ul className="mt-3 grid gap-2">
            {TOOLS.map((t) => (
              <li key={t.slug}><Link className="text-on-dark-soft hover:text-on-dark" href={`/toolkit/${t.slug}/`}>{t.title}</Link></li>
            ))}
            <li><Link className="text-on-dark-soft hover:text-on-dark" href="/glossary/">Road Signs glossary</Link></li>
          </ul>
        </nav>
        <nav aria-label="About this site">
          <h2 className="font-display text-base font-extrabold text-on-dark">About</h2>
          <ul className="mt-3 grid gap-2">
            <li><Link className="text-on-dark-soft hover:text-on-dark" href="/about/">About and process</Link></li>
            <li><Link className="text-on-dark-soft hover:text-on-dark" href="/educators/">For educators</Link></li>
            <li><Link className="text-on-dark-soft hover:text-on-dark" href="/judges/">For judges</Link></li>
            <li><Link className="text-on-dark-soft hover:text-on-dark" href="/references/">References</Link></li>
            <li><Link className="text-on-dark-soft hover:text-on-dark" href="/accessibility/">Accessibility</Link></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
