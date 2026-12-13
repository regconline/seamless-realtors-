export default function Logo({ light = false, className = "" }: { light?: boolean; className?: string }) {
  const ink = light ? "#FFFFFF" : "#142B3B";
  return (
    <span className={`inline-flex items-center gap-3 ${className}`} aria-label="Seamless Realtors by Hamilton Saba">
      <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true">
        <polyline points="3,22 18,8 28,17" fill="none" stroke="#C5A46D" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
        <rect x="24" y="4" width="11" height="32" fill="none" stroke={ink} strokeWidth="2.6" />
        <line x1="28" y1="8" x2="28" y2="33" stroke="#C5A46D" strokeWidth="1.6" />
        <path d="M2 36 Q 18 30 38 34" fill="none" stroke={ink} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <span className="leading-none">
        <span className="block font-serif text-[19px] font-semibold tracking-[0.08em]" style={{ color: ink }}>SEAMLESS</span>
        <span className="mt-1 block text-[9.5px] font-medium uppercase tracking-[0.32em]" style={{ color: light ? "#E9DCC2" : "#777" }}>Realtors · Hamilton Saba</span>
      </span>
    </span>
  );
}
