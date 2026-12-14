/**
 * Sample floor plans — pure data.
 *
 * Each plan lists its rooms and every device symbol with its position in feet.
 * The answer key (device counts) is derived from the symbol list, so the
 * drawing and the key can never disagree.
 */

export const SAMPLE_PLANS = Object.freeze({
  'bed-bath-hall': {
    id: 'bed-bath-hall',
    label: 'Sample plan A — bedroom, bath and hall',
    widthFt: 20,
    depthFt: 12,
    rooms: [
      { name: 'Bedroom', x: 0, y: 0, w: 12, h: 12 },
      { name: 'Bath', x: 12, y: 0, w: 8, h: 7 },
      { name: 'Hall', x: 12, y: 7, w: 8, h: 5 },
    ],
    // Doorways (gaps drawn in the walls): wall segment from (x1,y1) to (x2,y2).
    doors: [
      { x1: 12, y1: 8, x2: 12, y2: 11 },
      { x1: 14, y1: 7, x2: 16.5, y2: 7 },
      { x1: 20, y1: 8, x2: 20, y2: 11 },
    ],
    devices: [
      // Bedroom: 5 receptacles around the walls, switch by the door, light, smoke alarm
      { type: 'receptacle', x: 2, y: 0.3 },
      { type: 'receptacle', x: 9, y: 0.3 },
      { type: 'receptacle', x: 0.3, y: 6 },
      { type: 'receptacle', x: 4, y: 11.7 },
      { type: 'receptacle', x: 11.7, y: 3.5 },
      { type: 'switch1p', x: 11.4, y: 7.3 },
      { type: 'fixture', x: 6, y: 6 },
      { type: 'smoke', x: 6, y: 3.5 },
      // Bath: GFCI at the vanity, switch by the door, vanity light
      { type: 'gfci', x: 17.5, y: 0.3 },
      { type: 'switch1p', x: 17.2, y: 6.6 },
      { type: 'fixture', x: 17.5, y: 1.5 },
      // Hall: 3-way switches at each end, one light, one smoke alarm
      { type: 'switch3way', x: 12.6, y: 11.4 },
      { type: 'switch3way', x: 19.4, y: 11.4 },
      { type: 'fixture', x: 16, y: 9.5 },
      { type: 'smoke', x: 18.5, y: 9.5 },
    ],
  },
});

export const DEFAULT_PLAN_ID = 'bed-bath-hall';
