import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULTS } from '../src/engine/engine.js';
import { encodeConfigToUrl, decodeConfigFromUrl } from '../src/app/urlConfig.js';

test('encodeConfigToUrl and decodeConfigFromUrl round-trip state', () => {
  const state = {
    ...DEFAULTS,
    receptacle: 8,
    avgRunFt: 12.5,
    wastePct: 15,
    conditionA: 'remodel-open',
  };
  const url = encodeConfigToUrl(state, { origin: 'https://example.test', pathname: '/app/', updateHistory: false });
  assert.match(url, /^https:\/\/example\.test\/app\/\?r=8&g=1&/);
  assert.match(url, /run=12\.5/);
  assert.match(url, /ca=remodel-open/);
  const decoded = decodeConfigFromUrl(DEFAULTS, { search: new URL(url).search });
  assert.deepEqual(decoded, state);
});

test('decodeConfigFromUrl ignores invalid parameters and falls back to defaults', () => {
  const decoded = decodeConfigFromUrl(DEFAULTS, {
    search: '?r=-1&g=1.5&run=0&hr=-3&w=101&ca=bogus&cb=',
  });
  assert.deepEqual(decoded, { ...DEFAULTS });
});
