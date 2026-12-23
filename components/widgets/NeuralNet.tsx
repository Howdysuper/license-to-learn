"use client";
// components/widgets/NeuralNet.tsx: Lesson 1.4. A tiny 3-4-1 network deciding "go to the park?".
// Toggle inputs and watch each neuron's activation (weighted sum, then a squash to 0..1) light up layer by layer.
import { useState } from "react";

const INPUTS = ["Sunny", "Warm", "Homework done"];
// weights[hidden][input] and output weights: hand-set so the network reads sensibly
const W1 = [
  [2.2, 1.4, 0.2],
  [0.3, 2.0, 0.4],
  [-0.4, 0.1, 3.0],
  [1.2, -1.6, 0.8],
];
const B1 = [-1.6, -1.1, -1.4, -0.4];
const W2 = [1.6, 0.9, 2.6, 0.5];
const B2 = -2.6;
const sig = (z: number) => 1 / (1 + Math.exp(-z));

export default function NeuralNet() {
  const [on, setOn] = useState([true, false, false]);
  const [focus, setFocus] = useState<string | null>(null);
  const x = on.map((v) => (v ? 1 : 0));
  const h = W1.map((row, i) => sig(row.reduce((s, w, j) => s + w * x[j], B1[i])));
  const out = sig(W2.reduce((s, w, i) => s + w * h[i], B2));

  const ix = 60, hx = 220, ox = 380;
  const iy = (i: number) => 60 + i * 70;
  const hy = (i: number) => 35 + i * 58;
  const oy = 130;
  const glow = (a: number) => `color-mix(in oklab, var(--bus-yellow) ${Math.round(a * 100)}%, var(--paper-3))`;

  return (
    <div className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Inputs">
        {INPUTS.map((name, i) => (
          <button key={name} type="button" aria-pressed={on[i]} onClick={() => setOn((o) => o.map((v, j) => (j === i ? !v : v)))} className={`btn btn-sm ${on[i] ? "btn-yellow" : "btn-quiet"}`}>
            {name}: {on[i] ? "yes" : "no"}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 460 270" className="mt-4 w-full" role="img" aria-label={`Network output: ${Math.round(out * 100)}% go to the park.`}>
        {W1.map((row, hi) =>
          row.map((w, ii) => {
            const id = `i${ii}h${hi}`;
            return (
              <line key={id} x1={ix} y1={iy(ii)} x2={hx} y2={hy(hi)} stroke={w >= 0 ? "var(--guide-green)" : "var(--stop-red)"} strokeWidth={1 + Math.abs(w) * 1.6} strokeOpacity={x[ii] ? 0.85 : 0.18} tabIndex={0} onMouseEnter={() => setFocus(`${INPUTS[ii]} → hidden ${hi + 1}: weight ${w}`)} onFocus={() => setFocus(`${INPUTS[ii]} → hidden ${hi + 1}: weight ${w}`)} className="outline-none focus-visible:[stroke-width:7px] focus-visible:[stroke:var(--route-blue)]" />
            );
          }),
        )}
        {W2.map((w, hi) => (
          <line key={`o${hi}`} x1={hx} y1={hy(hi)} x2={ox} y2={oy} stroke="var(--guide-green)" strokeWidth={1 + w * 1.6} strokeOpacity={0.2 + h[hi] * 0.7} tabIndex={0} onMouseEnter={() => setFocus(`hidden ${hi + 1} → output: weight ${w}`)} onFocus={() => setFocus(`hidden ${hi + 1} → output: weight ${w}`)} className="outline-none focus-visible:[stroke-width:7px] focus-visible:[stroke:var(--route-blue)]" />
        ))}
        {INPUTS.map((name, i) => (
          <g key={name}>
            <circle cx={ix} cy={iy(i)} r={22} fill={x[i] ? "var(--bus-yellow)" : "var(--paper-3)"} stroke="var(--asphalt)" strokeWidth={2} />
            <text x={ix} y={iy(i) + 38} textAnchor="middle" fontSize={11} fill="var(--asphalt)">{name}</text>
          </g>
        ))}
        {h.map((a, i) => (
          <g key={i}>
            <circle cx={hx} cy={hy(i)} r={20} fill={glow(a)} stroke="var(--asphalt)" strokeWidth={2} />
            <text x={hx} y={hy(i) + 4} textAnchor="middle" fontSize={11} fontFamily="var(--font-code)" fontWeight={700} fill="var(--asphalt)">{a.toFixed(2)}</text>
          </g>
        ))}
        <circle cx={ox} cy={oy} r={30} fill={glow(out)} stroke="var(--asphalt)" strokeWidth={2.5} />
        <text x={ox} y={oy + 5} textAnchor="middle" fontSize={14} fontFamily="var(--font-code)" fontWeight={700} fill="var(--asphalt)">{Math.round(out * 100)}%</text>
        <text x={ox} y={oy + 50} textAnchor="middle" fontSize={12} fill="var(--asphalt)">Go to the park?</text>
        <text x={ix} y={14} textAnchor="middle" fontSize={11} fill="var(--lane-gray)">Inputs</text>
        <text x={hx} y={14} textAnchor="middle" fontSize={11} fill="var(--lane-gray)">Hidden layer</text>
        <text x={ox} y={60} textAnchor="middle" fontSize={11} fill="var(--lane-gray)">Output</text>
      </svg>
      <div className="mt-3 grid gap-2 sm:grid-cols-2" aria-live="polite">
        <p className="rounded-md bg-paper-2 px-3 py-2"><strong>Decision:</strong> {out > 0.5 ? "Go to the park" : "Stay home"} ({Math.round(out * 100)}% sure)</p>
        <p className="rounded-md bg-paper-2 px-3 py-2 text-sm">{focus ?? "Hover or Tab to a connection to see its weight. Thick lines matter more; red ones push against."}</p>
      </div>
      <p className="mt-3 text-sm text-ink-soft">Notice: &ldquo;Homework done&rdquo; has the heaviest weights, so it matters most. In a real network, training sets these dials from examples.</p>
    </div>
  );
}
