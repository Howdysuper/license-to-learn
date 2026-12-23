// components/drive/NightWindow.tsx: the view from the desk. The moon moves and the lights across the street go out as
// the night goes on, and the sun comes up for the morning scenes. Decoration only; the clock is also real text.
import type { Stop } from "@/lib/drive/engine";
import { STOPS } from "@/lib/drive/engine";

const LIT: [number, number][] = [[356, 74], [392, 74], [492, 62], [492, 88], [528, 62], [606, 80]];

export function NightWindow({ stop, time }: { stop: Stop; time: string }) {
  const i = STOPS.indexOf(stop);
  const day = stop === "morning";
  return (
    <div className="relative overflow-hidden rounded-t-lg border-2 border-b-0 border-ink">
      <svg viewBox="0 0 1200 120" className="block h-28 w-full sm:h-32" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <rect width="1200" height="120" fill={day ? "var(--route-blue-tint)" : "var(--asphalt)"} />
        {day ? (
          <circle cx="700" cy="60" r="30" fill="var(--bus-yellow)" />
        ) : (
          <>
            {[[320, 40], [410, 66], [455, 24], [585, 44], [690, 34], [840, 30], [905, 58], [980, 24], [1090, 46], [240, 90]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.6" fill="var(--on-dark-soft)" />)}
            <circle cx={560 + i * 45} cy={30 - Math.min(i, 2) * 3} r="11" fill="var(--bus-yellow)" />
            <circle cx={565 + i * 45} cy={27 - Math.min(i, 2) * 3} r="9.5" fill="var(--asphalt)" />
          </>
        )}
        <g transform="translate(130 0)" fill={day ? "var(--lane-gray)" : "var(--asphalt-2)"} stroke={day ? "none" : "var(--on-dark-soft)"} strokeWidth="1">
          <path d="M336 121 V66 L376 42 L416 66 V121 Z" />
          <path d="M470 121 V52 H552 V121 Z" />
          <path d="M582 121 V72 L620 50 L658 72 V121 Z" />
          <path d="M700 121 V84 H790 V121 Z M172 121 V78 L214 58 L256 78 V121 Z" />
        </g>
        {LIT.map(([x, y], k) => <rect key={`${x}${y}`} x={x + 130} y={y} width="16" height="14" fill={!day && k >= i ? "var(--bus-yellow)" : "var(--asphalt)"} opacity={!day && k >= i ? 1 : 0.55} />)}
      </svg>
      <p className={`absolute left-4 top-3 font-code text-2xl font-bold sm:text-3xl ${day ? "text-ink" : "text-yellow"}`}>
        <span className="sr-only">Time: </span>{time}
      </p>
    </div>
  );
}
