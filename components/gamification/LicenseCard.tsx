// components/gamification/LicenseCard.tsx: the AI License card (also used as a preview on Home).
// Stage sets the card color: gray student, yellow permit, blue provisional, green full with a shimmer.
import type { Endorsement, Stage } from "@/lib/progress/model";
import { STAGE_INFO } from "@/lib/progress/rules";
import { cx } from "@/lib/site";

const STAGE_STYLE: Record<Stage, { band: string; ink: string; tag: string }> = {
  student: { band: "var(--lane-gray)", ink: "var(--white-sign)", tag: "SD" },
  permit: { band: "var(--bus-yellow)", ink: "var(--asphalt)", tag: "LP" },
  provisional: { band: "var(--route-blue)", ink: "var(--white-sign)", tag: "P" },
  full: { band: "var(--guide-green)", ink: "var(--white-sign)", tag: "AI" },
};

export const ENDORSEMENT_NAMES: Record<Endorsement, string> = { C: "Creator", R: "Researcher", E: "Ethics Expert" };

type Props = {
  name: string;
  stage: Stage;
  endorsements: Endorsement[];
  miles: number;
  issued?: string;
  roadTest?: number;
  badges?: number;
  drive?: number; // best score out of 12
  id?: string;
  className?: string;
};

export function LicenseCard({ name, stage, endorsements, miles, issued, roadTest, badges = 0, drive, id, className }: Props) {
  const s = STAGE_STYLE[stage];
  return (
    <div id={id} className={cx("relative aspect-[1.586] w-full max-w-[32.5rem] overflow-hidden rounded-[18px] border-2 border-ink bg-sign-white text-ink shadow-[6px_6px_0_var(--asphalt)]", className)}>
      {stage === "full" && <div aria-hidden className="pointer-events-none absolute inset-0 will-change-transform animate-[shimmer_6s_linear_infinite] bg-[linear-gradient(115deg,transparent_30%,var(--shimmer-a)_45%,var(--shimmer-b)_55%,transparent_70%)]" />}
      <div className="flex items-center justify-between px-[5%] py-[3%]" style={{ background: s.band, color: s.ink }}>
        <span className="font-display text-[clamp(0.7rem,2.6vw,1.05rem)] font-black">State of Learning</span>
        <span className="font-display text-[clamp(0.7rem,2.6vw,1.05rem)] font-black">AI License</span>
      </div>
      <div className="grid grid-cols-[28%_1fr] gap-[4%] px-[5%] pt-[4%]">
        <svg viewBox="0 0 100 120" className="w-full rounded-md border-2 border-ink bg-paper-2" aria-hidden>
          <circle cx="50" cy="44" r="22" fill="var(--paper-3)" stroke="var(--asphalt)" strokeWidth="2.5" />
          <path d="M14 118 C16 86 32 74 50 74 C68 74 84 86 86 118" fill="var(--paper-3)" stroke="var(--asphalt)" strokeWidth="2.5" />
          <path d="M30 40 Q50 14 70 40" fill="none" stroke="var(--asphalt)" strokeWidth="2.5" />
        </svg>
        <dl className="grid grid-cols-3 content-start gap-x-[4%] gap-y-[0.35em] text-[clamp(0.62rem,2.2vw,0.92rem)] leading-tight">
          <div className="col-span-3"><dt className="text-ink-soft">Driver</dt><dd className="font-display text-[1.35em] font-black">{name || "Your name here"}</dd></div>
          <div className="col-span-2"><dt className="text-ink-soft">Class</dt><dd className="font-bold">{STAGE_INFO[stage].name}</dd></div>
          <div><dt className="text-ink-soft">Endorse</dt><dd className="font-code font-bold">{endorsements.length ? endorsements.join(" ") : "None"}</dd></div>
          <div><dt className="text-ink-soft">Miles</dt><dd className="font-code font-bold tabular-nums">{miles.toLocaleString()}</dd></div>
          <div><dt className="text-ink-soft">Badges</dt><dd className="font-code font-bold tabular-nums">{badges}/24</dd></div>
          <div><dt className="text-ink-soft">Road test</dt><dd className="font-code font-bold tabular-nums">{roadTest !== undefined ? `${roadTest}%` : "Not yet"}</dd></div>
          <div><dt className="text-ink-soft">The Drive</dt><dd className="font-code font-bold tabular-nums">{drive !== undefined ? `${drive}/12` : "Not yet"}</dd></div>
          <div className="col-span-2"><dt className="text-ink-soft">Issued</dt><dd className="font-code font-bold">{issued ?? "Not yet issued"}</dd></div>
        </dl>
      </div>
      <div className="absolute bottom-[4%] right-[5%] grid h-[18%] aspect-square place-items-center rounded-full border-2 font-display text-[clamp(0.8rem,3vw,1.4rem)] font-black" style={{ borderColor: s.band, color: stage === "permit" ? "var(--asphalt)" : s.band }}>
        {s.tag}
      </div>
    </div>
  );
}
