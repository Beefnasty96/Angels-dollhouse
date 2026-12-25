// Turns the house model into a 3D scene: rooms, roof, garden and furniture.
import * as THREE from 'three';
import { S, W, H, D, CEIL, MAXC, MAXL, DOOR, cellAt, eachCell, canAddRoom, footprint } from './state.js';
import { ITEMS } from './catalog.js';
import { Kit, disposeTree } from './kit.js';
import { WALLS, FLOORS, SIDINGS, patternMat, shade } from './textures.js';

export const root = new THREE.Group();
const floors = Array.from({ length: MAXL }, () => new THREE.Group());
const roof = new THREE.Group(), garden = new THREE.Group(), ghosts = new THREE.Group();
root.add(...floors, roof, garden, ghosts);
export const itemMeshes = new Map(); // id -> group
let shells = []; // things a finger can land on: floors, walls, lawn
let outerSides = [];

export const SEASONS = {
  spring: { name: 'Spring', grass: '#a5d68c', sky: '#cfeefa', leaf: null, fall: 'petal' },
  summer: { name: 'Summer', grass: '#8ecb70', sky: '#bfe8ff', leaf: null, fall: null },
  autumn: { name: 'Autumn', grass: '#c9bd72', sky: '#f3e3d3', leaf: '#e08a4a', fall: 'leaf' },
  winter: { name: 'Winter', grass: '#f2f6fb', sky: '#dfe9f5', leaf: '#dfeaf2', fall: 'snow' },
};

// A flat panel whose pattern lines up with the world, so neighbouring pieces match.
function panel(w, h, mat, u0 = 0, v0 = 0) {
  const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv, m = mat.userData.m || 1, mv = mat.userData.tall ? CEIL : m;
  for (let i = 0; i < 4; i++) uv.setXY(i, (u0 + uv.getX(i) * w) / m, (v0 + uv.getY(i) * h) / mv);
  const mesh = new THREE.Mesh(g, mat);
  mesh.receiveShadow = true;
  return mesh;
}
// The solid parts of a side wall, as [z0, z1, y0, y1].
const sideParts = (kind) => (kind === 'open' ? [] : kind === 'door'
  ? [[0, DOOR[0], 0, CEIL], [DOOR[1], D, 0, CEIL], [DOOR[0], DOOR[1], 2.1, CEIL]] : [[0, D, 0, CEIL]]);

