// components/gamification/LicenseCard.tsx: the AI License card (also used as a preview on Home). Drawn like a real license:
// a colored band for the stage, fine security lines behind the text, and a photo box with nobody's photo in it.
import type { Endorsement, Stage } from "@/lib/progress/model";
import { STAGE_INFO } from "@/lib/progress/rules";
import { cx } from "@/lib/site";

const STAGE_STYLE: Record<Stage, { band: string; ink: string; tint: string; tag: string }> = {
  student: { band: "var(--lane-gray)", ink: "var(--white-sign)", tint: "var(--paper-2)", tag: "SD" },
  permit: { band: "var(--bus-yellow)", ink: "var(--asphalt)", tint: "var(--bus-yellow-tint)", tag: "LP" },
  provisional: { band: "var(--route-blue)", ink: "var(--white-sign)", tint: "var(--route-blue-tint)", tag: "P" },
  full: { band: "var(--guide-green)", ink: "var(--white-sign)", tint: "var(--guide-green-tint)", tag: "AI" },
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
  sample?: boolean; // stamps SAMPLE across the card, so nobody takes the preview for their own
  id?: string;
  className?: string;
};
/** The wavy lines printed on banknotes and licenses: many copies of one curve, each a little further along. */
const WAVES = Array.from({ length: 22 }, (_, k) => `M-10 ${20 + k * 9} ${Array.from({ length: 13 }, (_, i) => `Q${i * 32 + 6} ${(i % 2 ? 1 : -1) * (13 - k * 0.7) + 20 + k * 9} ${i * 32 + 22} ${20 + k * 9}`).join(" ")}`).join(" ");

export function LicenseCard({ name, stage, endorsements, miles, issued, roadTest, badges = 0, drive, sample, id, className }: Props) {
  const s = STAGE_STYLE[stage];
  const fact = (term: string, value: React.ReactNode, wide = "") => <div className={wide}><dt className="text-[0.86em] text-ink-soft">{term}</dt><dd className="font-code font-bold tabular-nums">{value}</dd></div>;
  return (
    <div id={id} className={cx("@container relative aspect-[1.586] w-full max-w-[32.5rem] overflow-hidden rounded-[18px] border border-ink bg-sign-white text-ink shadow-[0_22px_44px_-18px_rgb(0_0_0/0.55)]", className)}>
      <div aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(160deg, var(--white-sign) 30%, ${s.tint})` }} />
      <svg aria-hidden viewBox="0 0 400 252" preserveAspectRatio="none" className="absolute inset-0 h-full w-full"><path d={WAVES} fill="none" stroke={s.band} strokeWidth="0.5" opacity="0.3" /></svg>
      <div className="relative flex items-center justify-between px-[5%] py-[2.6%]" style={{ background: s.band, color: s.ink }}>
        <span className="font-display text-[4.4cqw] font-black leading-none">State of Learning</span>
        <span className="font-display text-[3.3cqw] font-black leading-none">AI License</span>
      </div>
      <div className="relative grid grid-cols-[27%_1fr] gap-[4.5%] px-[5%] pt-[4%]">
        <div>
          <svg viewBox="0 0 100 122" className="block w-full rounded-[2cqw] border border-ink" style={{ background: s.tint }} aria-hidden>
            <circle cx="50" cy="46" r="21" fill={s.band} opacity="0.55" />
            <path d="M10 122 C12 88 30 76 50 76 C70 76 88 88 90 122 Z" fill={s.band} opacity="0.55" />
          </svg>
          <p className="mt-[8%] flex items-center justify-center gap-[6%] font-display text-[3.1cqw] font-black leading-none" aria-hidden>
            <span className="grid aspect-square w-[34%] place-items-center rounded-full border-[0.5cqw]" style={{ borderColor: s.band, color: stage === "permit" ? "var(--asphalt)" : s.band }}>{s.tag}</span>
          </p>
        </div>
        <dl className="grid grid-cols-3 content-start gap-x-[4%] gap-y-[1.5cqw] text-[2.95cqw] leading-tight">
          <div className="col-span-3"><dt className="text-[0.86em] text-ink-soft">Driver</dt><dd className="truncate font-display text-[1.75em] font-black leading-[1.05]">{name || "Your name here"}</dd></div>
          <div className="col-span-2"><dt className="text-[0.86em] text-ink-soft">Class</dt><dd className="font-display text-[1.12em] font-extrabold">{STAGE_INFO[stage].name}</dd></div>
          {fact("Endorsements", endorsements.length ? endorsements.join(" ") : "None")}
          {fact("Miles", miles.toLocaleString())}
          {fact("Badges", `${badges}/24`)}
          {fact("Road Test", roadTest !== undefined ? `${roadTest}%` : "Not yet")}
          {fact("Issued", issued ?? "Not yet issued", "col-span-2")}
          {fact("The Drive", drive !== undefined ? `${drive}/12` : "Not yet")}
        </dl>
      </div>
      {sample && <span className="absolute bottom-[5%] right-[4%] -rotate-6 rounded-[1.2cqw] border-[0.6cqw] border-red bg-sign-white px-[2.4cqw] py-[1cqw] font-display text-[5cqw] font-black leading-none text-red">SAMPLE</span>}
    </div>
  );
}
