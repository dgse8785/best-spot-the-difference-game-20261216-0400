// scenes.js — the four picture-postcard places of Lantern Twins and the
// six levels played across them. A scene is a backdrop plus a list of
// painted pieces; a level names which pieces secretly change on the
// right-hand twin, and how (recolour, vanish, appear, grow, shift).

import {
  paintSky, paintStarField, paintHills, paintGround, paintWater,
  paintElement, KIND_RADIUS,
} from './paint.js';

export const PANEL_W = 560;
export const PANEL_H = 430;

// How far above its base anchor each kind's visual centre sits, so click
// tests and marker rings land on the piece itself (a lighthouse is tall,
// a mushroom is not). Centred kinds anchor at their middle already.
const CENTRE_LIFT = {
  sun: 0, moon: 0, cloud: 0, bird: 0, planet: 0, lantern: 0, lights: 0,
  lighthouse: 72, stall: 62, dome: 58, rocket: 56, anchorsign: 52,
  tree: 52, pine: 48, house: 46, signpost: 42, telescope: 38, tent: 36,
  boat: 30, campfire: 22, barrel: 22, jar: 22, crate: 20, fence: 20,
  cat: 18, mushroom: 16, rock: 14, flowers: 12,
};

export function elementCentre(el) {
  const s = el.s || 1;
  const r = (KIND_RADIUS[el.kind] || 30) * s;
  return { x: el.x, y: el.y - (CENTRE_LIFT[el.kind] ?? 24) * s, r };
}

const HARBOR = {
  id: 'harbor',
  sky: ['#33507e', '#f0a35e'],
  stars: 0,
  hills: { y: 252, color: '#4a5d8a', seed: 11, lift: 46 },
  quay: { y: 292, color: '#8a6a52', fleck: '#77573f', seed: 5 },
  water: { y: 326, color: '#2e6b8a', sparkle: '#ffd98a', seed: 9 },
  elements: [
    { id: 'sun', kind: 'sun', x: 458, y: 76, s: 1, c: '#ffb84d' },
    { id: 'cloud-a', kind: 'cloud', x: 112, y: 56, s: 1, c: '#f7e3c8' },
    { id: 'cloud-b', kind: 'cloud', x: 302, y: 40, s: 0.78, c: '#f2d5b8' },
    { id: 'bird-a', kind: 'bird', x: 196, y: 98, s: 1, c: '#2e3350' },
    { id: 'bird-b', kind: 'bird', x: 246, y: 78, s: 0.8, c: '#2e3350' },
    { id: 'bird-c', kind: 'bird', x: 356, y: 112, s: 0.9, c: '#2e3350' },
    { id: 'lights', kind: 'lights', x: 282, y: 138, s: 1.25, c: '#e2483d' },
    { id: 'lighthouse', kind: 'lighthouse', x: 64, y: 302, s: 1.02, c: '#e2483d', c2: '#3a3550' },
    { id: 'house-a', kind: 'house', x: 172, y: 294, s: 1, c: '#f2e3c2', c2: '#b5503c' },
    { id: 'house-b', kind: 'house', x: 272, y: 294, s: 0.92, c: '#bfe0d8', c2: '#6e4a2f' },
    { id: 'house-c', kind: 'house', x: 366, y: 294, s: 0.97, c: '#f2c9c9', c2: '#7a4a6e' },
    { id: 'anchorsign', kind: 'anchorsign', x: 462, y: 306, s: 1, c: '#2e6b8a' },
    { id: 'lantern-a', kind: 'lantern', x: 122, y: 238, s: 0.9, c: '#f28c45' },
    { id: 'lantern-b', kind: 'lantern', x: 420, y: 230, s: 0.9, c: '#e2483d' },
    { id: 'crate', kind: 'crate', x: 214, y: 322, s: 0.95, c: '#b98a5a', c2: '#e2483d' },
    { id: 'barrel', kind: 'barrel', x: 246, y: 322, s: 0.95, c: '#9a6a42' },
    { id: 'jar', kind: 'jar', x: 318, y: 322, s: 0.95, c: '#3f8a7a' },
    { id: 'cat', kind: 'cat', x: 404, y: 322, s: 0.95, c: '#4a3a52' },
    { id: 'flowers', kind: 'flowers', x: 512, y: 322, s: 0.9, c: '#e88ca0', seed: 21 },
    { id: 'rock', kind: 'rock', x: 34, y: 336, s: 0.9, c: '#6e7285' },
    { id: 'boat-a', kind: 'boat', x: 138, y: 372, s: 1, c: '#b5503c', c2: '#6e4a2f' },
    { id: 'boat-b', kind: 'boat', x: 332, y: 392, s: 0.95, c: '#2e6b8a', c2: '#e8dcc0', flip: true },
    { id: 'boat-c', kind: 'boat', x: 474, y: 364, s: 0.78, c: '#3f8a5a', c2: '#6e4a2f' },
  ],
};

