/**
 * Plan view — draws a sample floor plan and its symbol legend as SVG.
 * Presentation only: it reads plan data from the engine and does no math
 * beyond converting feet to drawing units.
 */
const SVG_NS = 'http://www.w3.org/2000/svg';
const PX_PER_FT = 30;
const PAD = 14;

function el(name, attrs = {}, text) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Simplified plan symbols, loosely after common architectural electrical symbols. */
function symbol(type, cx, cy) {
  const g = el('g', { class: `sym sym-${type}` });
  const r = 7;
  switch (type) {
    case 'receptacle':
      g.append(
        el('circle', { cx, cy, r }),
        el('line', { x1: cx - r - 4, y1: cy - 3, x2: cx + r + 4, y2: cy - 3 }),
        el('line', { x1: cx - r - 4, y1: cy + 3, x2: cx + r + 4, y2: cy + 3 }),
      );
      break;
    case 'gfci':
      g.append(
        el('circle', { cx, cy, r }),
        el('line', { x1: cx - r - 4, y1: cy - 3, x2: cx + r + 4, y2: cy - 3 }),
        el('line', { x1: cx - r - 4, y1: cy + 3, x2: cx + r + 4, y2: cy + 3 }),
        el('text', { x: cx, y: cy + 19, class: 'sym-label' }, 'GFI'),
      );
      break;
    case 'switch1p':
      g.append(el('text', { x: cx, y: cy + 5, class: 'sym-letter' }, 'S'));
      break;
    case 'switch3way':
      g.append(el('text', { x: cx, y: cy + 5, class: 'sym-letter' }, 'S₃'));
      break;
    case 'fixture':
      g.append(
        el('circle', { cx, cy, r: r + 2 }),
        el('line', { x1: cx - 6, y1: cy - 6, x2: cx + 6, y2: cy + 6 }),
        el('line', { x1: cx - 6, y1: cy + 6, x2: cx + 6, y2: cy - 6 }),
      );
      break;
    case 'smoke':
      g.append(el('circle', { cx, cy, r: r + 3 }), el('text', { x: cx, y: cy + 4, class: 'sym-small' }, 'SD'));
      break;
    default:
      g.append(el('circle', { cx, cy, r }));
  }
  return g;
}

export function renderPlan(svg, plan) {
  const ft = (v) => PAD + v * PX_PER_FT;
  const w = plan.widthFt * PX_PER_FT + PAD * 2;
  const h = plan.depthFt * PX_PER_FT + PAD * 2;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.replaceChildren();

  const walls = el('g', { class: 'walls' });
  for (const room of plan.rooms) {
    walls.append(
      el('rect', { x: ft(room.x), y: ft(room.y), width: room.w * PX_PER_FT, height: room.h * PX_PER_FT }),
    );
  }
  svg.append(walls);

  // Door openings: paint over the wall with the background color.
  const doors = el('g', { class: 'doors' });
  for (const d of plan.doors) {
    doors.append(el('line', { x1: ft(d.x1), y1: ft(d.y1), x2: ft(d.x2), y2: ft(d.y2) }));
  }
  svg.append(doors);

  const labels = el('g', { class: 'room-labels' });
  for (const room of plan.rooms) {
    labels.append(el('text', { x: ft(room.x + room.w / 2), y: ft(room.y + room.h) - 10 }, room.name));
  }
  svg.append(labels);

  const devices = el('g', { class: 'devices' });
  for (const d of plan.devices) devices.append(symbol(d.type, ft(d.x), ft(d.y)));
  svg.append(devices);
}

export function renderLegend(list, items) {
  list.replaceChildren();
  for (const [type, item] of Object.entries(items)) {
    const li = document.createElement('li');
    const svg = el('svg', { viewBox: '0 0 40 40', width: 28, height: 28, 'aria-hidden': 'true' });
    svg.append(symbol(type, 20, type === 'gfci' ? 15 : 20));
    li.append(svg, document.createTextNode(item.label));
    list.append(li);
  }
}
