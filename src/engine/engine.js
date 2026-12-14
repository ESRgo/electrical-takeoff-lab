/**
 * Calculation Engine — pure, deterministic, DOM-free.
 *
 * Turns device counts from a floor plan into a material takeoff and compares
 * the labor hours under two installation-condition assumptions.
 *
 * Material assemblies, labor units and condition factors are ILLUSTRATIVE
 * training values, not published labor units (such as the NECA Manual of
 * Labor Units). Replace them with your shop's or your course's numbers.
 */
import { SAMPLE_PLANS, DEFAULT_PLAN_ID } from './plans.js';

export { SAMPLE_PLANS, DEFAULT_PLAN_ID };

/** Cable types, the length of one coil, and the label used in the takeoff. */
export const CABLES = Object.freeze({
  'nm-12-2': { label: 'NM-B 12/2', coilFt: 250 },
  'nm-14-2': { label: 'NM-B 14/2', coilFt: 250 },
  'nm-14-3': { label: 'NM-B 14/3', coilFt: 250 },
});

/** Every material the assemblies use. */
export const MATERIALS = Object.freeze({
  'box-1g': { label: 'Box, 1-gang new-work', unit: 'ea' },
  'box-ceiling': { label: 'Box, 4 in. round ceiling', unit: 'ea' },
  'recep-duplex': { label: 'Receptacle, duplex 20 A TR', unit: 'ea' },
  'recep-gfci': { label: 'Receptacle, GFCI 20 A TR', unit: 'ea' },
  'switch-sp': { label: 'Switch, single-pole 15 A', unit: 'ea' },
  'switch-3w': { label: 'Switch, 3-way 15 A', unit: 'ea' },
  'smoke-alarm': { label: 'Smoke alarm, 120 V w/ battery backup', unit: 'ea' },
  'plate-duplex': { label: 'Plate, duplex', unit: 'ea' },
  'plate-decorator': { label: 'Plate, decorator', unit: 'ea' },
  'plate-toggle': { label: 'Plate, toggle', unit: 'ea' },
  'wire-connector': { label: 'Twist-on wire connector', unit: 'ea' },
  'cable-staple': { label: 'Cable staple', unit: 'ea' },
});

/**
 * Countable plan items. Each one is an assembly: the materials one symbol
 * needs, the cable that feeds it, and its labor unit (hours each, new work,
 * rough-in plus trim).
 */
export const ITEMS = Object.freeze({
  receptacle: {
    label: 'Duplex receptacle',
    symbol: 'Duplex receptacle',
    cable: 'nm-12-2',
    laborHours: 0.5,
    materials: { 'box-1g': 1, 'recep-duplex': 1, 'plate-duplex': 1 },
  },
  gfci: {
    label: 'GFCI receptacle',
    symbol: 'GFCI receptacle',
    cable: 'nm-12-2',
    laborHours: 0.6,
    materials: { 'box-1g': 1, 'recep-gfci': 1, 'plate-decorator': 1 },
  },
  switch1p: {
    label: 'Single-pole switch',
    symbol: 'S',
    cable: 'nm-14-2',
    laborHours: 0.45,
    materials: { 'box-1g': 1, 'switch-sp': 1, 'plate-toggle': 1 },
  },
  switch3way: {
    label: '3-way switch',
    symbol: 'S3',
    cable: 'nm-14-3',
    laborHours: 0.6,
    materials: { 'box-1g': 1, 'switch-3w': 1, 'plate-toggle': 1 },
  },
  fixture: {
    label: 'Ceiling light outlet',
    symbol: 'Ceiling outlet',
    cable: 'nm-14-2',
    laborHours: 0.75,
    // The fixture itself is owner-furnished; only the box is taken off.
    materials: { 'box-ceiling': 1 },
  },
  smoke: {
    label: 'Smoke alarm',
    symbol: 'SD',
    cable: 'nm-14-3',
    laborHours: 0.5,
    materials: { 'box-ceiling': 1, 'smoke-alarm': 1 },
  },
});

export const ITEM_KEYS = Object.freeze(Object.keys(ITEMS));

/** Labor hours to pull and secure 100 ft of NM cable, new work. */
export const CABLE_LABOR_HOURS_PER_100FT = 1.0;

/** Twist-on connectors allowed per box (splices, pigtails, grounds). */
export const CONNECTORS_PER_BOX = 3;

