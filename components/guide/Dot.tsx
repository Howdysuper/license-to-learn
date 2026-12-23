"use client";
// components/guide/Dot.tsx: Dot, the driving instructor. One drawing made of simple shapes. Her pose is a CSS class
// (globals.css, "Dot"), so moving from one pose to the next is just a joint turning. Her eyes follow the mouse.
import { useEffect, useRef } from "react";
import type { Mood } from "@/content/dot";
import { cx } from "@/lib/site";

const SKIN = "var(--skin)", SHADE = "var(--skin-shade)", HAIR = "var(--hair)", NAVY = "var(--route-blue)", VEST = "var(--bus-yellow)", TAPE = "var(--white-sign)", DARK = "var(--asphalt)";

/** `face` crops the drawing to her head, for the round button. */
export function Dot({ mood = "rest", talking = false, face = false, className }: { mood?: Mood; talking?: boolean; face?: boolean; className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const look = (e: PointerEvent) => {
      const el = svg.current;
      if (!el || e.pointerType !== "mouse") return;
      const box = el.getBoundingClientRect(), dx = e.clientX - (box.left + box.width * 0.45), dy = e.clientY - (box.top + box.height * 0.3), far = Math.hypot(dx, dy) || 1, reach = Math.min(1, far / 160);
      el.style.setProperty("--look-x", `${((dx / far) * reach * 3.4).toFixed(2)}px`);
      el.style.setProperty("--look-y", `${((dy / far) * reach * 2.6).toFixed(2)}px`);
    };
    window.addEventListener("pointermove", look, { passive: true });
    return () => window.removeEventListener("pointermove", look);
  }, []);

  return (
    <svg ref={svg} viewBox={face ? "60 34 140 140" : "20 14 300 366"} aria-hidden data-mood={mood} data-talking={talking || undefined} className={cx("dot overflow-visible", className)}>
      <g className="dot-breathe">
        {/* hair behind the head */}
        <g className="dot-head" fill={HAIR}>
          {[[82, 116, 24], [78, 142, 21], [92, 160, 19], [178, 116, 24], [182, 142, 21], [168, 160, 19], [130, 96, 50]].map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />)}
        </g>

        {/* body */}
        <path d="M112 148h36v34a18 14 0 0 1-36 0z" fill={SHADE} />
        <path d="M70 214c0-26 18-36 42-41l18 17 18-17c24 5 42 15 42 41l8 186H62z" fill={NAVY} />
        <path d="M112 173l18 25 18-25 6 3-17 38h-14l-17-38z" fill={TAPE} />
        <path d="M88 180l18-6 20 44v182H64l8-184c0-20 6-30 16-36z" fill={VEST} />
        <path d="M172 180l-18-6-20 44v182h62l-8-184c0-20-6-30-16-36z" fill={VEST} />
        <path d="M66 286h60v17H65zM134 286h61l1 17h-62z" fill={TAPE} />
        <path d="M66 291.500h60M134 291.500h61M66 297.500h60M134 297.500h61" stroke="var(--steel)" strokeWidth="1.500" />
        <path d="M92 178l9-3 4 111H91zM168 178l-9-3-4 111h14z" fill={TAPE} opacity="0.95" />
        <path d="M172 180c10 6 16 16 16 36l8 184h-22z" fill={DARK} opacity="0.1" />

        {/* lanyard and name card */}
        <path d="M114 176l15 60 15-60" fill="none" stroke={DARK} strokeWidth="4" strokeLinejoin="round" />
        <rect x="107" y="234" width="44" height="31" rx="4" fill={TAPE} stroke={DARK} strokeWidth="2.500" />
        <rect x="108" y="235" width="42" height="8" rx="2" fill="var(--guide-green)" />
        <text x="129" y="259.500" textAnchor="middle" fontSize="15" fontWeight="900" fill={DARK} style={{ fontFamily: "var(--font-display)" }}>DOT</text>

        {/* left arm, holding the clipboard */}
        <path d="M84 206c-14 26-20 46-17 66" fill="none" stroke={NAVY} strokeWidth="31" strokeLinecap="round" />
        <g transform="rotate(-9 96 314)">
          <rect x="62" y="272" width="68" height="88" rx="5" fill="var(--sign-brown)" />
          <rect x="67" y="280" width="58" height="75" rx="2" fill={TAPE} />
          <rect x="83" y="267" width="26" height="11" rx="3" fill="var(--steel)" />
          {[296, 312, 328].map((y, i) => <g key={y}><path d={`M75 ${y}l4 4 7-8`} fill="none" stroke={i < 2 ? "var(--guide-green)" : "var(--steel)"} strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round" /><path d={`M93 ${y}h${i === 1 ? 18 : 25}`} stroke="var(--steel)" strokeWidth="3.500" strokeLinecap="round" /></g>)}
        </g>
        <path d="M66 270c1 22 5 36 15 46" fill="none" stroke={NAVY} strokeWidth="28" strokeLinecap="round" />
        <g fill="none" stroke={SKIN} strokeLinecap="round" strokeWidth="9.500"><path d="M84 322l22-3M85 331l25-2M87 340l22 0M90 348l16 2" /></g>
        <ellipse cx="84" cy="333" rx="13" ry="15" fill={SKIN} />

        {/* head */}
        <g className="dot-head">
          <ellipse cx="87" cy="118" rx="8" ry="11" fill={SHADE} /><ellipse cx="173" cy="118" rx="8" ry="11" fill={SHADE} />
          <path d="M88 100c0-34 18-48 42-48s42 14 42 48c0 38-17 64-42 64s-42-26-42-64z" fill={SKIN} />
          <path d="M150 56c14 8 22 22 22 44 0 38-17 64-42 64 22-8 32-32 32-62 0-20-4-36-12-46z" fill={SHADE} opacity="0.45" />
          <g fill="var(--stop-red)" opacity="0.16"><ellipse cx="102" cy="132" rx="9" ry="6" /><ellipse cx="158" cy="132" rx="9" ry="6" /></g>
          <g className="dot-brows" fill="none" stroke={HAIR} strokeWidth="4.500" strokeLinecap="round"><path className="dot-brow-l" d="M101 101q9-6 18-2" /><path className="dot-brow-r" d="M141 99q9-4 18 2" /></g>
          <g className="dot-eyes">
            <ellipse cx="111" cy="115" rx="8.500" ry="9.500" fill={TAPE} /><ellipse cx="149" cy="115" rx="8.500" ry="9.500" fill={TAPE} />
            <g className="dot-pupils"><circle cx="111" cy="115.500" r="5.600" fill={DARK} /><circle cx="149" cy="115.500" r="5.600" fill={DARK} /><circle cx="113" cy="113" r="1.900" fill={TAPE} /><circle cx="151" cy="113" r="1.900" fill={TAPE} /></g>
            <path d="M101.500 111c2-7 17-8 19.500-1M139 110c2-7 17-6 19.500 1" fill="none" stroke={DARK} strokeWidth="3" strokeLinecap="round" />
          </g>
          <path d="M129 120c-3 6-5 9-1 11 2 1 4 1 6 0" fill="none" stroke={SHADE} strokeWidth="3.400" strokeLinecap="round" />
          <g className="dot-smile"><path d="M114 141q16 13 32 0" fill="none" stroke={DARK} strokeWidth="3.600" strokeLinecap="round" /></g>
          <g className="dot-mouth"><path d="M115 139h30c0 12-6 18-15 18s-15-6-15-18z" fill="var(--mouth)" /><path d="M117 139h26v3.500q-13 3-26 0z" fill={TAPE} /><path d="M121 153q9-7 18 0-4 4-9 4t-9-4z" fill="var(--stop-red)" opacity="0.8" /></g>

          {/* cap */}
          <path d="M84 88c-1-36 17-54 46-54s47 18 46 54c-14-8-30-10-46-10s-32 2-46 10z" fill="var(--guide-green)" />
          <path d="M154 41c15 8 22 24 22 47-6-3-12-6-19-7 4-14 3-28-3-40z" fill={DARK} opacity="0.16" />
          <path d="M80 91c10-15 28-21 50-21s40 6 50 21c-3 5-8 5-13 2-10-5-22-7-37-7s-27 2-37 7c-5 3-10 3-13-2z" fill="var(--guide-green-dark)" />
          <rect x="119" y="42" width="22" height="22" rx="3" transform="rotate(45 130 53)" fill={VEST} stroke={DARK} strokeWidth="2.200" />
          <path d="M123 59l7-15 7 15" fill="none" stroke={DARK} strokeWidth="3" strokeLinejoin="round" />
        </g>

        {/* right arm: the shoulder and the elbow are the two joints that move */}
        <g className="dot-arm">
          <path d="M176 208v56" stroke={NAVY} strokeWidth="31" strokeLinecap="round" />
          <g className="dot-fore">
            <path d="M176 264v44" stroke={NAVY} strokeWidth="27" strokeLinecap="round" />
            <path d="M164 316h24" stroke={VEST} strokeWidth="7" strokeLinecap="round" />
            <g className="dot-hand-open" fill="none" stroke={SKIN} strokeLinecap="round" strokeWidth="8.500">
              <path d="M167 336l-5 22M173 338l-2 26M180 338l1 25M186 336l5 20M165 330l-12 10" /><ellipse cx="176.500" cy="331" rx="9" ry="9" fill={SKIN} strokeWidth="6" />
            </g>
            <g className="dot-hand-point" fill="none" stroke={SKIN} strokeLinecap="round" strokeWidth="8.500">
              <path d="M170 336l-1 32" /><rect x="164" y="322" width="25" height="24" rx="10" fill={SKIN} stroke="none" /><path d="M178 335v10M185 334v9" stroke={SHADE} strokeWidth="2.500" />
            </g>
            <g className="dot-hand-thumb" fill="none" stroke={SKIN} strokeLinecap="round" strokeWidth="9.500">
              <path d="M184 330l19-4" /><rect x="163" y="320" width="26" height="28" rx="10" fill={SKIN} stroke="none" /><path d="M171 334h12M171 341h11" stroke={SHADE} strokeWidth="2.500" />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