const FOREST = {
  id: 'forest',
  sky: ['#1d2a52', '#5a7a8a'],
  stars: 70,
  hills: { y: 238, color: '#2e4a44', seed: 31, lift: 58 },
  ground: { y: 300, color: '#33523c', fleck: '#2a4633', seed: 17 },
  elements: [
    { id: 'moon', kind: 'moon', x: 478, y: 66, s: 1, c: '#f7ecd0', c2: '#22335c' },
    { id: 'cloud-a', kind: 'cloud', x: 130, y: 54, s: 0.95, c: '#8fa3c8' },
    { id: 'bird-a', kind: 'bird', x: 268, y: 84, s: 0.9, c: '#141c36' },
    { id: 'pine-a', kind: 'pine', x: 52, y: 312, s: 1.25, c: '#2e5d46' },
    { id: 'pine-b', kind: 'pine', x: 116, y: 306, s: 1, c: '#35704f' },
    { id: 'pine-c', kind: 'pine', x: 446, y: 310, s: 1.15, c: '#2e5d46' },
    { id: 'pine-d', kind: 'pine', x: 512, y: 316, s: 1.35, c: '#27503c' },
    { id: 'tree', kind: 'tree', x: 366, y: 314, s: 1, c: '#4a7d4e', c2: '#e2483d' },
    { id: 'tent', kind: 'tent', x: 196, y: 368, s: 1.12, c: '#e8873a', c2: '#f2c14e' },
    { id: 'campfire', kind: 'campfire', x: 322, y: 384, s: 1.05, c: '#e2483d' },
    { id: 'lantern-a', kind: 'lantern', x: 268, y: 322, s: 0.95, c: '#f2c14e' },
    { id: 'signpost', kind: 'signpost', x: 92, y: 392, s: 0.95, c: '#b5503c', c2: '#7fb069' },
    { id: 'mushroom-a', kind: 'mushroom', x: 150, y: 402, s: 1, c: '#e2483d' },
    { id: 'mushroom-b', kind: 'mushroom', x: 424, y: 398, s: 0.85, c: '#e88c3a' },
    { id: 'flowers-a', kind: 'flowers', x: 238, y: 414, s: 0.95, c: '#b8a2e8', seed: 41 },
    { id: 'flowers-b', kind: 'flowers', x: 486, y: 416, s: 0.9, c: '#e88ca0', seed: 43 },
    { id: 'crate', kind: 'crate', x: 128, y: 366, s: 0.9, c: '#b98a5a', c2: '#f2c14e' },
    { id: 'jar', kind: 'jar', x: 386, y: 372, s: 0.95, c: '#7a5aa8' },
    { id: 'cat', kind: 'cat', x: 452, y: 366, s: 0.95, c: '#c97b3f', flip: true },
    { id: 'rock', kind: 'rock', x: 36, y: 414, s: 1, c: '#5d6474' },
    { id: 'fence', kind: 'fence', x: 300, y: 322, s: 0.85, c: '#8a6a4a' },
  ],
};

