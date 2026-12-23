// components/labs/PostArt.tsx: a small drawing for each post in Lab L4, in the site's sign colors.
// They are drawings on purpose: the lab never shows a real post, a real person or an unlabeled AI image.
import type { Post } from "@/content/posts";

const ink = "var(--asphalt)";
const line = { stroke: ink, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const Person = ({ x, y, s = 1, fill = "var(--route-blue)" }: { x: number; y: number; s?: number; fill?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...line}>
    <path d="M-16 40 C-16 18 16 18 16 40 Z" fill={fill} />
    <circle cy="6" r="11" fill="var(--paper-3)" />
  </g>
);
const Play = () => (
  <g aria-hidden>
    <circle cx="160" cy="75" r="20" fill="var(--white-sign)" opacity="0.92" />
    <path d="M154 64 L172 75 L154 86 Z" fill={ink} />
  </g>
);
const Skyline = ({ y = 110 }: { y?: number }) => <path d={`M0 ${y} V${y - 40} H30 V${y - 62} H58 V${y - 30} H92 V${y - 74} H124 V${y - 44} H170 V${y - 66} H200 V${y - 36} H240 V${y - 58} H272 V${y - 28} H320 V${y} Z`} fill="var(--lane-gray)" />;

const ART: Record<Post["id"], React.ReactNode> = {
  flood: (<>
    <path d="M70 52 L160 14 L250 52 Z" fill="var(--paper-3)" {...line} />
    {[90, 130, 170, 210].map((x) => <rect key={x} x={x} y="52" width="16" height="50" fill="var(--paper-2)" {...line} />)}
    <path d="M0 92 q20 -10 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V150 H0 Z" fill="var(--route-blue)" {...line} />
  </>),
  dog: (<>
    <path d="M110 150 C104 96 122 62 160 62 C198 62 216 96 210 150 Z" fill="var(--bus-yellow)" {...line} />
    <path d="M124 72 C104 74 102 104 116 114 M196 72 C216 74 218 104 204 114" fill="var(--bus-yellow)" {...line} />
    <path d="M110 52 L160 32 L210 52 L160 72 Z" fill={ink} /><path d="M196 56 V82" {...line} />
    <circle cx="146" cy="92" r="4" fill={ink} /><circle cx="174" cy="92" r="4" fill={ink} /><ellipse cx="160" cy="106" rx="8" ry="6" fill={ink} />
    <rect x="126" y="118" width="68" height="15" rx="7" fill="var(--white-sign)" {...line} />
  </>),
  singer: (<><rect width="320" height="150" fill="var(--asphalt-2)" /><path d="M0 0 L120 150 H200 L320 0 Z" fill="var(--asphalt-3)" /><Person x={160} y={64} s={2} fill="var(--stop-red)" /><path d="M208 150 V98 M208 98 l-12 -12" stroke="var(--white-sign)" strokeWidth="4" /><Play /></>),
  spider: (<>
    {[-1, 1].map((k) => [0, 1, 2, 3].map((i) => <path key={`${k}${i}`} d={`M160 88 q${k * 46} ${-46 + i * 22} ${k * 82} ${-6 + i * 20}`} fill="none" {...line} strokeWidth={6} />))}
    <ellipse cx="160" cy="92" rx="46" ry="38" fill="var(--route-blue)" {...line} />
    {[[140, 82, 14], [180, 82, 14], [116, 74, 7], [204, 74, 7]].map(([x, y, r]) => <g key={x}><circle cx={x} cy={y} r={r} fill={ink} /><circle cx={x - r / 3} cy={y - r / 3} r={r / 4} fill="var(--white-sign)" /></g>)}
  </>),
  voice: (<>{Array.from({ length: 34 }, (_, i) => { const h = 12 + Math.abs(Math.sin(i * 1.7) * 52 + Math.sin(i * 0.6) * 30); return <rect key={i} x={24 + i * 8} y={75 - h / 2} width="4.5" height={h} rx="2" fill={i < 12 ? "var(--stop-red)" : ink} />; })}</>),
  headline: (<><rect x="60" y="14" width="200" height="136" fill="var(--white-sign)" {...line} /><rect x="74" y="26" width="70" height="9" fill="var(--stop-red)" />{[46, 60].map((y) => <rect key={y} x="74" y={y} width={y === 46 ? 168 : 120} height="9" fill={ink} />)}<g {...line}><rect x="74" y="82" width="64" height="42" fill="#7a4a2b" /><path d="M95 82 V124 M117 82 V124 M74 103 H138" /></g>{[84, 96, 108, 120].map((y) => <rect key={y} x="150" y={y} width="92" height="4" fill="var(--lane-gray)" />)}</>),
  beam: (<><rect width="320" height="150" fill="#d9d9d6" /><g opacity="0.45"><Skyline y={150} /></g><g filter="grayscale(1)">{[56, 98, 140, 182, 224, 266].map((x) => <Person key={x} x={x} y={38} s={0.9} fill="#777" />)}</g><rect x="14" y="74" width="292" height="16" fill="#4b4b4b" {...line} /></>),
  coach: (<><rect width="320" height="150" fill="var(--guide-green)" /><path d="M0 118 H320" stroke="var(--white-sign)" strokeWidth="4" /><Person x={86} y={52} s={1.7} fill="var(--stop-red)" /><path d="M116 60 l26 -12 M118 70 h28 M116 80 l26 12" {...line} stroke="var(--white-sign)" />{[220, 254, 288].map((x) => <Person key={x} x={x} y={74} s={1.1} fill="var(--bus-yellow)" />)}<Play /></>),
  moon: (<><rect width="320" height="150" fill="var(--asphalt)" />{[[30, 24], [92, 44], [148, 16], [206, 38], [282, 22]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" fill="var(--white-sign)" />)}<circle cx="262" cy="52" r="19" fill="var(--route-blue)" /><path d="M0 150 V118 Q160 88 320 118 V150 Z" fill="var(--lane-gray)" /><Person x={128} y={62} s={1.35} fill={ink} /><g><Person x={190} y={62} s={1.35} fill="var(--white-sign)" /><circle cx="190" cy="70" r="18" fill="none" stroke="var(--white-sign)" strokeWidth="5" /></g><path d="M144 104 H176" stroke="var(--white-sign)" strokeWidth="7" strokeLinecap="round" /></>),
  review: (<><path d="M106 92 V74 a54 54 0 0 1 108 0 V92" fill="none" {...line} strokeWidth={9} /><rect x="92" y="78" width="28" height="48" rx="11" fill="var(--route-blue)" {...line} /><rect x="200" y="78" width="28" height="48" rx="11" fill="var(--route-blue)" {...line} />{[0, 1, 2, 3, 4].map((i) => <path key={i} transform={`translate(${128 + i * 16} 138)`} d="M0 -7 L2 -2 L7 -2 L3 1 L5 6 L0 3 L-5 6 L-3 1 L-7 -2 L-2 -2 Z" fill={i < 4 ? "var(--bus-yellow)" : "var(--paper-3)"} stroke={ink} strokeWidth="1" />)}</>),
  crowd: (<><Skyline y={84} />{Array.from({ length: 38 }, (_, i) => <Person key={i} x={8 + (i % 19) * 17} y={68 + Math.floor(i / 19) * 30 + (i % 3) * 4} s={0.72} fill={["var(--route-blue)", "var(--stop-red)", "var(--guide-green)", "var(--bus-yellow)"][i % 4]} />)}{[70, 168, 258].map((x) => <g key={x} {...line}><path d={`M${x} 88 V52`} /><rect x={x - 21} y="32" width="42" height="21" fill="var(--white-sign)" /></g>)}</>),
  robots: (<><rect x="118" y="84" width="84" height="36" rx="5" fill="var(--stop-red)" {...line} /><circle cx="136" cy="126" r="13" fill={ink} /><circle cx="184" cy="126" r="13" fill={ink} /><path d="M160 84 V52 L190 32" fill="none" {...line} strokeWidth={7} /><path d="M184 24 l14 2 l2 14" fill="none" {...line} strokeWidth={5} /><Person x={62} y={60} s={1.5} /><Person x={258} y={60} s={1.5} fill="var(--guide-green)" /><path d="M42 84 L28 56 M280 84 L294 56" {...line} strokeWidth={6} /><Play /></>),
};

export function PostArt({ id, kind }: { id: Post["id"]; kind: Post["kind"] }) {
  return (
    <figure>
      <svg viewBox="0 0 320 150" className="w-full rounded-md border-2 border-ink bg-blue-tint" role="img" aria-label={`Drawing of the ${kind.toLowerCase()}`}>{ART[id]}</svg>
      <figcaption className="mt-1 text-sm text-ink-soft">A drawing of the post, made for this lab.</figcaption>
    </figure>
  );
}
