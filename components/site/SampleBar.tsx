"use client";
// components/site/SampleBar.tsx: a strip at the top of every page while someone is looking at the sample student. It says the
// progress is made up and gives one way back. The button that starts it is here too, so both sides read the same store.
import { useRouter } from "next/navigation";
import { useProgress } from "@/lib/progress/store";

export function SampleBar() {
  const on = useProgress((s) => s.mine !== null), stop = useProgress((s) => s.hideSample);
  if (!on) return null;
  return (
    <div role="status" className="no-print border-b-2 border-ink bg-yellow-tint">
      <div className="container-road flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-2.5">
        <p><strong>You are looking at a made-up student.</strong> They finished 13 of 18 lessons and hold a Provisional License. Nothing you do now is saved.</p>
        <button type="button" onClick={stop} className="btn btn-primary btn-sm min-h-11">Go back to my progress</button>
      </div>
    </div>
  );
}

export function SampleButton({ className = "btn btn-quiet", children = "See a sample student" }: { className?: string; children?: React.ReactNode }) {
  const show = useProgress((s) => s.showSample), router = useRouter();
  return <button type="button" className={className} onClick={async () => { await show(); router.push("/garage/"); window.scrollTo(0, 0); }}>{children}</button>;
}
