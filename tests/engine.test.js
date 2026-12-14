import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine/engine.js';

// Golden vectors: hand-checked reference results. Replace these with
// worked examples from your topic's textbook or code handbook.

test('Golden vector: 120 V × 16 A single-phase resistive load', () => {
  const r = E.solveAll({ system: 'single-phase', volts: 120, amps: 16, powerFactor: 1 });
  assert.equal(r.power.va, 1920);
  assert.equal(r.power.watts, 1920);
  assert.equal(r.power.ohms, 7.5);
  assert.deepEqual(r.warnings, []);
});

test('Golden vector: 480 V × 10 A three-phase at 0.85 pf', () => {
  const r = E.solveAll({ system: 'three-phase', volts: 480, amps: 10, powerFactor: 0.85 });
  assert.ok(Math.abs(r.power.va - 8313.84) < 0.01);
  assert.ok(Math.abs(r.power.watts - 7066.77) < 0.01);
  assert.equal(r.power.ohms, null);
});

test('Rule check returns a warning that carries its citation', () => {
  const r = E.solveAll({ volts: 120, amps: 18, breakerAmps: 20 });
  assert.equal(r.warnings.length, 1);
  assert.equal(r.warnings[0].code, 'EXAMPLE-CONTINUOUS-LOAD');
  assert.match(r.warnings[0].citation, /210\.20/);
});

test('Invalid inputs are rejected, not silently computed', () => {
  assert.throws(() => E.solveAll({ volts: 0 }), RangeError);
  assert.throws(() => E.solveAll({ amps: -5 }), RangeError);
  assert.throws(() => E.solveAll({ powerFactor: 1.2 }), RangeError);
  assert.throws(() => E.solveAll({ system: 'two-phase' }), RangeError);
});
