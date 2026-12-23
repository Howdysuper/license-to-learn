// components/road/FlatNight.tsx: the replay without 3D. The same story as night.ts, drawn from the side: a dark road, signs
// that light up or don't, then morning. It is what you see with "Reduce motion" on, or when 3D can't run or runs slowly.
import { Sign } from "@/components/signs/Sign";
import { FIRST, GAP, PLATE, SHAPE, groundAt, mix, type Frame, type Story } from "./story";

const PLATE_FILL = ["var(--stop-red)", "var(--sign-brown)", "var(--guide-green)"];
const SIZE = 132;
/** House: x, width, height, roof, and its windows. A window's number is when its light goes out. */
const HOUSES: [number, number, number, boolean, [number, number, number][]][] = [
  [0.4, 110, 84, true, [[22, 30, 0], [66, 30, 1]]],
  [1.7, 120, 120, false, [[20, 24, 2], [68, 24, 3], [20, 66, 4]]],
  [3.1, 104, 78, true, [[40, 26, 5]]],
  [4.5, 126, 62, false, []],
];

export function FlatNight({ story, now, highBeams, aspect }: { story: Story; now: Frame; highBeams: boolean; aspect: number }) {
  const narrow = aspect < 1.5;
  const step = narrow ? 118 : 176;
  const x = (metres: number) => ((metres - FIRST) / GAP) * step;
  const { dawn } = now;
  const car = mix(x(now.distance), 5 * step + (narrow ? 96 : 128), dawn);
  // The view follows the car at night and pulls back in the morning to show the whole road.
  const width = mix(narrow ? 430 : 760, 5 * step + (narrow ? 270 : 330), dawn);
  const height = width / aspect;
  const left = mix(car - width * (narrow ? 0.36 : 0.44), 2.5 * step - width / 2 + (narrow ? 26 : 34), dawn);
  const top = -height * mix(0.74, narrow ? 0.76 : 0.72, dawn);
  return (
    <svg viewBox={`${left} ${top} ${width} ${height}`} className="absolute inset-0 size-full" aria-hidden>
      {dawn < 1 && <g opacity={1 - dawn} fill="var(--on-dark-soft)">{Array.from({ length: 90 }, (_, i) => <circle key={i} cx={left + ((i * 0.618) % 1) * width} cy={top + ((i * 0.377) % 1) * height * 0.62} r={i % 5 ? 1 : 1.7} />)}</g>}
      <circle cx={left + width * 0.62} cy={mix(60, top + height * 0.24, dawn)} r={width * 0.036} fill="var(--bus-yellow)" />
      {HOUSES.map(([at, w, h, roof, panes]) => (
        <g key={at} transform={`translate(${at * step} ${-h})`} fill={dawn > 0.5 ? "var(--on-dark-soft)" : "var(--asphalt-2)"}>
          <path d={roof ? `M0 ${h} V0 L${w / 2} -34 L${w} 0 V${h} Z` : `M0 ${h} V0 H${w} V${h} Z`} />
          {panes.map(([px, py, k]) => <rect key={k} x={px} y={py} width="22" height="22" fill={dawn < 0.4 && k >= 6 - now.awake ? "var(--bus-yellow)" : "var(--asphalt)"} />)}
        </g>
      ))}
      <rect x={left - 5} y="0" width={width + 10} height={height} fill={groundAt(dawn)} />
      <rect x={left - 5} y="8" width={width + 10} height="58" fill="var(--asphalt-3)" />
      <path d={`M${Math.floor(left / 48) * 48} 38 H${left + width}`} stroke="var(--bus-yellow)" strokeWidth="3" strokeDasharray="26 22" />
      {dawn < 0.6 && <path d={`M${car + 58} 22 L${car + (highBeams ? 520 : 330)} ${highBeams ? -150 : -84} V60 L${car + 58} 34 Z`} fill="var(--bus-yellow-tint)" opacity={0.16 * (1 - dawn / 0.6)} />}
      {story.signs.map((s, i) => {
        const plate = Math.max(dawn, highBeams && s.points < 2 ? now.light[i] : 0);
        return (
          <g key={s.id} transform={`translate(${x(s.at) - SIZE / 2} ${-SIZE - 62})`}>
            <rect x={SIZE / 2 - 3} y={SIZE - 20} width="6" height="92" fill="var(--lane-gray)" />
            {/* A sign with no light on it is only a dark shape against the stars. */}
            <g transform={`scale(${SIZE / 120})`} opacity={1 - now.light[i]} fill="var(--sign-unlit)">{SHAPE[s.id] === "octagon" ? <path d="M39 9 H81 L111 39 V81 L81 111 H39 L9 81 V39 Z" /> : SHAPE[s.id] === "diamond" ? <path d="M60 4 L116 60 L60 116 L4 60 Z" /> : <rect x="6" y="26" width="108" height="68" rx="9" />}</g>
            <g opacity={now.light[i]}><Sign shape={SHAPE[s.id]} lines={[s.sign]} color={s.id === "help" ? "blue" : "green"} size={SIZE} /></g>
            <g opacity={plate} transform={`translate(${SIZE / 2 - 42} ${SIZE - 4})`}>
              <rect width="84" height="30" rx="3" fill={PLATE_FILL[s.points]} stroke="var(--white-sign)" strokeWidth="2" />
              <text x="42" y="21.5" textAnchor="middle" fontSize="18" fontWeight="900" className="font-display" fill="var(--white-sign)">{PLATE[s.points]}</text>
            </g>
          </g>
        );
      })}
      <g transform={`translate(${car - 58} 2)`}>
        <path d="M4 40 V25 q0 -5 6 -6 l18 -2 l17 -17 h30 l20 17 l14 3 q7 2 7 8 v12 Z" fill="var(--bus-yellow)" stroke="var(--asphalt)" strokeWidth="2" />
        <path d="M34 17 l13 -13 h12 v13 Z M64 17 v-13 h9 l15 13 Z" fill="var(--asphalt)" /><rect x="42" y="-10" width="34" height="9" fill="var(--white-sign)" stroke="var(--asphalt)" strokeWidth="1.5" />
        {[30, 90].map((cx) => <g key={cx}><circle cx={cx} cy="41" r="10" fill="var(--asphalt)" /><circle cx={cx} cy="41" r="4.5" fill="var(--on-dark-soft)" /></g>)}
        <rect x="112" y="26" width="5" height="7" fill="var(--bus-yellow-tint)" /><rect x="3" y="26" width="4" height="8" fill="var(--stop-red)" />
      </g>
    </svg>
  );
}
