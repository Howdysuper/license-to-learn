// components/gamification/Gauge.tsx: a fuel-gauge style percent meter (E to F) for module completion.
export function Gauge({ value, size = 64, label, tone = "green" }: { value: number; size?: number; label: string; tone?: "green" | "blue" | "red" | "yellow" }) {
  const v = Math.max(0, Math.min(100, value));
  const r = 26;
  const cx = 32;
  const cy = 34;
  const start = Math.PI * 0.85;
  const end = Math.PI * 2.15;
  const ang = start + (end - start) * (v / 100);
  const arc = (a0: number, a1: number) => {
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    return `M ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1}`;
  };
  const color = { green: "var(--guide-green)", blue: "var(--route-blue)", red: "var(--stop-red)", yellow: "var(--asphalt)" }[tone];
  return (
    <svg viewBox="0 0 64 62" width={size} height={(size * 62) / 64} role="img" aria-label={`${label}: ${v}%`}>
      <path d={arc(start, end)} fill="none" stroke="var(--paper-3)" strokeWidth={7} strokeLinecap="round" />
      {v > 0 && <path d={arc(start, ang)} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />}
      <line x1={cx} y1={cy} x2={cx + (r - 9) * Math.cos(ang)} y2={cy + (r - 9) * Math.sin(ang)} stroke="var(--asphalt)" strokeWidth={2.5} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={3.5} fill="var(--asphalt)" />
      <text x={cx} y={54} textAnchor="middle" fontSize={11} fontWeight={800} fontFamily="var(--font-code)" fill="var(--asphalt)">{v}%</text>
      <text x={9} y={61} textAnchor="middle" fontSize={8} fontWeight={700} fill="var(--lane-gray)" fontFamily="var(--font-display)">E</text>
      <text x={55} y={61} textAnchor="middle" fontSize={8} fontWeight={700} fill="var(--lane-gray)" fontFamily="var(--font-display)">F</text>
    </svg>
  );
}
