// components/site/PageHead.tsx: the top of every inner page. A picture from the 3D road sits behind the title, so each part of
// the course keeps the same place it has on the home page drive. The pictures are renders of our own scene, not photos.
import { Breadcrumb } from "@/components/lesson/Breadcrumb";
import { cx } from "@/lib/site";

export type Scene = "start" | "why" | "under-the-hood" | "behind-the-wheel" | "rules-of-the-road" | "test-track" | "tests" | "license" | "toolkit" | "electives" | "road-test";
type Props = {
  crumbs: { href?: string; label: string }[];
  title: React.ReactNode;
  lead?: React.ReactNode;
  scene?: Scene;
  /** A small line above the title. */ over?: React.ReactNode;
  sign?: React.ReactNode;
  /** Buttons and tags under the lead. */ children?: React.ReactNode;
  small?: boolean;
  className?: string;
};

export function PageHead({ crumbs, title, lead, scene, over, sign, children, small = false, className }: Props) {
  return (
    <header className={cx("page-head on-dark relative isolate overflow-hidden bg-asphalt text-on-dark", className)}>
      {scene && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/scenes/band-${scene}.webp`} alt="" width={1920} height={640} fetchPriority="high" className="no-print absolute inset-0 -z-10 h-full w-full object-cover object-[78%_50%]" />
          <div aria-hidden className="no-print absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(16_19_27/0.93),rgb(16_19_27/0.8)_55%,rgb(16_19_27/0.12))] md:bg-[linear-gradient(90deg,rgb(16_19_27/0.94),rgb(16_19_27/0.8)_38%,rgb(16_19_27/0.08)_78%)]" />
        </>
      )}
      <div className={cx("container-road flex flex-col", scene ? (small ? "min-h-[13rem] pb-20 pt-5 md:pb-4" : "min-h-[18rem] pb-24 pt-6 md:pb-6 lg:min-h-[20rem]") : "py-6 pb-10")}>
        <Breadcrumb items={crumbs} onDark />
        <div className={cx("my-auto flex items-center gap-7 pb-2", small ? "pt-4" : "pt-6")}>
          {sign && <div className="hidden shrink-0 md:block">{sign}</div>}
          <div className="min-w-0">
            {over && <p className="font-semibold text-on-dark-soft">{over}</p>}
            <h1 className={cx("font-black leading-[0.98]", small ? "max-w-[17ch] text-[clamp(2.3rem,4.6vw,3.6rem)]" : "max-w-[18ch] text-[clamp(2.7rem,6vw,4.8rem)]")}>{title}</h1>
            {lead && <p className="mt-3 max-w-[50ch] text-lg md:text-xl">{lead}</p>}
            {children && <div className="mt-5 flex flex-wrap items-center gap-2">{children}</div>}
          </div>
        </div>
      </div>
      <div className="lane-line no-print" aria-hidden />
    </header>
  );
}
