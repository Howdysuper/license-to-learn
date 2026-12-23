"use client";
// components/labs/BreakModel.tsx: Lab L2 Break the Model. Draw a digit, tell the model what you meant, and try to make
// it confidently wrong three times. Teaches that models fail on unusual inputs and confidence isn't correctness.
import { useEffect, useRef, useState } from "react";
import { LabShell } from "./LabShell";
import { normalize, predict, trainDigits, type SoftmaxModel } from "@/lib/labs/digits";
import { useProgress } from "@/lib/progress/store";
import { cx } from "@/lib/site";

const GOAL = 3;

export function BreakModel() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [model, setModel] = useState<SoftmaxModel | null>(null);
  const [trainAcc, setTrainAcc] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [probs, setProbs] = useState<number[] | null>(null);
  const [intended, setIntended] = useState<number | null>(null);
  const [fools, setFools] = useState<string[]>([]);
  const [verdict, setVerdict] = useState<string | null>(null);
  const [inked, setInked] = useState(false);
  const dispatch = useProgress((s) => s.dispatch);

  const clear = () => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    setProbs(null);
    setVerdict(null);
    setInked(false);
  };

  useEffect(() => {
    let alive = true;
    trainDigits(140, 12, (p) => alive && setProgress(p)).then(({ model: m, acc }) => {
      if (!alive) return;
      setModel(m);
      setTrainAcc(Math.round(acc * 100));
    });
    clear();
    return () => { alive = false; };
  }, []);

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * e.currentTarget.width, y: ((e.clientY - r.top) / r.height) * e.currentTarget.height };
  };
  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    last.current = pos(e);
    move(e);
  };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const ctx = e.currentTarget.getContext("2d")!;
    const p = pos(e);
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 20;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(last.current!.x, last.current!.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
    setInked(true);
  };
  const up = () => {
    drawing.current = false;
    if (model && canvasRef.current) {
      const v = normalize(canvasRef.current);
      setProbs(v ? predict(model, v) : null);
      setVerdict(null);
    }
  };

  const check = () => {
    if (!probs || intended === null || !canvasRef.current) return;
    const top = probs.indexOf(Math.max(...probs));
    const conf = probs[top];
    if (top !== intended && conf >= 0.5) {
      const sig = canvasRef.current.toDataURL().slice(-64);
      if (!fools.includes(sig)) {
        const next = [...fools, sig];
        setFools(next);
        dispatch({ type: "lab", labId: "break-the-model", score: next.length, goalReached: next.length >= GOAL });
      }
      setVerdict(`Fooled it! You drew a ${intended}, and it said ${top} with ${Math.round(conf * 100)}% confidence.`);
    } else if (top !== intended) {
      setVerdict(`It guessed ${top}, but only ${Math.round(conf * 100)}% sure. To count, it must be wrong and at least 50% confident.`);
    } else {
      setVerdict(`It got it: ${top} (${Math.round(conf * 100)}%). Try something stranger: tilt it, thin it, add a tail.`);
    }
  };

  const top = probs ? probs.indexOf(Math.max(...probs)) : null;
  const step = !model ? 0 : fools.length === 0 ? 1 : fools.length < GOAL ? 2 : 3;

  return (
    <LabShell
      id="break-the-model"
      step={step}
      steps={["Train the recognizer", "Draw a digit and say what it is", `Fool it ${GOAL} times`, "Explain why it failed"]}
      privacy="Your drawings stay in your browser. The recognizer trains right here on digits drawn by code."
      reflection="What kinds of drawings fooled it? How might the same weakness show up in a real system, like a self-driving car reading signs?"
      explain={
        <>
          <p>This recognizer learned from about 1,400 digits <strong>drawn by code</strong> in a few computer fonts, shrunk to 20 by 20 pixels. It&apos;s a <strong>softmax regression</strong>: for each digit, one weight per pixel, trained by gradient descent. Real digit readers use deeper networks, but share the same weakness.</p>
          <p>It only knows the kinds of digits it saw. Handwriting, odd tilts, thin strokes or extra marks are <strong>unusual inputs</strong> (sometimes called adversarial examples), and it can be confidently wrong on them. A high confidence score means &ldquo;this looks like my training data,&rdquo; not &ldquo;this is correct.&rdquo;</p>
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
          <p className="rounded-md bg-green-tint px-3 py-2">Recognizer trained: {trainAcc}% on its own kind of digits. Now see how it does on yours.</p>
        )}
        <div className="mt-5 grid gap-6 md:grid-cols-[auto_minmax(0,1fr)]">
          <div>
            <canvas ref={canvasRef} width={280} height={280} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={() => drawing.current && up()} className="touch-none rounded-md border-2 border-ink bg-sign-white" style={{ width: 280, height: 280, maxWidth: "100%" }} aria-label="Drawing area: draw a digit with your mouse, finger or stylus" role="img" />
            <button type="button" className="btn btn-quiet btn-sm mt-2" onClick={clear}>Clear</button>
          </div>
          <div>
            <fieldset>
              <legend className="text-sm font-semibold">I meant to draw a...</legend>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {Array.from({ length: 10 }, (_, d) => (
                  <button key={d} type="button" aria-pressed={intended === d} onClick={() => setIntended(d)} className={cx("btn btn-sm w-11 px-0 font-code", intended === d ? "btn-secondary bg-ink text-paper" : "btn-quiet")}>{d}</button>
                ))}
              </div>
            </fieldset>
            <button type="button" className="btn btn-primary mt-3" disabled={!probs || intended === null || !inked} onClick={check}>Check: did I fool it?</button>
            <div aria-live="polite">{verdict && <p className={cx("mt-3 rounded-md px-3 py-2 font-semibold", verdict.startsWith("Fooled") ? "bg-yellow-tint" : "bg-paper-2")}>{verdict}</p>}</div>
            <ol className="mt-4 grid gap-1" aria-label="Model confidence per digit">
              {Array.from({ length: 10 }, (_, d) => (
                <li key={d} className="grid grid-cols-[1.5rem_1fr_3rem] items-center gap-2 font-code text-sm">
                  <span className={cx(top === d && "font-bold")}>{d}</span>
                  <span className="h-3 overflow-hidden rounded-sm bg-paper-3" aria-hidden><span className={cx("block h-full origin-left", top === d ? "bg-blue" : "bg-gray")} style={{ transform: `scaleX(${probs?.[d] ?? 0})` }} /></span>
                  <span className="text-right">{probs ? `${Math.round(probs[d] * 100)}%` : "-"}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-lg font-semibold">Fooled {fools.length} of {GOAL} times{fools.length >= GOAL ? ": Detour Ahead badge!" : ""}</p>
          </div>
        </div>
      </div>
    </LabShell>
  );
}
