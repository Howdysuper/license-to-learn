"use client";
// components/labs/TeachMachine.tsx: Lab L1 Teach a Machine (transfer learning, the idea behind Teachable Machine).
// A pretrained MobileNet turns each image into 1,280 numbers; a k-nearest-neighbor classifier compares new images
// with your examples. Built-in drawn samples are the default; the webcam is optional and frames never leave the device.
import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff } from "lucide-react";
import { LabShell } from "./LabShell";
import { useProgress } from "@/lib/progress/store";
import { argmax, knnPredict, type Example } from "@/lib/labs/knn";
import { SHAPE_CLASSES, makeSampleCanvas, pixelFeatures } from "@/lib/labs/shapes";
import { cx } from "@/lib/site";

type Extractor = { kind: "mobilenet" | "pixels"; embed: (src: HTMLCanvasElement | HTMLVideoElement) => Promise<number[]> };

async function loadExtractor(onStatus: (s: string) => void): Promise<Extractor> {
  try {
    onStatus("Loading TensorFlow.js and MobileNet (about 14 MB, only on this page)...");
    const tf = await import("@tensorflow/tfjs");
    const mobilenet = await import("@tensorflow-models/mobilenet");
    await tf.ready();
    const model = await mobilenet.load({ version: 2, alpha: 1.0 });
    return {
      kind: "mobilenet",
      embed: async (src) => {
        const t = tf.tidy(() => model.infer(src, true) as import("@tensorflow/tfjs").Tensor);
        const data = Array.from(await t.data());
        t.dispose();
        return data;
      },
    };
  } catch {
    onStatus("MobileNet couldn't load (offline?). Using a simpler pixel-based model instead.");
    return { kind: "pixels", embed: async (src) => pixelFeatures(src) };
  }
}

