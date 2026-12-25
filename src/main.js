// Start-up, touch input and the main loop.
import * as THREE from 'three';
import { S, H, loadSlot, saveSlot, loadSettings, starterHouse, colOf, inHouse } from './state.js';
import { ITEMS, ACTS } from './catalog.js';
import { ghostMeshes, rebuildShell, rebuildItems, view, showMarker } from './house.js';
import { canvas, renderer, scene, camera, resize, homeView, focusRoom, pan, orbit, zoom, aim, ease, light, weather, pace, camGoal } from './stage.js';
import { sim, dolls, pets, rebuildActors, settleActors, stepSim, place, puff } from './sim.js';
import { ed, shellAt, itemAt, select, startDrag, drag, endDrag, selectCell, newRoom, addItem } from './edit.js';
import { ui, render, setMode, toast, paintWho, tick, closeMenu, menuOpen, itemMenu, dollMenu, petMenu, openHelp, back } from './ui.js';
import { pumpThumbs } from './thumbs.js';
import { audio, unlock, sfx } from './audio.js';
import { regionOf } from './nav.js';

/* ---------- Load ---------- */
const st = (ui.settings = loadSettings());
audio.music = st.music ?? true; audio.effects = st.effects ?? true; sim.needs = st.needs ?? true; sim.auto = st.auto ?? true; S.slot = st.slot || 0;
const saved = loadSlot(S.slot), fresh = !saved;
S.house = saved || starterHouse();
resize(); rebuildShell(); rebuildItems(); rebuildActors(); settleActors(); homeView(true); setMode('play');

/* ---------- The doll maker gets its own little stage ---------- */
const booth = new THREE.Scene(); booth.background = new THREE.Color('#f7d3dc');
{ const s = new THREE.DirectionalLight('#fff4e6', 2.3); s.position.set(-3, 5, 6); const d = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.8, 0.12, 48), new THREE.MeshStandardMaterial({ color: '#fffaf5' })); d.position.y = -0.06; booth.add(new THREE.HemisphereLight('#ffffff', '#f0cdd2', 2), s, d); }
const boothCam = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
ui.onMaker = (m) => { const g = (m || booth.last).a.m.group; if (m) { booth.last = m; booth.add(g); g.position.set(0, 0, 0); g.visible = true; } else { if (dolls.has(booth.last.a.d.id) || pets.has(booth.last.a.d.id)) { scene.children[0].add(g); booth.last.a.sync(); } } };
function renderBooth(dt) {
  const { a, isPet, spin } = ui.maker, w = innerWidth, h = innerHeight, g = a.m.group, tall = w <= 640;
  a.m.animate(dt, 'stand', { mood: 'happy' }); g.position.set(0, 0, 0); g.rotation.y = spin; a.facing = a.face = 0;
  const span = isPet ? 0.95 : 2.15; boothCam.aspect = w / h;
  const pw = document.getElementById('maker').offsetWidth, share = tall ? 0.38 : Math.min(1, (w - pw) / h / 0.55); boothCam.position.set(0, span * 0.46 + 0.1, span / 2 / Math.tan((13 * Math.PI) / 180) / share + 0.3); boothCam.lookAt(0, span * 0.42, 0);
  if (tall) boothCam.setViewOffset(w, h, 0, h * 0.31, w, h); else boothCam.setViewOffset(w, h, pw / 2, 0, w, h);
  boothCam.updateProjectionMatrix(); renderer.render(booth, boothCam);
}

