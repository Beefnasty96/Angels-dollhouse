// Renderer, camera, light, sky and weather.
import * as THREE from 'three';
import { S, W, H, D, MAXC, cellAt, eachCell, clamp } from './state.js';
import { ITEMS } from './catalog.js';
import { root, applyView, view, SEASONS, itemMeshes } from './house.js';
import { glowMat, skyMat } from './kit.js';

export const canvas = document.getElementById('scene');
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
export const scene = new THREE.Scene(); scene.add(root);
scene.background = new THREE.Color('#cfeefa'); scene.fog = new THREE.Fog('#cfeefa', 55, 110);
export const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 160);

const hemi = new THREE.HemisphereLight('#ffffff', '#f3dcd6', 1.7), sun = new THREE.DirectionalLight('#fff4e0', 2.2);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
scene.add(hemi, sun, sun.target);
const lamps = Array.from({ length: 8 }, () => { const p = new THREE.PointLight('#ffd9a0', 0, 7, 1.6); scene.add(p); return p; });

/* ---------- Camera ---------- */
const cam = { x: 15, y: 3, z: 2.5, yaw: 0, pitch: 0.16, dist: 40 }, goal = { ...cam };
export const camGoal = goal;
export const view2 = { inset: 0 }; // share of the screen height covered by a bottom tray
export function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2400 / Math.max(w, h)) * quality);
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
let quality = 1;
export function homeView(instant) {
  let c0 = 99, c1 = 0, l1 = 0; eachCell((_, l, c) => { c0 = Math.min(c0, c); c1 = Math.max(c1, c); l1 = Math.max(l1, l); });
  const w = (c1 - c0 + 1) * W + 5, h = (l1 + 1) * H + 4.2, t = Math.tan((camera.fov * Math.PI) / 360);
  Object.assign(goal, { x: ((c0 + c1 + 1) * W) / 2, y: h / 2 - 0.9, z: 3, yaw: 0, pitch: 0.13, dist: clamp(Math.max(h / 2 / t, w / 2 / t / camera.aspect) + 2.5, 14, 95) });
  if (instant) Object.assign(cam, goal);
}
export function focusRoom(l, c) {
  const t = Math.tan((camera.fov * Math.PI) / 360);
  Object.assign(goal, { x: c * W + W / 2, y: l * H + 1.35, z: 2.5, yaw: 0, pitch: 0.2, dist: Math.max(2.1 / t, 3.1 / t / camera.aspect) + 2.2 });
}
export function pan(dx, dy) {
  const k = (2 * goal.dist * Math.tan((camera.fov * Math.PI) / 360)) / window.innerHeight;
  goal.x -= dx * k * Math.cos(goal.yaw);
  let m = dy * k; // dragging down looks up the house; dragging up walks out into the garden
  if (m > 0 && goal.z > 2.5) { const q = Math.min(m * 2, goal.z - 2.5); goal.z -= q; m -= q / 2; }
  goal.y += m; if (goal.y < 0.8) { goal.z = Math.min(10, goal.z + (0.8 - goal.y) * 2); goal.y = 0.8; }
  limit();
}
export function orbit(dx, dy) { goal.yaw = clamp(goal.yaw - dx * 0.005, -1.1, 1.1); goal.pitch = clamp(goal.pitch + dy * 0.004, 0.02, view.floor < 3 ? 1.25 : 0.75); }
export function zoom(f) { goal.dist = clamp(goal.dist * f, 5, 95); }
function limit() { goal.x = clamp(goal.x, -4, MAXC * W + 4); goal.y = clamp(goal.y, 0.8, 13); }

export const ray = new THREE.Raycaster();
export function aim(px, py) {
  ray.setFromCamera(new THREE.Vector2((px / window.innerWidth) * 2 - 1, -(py / window.innerHeight) * 2 + 1), camera);
  return ray;
}
export function toScreen(x, y, z) {
  const v = new THREE.Vector3(x, y, z).project(camera);
  return { x: ((v.x + 1) / 2) * window.innerWidth, y: ((1 - v.y) / 2) * window.innerHeight };
}
export function ease(dt) {
  const k = 1 - Math.exp(-dt * 9);
  for (const p in cam) cam[p] += (goal[p] - cam[p]) * k;
  const r = Math.cos(cam.pitch) * cam.dist;
  camera.position.set(cam.x + Math.sin(cam.yaw) * r, Math.max(0.4, cam.y + Math.sin(cam.pitch) * cam.dist), cam.z + Math.cos(cam.yaw) * r);
  camera.lookAt(cam.x, cam.y, cam.z);
  if (view2.inset > 0.01) camera.setViewOffset(window.innerWidth, window.innerHeight, 0, (window.innerHeight * view2.inset) / 2, window.innerWidth, window.innerHeight);
  else camera.clearViewOffset();
  camera.updateMatrixWorld();
  applyView(cam.yaw, cam.dist < 17 && cam.z < 3.2);
}