/** NEC 334.30: NM cable secured at intervals not over 4½ ft and within 12 in. of each box. */
export const STAPLE_SPACING_FT = 4.5;
export const STAPLE_CITATION =
  'NEC 334.30 — secure NM cable at intervals not exceeding 4½ ft and within 12 in. of every box (2023 edition; verify for your adopted edition)';

/** Installation conditions: multipliers applied to every labor unit. */
export const CONDITIONS = Object.freeze({
  'new-construction': { label: 'New construction, open framing', factor: 1.0 },
  'remodel-open': { label: 'Remodel, open walls', factor: 1.25 },
  'old-work': { label: 'Old work, fished through finished walls', factor: 1.75 },
});

export const DEFAULTS = Object.freeze({
  receptacle: 5,
  gfci: 1,
  switch1p: 2,
  switch3way: 2,
  fixture: 3,
  smoke: 2,
  avgRunFt: 15,
  receptacleCircuits: 2,
  lightingCircuits: 1,
  homeRunFt: 35,
  wastePct: 10,
  conditionA: 'new-construction',
  conditionB: 'old-work',
});

/** Rounds away floating-point noise so 160 × 1.1 = 176, not 176.00000000000003. */
const clean = (x) => Math.round(x * 1e9) / 1e9;

function requireCount(name, value) {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(`${name} must be a whole number of 0 or more (got ${value}).`);
  }
  return value;
}

