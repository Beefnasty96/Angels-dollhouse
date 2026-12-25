import test from 'node:test';
import assert from 'node:assert/strict';
import { S, starterHouse, emptyHouse, fits, findSpot, addRoom, canAddRoom, canRemoveRoom, removeRoom, rectOf, checkpoint, undo, redo, stairsBlocked, cellAt } from '../src/state.js';
import { ITEMS, ACTS } from '../src/catalog.js';
import { SLOTS, wearDefault, fixLook } from '../src/clothes.js';
import { WALL_DESIGNS, FLOOR_DESIGNS } from '../src/textures.js';
import { Kit } from '../src/kit.js';
import { rebuildNav, findPath } from '../src/nav.js';

const OLD_OUTFITS = ['dress', 'gown', 'tee', 'sweater', 'overalls', 'skirt', 'shorts', 'suit', 'pyjamas'], OLD_EXTRAS = ['none', 'halo', 'wings', 'bow', 'crown', 'flower', 'glasses', 'beanie', 'catears', 'santa'];
const item = (t, l, x, z, o = {}) => ({ id: S.house.nextId++, t, l, x, z, y: ITEMS[t].y || 0, r: 0, c: [...ITEMS[t].colors], ...(ITEMS[t].kind === 'wall' ? { wall: 'b' } : {}), ...o });

test('the starter house keeps nearly all of its furniture', () => {
  const h = starterHouse();
  assert.ok(h.items.length > 100, `only ${h.items.length} items survived`);
  for (const t of ['sofa', 'canopy', 'tub', 'stove', 'fireplace', 'piano', 'pool', 'xmastree']) assert.ok(h.items.some((i) => i.t === t), `${t} is missing`);
  assert.ok(h.items.every((i) => fits(i)));
});

test('dolls can walk to every piece of usable furniture in the starter house', () => {
  const h = starterHouse(); rebuildNav();
  const lost = [];
  for (const it of h.items) {
    const def = ITEMS[it.t];
    if (!def.use) continue;
    const a = it.r * Math.PI / 2, q = def.d / 2 + 0.4;
    if (!findPath({ l: 0, x: 13.6, z: 4.3 }, { l: it.l, x: it.x + Math.sin(a) * q, z: it.z + Math.cos(a) * q })) lost.push(it.t);
  }
  assert.deepEqual(lost, []);
});

test('upstairs is only reachable by stairs', () => {
  const h = emptyHouse(); addRoom(1, 2); rebuildNav();
  const a = { l: 0, x: 11, z: 3 }, b = { l: 1, x: 11, z: 3 };
  assert.equal(findPath(a, b), null);
  assert.equal(stairsBlocked(0, 2), false);
  cellAt(0, 2).stairs = true; rebuildNav();
  assert.ok(findPath(a, b).some((p) => p.stair));
  assert.ok(findPath(b, a));
});

test('solid walls block, doors and open walls do not', () => {
  emptyHouse(); addRoom(1, 2); addRoom(1, 3); // upstairs, so there is no way round the front
  const a = { l: 1, x: 12, z: 3 }, b = { l: 1, x: 17, z: 3 };
  for (const [side, ok] of [['door', true], ['open', true], ['wall', false]]) { cellAt(1, 2).side = side; rebuildNav(); assert.equal(!!findPath(a, b), ok, side); }
});

test('furniture cannot overlap, but finds a free spot nearby', () => {
  emptyHouse();
  const a = item('sofa', 0, 12, 3); S.house.items.push(a);
  const b = item('sofa', 0, 12, 3);
  assert.equal(fits(b), false);
  assert.ok(findSpot(b)); assert.ok(fits(b));
  const r = rectOf(b); assert.ok(r.x0 >= 10 && r.x1 <= 15);
});

test('rugs go under furniture, but a yoga mat needs clear space', () => {
  emptyHouse(); S.house.items.push(item('table', 0, 12, 3));
  assert.equal(fits(item('rug', 0, 12, 3)), true); assert.equal(fits(item('yogamat', 0, 12, 3)), false);
});

test('small things rest on tables', () => {
  emptyHouse(); S.house.items.push(item('table', 0, 12, 3));
  const v = item('vase', 0, 12, 3); findSpot(v);
  assert.equal(v.y, ITEMS.table.top);
});

test('rooms need support, and the ground floor stays in one piece', () => {
  emptyHouse();
  assert.equal(canAddRoom(1, 4), false); assert.equal(canAddRoom(0, 0), false); assert.equal(canAddRoom(0, 4), true);
  addRoom(0, 4); addRoom(1, 4);
  assert.equal(canRemoveRoom(0, 4), false); assert.equal(canRemoveRoom(0, 3), false); assert.equal(canRemoveRoom(1, 4), true);
  removeRoom(1, 4); assert.equal(canRemoveRoom(0, 4), true);
});

test('undo and redo restore the house', () => {
  emptyHouse(); checkpoint(); addRoom(0, 4);
  undo(); assert.equal(cellAt(0, 4), undefined);
  redo(); assert.ok(cellAt(0, 4));
});

test('every action an item offers exists', () => {
  for (const it of Object.values(ITEMS)) for (const u of it.use || []) assert.ok(ACTS[u], `${it.id}: ${u}`);
});

test('there are hundreds of designs to pick from, each with its own id', () => {
  const pieces = Object.values(SLOTS).reduce((n, s) => n + Object.keys(s).length, 0);
  assert.ok(WALL_DESIGNS.length > 500 && FLOOR_DESIGNS.length > 100 && pieces > 250 && Object.keys(ITEMS).length > 550);
  assert.ok(Object.entries(ITEMS).every(([id, i]) => i.id === id && i.name && i.colors.length));
});

test('every garment and every item builds sound geometry', () => {
  const sound = (k) => Object.values(k.parts).flat().every((g) => !g.attributes.position.array.some(Number.isNaN));
  for (const slot in SLOTS) for (const s in SLOTS[slot]) {
    const g = { t: new Kit(), s: new Kit(), h: new Kit(), A: [new Kit(), new Kit()], L: [new Kit(), new Kit()] };
    SLOTS[slot][s].build(g, wearDefault(slot, s));
    assert.ok([g.t, g.s, g.h, ...g.A, ...g.L].every(sound), `${slot} ${s}`);
  }
  for (const i of Object.values(ITEMS)) { const k = new Kit(); i.build(k, ...i.colors); assert.ok(sound(k), i.id); }
});

test('dolls saved by the first version keep their clothes', () => {
  const old = (o) => ({ size: 'adult', skin: '#f4cfb0', hair: 'long', hairColor: '#6b4a32', eyes: '#5a3d2b', lashes: true, outfit: 'dress', top: '#111111', bottom: '#222222', shoes: '#333333', extra: 'none', extraColor: '#444444', ...o });
  const dress = fixLook(old({ extra: 'wings' })).wear;
  assert.equal(dress.dress.a, '#111111'); assert.equal(dress.shoes.a, '#333333'); assert.ok(dress.back && dress.hat);
  for (const outfit of OLD_OUTFITS) for (const extra of OLD_EXTRAS) {
    const l = fixLook(old({ outfit, extra })), once = structuredClone(l);
    assert.ok(l.wear.dress || (l.wear.top && l.wear.bottom), outfit);
    assert.deepEqual(fixLook(l), once);
    if (extra !== 'none') assert.ok(l.wear.hat || l.wear.face || l.wear.neck || l.wear.back, extra);
  }
});
