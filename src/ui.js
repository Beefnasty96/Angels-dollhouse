// Menus, trays and panels. Everything on screen that is not the 3D house.
import { S, NEEDS, LOOKS, PETS, newDoll, randomLook, DEFAULT_LOOK, starterHouse, emptyHouse, loadSlot, saveSlot, saveSettings, clearUndo, canUndo, canRedo, undo, redo, cellAt, canRemoveRoom, stairsBlocked, uid, eachCell, MAXL } from './state.js';
import { CATS, ITEMS, ACTS, SWATCHES, STYLE_NAMES, itemList } from './catalog.js';
import { WALLS, FLOORS, WALL_DESIGNS, FLOOR_DESIGNS, drawTile } from './textures.js';
import { WALL_THEMES, FLOOR_THEMES, FABRICS } from './patterns.js';
import { SLOTS, PRINTED, wearDefault, fixLook, randomOutfit } from './clothes.js';
import { view, SEASONS } from './house.js';
import { homeView, camGoal, view2 } from './stage.js';
import { sim, dolls, pets, SOCIALS, addDoll, addPet, removeActor, rebuildActors } from './sim.js';
import { ed, addItem, dragNew, drag, endDrag, rotateSel, colorSel, copySel, removeSel, select, selectCell, editCell, dropRoom, refreshAll } from './edit.js';
import { checkpoint } from './state.js';
import { itemThumb, wearThumb, dollThumb, petThumb } from './thumbs.js';
import { audio, setMusic, sfx } from './audio.js';

const $ui = document.getElementById('ui');
export const ui = { mode: 'play', cat: 'living', style: '', theme: { wall: 'all', floor: 'all' }, big: false, room: 'wall', maker: null, settings: {}, takePhoto() {} };

