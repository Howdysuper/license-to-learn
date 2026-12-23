// components/home/GuideSign.tsx: a highway guide sign as a card: one flat color, a white border set in from the edge, and an
// exit tab on top. The colors carry the site's meaning (yellow = how AI works, blue = using it, red = ethics, green = go).
import { cx } from "@/lib/site";

const TONES = {
  green: "bg-green text-sign-white [--line:var(--white-sign)]",
  blue: "bg-blue text-sign-white [--line:var(--white-sign)]",
  red: "bg-red text-sign-white [--line:var(--white-sign)]",
  yellow: "bg-yellow text-asphalt [--line:var(--asphalt)]",
  dark: "bg-asphalt text-on-dark [--line:var(--bus-yellow)]",
  white: "bg-sign-white text-asphalt [--line:var(--asphalt)]",
} as const;
export type Tone = keyof typeof TONES;

export function GuideSign({ tone, tab, children, className }: { tone: Tone; tab?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cx("relative w-full", tab && "pt-9", className)}>
      {tab && (
        <p className={cx("absolute right-6 top-0 rounded-t-lg p-1 pb-0", TONES[tone])}>
          <span className="block rounded-t-[0.3rem] border-2 border-b-0 border-[var(--line)] px-4 pb-1 pt-1.5 font-display text-base font-black leading-none">{tab}</span>
        </p>
      )}
      <div className={cx("guide-sheen relative rounded-2xl p-1.5 shadow-[0_24px_50px_-18px_rgb(0_0_0/0.65)]", TONES[tone])}>
        <div className="rounded-[0.7rem] border-[3px] border-[var(--line)] px-5 py-5 sm:px-7 sm:py-6">{children}</div>
      </div>
      <span aria-hidden className="absolute left-[18%] top-full hidden h-40 w-3 bg-[linear-gradient(90deg,var(--steel-dark),var(--steel),var(--steel-dark))] lg:block" />
      <span aria-hidden className="absolute right-[18%] top-full hidden h-40 w-3 bg-[linear-gradient(90deg,var(--steel-dark),var(--steel),var(--steel-dark))] lg:block" />
    </div>
  );
}
