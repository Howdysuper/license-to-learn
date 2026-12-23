"use client";
// components/widgets/LineFit.tsx: Lesson 1.3. Fit a line by hand while a "wrongness meter" (mean squared error)
// updates, then let gradient descent take small steps downhill and watch it find the line.
import { useEffect, useRef, useState } from "react";
import { useProgress } from "@/lib/progress/store";

const DATA = [
  [1, 52], [2, 58], [2.5, 61], [3, 64], [4, 70], [4.5, 71], [5, 77], [6, 80], [7, 86], [8, 91],
] as const;
const W = 380, H = 240, PAD = 34;
const sx = (x: number) => PAD + (x / 9) * (W - PAD * 1.4);
const sy = (y: number) => H - PAD - ((y - 40) / 60) * (H - PAD * 1.4);

function mse(m: number, b: number) {
  return DATA.reduce((s, [x, y]) => s + (m * x + b - y) ** 2, 0) / DATA.length;
}

export default function LineFit() {
  const [m, setM] = useState(1);
  const [b, setB] = useState(50);
  const [running, setRunning] = useState(false);
  const [steps, setSteps] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const dispatch = useProgress((s) => s.dispatch);
  const loss = mse(m, b);

  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  const descend = () => {
    if (running) return;
    setRunning(true);
    let mm = m, bb = b, n = 0;
    const lr = 0.012;
    timer.current = setInterval(() => {
      for (let k = 0; k < 1; k++) {
        let gm = 0, gb = 0;
        for (const [x, y] of DATA) {
          const err = mm * x + bb - y;
          gm += (2 / DATA.length) * err * x;
          gb += (2 / DATA.length) * err;
        }
        mm -= lr * gm;
        bb -= lr * gb * 4; // the intercept gets a bigger step so the demo settles quickly
        n++;
      }
      setM(mm);
      setB(bb);
      setSteps(n);
      if (n >= 600 || mse(mm, bb) < 1.0) {
        if (timer.current) clearInterval(timer.current);
        setRunning(false);
        dispatch({ type: "flag", flag: "gradient-watched" });
      }
    }, 40);
  };

  const meter = Math.min(1, loss / 400);
  return (
    <div className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-5">
      <div className="grid gap-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Ten points of hours studied against test score, with a line of slope ${m.toFixed(1)} and start ${b.toFixed(0)}. Loss ${loss.toFixed(0)}.`}>
          <rect x={PAD} y={PAD / 2} width={W - PAD * 1.4} height={H - PAD * 1.4} fill="var(--paper)" stroke="var(--rule-strong)" />
          {DATA.map(([x, y], i) => (
            <g key={i}>
              <line x1={sx(x)} y1={sy(y)} x2={sx(x)} y2={sy(m * x + b)} stroke="var(--stop-red)" strokeOpacity={0.5} strokeWidth={1.5} />
              <circle cx={sx(x)} cy={sy(y)} r={6} fill="var(--route-blue)" />
            </g>
          ))}
          <line x1={sx(0)} y1={sy(b)} x2={sx(9)} y2={sy(m * 9 + b)} stroke="var(--asphalt)" strokeWidth={3} />
          <text x={W / 2} y={H - 6} textAnchor="middle" fontSize={12} fill="var(--lane-gray)">Hours studied →</text>
          <text x={12} y={H / 2} textAnchor="middle" fontSize={12} fill="var(--lane-gray)" transform={`rotate(-90 12 ${H / 2})`}>Test score →</text>
        </svg>
        <div className="grid content-start gap-4">
          <label className="block">
            <span className="flex justify-between text-sm font-semibold"><span>Slope (tilt)</span><span className="font-code">{m.toFixed(2)}</span></span>
            <input type="range" min={-2} max={10} step={0.1} value={m} disabled={running} onChange={(e) => setM(Number(e.target.value))} />
          </label>
          <label className="block">
            <span className="flex justify-between text-sm font-semibold"><span>Start (height)</span><span className="font-code">{b.toFixed(1)}</span></span>
            <input type="range" min={20} max={90} step={0.5} value={b} disabled={running} onChange={(e) => setB(Number(e.target.value))} />
          </label>
          <div>
            <p className="flex justify-between text-sm font-semibold"><span>Wrongness meter (loss)</span><span className="font-code">{loss.toFixed(1)}</span></p>
            <div className="mt-1 h-4 overflow-hidden rounded-sm bg-paper-3" aria-hidden>
              <div className="h-full origin-left bg-red transition-transform duration-150" style={{ transform: `scaleX(${meter})` }} />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={descend} disabled={running}>{running ? "Stepping downhill..." : "Let the machine try"}</button>
            <button type="button" className="btn btn-quiet" disabled={running} onClick={() => { setM(1); setB(50); setSteps(0); }}>Reset</button>
          </div>
          <p className="text-sm" aria-live="polite">{steps > 0 ? `Gradient descent took ${steps} small steps. Each one nudged the slope and start in the direction that lowered the loss.` : "Red lines show each point's error. Shorter red lines mean a smaller loss."}</p>
        </div>
      </div>
    </div>
  );
}