function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const k in props) { if (k === 'class') e.className = props[k]; else if (k === 'style') e.style.cssText = props[k]; else if (k.startsWith('on')) e[k.toLowerCase()] = props[k]; else if (props[k] !== undefined && props[k] !== false) e.setAttribute(k, props[k]); }
  e.append(...kids.flat().filter((k) => k !== null && k !== undefined && k !== false)); return e;
}
const P = {
  play: 'M12 20.5C5 16 3 12.500 3 9a4.500 4.500 0 0 1 9-1.500A4.500 4.500 0 0 1 21 9c0 3.500-2 7-9 11.500z', sofa: 'M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 11.500a2 2 0 0 1 4 0V14h10v-2.500a2 2 0 0 1 4 0V18H3zM6 18v2M18 18v2', room: 'M4 11l8-7 8 7M6 9.500V20h12V9.500M12 12v5M9.500 14.500h5', doll: 'M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM12 11l-5 9h10zM8.500 15L5 13M15.500 15l3.500-2',
  undo: 'M8 5L4 9l4 4M4 9h9a6 6 0 0 1 0 12h-3', redo: 'M16 5l4 4-4 4M20 9h-9a6 6 0 0 0 0 12h3', home: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', up: 'M6 14l6-6 6 6', down: 'M6 10l6 6 6-6', cam: 'M4 8h4l1.500-3h5L16 8h4v11H4zM12 10.500a3 3 0 1 1 0 6 3 3 0 0 1 0-6z', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  pause: 'M8 5v14M16 5v14', go: 'M8 5l11 7-11 7z', fast: 'M4 6l8 6-8 6zM12 6l8 6-8 6z', turn: 'M19 5v5h-5M19 10a8 8 0 1 0 1 5', copy: 'M9 9h11v11H9zM5 15H4V4h11v1', bin: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', ok: 'M5 13l5 5L20 7', plus: 'M12 5v14M5 12h14', dice: 'M5 5h14v14H5zM9 9h.01M15 15h.01M15 9h.01M9 15h.01', x: 'M6 6l12 12M18 6L6 18', edit: 'M5 19l1-4L16 5l3 3L9 18z', grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', small: 'M5 9l7 7 7-7',
};
const icon = (n) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<path d="${P[n]}"/>`; return s; };
const ib = (n, label, fn, cls = '') => el('button', { class: 'ib ' + cls, 'aria-label': label, title: label, onClick: () => { sfx('tap'); fn(); } }, icon(n));
const pill = (label, ic, fn, cls = '') => el('button', { class: 'pill ' + cls, onClick: fn }, ic && icon(ic), label);

/* ---------- Fixed pieces ---------- */
const clockT = el('span'), clockD = el('small'), speeds = [0, 1, 4].map((v, i) => ib(['pause', 'go', 'fast'][i], ['Pause', 'Normal speed', 'Fast'][i], () => { sim.speed = v; paintTop(); }));
const clock = el('button', { id: 'clock', title: 'Switch between day and night', onClick: () => { const h = S.house.time / 60; S.house.time = h >= 7 && h < 19 ? 21 * 60 : 10 * 60; sfx('tap'); tick(true); } }, clockT, clockD);
const tl = el('div', { class: 'bar', id: 'tl' }, clock, speeds);
const bUndo = ib('undo', 'Undo', () => { if (undo()) { select(null); selectCell(null); refreshAll(); render(); } }), bRedo = ib('redo', 'Redo', () => { if (redo()) { select(null); selectCell(null); refreshAll(); render(); } });
const bUp = ib('up', 'Floor up', () => floor(1)), bDown = ib('down', 'Floor down', () => floor(-1));
const tr = el('div', { class: 'bar', id: 'tr' }, bUndo, bRedo, bDown, bUp, ib('home', 'See the whole house', () => { view.floor = MAXL; homeView(); paintTop(); }), ib('cam', 'Take a photo', () => ui.takePhoto()), ib('gear', 'Settings', () => openSettings()));
const dock = el('nav', { id: 'dock' }, [['play', 'Play'], ['sofa', 'Furnish'], ['room', 'Rooms'], ['doll', 'Dolls']].map(([m, t]) => { const b = el('button', { onClick: () => { sfx('tap'); setMode(m); } }, icon(m), el('span', {}, t)); b.dataset.m = m; return b; }));
const tray = el('div', { id: 'tray' }), selbar = el('div', { id: 'sel', class: 'hide' }), who = el('div', { id: 'who' }), faces = el('div', { id: 'faces' }), toastE = el('div', { id: 'toast', role: 'status' });
$ui.append(tl, tr, tray, dock, selbar, who, faces, toastE);

const topFloor = () => { let m = 0; eachCell((_, l) => { m = Math.max(m, l); }); return m; };
function floor(d) { // step down through the house, hiding the floors above
  const top = topFloor(), now = view.floor >= MAXL ? top + 1 : view.floor, n = Math.max(0, Math.min(top + 1, now + d));
  view.floor = n > top ? MAXL : n; camGoal.y = Math.min(camGoal.y, Math.min(n, top) * 3 + 1.5); if (d < 0) { camGoal.y = Math.min(n, top) * 3 + 1.5; camGoal.pitch = Math.max(camGoal.pitch, 0.6); } else if (n > top) camGoal.pitch = Math.min(camGoal.pitch, 0.2); paintTop();
}
let toastT; export function toast(t) { toastE.textContent = t; toastE.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toastE.classList.remove('show'), 2600); }

export function setMode(m) {
  ui.mode = m; ui.big = false; closeMenu(); select(null); selectCell(null); view.ghosts = m === 'room'; if (m === 'room') view.floor = MAXL; render();
}
export function render() {
  $ui.className = ui.mode; for (const b of dock.children) b.classList.toggle('on', b.dataset.m === ui.mode);
  const play = ui.mode === 'play'; tray.classList.toggle('hide', play); tray.classList.toggle('big', ui.big); who.classList.toggle('hide', !play || !sim.selected); faces.classList.toggle('hide', !play); bUndo.classList.toggle('hide', play); bRedo.classList.toggle('hide', play);
  view2.inset = play || ui.maker ? 0 : tray.offsetHeight / window.innerHeight;
  if (play) paintWho(true); else if (ui.mode === 'sofa') trayItems(); else if (ui.mode === 'room') trayRoom(); else trayDolls();
  paintTop(); paintSel();
}
export function paintTop() { speeds.forEach((b, i) => b.classList.toggle('on', sim.speed === [0, 1, 4][i])); bUndo.disabled = !canUndo(); bRedo.disabled = !canRedo(); bUp.disabled = view.floor >= MAXL; bDown.disabled = view.floor === 0; tick(true); }
let lastMin = -1;
export function tick(force) {
  const m = Math.floor(S.house.time / 5) * 5; if (!force && m === lastMin) return; lastMin = m; const h = Math.floor(m / 60);
  clockT.textContent = `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; clockD.textContent = `Day ${S.house.day}`;
}

/* ---------- Play: who is selected, and what they can do ---------- */
const NAMES = { hunger: 'Hunger', energy: 'Energy', fun: 'Fun', social: 'Friends', hygiene: 'Clean' }; let wq = {};
export function paintWho(full) {
  const a = sim.selected; who.classList.toggle('hide', !a || ui.mode !== 'play'); if (!a) { faces.replaceChildren(); return; }
  if (full) {
    wq = { p: el('p') };
    who.replaceChildren(el('header', {}, el('img', { src: dollThumb(a.d.look), alt: '' }), el('div', {}, el('h2', {}, a.name), wq.p)), ...(sim.needs ? NEEDS.map((k) => { const b = el('b'), r = el('div', { class: 'need' }, NAMES[k], el('i', {}, b)); wq[k] = [r, b]; return r; }) : []));
    faces.replaceChildren(...[...dolls.values()].slice(0, 8).map((d) => el('button', { class: d === a ? 'on' : '', 'aria-label': d.name, onClick: () => { sfx('tap'); choose(d, true); } }, el('img', { src: dollThumb(d.d.look), alt: '' }))));
  }
  if (!wq.p) return; if (wq.p.textContent !== a.doing) wq.p.textContent = a.doing;
  if (sim.needs) for (const k of NEEDS) if (wq[k]) { const v = a.d.needs[k]; wq[k][1].style.width = v + '%'; wq[k][0].className = 'need' + (v < 25 ? ' low' : v < 50 ? ' mid' : ''); }
}
export function choose(a, look) { sim.selected = a; if (look) { camGoal.x = a.d.x; camGoal.y = a.d.l * 3 + 1.4; camGoal.dist = Math.min(camGoal.dist, 22); if (view.floor < a.d.l) view.floor = a.d.l; } paintWho(true); }

