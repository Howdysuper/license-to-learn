// components/lesson/Breadcrumb.tsx: "Home > Module > Lesson" trail on every inner page.
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumb({ items, onDark = false }: { items: { href?: string; label: string }[]; onDark?: boolean }) {
  const soft = onDark ? "text-on-dark-soft" : "text-ink-soft";
  return (
    <nav aria-label="Breadcrumb">
      <ol className={`flex flex-wrap items-center gap-1 text-sm ${soft}`}>
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <ChevronRight size={14} aria-hidden />}
            {it.href ? <Link href={it.href} className={`inline-flex min-h-6 min-w-6 items-center ${soft}`}>{it.label}</Link> : <span aria-current="page" className={onDark ? "text-on-dark" : "text-ink"}>{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
