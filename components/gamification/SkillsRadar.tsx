// components/gamification/SkillsRadar.tsx: a four-axis radar of the AILit domains (Engage, Create, Manage, Shape),
// filled by the lessons you finished in each domain. A table version is included for screen readers.
import { ALL_LESSONS } from "@/content/lessons";
import type { AILitDomain } from "@/content/types";
import type { Progress } from "@/lib/progress/model";

const AXES: AILitDomain[] = ["Engage", "Create", "Manage", "Shape"];

export function domainScores(p: Progress) {
  return AXES.map((d) => {
    const lessons = ALL_LESSONS.filter((l) => l.ailit.includes(d));
    const done = lessons.filter((l) => p.lessons[l.id]?.done).length;
    return { domain: d, done, total: lessons.length, pct: lessons.length ? done / lessons.length : 0 };
  });
}

export function SkillsRadar({ p }: { p: Progress }) {
  const scores = domainScores(p);
  const c = 110;
  const R = 80;
  const pt = (i: number, r: number) => {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / AXES.length;
    return [c + r * Math.cos(a), c + r * Math.sin(a)] as const;
  };
  const poly = scores.map((s, i) => pt(i, Math.max(0.04, s.pct) * R).join(",")).join(" ");
  return (
    <figure>
      <svg viewBox="-30 0 280 220" className="mx-auto w-full max-w-[20.5rem]" aria-hidden>
        {[0.25, 0.5, 0.75, 1].map((k) => (
          <polygon key={k} points={AXES.map((_, i) => pt(i, R * k).join(",")).join(" ")} fill="none" stroke="var(--rule-strong)" strokeWidth={1} />
        ))}
        {AXES.map((_, i) => {
          const [x, y] = pt(i, R);
          return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="var(--rule-strong)" />;
        })}
        <polygon points={poly} fill="var(--guide-green)" fillOpacity={0.22} stroke="var(--guide-green)" strokeWidth={2.5} />
        {scores.map((s, i) => {
          const [x, y] = pt(i, R + 22);
          return (
            <text key={s.domain} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize={12} fontWeight={800} fontFamily="var(--font-display)" fill="var(--asphalt)">
              {s.domain}
            </text>
          );
        })}
      </svg>
      <figcaption className="mt-2 text-center text-sm text-ink-soft">AI literacy domains from the OECD/EC AILit framework</figcaption>
      <table className="sr-only">
        <caption>Lessons finished per AI literacy domain</caption>
        <tbody>
          {scores.map((s) => (
            <tr key={s.domain}><th scope="row">{s.domain}</th><td>{s.done} of {s.total}</td></tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
