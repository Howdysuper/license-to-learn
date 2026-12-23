// components/lesson/Diagram.tsx: one drawing per lesson where a picture explains more than the text, in the site's
// road-sign style. Each has a caption and a text description, and every number comes from the lesson or the lab.
import Link from "next/link";
import type { Lesson } from "@/content/types";

type Id = NonNullable<Lesson["diagram"]>;

const ink = "var(--asphalt)";
const white = "var(--white-sign)";
const yellow = "var(--bus-yellow)";
const red = "var(--stop-red)";
const green = "var(--guide-green)";
const blue = "var(--route-blue)";
const S = { stroke: ink, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

function T({ x, y, children, size = 17, fill = ink, anchor = "middle", weight = 800 }: { x: number; y: number; children: React.ReactNode; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; weight?: number }) {
  return <text x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor} fontWeight={weight} className="font-display">{children}</text>;
}
function Octagon({ x, y, r = 40, children }: { x: number; y: number; r?: number; children?: React.ReactNode }) {
  const p = Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + (i * Math.PI) / 4; return `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r).toFixed(1)}`; }).join(" ");
  return <g><polygon points={p} fill={red} {...S} /><T x={x} y={y + r * 0.16} size={r * 0.46} fill={white}>STOP</T>{children}</g>;
}
const Mark = ({ x, y, ok }: { x: number; y: number; ok: boolean }) => (
  <g><circle cx={x} cy={y} r="14" fill={ok ? green : white} stroke={ok ? green : red} strokeWidth="3" /><path d={ok ? `M${x - 6} ${y} l4 5 l8 -10` : `M${x - 5} ${y - 5} l10 10 M${x + 5} ${y - 5} l-10 10`} fill="none" stroke={ok ? white : red} strokeWidth="3.5" strokeLinecap="round" /></g>
);

/** Next-word odds for "The light turned", the same numbers Lesson 1.5 quotes. tests/labs.test.ts checks them. */
const FORK = [
  { word: "green", pct: 38, y: 44, color: green },
  { word: "red", pct: 25, y: 128, color: red },
  { word: "yellow", pct: 19, y: 204, color: yellow },
  { word: "blue", pct: 6, y: 268, color: blue },
];
/** Pixels of road for each percent. Every road uses the same number, so green really is about six times as wide as blue. */
const ROAD = 1.5;

