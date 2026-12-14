/**
 * Controller — DOM wiring only.
 * Reads inputs → Engine.solveAll() → renders the result. No math lives here.
 * DOM IDs must stay in sync with index.html.
 */
import * as Engine from '../engine/engine.js';
import { decodeConfigFromUrl, encodeConfigToUrl } from './urlConfig.js';

const $ = (id) => document.getElementById(id);

const fmt = (value, digits = 2) =>
  value === null || value === undefined
    ? '—'
    : Number(value).toLocaleString(undefined, { maximumFractionDigits: digits });

function readInputs() {
  return {
    system: $('in-system').value,
    volts: Number($('in-volts').value),
    amps: Number($('in-amps').value),
    powerFactor: Number($('in-pf').value),
  };
}

function writeInputs(state) {
  $('in-system').value = state.system;
  $('in-volts').value = state.volts;
  $('in-amps').value = state.amps;
  $('in-pf').value = state.powerFactor;
}

function renderWarnings(warnings, error) {
  const stack = $('warnings');
  stack.replaceChildren();
  const items = error ? [{ level: 'danger', message: error.message }] : warnings;
  for (const w of items) {
    const div = document.createElement('div');
    div.className = `alert alert-${w.level}`;
    div.textContent = w.citation ? `${w.message} (${w.citation})` : w.message;
    stack.append(div);
  }
}

function render(result) {
  $('out-va').textContent = fmt(result.power.va);
  $('out-watts').textContent = fmt(result.power.watts);
  $('out-ohms').textContent = fmt(result.power.ohms, 3);
  $('out-formula').textContent = result.power.formula;
}

function update() {
  const state = readInputs();
  try {
    const result = Engine.solveAll(state);
    render(result);
    renderWarnings(result.warnings);
    encodeConfigToUrl(state);
  } catch (err) {
    renderWarnings([], err);
  }
}

function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try {
    localStorage.setItem('theme', next);
  } catch {
    /* storage unavailable: theme just won't persist */
  }
}

export function initApp() {
  try {
    const saved = localStorage.getItem('theme');
    if (saved) document.documentElement.dataset.theme = saved;
  } catch {
    /* ignore */
  }

  writeInputs(decodeConfigFromUrl(Engine.DEFAULTS));
  $('calc-form').addEventListener('input', update);
  $('btn-reset').addEventListener('click', () => {
    writeInputs(Engine.DEFAULTS);
    update();
  });
  $('btn-theme').addEventListener('click', toggleTheme);

  // Handy for console experiments: TemplateEngine.solveAll({ volts: 240, amps: 10 })
  window.TemplateEngine = Engine;
  update();
}
