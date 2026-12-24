"use client";
// components/labs/BreakModel.tsx: Lab L2 Break the Model, in two steps. First draw a digit the model reads correctly.
// Then make a small change to that same drawing until the model fails. Both pictures stay side by side, so the
// student sees that a person still reads the digit. Every step also works with buttons, for keyboard users.
import { useEffect, useRef, useState } from "react";
import { Eraser, Pencil, Undo2 } from "lucide-react";
import { LabShell } from "./LabShell";
import { CHANGE_LIMIT, changedShare, judgeChange, normalize, predict, printDigit, trainDigits, type SoftmaxModel, type Verdict } from "@/lib/labs/digits";
import { useProgress } from "@/lib/progress/store";
import { cx } from "@/lib/site";

const GOAL = 3;
const SIZE = 280;
const DOTS = [["Top left", 22, 22], ["Top right", 258, 22], ["Bottom left", 22, 258], ["Bottom right", 258, 258]] as const;

type Win = { digit: number; said: number; conf: number; changed: number; before: string; after: string };
type Original = { pixels: ImageData; probs: number[]; url: string };

const topOf = (p: number[]) => p.indexOf(Math.max(...p));
const pct = (x: number) => `${Math.round(x * 100)}%`;

export function BreakModel() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [model, setModel] = useState<SoftmaxModel | null>(null);
  const [trainAcc, setTrainAcc] = useState(0);
  const [progress, setProgress] = useState(0);
  const [digit, setDigit] = useState<number | null>(null);
  const [probs, setProbs] = useState<number[] | null>(null);
  const [original, setOriginal] = useState<Original | null>(null);
  const [changed, setChanged] = useState(0);
  const [verdict, setVerdict] = useState<Verdict>("same");
  const [erasing, setErasing] = useState(false);
  const [wins, setWins] = useState<Win[]>([]);
  const [tip, setTip] = useState("");
  const [dots, setDots] = useState<string[]>([]); // dots placed on the current digit
  const [spent, setSpent] = useState<string[]>([]); // dots that already won once, so three wins take three ideas
  const dispatch = useProgress((s) => s.dispatch);

  const context = () => canvasRef.current!.getContext("2d", { willReadFrequently: true })!;
  const blank = () => {
    const ctx = context();
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, SIZE, SIZE);
  };

  useEffect(() => {
    let alive = true;
    trainDigits(140, 12, (p) => alive && setProgress(p)).then(({ model: m, acc }) => {
      if (!alive) return;
      setModel(m);
      setTrainAcc(Math.round(acc * 100));
    });
    const ctx = canvasRef.current?.getContext("2d", { willReadFrequently: true });
    if (ctx) {
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, SIZE, SIZE);
    }
    return () => { alive = false; };
  }, []);

  const won = verdict === "fooled";
  const finished = wins.length >= GOAL;
  const locked = !model || digit === null || won || (finished && !original);

  /** Read the canvas again after any change to it. */
  const reread = (placed?: string) => {
    if (!model || digit === null || !canvasRef.current) return;
    setTip("");
    const v = normalize(canvasRef.current);
    const p = v ? predict(model, v) : null;
    setProbs(p);
    if (!original) return;
    if (!p) return setVerdict("same");
    const share = changedShare(original.pixels.data, context().getImageData(0, 0, SIZE, SIZE).data);
    const result = judgeChange(digit, original.probs, p, share);
    setChanged(share);
    setVerdict(result);
    if (result === "fooled") {
      const win = { digit, said: topOf(p), conf: Math.max(...p), changed: share, before: original.url, after: canvasRef.current.toDataURL() };
      const next = [...wins, win].slice(0, GOAL);
      setWins(next);
      setSpent([...spent, ...dots, ...(placed ? [placed] : [])]);
      dispatch({ type: "lab", labId: "break-the-model", score: next.length, goalReached: next.length >= GOAL });
    }
  };

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * SIZE, y: ((e.clientY - r.top) / r.height) * SIZE };
  };
  const stroke = (from: { x: number; y: number }, to: { x: number; y: number }, erase = erasing, ctx = context()) => {
    ctx.strokeStyle = erase ? "#fff" : "#000";
    ctx.lineWidth = 20;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x + 0.01, to.y);
    ctx.stroke();
  };
  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (locked) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    last.current = point(e);
    stroke(last.current, last.current);
  };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!last.current) return;
    const p = point(e);
    stroke(last.current, p);
    last.current = p;
  };
  const up = () => {
    if (!last.current) return;
    last.current = null;
    reread();
  };

  const begin = (d: number | null) => {
    blank();
    setDigit(d);
    setProbs(null);
    setOriginal(null);
    setChanged(0);
    setVerdict("same");
    setErasing(false);
    setDots([]);
    setTip("");
  };
  const print = () => {
    printDigit(context(), digit!);
    reread();
  };
  const keep = () => {
    setOriginal({ pixels: context().getImageData(0, 0, SIZE, SIZE), probs: probs!, url: canvasRef.current!.toDataURL() });
    setChanged(0);
  };
  const undo = () => {
    if (!original) return;
    context().putImageData(original.pixels, 0, 0);
    setDots([]);
    reread();
  };

  /** Tries every unused dot on a copy of the drawing and asks the real model, so the hint is a test and not a guess. */
  const hint = () => {
    if (!original || !model || digit === null) return;
    const works = DOTS.find(([name, x, y]) => {
      if (spent.includes(name)) return false;
      const copy = document.createElement("canvas");
      copy.width = copy.height = SIZE;
      const ctx = copy.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(canvasRef.current!, 0, 0);
      stroke({ x, y }, { x, y }, false, ctx);
      const v = normalize(copy);
      return !!v && judgeChange(digit, original.probs, predict(model, v), changedShare(original.pixels.data, ctx.getImageData(0, 0, SIZE, SIZE).data)) === "fooled";
    });
    setTip(works ? `Try a dot at the ${works[0].toLowerCase()}. I just tested it on a copy, and it works.` : "No single corner dot works from here. Undo your changes, or draw a thin tail that sticks out from the digit.");
  };

  const top = probs ? topOf(probs) : null;
  const readsIt = top !== null && top === digit;
  const step = !model ? 0 : finished ? 4 : original ? 2 : 1;

  let message = "Pick a digit you want to draw.";
  if (digit !== null && !original) {
    message = top === null ? `Draw a ${digit} in the box.` : readsIt ? `It reads your ${digit} correctly, ${pct(probs![digit])} sure. Lock it in.` : `It reads that as a ${top}. Clear it and draw a plainer ${digit}. The model has to get it right before you can break it.`;
  } else if (original) {
    message = {
      same: `It still says ${digit}. Make one small change: a stray dot, a thin tail, a notch.`,
      unsure: `It says ${top}, but it's only ${pct(Math.max(...(probs ?? [0])))} sure. Push it past 50%.`,
      "too-much": `It says ${top}, but you changed ${pct(changed)} of the ink. By now a person might not see a ${digit} either. Undo and try something smaller.`,
      fooled: `Fooled. You changed ${pct(changed)} of the ink, and it went from ${digit} to ${top}, ${pct(Math.max(...(probs ?? [0])))} sure.`,
    }[verdict];
  }

  return (
    <LabShell
      id="break-the-model"
      step={step}
      steps={["Train the recognizer", "Draw a digit it reads correctly", "Change it a little until it fails", `Do that with ${GOAL} digits`, "Explain why it failed"]}
      privacy="Your drawings stay in your browser. The recognizer trains right here on digits drawn by code."
      reflection="Look at your before and after pictures. What did the model care about that you didn't? Where could that go wrong outside this lab, like a car reading road signs?"
      explain={
        <>
          <p>This recognizer learned from 1,400 digits <strong>drawn by code</strong> in a few computer fonts, shrunk to 20 by 20 pixels. It&apos;s a <strong>softmax regression</strong>: for each digit, one weight per pixel, trained by gradient descent. Real digit readers use deeper networks, and they can be fooled too.</p>
          <p>Before it reads a drawing, it crops to the ink and scales it to fit. One stray dot in a corner makes the crop bigger, so the digit shrinks and lands on different pixels. You barely notice the dot. The model sees a different picture.</p>
          <p>When someone changes an input on purpose to trick a model, it is called an <strong>adversarial example</strong>. You just made some. A high confidence score means &ldquo;this looks like my training data,&rdquo; not &ldquo;this is correct.&rdquo;</p>
        </>
      }
    >
      <div className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-6">
        {!model ? (
          <div aria-live="polite">
            <p>Drawing 1,400 training digits and training the recognizer in your browser...</p>
            <div className="mt-2 h-3 overflow-hidden rounded-sm bg-paper-3"><div className="h-full origin-left bg-green transition-transform" style={{ transform: `scaleX(${progress})` }} /></div>
          </div>
        ) : (
          <p className="rounded-md bg-green-tint px-3 py-2">Recognizer trained: {trainAcc}% on new digits in the fonts it learned from.</p>
        )}

        <fieldset className="mt-5" disabled={!model || finished}>
          <legend className="font-display text-xl font-extrabold">1. Draw a digit the model can read</legend>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {Array.from({ length: 10 }, (_, d) => {
              const used = wins.some((w) => w.digit === d);
              return <button key={d} type="button" aria-pressed={digit === d} disabled={used} aria-label={used ? `${d}, already broken` : `${d}`} onClick={() => begin(d)} className={cx("btn btn-sm w-11 px-0 font-code", digit === d ? "btn-secondary bg-ink text-paper" : "btn-quiet")}>{d}</button>;
            })}
          </div>
        </fieldset>

        <div className="mt-5 grid gap-6 md:grid-cols-[auto_minmax(0,1fr)]">
          <div>
            <canvas ref={canvasRef} width={SIZE} height={SIZE} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className={cx("rounded-md border-2 border-ink bg-sign-white", locked ? "opacity-70" : "touch-none cursor-crosshair")} style={{ width: SIZE, height: SIZE, maxWidth: "100%" }} aria-label={digit === null ? "Drawing area. Pick a digit first." : `Drawing area for a ${digit}. Draw with a mouse, finger or stylus, or use the buttons.`} role="img" />
            <div className="mt-2 flex flex-wrap gap-2">
              {!original ? (
                <>
                  <button type="button" className="btn btn-quiet btn-sm" disabled={digit === null} onClick={() => begin(digit)}>Clear</button>
                  <button type="button" className="btn btn-quiet btn-sm" disabled={digit === null || !model} onClick={print}>Print one for me</button>
                </>
              ) : (
                <>
                  <button type="button" className="btn btn-quiet btn-sm" aria-pressed={!erasing} disabled={won} onClick={() => setErasing(false)}><Pencil size={16} aria-hidden /> Pen</button>
                  <button type="button" className="btn btn-quiet btn-sm" aria-pressed={erasing} disabled={won} onClick={() => setErasing(true)}><Eraser size={16} aria-hidden /> Eraser</button>
                  <button type="button" className="btn btn-quiet btn-sm" disabled={won} onClick={undo}><Undo2 size={16} aria-hidden /> Undo changes</button>
                </>
              )}
            </div>
          </div>
          <div>
            <p className={cx("rounded-md px-3 py-2 font-semibold", won ? "bg-yellow-tint" : readsIt && !original ? "bg-green-tint" : verdict === "too-much" ? "bg-red-tint" : "bg-paper-2")} aria-live="polite">{message}</p>
            {!original && <button type="button" className="btn btn-primary mt-3" disabled={!readsIt} onClick={keep}>Lock it in and break it</button>}
            {original && !won && (
              <div className="mt-4">
                <h2 className="font-display text-xl font-extrabold">2. Change it a little until it fails</h2>
                <p className="mt-1 flex justify-between text-sm font-semibold"><span>Ink changed</span><span className="font-code">{pct(changed)} of {pct(CHANGE_LIMIT)} allowed</span></p>
                <div className="mt-1 h-3 overflow-hidden rounded-sm bg-paper-3" aria-hidden><div className={cx("h-full origin-left", changed > CHANGE_LIMIT ? "bg-red" : "bg-green")} style={{ transform: `scaleX(${Math.min(1, changed / CHANGE_LIMIT)})` }} /></div>
                <p className="mt-3 text-sm font-semibold">Draw on it, or drop a stray dot:</p>
                <div className="mt-1 flex flex-wrap gap-2">
                  {DOTS.map(([name, x, y]) => <button key={name} type="button" className="btn btn-quiet btn-sm" disabled={spent.includes(name)} onClick={() => { stroke({ x, y }, { x, y }, false); setDots([...dots, name]); reread(name); }}>{name}</button>)}
                </div>
                <div className="mt-3"><button type="button" className="btn btn-quiet btn-sm" onClick={hint}>Give me a hint</button></div>
                <p aria-live="polite" className={cx("font-semibold", tip && "mt-2 rounded-md bg-yellow-tint px-3 py-2")}>{tip}</p>
                {spent.length > 0 && <p className="mt-2 text-sm text-ink-soft">A spot that has worked once is used up. Find another weak point.</p>}
              </div>
            )}
            {won && !finished && <button type="button" className="btn btn-primary mt-3" onClick={() => begin(null)}>Break another digit</button>}
            <ol className="mt-4 grid gap-1" aria-label="How sure the model is about each digit">
              {Array.from({ length: 10 }, (_, d) => (
                <li key={d} className="grid grid-cols-[1.5rem_1fr_3rem] items-center gap-2 font-code text-sm">
                  <span className={cx(top === d && "font-bold")}>{d}</span>
                  <span className="h-3 overflow-hidden rounded-sm bg-paper-3" aria-hidden><span className={cx("block h-full origin-left", top === d ? "bg-blue" : "bg-gray")} style={{ transform: `scaleX(${probs?.[d] ?? 0})` }} /></span>
                  <span className="text-right">{probs ? pct(probs[d]) : "-"}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <h2 className="mt-8 font-display text-xl font-extrabold">Broken: {wins.length} of {GOAL}</h2>
        {wins.length === 0 ? (
          <p className="mt-1 text-ink-soft">Your before and after pictures will line up here.</p>
        ) : (
          <ul className="mt-3 grid gap-4 sm:grid-cols-3">
            {wins.map((w) => (
              <li key={w.digit} className="rounded-md border-2 border-rule-strong p-3">
                <div className="grid grid-cols-2 gap-2 text-center text-sm font-semibold">
                  {([["before", w.before, w.digit], ["after", w.after, w.said]] as const).map(([when, src, said]) => (
                    <figure key={when}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={`Your ${w.digit} ${when} the change`} width={120} height={120} className="w-full rounded-sm border border-rule-strong" />
                      <figcaption className="mt-1">Model: {said}</figcaption>
                    </figure>
                  ))}
                </div>
                <p className="mt-2 text-sm text-ink-soft">{pct(w.changed)} of the ink changed. {pct(w.conf)} sure it was a {w.said}.</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </LabShell>
  );
}