const DIAGRAMS: Record<Id, { h: number; title: string; desc: string; caption: string; more?: { href: string; label: string }; art: React.ReactNode }> = {
  variety: {
    h: 330,
    title: "What the model studied and what it met",
    desc: "Top row: three identical, clean stop signs in daylight, labeled what it studied. Bottom row: a tilted sign it still reads, then a snow-covered sign and a sign at night that it gets wrong, labeled what it met.",
    caption: "Three copies of one sunny photo teach one sunny lesson. Snow and dark were never in the data, so the model has no idea what to do with them.",
    art: (
      <>
        <T x={16} y={28} anchor="start">What it studied</T>
        {[85, 240, 395].map((x) => <g key={x}><rect x={x - 66} y="42" width="132" height="104" rx="8" fill="var(--route-blue-tint)" {...S} /><circle cx={x + 48} cy="60" r="9" fill={yellow} /><Octagon x={x} y={94} /></g>)}
        <T x={16} y={186} anchor="start">What it met</T>
        <g><rect x="19" y="200" width="132" height="104" rx="8" fill="var(--route-blue-tint)" {...S} /><g transform="rotate(-14 85 252)"><Octagon x={85} y={252} /></g></g>
        <g><rect x="174" y="200" width="132" height="104" rx="8" fill="#dfe6ee" {...S} /><Octagon x={240} y={252}><path d="M200 240 q8 -32 40 -30 q34 0 41 32 q-10 12 -20 2 q-8 14 -20 3 q-12 12 -22 0 q-10 10 -19 -7 Z" fill={white} stroke={ink} strokeWidth="2" /></Octagon>{[[186, 214], [296, 222], [190, 284], [290, 290], [212, 294]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3" fill={white} stroke={ink} strokeWidth="1" />)}</g>
        <g><rect x="329" y="200" width="132" height="104" rx="8" fill={ink} {...S} /><g opacity="0.3"><Octagon x={395} y={252} /></g><path d="M446 210 a11 11 0 1 0 6 18 a9 9 0 1 1 -6 -18" fill={yellow} /></g>
        <Mark x={151} y={304} ok /><Mark x={306} y={304} ok={false} /><Mark x={461} y={304} ok={false} />
      </>
    ),
  },
  layers: {
    h: 300,
    title: "How layers build a sign out of lines",
    desc: "Four steps from left to right. The first layer finds edges: separate slanted and flat lines. The middle layer joins them into corners. The last layer joins corners into a whole triangle, and the output says yield sign.",
    caption: "No one told the network to look for corners. It found that corners help, because using them made the loss smaller.",
    art: (
      <>
        {[[62, "Edges"], [182, "Corners"], [302, "Whole shape"], [422, "Answer"]].map(([x, t], i) => <g key={t}><T x={x as number} y={34}>{t}</T><T x={x as number} y={282} size={14} weight={600}>{["first layer", "middle layers", "last layer", "output"][i]}</T>{i < 3 && <path d={`M${(x as number) + 52} 152 h16 m-7 -7 l7 7 l-7 7`} fill="none" {...S} />}</g>)}
        <g fill="none" stroke={blue} strokeWidth="7" strokeLinecap="round"><path d="M36 78 h44 M34 108 l18 32 M92 108 l-18 32 M52 166 h40 M34 192 l18 32 M92 200 l-18 32" /></g>
        <g fill="none" stroke={blue} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"><path d="M176 116 l-22 -38 h38" /><path d="M194 150 l20 -36 h-38" transform="translate(0 20)" /><path d="M164 196 l19 36 l19 -36" /></g>
        <path d="M250 104 H354 L302 196 Z" fill={white} stroke={red} strokeWidth="13" strokeLinejoin="round" />
        <rect x="376" y="118" width="92" height="66" rx="8" fill={green} {...S} /><T x={422} y={147} fill={white}>YIELD</T><T x={422} y={169} size={15} fill={white}>sign</T>
      </>
    ),
  },
  fork: {
    h: 310,
    title: "Next-word odds as a fork in the road",
    desc: `The words "The light turned" sit on a road that splits into four. The width of each road shows its odds: ${FORK.map((f) => `${f.word} ${f.pct} percent`).join(", ")}.`,
    caption: "Wider road, better odds. Low temperature always takes the widest one. High temperature sometimes takes the narrow one. No sign anywhere says which road is true.",
    more: { href: "/test-track/next-word/", label: "Drive it in Lab L3" },
    art: (
      <>
        {[...FORK].reverse().map((f) => <path key={f.word} d={`M150 156 C230 156 220 ${f.y} 306 ${f.y} H340`} fill="none" stroke={ink} strokeWidth={f.pct * ROAD} />)}
        <rect x="0" y="128" width="160" height="56" fill={ink} />
        {FORK.map((f) => <path key={f.word} d={`M150 156 C230 156 220 ${f.y} 306 ${f.y} H340`} fill="none" stroke={yellow} strokeWidth={f.pct > 10 ? 2.5 : 1.5} strokeDasharray="10 9" />)}
        <rect x="10" y="134" width="138" height="44" rx="6" fill={green} stroke={white} strokeWidth="2.5" /><T x={79} y={162} fill={white} size={16}>The light turned</T>
        {FORK.map((f) => <g key={f.word}><rect x="344" y={f.y - 21} width="126" height="42" rx="6" fill={f.color} {...S} /><T x={356} y={f.y + 6} anchor="start" fill={f.word === "yellow" ? ink : white}>{f.word}</T><T x={460} y={f.y + 6} anchor="end" fill={f.word === "yellow" ? ink : white}>{f.pct}%</T></g>)}
      </>
    ),
  },
  roundabout: {
    h: 400,
    title: "The think-first loop as a roundabout",
    desc: "A roundabout with four stops in order: 1 think, 2 attempt, 3 ask, 4 check, then back to 1. The road for AI joins only at stop 3, ask.",
    caption: "AI has one way in, and it comes after your own attempt. If you can't explain the answer at stop 4, go around again.",
    art: (
      <>
        <path d="M428 318 H262" stroke={ink} strokeWidth="46" /><path d="M428 318 H280" stroke={yellow} strokeWidth="3" strokeDasharray="12 10" />
        <circle cx="222" cy="200" r="118" fill="none" stroke={ink} strokeWidth="54" /><circle cx="222" cy="200" r="118" fill="none" stroke={yellow} strokeWidth="3" strokeDasharray="14 11" />
        <circle cx="222" cy="200" r="60" fill="var(--guide-green-tint)" {...S} /><T x={222} y={196} size={18}>Your</T><T x={222} y={218} size={18}>thinking</T>
        {[[222, 82, "1", "Think"], [104, 200, "2", "Attempt"], [222, 318, "3", "Ask"], [340, 200, "4", "Check"]].map(([x, y, n, t]) => <g key={t}><rect x={(x as number) - 54} y={(y as number) - 25} width="108" height="50" rx="7" fill={t === "Ask" ? yellow : white} {...S} /><T x={x as number} y={(y as number) + 7} size={18}>{n}. {t}</T></g>)}
        {[[134, 112, 135], [134, 288, 45], [310, 288, -45], [310, 112, -135]].map(([x, y, r]) => <path key={r} d="M-9 -8 L9 0 L-9 8 Z" fill={white} transform={`translate(${x} ${y}) rotate(${r})`} />)}
        <rect x="386" y="293" width="84" height="50" rx="7" fill={blue} {...S} /><T x={428} y={324} fill={white} size={18}>AI</T>
        <T x={428} y={368} size={14} weight={600}>one way in</T>
      </>
    ),
  },
  detour: {
    h: 330,
    title: "How a proxy gets around a deleted column",
    desc: "The straight road from group to decision is closed with a sign that says column deleted. A detour runs from group through zip code to the same decision.",
    caption: "Deleting the column closes one road. Zip code is the detour, and the old unfairness still arrives.",
    art: (
      <>
        <path d="M70 90 H410" stroke={ink} strokeWidth="44" /><path d="M96 90 H384" stroke={yellow} strokeWidth="3" strokeDasharray="12 10" />
        <path d="M70 90 V238 H410 V90" fill="none" stroke={ink} strokeWidth="44" strokeLinejoin="round" /><path d="M70 122 V238 H410 V122" fill="none" stroke={yellow} strokeWidth="3" strokeDasharray="12 10" strokeLinejoin="round" />
        <g><rect x="176" y="62" width="128" height="56" rx="5" fill={white} {...S} /><T x={240} y={86} size={16}>ROAD CLOSED</T><T x={240} y={106} size={13} weight={600}>column deleted</T><path d="M176 126 h128" stroke={red} strokeWidth="9" /><path d="M176 126 h128" stroke={white} strokeWidth="9" strokeDasharray="13 13" /></g>
        <rect x="14" y="64" width="112" height="52" rx="7" fill={blue} {...S} /><T x={70} y={96} fill={white}>Group</T>
        <rect x="350" y="64" width="120" height="52" rx="7" fill={red} {...S} /><T x={410} y={96} fill={white}>Decision</T>
        <g><rect x="160" y="206" width="160" height="64" rx="7" fill="#e87722" {...S} /><T x={240} y={233}>DETOUR</T><T x={240} y={256} size={16}>Zip code</T></g>
        <T x={240} y={312} size={14} weight={600}>Other detours: school, clubs, spending</T>
      </>
    ),
  },
  trace: {
    h: 330,
    title: "Tracing a photo back to where it started",
    desc: "A road runs back in time from the post on your screen, posted 14 minutes ago with the words happening now, through a repost last week, to the first copy in 2019 from a different city.",
    caption: "The pixels are the same at every stop. Only the trip back tells you that the caption is false.",
    art: (
      <>
        <path d="M400 70 C400 160 80 90 80 176 C80 262 240 226 400 262" fill="none" stroke={ink} strokeWidth="40" strokeLinecap="round" /><path d="M400 70 C400 160 80 90 80 176 C80 262 240 226 400 262" fill="none" stroke={yellow} strokeWidth="3" strokeDasharray="12 10" />
        {[[326, 22, "On your screen", "\"Happening NOW\""], [14, 134, "Last week", "a repost"], [320, 222, "First copy: 2019", "a different city"]].map(([x, y, a, b], i) => <g key={a}><rect x={x as number} y={y as number} width="150" height="86" rx="7" fill={i === 2 ? green : white} {...S} />
          <g transform={`translate(${(x as number) + 47} ${(y as number) + 8})`}><rect width="56" height="30" fill="var(--route-blue-tint)" stroke={ink} strokeWidth="2" /><path d="M8 18 L28 6 L48 18 Z" fill="var(--paper-3)" stroke={ink} strokeWidth="1.5" /><path d="M1 20 q9 -5 18 0 t18 0 t18 0 V29 H1 Z" fill={blue} /></g>
          <T x={(x as number) + 75} y={(y as number) + 57} size={14.5} fill={i === 2 ? white : ink}>{a}</T><T x={(x as number) + 75} y={(y as number) + 75} size={13} weight={600} fill={i === 2 ? white : ink}>{b}</T></g>)}
        <T x={150} y={56} size={16}>Search the image</T><path d="M150 68 v26 m-7 -8 l7 8 l7 -8" fill="none" {...S} />
      </>
    ),
  },
};

export function Diagram({ id }: { id: Id }) {
  const d = DIAGRAMS[id];
  return (
    <figure className="measure mt-10">
      <svg viewBox={`0 0 480 ${d.h}`} role="img" aria-labelledby={`dg-${id}-t dg-${id}-d`} className="w-full rounded-lg border-2 border-ink bg-paper-2">
        <title id={`dg-${id}-t`}>{d.title}</title>
        <desc id={`dg-${id}-d`}>{d.desc}</desc>
        {d.art}
      </svg>
      <figcaption className="mt-3 text-lg">{d.caption}{d.more && <> <Link href={d.more.href}>{d.more.label}</Link></>}</figcaption>
    </figure>
  );
}