const MARKET = {
  id: 'market',
  sky: ['#3a2d63', '#c96a7a'],
  stars: 34,
  hills: { y: 216, color: '#4a3a6e', seed: 53, lift: 40 },
  ground: { y: 316, color: '#6e4a52', fleck: '#5d3e46', seed: 23 },
  elements: [
    { id: 'moon', kind: 'moon', x: 66, y: 60, s: 0.9, c: '#f7ecd0', c2: '#45356e' },
    { id: 'cloud-a', kind: 'cloud', x: 420, y: 48, s: 0.9, c: '#a88bb8' },
    { id: 'lights-a', kind: 'lights', x: 150, y: 96, s: 1.15, c: '#f2c14e' },
    { id: 'lights-b', kind: 'lights', x: 414, y: 96, s: 1.15, c: '#e88ca0' },
    { id: 'house-a', kind: 'house', x: 282, y: 272, s: 0.9, c: '#e8d8b8', c2: '#8a4b6e' },
    { id: 'tree', kind: 'tree', x: 66, y: 272, s: 0.92, c: '#3f6e52', c2: '#f2c14e' },
    { id: 'pine', kind: 'pine', x: 508, y: 276, s: 1.1, c: '#2e5d46' },
    { id: 'stall-a', kind: 'stall', x: 142, y: 372, s: 1.05, c: '#e2483d' },
    { id: 'stall-b', kind: 'stall', x: 418, y: 372, s: 1.05, c: '#3f8a7a' },
    { id: 'lantern-a', kind: 'lantern', x: 282, y: 300, s: 1, c: '#f28c45' },
    { id: 'lantern-b', kind: 'lantern', x: 52, y: 330, s: 0.9, c: '#e88ca0' },
    { id: 'lantern-c', kind: 'lantern', x: 512, y: 330, s: 0.9, c: '#7fc4e8' },
    { id: 'crate-a', kind: 'crate', x: 248, y: 404, s: 0.95, c: '#b98a5a', c2: '#7fb069' },
    { id: 'crate-b', kind: 'crate', x: 322, y: 404, s: 0.9, c: '#a87a4e', c2: '#e2483d' },
    { id: 'jar-a', kind: 'jar', x: 196, y: 406, s: 0.95, c: '#3f8a7a' },
    { id: 'jar-b', kind: 'jar', x: 368, y: 406, s: 0.9, c: '#b5503c' },
    { id: 'barrel', kind: 'barrel', x: 96, y: 408, s: 0.95, c: '#9a6a42' },
    { id: 'cat', kind: 'cat', x: 472, y: 410, s: 0.95, c: '#3a3550' },
    { id: 'flowers', kind: 'flowers', x: 282, y: 424, s: 0.9, c: '#f2c14e', seed: 61 },
    { id: 'signpost', kind: 'signpost', x: 282, y: 352, s: 0.8, c: '#3f8a7a', c2: '#e8873a' },
  ],
};

const OBSERVATORY = {
  id: 'observatory',
  sky: ['#141238', '#3a4a8a'],
  stars: 130,
  hills: { y: 262, color: '#2c2a58', seed: 71, lift: 52 },
  ground: { y: 330, color: '#3a3a63', fleck: '#31315a', seed: 29 },
  elements: [
    { id: 'planet', kind: 'planet', x: 104, y: 88, s: 1, c: '#c97b9a', c2: '#e88ca0' },
    { id: 'moon', kind: 'moon', x: 482, y: 64, s: 0.95, c: '#f7ecd0', c2: '#1d1a48' },
    { id: 'cloud-a', kind: 'cloud', x: 300, y: 52, s: 0.85, c: '#5a6396' },
    { id: 'bird-a', kind: 'bird', x: 398, y: 118, s: 0.85, c: '#0e0c2a' },
    { id: 'dome', kind: 'dome', x: 168, y: 356, s: 1.18, c: '#8fa3c8', c2: '#4a4370' },
    { id: 'telescope', kind: 'telescope', x: 386, y: 384, s: 1.1, c: '#c9973f' },
    { id: 'rocket', kind: 'rocket', x: 492, y: 392, s: 0.95, c: '#e2483d' },
    { id: 'pine-a', kind: 'pine', x: 44, y: 368, s: 1.15, c: '#24473a' },
    { id: 'pine-b', kind: 'pine', x: 306, y: 352, s: 0.95, c: '#2e5d46' },
    { id: 'house', kind: 'house', x: 84, y: 300, s: 0.72, c: '#d8cbb0', c2: '#5a4a7a' },
    { id: 'lantern-a', kind: 'lantern', x: 268, y: 330, s: 0.95, c: '#f2c14e' },
    { id: 'lantern-b', kind: 'lantern', x: 446, y: 322, s: 0.85, c: '#e88ca0' },
    { id: 'fence', kind: 'fence', x: 168, y: 402, s: 0.9, c: '#6e5a7a' },
    { id: 'signpost', kind: 'signpost', x: 330, y: 420, s: 0.85, c: '#7a5aa8', c2: '#3f8a7a' },
    { id: 'cat', kind: 'cat', x: 252, y: 414, s: 0.95, c: '#e8dcc0' },
    { id: 'rock', kind: 'rock', x: 528, y: 420, s: 0.9, c: '#4a4a6e' },
    { id: 'flowers', kind: 'flowers', x: 60, y: 420, s: 0.9, c: '#8fa3e8', seed: 83 },
    { id: 'crate', kind: 'crate', x: 424, y: 418, s: 0.85, c: '#8a6a4a', c2: '#7fc4e8' },
    { id: 'jar', kind: 'jar', x: 140, y: 416, s: 0.9, c: '#3f6e8a' },
  ],
};

