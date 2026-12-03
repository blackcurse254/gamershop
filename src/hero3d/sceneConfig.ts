export type HeroFocusMode = 'overview' | 'accounts' | 'subscriptions' | 'services';

export type BrandId =
  | 'steam'
  | 'playstation'
  | 'xbox'
  | 'apple'
  | 'google-play'
  | 'nintendo'
  | 'epic';

export type DepthLayer = 'foreground' | 'midground' | 'background';
export type DeviceTier = 'desktop' | 'tablet' | 'mobile';

export interface CameraPose {
  x: number;
  y: number;
  z: number;
  lookAtX: number;
  lookAtY: number;
  lookAtZ: number;
}

export interface ParallaxOffset {
  x: number;
  y: number;
}

export interface HeroCapabilityInput {
  prefersReducedMotion: boolean;
  webglSupported: boolean;
}

export interface NavLinkItem {
  label: string;
  href: string;
  focusMode?: HeroFocusMode;
}

export type PersianCategory =
  | 'اکانت قانونی'
  | 'اشتراک گیمینگ'
  | 'خدمات بازی'
  | 'گیفت کارت و شارژ';

export interface CatalogPreviewItem {
  id: string;
  title: string;
  category: PersianCategory;
  platform: string;
  pricingUnit: string;
}

export interface BrandPlaqueSpec {
  id: BrandId;
  name: string;
  persianName: string;
  categoryLabel: PersianCategory;
  focusMode: HeroFocusMode;
  depthLayer: DepthLayer;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  parallaxMultiplier: number;
  accentHex: number;
  floatSpeed: number;
  floatPhase: number;
  orbitRadius: number;
  minTier: DeviceTier;
}

export function formatPersianNumber(value: number): string {
  return new Intl.NumberFormat('fa-IR').format(value);
}

export function formatToman(amount: number): string {
  return `${formatPersianNumber(Math.round(amount))} تومان`;
}