function buildCell(cell, l, c) {
  const g = floors[l], x0 = c * W, y0 = l * H, trim = S.house.ext.trim;
  const wallMat = patternMat('wall', WALLS, cell.wall.p, cell.wall.a, cell.wall.b);
  const floorMat = patternMat('floor', FLOORS, cell.floor.p, cell.floor.a);
  const sideMat = patternMat('siding', SIDINGS, 'clap', S.house.ext.wall);
  const shell = (mesh, info) => { mesh.userData = { l, c, ...info }; shells.push(mesh); g.add(mesh); };
  const k = new Kit();

  const below = cellAt(l - 1, c), hole = below && below.stairs;
  const slabs = hole ? [[0, 1.1, 0, 1.05], [4.5, 5, 0, 1.05], [0, 5, 1.05, D]] : [[0, 5, 0, D]];
  for (const [a, b, z0, z1] of slabs) {
    const p = panel(b - a, z1 - z0, floorMat, a, -z1);
    p.rotation.x = -Math.PI / 2; p.position.set(x0 + (a + b) / 2, y0 + 0.002, (z0 + z1) / 2);
    shell(p, { kind: 'floor' });
    k.box(b - a, 0.15, z1 - z0, x0 + (a + b) / 2, y0 - 0.15, (z0 + z1) / 2, trim, { r: 0 });
  }
  if (hole) { // a railing round the stairwell
    for (let i = 0; i <= 8; i++) k.cyl(0.018, 0.018, 0.8, x0 + 1.12 + i * 0.42, y0, 1.1, trim, { seg: 6 });
    k.box(3.5, 0.05, 0.06, x0 + 2.8, y0 + 0.8, 1.1, '#c99467'); k.box(0.06, 0.05, 1, x0 + 1.12, y0 + 0.8, 0.6, '#c99467');
  }

  const back = panel(W, CEIL, wallMat, x0, 0);
  back.position.set(x0 + W / 2, y0 + CEIL / 2, 0.06); shell(back, { kind: 'wall', wall: 'b' });
  k.box(W, H, 0.12, x0 + W / 2, y0 - 0.15, -0.01, S.house.ext.wall, { r: 0 });
  k.box(W, 0.14, 0.05, x0 + W / 2, y0, 0.08, trim, { r: 0.01 }); k.box(W, 0.09, 0.07, x0 + W / 2, y0 + CEIL - 0.09, 0.09, trim, { r: 0.02 });

  for (const s of [-1, 1]) {
    const nb = cellAt(l, c + s), kind = nb ? (s < 0 ? nb.side : cell.side) : 'wall', x = x0 + (s > 0 ? W : 0);
    for (const [z0, z1, h0, h1] of sideParts(kind)) {
      const p = panel(z1 - z0, h1 - h0, wallMat, s < 0 ? -z1 : z0, h0);
      p.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2;
      p.position.set(x - s * 0.065, y0 + (h0 + h1) / 2, (z0 + z1) / 2);
      const dest = nb ? g : null;
      shell(p, { kind: 'wall', wall: s < 0 ? 'l' : 'r' });
      if (!dest) outerSides.push({ s, mesh: p });
      if (h0 === 0) { const b = new Kit().box(0.05, 0.14, z1 - z0, x - s * 0.085, y0, (z0 + z1) / 2, trim, { r: 0.01 }).build(); g.add(b); if (!nb) outerSides.push({ s, mesh: b }); }
    }
    if (!nb) { // outside wall
      const core = new Kit().box(0.12, H, D, x, y0 - 0.15, D / 2, trim, { r: 0 }).build();
      const out = panel(D, H, sideMat, 0, y0); out.rotation.y = s * Math.PI / 2; out.position.set(x + s * 0.066, y0 + H / 2 - 0.15, D / 2);
      g.add(core, out); outerSides.push({ s, mesh: core }, { s, mesh: out });
    } else if (s > 0) {
      for (const [z0, z1, h0, h1] of sideParts(kind)) k.box(0.115, h1 - h0, z1 - z0, x, y0 + h0, (z0 + z1) / 2, trim, { r: 0 });
      if (kind === 'door') {
        for (const z of DOOR) k.box(0.2, 2.16, 0.09, x, y0, z, trim, { r: 0.02 });
        k.box(0.2, 0.1, 1.29, x, y0 + 2.08, 3, trim, { r: 0.02 });
      } else if (kind === 'open') k.box(0.16, 0.14, D, x, y0 + CEIL - 0.14, D / 2, trim, { r: 0.02 });
    }
  }
  // Ceiling, open where stairs go up.
  const up = cell.stairs && cellAt(l + 1, c);
  for (const [a, b, z0, z1] of up ? [[0, 1.1, 0, 1.05], [4.5, 5, 0, 1.05], [0, 5, 1.05, D]] : [[0, 5, 0, D]]) k.box(b - a, 0.02, z1 - z0, x0 + (a + b) / 2, y0 + CEIL - 0.02, (z0 + z1) / 2, '#fffdf9', { r: 0 });
  if (up) {
    const n = 13;
    for (let i = 0; i < n; i++) {
      const x = x0 + 0.75 + i * 0.29, y = y0 + ((i + 1) * H) / (n + 0.6);
      k.box(0.32, 0.06, 0.88, x, y - 0.06, 0.56, '#c99467', { r: 0.015 }); k.box(0.04, H / n, 0.84, x - 0.13, y - H / n, 0.56, trim, { r: 0 });
      k.cyl(0.016, 0.016, 0.75, x, y, 0.98, trim, { seg: 6 });
    }
    k.box(4.62, 0.06, 0.07, x0 + 2.5, y0 + 2.28, 0.98, '#c99467', { rz: Math.atan2(H * 12 / 13.6, 12 * 0.29) });
  }
  g.add(k.build());
}