export const SCENES = { harbor: HARBOR, forest: FOREST, market: MARKET, observatory: OBSERVATORY };

// Difference kinds: recolour (c / c2), vanish, appear (only on the right),
// grow / shrink (scale), shift (dx, dy), flip (mirror a boat or cat).
export const LEVELS = [
  {
    name: 'Harbor Dawn', scene: 'harbor', seconds: 105, hints: 3,
    intro: 'The ferry leaves at sunrise. Five things are not as they were.',
    diffs: [
      { id: 'lighthouse', type: 'recolour', c: '#3f8a7a', label: 'The lighthouse stripes turned teal!' },
      { id: 'boat-a', type: 'recolour', c: '#3f6e8a', label: 'The red boat is blue now!' },
      { id: 'cat', type: 'vanish', label: 'The quay cat has wandered off!' },
      { id: 'sun', type: 'grow', scale: 1.45, label: 'The sun swelled bigger!' },
      { id: 'house-b', type: 'recolour', c2: '#b5503c', label: 'That roof changed colour!' },
    ],
  },
  {
    name: 'Forest Camp', scene: 'forest', seconds: 115, hints: 3,
    intro: 'Someone tidied the campsite in the night. Six changes to spot.',
    diffs: [
      { id: 'tent', type: 'recolour', c: '#3f8a7a', label: 'The tent turned green!' },
      { id: 'mushroom-a', type: 'grow', scale: 1.6, label: 'That mushroom grew huge!' },
      { id: 'lantern-a', type: 'vanish', label: 'The camp lantern is gone!' },
      { id: 'tree', type: 'recolour', c2: '#f2c14e', label: 'The apples turned golden!' },
      { id: 'moon', type: 'shift', dx: -34, dy: 16, label: 'The moon drifted!' },
      { id: 'crate', type: 'recolour', c2: '#e88ca0', label: 'The crate fruit changed!' },
    ],
  },
  {
    name: 'Night Market', scene: 'market', seconds: 125, hints: 3,
    intro: 'The market stalls were rearranged after closing. Seven differences.',
    diffs: [
      { id: 'stall-a', type: 'recolour', c: '#7a5aa8', label: 'The left awning turned purple!' },
      { id: 'lantern-c', type: 'recolour', c: '#f2c14e', label: 'That lantern glows gold now!' },
      { id: 'cat', type: 'shift', dx: -46, dy: 0, label: 'The market cat moved!' },
      { id: 'jar-a', type: 'vanish', label: 'A jar has vanished!' },
      { id: 'lights-b', type: 'recolour', c: '#7fb069', label: 'The string lights changed!' },
      { id: 'barrel', type: 'grow', scale: 1.35, label: 'The barrel got bigger!' },
      { id: 'house-a', type: 'recolour', c2: '#3f8a7a', label: 'The back roof changed colour!' },
    ],
  },
  {
    name: 'The Observatory', scene: 'observatory', seconds: 130, hints: 3,
    intro: 'The astronomers swear nothing moved. Seven things did.',
    diffs: [
      { id: 'planet', type: 'recolour', c: '#7fb0c9', label: 'The ringed planet turned blue!' },
      { id: 'rocket', type: 'recolour', c: '#3f8a7a', label: 'The rocket was repainted!' },
      { id: 'telescope', type: 'flip', label: 'The telescope points the other way!' },
      { id: 'lantern-b', type: 'vanish', label: 'A lantern went out!' },
      { id: 'cat', type: 'recolour', c: '#4a3a52', label: 'That is a different cat!' },
      { id: 'dome', type: 'recolour', c: '#c9a86a', label: 'The dome turned brass!' },
      { id: 'flowers', type: 'recolour', c: '#e88ca0', label: 'The flowers changed colour!' },
    ],
  },
  {
    name: 'Harbor Dusk', scene: 'harbor', seconds: 130, hints: 2, dusk: true,
    intro: 'Back at the harbor, lanterns lit. Eight smaller tricks this time.',
    diffs: [
      { id: 'bird-b', type: 'vanish', label: 'One gull flew away!' },
      { id: 'jar', type: 'recolour', c: '#b5503c', label: 'The jar changed colour!' },
      { id: 'boat-c', type: 'shift', dx: -30, dy: 8, label: 'The little boat drifted!' },
      { id: 'lantern-a', type: 'recolour', c: '#7fc4e8', label: 'That lantern glows blue!' },
      { id: 'anchorsign', type: 'recolour', c: '#b5503c', label: 'The anchor sign turned red!' },
      { id: 'crate', type: 'shrink', scale: 0.68, label: 'The crate shrank!' },
      { id: 'cloud-a', type: 'shift', dx: 36, dy: 10, label: 'That cloud wandered!' },
      { id: 'house-c', type: 'recolour', c: '#bfe0d8', label: 'That house was repainted!' },
    ],
  },
  {
    name: 'Midnight Market', scene: 'market', seconds: 140, hints: 2, dusk: true,
    intro: 'The final hunt: eight differences hide in the midnight market.',
    diffs: [
      { id: 'stall-b', type: 'recolour', c: '#e8873a', label: 'The right awning turned orange!' },
      { id: 'signpost', type: 'vanish', label: 'The signpost is gone!' },
      { id: 'jar-b', type: 'grow', scale: 1.45, label: 'That jar grew!' },
      { id: 'lantern-a', type: 'shift', dx: 0, dy: -30, label: 'The middle lantern rose!' },
      { id: 'crate-a', type: 'recolour', c2: '#e88ca0', label: 'The crate fruit changed!' },
      { id: 'tree', type: 'recolour', c2: '#e2483d', label: 'The tree fruit turned red!' },
      { id: 'moon', type: 'shrink', scale: 0.7, label: 'The moon shrank!' },
      { id: 'flowers', type: 'vanish', label: 'The flower patch vanished!' },
    ],
  },
];

