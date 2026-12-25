// The house model: plain data, plus the rules for what fits where.
// No three.js in here, so it can be tested in Node.
import { ITEMS } from './catalog.js';
import { fixLook, randomOutfit, wearDefault } from './clothes.js';

export const W = 5, H = 3, D = 5; // one room, in metres
export const CEIL = 2.85;
export const MAXC = 6, MAXL = 4;
export const LOT = { x0: -5, x1: MAXC * W + 5, z0: 0, z1: 13 };
export const DOOR = [2.4, 3.6];

export const S = { house: null, slot: 0 };
export const cellKey = (l, c) => `${l},${c}`;
export const cellAt = (l, c, h = S.house) => h.cells[cellKey(l, c)];
export const eachCell = (fn, h = S.house) => {
  for (const k in h.cells) { const [l, c] = k.split(',').map(Number); fn(h.cells[k], l, c); }
};
export const uid = (h = S.house) => h.nextId++;

export function newCell(style = {}) {
  return {
    wall: { p: 'plain', a: '#fbeee6', b: '#f8bccb' },
    floor: { p: 'boards', a: '#d9a878' },
    side: 'door', // the wall shared with the room to the right: door, open or wall
    stairs: false,
    ...structuredClone(style),
  };
}

export function footprint(it) {
  const d = ITEMS[it.t], swap = it.r % 2 === 1;
  return { w: swap ? d.d : d.w, d: swap ? d.w : d.d };
}
export function rectOf(it) {
  const f = footprint(it);
  return { x0: it.x - f.w / 2, x1: it.x + f.w / 2, z0: it.z - f.d / 2, z1: it.z + f.d / 2 };
}
const hits = (a, b, pad = 0.04) => a.x0 < b.x1 - pad && a.x1 > b.x0 + pad && a.z0 < b.z1 - pad && a.z1 > b.z0 + pad;
export const colOf = (x) => Math.floor(x / W);
export const inHouse = (l, x, z) => z < D && !!cellAt(l, colOf(x));

// The strip along the back wall used by a staircase, on its own floor and as
// the opening in the floor above.
export function stairRects(l) {
  const out = [];
  eachCell((cell, cl, c) => {
    if (!cell.stairs || !cellAt(cl + 1, c)) return;
    if (cl === l) out.push({ x0: c * W + 0.5, x1: c * W + 4.6, z0: 0, z1: 1.05 });
    if (cl === l - 1) out.push({ x0: c * W + 1.1, x1: c * W + 4.5, z0: 0, z1: 1.05 });
  });
  return out;
}

const layerOf = (it) => ITEMS[it.t].kind;

// Keeps an item inside its room (or the garden) as it is dragged about.
export function clampItem(it) {
  const def = ITEMS[it.t], c = colOf(it.x), f = footprint(it), m = 0.08;
  if (def.kind === 'wall') {
    const y0 = def.h / 2 + 0.06, y1 = CEIL - def.h / 2 - 0.05;
    it.y = Math.min(Math.max(it.y, Math.min(y0, y1)), y1);
    if (it.wall === 'b') { it.x = clamp(it.x, c * W + def.w / 2 + m, (c + 1) * W - def.w / 2 - m); it.z = def.d / 2 + 0.07; it.r = 0; }
    else {
      it.z = clamp(it.z, def.w / 2 + m, D - def.w / 2 - m);
      it.x = it.wall === 'l' ? c * W + def.d / 2 + 0.07 : (c + 1) * W - def.d / 2 - 0.07;
      it.r = it.wall === 'l' ? 1 : 3;
    }
    return it;
  }
  if (inHouse(it.l, it.x, it.z)) {
    it.x = clamp(it.x, c * W + f.w / 2 + m, (c + 1) * W - f.w / 2 - m);
    it.z = clamp(it.z, f.d / 2 + m, D - f.d / 2 - 0.02);
  } else {
    it.x = clamp(it.x, LOT.x0 + f.w / 2, LOT.x1 - f.w / 2);
    // Outside, beside the house or on the front lawn.
    let z0 = LOT.z0;
    for (let cc = colOf(it.x - f.w / 2); cc <= colOf(it.x + f.w / 2 - 0.01); cc++) if (cellAt(0, cc)) z0 = D + 0.1;
    it.z = clamp(it.z, z0 + f.d / 2, LOT.z1 - f.d / 2);
  }
  return it;
}
export const clamp = (v, a, b) => (b < a ? (a + b) / 2 : Math.min(b, Math.max(a, v)));