let menu; export function closeMenu() { menu?.remove(); menu = null; }
export const menuOpen = () => !!menu;
function openMenu(x, y, title, list) {
  closeMenu(); if (!list.length) return;
  menu = el('div', { id: 'menu' }, el('h3', {}, title), list.map(([em, t, fn, on]) => el('button', { class: on ? 'on' : '', onClick: () => { closeMenu(); sfx('tap'); fn(); } }, em && el('em', {}, em), t))); $ui.append(menu);
  menu.style.left = Math.max(8, Math.min(x + 14, innerWidth - menu.offsetWidth - 8)) + 'px'; menu.style.top = Math.max(8, Math.min(y - 30, innerHeight - menu.offsetHeight - 8)) + 'px';
}
export function itemMenu(it, x, y) {
  const a = sim.selected, def = ITEMS[it.t]; if (!a || !def.use) return false;
  openMenu(x, y, `${a.name} · ${def.name}`, def.use.map((u) => [ACTS[u].icon, ACTS[u].label, () => a.order(() => a.useItem(it, u))])); return true;
}
export function dollMenu(b, x, y) {
  const a = sim.selected; if (!a || a === b) { choose(b); return; }
  const f = Math.round(a.d.friends[b.d.id] || 0), word = f > 80 ? 'best friends' : f > 45 ? 'good friends' : f > 15 ? 'friends' : 'just met';
  openMenu(x, y, `${a.name} and ${b.name} · ${word}`, [['👆', `Play as ${b.name}`, () => choose(b)], ...SOCIALS.map((s) => [s.icon, s.label, () => a.order(() => a.meet(b, s.id))])]);
}
export function petMenu(p, x, y) {
  const a = sim.selected; const go = (e) => () => { if (!a) return p.cheer(); a.order(() => { p.path = []; p.state = 'idle'; p.pose = 'stand'; p.wait = 12; a.goTo({ l: p.d.l, x: p.d.x + 0.5, z: p.d.z + 0.3 }); a.state = 'walk'; a.then = () => { p.cheer(); a.m.say(e); a.need('fun', 12); a.need('social', 10); }; }); };
  openMenu(x, y, p.name, [['💗', 'Pet', go('💗')], ['🎾', 'Play fetch', go('🎾')], ['🦴', 'Give a treat', go('🦴')]]);
}

