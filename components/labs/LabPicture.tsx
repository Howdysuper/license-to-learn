// components/labs/LabPicture.tsx: one small drawing per lab for the Test Track list. Each shows what you will do there,
// not what you will find out. Decoration for people who can see it; the words next to it say the same thing.
import type { LabId } from "@/lib/progress/model";

const ink = "var(--asphalt)", white = "var(--white-sign)", yellow = "var(--bus-yellow)", red = "var(--stop-red)", green = "var(--guide-green)", blue = "var(--route-blue)", gray = "var(--lane-gray)";
const S = { stroke: ink, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const T = ({ x, y, children, size = 15, fill = ink }: { x: number; y: number; children: React.ReactNode; size?: number; fill?: string }) => (
  <text x={x} y={y} fontSize={size} fill={fill} textAnchor="middle" fontWeight={900} className="font-display">{children}</text>
);

/** A handwritten 7 on a 9 by 8 grid; the last cell is the dot you add. */
const SEVEN = [[2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [6, 2], [5, 3], [5, 4], [4, 5], [4, 6]];

const ART: Record<LabId, React.ReactNode> = {
  "teach-a-machine": (
    <>
      {[[38, "circle"], [100, "square"], [162, "triangle"]].map(([x, name], i) => (
        <g key={name}>
          <rect x={(x as number) - 26} y="14" width="52" height="58" rx="5" fill={white} {...S} />
          {i === 0 ? <circle cx={x as number} cy="43" r="15" fill={blue} /> : i === 1 ? <rect x={(x as number) - 14} y="29" width="28" height="28" fill={blue} /> : <path d={`M${x} 27 l17 30 h-34 Z`} fill={blue} />}
          <rect x={(x as number) - 28} y="80" width="56" height="24" rx="4" fill={yellow} {...S} strokeWidth="2.5" /><T x={x as number} y={97} size={13}>{name}</T>
        </g>
      ))}
    </>
  ),
  "break-the-model": (
    <>
      <rect x="22" y="12" width="104" height="94" rx="5" fill={ink} />
      {SEVEN.map(([x, y]) => <rect key={`${x}${y}`} x={27 + x * 10.5} y={16 + y * 10.5} width="10.5" height="10.5" fill={white} />)}
      <circle cx="35" cy="96" r="6" fill={yellow} /><path d="M58 122 L42 103 m0 9 v-9 h9" fill="none" {...S} transform="translate(2 -4)" />
      <path d="M136 59 h18 m-7 -7 l7 7 l-7 7" fill="none" {...S} /><T x={178} y={72} size={40}>?</T>
    </>
  ),
  "next-word": (
    <>
      {[[22, 6], [60, 30], [97, 12]].map(([y, w]) => <path key={y} d={`M46 60 C82 60 76 ${y} 116 ${y}`} fill="none" stroke={ink} strokeWidth={w} />)}
      <rect x="0" y="36" width="50" height="48" fill={ink} /><path d="M4 60 h40" stroke={yellow} strokeWidth="3" strokeDasharray="9 7" />
      {[[22, "off"], [60, "green"], [97, "red"]].map(([y, w]) => <g key={w}><rect x="116" y={(y as number) - 15} width="72" height="30" rx="5" fill={green} {...S} strokeWidth="2.5" /><T x={152} y={(y as number) + 5} fill={white}>{w}</T></g>)}
    </>
  ),
  "spot-the-fake": (
    <>
      <rect x="20" y="12" width="88" height="96" rx="6" fill={white} {...S} /><circle cx="35" cy="27" r="7" fill={gray} /><path d="M48 27 h42" {...S} />
      <rect x="29" y="42" width="70" height="42" fill="var(--route-blue-tint)" /><path d="M29 84 l22 -26 l16 17 l11 -10 l21 19 Z" fill={green} /><circle cx="85" cy="53" r="6" fill={yellow} /><path d="M30 96 h52" {...S} />
      <rect x="124" y="24" width="62" height="30" rx="5" fill={green} {...S} strokeWidth="2.5" /><T x={155} y={45} fill={white}>Real?</T>
      <rect x="124" y="68" width="62" height="30" rx="5" fill={yellow} {...S} strokeWidth="2.5" /><T x={155} y={89}>Made?</T>
    </>
  ),
  "prompt-gym": (
    <>
      <rect x="14" y="14" width="172" height="40" rx="6" fill={white} {...S} /><T x={100} y={40} size={16}>write my essay</T><path d="M30 35 h140" stroke={red} strokeWidth="4" strokeLinecap="round" />
      {["C", "R", "A", "F", "T"].map((c, i) => <g key={c}><rect x={16 + i * 34.5} y="70" width="30" height="34" rx="4" fill={i < 3 ? green : white} {...S} strokeWidth="2.5" /><T x={31 + i * 34.5} y={94} size={19} fill={i < 3 ? white : gray}>{c}</T></g>)}
    </>
  ),
  "bias-lab": (
    <>
      <path d="M16 104 H184" {...S} />
      <rect x="34" y={104 - 63 * 1.35} width="46" height={63 * 1.35} fill={blue} /><T x={57} y={98} fill={white}>63%</T>
      <rect x="98" y={104 - 26 * 1.35} width="46" height={26 * 1.35} fill={yellow} /><T x={121} y={98}>26%</T>
      <path d="M156 20 h10 v48 h-10" fill="none" stroke={red} strokeWidth="4" /><T x={180} y={52} size={24} fill={red}>?</T>
    </>
  ),
};

export function LabPicture({ id }: { id: LabId }) {
  return <svg viewBox="0 0 200 120" className="w-full rounded-md bg-paper-2" aria-hidden>{ART[id]}</svg>;
}
