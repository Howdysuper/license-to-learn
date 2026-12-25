// components/guide/Bubble.tsx: Dot next to her speech bubble. The home page greeting and the tour both use it, so Dot stays in
// the same spot when the tour starts. On a phone she stands behind the bubble.
import type { Mood } from "@/content/dot";
import { cx } from "@/lib/site";
import { Dot } from "./Dot";

export function Bubble({ mood, talking, children, className }: { mood: Mood; talking?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <div className={cx("flex flex-col lg:flex-row lg:items-end", className)}>
      <Dot mood={mood} talking={talking} className="relative -mb-8 lg:z-10 ml-1 h-24 w-auto shrink-0 self-start sm:h-44 lg:-mr-7 lg:mb-0 lg:ml-0 lg:h-[clamp(14rem,40svh,19rem)] lg:self-end" />
      <div className="relative w-full rounded-2xl bg-sign-white p-3.5 text-ink shadow-[0_24px_50px_-14px_rgb(0_0_0/0.7)] sm:p-5 lg:mb-[clamp(1.25rem,5svh,3rem)] lg:max-w-[27.5rem]">
        <span aria-hidden className="absolute bottom-[clamp(5rem,17svh,8rem)] left-0 hidden h-6 w-6 -translate-x-[45%] rotate-45 rounded-sm bg-sign-white lg:block" />
        <div className="relative">{children}</div>
      </div>
    </div>
  );
}
