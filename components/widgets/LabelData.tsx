"use client";
// components/widgets/LabelData.tsx: Lesson 1.2. Twelve students plotted by hours studied and hours slept,
// labeled Passed or Failed. A logistic-regression model draws its dividing line; flip labels and watch it move.
import { useMemo, useState } from "react";
import { accuracy, train } from "@/lib/labs/logreg";
import { cx } from "@/lib/site";

const POINTS: { x: number; y: number; label: 1 | 0 }[] = [
  { x: 1, y: 5, label: 0 }, { x: 2, y: 4, label: 0 }, { x: 1.5, y: 7, label: 0 }, { x: 3, y: 5.5, label: 0 },
  { x: 2.5, y: 8, label: 0 }, { x: 4, y: 4.5, label: 0 }, { x: 5, y: 7.5, label: 1 }, { x: 6, y: 6, label: 1 },
  { x: 7, y: 8, label: 1 }, { x: 5.5, y: 8.5, label: 1 }, { x: 8, y: 5, label: 1 }, { x: 7.5, y: 7, label: 1 },
];
const W = 360, H = 260, PAD = 36;
const sx = (x: number) => PAD + (x / 9) * (W - PAD * 1.5);
const sy = (y: number) => H - PAD - ((y - 3) / 7) * (H - PAD * 1.5);

export default function LabelData() {
  const [labels, setLabels] = useState(POINTS.map((p) => p.label));
  const flipped = labels.filter((l, i) => l !== POINTS[i].label).length;

  const model = useMemo(() => {
    const X = POINTS.map((p) => [p.x / 9, (p.y - 3) / 7]);
    return train(X, labels, { epochs: 600, lr: 1.2 });
  }, [labels]);
  const acc = accuracy(model, POINTS.map((p) => [p.x / 9, (p.y - 3) / 7]), POINTS.map((p) => p.label));

  const missed = Math.round((1 - acc) * POINTS.length); // students on the wrong side, going by their true labels

  // decision line: w0*nx + w1*ny + b = 0  →  ny = -(w0*nx + b)/w1
  const line = (() => {
    const [w0, w1] = model.w;
    if (Math.abs(w1) < 1e-6) {
      const nx = -model.b / w0;
      return { x1: sx(nx * 9), y1: sy(3), x2: sx(nx * 9), y2: sy(10) };
    }
    const at = (nx: number) => -(w0 * nx + model.b) / w1;
    return { x1: sx(0), y1: sy(at(0) * 7 + 3), x2: sx(9), y2: sy(at(1) * 7 + 3) };
  })();

  return (
    <div className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-5">
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Scatter plot of 12 students with the model's dividing line. ${flipped} labels flipped.`}>
          <defs><clipPath id="plot"><rect x={PAD} y={PAD / 2} width={W - PAD * 1.5} height={H - PAD * 1.5} /></clipPath></defs>
          <rect x={PAD} y={PAD / 2} width={W - PAD * 1.5} height={H - PAD * 1.5} fill="var(--paper)" stroke="var(--rule-strong)" />
          <line {...line} stroke="var(--asphalt)" strokeWidth={3} strokeDasharray="8 6" clipPath="url(#plot)" />
          {POINTS.map((p, i) => (
            <g key={i}>
              {labels[i] === 1 ? (
                <circle cx={sx(p.x)} cy={sy(p.y)} r={9} fill="var(--guide-green)" stroke={labels[i] !== p.label ? "var(--stop-red)" : "var(--asphalt)"} strokeWidth={labels[i] !== p.label ? 3 : 1.5} />
              ) : (
                <rect x={sx(p.x) - 8} y={sy(p.y) - 8} width={16} height={16} fill="var(--bus-yellow)" stroke={labels[i] !== p.label ? "var(--stop-red)" : "var(--asphalt)"} strokeWidth={labels[i] !== p.label ? 3 : 1.5} />
              )}
            </g>
          ))}
          <text x={W / 2} y={H - 6} textAnchor="middle" fontSize={12} fill="var(--lane-gray)">Hours studied →</text>
          <text x={12} y={H / 2} textAnchor="middle" fontSize={12} fill="var(--lane-gray)" transform={`rotate(-90 12 ${H / 2})`}>Hours slept →</text>
        </svg>
        <div>
          <p className="text-sm text-ink-soft">Green circles passed, yellow squares failed. Flip a label to make a labeling mistake on purpose.</p>
          <ul className="mt-3 grid grid-cols-3 gap-1.5">
            {POINTS.map((p, i) => (
              <li key={i}>
                <button type="button" onClick={() => setLabels((l) => l.map((v, j) => (j === i ? ((1 - v) as 0 | 1) : v)))} className={cx("btn btn-sm w-full px-1 font-body text-xs", labels[i] === 1 ? "bg-green text-sign-white" : "bg-yellow text-asphalt", labels[i] !== p.label && "ring-2 ring-red ring-offset-1")} aria-label={`#${i + 1} ${labels[i] ? "Pass" : "Fail"}. Student studied ${p.x} hours and slept ${p.y} hours. Flip label.`}>
                  #{i + 1} {labels[i] ? "Pass" : "Fail"}
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 rounded-md bg-paper-2 p-3" aria-live="polite">
            <p><strong>{flipped}</strong> wrong {flipped === 1 ? "label" : "labels"} in the data.</p>
            <p>The line now puts <strong>{missed}</strong> of the {POINTS.length} students on the wrong side.</p>
            {flipped > 0 && <p className="mt-1 text-sm">{missed > 0 ? "The model believed the bad labels, so it learned the wrong boundary." : "The line moved, but it still sorts every student right. Good labels can outvote a few bad ones. Flip more and find out when it breaks."}</p>}
          </div>
          <button type="button" className="btn btn-quiet btn-sm mt-3" onClick={() => setLabels(POINTS.map((p) => p.label))}>Reset labels</button>
        </div>
      </div>
    </div>
  );
}
