// components/site/RoadStrip.tsx: a strip of road with a small car; the dashed lane lines drift under it.
// Pure CSS transforms (GPU-cheap). Reduced motion stops the movement.
export function RoadStrip({ label = "A car driving along the road" }: { label?: string }) {
  return (
    <div className="relative h-24 overflow-hidden bg-asphalt" role="img" aria-label={label}>
      <div className="absolute inset-x-0 top-3 h-[0.1875rem] bg-on-dark-soft/40" />
      <div className="absolute inset-x-0 bottom-3 h-[0.1875rem] bg-on-dark-soft/40" />
      <div className="absolute left-0 top-1/2 h-1 w-[calc(100%+576px)] -translate-y-1/2 will-change-transform animate-[road-scroll_6s_linear_infinite] bg-[linear-gradient(90deg,var(--bus-yellow)_0_48px,transparent_48px_96px)] bg-[length:96px_4px]" />
      <svg viewBox="0 0 120 50" width={120} height={50} className="absolute left-[18%] top-1/2 -translate-y-[60%]" aria-hidden>
        <rect x="8" y="16" width="96" height="22" rx="7" fill="var(--bus-yellow)" stroke="var(--asphalt)" strokeWidth="2" />
        <path d="M30 16 L42 4 L78 4 L92 16 Z" fill="var(--bus-yellow)" stroke="var(--asphalt)" strokeWidth="2" strokeLinejoin="round" />
        <path d="M45 7 L58 7 L58 16 L37 16 Z M62 7 L76 7 L86 16 L62 16 Z" fill="var(--route-blue-tint)" />
        <rect x="100" y="22" width="6" height="5" rx="1" fill="var(--white-sign)" />
        <circle cx="32" cy="39" r="8" fill="var(--asphalt)" stroke="var(--on-dark-soft)" strokeWidth="2" />
        <circle cx="82" cy="39" r="8" fill="var(--asphalt)" stroke="var(--on-dark-soft)" strokeWidth="2" />
        <text x="58" y="31" textAnchor="middle" fontSize="9" fontWeight="900" fontFamily="var(--font-display)" fill="var(--asphalt)">STUDENT DRIVER</text>
      </svg>
    </div>
  );
}
