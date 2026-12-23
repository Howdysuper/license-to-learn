// components/signs/Sign.tsx: draws every badge and module icon as a real-looking U.S. road sign in SVG.
// Shape carries meaning: diamond = concept, rectangle = tool, octagon = ethics, shield = lab, pennant = streak.
import type { BadgeShape } from "@/content/types";

type Props = {
  shape: BadgeShape;
  lines: string[];
  size?: number;
  gold?: boolean;
  locked?: boolean;
  color?: "green" | "blue";
  label?: string; // accessible name; omit for decorative use
  className?: string;
};

const W = 120;

function fontFor(lines: string[], width: number, max: number) {
  const longest = Math.max(...lines.map((l) => l.length), 1);
  return Math.min(max, (width / longest) * 1.75);
}

function Lines({ lines, cx, cy, width, max, fill }: { lines: string[]; cx: number; cy: number; width: number; max: number; fill: string }) {
  const fs = fontFor(lines, width, max);
  const lh = fs * 1.05;
  const top = cy - ((lines.length - 1) * lh) / 2;
  return (
    <g fill={fill} fontFamily="var(--font-display)" fontWeight={900} fontSize={fs} textAnchor="middle" dominantBaseline="central">
      {lines.map((l, i) => (
        <text key={i} x={cx} y={top + i * lh} {...(l.length * fs * 0.62 > width ? { textLength: width, lengthAdjust: "spacingAndGlyphs" } : {})}>
          {l}
        </text>
      ))}
    </g>
  );
}

export function Sign({ shape, lines, size = 96, gold, locked, color = "green", label, className }: Props) {
  const rim = gold ? "var(--sign-gold)" : "var(--white-sign)";
  const a11y = label ? { role: "img" as const, "aria-label": label } : { "aria-hidden": true as const };
  const text = locked ? ["?"] : lines;

  let body: React.ReactNode;
  if (locked) {
    body = (
      <g>
        <SignPath shape={shape} fill="var(--paper-2)" stroke="var(--rule-strong)" dashed />
        <Lines lines={text} cx={60} cy={60} width={40} max={34} fill="var(--lane-gray)" />
      </g>
    );
  } else if (shape === "diamond") {
    body = (
      <g>
        <rect x={60 - 41} y={60 - 41} width={82} height={82} rx={8} transform="rotate(45 60 60)" fill="var(--asphalt)" />
        <rect x={60 - 37} y={60 - 37} width={74} height={74} rx={6} transform="rotate(45 60 60)" fill={gold ? "var(--sign-gold)" : "var(--bus-yellow)"} />
        <rect x={60 - 33} y={60 - 33} width={66} height={66} rx={4} transform="rotate(45 60 60)" fill="none" stroke="var(--asphalt)" strokeWidth={2.5} />
        <Lines lines={text} cx={60} cy={60} width={58} max={17} fill="var(--asphalt)" />
      </g>
    );
  } else if (shape === "rectangle") {
    const fill = color === "blue" ? "var(--route-blue)" : "var(--guide-green)";
    body = (
      <g>
        <rect x={6} y={26} width={108} height={68} rx={9} fill={fill} />
        <rect x={10} y={30} width={100} height={60} rx={6} fill="none" stroke={rim} strokeWidth={gold ? 4 : 2.5} />
        <Lines lines={text} cx={60} cy={60} width={86} max={17} fill="var(--white-sign)" />
      </g>
    );
  } else if (shape === "octagon") {
    const pts = Array.from({ length: 8 }, (_, i) => {
      const ang = (Math.PI / 8) * (2 * i + 1);
      return `${60 + 54 * Math.cos(ang)},${60 + 54 * Math.sin(ang)}`;
    }).join(" ");
    const inner = Array.from({ length: 8 }, (_, i) => {
      const ang = (Math.PI / 8) * (2 * i + 1);
      return `${60 + 48 * Math.cos(ang)},${60 + 48 * Math.sin(ang)}`;
    }).join(" ");
    body = (
      <g>
        <polygon points={pts} fill="var(--stop-red)" />
        <polygon points={inner} fill="none" stroke={rim} strokeWidth={gold ? 4.5 : 3} />
        <Lines lines={text} cx={60} cy={60} width={70} max={20} fill="var(--white-sign)" />
      </g>
    );
  } else if (shape === "shield") {
    body = (
      <g>
        <path d="M14 22 Q37 10 60 18 Q83 10 106 22 Q112 70 60 112 Q8 70 14 22 Z" fill={gold ? "var(--sign-gold)" : "var(--white-sign)"} />
        <path d="M20 26 Q40 16 60 23 Q80 16 100 26 L100 38 L20 38 Z" fill="var(--stop-red)" />
        <path d="M20 40 L100 40 Q103 72 60 104 Q17 72 20 40 Z" fill="var(--route-blue)" />
        <Lines lines={text} cx={60} cy={62} width={46} max={18} fill="var(--white-sign)" />
      </g>
    );
  } else {
    // pennant: the yellow "no passing zone" sign
    body = (
      <g>
        <polygon points="8,24 114,60 8,96" fill="var(--asphalt)" />
        <polygon points="14,31 100,60 14,89" fill={gold ? "var(--sign-gold)" : "var(--bus-yellow)"} />
        <Lines lines={text} cx={44} cy={60} width={48} max={14} fill="var(--asphalt)" />
      </g>
    );
  }

  return (
    <svg viewBox={`0 0 ${W} ${W}`} width={size} height={size} className={className} {...a11y}>
      {label ? <title>{label}</title> : null}
      {body}
    </svg>
  );
}

function SignPath({ shape, fill, stroke, dashed }: { shape: BadgeShape; fill: string; stroke: string; dashed?: boolean }) {
  const common = { fill, stroke, strokeWidth: 2.5, strokeDasharray: dashed ? "6 5" : undefined };
  if (shape === "diamond") return <rect x={19} y={19} width={82} height={82} rx={8} transform="rotate(45 60 60)" {...common} />;
  if (shape === "rectangle") return <rect x={6} y={26} width={108} height={68} rx={9} {...common} />;
  if (shape === "octagon") {
    const pts = Array.from({ length: 8 }, (_, i) => {
      const ang = (Math.PI / 8) * (2 * i + 1);
      return `${60 + 54 * Math.cos(ang)},${60 + 54 * Math.sin(ang)}`;
    }).join(" ");
    return <polygon points={pts} {...common} />;
  }
  if (shape === "shield") return <path d="M14 22 Q37 10 60 18 Q83 10 106 22 Q112 70 60 112 Q8 70 14 22 Z" {...common} />;
  return <polygon points="8,24 114,60 8,96" {...common} />;
}

/** The sign that stands for each module (diamond, blue guide sign, octagon) and the Test Track shield. */
export function ModuleSign({ module, size = 72, label }: { module: 1 | 2 | 3 | "track"; size?: number; label?: string }) {
  if (module === 1) return <Sign shape="diamond" lines={["UNDER", "THE HOOD"]} size={size} label={label} />;
  if (module === 2) return <Sign shape="rectangle" color="blue" lines={["EXIT 2", "BEHIND THE", "WHEEL"]} size={size} label={label} />;
  if (module === 3) return <Sign shape="octagon" lines={["STOP", "& THINK"]} size={size} label={label} />;
  return <Sign shape="shield" lines={["TEST", "TRACK"]} size={size} label={label} />;
}
