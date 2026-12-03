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
  onExploreCatalog?: (category?: BrandPlaqueSpec['categoryLabel']) => void;
}

export function HeroSection({
  focusMode,
  onSelectFocus,
  onExploreCatalog,
}: HeroSectionProps) {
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
      `نمای سه‌بعدی روی ${spec.categoryLabel} (${spec.persianName}) تنظیم شد.`,
    );
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('store-categories');
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    } else {
      onExploreCatalog?.();
    }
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
      className="relative flex min-h-[calc(100dvh-72px)] w-full flex-col justify-between overflow-hidden bg-[#0a0b0e]"
    >
      {/* Isolated 3D Vault Scene or Lightweight Fallback */}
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

      {/* Directional contrast scrims strictly behind RTL text column */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-l from-[#0a0b0e]/88 via-[#0a0b0e]/42 via-42% to-transparent lg:from-[#0a0b0e]/90 lg:via-[#0a0b0e]/40 lg:via-45% lg:to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#0a0b0e]/95 via-[#0a0b0e]/65 via-34% to-transparent lg:from-[#0a0b0e]/75 lg:via-transparent lg:to-transparent"
      />

      {/* Interactive 3D Hover Context Caption */}
      {heroMode === '3d' && deviceTier !== 'mobile' && (
        <div
          aria-live="polite"
          className="pointer-events-none absolute bottom-10 left-8 z-20 hidden lg:block text-left"
        >
          {hoveredSpec ? (
            <>
              <p className="font-display text-xs font-semibold tracking-wide text-[#e2b96f]">
                {hoveredSpec.name}
              </p>
              <p className="mt-0.5 text-xs text-[#c5cad4]">
                {hoveredSpec.persianName} · {hoveredSpec.categoryLabel}
              </p>
            </>
          ) : (
            <p className="text-xs text-[#8d94a3]">
              برای چرخش صحنه بکشید یا روی نشان پلتفرم کلیک کنید
            </p>
          )}
        </div>
      )}

      {/* Main RTL Hero Copy & Primary CTAs */}
      <div className="pointer-events-none relative z-20 mx-auto flex w-full max-w-[1320px] flex-1 items-end px-5 pb-6 pt-56 sm:px-8 sm:pt-64 lg:items-center lg:py-16">
        <div className="pointer-events-auto max-w-xl text-right lg:max-w-2xl">
          <h1 className="font-display text-[clamp(2.1rem,4.4vw,3.75rem)] font-bold leading-[1.22] text-[#f4f3ef] [text-wrap:balance]">
            اکانت قانونی، اشتراک و خدمات گیمینگ
          </h1>

          <p className="mt-5 max-w-xl text-base leading-[1.9] text-[#b4bac6] sm:text-lg">
            خرید مطمئن اکانت‌های ظرفیت‌دار پلی‌استیشن، اشتراک‌های گیم‌پس و پلاس، تغییر ریجن استیم و شارژ مستقیم بازی‌ها با گارانتی دائمی.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => {
                handleCtaClick('overview', 'کاتالوگ اکانت‌ها و خدمات آماده بررسی است.');
                if (onExploreCatalog) {
                  onExploreCatalog();
                } else {
                  scrollToCatalog();
                }
              }}
              className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-lg bg-[#e2b96f] px-7 py-3.5 text-sm font-bold text-[#0a0b0e] transition-all duration-150 hover:bg-[#ecd093] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2b96f] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>مشاهده کاتالوگ محصولات</span>
              <ArrowLeft
                className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() =>
                handleCtaClick(
                  'accounts',
                  'نمای سه‌بعدی روی بخش اکانت‌های قانونی و ظرفیت‌دار متمرکز شد.',
                )
              }
              className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-white/18 bg-[#161922]/88 px-7 py-3.5 text-sm font-semibold text-[#eef0f4] transition-colors duration-150 hover:border-[#e2b96f]/70 hover:bg-[#1e222e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2b96f] whitespace-nowrap shrink-0 cursor-pointer"
            >
              تمرکز روی اکانت‌های قانونی
            </button>
          </div>

          <p className="mt-4 text-xs font-medium text-[#8e95a3] sm:text-sm">
            تحویل سریع · پشتیبانی تخصصی · تضمین سلامت و فاکتور رسمی
          </p>

          {/* Keyboard-accessible platform controls synced with 3D brand plaques */}
          <nav
            aria-label="پلتفرم‌ها و خدمات"
            className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-white/10 pt-4"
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
                  className={`relative min-h-[36px] py-1 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e2b96f] cursor-pointer ${
                    isActive
                      ? 'text-[#e2b96f]'
                      : isHovered
                        ? 'text-white'
                        : 'text-[#8d94a3] hover:text-[#e4e6ec]'
                  }`}
                >
                  <span>{brand.persianName}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-px bg-[#e2b96f] transition-opacity duration-150 ${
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
              className="mt-3 text-xs font-medium text-[#e2b96f]/95"
            >
              {statusMessage}
            </p>
          )}
        </div>
      </div>

      {/* Subtle Scroll Indicator */}
      <div className="pointer-events-none relative z-20 flex flex-col items-center pb-5 sm:pb-7">
        <button
          type="button"
          onClick={scrollToCatalog}
          aria-label="اسکرول به دسته‌بندی محصولات"
          className="pointer-events-auto group flex flex-col items-center gap-2 text-xs font-medium text-[#8d94a3] transition-colors hover:text-[#e2b96f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e2b96f] cursor-pointer"
        >
          <span>دسته‌بندی خدمات</span>
          <span
            aria-hidden="true"
            className="relative h-7 w-px overflow-hidden bg-white/12"
          >
            <span className="animate-scroll-line absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-[#e2b96f] to-[#d8dce3]" />
          </span>
          <ChevronDown
            className="h-3.5 w-3.5 text-[#8d94a3] transition-transform duration-150 group-hover:translate-y-0.5 group-hover:text-[#e2b96f]"
            aria-hidden="true"
          />
        </button>
      </div>
    </section>
  );
}
