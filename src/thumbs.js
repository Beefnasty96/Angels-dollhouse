// Small pictures of items and dolls for the trays.
import * as THREE from 'three';
import { makeItem } from './house.js';
import { ITEMS } from './catalog.js';
import { Doll, Pet } from './doll.js';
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
export function itemThumb(id, img) { if (cache.has(id)) { img.src = cache.get(id); return; } queue.push([id, img]); }
export function pumpThumbs() { // a couple per frame, so trays open instantly
  for (let i = 0; i < 2 && queue.length; i++) {
    const [id, img] = queue.shift();
    if (!cache.has(id)) { const d = ITEMS[id], g = makeItem(id, d.colors), flat = d.kind === 'rug'; cache.set(id, shot(g, d.kind === 'wall' ? 0.25 : 0.6, flat ? 0.9 : d.kind === 'wall' ? 0.05 : 0.38)); disposeTree(g); }
    img.src = cache.get(id);
  }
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
