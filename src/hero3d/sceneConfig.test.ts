import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BRAND_PLAQUE_SPECS,
  clamp,
  computeParallaxOffset,
  dampValue,
  filterCatalogSuggestions,
  formatJalaliDate,
  formatPersianNumber,
  formatToman,
  getDeviceTier,
  getParticleCountForTier,
  getVisibleBrandsForTier,
  HERO_CAMERA_POSES,
  NAV_LINKS,
  shouldUseLightweightHero,
} from './sceneConfig';

test('clamp constrains values to [min, max]', () => {
  assert.equal(clamp(5, 0, 10), 5);
  assert.equal(clamp(-4, 0, 10), 0);
  assert.equal(clamp(19, 0, 10), 10);
});

test('dampValue approaches target smoothly and returns current on zero delta', () => {
  assert.equal(dampValue(2, 10, 5, 0), 2);
  const next = dampValue(0, 10, 5, 0.1);
  assert.ok(next > 0 && next < 10);
  const settled = dampValue(0, 10, 5, 10);
  assert.ok(settled > 9.99);
});

test('computeParallaxOffset normalizes and inverts Y cleanly', () => {
  const center = computeParallaxOffset(720, 450, 1440, 900, 1);
  assert.equal(center.x, 0);
  assert.equal(center.y, -0);

  const topLeft = computeParallaxOffset(0, 0, 1440, 900, 0.5);
  assert.equal(topLeft.x, -0.5);
  assert.equal(topLeft.y, 0.5);

  const clamped = computeParallaxOffset(3000, 3000, 1440, 900, 1);
  assert.equal(clamped.x, 1);
  assert.equal(clamped.y, -1);

  const zeroViewport = computeParallaxOffset(100, 100, 0, 0);
  assert.deepEqual(zeroViewport, { x: 0, y: 0 });
});

test('shouldUseLightweightHero respects reduced-motion and WebGL support', () => {
  assert.equal(
    shouldUseLightweightHero({
      prefersReducedMotion: false,
      webglSupported: true,
    }),
    '3d',
  );
  assert.equal(
    shouldUseLightweightHero({
      prefersReducedMotion: true,
      webglSupported: true,
    }),
    'fallback',
  );
  assert.equal(
    shouldUseLightweightHero({
      prefersReducedMotion: false,
      webglSupported: false,
    }),
    'fallback',
  );
});

test('getDeviceTier, getVisibleBrandsForTier, and getParticleCountForTier scale responsibly across devices', () => {
  assert.equal(getDeviceTier(390), 'mobile');
  assert.equal(getDeviceTier(767), 'mobile');
  assert.equal(getDeviceTier(768), 'tablet');
  assert.equal(getDeviceTier(1023), 'tablet');
  assert.equal(getDeviceTier(1024), 'desktop');
  assert.equal(getDeviceTier(1440), 'desktop');

  const desktopBrands = getVisibleBrandsForTier('desktop');
  const tabletBrands = getVisibleBrandsForTier('tablet');
  const mobileBrands = getVisibleBrandsForTier('mobile');

  assert.equal(desktopBrands.length, 7);
  assert.equal(tabletBrands.length, 4);
  assert.equal(mobileBrands.length, 3);

  assert.ok(getParticleCountForTier('desktop') > getParticleCountForTier('tablet'));
  assert.ok(getParticleCountForTier('tablet') > getParticleCountForTier('mobile'));
});

test('BRAND_PLAQUE_SPECS include all 7 platforms across 3 depth layers on the left side for RTL', () => {
  const ids = BRAND_PLAQUE_SPECS.map((b) => b.id);
  assert.deepEqual(ids, [
    'playstation',
    'steam',
    'xbox',
    'apple',
    'google-play',
    'nintendo',
    'epic',
  ]);

  const layers = new Set(BRAND_PLAQUE_SPECS.map((b) => b.depthLayer));
  assert.deepEqual(layers, new Set(['foreground', 'midground', 'background']));

  for (const spec of BRAND_PLAQUE_SPECS) {
    assert.ok(spec.position[0] < 0, `${spec.id} should sit on the left side (x < 0) in RTL`);
  }
});

test('HERO_CAMERA_POSES frames 3D cluster on the left side for RTL layout', () => {
  for (const mode of ['overview', 'accounts', 'subscriptions', 'services'] as const) {
    const pose = HERO_CAMERA_POSES[mode];
    assert.ok(pose.lookAtX > 0, `${mode} lookAtX should keep 3D cluster left-balanced in RTL`);
    assert.ok(pose.z > 6, `${mode} camera z should keep healthy FOV distance`);
  }
});

test('Iranian localization helpers format Persian numbers, Toman currency, and Jalali dates', () => {
  assert.equal(formatPersianNumber(123), '۱۲۳');
  const price = formatToman(3400000);
  assert.ok(price.includes('تومان'));
  assert.ok(price.includes('۳'));

  const jalali = formatJalaliDate(new Date('2026-03-21T12:00:00Z'));
  assert.ok(jalali.includes('۱۴۰۵'));
});

test('NAV_LINKS use account, subscription, and service categories', () => {
  const labels = NAV_LINKS.map((l) => l.label);
  assert.deepEqual(labels, [
    'اکانت قانونی',
    'اشتراک گیمینگ',
    'خدمات بازی',
    'گیفت کارت و شارژ',
  ]);
});

test('filterCatalogSuggestions filters Persian titles and categories', () => {
  const all = filterCatalogSuggestions('');
  assert.ok(all.length >= 4);

  const cards = filterCatalogSuggestions('اشتراک گیمینگ');
  assert.ok(cards.length >= 1);
  assert.ok(cards.every((item) => item.category === 'اشتراک گیمینگ'));

  const none = filterCatalogSuggestions('محصول-ناموجود-تست');
  assert.equal(none.length, 0);
});
