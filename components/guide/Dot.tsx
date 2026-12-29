"use client";
// An articulated felt driving instructor. Every instance gets its own paint IDs.
import { useId } from "react";
import type { Mood } from "@/content/dot";

export function Dot({ mood = "rest", talking = false, face, className = "" }: { mood?: Mood; talking?: boolean; face?: boolean; className?: string }) {
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const fill = (part: string) => `url(#w${uid}${part})`;
  const colors = { skin: ["#ffdab0", "#eb976d", "#b65b43"], hair: ["#745044", "#452c30", "#261b24"], hat: ["#4bc099", "#138365", "#084838"], boot: ["#496484", "#233853", "#121b32"], vest: ["#fff199", "#ffc641", "#e58b19"], glove: ["#fffdf6", "#fff2d6", "#dfbc9c"] };
  return <svg aria-hidden viewBox={face ? "30 15 142 142" : "0 0 226 260"} className={"plush " + className} data-mood={mood} data-speaking={talking || undefined}>
    <defs>{Object.entries(colors).map(([part, c]) => <radialGradient key={part} id={"w" + uid + part} cx="37%" cy="25%" r="78%">
      <stop stopColor={c[0]} /><stop offset=".65" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} />
    </radialGradient>)}</defs>
    {!face && <ellipse className="plush-shadow" cx="102" cy="247" rx="53" ry="7" fill="#111827" opacity=".22" />}
    <g className={face ? "" : "plush-float"} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" stroke="#281d28">
      {!face && <>
        {[70,130].map((x,i)=><g className="wendy-boots" key={x} transform={`rotate(${i ? -14 : 14} ${x} 210)`}><rect x={x-19} y="178" width="38" height="51" rx="17" fill={fill("boot")} /><ellipse cx={x} cy="221" rx="22" ry="14" fill={fill("glove")} /><path d={`M${x-16} 226h32`} stroke="#b9987c" strokeDasharray="2 4" /></g>)}
        <path d="M72 148Q40 139 32 181L55 188L79 167" fill={fill("boot")} />
        <circle cx="41" cy="183" r="15" fill={fill("glove")} />
        <path d="M57 158Q60 127 101 127Q143 127 145 158L152 190Q153 214 101 214T50 190Z" fill={fill("vest")} />
        <path d="M68 146L80 199M131 146L121 199M56 188Q100 200 146 188" stroke="#fff9d9" strokeWidth="10" fill="none" />
        <path d="M100 153V212" stroke="#b47116" strokeDasharray="3 4" />
        <rect x="77" y="158" width="48" height="20" rx="6" fill="#fcfff4" strokeWidth="1.5" />
        <text className="name-patch" x="101" y="172" fill="#182539" textAnchor="middle" fontFamily="sans-serif" fontWeight="900" fontSize="10" stroke="none">WENDY</text>
        <g transform="rotate(-16 47 176)"><rect x="26" y="155" width="39" height="49" rx="5" fill="#5d4038" /><rect x="30" y="159" width="31" height="40" rx="3" fill="#fffdf3" stroke="none"/><rect x="38" y="152" width="15" height="9" rx="3" fill="#c5d7d2"/><path d="M36 177l6 6 12-14" fill="none" stroke="#087554" strokeWidth="4" /></g>
      </>}
      <g className="plush-head">
        <ellipse cx="100" cy="88" rx="74" ry="63" fill={fill("hair")} />
        {[28,172].map(x=><g key={x}><circle cx={x} cy="111" r="22" fill={fill("hair")} /><circle cx={x} cy="131" r="16" fill={fill("hair")} /></g>)}
        <path d="M37 99Q36 49 101 48Q166 47 165 100Q170 150 103 154Q32 152 37 99" fill={fill("skin")} />
        <path d="M44 107Q41 142 100 147T158 107" fill="none" stroke="#cb7656" strokeWidth="1.6" strokeDasharray="2 5" />
        <g fill={fill("hair")} stroke="none"><ellipse cx="49" cy="77" rx="13" ry="24" transform="rotate(33 49 77)"/><ellipse cx="152" cy="77" rx="12" ry="22" transform="rotate(-32 152 77)"/></g>
        {[72,130].map((x,i)=><g key={x}>
          <ellipse cx={x+(i?11:-11)} cy="121" rx="12" ry="6" fill="#ec7274" stroke="none" opacity=".75" />
          <path d={`M${x-8} 87q8 -6 16 -1`} fill="none" stroke="#633831" strokeWidth="3.5" />
          <g className="plush-eye"><ellipse cx={x} cy="104" rx="10" ry="12" fill="#302129"/><circle cx={x-3} cy="100" r="3.7" fill="white" stroke="none"/><circle cx={x+4} cy="108" r="1.7" fill="#ffcbb7" stroke="none"/></g>
        </g>)}
        <ellipse cx="101" cy="116" rx="4" ry="2.5" fill="#cc7958" stroke="none" />
        <path className="plush-smile" d="M90 125Q101 138 112 125" strokeWidth="3.8" fill="none" />
        <g className="plush-mouth"><path d="M89 125Q101 128 113 125Q112 141 101 141Q90 141 89 125" fill="#57233a"/><path d="M94 136Q101 130 108 136Q101 143 94 136" fill="#ff8981" stroke="none"/></g>
        <circle cx="98" cy="15" r="8" fill={fill("vest")} />
        <path d="M31 68Q33 14 98 14Q164 14 171 70Q110 49 31 68" fill={fill("hat")} />
        <path d="M80 19Q59 27 58 61M120 19Q141 28 144 62" stroke="#86d8b0" strokeWidth="1.7" strokeDasharray="3 4" fill="none" />
        <path d="M34 65Q114 44 174 64Q204 81 170 79Q97 63 34 75Z" fill={fill("hat")} />
        <rect x="89" y="29" width="23" height="23" rx="5" transform="rotate(45 100 40)" fill={fill("vest")} />
        <path d="M94 46L100 33L107 46M100 41v5" fill="none" strokeWidth="3" />
      </g>
      {!face && <g className="plush-arm"><path d="M139 164Q162 189 186 161" strokeWidth="29" fill="none"/><path d="M139 164Q162 189 186 161" stroke="#2f4b6c" strokeWidth="24" fill="none"/><path d="M171 158L188 178" stroke="#ffd257" strokeWidth="8" />
        {mood === "point" ? <path d="M181 163Q174 145 188 140Q192 138 198 142L215 132Q225 130 222 141L207 151Q217 165 201 174Q189 177 181 163" fill={fill("glove")} /> : <path d="M180 165Q165 155 170 149Q173 146 180 150Q177 127 193 128Q208 129 208 148Q213 167 194 172Z" fill={fill("glove")} />}
      </g>}
    </g>
  </svg>;
}