/* ---------- Day, night and lamps ---------- */
const KEYS = [ // hour, sky, sunlight colour, sunlight, ambient, night
  [0, '#2b3263', '#a9b8ff', 0.35, 0.62, 1], [5, '#39407a', '#b6b8ff', 0.4, 0.68, 1], [7, '#ffd3c2', '#ffd9b8', 1.4, 2, 0.35], [9, null, '#fff4e0', 1.75, 2.75, 0],
  [17, null, '#fff0d6', 1.75, 2.75, 0], [19, '#ffb59b', '#ffc090', 1.4, 1.8, 0.5], [21, '#39407a', '#b6b8ff', 0.45, 0.72, 1], [24, '#2b3263', '#a9b8ff', 0.35, 0.62, 1],
];
const ca = new THREE.Color(), cb = new THREE.Color(), white = new THREE.Color('#ffffff');
export let night = 0;
export function light(t) {
  const hr = S.house.time / 60, i = Math.max(1, KEYS.findIndex((q) => q[0] >= hr)), a = KEYS[i - 1], b = KEYS[i], u = clamp((hr - a[0]) / (b[0] - a[0]), 0, 1), day = SEASONS[S.house.season].sky;
  scene.background.copy(ca.set(a[1] || day)).lerp(cb.set(b[1] || day), u); scene.fog.color.copy(scene.background); scene.fog.near = cam.dist + 16; scene.fog.far = cam.dist + 70;
  sun.color.set(a[2]).lerp(cb.set(b[2]), u); const m = (q) => a[q] + (b[q] - a[q]) * u;
  sun.intensity = m(3); hemi.intensity = m(4); night = m(5);
  hemi.color.set('#ffffff').lerp(cb.set('#a9b4ee'), night * 0.8);
  skyMat.color.copy(scene.background).lerp(white, 0.12 * (1 - night));
  glowMat.color.setScalar(0.92 + night * 0.1 + Math.sin(t * 9) * 0.015);
  const span = clamp(cam.dist * 0.62, 9, 26), sc = sun.shadow.camera;
  sun.target.position.set(cam.x, cam.y, 2.5); sun.position.set(cam.x - 9, cam.y + 14, 25);
  if (Math.abs(sc.right - span) > 0.5) { sc.left = sc.bottom = -span; sc.right = sc.top = span; sc.near = 1; sc.far = 70; sc.updateProjectionMatrix(); }
  if (Math.floor(t * 4) !== light.last) { // hand the few real lights to the lamps nearest the camera
    light.last = Math.floor(t * 4);
    const lit = S.house.items.filter((q) => ITEMS[q.t].light && itemMeshes.get(q.id)?.visible).map((q) => [Math.hypot(q.x - cam.x, (q.l * H + q.y - cam.y) * 1.2), q, ITEMS[q.t].light.power]);
    // Light every room once before giving any room a second lamp.
    const seen = new Set(); lit.sort((p, q) => q[2] - p[2]).forEach((p) => { const k = `${p[1].l},${Math.floor(p[1].x / W)},${p[1].z > D}`; if (seen.has(k)) p[0] += 100; seen.add(k); });
    lit.sort((p, q) => p[0] - q[0]);
    lamps.forEach((p, n) => {
      const q = lit[n]?.[1]; if (!q) { p.intensity = 0; return; }
      const L = ITEMS[q.t].light, an = (q.r * Math.PI) / 2, z = L.z || 0.05;
      p.position.set(q.x + Math.sin(an) * z, q.l * H + q.y + L.y, q.z + Math.cos(an) * z); p.color.set(L.color || '#ffd9a0');
      p.intensity = L.power * (L.always ? 2.2 + night * 4 : night * 8.5);
    });
  }
}

/* ---------- Falling snow, petals and leaves ---------- */
const N = 420, flakes = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: 0.13, transparent: true, opacity: 0.9, depthWrite: false }));
const fp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { fp[i * 3] = Math.random() * 50 - 10; fp[i * 3 + 1] = Math.random() * 20; fp[i * 3 + 2] = Math.random() * 18 - 9; }
flakes.geometry.setAttribute('position', new THREE.BufferAttribute(fp, 3)); flakes.frustumCulled = false; scene.add(flakes);
export function weather(dt, t) {
  const kind = SEASONS[S.house.season].fall; flakes.visible = !!kind; if (!kind) return;
  flakes.material.color.set({ snow: '#ffffff', petal: '#f9b8cc', leaf: '#dd8a45' }[kind]);
  const n = kind === 'snow' ? N : 70; flakes.geometry.setDrawRange(0, n);
  for (let i = 0; i < n; i++) {
    const j = i * 3; fp[j + 1] -= dt * (0.7 + (i % 5) * 0.12); fp[j] += Math.sin(t + i) * dt * 0.4;
    const x = fp[j], z = fp[j + 2]; // none indoors
    if (fp[j + 1] < 0 || (z > -0.2 && z < D + 0.4 && cellAt(Math.max(0, Math.floor(fp[j + 1] / H)), Math.floor(x / W)))) { fp[j + 1] = 18 + Math.random() * 3; fp[j] = Math.random() * 50 - 10; fp[j + 2] = i % 3 ? 5.8 + Math.random() * 9 : -9 + Math.random() * 8; }
  }
  flakes.geometry.attributes.position.needsUpdate = true;
}

// Trades sharpness for smoothness if the device cannot keep up.
let slow = 0, frames = 0, sum = 0;
export function pace(dt) {
  sum += dt; if (++frames < 90 && sum < 3) return;
  const avg = sum / frames; frames = sum = 0;
  if (avg > 0.024 && quality > 0.5) { if (++slow > 1) { quality = Math.max(0.5, quality * (avg > 0.06 ? 0.65 : 0.85)); slow = 0; if (quality < 0.7) sun.shadow.radius = 1; resize(); } } else slow = 0;
}