function buildRoof() {
  const { roof: col, style, trim } = S.house.ext;
  const mat = patternMat('siding', SIDINGS, 'roof', col);
  const k = new Kit();
  for (let l = 0; l < MAXL; l++) for (let c = 0; c < MAXC; c++) {
    if (!cellAt(l, c) || cellAt(l + 1, c)) continue;
    let e = c; while (cellAt(l, e + 1) && !cellAt(l + 1, e + 1)) e++;
    const x0 = c * W, x1 = (e + 1) * W, y = (l + 1) * H - 0.15, cx = (x0 + x1) / 2, w = x1 - x0;
    const lo = cellAt(l + 1, c - 1) ? 0 : 0.35, hi = cellAt(l + 1, e + 1) ? 0 : 0.35;
    k.box(w + 0.1, 0.16, D + 0.12, cx, y, D / 2, trim, { r: 0 });
    if (style === 'flat') {
      for (let x = x0 + 0.15; x < x1; x += 0.35) for (const z of [0.1, D - 0.1]) k.cyl(0.03, 0.045, 0.6, x, y + 0.16, z, trim, { seg: 8 });
      for (const z of [0.1, D - 0.1]) k.box(w, 0.08, 0.14, cx, y + 0.74, z, trim);
      const top = panel(w, D, patternMat('floor', FLOORS, 'tiles', '#e8dfe6')); top.rotation.x = -Math.PI / 2; top.position.set(cx, y + 0.17, D / 2); roof.add(top);
    } else {
      const rise = style === 'steep' ? 3.6 : 2.2, run = D / 2 + 0.3, slope = Math.hypot(rise, run), len = w + lo + hi;
      for (const s of [-1, 1]) {
        const p = panel(len, slope, mat); p.castShadow = true;
        p.rotation.order = 'YXZ'; p.rotation.y = s < 0 ? Math.PI : 0; p.rotation.x = -Math.atan2(run, rise);
        p.position.set(cx + (hi - lo) / 2, y + 0.12 + rise / 2, D / 2 + s * run / 2); roof.add(p);
        k.box(len, 0.12, 0.1, cx + (hi - lo) / 2, y + 0.04, D / 2 + s * (run - 0.02), trim, { r: 0.03 });
      }
      const n = Math.round(len / 0.34); // scalloped trim along the eaves
      for (let i = 0; i < n; i++) k.cyl(0.17, 0.17, 0.05, x0 - lo + (i + 0.5) * (len / n), y + 0.12, D / 2 + run + 0.02, trim, { rx: Math.PI / 2, seg: 14 });
      k.cyl(0.09, 0.09, len, cx + (hi - lo) / 2, y + 0.12 + rise - len / 2, D / 2, trim, { rz: Math.PI / 2, seg: 10 });
      for (const [x, s, edge] of [[x0, -1, lo], [x1, 1, hi]]) if (edge) {
        const tri = new THREE.Shape([new THREE.Vector2(-D / 2, 0), new THREE.Vector2(D / 2, 0), new THREE.Vector2(0, rise * 0.92)]);
        const m = new THREE.Mesh(new THREE.ShapeGeometry(tri), new THREE.MeshStandardMaterial({ color: S.house.ext.wall, side: THREE.DoubleSide, roughness: 0.9 }));
        m.rotation.y = Math.PI / 2; m.position.set(x, y + 0.14, D / 2); m.castShadow = true; roof.add(m);
        k.cyl(0.05, 0.05, 0.3, x + s * 0.3, y + 0.12 + rise, D / 2, trim); k.sph(0.12, x + s * 0.3, y + 0.5 + rise, D / 2, trim);
      }
      // A dormer in the middle of each roof, with a heart above its window.
      const dz = D / 2 + run * 0.62, dy = y + 0.12 + rise * 0.3, dh = rise * 0.42;
      k.box(1.3, dh, 1.5, cx, dy, dz - 0.6, S.house.ext.wall, { r: 0.02 });
      k.box(0.8, dh * 0.7, 0.06, cx, dy + dh * 0.16, dz + 0.16, trim); k.box(0.66, dh * 0.7 - 0.12, 0.03, cx, dy + dh * 0.16 + 0.06, dz + 0.19, '#ffffff', { mat: 'sky', r: 0 });
      for (const s of [-1, 1]) k.box(1, 0.1, 1.8, cx + s * 0.4, dy + dh + 0.17, dz - 0.55, shade(col, -0.12), { rz: -s * 0.62 });
      const hy = dy + dh + 0.12;
      k.box(0.17, 0.17, 0.06, cx, hy - 0.05, dz + 0.17, '#e8577e', { rz: Math.PI / 4, r: 0.01 }); for (const s of [-1, 1]) k.sph(0.088, cx + s * 0.062, hy + 0.096, dz + 0.17, '#e8577e', { sz: 0.4 });
    }
    if (l === Math.max(...Object.keys(S.house.cells).map((q) => +q[0])) && style !== 'flat') { // chimney
      const x = x1 - 1.1, rise = style === 'steep' ? 3.6 : 2.2;
      k.box(0.6, rise + 0.3, 0.6, x, y + 0.6, D / 2 - 0.9, '#d98f7c', { r: 0.02 }); k.box(0.74, 0.14, 0.74, x, y + rise + 0.85, D / 2 - 0.9, trim); k.cyl(0.12, 0.15, 0.25, x, y + rise + 0.98, D / 2 - 0.9, '#b9674f');
    }
    c = e;
  }
  if (Object.values(k.parts).some((p) => p.length)) roof.add(k.build());
}

