import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine/engine.js';

const close = (actual, expected, tol = 1e-9) =>
  assert.ok(Math.abs(actual - expected) < tol, `expected ${expected}, got ${actual}`);

// Worked example: sample plan A (bedroom, bath and hall) with the defaults.
// 5 receptacles, 1 GFCI, 2 single-pole, 2 three-way, 3 ceiling outlets, 2 smoke alarms,
// 15 ft average run, 2 receptacle + 1 lighting home runs of 35 ft, 10 % waste.
//
// Cable (net):   12/2 = (5 + 1) × 15 + 2 × 35 = 160 ft
//                14/2 = (2 + 3) × 15 + 1 × 35 = 110 ft
//                14/3 = (2 + 2) × 15          =  60 ft   → 330 ft total
// With 10 % waste: 176, 121, 66 ft → one 250 ft coil of each.
// Boxes: 10 one-gang + 5 ceiling = 15 → 45 connectors.
// Staples: ceil(330 / 4.5) = 74, plus 15 (one per box) = 89.
// Labor (new construction, × 1.00):
//   2.5 + 0.6 + 0.9 + 1.2 + 2.25 + 1.0 = 8.45 h devices, 3.3 h cable → 11.75 h
// Labor (old work, × 1.75): 11.75 × 1.75 = 20.5625 h → difference 8.8125 h (75 %).

test('Golden vector: sample plan A answer key', () => {
  assert.deepEqual(E.countPlan('bed-bath-hall'), {
    receptacle: 5, gfci: 1, switch1p: 2, switch3way: 2, fixture: 3, smoke: 2,
  });
});

test('Golden vector: sample plan A cable takeoff', () => {
  const { cable } = E.solveAll();
  const byId = Object.fromEntries(cable.rows.map((r) => [r.id, r]));
  assert.equal(byId['nm-12-2'].netFt, 160);
  assert.equal(byId['nm-14-2'].netFt, 110);
  assert.equal(byId['nm-14-3'].netFt, 60);
  assert.equal(byId['nm-12-2'].orderFt, 176);
  assert.equal(byId['nm-14-2'].orderFt, 121);
  assert.equal(byId['nm-14-3'].orderFt, 66);
  assert.equal(cable.netFt, 330);
  assert.equal(cable.orderFt, 363);
  for (const r of cable.rows) assert.equal(r.coils, 1);
});

test('Golden vector: sample plan A material takeoff', () => {
  const { materials } = E.solveAll();
  const qty = Object.fromEntries(materials.rows.map((r) => [r.id, r.qty]));
  assert.equal(materials.boxes, 15);
  assert.equal(qty['box-1g'], 10);
  assert.equal(qty['box-ceiling'], 5);
  assert.equal(qty['recep-duplex'], 5);
  assert.equal(qty['recep-gfci'], 1);
  assert.equal(qty['switch-sp'], 2);
  assert.equal(qty['switch-3w'], 2);
  assert.equal(qty['smoke-alarm'], 2);
  assert.equal(qty['plate-duplex'], 5);
  assert.equal(qty['plate-decorator'], 1);
  assert.equal(qty['plate-toggle'], 4);
  assert.equal(qty['wire-connector'], 45);
  assert.equal(qty['cable-staple'], 89);
  assert.match(materials.stapleCitation, /334\.30/);
});

test('Golden vector: sample plan A labor under two assumptions', () => {
  const r = E.solveAll();
  close(r.laborA.totalHours, 11.75);
  close(r.laborB.totalHours, 20.5625);
  close(r.comparison.diffHours, 8.8125);
  close(r.comparison.diffPct, 75);
  assert.deepEqual(r.warnings, []);
});

test('Waste is rounded up to whole feet and whole coils', () => {
  // 20 receptacles × 15 ft + 1 × 35 ft = 335 ft; × 1.10 = 368.5 → 369 ft → 2 coils.
  const r = E.solveAll({
    receptacle: 20, gfci: 0, switch1p: 0, switch3way: 0, fixture: 0, smoke: 0,
    receptacleCircuits: 1, lightingCircuits: 0,
  });
  const row = r.cable.rows.find((x) => x.id === 'nm-12-2');
  assert.equal(row.netFt, 335);
  assert.equal(row.orderFt, 369);
  assert.equal(row.coils, 2);
});

test('checkCounts flags each item that differs from the answer key', () => {
  const counts = { ...E.countPlan('bed-bath-hall'), receptacle: 4, smoke: 1 };
  const check = E.checkCounts('bed-bath-hall', counts);
  assert.equal(check.allCorrect, false);
  assert.deepEqual(check.rows.filter((r) => !r.ok).map((r) => r.item), ['receptacle', 'smoke']);
  assert.equal(E.checkCounts('bed-bath-hall', E.countPlan('bed-bath-hall')).allCorrect, true);
});

test('Rule checks raise warnings for missing home runs and odd 3-ways', () => {
  const r = E.solveAll({ receptacleCircuits: 0, lightingCircuits: 0, switch3way: 1, wastePct: 2 });
  assert.deepEqual(
    r.warnings.map((w) => w.code),
    ['NO-RECEPTACLE-CIRCUIT', 'NO-LIGHTING-CIRCUIT', 'ODD-3WAY', 'LOW-WASTE'],
  );
});

test('Invalid inputs are rejected, not silently computed', () => {
  assert.throws(() => E.solveAll({ receptacle: -1 }), RangeError);
  assert.throws(() => E.solveAll({ fixture: 2.5 }), RangeError);
  assert.throws(() => E.solveAll({ avgRunFt: 0 }), RangeError);
  assert.throws(() => E.solveAll({ homeRunFt: -10 }), RangeError);
  assert.throws(() => E.solveAll({ wastePct: 150 }), RangeError);
  assert.throws(() => E.solveAll({ conditionA: 'underwater' }), RangeError);
  assert.throws(() => E.countPlan('no-such-plan'), RangeError);
});
