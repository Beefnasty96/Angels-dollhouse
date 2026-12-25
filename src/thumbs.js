// Small pictures of items and dolls for the trays.
import * as THREE from 'three';
import { makeItem } from './house.js';
import { ITEMS } from './catalog.js';
import { Doll, Pet } from './doll.js';
import { wearDefault } from './clothes.js';
import { disposeTree } from './kit.js';

let r, scene, cam; const cache = new Map(), queue = [];
function setup() {
  r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(176, 176, false); r.toneMapping = THREE.NeutralToneMapping;
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
  const s = new THREE.DirectionalLight('#fff4e0', 2.4); s.position.set(-3, 5, 6); scene.add(new THREE.HemisphereLight('#ffffff', '#ecd3cc', 2.1), s);
}
function shot(obj, yaw, pitch, box = new THREE.Box3().setFromObject(obj)) {
  if (!r) setup(); scene.add(obj); const c = box.getCenter(new THREE.Vector3()), rad = box.getSize(new THREE.Vector3()).length() / 2, d = (rad * 0.93) / Math.sin((12 * Math.PI) / 180);
  cam.position.set(c.x + Math.sin(yaw) * Math.cos(pitch) * d, c.y + Math.sin(pitch) * d, c.z + Math.cos(yaw) * Math.cos(pitch) * d); cam.lookAt(c);
  r.render(scene, cam); scene.remove(obj); return r.domElement.toDataURL('image/png');
}
// Pictures are only drawn once their card scrolls into view, a couple per
// frame, so a tray with hundreds of cards still opens at once.
const seen = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { seen.unobserve(e.target); queue.push(e.target); } }, { rootMargin: '120px' });
function later(el, key, make) {
  if (cache.has(key)) { el.src = cache.get(key); return; }
  el.thumb = [key, make]; seen.observe(el);
}
export function pumpThumbs() {
  for (let n = 0; n < 2 && queue.length;) {
    const el = queue.shift(), [key, make] = el.thumb; if (!el.isConnected) continue;
    if (!cache.has(key)) { cache.set(key, make()); n++; }
    el.src = cache.get(key);
  }
}
export function itemThumb(id, img) {
  later(img, id, () => { const d = ITEMS[id], g = makeItem(id, d.colors), flat = d.kind === 'rug', u = shot(g, d.kind === 'wall' ? 0.25 : 0.6, flat ? 0.9 : d.kind === 'wall' ? 0.05 : 0.38); disposeTree(g); return u; });
}
// Clothes are shown on a plain mannequin, framed on the part that wears them.
const FRAMES = { top: [0.26, 0.46, 0.98], bottom: [0.26, 0.02, 0.68], dress: [0.3, 0.02, 1], shoes: [0.17, 0, 0.3], hat: [0.3, 1, 1.72], face: [0.24, 0.98, 1.44], neck: [0.2, 0.62, 1.02], back: [0.36, 0.25, 1.05] };
export function wearThumb(slot, s, img) {
  later(img, `${slot}:${s}`, () => {
    const d = new Doll({ size: 'adult', skin: '#ead8d0', eyes: '#6b4a2f', hair: 'none', hairColor: '#6b4632', wear: { [slot]: wearDefault(slot, s) } }), [w, y0, y1] = FRAMES[slot];
    d.animate(0.01, 'stand', { snap: true, mood: 'happy' }); d.head.rotation.set(0, 0, 0); if (slot !== 'hat') d.face.visible = slot === 'face'; if (!['hat', 'face'].includes(slot)) d.head.visible = false;
    const u = shot(d.group, slot === 'back' ? Math.PI + 0.4 : 0.3, 0.08, new THREE.Box3(new THREE.Vector3(-w, y0, -0.05), new THREE.Vector3(w, y1, 0.05))); d.dispose(); return u;
  });
}
const face = new THREE.Box3(new THREE.Vector3(-0.34, 0.88, -0.2), new THREE.Vector3(0.34, 1.62, 0.2));
export function dollThumb(look) {
  const key = JSON.stringify(look); if (cache.has(key)) return cache.get(key);
  const d = new Doll({ ...look, size: 'adult' }); d.animate(0.01, 'stand', { snap: true, mood: 'happy' }); d.head.rotation.set(0, 0, 0); const u = shot(d.group, 0.3, 0.05, face); d.dispose(); cache.set(key, u); return u;
}
export function petThumb(p) {
  const key = p.kind + p.color; if (cache.has(key)) return cache.get(key);
  const a = new Pet(p); a.animate(0.01, 'stand'); a.head.rotation.set(0, 0, 0); const u = shot(a.group, 0.5, 0.15, new THREE.Box3(new THREE.Vector3(-0.22, 0.02, -0.2), new THREE.Vector3(0.22, 0.6, 0.3))); a.dispose(); cache.set(key, u); return u;
}
