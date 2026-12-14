/**
 * Controller — DOM wiring only.
 * Reads inputs → Engine.solveAll() → renders the result. No math lives here.
 * DOM IDs must stay in sync with index.html.
 */
import * as Engine from '../engine/engine.js';
import { decodeConfigFromUrl, encodeConfigToUrl } from './urlConfig.js';
import { renderPlan, renderLegend } from './planView.js';

const $ = (id) => document.getElementById(id);

const PLAN_ID = Engine.DEFAULT_PLAN_ID;
const COUNT_KEYS = Engine.ITEM_KEYS;
const NUMBER_KEYS = ['avgRunFt', 'receptacleCircuits', 'lightingCircuits', 'homeRunFt', 'wastePct'];
const SELECT_KEYS = ['conditionA', 'conditionB'];

/** A blank takeoff: the learner counts the plan; every assumption keeps its default. */
const BLANK = Object.freeze({
  ...Engine.DEFAULTS,
  ...Object.fromEntries(COUNT_KEYS.map((k) => [k, 0])),
});

const fmt = (value, digits = 2) =>
  value === null || value === undefined
    ? '—'
    : Number(value).toLocaleString(undefined, { maximumFractionDigits: digits });

function readInputs() {
  const state = {};
  for (const k of [...COUNT_KEYS, ...NUMBER_KEYS]) state[k] = Number($(`in-${k}`).value);
  for (const k of SELECT_KEYS) state[k] = $(`in-${k}`).value;
  return state;
}

function writeInputs(state) {
  for (const k of [...COUNT_KEYS, ...NUMBER_KEYS, ...SELECT_KEYS]) $(`in-${k}`).value = state[k];
}

function cell(tag, text, className) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (className) el.className = className;
  return el;
}

function row(cells) {
  const tr = document.createElement('tr');
  tr.append(...cells);
  return tr;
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
  $('out-cable').replaceChildren(
    ...result.cable.rows.map((r) =>
      row([
        cell('td', r.label),
        cell('td', fmt(r.netFt, 1), 'num'),
        cell('td', fmt(r.orderFt, 0), 'num'),
        cell('td', `${r.coils} × ${r.coilFt}`, 'num'),
      ]),
    ),
  );
  $('out-materials').replaceChildren(
    ...result.materials.rows.map((r) => row([cell('td', r.label), cell('td', fmt(r.qty, 0), 'num')])),
  );
  $('out-staple-cite').textContent = `Staples: ${result.materials.stapleCitation}.`;

  const { laborA, laborB, comparison } = result;
  $('out-head-a').textContent = `A ×${laborA.factor}`;
  $('out-head-b').textContent = `B ×${laborB.factor}`;
  $('out-head-a').title = laborA.label;
  $('out-head-b').title = laborB.label;
  $('out-labor').replaceChildren(
    ...laborA.rows.map((a, i) =>
      row([
        cell('td', a.label),
        cell('td', fmt(a.count, 2), 'num'),
        cell('td', fmt(a.unitHours, 2), 'num'),
        cell('td', fmt(a.hours, 2), 'num'),
        cell('td', fmt(laborB.rows[i].hours, 2), 'num'),
      ]),
    ),
  );
  $('out-total-a').textContent = fmt(laborA.totalHours, 2);
  $('out-total-b').textContent = fmt(laborB.totalHours, 2);
  const sign = comparison.diffHours > 0 ? '+' : '';
  $('out-diff').textContent =
    comparison.diffPct === null
      ? `${sign}${fmt(comparison.diffHours, 2)} h`
      : `${sign}${fmt(comparison.diffHours, 2)} h (${sign}${fmt(comparison.diffPct, 1)} %)`;
}

function renderCountCheck(check) {
  const box = $('count-check');
  box.replaceChildren();
  if (!check) return;
  const head = document.createElement('p');
  head.className = `alert ${check.allCorrect ? 'alert-info' : 'alert-warn'}`;
  head.textContent = check.allCorrect
    ? 'Every count matches the plan.'
    : 'Some counts differ from the plan. Recount the symbols marked below.';
  box.append(head);
  const list = document.createElement('ul');
  list.className = 'check-list';
  for (const r of check.rows) {
    const li = document.createElement('li');
    li.className = r.ok ? 'ok' : 'miss';
    // Don't reveal the expected number: say whether the count is high or low.
    const hint = r.ok ? 'correct' : r.entered > r.expected ? 'too many' : 'too few';
    li.textContent = `${r.ok ? '✓' : '✗'} ${r.label}: ${hint}`;
    list.append(li);
  }
  box.append(list);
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

function fillConditionSelects() {
  for (const k of SELECT_KEYS) {
    const select = $(`in-${k}`);
    select.replaceChildren(
      ...Object.entries(Engine.CONDITIONS).map(([id, c]) => {
        const opt = document.createElement('option');
        opt.value = id;
        opt.textContent = `${c.label} (×${c.factor})`;
        return opt;
      }),
    );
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

  const plan = Engine.SAMPLE_PLANS[PLAN_ID];
  $('plan-label').textContent = `${plan.label} (${plan.widthFt} ft × ${plan.depthFt} ft)`;
  renderPlan($('plan-svg'), plan);
  renderLegend($('plan-legend'), Engine.ITEMS);
  fillConditionSelects();

  writeInputs(decodeConfigFromUrl(BLANK));
  $('calc-form').addEventListener('input', () => {
    renderCountCheck(null);
    update();
  });
  $('btn-check').addEventListener('click', () => {
    renderCountCheck(Engine.checkCounts(PLAN_ID, readInputs()));
  });
  $('btn-answer').addEventListener('click', () => {
    writeInputs({ ...readInputs(), ...Engine.countPlan(PLAN_ID) });
    renderCountCheck(null);
    update();
  });
  $('btn-reset').addEventListener('click', () => {
    writeInputs(BLANK);
    renderCountCheck(null);
    update();
  });
  $('btn-theme').addEventListener('click', toggleTheme);

  // Handy for console experiments: TakeoffEngine.solveAll({ receptacle: 8 })
  window.TakeoffEngine = Engine;
  update();
}