/* ---------- Touch ---------- */
const pts = new Map(); let g = null, lastTap = { t: 0, x: 0, y: 0 };
const actorAt = (x, y) => {
  const hits = aim(x, y).intersectObjects([...dolls.values(), ...pets.values()].filter((a) => a.m.group.visible).map((a) => a.m.hit), false); if (!hits.length) return null;
  const s = shellAt(x, y); return s && s.t < hits[0].distance - 0.4 ? null : hits[0].object.userData.actor;
};
canvas.addEventListener('pointerdown', (e) => {
  unlock(); canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (document.activeElement?.blur) document.activeElement.blur();
  if (pts.size === 1) {
    g = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false, kind: 'pan', hadMenu: menuOpen(), right: e.button === 2 }; closeMenu();
    if (ui.maker) { g.kind = 'spin'; return; }
    if (g.right) { g.kind = 'orbit'; return; }
    if (ui.mode === 'play' || ui.mode === 'doll') { g.actor = actorAt(g.x, g.y); if (g.actor) g.kind = 'carry'; }
    if (ui.mode === 'sofa') {
      const it = itemAt(g.x, g.y); if (it && ed.sel === it) { g.kind = 'item'; g.item = it; }
      else if (it) g.hold = setTimeout(() => { if (g && !g.moved && pts.size === 1) { g.kind = 'item'; g.item = it; g.moved = true; startDrag(it, g.x, g.y); navigator.vibrate?.(15); } }, 380); // hold to pick anything up
    }
  } else if (pts.size === 2) {
    clearTimeout(g?.hold); if (g?.kind === 'item' && g.moved) endDrag(true); if (g?.kind === 'carry' && g.moved) drop(true);
    if (!ui.maker) g = { kind: 'pinch', moved: true, ...pinch() };
  }
});
function pinch() { const [a, b] = [...pts.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; }
canvas.addEventListener('pointermove', (e) => {
  const p = pts.get(e.pointerId); if (!p || !g) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (g.kind === 'pinch') { if (pts.size < 2) return; const q = pinch(); if (q.d > 10) zoom(g.d / q.d); orbit(q.mx - g.mx, q.my - g.my); Object.assign(g, q); return; }
  if (!g.moved) { if (Math.hypot(p.x - g.x, p.y - g.y) < 9) return; g.moved = true; clearTimeout(g.hold); if (g.kind === 'item') startDrag(g.item, g.x, g.y); if (g.kind === 'carry') lift(g.actor); }
  if (g.kind === 'pan') pan(dx, dy); else if (g.kind === 'orbit') orbit(dx, dy); else if (g.kind === 'spin') ui.maker.spin += dx * 0.012; else if (g.kind === 'item') drag(p.x, p.y); else if (g.kind === 'carry') carry(p.x, p.y);
});
const up = (e) => {
  if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); if (!g) return; clearTimeout(g.hold); const cancel = e.type === 'pointercancel';
  if (g.kind === 'pinch') { if (pts.size === 1) { const p = [...pts.values()][0]; g = { kind: 'pan', moved: true, x: p.x, y: p.y }; } else g = null; return; }
  const was = g; g = null;
  if (was.moved) { if (was.kind === 'item') endDrag(cancel); if (was.kind === 'carry') drop(cancel); return; }
  if (!cancel && was.kind !== 'spin' && was.kind !== 'orbit') tap(was, e.clientX, e.clientY);
};
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(e.deltaY * 0.0011)); }, { passive: false });
addEventListener('contextmenu', (e) => e.preventDefault());

function tap(was, x, y) {
  const now = performance.now(), dbl = now - lastTap.t < 320 && Math.hypot(x - lastTap.x, y - lastTap.y) < 40; lastTap = { t: dbl ? 0 : now, x, y };
  const s = shellAt(x, y);
  if (dbl && s && s.c !== null) { closeMenu(); focusRoom(s.l, s.c); return; }
  if (ui.mode === 'room') {
    const gh = aim(x, y).intersectObjects(ghostMeshes(), false)[0];
    if (gh && (!s || gh.distance < s.t)) { newRoom(gh.object.userData.l, gh.object.userData.c); if (ui.room === 'out') ui.room = 'wall'; render(); return; }
    sfx('tap'); if (s && s.c !== null) { selectCell(s.l, s.c); if (ui.room === 'out') ui.room = 'wall'; } else selectCell(null); render(); return;
  }
  if (ui.mode === 'sofa') { const it = itemAt(x, y); if (it) sfx('tap'); select(it === ed.sel ? null : it); return; }
  if (ui.mode === 'doll') return;
  if (was.hadMenu) return;
  const a = was.actor;
  if (a) { sfx('tap'); if (pets.has(a.d.id)) petMenu(a, x, y); else dollMenu(a, x, y); return; }
  const it = itemAt(x, y); if (it && itemMenu(it, x, y)) { sfx('tap'); return; }
  const me = sim.selected;
  if (me && s && (s.kind === 'floor' || s.kind === 'lawn') && s.z > 0 && s.z < 13 && s.x > -5 && s.x < 35) { me.order(() => { me.goTo({ l: s.l, x: s.x, z: s.z }); me.state = 'walk'; }); puff('spark', s.x, s.l * H + 0.1, s.z, 5, 0.15); sfx('tap'); }
}