/* ---------- Furnish ---------- */
const scrollKeep = {};
function rowOf(key, cls, kids) { const r = el('div', { class: 'row ' + cls }, kids); r.onscroll = () => { scrollKeep[key] = r.scrollLeft; }; requestAnimationFrame(() => { r.scrollLeft = scrollKeep[key] || 0; }); r.addEventListener('wheel', (e) => { r.scrollLeft += e.deltaY; }, { passive: true }); return r; }
// The top of a tray: tabs, then a filter menu and a button for the tall view.
function trayTop(key, tabs, filter) {
  return el('div', { class: 'head' }, rowOf(key, 'grow', tabs), filterBtn(...filter), ib(ui.big ? 'small' : 'grid', ui.big ? 'Smaller view' : 'See them all', () => { ui.big = !ui.big; render(); }, 'soft'));
}
function filterBtn(cur, options, fn) {
  const b = el('button', { class: 'pill filter' + (cur && cur !== 'all' ? ' on' : ''), onClick: () => { sfx('tap'); const r = b.getBoundingClientRect(); openMenu(r.right - 224, r.top, 'Show', options.map(([k, t]) => ['', t, () => fn(k), k === cur])); } }, options.find(([k]) => k === cur)[1], icon('down')); return b;
}
// Hundreds of cards: one long row, or a grid in the tall view.
function cards(key, kids) {
  if (!ui.big) { const r = rowOf(key, '', kids), on = r.querySelector('.on'); if (on && ui.jump) requestAnimationFrame(() => { r.scrollLeft = on.offsetLeft - r.offsetLeft - r.clientWidth / 2 + 52; }); ui.jump = false; return r; }
  const g = el('div', { class: 'wall' }, kids); g.onscroll = () => { scrollKeep['g' + key] = g.scrollTop; }; requestAnimationFrame(() => { g.scrollTop = scrollKeep['g' + key] || 0; }); return g;
}
function trayItems() {
  tray.style.height = '';
  const styled = ui.style ? itemList(ui.cat, ui.style) : [], list = styled.length ? styled : itemList(ui.cat), key = 'it-' + ui.cat + ui.style;
  tray.replaceChildren(trayTop('cats', CATS.map(([id, t]) => el('button', { class: 'tab' + (ui.cat === id ? ' on' : ''), onClick: () => { sfx('tap'); ui.cat = id; render(); } }, t)), [ui.style, [['', 'All styles'], ...Object.entries(STYLE_NAMES)], (k) => { ui.style = k; render(); }]),
    cards(key, [ui.style && !styled.length ? el('span', { class: 'hint' }, `Nothing ${STYLE_NAMES[ui.style]} here, so this is everything`) : null, ...list.map((d) => { const img = el('img', { alt: '', draggable: 'false' }), b = el('button', { class: 'card' }, img, el('span', {}, d.name)); itemThumb(d.id, img); wireCard(b, d.id); return b; })]));
}
// Tap a card to drop the item in; pull it upwards to carry it into the house.
function wireCard(b, id) {
  let st = null;
  b.onpointerdown = (e) => { st = { x: e.clientX, y: e.clientY, on: false }; };
  b.onpointermove = (e) => {
    if (!st) return; const dx = e.clientX - st.x, dy = e.clientY - st.y;
    if (!st.on && !ui.big && dy < -12 && -dy > Math.abs(dx) * 0.8) { st.on = true; b.setPointerCapture(e.pointerId); dragNew(id, e.clientX, e.clientY); }
    if (st.on) drag(e.clientX, e.clientY);
  };
  b.onpointerup = (e) => { if (st?.on) { const inTray = e.clientY > innerHeight - tray.offsetHeight + 20; endDrag(inTray); st.used = true; setTimeout(() => { st = null; }); paintSel(); } else st = null; };
  b.onpointercancel = () => { if (st?.on) endDrag(true); st = null; };
  b.onclick = () => { if (st?.used) return; if (!addItem(id)) return toast('No space here. Move the view to another room.'); if (ui.big) { ui.big = false; render(); } };
}
let pal; const closePal = () => { pal?.remove(); pal = null; };
export function paintSel() {
  closePal(); const it = ed.sel, show = it && ui.mode === 'sofa'; selbar.classList.toggle('hide', !show); if (!show) return; const def = ITEMS[it.t];
  selbar.replaceChildren(el('b', {}, def.name), el('div', { class: 'parts' }, it.c.map((c, i) => el('button', { class: 'sw', style: `background:${c}`, 'aria-label': `Colour ${i + 1}`, onClick: () => { const was = pal?.i; closePal(); if (was === i) return; sfx('tap'); pal = el('div', { id: 'pal' }, SWATCHES.map((s) => el('button', { class: 'sw' + (s === it.c[i] ? ' on' : ''), style: `background:${s}`, 'aria-label': s, onClick: () => { colorSel(i, s); paintSel(); } }))); pal.i = i; $ui.append(pal); } }))),
    ...(def.kind === 'wall' ? [] : [ib('turn', 'Turn', () => { if (rotateSel() === false) toast('No room to turn it here'); })]), ib('copy', 'Make a copy', () => { if (copySel() === false) toast('No space for another one here'); }), ib('bin', 'Remove', removeSel), ib('ok', 'Done', () => select(null)));
}