function buildGarden() {
  const s = SEASONS[S.house.season], mat = patternMat('ground', FLOORS, 'grass', s.grass);
  const lawn = new THREE.Mesh(new THREE.CircleGeometry(34, 64), mat), uv = lawn.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 45, uv.getY(i) * 45);
  lawn.rotation.x = -Math.PI / 2; lawn.scale.y = 0.62; lawn.position.set((MAXC * W) / 2, -0.16, 1.5); lawn.receiveShadow = true;
  lawn.userData = { l: 0, c: null, kind: 'lawn' }; shells.push(lawn); garden.add(lawn);
  const k = new Kit(), snow = S.house.season === 'winter';
  k.cyl(34, 33, 1.2, (MAXC * W) / 2, -1.38, 1.5, shade(s.grass, -0.18), { sz: 0.62, seg: 64 });
  // Scenery behind the house.
  const leaf = { spring: '#a9d79a', summer: '#7fbf78', autumn: '#e0a05a', winter: '#e6eef5' }[S.house.season];
  for (let i = 0; i < 15; i++) {
    const x = -13 + i * 4.1 + Math.sin(i * 7) * 1.2, z = -7 - Math.abs(Math.sin(i * 3.1)) * 5, r = 1.5 + (i * 37 % 10) * 0.1;
    if (i % 3) { k.cyl(0.2, 0.3, 1.8, x, -0.2, z, '#8a6446', { seg: 8 }); k.sph(r, x, 2.5, z, shade(leaf, (i % 4) * 0.06), { seg: 12, sy: 1.15 }); }
    else for (let j = 0; j < 3; j++) k.cyl(0.05, 1.4 - j * 0.3, 1.9, x, 0.3 + j * 1.05, z, snow ? '#d5e4ea' : '#6fa583', { seg: 10 });
  }
  const g = k.build(); garden.add(g);
}

function buildGhosts() {
  const mat = new THREE.MeshBasicMaterial({ color: '#e8577e', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  const line = new THREE.LineBasicMaterial({ color: '#e8577e' });
  for (let l = 0; l < MAXL; l++) for (let c = 0; c < MAXC; c++) {
    if (!canAddRoom(l, c)) continue;
    const geo = new THREE.BoxGeometry(W - 0.3, H - 0.35, D - 0.4), m = new THREE.Mesh(geo, mat);
    m.position.set(c * W + W / 2, l * H + H / 2, D / 2); m.userData = { ghost: true, l, c };
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), line));
    const k = new Kit().box(0.9, 0.2, 0.1, 0, -0.1, 0, '#e8577e', { mat: 'glow', r: 0.05 }).box(0.2, 0.9, 0.1, 0, -0.45, 0, '#e8577e', { mat: 'glow', r: 0.05 }).build();
    k.position.z = D / 2 - 0.1; k.traverse((o) => { o.raycast = () => {}; }); m.add(k);
    m.children[0].raycast = () => {};
    ghosts.add(m);
  }
}

