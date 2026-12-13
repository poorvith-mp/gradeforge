import test from 'node:test';
import assert from 'node:assert/strict';
import { fallBackToStill, getDemoTier, measuredMbps, resetDemoTierForTests, subscribeDemoTier, tierFromConnection, tierFromSpeed } from '../src/utils/demoMedia.ts';

test('the connection picks the 60 fps loop, or the still when it is slow, saving data or offline', () => {
  assert.equal(tierFromConnection({ effectiveType: '4g', downlink: 10 }), 'loop');
  assert.equal(tierFromConnection({ effectiveType: '4g', downlink: 3 }), 'loop');
  assert.equal(tierFromConnection({}), 'loop');
  assert.equal(tierFromConnection({ effectiveType: '4g', downlink: 1.4 }), 'loop'); // Chrome's first guess; page speed decides
  assert.equal(tierFromConnection({ effectiveType: '3g' }), 'still');
  assert.equal(tierFromConnection({ effectiveType: '2g' }), 'still');
  assert.equal(tierFromConnection({ saveData: true }), 'still');
  assert.equal(tierFromConnection({ online: false }), 'still');
});

test('page speed is bytes over busy network time, and below 2 Mbps keeps the stills', () => {
  const e = (responseStart, responseEnd, encodedBodySize, transferSize = encodedBodySize + 300) => ({ responseStart, responseEnd, encodedBodySize, transferSize });
  assert.equal(measuredMbps([e(0, 800, 500000), e(100, 700, 500000), e(2000, 2200, 250000)]), 10);
  assert.equal(measuredMbps([e(0, 100, 100000), e(0, 5000, 90000, 0)]), 8);
  assert.equal(measuredMbps([e(0, 100, 20000)]), null);
  assert.equal(tierFromSpeed(4.5), 'loop');
  assert.equal(tierFromSpeed(1), 'still');
  assert.equal(tierFromSpeed(null), 'loop');
});

test('falling back to stills is shared and only happens once', () => {
  resetDemoTierForTests('loop');
  let heard = 0;
  subscribeDemoTier(() => { heard += 1; });
  fallBackToStill();
  fallBackToStill();
  assert.equal(getDemoTier(), 'still');
  assert.equal(heard, 1);
  resetDemoTierForTests();
});
