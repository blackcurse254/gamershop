export type HeroFocusMode = 'overview' | 'games' | 'giftcards';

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
  isMobileViewport: boolean;
  prefersReducedMotion: boolean;
  webglSupported: boolean;
}

export interface NavLinkItem {
  label: string;
  href: string;
  focusMode?: HeroFocusMode;
}

export interface CatalogPreviewItem {
  id: string;
  title: string;
  category: 'PC Key' | 'Console Key' | 'Gift Card' | 'Expansion';
  platform: string;
  price: string;
}

export const NAV_LINKS: readonly NavLinkItem[] = [
  { label: 'Games', href: '#games', focusMode: 'games' },
  { label: 'Gift Cards', href: '#gift-cards', focusMode: 'giftcards' },
  { label: 'DLC & Packs', href: '#dlc', focusMode: 'games' },
  { label: 'Bundles', href: '#bundles', focusMode: 'overview' },
  { label: 'Support', href: '#support', focusMode: 'overview' },
];

export const SEARCH_SUGGESTIONS: readonly CatalogPreviewItem[] = [
  {
    id: 'aetherfall-pc',
    title: 'Aetherfall Protocol',
    category: 'PC Key',
    platform: 'Global Instant Key',
    price: '$49.99',
  },
  {
    id: 'axion-card-50',
    title: 'Axion Wallet Credit — $50',
    category: 'Gift Card',
    platform: 'Digital Voucher',
    price: '$50.00',
  },
  {
    id: 'starforge-deluxe',
    title: 'Starforge Horizon Deluxe',
    category: 'PC Key',
    platform: 'Cross-Region Edition',
    price: '$64.99',
  },
  {
    id: 'nebula-pass-100',
    title: 'Nebula Network Pass — $100',
    category: 'Gift Card',
    platform: 'Instant Code Delivery',
    price: '$100.00',
  },
  {
    id: 'vanguard-rift',
    title: 'Vanguard Rift: Eclipse DLC',
    category: 'Expansion',
    platform: 'Add-On Key',
    price: '$24.99',
  },
];

// Camera targets are shifted slightly left on X so the 3D hero cluster sits cleanly
// in the right/center-right visual field without competing with left-aligned hero typography.
export const HERO_CAMERA_POSES: Record<HeroFocusMode, CameraPose> = {
  overview: {
    x: 0.15,
    y: 1.25,
    z: 9.4,
    lookAtX: -0.75,
    lookAtY: 0.35,
    lookAtZ: 0,
  },
  games: {
    x: 0.95,
    y: 1.55,
    z: 8.2,
    lookAtX: -0.25,
    lookAtY: 0.55,
    lookAtZ: 0.25,
  },
  giftcards: {
    x: -0.35,
    y: 0.95,
    z: 8.4,
    lookAtX: -0.95,
    lookAtY: 0.15,
    lookAtZ: 0.35,
  },
};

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
  if (input.isMobileViewport || input.prefersReducedMotion || !input.webglSupported) {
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
