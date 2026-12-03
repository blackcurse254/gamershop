import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp,
  computeParallaxOffset,
  dampValue,
  filterCatalogSuggestions,
  HERO_CAMERA_POSES,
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

test('shouldUseLightweightHero respects mobile, reduced-motion, and WebGL support', () => {
  assert.equal(
    shouldUseLightweightHero({
      isMobileViewport: false,
      prefersReducedMotion: false,
      webglSupported: true,
    }),
    '3d',
  );
  assert.equal(
    shouldUseLightweightHero({
      isMobileViewport: true,
      prefersReducedMotion: false,
      webglSupported: true,
    }),
    'fallback',
  );
  assert.equal(
    shouldUseLightweightHero({
      isMobileViewport: false,
      prefersReducedMotion: true,
      webglSupported: true,
    }),
    'fallback',
  );
  assert.equal(
    shouldUseLightweightHero({
      isMobileViewport: false,
      prefersReducedMotion: false,
      webglSupported: false,
    }),
    'fallback',
  );
});

test('HERO_CAMERA_POSES frames 3D cluster clear of left-aligned copy', () => {
  for (const mode of ['overview', 'games', 'giftcards'] as const) {
    const pose = HERO_CAMERA_POSES[mode];
    assert.ok(pose.lookAtX < 0, `${mode} lookAtX should keep cluster right-biased`);
    assert.ok(pose.z > 6, `${mode} camera z should keep healthy FOV distance`);
  }
});

test('filterCatalogSuggestions filters by title, category, or platform', () => {
  const all = filterCatalogSuggestions('');
  assert.ok(all.length >= 4);

  const cards = filterCatalogSuggestions('Gift Card');
  assert.ok(cards.length >= 1);
  assert.ok(cards.every((item) => item.category === 'Gift Card'));

  const none = filterCatalogSuggestions('nonexistent-xyz-game');
  assert.equal(none.length, 0);
});