/* ---------- Rooms ---------- */
const sws = (cur, fn, list = SWATCHES) => list.map((s) => el('button', { class: 'sw' + (s === cur ? ' on' : ''), style: `background:${s}`, 'aria-label': s, onClick: () => { sfx('tap'); fn(s); } }));
let tint = 'a';
// Pattern pictures are drawn when they scroll into view, then kept.
const tiles = new Map(), tileSeen = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { tileSeen.unobserve(e.target); e.target.draw(); } }, { rootMargin: '150px' });
function tileCard(c, set, d) {
  const key = [set === WALLS ? 'w' : 'f', d.p, d.a, d.b].join('|'), show = () => {
    if (!tiles.has(key)) { tiles.set(key, drawTile(set, d.p, d.a, d.b || '#ffffff', 128)); if (tiles.size > 700) tiles.delete(tiles.keys().next().value); }
    c.prepend(tiles.get(key));
  };
  if (tiles.has(key)) show(); else { c.draw = show; tileSeen.observe(c); }
}
function trayRoom() {
  const cell = ed.cell && cellAt(ed.cell.l, ed.cell.c), tabs = [['wall', 'Wallpaper'], ['floor', 'Floor'], ['build', 'Walls & stairs'], ['out', 'Outside']];
  const deco = cell && ['wall', 'floor'].includes(ui.room), tabEls = [...tabs.map(([id, t]) => el('button', { class: 'tab' + (ui.room === id ? ' on' : ''), onClick: () => { sfx('tap'); ui.room = id; render(); } }, t)), !cell && ui.room !== 'out' ? el('span', { class: 'hint' }, 'Tap a room to decorate it, or a pink box to add a room') : null];
  if (!deco && ui.big) { ui.big = false; tray.classList.remove('big'); }
  const top = deco ? trayTop('rt', tabEls, [ui.theme[ui.room], ui.room === 'wall' ? WALL_THEMES : FLOOR_THEMES, (k) => { ui.theme[ui.room] = k; render(); }]) : rowOf('rt', '', tabEls);
  const rows = []; const edit = (fn) => { editCell(fn); render(); };
  if (ui.room === 'out') {
    const x = S.house.ext, set = (k) => (v) => { checkpoint(); x[k] = v; refreshAll(); render(); }; ui.ext ||= 'wall';
    rows.push(rowOf('ex1', '', [...Object.entries(SEASONS).map(([k, s]) => el('button', { class: 'pill' + (S.house.season === k ? ' on' : ''), onClick: () => { sfx('tap'); S.house.season = k; refreshAll(); render(); } }, s.name)), el('span', { class: 'hint' }, 'Roof'), ...[['gable', 'Classic'], ['steep', 'Tall'], ['flat', 'Terrace']].map(([k, t]) => el('button', { class: 'pill' + (x.style === k ? ' on' : ''), onClick: () => set('style')(k) }, t))]));
    rows.push(rowOf('ex2', 'sws', [...[['wall', 'Walls'], ['trim', 'Trim'], ['roof', 'Roof']].map(([k, t]) => el('button', { class: 'tab' + (ui.ext === k ? ' on' : ''), onClick: () => { ui.ext = k; render(); } }, t)), ...sws(x[ui.ext], set(ui.ext))]));
  } else if (cell && ui.room === 'build') {
    const { l, c } = ed.cell, L = cellAt(l, c - 1), R = cellAt(l, c + 1), kinds = [['door', 'Doorway'], ['open', 'Open'], ['wall', 'Solid']];
    const side = (label, get, fn) => [el('span', { class: 'hint' }, label), ...kinds.map(([k, t]) => el('button', { class: 'pill' + (get === k ? ' on' : ''), onClick: () => { sfx('tap'); edit(() => fn(k)); } }, t))];
    const list = [...(L ? side('Left wall', L.side, (k) => { L.side = k; clearDoor(l, c - 1); }) : []), ...(R ? side('Right wall', cell.side, (k) => { cell.side = k; clearDoor(l, c); }) : [])];
    if (list.length) rows.push(rowOf('b1', '', list));
    rows.push(rowOf('b2', '', [pill(cell.stairs ? 'Remove stairs' : 'Add stairs up', 'up', () => { if (cell.stairs) return edit((q) => { q.stairs = false; }); if (!cellAt(l + 1, c)) return toast('Add a room above this one first'); if (stairsBlocked(l, c)) return toast('Stairs go along the back wall. Move furniture away from it on both floors first.'); edit((q) => { q.stairs = true; }); sfx('build'); }),
      pill('Remove room', 'bin', () => { if (!canRemoveRoom(l, c)) return toast(cellAt(l + 1, c) ? 'Remove the room above it first' : 'This room holds the house together'); dropRoom(); render(); }, 'line')]));
  } else if (cell) {
    const isW = ui.room === 'wall', set = isW ? WALLS : FLOORS, cur = isW ? cell.wall : cell.floor, th = ui.theme[ui.room], list = (isW ? WALL_DESIGNS : FLOOR_DESIGNS).filter((d) => th === 'all' || d.th === th);
    const card = (d, on) => { const c = el('button', { class: 'card tile' + (on ? ' on' : ''), onClick: () => { sfx('tap'); if (ui.big) { ui.big = false; ui.jump = true; } edit((q) => { if (isW) q.wall = { p: d.p, a: d.a, b: d.b }; else q.floor = { p: d.p, a: d.a }; }); } }, el('span', {}, d.name)); tileCard(c, set, d); return c; };
    const same = (d) => d.p === cur.p && d.a === cur.a && (!isW || d.b === cur.b);
    rows.push(cards('p' + ui.room + th, [!list.some(same) && card({ ...cur, name: 'In this room' }, true), ...list.map((d) => card(d, same(d)))]));
    if (!ui.big) rows.push(rowOf('c' + ui.room, 'sws', [...(isW ? [['a', 'Paper'], ['b', 'Pattern']].map(([k, t]) => el('button', { class: 'tab' + (tint === k ? ' on' : ''), onClick: () => { tint = k; render(); } }, t)) : []), ...sws(isW ? cur[tint] : cur.a, (s) => edit((q) => { if (isW) q.wall[tint] = s; else q.floor.a = s; }))]));
  }
  tray.replaceChildren(top, ...rows); tray.style.height = deco && !ui.big ? 'calc(var(--tray) + 56px)' : '';
  view2.inset = tray.offsetHeight / innerHeight;
}
// Pictures that would now hang in mid-air come down with the wall.
function clearDoor(l, c) { const s = cellAt(l, c).side; if (s === 'wall') return; S.house.items = S.house.items.filter((i) => !(ITEMS[i.t].kind === 'wall' && i.l === l && ((i.wall === 'r' && Math.floor(i.x / 5) === c) || (i.wall === 'l' && Math.floor(i.x / 5) === c + 1)) && (s === 'open' || (i.z + ITEMS[i.t].w / 2 > 2.4 && i.z - ITEMS[i.t].w / 2 < 3.6)))); }

