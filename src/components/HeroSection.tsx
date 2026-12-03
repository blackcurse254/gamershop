import { ArrowLeft, ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { HeroCanvas3D } from '../hero3d/HeroCanvas3D';
import { HeroMobileFallback } from '../hero3d/HeroMobileFallback';
import {
  BRAND_PLAQUE_SPECS,
  BrandId,
  BrandPlaqueSpec,
  DeviceTier,
  getDeviceTier,
  HeroFocusMode,
  shouldUseLightweightHero,
} from '../hero3d/sceneConfig';

export interface HeroSectionProps {
  focusMode: HeroFocusMode;
  onSelectFocus: (mode: HeroFocusMode) => void;
}

export function HeroSection({ focusMode, onSelectFocus }: HeroSectionProps) {
  const [deviceTier, setDeviceTier] = useState<DeviceTier>(() =>
    typeof window !== 'undefined' ? getDeviceTier(window.innerWidth) : 'desktop',
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [webglSupported, setWebglSupported] = useState<boolean>(true);
  const [hoveredBrandId, setHoveredBrandId] = useState<BrandId | null>(null);
  const [activeBrandId, setActiveBrandId] = useState<BrandId | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    const tabletQuery = window.matchMedia('(max-width: 1023px)');

    const syncTier = () => {
      if (mobileQuery.matches) {
        setDeviceTier('mobile');
      } else if (tabletQuery.matches) {
        setDeviceTier('tablet');
      } else {
        setDeviceTier(getDeviceTier(document.documentElement.clientWidth || window.innerWidth));
      }
    };

    const onMotionChange = (e: MediaQueryListEvent) =>
      setPrefersReducedMotion(e.matches);

    syncTier();
    setPrefersReducedMotion(motionQuery.matches);

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(syncTier)
        : null;
    ro?.observe(document.documentElement);

    window.addEventListener('resize', syncTier, { passive: true });
    mobileQuery.addEventListener('change', syncTier);
    tabletQuery.addEventListener('change', syncTier);
    motionQuery.addEventListener('change', onMotionChange);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', syncTier);
      mobileQuery.removeEventListener('change', syncTier);
      tabletQuery.removeEventListener('change', syncTier);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  const heroMode = shouldUseLightweightHero({
    prefersReducedMotion,
    webglSupported,
  });

  const fallbackReason = prefersReducedMotion
    ? 'reduced-motion'
    : 'webgl-unavailable';

  const handleCtaClick = (targetMode: HeroFocusMode, label: string) => {
    setActiveBrandId(null);
    onSelectFocus(targetMode);
    setStatusMessage(label);
  };

  const handleSelectBrand = (spec: BrandPlaqueSpec) => {
    setActiveBrandId(spec.id);
    onSelectFocus(spec.focusMode);
    setStatusMessage(
      `دسته‌بندی «${spec.categoryLabel}» برای پلتفرم ${spec.persianName} انتخاب شد.`,
    );
  };

  const hoveredSpec = hoveredBrandId
    ? BRAND_PLAQUE_SPECS.find((b) => b.id === hoveredBrandId) ?? null
    : null;

  return (
    <section
      id="hero"
      data-hero-render-mode={heroMode}
      data-hero-focus={focusMode}
      data-device-tier={deviceTier}
      data-active-brand={activeBrandId ?? ''}
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#05070e] pt-16"
    >
      {/* Isolated 3D Brand Ecosystem Canvas or Reduced-Motion/Non-WebGL Fallback */}
      {heroMode === '3d' ? (
        <HeroCanvas3D
          focusMode={focusMode}
          deviceTier={deviceTier}
          hoveredBrandId={hoveredBrandId}
          activeBrandId={activeBrandId}
          onHoverBrand={setHoveredBrandId}
          onSelectBrand={handleSelectBrand}
          onWebGLUnavailable={() => setWebglSupported(false)}
        />
      ) : (
        <HeroMobileFallback focusMode={focusMode} reason={fallbackReason} />
      )}

      {/* Directional contrast scrims strictly behind RTL text column so the 3D canvas shines clearly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-l from-[#05070e]/82 via-[#05070e]/35 via-40% to-transparent lg:from-[#05070e]/86 lg:via-[#05070e]/36 lg:via-42% lg:to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#05070e]/92 via-[#05070e]/68 via-34% to-transparent lg:from-[#05070e]/70 lg:via-transparent lg:to-transparent"
      />

      {/* Interactive 3D Hover Context Caption (left side on desktop, non-blocking) */}
      {heroMode === '3d' && deviceTier !== 'mobile' && hoveredSpec && (
        <div
          aria-live="polite"
          className="pointer-events-none absolute bottom-20 left-8 z-20 hidden lg:block text-left"
        >
          <p className="font-display text-xs font-semibold tracking-wide text-cyan-300">
            {hoveredSpec.name}
          </p>
          <p className="mt-0.5 text-xs text-slate-300">
            {hoveredSpec.persianName} · {hoveredSpec.categoryLabel}
          </p>
        </div>
      )}

      {/* Main RTL Hero Copy & Primary CTAs (pointer-events-none outer wrapper so 3D scene stays clickable) */}
      <div className="pointer-events-none relative z-20 mx-auto flex w-full max-w-[1360px] flex-1 items-end px-5 pb-6 pt-64 sm:px-8 sm:pt-72 lg:items-center lg:py-16">
        <div className="pointer-events-auto max-w-xl text-right lg:max-w-2xl">
          <h1 className="font-display text-[clamp(2.25rem,4.8vw,4.15rem)] font-extrabold leading-[1.18] text-white [text-wrap:balance]">
            دنیای بازی، بدون مرز
          </h1>

          <p className="mt-5 max-w-xl text-base leading-[1.85] text-slate-300 sm:text-lg">
            بازی‌ها، گیفت‌کارت‌ها و محصولات دیجیتال مورد علاقه‌ات را آسان پیدا کن.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() =>
                handleCtaClick(
                  'overview',
                  'نمایش کلی محصولات دیجیتال فعال شد.',
                )
              }
              className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-lg bg-cyan-400 px-7 py-3.5 text-sm font-semibold text-[#050811] transition-all duration-150 hover:bg-cyan-300 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>مشاهده محصولات</span>
              <ArrowLeft
                className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() =>
                handleCtaClick(
                  'games',
                  'نمای سه‌بعدی روی دسته‌بندی بازی‌ها متمرکز شد.',
                )
              }
              className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-white/25 bg-[#0b1124]/88 px-7 py-3.5 text-sm font-semibold text-slate-100 transition-colors duration-150 hover:border-violet-400/75 hover:bg-[#121a35] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 whitespace-nowrap shrink-0 cursor-pointer"
            >
              دسته‌بندی بازی‌ها
            </button>
          </div>

          {/* Subtle trust-oriented caption */}
          <p className="mt-4 text-xs font-medium text-slate-400 sm:text-sm">
            تجربه خرید محصولات دیجیتال در یکجا
          </p>

          {/* Keyboard-accessible platform ecosystem controls synced with 3D brand plaques */}
          <nav
            aria-label="پلتفرم‌ها و دسته‌بندی‌ها"
            className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-white/10 pt-4"
          >
            {BRAND_PLAQUE_SPECS.map((brand) => {
              const isActive = activeBrandId === brand.id;
              const isHovered = hoveredBrandId === brand.id;
              return (
                <button
                  key={brand.id}
                  type="button"
                  onMouseEnter={() => setHoveredBrandId(brand.id)}
                  onMouseLeave={() =>
                    setHoveredBrandId((prev) => (prev === brand.id ? null : prev))
                  }
                  onFocus={() => setHoveredBrandId(brand.id)}
                  onBlur={() =>
                    setHoveredBrandId((prev) => (prev === brand.id ? null : prev))
                  }
                  onClick={() => handleSelectBrand(brand)}
                  aria-pressed={isActive}
                  aria-label={`${brand.persianName} — ${brand.categoryLabel}`}
                  className={`relative min-h-[36px] py-1 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400 cursor-pointer ${
                    isActive
                      ? 'text-cyan-300'
                      : isHovered
                        ? 'text-white'
                        : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>{brand.persianName}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-px bg-cyan-400 transition-opacity duration-150 ${
                      isActive ? 'opacity-100' : isHovered ? 'opacity-65' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {statusMessage && (
            <p
              role="status"
              className="mt-3 text-xs font-medium text-cyan-300/95"
            >
              {statusMessage}
            </p>
          )}
        </div>
      </div>

      {/* Subtle Scroll Indicator */}
      <div className="pointer-events-none relative z-20 flex flex-col items-center pb-6 sm:pb-8">
        <button
          type="button"
          onClick={() =>
            handleCtaClick(
              focusMode === 'overview' ? 'games' : 'overview',
              'فهرست کامل محصولات در فاز بعدی طراحی فروشگاه قرار می‌گیرد.',
            )
          }
          aria-label="اسکرول به پایین"
          className="pointer-events-auto group flex flex-col items-center gap-2 text-xs font-medium text-slate-400 transition-colors hover:text-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400 cursor-pointer"
        >
          <span>مشاهده محصولات</span>
          <span
            aria-hidden="true"
            className="relative h-8 w-px overflow-hidden bg-white/15"
          >
            <span className="animate-scroll-line absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-cyan-400 to-violet-400" />
          </span>
          <ChevronDown
            className="h-3.5 w-3.5 text-slate-400 transition-transform duration-150 group-hover:translate-y-0.5 group-hover:text-cyan-300"
            aria-hidden="true"
          />
        </button>
      </div>
    </section>
  );
}
