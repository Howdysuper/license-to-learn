"use client";
// components/labs/TeachMachine.tsx: Lab L1 Teach a Machine (transfer learning, the idea behind Teachable Machine).
// A pretrained MobileNet (stored in public/models) turns each image into 1,280 numbers; a k-nearest-neighbor classifier
// compares new images with your examples. If MobileNet is slow or blocked, a small outline-measuring model takes over.
// Built-in drawn samples are the default; the webcam is optional and frames never leave the device.
import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff } from "lucide-react";
import { LabShell } from "./LabShell";
import { useProgress } from "@/lib/progress/store";
import { argmax, carelessHelper, knnPredict, type Example } from "@/lib/labs/knn";
import { SHAPE_CLASSES, makeSampleCanvas, pixelFeatures } from "@/lib/labs/shapes";
import { cx } from "@/lib/site";

type Extractor = { kind: "mobilenet" | "outline"; embed: (src: HTMLCanvasElement | HTMLVideoElement) => Promise<number[]> };
type Sample = Example & { truth: number; img?: string };
type Result = { img: string; truth: number; pred: number; conf: number };

const TRIANGLE = 1;
const SQUARE = 2;
const TEST_COUNT = 12;
const PATIENCE_MS = 15_000;

/** The backup model measures the outline of the shape. It needs no download. */
const outlineModel: Extractor = { kind: "outline", embed: async (src) => pixelFeatures(src) };

/** MobileNet is stored with this site, so no request goes to another server. */
async function loadMobileNet(): Promise<Extractor> {
  const tf = await import("@tensorflow/tfjs");
  const mobilenet = await import("@tensorflow-models/mobilenet");
  await tf.ready();
  const model = await mobilenet.load({ version: 2, alpha: 1.0, modelUrl: "/models/mobilenet-v2/model.json", inputRange: [0, 1] });
  return {
    kind: "mobilenet",
    embed: async (src) => {
      const t = tf.tidy(() => model.infer(src, true) as import("@tensorflow/tfjs").Tensor);
      const data = Array.from(await t.data());
      t.dispose();
      return data;
    },
  };
}

function AccuracyBar({ label, value, good }: { label: string; value: number; good: boolean }) {
  return (
    <div>
      <p className="flex justify-between font-semibold"><span>{label}</span><span className="font-code">{value}%</span></p>
      <div className="mt-1 h-5 overflow-hidden rounded-sm bg-paper-3" aria-hidden>
        <div className={cx("h-full origin-left", good ? "bg-green" : "bg-red")} style={{ transform: `scaleX(${value / 100})` }} />
      </div>
    </div>
  );
}