/* ---------- Dolls and pets ---------- */
const DN = ['Rosie', 'Milo', 'Clover', 'Juniper', 'Theo', 'Wren', 'Poppy', 'Jasper', 'Luna', 'Remy'], PN = { cat: ['Biscuit', 'Olive', 'Pepper'], dog: ['Waffles', 'Scout', 'Maple'], bunny: ['Clover', 'Button', 'Thistle'] }, pickR = (a) => a[Math.floor(Math.random() * a.length)];
const spot = () => { let l = 0, c = 2, bd = 1e9; eachCell((_, cl, cc) => { const d = Math.hypot(cc * 5 + 2.5 - camGoal.x, cl * 3 + 1.4 - camGoal.y); if (d < bd) { bd = d; l = cl; c = cc; } }); return { l, x: c * 5 + 2.5 + Math.random(), z: 4.2 }; };
function trayDolls() {
  tray.style.height = '';
  tray.replaceChildren(el('div', { class: 'row' }, el('span', { class: 'hint' }, 'Tap a doll or pet to change how they look')), rowOf('dl', '', [
    ...[...dolls.values()].map((a) => el('button', { class: 'card', onClick: () => openMaker(a) }, el('img', { src: dollThumb(a.d.look), alt: '' }), el('span', {}, a.name))),
    ...[...pets.values()].map((a) => el('button', { class: 'card', onClick: () => openMaker(a) }, el('img', { src: petThumb(a.d), alt: '' }), el('span', {}, a.name))),
    dolls.size < 8 && el('button', { class: 'card', onClick: () => { const d = newDoll(pickR(DN.filter((n) => !S.house.dolls.some((q) => q.name === n))), randomLook(), spot()); S.house.dolls.push(d); const a = addDoll(d); sim.selected ||= a; openMaker(a, true); } }, icon('plus'), el('span', {}, 'New doll')),
    pets.size < 5 && el('button', { class: 'card', onClick: () => { const kind = pickR(PETS), d = { id: uid(), name: pickR(PN[kind]), kind, color: '#f0b27a', ...spot() }; S.house.pets.push(d); openMaker(addPet(d), true); } }, icon('plus'), el('span', {}, 'New pet')),
  ]));
}
const TITLES = { long: 'Long', bob: 'Bob', wavy: 'Wavy', ponytail: 'Ponytail', pigtails: 'Pigtails', bun: 'Bun', spacebuns: 'Space buns', braids: 'Braids', afro: 'Afro', pixie: 'Pixie', short: 'Short', spiky: 'Spiky', none: 'None', adult: 'Grown-up', child: 'Child', cat: 'Cat', dog: 'Dog', bunny: 'Bunny' };
// A dress replaces a top and bottoms, and the other way round.
function putOn(L, slot, s) {
  const w = L.wear, m = ui.maker; m.slot = slot; if (w[slot]?.s === s) return;
  if (slot === 'dress') { if (w.top) m.sep = { top: w.top, bottom: w.bottom }; delete w.top; delete w.bottom; } else if (w.dress && ['top', 'bottom'].includes(slot)) { delete w.dress; Object.assign(w, m.sep); }
  w[slot] = wearDefault(slot, s); fixLook(L);
}
let makerE;
export function openMaker(a) {
  const isPet = pets.has(a.d.id); a.stop?.(); ui.maker = { a, isPet, tab: 'body', spin: 0.35 }; closeMenu(); select(null);
  makerE = el('div', { id: 'maker' }); $ui.append(makerE); [tl, tr, dock, tray].forEach((e) => { e.style.visibility = 'hidden'; }); paintMaker(); view2.inset = 0; ui.onMaker?.(ui.maker);
}
function closeMaker() { makerE.remove(); makerE = null; ui.maker = null; [tl, tr, dock, tray].forEach((e) => { e.style.visibility = ''; }); ui.onMaker?.(null); saveSlot(); render(); }
function paintMaker() {
  const { a, isPet, tab } = ui.maker, d = a.d, k0 = makerE.querySelector('.body')?.scrollTop || 0;
  const up = () => { a.m.setLook(isPet ? d : d.look); sfx('tap'); paintMaker(); }, chips = (list, cur, fn) => el('div', { class: 'grid' }, list.map((v) => el('button', { class: 'chip' + (cur === v ? ' on' : ''), onClick: () => { fn(v); up(); } }, TITLES[v] || v))), cols = (cur, fn, list) => el('div', { class: 'grid' }, sws(cur, (s) => { fn(s); up(); }, list)), h = (t) => el('h3', {}, t);
  const name = el('input', { type: 'text', maxlength: 14, value: d.name, 'aria-label': 'Name', autocomplete: 'off', onInput: (e) => { d.name = e.target.value.trim() || d.name; } }); name.onkeydown = (e) => { if (e.key === 'Enter') name.blur(); };
  let body, tune = '', L = d.look;
  if (isPet) body = [h('Kind of pet'), chips(PETS, d.kind, (v) => { d.kind = v; }), h('Colour'), cols(d.color, (s) => { d.color = s; }, ['#f0b27a', '#d9a878', '#8a6446', '#5a4a55', '#c9c5cf', '#fdf8f1', '#f3dfae', '#c97b4a', '#f8bccb', '#b7c9e2'])];
  else if (tab === 'body') body = [h('Size'), chips(LOOKS.size, L.size, (v) => { L.size = v; }), h('Skin'), cols(L.skin, (s) => { L.skin = s; }, LOOKS.skin), h('Eyes'), cols(L.eyes, (s) => { L.eyes = s; }, LOOKS.eyes), h('Eyelashes'), el('div', { class: 'grid' }, [[true, 'Long'], [false, 'Simple']].map(([v, t]) => el('button', { class: 'chip' + (L.lashes === v ? ' on' : ''), onClick: () => { L.lashes = v; up(); } }, t)))];
  else if (tab === 'hair') body = [h('Style'), chips(LOOKS.hair, L.hair, (v) => { L.hair = v; }), h('Colour'), cols(L.hairColor, (s) => { L.hairColor = s; }, LOOKS.hairColor)];
  else {
    const NEED = ['top', 'bottom', 'dress', 'shoes'], EXTRA = { face: 'Faces and glasses', neck: 'Necklaces and scarves', back: 'Wings, capes and bags' };
    body = (tab === 'extra' ? Object.keys(EXTRA) : [tab]).flatMap((slot) => [tab === 'extra' ? h(EXTRA[slot]) : '', el('div', { class: 'wear' },
      !NEED.includes(slot) && el('button', { class: 'card' + (L.wear[slot] ? '' : ' on'), onClick: () => { delete L.wear[slot]; up(); } }, icon('x'), el('span', {}, 'None')),
      Object.entries(SLOTS[slot]).map(([s, d]) => { const img = el('img', { alt: '' }), b = el('button', { class: 'card' + (L.wear[slot]?.s === s ? ' on' : ''), onClick: () => { putOn(L, slot, s); up(); } }, img, el('span', {}, d.n)); wearThumb(slot, s, img); return b; }))]);
    // Colours and fabric for the piece in hand stay in view under the wardrobe.
    const on = Object.keys(EXTRA).filter((k) => L.wear[k]), slot = tab === 'extra' ? (on.includes(ui.maker.slot) ? ui.maker.slot : on[0]) : tab, w = L.wear[slot];
    if (w) {
      const parts = [['a', 'Main'], ['b', 'Trim'], ...(PRINTED.includes(slot) ? [['p', 'Fabric']] : [])], part = parts.some(([k]) => k === ui.maker.part) ? ui.maker.part : 'a';
      tune = el('div', { class: 'tune' }, el('div', { class: 'row' }, el('b', {}, SLOTS[slot][w.s].n), parts.map(([k, t]) => el('button', { class: 'tab' + (part === k ? ' on' : ''), onClick: () => { ui.maker.part = k; sfx('tap'); paintMaker(); } }, t))),
        part === 'p' ? rowOf('fab', '', FABRICS.map((p) => { const b = el('button', { class: 'fab' + ((w.p || 'plain') === p ? ' on' : ''), 'aria-label': WALLS[p].name, title: WALLS[p].name, onClick: () => { w.p = p; up(); } }); tileCard(b, WALLS, { p, a: w.a, b: w.b }); return b; })) : rowOf('tn' + part, 'sws', sws(w[part], (s) => { w[part] = s; up(); })));
    }
  }
  let sure = false; const rm = el('button', { class: 'pill line', onClick: () => { if (!sure) { sure = true; rm.textContent = `Really remove ${d.name}?`; return; } removeActor(a); sfx('remove'); closeMaker(); } }, icon('bin'), 'Remove');
  makerE.replaceChildren(name, isPet ? '' : rowOf('mk', 'tabs', [['body', 'Body'], ['hair', 'Hair'], ['dress', 'Dresses & outfits'], ['top', 'Tops'], ['bottom', 'Bottoms'], ['shoes', 'Shoes'], ['hat', 'Hats'], ['extra', 'Extras']].map(([k, t]) => el('button', { class: 'tab' + (tab === k ? ' on' : ''), onClick: () => { ui.maker.tab = k; sfx('tap'); makerE.querySelector('.body').scrollTop = 0; paintMaker(); } }, t))), el('div', { class: 'body' }, body), tune, el('footer', {}, rm, isPet ? '' : pill('Surprise me', 'dice', () => { Object.assign(L, randomLook(), { size: L.size }); up(); }), pill('Done', 'ok', () => { sfx('heart'); closeMaker(); }, 'main')));
  makerE.querySelector('.body').scrollTop = k0;
}

