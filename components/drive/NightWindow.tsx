// components/drive/NightWindow.tsx: the view from the desk, drawn by our own 3D scene. One more house across the street goes
// dark at every stop, and the sun is up for the morning scenes. Decoration only; the clock is also real text.
import type { Stop } from "@/lib/drive/engine";
import { STOPS } from "@/lib/drive/engine";

const view = (i: number) => `/scenes/street-${i}.webp`;

export function NightWindow({ stop, time }: { stop: Stop; time: string }) {
  const i = STOPS.indexOf(stop), day = stop === "morning";
  return (
    <div className="relative isolate h-36 overflow-hidden rounded-t-lg border-2 border-b-0 border-ink bg-asphalt sm:h-52">
      {/* The last view stays underneath while the next one fades in, so a house simply goes dark. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {i > 0 && <img src={view(i - 1)} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={i} src={view(i)} alt="" width={1600} height={360} className="animate-fade absolute inset-0 -z-10 h-full w-full object-cover" />
      {/* the window frame */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/3 -z-10 hidden w-2 bg-asphalt sm:block" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-2/3 -z-10 hidden w-2 bg-asphalt sm:block" />
      <p className={`absolute left-4 top-4 rounded-md bg-asphalt/90 px-3 py-1 font-code text-2xl font-bold sm:text-3xl ${day ? "text-on-dark" : "text-yellow"}`}>
        <span className="sr-only">Time: </span>{time}
      </p>
    </div>
  );
}
