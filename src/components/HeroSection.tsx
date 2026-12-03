import { ArrowRight, ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { HeroCanvas3D } from '../hero3d/HeroCanvas3D';
import { HeroMobileFallback } from '../hero3d/HeroMobileFallback';
import {
  HeroFocusMode,
  shouldUseLightweightHero,
} from '../hero3d/sceneConfig';

export interface HeroSectionProps {
  focusMode: HeroFocusMode;
  onSelectFocus: (mode: HeroFocusMode) => void;
}

export function HeroSection({ focusMode, onSelectFocus }: HeroSectionProps) {
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 767px)').matches
      : false,
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [webglSupported, setWebglSupported] = useState<boolean>(true);
  const [scrollCueNote, setScrollCueNote] = useState<string | null>(null);

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const onMobileChange = (e: MediaQueryListEvent) => setIsMobileViewport(e.matches);
    const onMotionChange = (e: MediaQueryListEvent) =>
      setPrefersReducedMotion(e.matches);

    setIsMobileViewport(mobileQuery.matches);
    setPrefersReducedMotion(motionQuery.matches);

    mobileQuery.addEventListener('change', onMobileChange);
    motionQuery.addEventListener('change', onMotionChange);
    return () => {
      mobileQuery.removeEventListener('change', onMobileChange);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  const heroMode = shouldUseLightweightHero({
    isMobileViewport,
    prefersReducedMotion,
    webglSupported,
  });

  const fallbackReason = prefersReducedMotion
    ? 'reduced-motion'
    : isMobileViewport
      ? 'mobile'
      : 'webgl-unavailable';

  const handleCtaClick = (targetMode: HeroFocusMode, label: string) => {
    onSelectFocus(targetMode);
    setScrollCueNote(label);
  };

  return (
    <section
      id="hero"
      data-hero-render-mode={heroMode}
      data-hero-focus={focusMode}
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#05070e] pt-16"
    >
      {/* Isolated 3D Canvas or Lightweight Mobile/Reduced-Motion Fallback */}
      {heroMode === '3d' ? (
        <HeroCanvas3D
          focusMode={focusMode}
          onWebGLUnavailable={() => setWebglSupported(false)}
        />
      ) : (
        <HeroMobileFallback focusMode={focusMode} reason={fallbackReason} />
      )}

      {/* Directional contrast scrims for crisp WCAG AA+ copy readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#05070e]/95 via-[#05070e]/72 to-transparent md:via-[#05070e]/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#05070e] via-transparent to-[#05070e]/40"
      />

      {/* Main Hero Copy & Primary CTAs */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1360px] flex-1 items-center px-5 py-12 sm:px-8 lg:py-16">
        <div className="max-w-xl lg:max-w-2xl">
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-cyan-300/90 sm:text-sm">
            Instant Digital Keys · Global Storefront
          </p>

          <h1 className="mt-4 font-display text-[clamp(2.5rem,5vw,4.35rem)] font-bold leading-[1.04] tracking-tight text-white [text-wrap:balance]">
            Next-Gen Gaming, Unlocked Instantly.
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-300 sm:text-lg">
            Discover verified PC and console game keys, digital gift cards, and
            expansion passes delivered to your library in seconds.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() =>
                handleCtaClick('games', 'Focused on digital game editions')
              }
              className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-lg bg-cyan-400 px-7 py-3.5 text-sm font-semibold text-[#050811] transition-all duration-150 hover:bg-cyan-300 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore Games</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() =>
                handleCtaClick('giftcards', 'Focused on digital gift cards')
              }
              className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-white/25 bg-[#0b1124]/88 px-7 py-3.5 text-sm font-semibold text-slate-100 transition-colors duration-150 hover:border-violet-400/75 hover:bg-[#121a35] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Browse Gift Cards
            </button>
          </div>

          {/* Unboxed typographic capability line (zero pills, zero status dots) */}
          <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-400 sm:text-sm">
            <span>PC &amp; Console Keys</span>
            <span aria-hidden="true">·</span>
            <span>Digital Gift Cards</span>
            <span aria-hidden="true">·</span>
            <span>Verified Instant Delivery</span>
          </div>

          {scrollCueNote && (
            <p
              role="status"
              className="mt-4 text-xs font-medium text-cyan-300/90"
            >
              {scrollCueNote} — catalog sections follow in the next build phase.
            </p>
          )}
        </div>
      </div>

      {/* Subtle Scroll Indicator */}
      <div className="relative z-20 flex flex-col items-center pb-6 sm:pb-8">
        <button
          type="button"
          onClick={() =>
            handleCtaClick(
              focusMode === 'overview' ? 'games' : 'overview',
              'Storefront catalog preview is queued for the next phase',
            )
          }
          aria-label="Scroll indicator"
          className="group flex flex-col items-center gap-2 text-xs font-medium tracking-[0.14em] uppercase text-slate-400 transition-colors hover:text-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400 cursor-pointer"
        >
          <span>Scroll</span>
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