const clear = (g) => { for (const ch of [...g.children]) { g.remove(ch); disposeTree(ch); } };

export function rebuildShell() {
  shells = []; outerSides = [];
  floors.forEach(clear); clear(roof); clear(garden); clear(ghosts);
  eachCell(buildCell);
  buildRoof(); buildGarden(); buildGhosts();
}
export const shellMeshes = () => shells.filter((m) => m.visible && m.parent.visible);
export const ghostMeshes = () => ghosts.children;

/* ---------- Furniture ---------- */
export function placeMesh(g, it) {
  g.position.set(it.x, it.l * H + it.y, it.z);
  g.rotation.y = (it.r * Math.PI) / 2;
}
export function makeItem(t, colors) {
  const k = new Kit();
  ITEMS[t].build(k, ...colors);
  return k.build();
}
export function addItemMesh(it) {
  removeItemMesh(it.id);
  let colors = it.c;
  const leaf = SEASONS[S.house.season].leaf; // garden greenery follows the seasons
  if (leaf && it.t === 'tree') colors = [leaf];
  const g = makeItem(it.t, colors);
  g.userData.item = it;
  if (ITEMS[it.t].swing) { // the seat hangs separately so it can move
    const k = new Kit(); k.box(0.7, 0.05, 0.3, 0, -1.5, 0, it.c[1]);
    for (const s of [-1, 1]) k.cyl(0.012, 0.012, 1.48, s * 0.32, -1.47, 0, '#4d4256', { seg: 6 });
    const seat = k.build(); seat.position.y = 2; seat.name = 'seat'; g.add(seat);
  }
  placeMesh(g, it);
  itemMeshes.set(it.id, g); root.add(g);
  return g;
}
export function removeItemMesh(id) {
  const g = itemMeshes.get(id);
  if (g) { root.remove(g); disposeTree(g); itemMeshes.delete(id); }
}
export function rebuildItems() {
  for (const id of [...itemMeshes.keys()]) removeItemMesh(id);
  S.house.items.forEach(addItemMesh);
}

/* ---------- What is visible ---------- */
export const view = { floor: MAXL, roof: true, ghosts: false };
export function applyView(yaw, indoors) {
  floors.forEach((f, l) => { f.visible = l <= view.floor; });
  roof.visible = view.roof && view.floor >= MAXL - 1;
  ghosts.visible = view.ghosts;
  for (const g of itemMeshes.values()) {
    const it = g.userData.item; // garden things step aside when looking closely into a room
    g.visible = it.l <= view.floor && !(indoors && it.l === 0 && it.z > D);
  }
  // Fold away the outside wall that the camera is looking through.
  for (const o of outerSides) o.mesh.visible = !(yaw * o.s > 0.3);
}

// A soft footprint under whatever is being moved.
export const marker = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: false, depthTest: false }));
marker.renderOrder = 5; marker.visible = false; root.add(marker);
export function showMarker(it, ok) {
  if (!it) { marker.visible = false; return; }
  const def = ITEMS[it.t], f = footprint(it);
  marker.visible = true; marker.material.color.set(ok ? '#7cc6a4' : '#e2384d');
  if (def.kind === 'wall') {
    marker.rotation.set(0, (it.r * Math.PI) / 2, 0); marker.scale.set(def.w + 0.12, def.h + 0.12, 1);
    marker.position.set(it.x, it.l * H + it.y, it.z);
  } else {
    marker.rotation.set(-Math.PI / 2, 0, 0); marker.scale.set(f.w + 0.12, f.d + 0.12, 1);
    marker.position.set(it.x, it.l * H + it.y + 0.03, it.z);
  }
}
