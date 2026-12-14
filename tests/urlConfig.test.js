import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS } from '../src/engine/engine.js';
import { encodeConfigToUrl, decodeConfigFromUrl } from '../src/app/urlConfig.js';

test('encodeConfigToUrl and decodeConfigFromUrl round-trip state', () => {
  const state = { system: 'three-phase', volts: 480, amps: 12.5, powerFactor: 0.9 };
  const url = encodeConfigToUrl(state, { origin: 'https://example.test', pathname: '/app/', updateHistory: false });
  assert.equal(url, 'https://example.test/app/?sys=three-phase&v=480&a=12.5&pf=0.9');
  const decoded = decodeConfigFromUrl(DEFAULTS, { search: new URL(url).search });
  assert.deepEqual(decoded, state);
});

test('decodeConfigFromUrl ignores invalid parameters and falls back to defaults', () => {
  const decoded = decodeConfigFromUrl(DEFAULTS, { search: '?sys=bogus&v=-1&a=abc&pf=2' });
  assert.deepEqual(decoded, { ...DEFAULTS });
});