export function TeachMachine() {
  const dispatch = useProgress((s) => s.dispatch);
  const [status, setStatus] = useState("Press Start to load the model.");
  const [ex, setEx] = useState<Extractor | null>(null);
  const [examples, setExamples] = useState<Example[]>([]);
  const [thumbs, setThumbs] = useState<string[][]>(SHAPE_CLASSES.map(() => []));
  const [acc, setAcc] = useState<number | null>(null);
  const [results, setResults] = useState<{ img: string; truth: number; pred: number; conf: number }[]>([]);
  const [busy, setBusy] = useState(false);
  const [broken, setBroken] = useState<number | null>(null);
  const [cam, setCam] = useState<"off" | "on" | "denied">("off");
  const [live, setLive] = useState<number[] | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const seed = useRef(1);

  useEffect(() => () => streamRef.current?.getTracks().forEach((t) => t.stop()), []);

  const start = async () => {
    setBusy(true);
    const e = await loadExtractor(setStatus);
    setEx(e);
    setStatus(e.kind === "mobilenet" ? "MobileNet ready. Add examples for each shape." : "Pixel model ready. Add examples for each shape.");
    setBusy(false);
  };

  const addSamples = async (cls: number, n: number, narrow = false) => {
    if (!ex) return;
    setBusy(true);
    const added: Example[] = [];
    const urls: string[] = [];
    for (let i = 0; i < n; i++) {
      const c = makeSampleCanvas(cls, seed.current++ * 7919 + cls, narrow);
      added.push({ vec: await ex.embed(c), label: cls });
      if (urls.length < 6) urls.push(c.toDataURL("image/png"));
    }
    setExamples((e) => [...e, ...added]);
    setThumbs((t) => t.map((arr, k) => (k === cls ? [...arr, ...urls].slice(-6) : arr)));
    setBusy(false);
  };

  const capture = async (cls: number) => {
    if (!ex || !videoRef.current) return;
    setBusy(true);
    const added: Example[] = [];
    for (let i = 0; i < 10; i++) {
      added.push({ vec: await ex.embed(videoRef.current), label: cls });
      await new Promise((r) => setTimeout(r, 80));
    }
    setExamples((e) => [...e, ...added]);
    setBusy(false);
  };

  const test = async (exs = examples, isBreak = false) => {
    if (!ex || !exs.length) return;
    setBusy(true);
    const out: typeof results = [];
    for (let i = 0; i < 12; i++) {
      const truth = i % 3;
      const c = makeSampleCanvas(truth, 900000 + i * 31, false);
      const probs = knnPredict(exs, await ex.embed(c), 3, 3);
      const pred = argmax(probs);
      out.push({ img: c.toDataURL("image/png"), truth, pred, conf: probs[pred] });
    }
    const a = Math.round((out.filter((r) => r.pred === r.truth).length / out.length) * 100);
    setResults(out);
    setAcc(a);
    dispatch({ type: "lab", labId: "teach-a-machine", score: a, goalReached: a >= 80 && !isBreak });
    setBusy(false);
    return a;
  };

  const breakIt = async () => {
    if (!ex) return;
    setBusy(true);
    const bad: Example[] = [];
    for (let cls = 0; cls < 3; cls++) for (let i = 0; i < 3; i++) bad.push({ vec: await ex.embed(makeSampleCanvas(cls, 5000 + cls * 10 + i, true)), label: cls });
    setBusy(false);
    setBroken(0);
    const a = await test(bad, true);
    setBroken(a ?? 0);
  };

  const startCam = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 }, audio: false });
      streamRef.current = s;
      if (videoRef.current) {
        videoRef.current.srcObject = s;
        await videoRef.current.play();
      }
      setCam("on");
    } catch {
      setCam("denied");
    }
  };
  const stopCam = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    setCam("off");
    setLive(null);
  };
  useEffect(() => {
    if (cam !== "on" || !ex || !examples.length) return;
    let alive = true;
    const loop = async () => {
      if (!alive || !videoRef.current) return;
      setLive(knnPredict(examples, await ex.embed(videoRef.current), 3, 3));
      setTimeout(loop, 400);
    };
    loop();
    return () => { alive = false; };
  }, [cam, ex, examples]);

  const counts = SHAPE_CLASSES.map((_, k) => examples.filter((e) => e.label === k).length);
  const step = !ex ? 0 : examples.length < 30 ? 1 : acc === null ? 2 : broken === null ? 3 : 4;

  return (
    <LabShell
      id="teach-a-machine"
      step={step}
      steps={["Load the model", "Collect about 20 examples per shape", "Test on 12 new images", "Break it on purpose", "Explain what happened"]}
      privacy="Images are processed in your browser. Webcam frames are never uploaded or saved."
      reflection="Your model did well on varied examples and badly after the 'break it' step. What does that tell you about the photos a real face-unlock system needs?"
      explain={
        <>
          <p><strong>Transfer learning.</strong> MobileNet was already trained on over a million photos, so it knows how to turn any image into a list of 1,280 numbers (an embedding) that captures shapes, edges and textures. We reuse that knowledge instead of training from scratch.</p>
          <p><strong>k-nearest neighbors.</strong> Training just stores your examples&apos; numbers. To classify a new image, the lab finds the 3 most similar stored examples and lets them vote. That&apos;s why training is instant.</p>
          <p><strong>Breaking it.</strong> With only 3 examples per shape, all red and centered, the model never saw the variety in the test set. Accuracy falls: that&apos;s <strong>overfitting</strong> and a lack of <strong>data diversity</strong>, the same problem that makes real systems fail on people or places missing from their data.</p>
        </>
      }
    >
      <div className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-6">
        <p aria-live="polite" className="rounded-md bg-paper-2 px-3 py-2">{status}{ex && ` Model: ${ex.kind === "mobilenet" ? "MobileNet v2 + kNN" : "pixels + kNN"}. Examples stored: ${examples.length}.`}</p>
        {!ex ? (
          <button type="button" className="btn btn-primary mt-4" onClick={start} disabled={busy}>{busy ? "Loading..." : "Start: load the model"}</button>
        ) : (
          <>
            <h2 className="mt-6 font-display text-xl font-extrabold">1. Collect examples</h2>
            <div className="mt-3 grid gap-4 md:grid-cols-3">
              {SHAPE_CLASSES.map((name, k) => (
                <div key={name} className="rounded-md border-2 border-rule-strong p-3">
                  <p className="flex justify-between font-semibold"><span>{name}</span><span className="font-code">{counts[k]}</span></p>
                  <div className="mt-2 flex min-h-12 flex-wrap gap-1" aria-hidden>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {thumbs[k].map((u, i) => <img key={i} src={u} alt="" width={40} height={40} className="rounded-sm" />)}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button type="button" className="btn btn-quiet btn-sm" disabled={busy} onClick={() => addSamples(k, 20)}>Add 20 samples</button>
                    {cam === "on" && <button type="button" className="btn btn-quiet btn-sm" disabled={busy} onClick={() => capture(k)}>Capture 10 from camera</button>}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {cam !== "on" ? (
                <button type="button" className="btn btn-quiet btn-sm" onClick={startCam}><Camera size={16} aria-hidden /> Use my webcam (optional)</button>
              ) : (
                <button type="button" className="btn btn-quiet btn-sm" onClick={stopCam}><CameraOff size={16} aria-hidden /> Stop webcam</button>
              )}
              {cam === "denied" && <p className="text-sm">No camera or permission denied. That&apos;s fine: the sample images work for the whole lab.</p>}
            </div>
            <div className={cx("mt-3 grid gap-3 sm:grid-cols-[auto_1fr]", cam !== "on" && "hidden")}>
              <video ref={videoRef} muted playsInline width={240} height={180} className="rounded-md border-2 border-ink bg-asphalt" aria-label="Webcam preview" />
              {live && (
                <ul className="grid content-start gap-1" aria-live="polite">
                  {SHAPE_CLASSES.map((n, k) => <li key={n} className="font-code">{n}: {Math.round(live[k] * 100)}%</li>)}
                </ul>
              )}
            </div>

            <h2 className="mt-8 font-display text-xl font-extrabold">2. Test on 12 images it has never seen</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary" onClick={() => { setBroken(null); test(); }} disabled={busy || counts.some((c) => c < 3)}>Test my model</button>
              <button type="button" className="btn btn-secondary" onClick={breakIt} disabled={busy || acc === null}>Break it: train on 3 red, centered samples</button>
              <button type="button" className="btn btn-quiet" onClick={() => { setExamples([]); setThumbs(SHAPE_CLASSES.map(() => [])); setAcc(null); setResults([]); setBroken(null); }} disabled={busy}>Reset examples</button>
            </div>
            {counts.some((c) => c < 3) && <p className="mt-2 text-sm text-ink-soft">Add at least 3 examples of each shape to test.</p>}
            {acc !== null && (
              <div className="mt-5" aria-live="polite">
                <p className={cx("rounded-md px-3 py-2 text-lg font-semibold", acc >= 80 ? "bg-green-tint" : "bg-red-tint")}>
                  {broken !== null ? `After breaking it: ${acc}% accuracy.` : `Accuracy: ${acc}% on 12 new images.`} {broken === null && (acc >= 80 ? "Goal reached: Route 80!" : "Below 80%. Add more varied examples and test again.")}
                </p>
                <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {results.map((r, i) => (
                    <li key={i} className={cx("rounded-md border-2 p-1 text-center text-xs", r.pred === r.truth ? "border-green" : "border-red")}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={r.img} alt={`Test image: a ${SHAPE_CLASSES[r.truth].toLowerCase()}`} width={72} height={72} className="mx-auto rounded-sm" />
                      <span className="block font-semibold">{SHAPE_CLASSES[r.pred]}</span>
                      <span className="block font-code">{Math.round(r.conf * 100)}%</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </LabShell>
  );
}