function requirePositive(name, value) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a finite number greater than 0 (got ${value}).`);
  }
  return value;
}

function requireCondition(name, value) {
  if (!Object.prototype.hasOwnProperty.call(CONDITIONS, value)) {
    throw new RangeError(`${name} must be one of ${Object.keys(CONDITIONS).join(', ')} (got ${value}).`);
  }
  return value;
}

/** The answer key for a sample plan: how many of each item its drawing shows. */
export function countPlan(planId) {
  const plan = SAMPLE_PLANS[planId];
  if (!plan) throw new RangeError(`Unknown plan: ${planId}`);
  const counts = Object.fromEntries(ITEM_KEYS.map((k) => [k, 0]));
  for (const d of plan.devices) counts[d.type] += 1;
  return counts;
}

/** Compares a learner's counts with the plan's answer key, item by item. */
export function checkCounts(planId, counts) {
  const key = countPlan(planId);
  const rows = ITEM_KEYS.map((k) => ({
    item: k,
    label: ITEMS[k].label,
    expected: key[k],
    entered: counts[k],
    ok: counts[k] === key[k],
  }));
  return { planId, rows, allCorrect: rows.every((r) => r.ok) };
}

/**
 * Cable takeoff. Each device gets one average run of its assembly's cable;
 * each circuit adds one home run (receptacle circuits in 12/2, lighting in 14/2).
 * Waste is added per cable type, then rounded up to whole feet and whole coils.
 */
export function takeoffCable(state) {
  const net = Object.fromEntries(Object.keys(CABLES).map((c) => [c, 0]));
  for (const k of ITEM_KEYS) net[ITEMS[k].cable] += state[k] * state.avgRunFt;
  net['nm-12-2'] += state.receptacleCircuits * state.homeRunFt;
  net['nm-14-2'] += state.lightingCircuits * state.homeRunFt;

  const rows = Object.entries(CABLES).map(([id, meta]) => {
    const netFt = clean(net[id]);
    const orderFt = Math.ceil(clean(netFt * (1 + state.wastePct / 100)));
    return {
      id,
      label: meta.label,
      netFt,
      orderFt,
      coils: Math.ceil(orderFt / meta.coilFt),
      coilFt: meta.coilFt,
    };
  });
  const netFt = clean(rows.reduce((s, r) => s + r.netFt, 0));
  return { rows, netFt, orderFt: rows.reduce((s, r) => s + r.orderFt, 0) };
}

/** Device, box, plate and fitting takeoff from the assemblies. */
export function takeoffMaterials(state, cable) {
  const qty = Object.fromEntries(Object.keys(MATERIALS).map((m) => [m, 0]));
  let boxes = 0;
  for (const k of ITEM_KEYS) {
    for (const [m, n] of Object.entries(ITEMS[k].materials)) {
      qty[m] += n * state[k];
      if (m.startsWith('box-')) boxes += n * state[k];
    }
  }
  qty['wire-connector'] = boxes * CONNECTORS_PER_BOX;
  // One staple per 4.5 ft of cable plus one within 12 in. of each box.
  qty['cable-staple'] = Math.ceil(clean(cable.netFt / STAPLE_SPACING_FT)) + boxes;

  const rows = Object.entries(MATERIALS)
    .filter(([m]) => qty[m] > 0)
    .map(([id, meta]) => ({ id, label: meta.label, unit: meta.unit, qty: qty[id] }));
  return { rows, boxes, stapleCitation: STAPLE_CITATION };
}

/** Labor hours for every item and the cable under one installation condition. */
export function estimateLabor(state, cable, conditionId) {
  const { factor, label } = CONDITIONS[conditionId];
  const rows = ITEM_KEYS.map((k) => ({
    item: k,
    label: ITEMS[k].label,
    count: state[k],
    unitHours: ITEMS[k].laborHours,
    hours: clean(state[k] * ITEMS[k].laborHours * factor),
  }));
  rows.push({
    item: 'cable',
    label: 'Cable (per 100 ft)',
    count: clean(cable.netFt / 100),
    unitHours: CABLE_LABOR_HOURS_PER_100FT,
    hours: clean((cable.netFt / 100) * CABLE_LABOR_HOURS_PER_100FT * factor),
  });
  return {
    conditionId,
    label,
    factor,
    rows,
    totalHours: clean(rows.reduce((s, r) => s + r.hours, 0)),
  };
}

/** Validates and normalizes inputs at the engine boundary. */
export function normalize(input = {}) {
  const state = { ...DEFAULTS, ...input };
  for (const k of ITEM_KEYS) requireCount(k, state[k]);
  requirePositive('avgRunFt', state.avgRunFt);
  requireCount('receptacleCircuits', state.receptacleCircuits);
  requireCount('lightingCircuits', state.lightingCircuits);
  if (!Number.isFinite(state.homeRunFt) || state.homeRunFt < 0) {
    throw new RangeError(`homeRunFt must be 0 or more (got ${state.homeRunFt}).`);
  }
  if (!Number.isFinite(state.wastePct) || state.wastePct < 0 || state.wastePct > 100) {
    throw new RangeError(`wastePct must be between 0 and 100 (got ${state.wastePct}).`);
  }
  requireCondition('conditionA', state.conditionA);
  requireCondition('conditionB', state.conditionB);
  return state;
}

/**
 * Single entry point: validates inputs, runs every module, and collects warnings.
 * Returns one result object that every presentation layer reads from.
 */
export function solveAll(input = {}) {
  const state = normalize(input);
  const warnings = [];

  const cable = takeoffCable(state);
  const materials = takeoffMaterials(state, cable);
  const laborA = estimateLabor(state, cable, state.conditionA);
  const laborB = estimateLabor(state, cable, state.conditionB);
  const diffHours = clean(laborB.totalHours - laborA.totalHours);
  const comparison = {
    diffHours,
    diffPct: laborA.totalHours > 0 ? clean((diffHours / laborA.totalHours) * 100) : null,
  };

  const receptacles = state.receptacle + state.gfci;
  if (receptacles > 0 && state.receptacleCircuits === 0) {
    warnings.push({
      code: 'NO-RECEPTACLE-CIRCUIT',
      level: 'warn',
      message: `${receptacles} receptacle(s) are counted but no receptacle circuit has a home run.`,
    });
  }
  const lighting = state.switch1p + state.switch3way + state.fixture + state.smoke;
  if (lighting > 0 && state.lightingCircuits === 0) {
    warnings.push({
      code: 'NO-LIGHTING-CIRCUIT',
      level: 'warn',
      message: `${lighting} lighting device(s) are counted but no lighting circuit has a home run.`,
    });
  }
  if (state.switch3way % 2 === 1) {
    warnings.push({
      code: 'ODD-3WAY',
      level: 'info',
      message: '3-way switches come in pairs (a 4-way may sit between them). Check the plan for a missed S3.',
    });
  }
  if (state.wastePct < 5) {
    warnings.push({
      code: 'LOW-WASTE',
      level: 'info',
      message: `A ${state.wastePct} % waste allowance leaves little for drops at boxes and routing around framing.`,
    });
  }

  return { input: state, cable, materials, laborA, laborB, comparison, warnings };
}
