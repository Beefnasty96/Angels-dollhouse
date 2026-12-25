// Path-finding for dolls: half-metre squares over every floor and the lot.
import { S, W, H, D, LOT, DOOR, cellAt, eachCell, colOf, rectOf, stairRects, footprint } from './state.js';
import { ITEMS } from './catalog.js';

const G = 0.5;
const NX = Math.round((LOT.x1 - LOT.x0) / G), NZ = Math.round((LOT.z1 - LOT.z0) / G);
const LV = 4, N = LV * NX * NZ;
let open = new Uint8Array(N);
let links = new Map();

const id = (l, ix, iz) => (l * NX + ix) * NZ + iz;
const px = (ix) => LOT.x0 + (ix + 0.5) * G, pz = (iz) => LOT.z0 + (iz + 0.5) * G;
const ixOf = (x) => Math.floor((x - LOT.x0) / G), izOf = (z) => Math.floor((z - LOT.z0) / G);
const parts = (n) => { const iz = n % NZ, r = (n - iz) / NZ, ix = r % NX; return [(r - ix) / NX, ix, iz]; };

export function rebuildNav() {
  open = new Uint8Array(N); links = new Map();
  for (let l = 0; l < LV; l++) for (let ix = 0; ix < NX; ix++) for (let iz = 0; iz < NZ; iz++) {
    if (l === 0 || (pz(iz) < D && cellAt(l, colOf(px(ix))))) open[id(l, ix, iz)] = 1;
  }
  const block = (l, r, pad) => {
    for (let ix = Math.max(0, ixOf(r.x0)); ix <= Math.min(NX - 1, ixOf(r.x1)); ix++)
      for (let iz = Math.max(0, izOf(r.z0)); iz <= Math.min(NZ - 1, izOf(r.z1)); iz++)
        if (px(ix) > r.x0 - pad && px(ix) < r.x1 + pad && pz(iz) > r.z0 - pad && pz(iz) < r.z1 + pad) open[id(l, ix, iz)] = 0;
  };
  for (const it of S.house.items) {
    const k = ITEMS[it.t].kind;
    if (k === 'floor' || (k === 'top' && it.y === 0 && footprint(it).w > 0.4)) block(it.l, rectOf(it), 0.02);
  }
  for (let l = 0; l < LV; l++) for (const r of stairRects(l)) block(l, r, 0);
  eachCell((cell, l, c) => {
    if (!cell.stairs || !cellAt(l + 1, c)) return;
    const a = id(l, ixOf(c * W + 0.25), 1), b = id(l + 1, ixOf(c * W + 4.75), 1);
    open[a] = open[b] = 1;
    const low = { x: c * W + 0.45, y: l * H, z: 0.55 }, high = { x: c * W + 4.6, y: (l + 1) * H, z: 0.55 };
    links.set(a, { to: b, via: [low, high] });
    links.set(b, { to: a, via: [high, low] });
  });
}

// Can a doll step sideways between these two squares without crossing a wall?
function crossX(l, ix, iz) { // from ix to ix + 1
  const x = LOT.x0 + (ix + 1) * G, z = pz(iz);
  if (z >= D || Math.abs(x / W - Math.round(x / W)) > 0.01) return true;
  const c = Math.round(x / W), a = cellAt(l, c - 1), b = cellAt(l, c);
  if (!a && !b) return true;
  if (!a || !b) return false;
  return a.side === 'open' || (a.side === 'door' && z > DOOR[0] && z < DOOR[1]);
}
function step(l, ix, iz, dx, dz) {
  const jx = ix + dx, jz = iz + dz;
  if (jx < 0 || jz < 0 || jx >= NX || jz >= NZ || !open[id(l, jx, jz)]) return false;
  if (dx && !crossX(l, dx > 0 ? ix : jx, iz)) return false;
  if (dx && dz) return !!open[id(l, jx, iz)] && !!open[id(l, ix, jz)] && crossX(l, dx > 0 ? ix : jx, jz);
  return true;
}
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

export function regionOf(l, x, z) { return z < D && cellAt(l, colOf(x)) ? `${l},${colOf(x)}` : 'yard'; }

export function nearestOpen(l, x, z, reach = 1.6, sameRegion = true) {
  const reg = regionOf(l, x, z); let best = -1, bd = reach * reach;
  const R = Math.ceil(reach / G), cx = ixOf(x), cz = izOf(z);
  for (let ix = Math.max(0, cx - R); ix <= Math.min(NX - 1, cx + R); ix++) for (let iz = Math.max(0, cz - R); iz <= Math.min(NZ - 1, cz + R); iz++) {
    const n = id(l, ix, iz);
    if (!open[n]) continue;
    const d = (px(ix) - x) ** 2 + (pz(iz) - z) ** 2;
    if (d < bd && (!sameRegion || regionOf(l, px(ix), pz(iz)) === reg)) { bd = d; best = n; }
  }
  return best;
}

// Returns points to walk through, or null when there is no way there.
export function findPath(from, to) {
  const start = nearestOpen(from.l, from.x, from.z), goal = nearestOpen(to.l, to.x, to.z);
  if (start < 0 || goal < 0) return null;
  const [gl, gx, gz] = parts(goal);
  const dist = new Float32Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1), done = new Uint8Array(N);
  const heap = [];
  const push = (f, n) => { let i = heap.length; heap.push([f, n]); while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let m = i; const a = 2 * i + 1, b = a + 1; if (a < heap.length && heap[a][0] < heap[m][0]) m = a; if (b < heap.length && heap[b][0] < heap[m][0]) m = b; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  // Stairs make straight-line distance misleading, so only use it on the goal's floor.
  const est = (l, ix, iz) => (l === gl && !links.size ? Math.hypot(ix - gx, iz - gz) : 0);
  dist[start] = 0; push(0, start);
  while (heap.length) {
    const [, n] = pop();
    if (n === goal) break;
    if (done[n]) continue;
    done[n] = 1;
    const [l, ix, iz] = parts(n);
    const relax = (m, w) => { const d = dist[n] + w; if (d < dist[m]) { dist[m] = d; prev[m] = n; const p = parts(m); push(d + est(...p), m); } };
    for (const [dx, dz] of DIRS) if (step(l, ix, iz, dx, dz)) relax(id(l, ix + dx, iz + dz), dx && dz ? 1.41 : 1);
    const k = links.get(n);
    if (k) relax(k.to, 9);
  }
  if (goal !== start && prev[goal] < 0) return null;
  const nodes = [goal];
  while (nodes[0] !== start) nodes.unshift(prev[nodes[0]]);
  const out = [];
  nodes.forEach((n, i) => {
    const [l, ix, iz] = parts(n);
    if (i && links.get(nodes[i - 1])?.to === n) out.push(...links.get(nodes[i - 1]).via.map((p) => ({ ...p, l: p.y / H, stair: true })));
    out.push({ x: px(ix), y: l * H, z: pz(iz), l });
  });
  // Drop points in the middle of straight runs.
  return out.filter((p, i) => {
    const a = out[i - 1], b = out[i + 1];
    return !a || !b || p.stair || a.stair || b.stair || Math.abs((p.x - a.x) * (b.z - p.z) - (p.z - a.z) * (b.x - p.x)) > 1e-4;
  });
}

export function randomSpot(l, x, z, r = 4) {
  for (let i = 0; i < 12; i++) {
    const n = nearestOpen(l, x + (Math.random() - 0.5) * 2 * r, z + (Math.random() - 0.5) * r, 0.8, false);
    if (n >= 0) { const [ll, ix, iz] = parts(n); return { l: ll, x: px(ix), z: pz(iz) }; }
  }
  return null;
}
