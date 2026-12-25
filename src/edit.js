// Moving furniture and changing rooms.
import * as THREE from 'three';
import { S, W, H, D, CEIL, uid, clampItem, settle, fits, findSpot, thingsOn, checkpoint, dropCheckpoint, rectOf, clamp, colOf, addRoom, removeRoom, cellAt, eachCell } from './state.js';
import { ITEMS } from './catalog.js';
import { addItemMesh, removeItemMesh, placeMesh, itemMeshes, shellMeshes, showMarker, rebuildShell, rebuildItems, view, root } from './house.js';
import { aim, camGoal, toScreen } from './stage.js';
import { touchNav, settleActors, puff } from './sim.js';
import { sfx } from './audio.js';

export const ed = { sel: null, cell: null, drag: null, onSelect: () => {}, onChange: () => {} };
const snap = (v) => Math.round(v * 8) / 8;

export function changed(id = null) { touchNav(); settleActors(id); ed.onChange(); }
export function refreshAll() { rebuildShell(); rebuildItems(); changed(); }

// What part of the house is under the finger?
export function shellAt(px, py) {
  const hit = aim(px, py).intersectObjects(shellMeshes(), false)[0];
  if (!hit) return null;
  const { l, kind, wall } = hit.object.userData;
  return { l, kind, wall, x: hit.point.x, y: hit.point.y - l * H, z: hit.point.z, c: kind === 'lawn' ? null : hit.object.userData.c, t: hit.distance };
}
export function itemAt(px, py) {
  const list = [...itemMeshes.values()].filter((g) => g.visible), hits = aim(px, py).intersectObjects(list, true);
  const wall = aim(px, py).intersectObjects(shellMeshes(), false)[0];
  if (!hits.length || (wall && wall.distance < hits[0].distance - 0.05)) return null;
  const up = (o) => { while (o && !o.userData.item) o = o.parent; return o?.userData.item; };
  const first = up(hits[0].object); // a rug should not steal taps from what stands on it
  if (first && ITEMS[first.t].kind === 'rug') return first;
  return first;
}
function moveTo(it, px, py) {
  const kind = ITEMS[it.t].kind, s = shellAt(px, py);
  if (kind === 'top') { // look for a table top under the finger first
    const r = aim(px, py).ray; let best = s ? s.t : Infinity, on = null;
    for (const o of S.house.items) {
      const top = ITEMS[o.t].top; if (!top || o.id === it.id || o.l > view.floor || o.y > 0) continue;
      const t = (o.l * H + top - r.origin.y) / r.direction.y; if (t <= 0 || t >= best) continue;
      const x = r.origin.x + r.direction.x * t, z = r.origin.z + r.direction.z * t, q = rectOf(o);
      if (x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1) { best = t; on = { o, x, z }; }
    }
    if (on) { it.l = on.o.l; it.x = on.x; it.z = on.z; settle(clampItem(it)); return; }
  }
  if (!s) return;
  if (kind === 'wall') {
    if (s.kind === 'lawn') return;
    it.l = s.l; it.wall = s.wall || 'b'; it.x = s.wall && s.wall !== 'b' ? s.c * W + W / 2 : snap(s.x);
    if (s.kind === 'wall') it.y = snap(s.y); if (it.wall !== 'b') it.z = snap(s.z);
  } else {
    if (kind === 'ceil' && s.kind === 'lawn') return;
    it.l = s.l; it.x = snap(s.x); it.z = snap(s.z);
    if (s.kind === 'wall' && s.wall !== 'b') it.x += s.wall === 'l' ? 0.1 : -0.1;
  }
  settle(clampItem(it));
}

export function select(it) { ed.sel = it; showMarker(it, true); ed.onSelect(it); }

export function startDrag(it, px, py, isNew = false) {
  if (!isNew) checkpoint();
  const p = toScreen(it.x, it.l * H + it.y + (ITEMS[it.t].kind === 'wall' ? 0 : 0.02), it.z);
  ed.drag = { it, isNew, kids: isNew ? [] : thingsOn(it).map((k) => ({ k, dx: k.x - it.x, dz: k.z - it.z, from: { ...k } })), from: { ...it }, ox: isNew ? 0 : clamp(p.x - px, -90, 90), oy: isNew ? -34 : clamp(p.y - py, -90, 90) };
  sfx('pick'); select(it);
}
export function drag(px, py) {
  const g = ed.drag; if (!g) return;
  moveTo(g.it, px + g.ox, py + g.oy);
  g.ok = fits(g.it, g.kids.map((q) => q.k.id));
  for (const { k, dx, dz } of g.kids) { k.l = g.it.l; k.x = g.it.x + dx; k.z = g.it.z + dz; placeMesh(itemMeshes.get(k.id), k); }
  const m = itemMeshes.get(g.it.id); placeMesh(m, g.it); m.position.y += 0.05; showMarker(g.it, g.ok);
}
export function endDrag(cancel) {
  const g = ed.drag; if (!g) return; ed.drag = null;
  let ok = !cancel && fits(g.it, g.kids.map((q) => q.k.id));
  if (!ok && !cancel && !g.kids.length) ok = findSpot(g.it);
  if (!ok) {
    if (g.isNew) { S.house.items = S.house.items.filter((i) => i !== g.it); removeItemMesh(g.it.id); dropCheckpoint(); select(null); sfx('no'); return changed(); }
    Object.assign(g.it, g.from); for (const q of g.kids) { Object.assign(q.k, q.from); placeMesh(itemMeshes.get(q.k.id), q.k); }
    dropCheckpoint(); sfx('no');
  } else { sfx('place'); const p = g.it; puff('spark', p.x, p.l * H + p.y + 0.2, p.z, 5, 0.5); }
  placeMesh(itemMeshes.get(g.it.id), g.it); select(g.it); changed(g.it.id);
}