export function formatJalaliDate(date: Date): string {
  return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

export const NAV_LINKS: readonly NavLinkItem[] = [
  { label: 'اکانت قانونی', href: '#accounts', focusMode: 'accounts' },
  { label: 'اشتراک گیمینگ', href: '#subscriptions', focusMode: 'subscriptions' },
  { label: 'خدمات بازی', href: '#services', focusMode: 'services' },
  { label: 'گیفت کارت و شارژ', href: '#gift-cards', focusMode: 'overview' },
];

export const SEARCH_SUGGESTIONS: readonly CatalogPreviewItem[] = [
  {
    id: 'ps-plus-extra',
    title: 'اشتراک PlayStation Plus Extra یک‌ساله',
    category: 'اشتراک گیمینگ',
    platform: 'PS4 / PS5 · ظرفیت قانونی',
    pricingUnit: 'تحویل آنی · تومان',
  },
  {
    id: 'gamepass-ultimate',
    title: 'اشتراک Xbox Game Pass Ultimate',
    category: 'اشتراک گیمینگ',
    platform: 'Xbox / PC · فعال‌سازی روی اکانت شخصی',
    pricingUnit: 'گارانتی کامل · تومان',
  },
  {
    id: 'steam-region-account',
    title: 'اکانت و تغییر ریجن امن Steam',
    category: 'خدمات بازی',
    platform: 'Steam · اوکراین و قزاقستان',
    pricingUnit: 'تضمین امنیت · تومان',
  },
  {
    id: 'fc25-legal-account',
    title: 'اکانت قانونی ظرفیت ۲ بازی‌های روز',
    category: 'اکانت قانونی',
    platform: 'PlayStation · فاکتور رسمی سونی',
    pricingUnit: 'گارانتی مادام‌العمر',
  },
  {
    id: 'discord-nitro-cp',
    title: 'فعال‌سازی Discord Nitro و شارژ مستقیم CP/VP',
    category: 'خدمات بازی',
    platform: 'Discord & Riot & Activision',
    pricingUnit: 'انجام در ۱۰ دقیقه',
  },
];

// Arranged cleanly across 3 depth layers on the left side of the RTL viewport
// with generous spacing so all 7 plaques remain unobstructed and right-aligned Persian copy stays clear.
export const BRAND_PLAQUE_SPECS: readonly BrandPlaqueSpec[] = [
  // Layer 1: Foreground (warm champagne gold & brushed platinum accents)
  {
    id: 'playstation',
    name: 'PlayStation',
    persianName: 'پلی‌استیشن',
    categoryLabel: 'اکانت قانونی',
    focusMode: 'accounts',
    depthLayer: 'foreground',
    position: [-3.85, 0.78, 2.15],
    rotation: [0.06, 0.34, 0.04],
    scale: 0.76,
    parallaxMultiplier: 1.24,
    accentHex: 0xe2b96f,
    floatSpeed: 0.85,
    floatPhase: 1.4,
    orbitRadius: 0.14,
    minTier: 'mobile',
  },
  {
    id: 'steam',
    name: 'Steam',
    persianName: 'استیم',
    categoryLabel: 'خدمات بازی',
    focusMode: 'services',
    depthLayer: 'foreground',
    position: [-0.85, 1.58, 1.95],
    rotation: [0.08, 0.22, -0.04],
    scale: 0.74,
    parallaxMultiplier: 1.18,
    accentHex: 0xd8dce3,
    floatSpeed: 0.95,
    floatPhase: 0.2,
    orbitRadius: 0.12,
    minTier: 'mobile',
  },
  {
    id: 'xbox',
    name: 'Xbox',
    persianName: 'ایکس‌باکس',
    categoryLabel: 'اشتراک گیمینگ',
    focusMode: 'subscriptions',
    depthLayer: 'foreground',
    position: [-2.25, -1.35, 1.85],
    rotation: [-0.08, 0.2, -0.04],
    scale: 0.72,
    parallaxMultiplier: 1.12,
    accentHex: 0xe2b96f,
    floatSpeed: 1.05,
    floatPhase: 2.6,
    orbitRadius: 0.12,
    minTier: 'mobile',
  },
  // Layer 2: Midground
  {
    id: 'apple',
    name: 'Apple',
    persianName: 'اپل آیدی و گیفت',
    categoryLabel: 'گیفت کارت و شارژ',
    focusMode: 'overview',
    depthLayer: 'midground',
    position: [-4.45, -1.12, -0.25],
    rotation: [-0.06, 0.36, 0.03],
    scale: 0.64,
    parallaxMultiplier: 0.72,
    accentHex: 0xc98a78,
    floatSpeed: 0.78,
    floatPhase: 3.5,
    orbitRadius: 0.11,
    minTier: 'tablet',
  },
  {
    id: 'google-play',
    name: 'Google Play',
    persianName: 'گوگل‌پلی',
    categoryLabel: 'گیفت کارت و شارژ',
    focusMode: 'overview',
    depthLayer: 'midground',
    position: [-0.42, -0.78, -0.35],
    rotation: [-0.06, 0.16, -0.03],
    scale: 0.63,
    parallaxMultiplier: 0.68,
    accentHex: 0xd8dce3,
    floatSpeed: 0.88,
    floatPhase: 4.4,
    orbitRadius: 0.11,
    minTier: 'desktop',
  },
  // Layer 3: Background
  {
    id: 'nintendo',
    name: 'Nintendo',
    persianName: 'نینتندو',
    categoryLabel: 'اشتراک گیمینگ',
    focusMode: 'subscriptions',
    depthLayer: 'background',
    position: [-2.52, 2.55, -1.75],
    rotation: [0.1, 0.22, 0.02],
    scale: 0.56,
    parallaxMultiplier: 0.38,
    accentHex: 0xc98a78,
    floatSpeed: 0.68,
    floatPhase: 5.1,
    orbitRadius: 0.09,
    minTier: 'desktop',
  },
  {
    id: 'epic',
    name: 'Epic Games',
    persianName: 'اپیک گیمز',
    categoryLabel: 'خدمات بازی',
    focusMode: 'services',
    depthLayer: 'background',
    position: [-4.65, 2.18, -2.05],
    rotation: [0.08, 0.32, -0.03],
    scale: 0.55,
    parallaxMultiplier: 0.34,
    accentHex: 0xe2b96f,
    floatSpeed: 0.72,
    floatPhase: 0.9,
    orbitRadius: 0.09,
    minTier: 'desktop',
  },
];

export const HERO_CAMERA_POSES: Record<HeroFocusMode, CameraPose> = {
  overview: {
    x: -0.35,
    y: 1.05,
    z: 10.4,
    lookAtX: 0.75,
    lookAtY: 0.25,
    lookAtZ: 0,
  },
  accounts: {
    x: -1.15,
    y: 1.25,
    z: 9.2,
    lookAtX: 0.3,
    lookAtY: 0.4,
    lookAtZ: 0.25,
  },
  subscriptions: {
    x: -0.65,
    y: 0.65,
    z: 9.5,
    lookAtX: 0.5,
    lookAtY: -0.05,
    lookAtZ: 0.2,
  },
  services: {
    x: 0.1,
    y: 1.18,
    z: 9.4,
    lookAtX: 0.85,
    lookAtY: 0.32,
    lookAtZ: 0.2,
  },
};

export function getDeviceTier(viewportWidth: number): DeviceTier {
  if (viewportWidth < 768) return 'mobile';
  if (viewportWidth < 1024) return 'tablet';
  return 'desktop';
}

export function getVisibleBrandsForTier(tier: DeviceTier): BrandPlaqueSpec[] {
  if (tier === 'desktop') return [...BRAND_PLAQUE_SPECS];
  if (tier === 'tablet') {
    return BRAND_PLAQUE_SPECS.filter(
      (b) => b.minTier === 'mobile' || b.minTier === 'tablet',
    );
  }
  return BRAND_PLAQUE_SPECS.filter((b) => b.minTier === 'mobile');
}

export function getParticleCountForTier(tier: DeviceTier): number {
  if (tier === 'desktop') return 110;
  if (tier === 'tablet') return 60;
  return 24;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function dampValue(
  current: number,
  target: number,
  lambda: number,
  deltaSeconds: number,
): number {
  if (deltaSeconds <= 0) return current;
  const factor = 1 - Math.exp(-lambda * deltaSeconds);
  return current + (target - current) * factor;
}

export function computeParallaxOffset(
  pointerX: number,
  pointerY: number,
  viewportWidth: number,
  viewportHeight: number,
  maxOffset = 1,
): ParallaxOffset {
  if (viewportWidth <= 0 || viewportHeight <= 0) {
    return { x: 0, y: 0 };
  }
  const normalizedX = clamp((pointerX / viewportWidth) * 2 - 1, -1, 1);
  const normalizedY = clamp((pointerY / viewportHeight) * 2 - 1, -1, 1);
  return {
    x: normalizedX * maxOffset,
    y: -normalizedY * maxOffset,
  };
}

export function shouldUseLightweightHero(
  input: HeroCapabilityInput,
): 'fallback' | '3d' {
  if (input.prefersReducedMotion || !input.webglSupported) {
    return 'fallback';
  }
  return '3d';
}

export function filterCatalogSuggestions(
  query: string,
  items: readonly CatalogPreviewItem[] = SEARCH_SUGGESTIONS,
): CatalogPreviewItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return [...items];
  }
  return items.filter(
    (item) =>
      item.title.toLowerCase().includes(normalized) ||
      item.category.toLowerCase().includes(normalized) ||
      item.platform.toLowerCase().includes(normalized),
  );
}