/* ---------- Picking dolls up ---------- */
let from = null, lastAt = null, lastOver = null;
function lift(a) { a.stop?.(); a.path = []; from = { l: a.d.l, x: a.d.x, z: a.d.z }; a.state = 'held'; sfx('pick'); if (dolls.has(a.d.id)) { sim.selected = a; paintWho(true); a.m.say('😮', 1); } lastAt = { ...from }; lastOver = null; }
function carry(x, y) {
  const a = g.actor, s = shellAt(x, y + 30), p = a.m.group.position; if (!s) return;
  const at = { l: s.l, x: s.x, z: s.kind === 'wall' && s.wall === 'b' ? 0.5 : s.z }; if (s.kind === 'wall' && s.wall !== 'b') at.x += s.wall === 'l' ? 0.4 : -0.4;
  at.x = Math.min(34.5, Math.max(-4.5, at.x)); at.z = Math.min(12.7, Math.max(0.4, at.z)); lastAt = at; p.set(at.x, at.l * H + 0.35, at.z);
  const it = itemAt(x, y) || itemAt(x, y + 30); lastOver = it && ITEMS[it.t].use && dolls.has(a.d.id) ? it : null; showMarker(lastOver, true);
}
function drop(cancel) {
  const a = (g || {}).actor || held(), at = cancel ? from : lastAt; showMarker(null); a.state = 'idle'; a.pose = 'stand'; a.wait = 5; a.face = 0;
  if (!at) return a.sync(); place(a, at.l, at.x, at.z); sfx('place'); if (cancel) return;
  if (lastOver) { const use = ITEMS[lastOver.t].use, u = use.includes('sleep') ? 'sleep' : use[0]; a.order(() => a.useItem(lastOver, u, { now: true })); }
}
const held = () => [...dolls.values(), ...pets.values()].find((a) => a.state === 'held');

/* ---------- Photos ---------- */
ui.takePhoto = () => {
  showMarker(null); view.ghosts = false; ease(0); renderer.render(scene, camera); const url = canvas.toDataURL('image/jpeg', 0.93); view.ghosts = ui.mode === 'room'; sfx('photo');
  const f = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;background:#fff;z-index:30;pointer-events:none;transition:opacity .4s'; document.body.append(f); requestAnimationFrame(() => requestAnimationFrame(() => { f.style.opacity = 0; })); setTimeout(() => f.remove(), 500);
  const name = `Dollhouse ${new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-')}.jpg`;
  if (window.DollhouseNative) toast(window.DollhouseNative.savePhoto(name, url.split(',')[1]) ? 'Photo saved to your gallery' : 'The photo could not be saved');
  else { const a = document.createElement('a'); a.href = url; a.download = name; a.click(); toast('Photo saved'); }
};

/* ---------- Loop ---------- */
let prev = performance.now(), t = 0, whoT = 0, savedAt = 0;
export function frame(dt) {
  t += dt;
  pumpThumbs(); if (ui.maker) return renderBooth(dt);
  if (ui.mode === 'play' || ui.mode === 'doll') stepSim(dt); else { const sp = sim.speed; sim.speed = 0; stepSim(dt); sim.speed = sp; }
  for (const a of dolls.values()) if (a.then && a.state !== 'walk') { const f = a.then; a.then = null; if (a.state === 'idle') f(); }
  ease(dt); light(t); weather(dt, t); renderer.render(scene, camera);
  whoT += dt; if (whoT > 0.3) { whoT = 0; tick(); if (ui.mode === 'play') paintWho(); }
  const now = performance.now(); // real time, so a slow device saves just as often
  if (now - savedAt > 12000 || (ui.dirty && now - savedAt > 1500)) { savedAt = now; ui.dirty = false; saveSlot(); }
}
function loop(now) {
  const gap = Math.max(0, (now - prev) / 1000), dt = Math.min(0.1, gap); // the first frame can be stamped before start-up ended
  if (!document.hidden) pace(Math.min(0.4, gap)); prev = now; frame(dt); requestAnimationFrame(loop);
}
addEventListener('resize', () => { resize(); render(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) saveSlot(); }); addEventListener('pagehide', () => saveSlot());
window.Dollhouse = { back, save: () => saveSlot(), frame, S, sim, dolls, pets, ui, ed, view, regionOf, colOf, inHouse, ITEMS, ACTS, stepSim, ease, cam: camGoal, spawn: addItem, info: () => ({ ...renderer.info.render }) };
if (!location.hash.includes('test')) requestAnimationFrame(loop); else frame(0.016);
document.getElementById('splash').classList.add('gone');
if (fresh && !location.hash.includes('test')) openHelp();
console.log('READY', Math.round(performance.now()), fresh, S.house.day, Math.round(S.house.time)); setInterval(() => console.log('TIME', Math.round(S.house.time * 10) / 10, [...dolls.values()].map((a) => a.doing).join('/')), 5000);
for (const t of ['pointerdown', 'click', 'pointercancel']) addEventListener(t, (e) => console.log('EV', t, e.target.tagName), true);
setTimeout(() => { ui.takePhoto(); console.log('PHOTO', document.getElementById('toast').textContent); }, 15000);
