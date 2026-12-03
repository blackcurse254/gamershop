import { HeroFocusMode } from './sceneConfig';

interface HeroMobileFallbackProps {
  focusMode: HeroFocusMode;
  reason: 'mobile' | 'reduced-motion' | 'webgl-unavailable';
}

export function HeroMobileFallback({ focusMode, reason }: HeroMobileFallbackProps) {
  return (
    <div
      data-testid="hero-lightweight-fallback"
      data-fallback-reason={reason}
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden bg-[#0a0b0e]"
    >
      {/* Layered atmospheric radial depth (obsidian + champagne gold + brushed platinum) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 55% at 25% 28%, rgba(226, 185, 111, 0.16) 0%, rgba(203, 213, 225, 0.08) 42%, rgba(10, 11, 14, 0) 78%), radial-gradient(ellipse 65% 50% at 80% 80%, rgba(201, 138, 120, 0.12) 0%, rgba(226, 185, 111, 0.05) 45%, rgba(10, 11, 14, 0) 75%)',
        }}
      />

      {/* Perspective floor grid SVG */}
      <svg
        className="absolute inset-x-0 bottom-0 h-[44%] w-full opacity-35"
        viewBox="0 0 800 320"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="gridFadeRtl" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0a0b0e" stopOpacity="1" />
            <stop offset="35%" stopColor="#e2b96f" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0.14" />
          </linearGradient>
        </defs>
        <g stroke="url(#gridFadeRtl)" strokeWidth="1" fill="none">
          <line x1="0" y1="80" x2="800" y2="80" />
          <line x1="0" y1="130" x2="800" y2="130" />
          <line x1="0" y1="190" x2="800" y2="190" />
          <line x1="0" y1="260" x2="800" y2="260" />
          <line x1="400" y1="0" x2="80" y2="320" />
          <line x1="400" y1="0" x2="240" y2="320" />
          <line x1="400" y1="0" x2="400" y2="320" />
          <line x1="400" y1="0" x2="560" y2="320" />
          <line x1="400" y1="0" x2="720" y2="320" />
        </g>
      </svg>

      {/* Geometric 3D-inspired isometric vault emblem positioned on the left for RTL */}
      <svg
        className={`absolute left-[-18%] top-[10%] h-[340px] w-[340px] md:left-[4%] md:top-[16%] md:h-[480px] md:w-[480px] transition-opacity duration-300 ${
          focusMode === 'subscriptions' ? 'opacity-88' : 'opacity-95'
        }`}
        viewBox="0 0 400 400"
        fill="none"
      >
        <defs>
          <linearGradient id="hexOuterRtl" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e2b96f" stopOpacity="0.88" />
            <stop offset="55%" stopColor="#d8dce3" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#c98a78" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id="cardSlabRtl" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1b1e28" />
            <stop offset="100%" stopColor="#0d0f14" />
          </linearGradient>
        </defs>

        {/* Orbital rings */}
        <ellipse
          cx="200"
          cy="190"
          rx="145"
          ry="58"
          transform="rotate(24 200 190)"
          stroke="url(#hexOuterRtl)"
          strokeWidth="1.5"
          strokeOpacity="0.7"
        />
        <ellipse
          cx="200"
          cy="190"
          rx="115"
          ry="115"
          stroke="#e2b96f"
          strokeWidth="1"
          strokeOpacity="0.3"
          strokeDasharray="6 6"
        />

        {/* Octagonal core frame */}
        <polygon
          points="200,82 276,114 308,190 276,266 200,298 124,266 92,190 124,114"
          fill="#11131a"
          fillOpacity="0.8"
          stroke="url(#hexOuterRtl)"
          strokeWidth="2.5"
        />

        {/* Inner vault crystal */}
        <polygon
          points="200,126 248,190 200,254 152,190"
          fill="#e2b96f"
          fillOpacity="0.2"
          stroke="#f3d69c"
          strokeWidth="2"
        />
        <line x1="200" y1="126" x2="200" y2="254" stroke="#f5e1b8" strokeWidth="1" strokeOpacity="0.55" />
        <line x1="152" y1="190" x2="248" y2="190" stroke="#f5e1b8" strokeWidth="1" strokeOpacity="0.55" />

        {/* Stylized membership pass card */}
        <g transform="translate(62, 224) rotate(8)">
          <rect
            x="0"
            y="0"
            width="132"
            height="82"
            rx="10"
            fill="url(#cardSlabRtl)"
            stroke="#e2b96f"
            strokeWidth="1.75"
          />
          <rect x="94" y="24" width="22" height="16" rx="3" fill="#e2b96f" fillOpacity="0.75" />
          <line x1="44" y1="62" x2="116" y2="62" stroke="#d8dce3" strokeWidth="2" strokeOpacity="0.6" />
        </g>

        {/* Geometric digital cube accents */}
        <rect
          x="306"
          y="92"
          width="26"
          height="26"
          rx="4"
          transform="rotate(-18 319 105)"
          stroke="#e2b96f"
          strokeWidth="1.5"
          fill="#221c12"
          fillOpacity="0.5"
        />
        <rect
          x="74"
          y="78"
          width="20"
          height="20"
          rx="3"
          transform="rotate(15 84 88)"
          stroke="#c98a78"
          strokeWidth="1.5"
          fill="#241614"
          fillOpacity="0.45"
        />
      </svg>
    </div>
  );
}
