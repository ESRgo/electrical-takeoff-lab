/**
 * Calculation Engine — pure, deterministic, DOM-free.
 *
 * This is the only module the tests import. Every calculation in the project
 * lives here; the controller and renderers only display what solveAll() returns.
 *
 * EXAMPLE CONTENT: the Ohm's law / power solver below shows the patterns to keep
 * (input validation, one result object, citations and warnings as data).
 * Replace it with your topic's formulas.
 */

export const SQRT3 = Math.sqrt(3);

export const SYSTEMS = Object.freeze({
  'single-phase': { label: 'Single-phase', multiplier: 1 },
  'three-phase': { label: 'Three-phase', multiplier: SQRT3 },
});

export const DEFAULTS = Object.freeze({
  system: 'single-phase',
  volts: 120,
  amps: 16,
  powerFactor: 1,
});

/** Throws a RangeError unless value is a finite number above zero. */
function requirePositive(name, value) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a finite number greater than 0 (got ${value}).`);
  }
  return value;
}

/**
 * Example module: apparent power, real power, and load resistance.
 * S = k · V · I, P = S · pf, R = V / I (single-phase only), where k = 1 or √3.
 */
export function calculatePower({ system, volts, amps, powerFactor = 1 }) {
  const meta = SYSTEMS[system];
  if (!meta) throw new RangeError(`Unknown system: ${system}`);
  requirePositive('volts', volts);
  requirePositive('amps', amps);
  if (!Number.isFinite(powerFactor) || powerFactor <= 0 || powerFactor > 1) {
    throw new RangeError(`powerFactor must be in (0, 1] (got ${powerFactor}).`);
  }

  const va = meta.multiplier * volts * amps;
  return {
    system,
    va,
    watts: va * powerFactor,
    ohms: system === 'single-phase' ? volts / amps : null,
    formula: system === 'three-phase' ? 'S = √3 · V_L · I_L' : 'S = V · I',
  };
}

/**
 * Example rule check: carries its citation as data so the UI can show it.
 * 80 % continuous-load rule of thumb for a branch circuit.
 */
export function checkContinuousLoad({ amps, breakerAmps }) {
  const limit = breakerAmps * 0.8;
  return {
    limit,
    ok: amps <= limit,
    citation: 'NEC 210.20(A) — continuous load at 125 % (example citation; verify for your topic)',
  };
}

/**
 * Single entry point: validates inputs, runs every module, and collects warnings.
 * Returns one result object that every presentation layer reads from.
 */
export function solveAll(input = {}) {
  const state = { ...DEFAULTS, ...input };
  const warnings = [];

  const power = calculatePower(state);
  let continuous = null;
  if (state.breakerAmps !== undefined) {
    continuous = checkContinuousLoad({ amps: state.amps, breakerAmps: state.breakerAmps });
    if (!continuous.ok) {
      warnings.push({
        code: 'EXAMPLE-CONTINUOUS-LOAD',
        level: 'warn',
        message: `Load of ${state.amps} A exceeds the 80 % limit of ${continuous.limit} A.`,
        citation: continuous.citation,
      });
    }
  }

  return { input: state, power, continuous, warnings };
}
