interface BrandLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export default function BrandLogo({ variant = 'light', compact = false }: BrandLogoProps) {
  const textColor = variant === 'light' ? 'text-white' : 'text-navy-900';
  const subColor = variant === 'light' ? 'text-brass-400' : 'text-brass-600';

  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        width={compact ? 34 : 38}
        height={compact ? 34 : 38}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0 drop-shadow-sm"
      >
        <rect width="64" height="64" rx="14" fill="#0B132B" />
        <rect
          x="4"
          y="4"
          width="56"
          height="56"
          rx="11"
          stroke="#C88A3B"
          strokeWidth="2.2"
          strokeDasharray="5 3"
        />
        <text
          x="32"
          y="40"
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontWeight="700"
          fontSize="21"
          fill="#FAF9F6"
          letterSpacing="1"
        >
          KGN
        </text>
      </svg>
      <span className="flex flex-col leading-none">
        <span className={`font-serif text-lg font-bold tracking-wide sm:text-xl ${textColor}`}>
          KGN <span className="text-brass-400">GARMENTS</span>
        </span>
        {!compact && (
          <span className={`mt-0.5 text-[9px] font-semibold uppercase tracking-[0.24em] ${subColor}`}>
            Premium Denim House
          </span>
        )}
      </span>
    </span>
  );
}