// Small things rest on the furniture under them, or on the floor.
export function settle(it) {
  const kind = layerOf(it);
  if (kind === 'wall') return it;
  if (kind === 'ceil') { it.y = CEIL - ITEMS[it.t].h; return it; }
  it.y = 0;
  if (kind === 'top') {
    const s = surfaceUnder(it);
    if (s) it.y = ITEMS[s.t].top;
  }
  return it;
}
export function surfaceUnder(it) {
  return S.house.items.find((o) => {
    if (o.id === it.id || o.l !== it.l || !ITEMS[o.t].top) return false;
    const r = rectOf(o);
    return it.x > r.x0 && it.x < r.x1 && it.z > r.z0 && it.z < r.z1;
  });
}
export function thingsOn(base) {
  if (!ITEMS[base.t].top) return [];
  const r = rectOf(base), top = ITEMS[base.t].top;
  return S.house.items.filter((o) => o.id !== base.id && o.l === base.l && ITEMS[o.t].kind === 'top'
    && Math.abs(o.y - top) < 0.03 && o.x > r.x0 && o.x < r.x1 && o.z > r.z0 && o.z < r.z1);
}

export function fits(it, ignore = []) {
  const def = ITEMS[it.t], kind = def.kind;
  const inside = inHouse(it.l, it.x, it.z);
  if (it.l > 0 && !inside) return false;
  if ((kind === 'wall' || kind === 'ceil') && !inside) return false;
  const others = S.house.items.filter((o) => o.id !== it.id && o.l === it.l && !ignore.includes(o.id));
  if (kind === 'wall') {
    const c = colOf(it.x), cell = cellAt(it.l, c);
    if (it.wall !== 'b') {
      const left = it.wall === 'l', nb = cellAt(it.l, left ? c - 1 : c + 1);
      const side = nb ? (left ? nb.side : cell.side) : 'wall';
      if (side === 'open') return false;
      if (side === 'door' && it.z + def.w / 2 > DOOR[0] && it.z - def.w / 2 < DOOR[1] && it.y - def.h / 2 < 2.1) return false;
    }
    return !others.some((o) => o.wall === it.wall && ITEMS[o.t].kind === 'wall' && colOf(o.x) === c
      && Math.abs((it.wall === 'b' ? o.x - it.x : o.z - it.z)) < (def.w + ITEMS[o.t].w) / 2 - 0.03
      && Math.abs(o.y - it.y) < (def.h + ITEMS[o.t].h) / 2 - 0.03);
  }
  const r = rectOf(it);
  if (kind !== 'ceil' && stairRects(it.l).some((s) => hits(r, s))) return false;
  const flat = (d) => d.kind === 'rug' && d.on === undefined; // yoga mats and picnics need clear space above
  if (flat(def)) return true;
  if (kind === 'top' && it.y > 0) {
    return !others.some((o) => ITEMS[o.t].kind === 'top' && Math.abs(o.y - it.y) < 0.03 && hits(r, rectOf(o), 0.08));
  }
  return !others.some((o) => {
    const k = ITEMS[o.t].kind;
    if (flat(ITEMS[o.t]) || k === 'wall') return false;
    if ((k === 'ceil') !== (kind === 'ceil')) return false;
    if (k === 'top' && o.y > 0) return false;
    return hits(r, rectOf(o));
  });
}