export function createItem(t, colors) {
  const def = ITEMS[t], h = S.house;
  // Aim for the room in the middle of the view.
  let best = null, bd = 1e9;
  eachCell((_, l, c) => { if (l > view.floor) return; const d = Math.hypot(c * W + W / 2 - camGoal.x, (l * H + 1.4 - camGoal.y) * 1.3); if (d < bd) { bd = d; best = { l, c }; } });
  const out = def.yard; if (out) camGoal.z = Math.max(camGoal.z, 6); // step out into the garden to see it
  const it = { id: uid(), t, l: out ? 0 : best.l, x: out ? clamp(camGoal.x, 0, 30) : best.c * W + W / 2, z: out ? 7.5 : 2.8, y: def.y || 0, r: 0, c: colors || [...def.colors] };
  if (def.kind === 'wall') it.wall = 'b';
  checkpoint(); h.items.push(it);
  return it;
}
export function addItem(t) {
  const it = createItem(t);
  if (!findSpot(it)) { S.house.items.pop(); dropCheckpoint(); sfx('no'); return null; }
  addItemMesh(it); select(it); sfx('place'); puff('spark', it.x, it.l * H + it.y + 0.3, it.z, 8, 0.5); changed(it.id); return it;
}
export function dragNew(t, px, py) { const it = createItem(t); settle(clampItem(it)); addItemMesh(it); startDrag(it, px, py, true); drag(px, py); }

export function rotateSel() {
  const it = ed.sel; if (!it || ITEMS[it.t].kind === 'wall') return;
  checkpoint(); const from = { ...it }, kids = thingsOn(it), at = kids.map((k) => ({ ...k }));
  it.r = (it.r + 1) % 4; settle(clampItem(it));
  if (!fits(it, kids.map((k) => k.id)) && !(kids.length === 0 && findSpot(it))) { Object.assign(it, from); dropCheckpoint(); sfx('no'); return false; }
  kids.forEach((k, i) => { const dx = at[i].x - from.x, dz = at[i].z - from.z; k.x = it.x + dz; k.z = it.z - dx; k.r = (k.r + 1) % 4; placeMesh(itemMeshes.get(k.id), k); });
  placeMesh(itemMeshes.get(it.id), it); showMarker(it, true); sfx('tap'); changed(it.id); return true;
}
export function colorSel(i, col) { const it = ed.sel; if (!it) return; checkpoint(); it.c[i] = col; addItemMesh(it); sfx('tap'); ed.onChange(); }
export function copySel() {
  const src = ed.sel; if (!src) return; checkpoint();
  const it = { ...structuredClone(src), id: uid() }; S.house.items.push(it);
  if (!findSpot(it)) { S.house.items.pop(); dropCheckpoint(); sfx('no'); return false; }
  addItemMesh(it); select(it); sfx('place'); changed(it.id); return true;
}
export function removeSel() {
  const it = ed.sel; if (!it) return; checkpoint(); const kids = thingsOn(it);
  S.house.items = S.house.items.filter((i) => i !== it); removeItemMesh(it.id);
  for (const k of kids) { k.y = 0; findSpot(k); placeMesh(itemMeshes.get(k.id), k); }
  select(null); sfx('remove'); changed(it.id);
}

/* ---------- Rooms ---------- */
const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W - 0.2, CEIL - 0.1, D - 0.05)), new THREE.LineBasicMaterial({ color: '#e8577e', depthTest: false, transparent: true }));
frame.renderOrder = 6; frame.visible = false; root.add(frame);
export function selectCell(l, c) {
  ed.cell = l === null ? null : { l, c }; frame.visible = !!ed.cell;
  if (ed.cell) frame.position.set(c * W + W / 2, l * H + CEIL / 2, D / 2);
}
export function editCell(fn) { if (!ed.cell) return; checkpoint(); fn(cellAt(ed.cell.l, ed.cell.c), ed.cell); refreshAll(); }
export function newRoom(l, c) { checkpoint(); addRoom(l, c); refreshAll(); selectCell(l, c); sfx('build'); puff('spark', c * W + 2.5, l * H + 1.4, 3, 26, 2); }
export function dropRoom() { const { l, c } = ed.cell; checkpoint(); removeRoom(l, c); selectCell(null); refreshAll(); sfx('remove'); }
