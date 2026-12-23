"use client";
// components/gamification/LicenseView.tsx: the AI License page. The name you type stays on this device.
// Download as PNG (html-to-image), print, copy a text summary, and a QR code that carries the same summary.
import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { Download, Printer, Share2 } from "lucide-react";
import { useProgress } from "@/lib/progress/store";
import { STAGE_INFO } from "@/lib/progress/rules";
import { HoloCard } from "./HoloCard";
import { LicenseCard, ENDORSEMENT_NAMES } from "./LicenseCard";

export function LicenseView() {
  const p = useProgress((s) => s.progress);
  const hydrated = useProgress((s) => s.hydrated);
  const update = useProgress((s) => s.update);
  const [qr, setQr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const last = [p.roadTest?.passedAt, p.drive?.passedAt].filter(Boolean).sort().at(-1);
  const issued = p.stage === "full" && last ? new Date(last).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : undefined;
  const summary = `License to Learn: ${STAGE_INFO[p.stage].name}. ${p.miles.toLocaleString()} miles, ${p.badges.length}/24 badges${p.roadTest ? `, Road Test best ${p.roadTest.best}%` : ""}${p.drive ? `, The Drive ${p.drive.best}/12` : ""}${p.endorsements.length ? `, endorsements ${p.endorsements.join(" ")}` : ""}.`;

  useEffect(() => {
    if (!hydrated) return;
    QRCode.toDataURL(summary, { margin: 1, width: 180 }).then(setQr).catch(() => setQr(null));
  }, [summary, hydrated]);

  const download = async () => {
    const node = document.getElementById("license-card");
    if (!node) return;
    const { toPng } = await import("html-to-image");
    try {
      const url = await toPng(node, { pixelRatio: 2, cacheBust: true });
      const a = document.createElement("a");
      a.href = url;
      a.download = "ai-license.png";
      a.click();
      setMsg("Saved as ai-license.png.");
    } catch {
      setMsg("Your browser blocked the image download. Use Print instead.");
    }
  };

  if (!hydrated) return <p aria-busy="true">Loading your license...</p>;

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <div>
        <HoloCard strong={p.stage === "full"}><LicenseCard id="license-card" name={p.driverName} stage={p.stage} endorsements={p.endorsements} miles={p.miles} issued={issued} roadTest={p.roadTest?.best} drive={p.drive?.best} badges={p.badges.length} /></HoloCard>
        <div className="no-print mt-6 flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary" onClick={download}><Download size={18} aria-hidden /> Download PNG</button>
          <button type="button" className="btn btn-secondary" onClick={() => window.print()}><Printer size={18} aria-hidden /> Print</button>
          <button type="button" className="btn btn-quiet" onClick={() => { navigator.clipboard?.writeText(summary); setMsg("Summary copied. Paste it anywhere."); }}><Share2 size={18} aria-hidden /> Copy summary</button>
        </div>
        <p className="mt-2" aria-live="polite">{msg}</p>
      </div>
      <div className="no-print">
        <label className="block">
          <span className="font-semibold">Name on your license</span>
          <input className="field mt-1" value={p.driverName} maxLength={40} onChange={(e) => update((x) => ({ ...x, driverName: e.target.value }))} placeholder="First name or nickname" />
          <span className="mt-1 block text-sm text-ink-soft">Stored only on this device. Never sent anywhere.</span>
        </label>
        <dl className="mt-6 grid gap-3">
          <div><dt className="text-ink-soft">Class</dt><dd className="font-display text-2xl font-extrabold">{STAGE_INFO[p.stage].name}</dd></div>
          <div><dt className="text-ink-soft">Next step</dt><dd>{STAGE_INFO[p.stage].next}</dd></div>
          <div>
            <dt className="text-ink-soft">Endorsements</dt>
            <dd>
              <ul className="mt-1 grid gap-1">
                <li><strong>C, Creator</strong>: Elective E2 and the Prompt Gym lab {p.endorsements.includes("C") ? "(earned)" : ""}</li>
                <li><strong>R, Researcher</strong>: Elective E1 and Lesson 2.5 {p.endorsements.includes("R") ? "(earned)" : ""}</li>
                <li><strong>E, Ethics Expert</strong>: Module 3, the Bias Garage and a Road Test of 90%+ {p.endorsements.includes("E") ? "(earned)" : ""}</li>
              </ul>
              {p.endorsements.length > 0 && <p className="mt-1 text-sm text-ink-soft">On your card: {p.endorsements.map((e) => ENDORSEMENT_NAMES[e]).join(", ")}.</p>}
            </dd>
          </div>
        </dl>
        {qr && (
          <figure className="mt-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} width={140} height={140} alt={`QR code containing your license summary: ${summary}`} className="rounded-md border-2 border-ink" />
            <figcaption className="mt-1 text-sm text-ink-soft">Scan to read the summary. It&apos;s generated on this device; nothing is looked up online.</figcaption>
          </figure>
        )}
        {p.stage !== "full" && <Link href="/garage/" className="btn btn-quiet mt-6">See what&apos;s left in your Garage</Link>}
      </div>
    </div>
  );
}