// Finds the nearest free spot, spiralling out from where the item was wanted.
export function findSpot(it) {
  const x = it.x, z = it.z, y = it.y;
  for (let ring = 0; ring < 14; ring++) {
    const n = ring ? ring * 8 : 1;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, q = ring * 0.25;
      it.x = x + Math.cos(a) * q; it.y = y;
      if (it.wall === 'b') it.y = y + Math.sin(a) * q; else it.z = z + Math.sin(a) * q;
      settle(clampItem(it));
      if (inHouse(it.l, x, z) !== inHouse(it.l, it.x, it.z)) continue;
      if (fits(it)) return true;
    }
  }
  it.x = x; it.z = z; it.y = y;
  settle(clampItem(it));
  return false;
}

export function canAddRoom(l, c) {
  if (c < 0 || c >= MAXC || l < 0 || l >= MAXL || cellAt(l, c)) return false;
  if (l === 0) return Object.keys(S.house.cells).length === 0 || !!(cellAt(0, c - 1) || cellAt(0, c + 1));
  return !!cellAt(l - 1, c);
}
export function canRemoveRoom(l, c) {
  if (!cellAt(l, c) || cellAt(l + 1, c)) return false;
  if (Object.keys(S.house.cells).length === 1) return false;
  return !(l === 0 && cellAt(0, c - 1) && cellAt(0, c + 1)); // keep the ground floor in one piece
}
export function addRoom(l, c) {
  const from = cellAt(l, c - 1) || cellAt(l, c + 1) || cellAt(l - 1, c);
  S.house.cells[cellKey(l, c)] = newCell(from ? { wall: from.wall, floor: from.floor } : {});
  if (l === 0) for (const it of S.house.items) { // move garden things off the new floor
    const r = rectOf(it);
    if (it.l === 0 && r.z0 < D && r.x1 > c * W && r.x0 < (c + 1) * W && !cellAt(0, colOf(it.x), { cells: { ...S.house.cells, [cellKey(0, c)]: undefined } })) {
      it.z = D + 0.2 + footprint(it).d / 2; findSpot(it);
    }
  }
}
export function removeRoom(l, c) {
  const h = S.house;
  h.items = h.items.filter((i) => !(i.l === l && colOf(i.x) === c && i.z < D));
  delete h.cells[cellKey(l, c)];
  if (cellAt(l - 1, c)) cellAt(l - 1, c).stairs = false;
}
export function stairsBlocked(l, c) {
  const cell = cellAt(l, c);
  cell.stairs = true;
  const rects = [[l, stairRects(l)], [l + 1, stairRects(l + 1)]];
  cell.stairs = false;
  return S.house.items.some((it) => colOf(it.x) === c && it.z < D && !['wall', 'ceil'].includes(ITEMS[it.t].kind)
    && rects.some(([lv, rs]) => it.l === lv && rs.some((r) => hits(rectOf(it), r))));
}

/* ---------- Dolls ---------- */
export const NEEDS = ['hunger', 'energy', 'fun', 'social', 'hygiene'];
export function newDoll(name, look, at = {}) {
  return {
    id: uid(), name, look, l: 0, x: 2.5, z: 4, needs: { hunger: 80, energy: 85, fun: 70, social: 70, hygiene: 85 }, friends: {}, ...at,
  };
}
export const DEFAULT_LOOK = {
  size: 'adult', skin: '#f2c6a5', eyes: '#6b4a2f', lashes: true, hair: 'long', hairColor: '#6b4632',
  wear: { dress: { ...wearDefault('dress', 'aline') }, shoes: { ...wearDefault('shoes', 'maryjanes') } },
};
const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const LOOKS = {
  size: ['adult', 'child'],
  hair: ['long', 'bob', 'wavy', 'ponytail', 'pigtails', 'bun', 'spacebuns', 'braids', 'afro', 'pixie', 'short', 'spiky', 'none'],
  skin: ['#fbe0cf', '#f2c6a5', '#e0a985', '#c68863', '#9c6644', '#6f4630', '#4a2f22'],
  hairColor: ['#2b2024', '#4d3226', '#6b4632', '#a4703f', '#e2b563', '#f3dfae', '#b5472f', '#c9c5cf', '#f29bb0', '#b18fd8', '#7fa8de', '#7cc6a4'],
  eyes: ['#6b4a2f', '#3f2b20', '#4f86b5', '#5a9c6e', '#8a8f5a', '#8a5fb8', '#7d8794'],
};
export function randomLook() {
  return {
    size: Math.random() < 0.8 ? 'adult' : 'child', skin: pick(LOOKS.skin), eyes: pick(LOOKS.eyes), lashes: Math.random() < 0.6,
    hair: pick(LOOKS.hair.slice(0, -1)), hairColor: pick(LOOKS.hairColor), wear: randomOutfit(),
  };
}
export const PETS = ['cat', 'dog', 'bunny'];