export function TeachMachine() {
  const dispatch = useProgress((s) => s.dispatch);
  const [status, setStatus] = useState("Press Start to load the model.");
  const [ex, setEx] = useState<Extractor | null>(null);
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);
  const [examples, setExamples] = useState<Sample[]>([]);
  const [acc, setAcc] = useState<number | null>(null); // with the right labels
  const [badAcc, setBadAcc] = useState<number | null>(null); // after the careless helper
  const [relabeled, setRelabeled] = useState<Sample[] | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [busy, setBusy] = useState(false);
  const [cam, setCam] = useState<"off" | "on" | "denied">("off");
  const [live, setLive] = useState<number[] | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chosen = useRef(false);
  const seed = useRef(1);

  useEffect(() => () => streamRef.current?.getTracks().forEach((t) => t.stop()), []);

  const choose = (e: Extractor, message: string) => {
    if (chosen.current) return; // the other model was picked first
    chosen.current = true;
    setEx(e);
    setSlow(false);
    setLoading(false);
    setStatus(message);
  };
  const pickSimple = (why: string) => choose(outlineModel, `${why} You're using the simple backup model. It only measures the outline of a shape, but every step of the lab works.`);
  const start = async () => {
    setLoading(true);
    setStatus("Loading the image model (about 14 MB, from this site)...");
    const timer = setTimeout(() => setSlow(true), PATIENCE_MS);
    try {
      choose(await loadMobileNet(), "MobileNet is ready. Add examples for each shape.");
    } catch {
      pickSimple("The image model couldn't load.");
    } finally {
      clearTimeout(timer);
    }
  };

  const addSamples = async (cls: number, n: number) => {
    if (!ex) return;
    setBusy(true);
    const added: Sample[] = [];
    for (let i = 0; i < n; i++) {
      const c = makeSampleCanvas(cls, seed.current++ * 7919 + cls);
      added.push({ vec: await ex.embed(c), label: cls, truth: cls, img: c.toDataURL("image/png") });
    }
    setExamples((e) => [...e, ...added]);
    setBusy(false);
  };

  const capture = async (cls: number) => {
    if (!ex || !videoRef.current) return;
    setBusy(true);
    const added: Sample[] = [];
    for (let i = 0; i < 10; i++) {
      added.push({ vec: await ex.embed(videoRef.current), label: cls, truth: cls });
      await new Promise((r) => setTimeout(r, 80));
    }
    setExamples((e) => [...e, ...added]);
    setBusy(false);
  };

  /** Always the same 12 new images, so the only thing that changes between tests is the labels. */
  const evaluate = async (exs: Sample[]) => {
    const out: Result[] = [];
    for (let i = 0; i < TEST_COUNT; i++) {
      const truth = i % 3;
      const c = makeSampleCanvas(truth, 900000 + i * 31);
      const probs = knnPredict(exs, await ex!.embed(c), 3);
      const pred = argmax(probs);
      out.push({ img: c.toDataURL("image/png"), truth, pred, conf: probs[pred] });
    }
    setResults(out);
    return Math.round((out.filter((r) => r.pred === r.truth).length / out.length) * 100);
  };
  const test = async () => {
    setBusy(true);
    setRelabeled(null);
    setBadAcc(null);
    const a = await evaluate(examples);
    setAcc(a);
    dispatch({ type: "lab", labId: "teach-a-machine", score: a, goalReached: a >= 80 });
    setBusy(false);
  };
  const letHelperIn = async () => {
    setBusy(true);
    const bad = carelessHelper(examples, SQUARE, TRIANGLE);
    setRelabeled(bad);
    setBadAcc(await evaluate(bad));
    setBusy(false);
  };
  const resetAll = () => {
    setExamples([]);
    setAcc(null);
    setBadAcc(null);
    setRelabeled(null);
    setResults([]);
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
      setLive(knnPredict(examples, await ex.embed(videoRef.current), 3));
      setTimeout(loop, 400);
    };
    loop();
    return () => { alive = false; };
  }, [cam, ex, examples]);

  const counts = SHAPE_CLASSES.map((_, k) => examples.filter((e) => e.label === k).length);
  const step = !ex ? 0 : examples.length < 30 ? 1 : acc === null ? 2 : badAcc === null ? 3 : 4;
  const tooFew = counts.some((c) => c < 5);
  const squares = relabeled?.filter((e) => e.truth === SQUARE) ?? [];
  const flipped = squares.filter((e) => e.label === TRIANGLE).length;

  return (
    <LabShell
      id="teach-a-machine"
      step={step}
      steps={["Load the model", "Collect about 20 examples per shape", "Test on 12 new images", "Let a careless helper relabel", "Explain what happened"]}
      privacy="The image model is stored on this site, and your images stay in your browser. Webcam frames are never uploaded or saved."
      reflection="The pictures never changed, only the labels did. Where could careless labels sneak into a real system, and who would notice?"
      explain={
        <>
          <p><strong>Transfer learning.</strong> MobileNet was already trained on over a million photos, so it knows how to turn any image into a list of 1,280 numbers (an embedding) that captures shapes, edges and textures. We reuse that knowledge instead of training from scratch.</p>
          <p><strong>k-nearest neighbors.</strong> Training just stores your examples&apos; numbers. To classify a new image, the lab finds the 5 most similar stored examples and lets them vote. That&apos;s why training is instant.</p>
          <p><strong>The careless helper.</strong> Relabeling squares as triangles left every picture the same. New squares still landed next to your old squares, but those now voted &ldquo;triangle.&rdquo; A model can&apos;t tell a wrong label from a right one, so it learns the mistake and repeats it.</p>
        </>
      }
    >
      <div className="rounded-lg border-2 border-ink bg-sign-white p-4 sm:p-6">
        <p aria-live="polite" className="rounded-md bg-paper-2 px-3 py-2">{status}{ex && ` Examples stored: ${examples.length}.`}</p>
        {!ex ? (
          <>
            <button type="button" className="btn btn-primary mt-4" onClick={start} disabled={loading}>{loading ? "Loading..." : "Start: load the model"}</button>
            {slow && (
              <div className="animate-rise mt-4 rounded-md border-2 border-ink bg-yellow-tint p-4" role="status">
                <p>This is taking a while. You can keep waiting, or use a simple backup model that needs no download.</p>
                <button type="button" className="btn btn-secondary btn-sm mt-3" onClick={() => pickSimple("You switched because the image model was slow to load.")}>Use the simple model</button>
              </div>
            )}
          </>
        ) : (
          <>
            <h2 className="mt-6 font-display text-xl font-extrabold">1. Collect examples</h2>
            <div className="mt-3 grid gap-4 md:grid-cols-3">
              {SHAPE_CLASSES.map((name, k) => (
                <div key={name} className="rounded-md border-2 border-rule-strong p-3">
                  <p className="flex justify-between font-semibold"><span>{name}</span><span className="font-code">{counts[k]}</span></p>
                  <div className="mt-2 flex min-h-12 flex-wrap gap-1" aria-hidden>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {examples.filter((e) => e.truth === k && e.img).slice(-6).map((e, i) => <img key={i} src={e.img} alt="" width={40} height={40} className="rounded-sm" />)}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button type="button" className="btn btn-quiet btn-sm" disabled={busy} onClick={() => addSamples(k, 20)}>Add 20 {name.toLowerCase()}s</button>
                    {cam === "on" && <button type="button" className="btn btn-quiet btn-sm" disabled={busy} onClick={() => capture(k)}>Capture 10 from camera</button>}
                  </div>
                </div>
              ))}
            </div>
            {ex.kind === "mobilenet" && (
              <>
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
              </>
            )}

            <h2 className="mt-8 font-display text-xl font-extrabold">2. Test on 12 images it has never seen</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary" onClick={test} disabled={busy || tooFew}>Test my model</button>
              <button type="button" className="btn btn-quiet" onClick={resetAll} disabled={busy}>Reset examples</button>
            </div>
            {tooFew && <p className="mt-2 text-sm text-ink-soft">Add at least 5 examples of each shape to test.</p>}

            {acc !== null && (
              <div className="mt-8">
                <h2 className="font-display text-xl font-extrabold">3. Let a careless helper check your labels</h2>
                <p className="mt-1 max-w-[62ch]">A helper goes through your squares in a hurry and tags most of them &ldquo;triangle.&rdquo; No picture changes. What do you think happens to the accuracy?</p>
                <button type="button" className="btn btn-secondary mt-3" onClick={letHelperIn} disabled={busy || badAcc !== null}>Let the helper relabel, then test</button>
              </div>
            )}

            {acc !== null && (
              <div className="mt-6 grid gap-5" aria-live="polite">
                <div className="grid gap-3 sm:grid-cols-2">
                  <AccuracyBar label="Your labels" value={acc} good={acc >= 80} />
                  {badAcc !== null && <AccuracyBar label="After the careless helper" value={badAcc} good={badAcc >= 80} />}
                </div>
                <p className={cx("rounded-md px-3 py-2 text-lg font-semibold", badAcc !== null || acc < 80 ? "bg-red-tint" : "bg-green-tint")}>
                  {badAcc !== null
                    ? `The helper tagged ${flipped} of your ${squares.length} squares as triangles. Accuracy went from ${acc}% to ${badAcc}%, and ${results.filter((r) => r.truth === SQUARE && r.pred !== SQUARE).length} of the 4 new squares came out wrong.`
                    : acc >= 80
                      ? `${acc}% on 12 new images. Goal reached.`
                      : `${acc}% on 12 new images. Below 80%, so add more varied examples and test again.`}
                </p>
                {relabeled && (
                  <div>
                    <p className="font-semibold">What the helper did to your squares</p>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {squares.slice(0, 20).map((e, i) => (
                        <li key={i} className={cx("grid w-[4.25rem] justify-items-center rounded-md border-2 p-1 text-center text-xs font-semibold", e.label === SQUARE ? "border-green" : "border-red bg-red-tint")}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          {e.img ? <img src={e.img} alt="A square" width={40} height={40} className="rounded-sm" /> : <span className="grid h-10 w-10 place-items-center bg-paper-2">Photo</span>}
                          {SHAPE_CLASSES[e.label]}
                        </li>
                      ))}
                    </ul>
                    <button type="button" className="btn btn-primary mt-4" onClick={test} disabled={busy}>Fix the labels and test again</button>
                  </div>
                )}
                <div>
                  <p className="font-semibold">What the model said about the 12 new images</p>
                  <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {results.map((r, i) => (
                      <li key={i} className={cx("rounded-md border-2 p-1 text-center text-xs", r.pred === r.truth ? "border-green" : "border-red bg-red-tint")}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={r.img} alt={`Test image: a ${SHAPE_CLASSES[r.truth].toLowerCase()}`} width={72} height={72} className="mx-auto rounded-sm" />
                        <span className="block font-semibold">{SHAPE_CLASSES[r.pred]}{r.pred !== r.truth && <span className="sr-only"> (wrong)</span>}</span>
                        <span className="block font-code">{Math.round(r.conf * 100)}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </LabShell>
  );
}