/* ---------- Settings and houses ---------- */
let sheet; const closeSheet = () => { sheet?.remove(); sheet = null; };
function openSheet(...kids) { closeSheet(); closeMenu(); sheet = el('div', { class: 'sheet', onClick: (e) => { if (e.target === sheet) closeSheet(); } }, el('div', { class: 'box' }, kids)); $ui.append(sheet); }
const keep = () => { Object.assign(ui.settings, { music: audio.music, effects: audio.effects, needs: sim.needs, auto: sim.auto, slot: S.slot }); saveSettings(ui.settings); };
export function openSettings() {
  const t = (label, note, on, fn) => el('button', { class: 'opt' + (on ? ' on' : ''), role: 'switch', 'aria-checked': on, onClick: () => { fn(!on); keep(); sfx('tap'); render(); openSettings(); } }, el('div', {}, label, note && el('small', {}, note)), el('span', { class: 'tog' }));
  openSheet(el('h2', {}, 'Settings'),
    t('Music', '', audio.music, setMusic), t('Sound effects', '', audio.effects, (v) => { audio.effects = v; }),
    t('Needs', 'Dolls get hungry, sleepy and bored. Turn off to just play.', sim.needs, (v) => { sim.needs = v; }), t('Free will', 'Dolls find things to do when left alone.', sim.auto, (v) => { sim.auto = v; }),
    el('h3', {}, 'Houses'), el('div', { class: 'houses' }, [0, 1, 2].map((i) => { const h = i === S.slot ? S.house : loadSlot(i); return el('button', { class: i === S.slot ? 'on' : '', onClick: () => { if (i === S.slot) return renameHouse(); if (h) { saveSlot(); openHouse(i, h); closeSheet(); } else newHouse(i); } }, h ? h.name : 'Empty plot', el('small', {}, i === S.slot ? 'Tap to rename' : h ? `${Object.keys(h.cells).length} rooms` : 'Build a new house')); })),
    el('div', { class: 'acts' }, pill('How to play', null, openHelp), pill('Start this house over', null, () => newHouse(S.slot, true), 'line'), pill('Done', 'ok', closeSheet, 'main')));
}
function renameHouse() { const i = el('input', { type: 'text', maxlength: 24, value: S.house.name, 'aria-label': 'House name' }); openSheet(el('h2', {}, 'Name this house'), i, el('div', { class: 'acts' }, pill('Save', 'ok', () => { S.house.name = i.value.trim() || S.house.name; saveSlot(); openSettings(); }, 'main'))); i.focus(); }
function newHouse(i, over) {
  const mk = (fn) => () => { saveSlot(); const old = S.house; const h = fn(); if (h !== fn.none && !h.dolls.length) { h.dolls.push(newDoll(old?.dolls[0]?.name || 'Angel', structuredClone(old?.dolls[0]?.look || DEFAULT_LOOK), { x: 13, z: 4 })); } openHouse(i, h); saveSlot(); closeSheet(); };
  openSheet(el('h2', {}, over ? 'Start this house over?' : 'Build a new house'), el('p', {}, over ? `Everything in “${S.house.name}” will be replaced, and this cannot be undone.` : 'Move into a house that is already decorated, or start with two bare rooms.'), el('div', { class: 'acts' }, pill('Furnished house', 'sofa', mk(() => starterHouse(i ? 'Second home' : undefined)), 'main'), pill('Two empty rooms', 'room', mk(() => emptyHouse())), pill('Cancel', null, openSettings, 'line')));
}
// Callers save the current house first: by now S.house may already be the new one.
export function openHouse(i, h) { S.slot = i; S.house = h; clearUndo(); view.floor = MAXL; rebuildActors(); refreshAll(); homeView(); keep(); setMode('play'); }
export function openHelp() {
  const p = (b, t) => el('p', {}, el('b', {}, b + ' '), t);
  openSheet(el('h2', {}, 'How to play'), p('Look around:', 'drag with one finger to move. Pinch to zoom, and drag two fingers to turn. Double-tap a room to step inside.'), p('Play:', 'tap a doll, then tap furniture, the floor, a pet or another doll. You can also pick a doll up and drop them on a bed, a sofa or anything else.'), p('Furnish:', 'tap an item to place it, or pull it up into a room. Tap furniture to select it, then drag, turn or recolour it. “All styles” shows one collection at a time, and the four squares show everything at once.'), p('Rooms:', 'tap a pink box to build. Tap a room to change its wallpaper, floor, walls and stairs.'), p('Dolls:', 'make up to eight dolls and five pets. Every top, dress and pair of trousers comes in any colour and fabric.'), p('Night and day:', 'tap the clock to switch.'), el('div', { class: 'acts' }, pill('Let’s play', 'play', closeSheet, 'main')));
}
// The Android back button closes whatever is open, one thing at a time.
export function back() { if (sheet) closeSheet(); else if (menu) closeMenu(); else if (ui.maker) closeMaker(); else if (pal) closePal(); else if (ed.sel) select(null); else if (ui.mode !== 'play') setMode('play'); else return false; return true; }

ed.onSelect = () => paintSel();
ed.onChange = () => { bUndo.disabled = !canUndo(); bRedo.disabled = !canRedo(); ui.dirty = true; };
sim.onChange = () => { if (ui.mode === 'play') paintWho(); };
// Changing at the wardrobe keeps hats, glasses, necklaces and wings.
sim.outfit = (a) => { const w = a.d.look.wear, next = randomOutfit(false); for (const k of ['hat', 'face', 'neck', 'back']) if (w[k]) next[k] = w[k]; a.d.look.wear = next; a.m.setLook(a.d.look); paintWho(true); };