/* ---------- Starter houses ---------- */
function blank(name) {
  return {
    v: 1, name, nextId: 1, cells: {}, items: [], dolls: [], pets: [], time: 9 * 60, day: 1, season: 'spring',
    ext: { wall: '#f8c6d2', trim: '#fffaf4', roof: '#a77bca', style: 'gable' },
  };
}
export function emptyHouse(name = 'My dollhouse') {
  const h = blank(name);
  S.house = h;
  h.cells['0,2'] = newCell(); h.cells['0,3'] = newCell();
  return h;
}
export function starterHouse(name = "Angel's Dollhouse") {
  const h = blank(name);
  S.house = h;
  const room = (l, c, wall, floor, o = {}) => { h.cells[cellKey(l, c)] = newCell({ wall, floor, ...o }); };
  room(0, 1, { p: 'gingham', a: '#fffaf0', b: '#ffe39a' }, { p: 'check', a: '#a8d5c2' });
  room(0, 2, { p: 'floral', a: '#fdeef0', b: '#f29bb0' }, { p: 'parquet', a: '#d9a878' }, { stairs: true });
  room(0, 3, { p: 'panel', a: '#dff0ea', b: '#8fbfa9' }, { p: 'boards', a: '#c99467' });
  room(1, 1, { p: 'tile', a: '#fdf8f1', b: '#bfe6f2' }, { p: 'tiles', a: '#dbeff5' });
  room(1, 2, { p: 'stripe', a: '#f3eafa', b: '#e6d6f4' }, { p: 'boards', a: '#e3bd92' });
  room(1, 3, { p: 'stars', a: '#4f5f9c', b: '#ffe39a' }, { p: 'carpet', a: '#d9c2ee' });
  const put = (t, l, c, x, z, r = 0, o = {}) => {
    const def = ITEMS[t];
    const it = { id: uid(), t, l, x: c * W + x, z, y: def.y || 0, r, c: [...def.colors], ...o };
    if (o.c) it.c = def.colors.map((q, i) => o.c[i] || q);
    if (def.kind === 'wall') it.wall = o.wall || 'b';
    settle(clampItem(it));
    h.items.push(it);
  };
  // Kitchen
  put('fridge', 0, 1, 0.55, 0.45); put('counter', 0, 1, 1.55, 0.42); put('sinkk', 0, 1, 2.6, 0.42); put('stove', 0, 1, 3.55, 0.42); put('counter', 0, 1, 4.42, 0.42);
  put('coffeemaker', 0, 1, 1.4, 0.35); put('toaster', 0, 1, 4.4, 0.35); put('curtains', 0, 1, 2.6, 0, 0, { c: ['#fdf8f1', '#ffd98a'] }); put('cupboard', 0, 1, 4.4, 0); put('clock', 0, 1, 1.1, 0);
  put('roundtable', 0, 1, 2, 3); put('chair', 0, 1, 1.05, 3, 1); put('chair', 0, 1, 2.95, 3, 3); put('teaset', 0, 1, 1.95, 3.1); put('pendant', 0, 1, 2, 3);
  // Hall and lounge
  put('door', 0, 2, 0.6, 0, 0, { wall: 'b' }); put('plantbig', 0, 2, 0.5, 1.6); put('sofa', 0, 2, 2.5, 1.65); put('rug', 0, 2, 2.5, 3.1); put('coffee', 0, 2, 2.5, 3);
  put('vase', 0, 2, 2.75, 3); put('books', 0, 2, 2.2, 3.05); put('armchair', 0, 2, 4.4, 1.9, 3); put('chandelier', 0, 2, 2.5, 2.8); put('petbed', 0, 2, 0.6, 4.4);
  // Living room
  put('fireplace', 0, 3, 2.5, 0.35); put('tv', 0, 3, 4.6, 2.9, 3); put('loveseat', 0, 3, 1.3, 1.85, 0); put('bookshelf', 0, 3, 0.75, 0.32); put('xmastree', 0, 3, 4.2, 0.85);
  put('present', 0, 3, 3.1, 1.3); put('beanbag', 0, 3, 2.7, 3.2, 1); put('rugbig', 0, 3, 2.6, 2.8, 0, { c: ['#8fbfa9', '#fdf8f1'] }); put('wings', 0, 3, 2.5, 0, 0, { y: 2.05 }); put('stocking', 0, 3, 2.5, 0, 0, { y: 1 });
  h.items.pop(); // the fireplace already fills that spot
  put('candles', 0, 3, 2.1, 0.35); put('pendant', 0, 3, 2.5, 2.6);
  // Bathroom
  put('tub', 1, 1, 1.2, 0.6); put('shower', 1, 1, 4.35, 0.62); put('toilet', 1, 1, 2.6, 0.45); put('sinkb', 1, 1, 3.4, 0.35); put('wallmirror', 1, 1, 3.4, 0, 0, { y: 1.65 });
  put('bathmat', 1, 1, 1.2, 1.5); put('towels', 1, 1, 0.3, 2.2, 1); put('roundwindow', 1, 1, 1.2, 0); put('duck', 1, 1, 2, 1.4); put('pendant', 1, 1, 2.5, 2.5, 0, { c: ['#8fc7df'] });
  // Landing studio
  put('easel', 1, 2, 1.2, 2.2); put('piano', 1, 2, 4.55, 4.2, 3); put('window', 1, 2, 2.6, 0); put('minihouse', 1, 2, 2.8, 1.6); put('rugheart', 1, 2, 2.5, 3.1); put('pendant', 1, 2, 2.5, 2.6, 0, { c: ['#b18fd8'] });
  put('heartsign', 1, 2, 4.2, 0);
  // Bedroom
  put('canopy', 1, 3, 2.5, 1.2); put('nightstand', 1, 3, 1.2, 0.35); put('nightstand', 1, 3, 3.8, 0.35); put('tablelamp', 1, 3, 1.2, 0.35); put('lava', 1, 3, 3.8, 0.35);
  put('wardrobe', 1, 3, 4.6, 2.9, 3); put('vanity', 1, 3, 0.4, 1.6, 1); put('stool', 1, 3, 0.95, 1.6); put('teddy', 1, 3, 3.6, 2.6, 0); put('fairylights', 1, 3, 2.5, 0); put('rug', 1, 3, 2.5, 3.6, 0, { c: ['#b18fd8', '#fdf8f1'] });
  put('chandelier', 1, 3, 2.5, 3.2);
  // Garden
  put('blossom', 0, 0, 3.2, 3); put('tree', 0, 4, 2.2, 2.6); put('pine', 0, 4, 4.2, 1.6); put('flowerbed', 0, 1, 1.2, 5.6); put('flowerbed', 0, 1, 2.4, 5.6); put('flowerbed', 0, 3, 3.6, 5.6);
  put('swing', 0, 4, 2.5, 6.4); put('pool', 0, 0, 2.4, 7.4); put('bench', 0, 3, 1.6, 6.4); put('mailbox', 0, 2, 1.1, 9.4); put('picnic', 0, 3, 3.4, 8.2); put('fountain', 0, 1, 4.2, 8);
  for (let i = 0; i < 4; i++) put('stone', 0, 2, 2.5, 6 + i * 0.9, i % 2);
  put('lamppost', 0, 2, 3.8, 6.2);
  for (const x of [0, 1, 3, 4]) for (let i = 0; i < 5; i++) put('fence', 0, x, i + 0.5, 10.6);
  h.items = h.items.filter((it) => fits(it)); // starter layouts must obey the rules too
  h.dolls.push(newDoll('Angel', { ...structuredClone(DEFAULT_LOOK), wear: { dress: wearDefault('dress', 'aline'), shoes: wearDefault('shoes', 'maryjanes'), hat: wearDefault('hat', 'halo'), back: wearDefault('back', 'angel') } }, { x: 13.6, z: 4.3 }));
  h.dolls.push(newDoll('Sunny', { ...DEFAULT_LOOK, skin: '#c68863', hair: 'afro', hairColor: '#4d3226', wear: { dress: { ...wearDefault('dress', 'dungT'), a: '#7fa8de', b: '#ffd166' }, shoes: wearDefault('shoes', 'trainers'), hat: { ...wearDefault('hat', 'flower'), a: '#e8577e' } } }, { x: 8.5, z: 4.4 }));
  h.pets.push({ id: uid(), name: 'Mochi', kind: 'cat', color: '#f0b27a', l: 0, x: 11.5, z: 4.2 });
  return h;
}