// Paint one panel. side is 'left' (the original) or 'right' (the twin with
// the level's differences applied).
export function paintScene(ctx, scene, level, side) {
  paintSky(ctx, PANEL_W, PANEL_H, scene.sky[0], scene.sky[1]);
  if (scene.stars) paintStarField(ctx, PANEL_W, PANEL_H, 1234, scene.stars);
  if (scene.hills) {
    paintHills(ctx, PANEL_W, scene.hills.y, scene.hills.color, scene.hills.seed, scene.hills.lift);
  }
  if (scene.quay) {
    paintGround(ctx, PANEL_W, scene.water.y + 6, scene.quay.y, scene.quay.color, scene.quay.fleck, scene.quay.seed);
  }
  if (scene.water) {
    paintWater(ctx, PANEL_W, PANEL_H, scene.water.y, scene.water.color, scene.water.sparkle, scene.water.seed);
  }
  if (scene.ground) {
    paintGround(ctx, PANEL_W, PANEL_H, scene.ground.y, scene.ground.color, scene.ground.fleck, scene.ground.seed);
  }

  const diffById = new Map(level.diffs.map((d) => [d.id, d]));
  for (const el of scene.elements) {
    const diff = diffById.get(el.id);
    let draw = el;
    if (diff) {
      if (side === 'right') {
        if (diff.type === 'vanish') continue;
        draw = { ...el };
        if (diff.c) draw.c = diff.c;
        if (diff.c2) draw.c2 = diff.c2;
        if (diff.dx) draw.x += diff.dx;
        if (diff.dy) draw.y += diff.dy;
        if (diff.scale) draw.s = (el.s || 1) * diff.scale;
        if (diff.type === 'flip') draw.flip = !el.flip;
      } else if (diff.type === 'appear') {
        continue;
      }
    }
    paintElement(ctx, draw);
  }

  if (level.dusk) {
    ctx.fillStyle = 'rgba(24,16,64,0.28)';
    ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  }
}
