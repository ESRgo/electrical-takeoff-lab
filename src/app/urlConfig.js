/**
 * URL Query-String Configuration Codec
 * Serializes and hydrates calculator state so any setup can be shared as a link.
 * Add one PARAM_MAP entry per input; invalid values fall back to defaults.
 */
import { SYSTEMS } from '../engine/engine.js';

const PARAM_MAP = [
  { param: 'sys', key: 'system', type: 'system' },
  { param: 'v', key: 'volts', type: 'positive' },
  { param: 'a', key: 'amps', type: 'positive' },
  { param: 'pf', key: 'powerFactor', type: 'fraction' },
];

export const PARAM_KEYS = PARAM_MAP.map((entry) => entry.param);

function parseParamValue(raw, type) {
  if (raw === null || raw === '') return undefined;

  if (type === 'system') {
    return Object.prototype.hasOwnProperty.call(SYSTEMS, raw) ? raw : undefined;
  }

  const num = Number(raw);
  if (!Number.isFinite(num)) return undefined;

  if (type === 'positive') return num > 0 ? num : undefined;
  if (type === 'fraction') return num > 0 && num <= 1 ? num : undefined;
  if (type === 'finite') return num;
  return undefined;
}

/** Encodes state into URL query parameters and, in a browser, updates history. */
export function encodeConfigToUrl(state, options = {}) {
  const hasWindow = typeof window !== 'undefined';
  const pathname = options.pathname ?? (hasWindow ? window.location.pathname : '/');
  const origin = options.origin ?? (hasWindow ? window.location.origin : '');
  const updateHistory = options.updateHistory ?? hasWindow;

  const params = new URLSearchParams();
  for (const { param, key } of PARAM_MAP) {
    const val = state[key];
    if (val !== undefined && val !== null && val !== '') {
      params.set(param, String(val));
    }
  }

  const query = params.toString();
  const newUrl = query ? `${pathname}?${query}` : pathname;

  if (updateHistory && hasWindow && window.history?.replaceState) {
    window.history.replaceState({}, '', newUrl);
    return window.location.href;
  }
  return `${origin}${newUrl}`;
}

/** Hydrates state from URL query parameters, falling back to `defaults`. */
export function decodeConfigFromUrl(defaults, options = {}) {
  const search = options.search ?? (typeof window !== 'undefined' ? window.location.search : '');
  const params = new URLSearchParams(search);
  const hydrated = { ...defaults };

  for (const { param, key, type } of PARAM_MAP) {
    if (!params.has(param)) continue;
    const parsed = parseParamValue(params.get(param), type);
    if (parsed !== undefined) hydrated[key] = parsed;
  }
  return hydrated;
}