/* ---------- Saving ---------- */
const KEY = 'dollhouse.v1';
const native = () => (typeof window !== 'undefined' ? window.DollhouseNative : undefined);
const mem = {};
function read(k) {
  try { const n = native(); return (n ? n.load(k) : localStorage.getItem(k)) || null; } catch { return mem[k] || null; }
}
function write(k, v) {
  try { const n = native(); n ? n.save(k, v) : localStorage.setItem(k, v); } catch { mem[k] = v; }
}
export function loadSettings() { try { return JSON.parse(read(KEY + '.settings')) || {}; } catch { return {}; } }
export function saveSettings(o) { write(KEY + '.settings', JSON.stringify(o)); }
export function loadSlot(i) {
  try {
    const h = JSON.parse(read(`${KEY}.house${i}`));
    if (!h || !h.cells || !Object.keys(h.cells).length) return null;
    h.items = h.items.filter((it) => ITEMS[it.t]);
    // A look that can't be read must never cost her the house.
    for (const d of h.dolls) try { fixLook(d.look); } catch { d.look = structuredClone(DEFAULT_LOOK); }
    return h;
  } catch { return null; }
}
export function saveSlot(i = S.slot, h = S.house) { write(`${KEY}.house${i}`, JSON.stringify(h)); }

/* ---------- Undo: covers building and furniture, not what dolls get up to ---------- */
const past = [], future = [];
const snap = () => { const { cells, items, ext, nextId } = S.house; return JSON.stringify({ cells, items, ext, nextId }); };
export function checkpoint() { past.push(snap()); if (past.length > 60) past.shift(); future.length = 0; }
export function dropCheckpoint() { past.pop(); }
function restore(from, to) {
  if (!from.length) return false;
  to.push(snap());
  const next = Math.max(S.house.nextId, 0);
  Object.assign(S.house, JSON.parse(from.pop()));
  S.house.nextId = Math.max(next, S.house.nextId);
  return true;
}
export const undo = () => restore(past, future);
export const redo = () => restore(future, past);
export const canUndo = () => past.length > 0;
export const canRedo = () => future.length > 0;
export function clearUndo() { past.length = future.length = 0; }
