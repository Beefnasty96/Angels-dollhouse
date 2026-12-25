import { STYLES, addCollections } from './styles.js';
import { addExtras } from './extras.js';

// Everything that can be placed in or around the house.
// Sizes are [width, depth, height] in metres. The front of an item faces +z.

// What dolls can do with things. `gain` is need points per second.
export const ACTS = {
  sleep: { label: 'Sleep', icon: '💤', gain: { energy: 2.6 }, dur: 40, pose: 'lie', mood: 'sleep', until: 'energy' },
  nap: { label: 'Take a nap', icon: '😴', gain: { energy: 1.8 }, dur: 20, pose: 'lie', mood: 'sleep' },
  sit: { label: 'Sit down', icon: '🪑', gain: { energy: 0.5, fun: 0.3 }, dur: 14, pose: 'sit' },
  snack: { label: 'Grab a snack', icon: '🍓', gain: { hunger: 4 }, dur: 9, pose: 'eat', prop: 'berry', seek: 'seat' },
  cook: { label: 'Cook a meal', icon: '🍳', gain: { hunger: 5, fun: 0.6 }, dur: 14, pose: 'stir', prop: 'pan' },
  bake: { label: 'Bake cupcakes', icon: '🧁', gain: { hunger: 3, fun: 2 }, dur: 14, pose: 'stir', prop: 'cupcake' },
  coffee: { label: 'Make a hot drink', icon: '☕', gain: { energy: 2.4, hunger: 0.6 }, dur: 9, pose: 'eat', prop: 'mug', seek: 'seat' },
  grill: { label: 'Grill something', icon: '🍔', gain: { hunger: 5, fun: 1 }, dur: 13, pose: 'stir', prop: 'pan' },
  picnic: { label: 'Have a picnic', icon: '🧺', gain: { hunger: 3.5, fun: 1.5 }, dur: 14, pose: 'floor', prop: 'berry' },
  tv: { label: 'Watch TV', icon: '📺', gain: { fun: 2.6, energy: 0.2 }, dur: 20, pose: 'stand', seek: 'seat', screen: true },
  game: { label: 'Play video games', icon: '🎮', gain: { fun: 3.4 }, dur: 18, pose: 'use', seek: 'seat', screen: true },
  compute: { label: 'Browse online', icon: '💻', gain: { fun: 2.4, social: 0.8 }, dur: 16, pose: 'use', seek: 'seat', screen: true },
  read: { label: 'Read a book', icon: '📖', gain: { fun: 2.2 }, dur: 18, pose: 'read', prop: 'book', seek: 'seat' },
  music: { label: 'Dance', icon: '🎵', gain: { fun: 3.4 }, dur: 16, pose: 'dance' },
  piano: { label: 'Play the piano', icon: '🎹', gain: { fun: 3 }, dur: 18, pose: 'play', tune: true },
  guitar: { label: 'Play guitar', icon: '🎸', gain: { fun: 3 }, dur: 16, pose: 'strum', prop: 'guitar', tune: true },
  paint: { label: 'Paint a picture', icon: '🎨', gain: { fun: 3 }, dur: 18, pose: 'paint', prop: 'brush' },
  toys: { label: 'Play with toys', icon: '🧸', gain: { fun: 3.2 }, dur: 16, pose: 'floor' },
  dolls: { label: 'Play dollhouse', icon: '🏠', gain: { fun: 3.6 }, dur: 18, pose: 'floor' },
  shower: { label: 'Take a shower', icon: '🚿', gain: { hygiene: 7 }, dur: 12, pose: 'wash', fx: 'steam' },
  bath: { label: 'Have a bubble bath', icon: '🛁', gain: { hygiene: 5, fun: 1.2 }, dur: 17, pose: 'soak', fx: 'bubble' },
  toilet: { label: 'Use the toilet', icon: '🚽', gain: { hygiene: 1.5 }, dur: 6, pose: 'sit' },
  wash: { label: 'Wash up', icon: '🧼', gain: { hygiene: 4 }, dur: 7, pose: 'use', fx: 'bubble' },
  primp: { label: 'Get glam', icon: '💄', gain: { hygiene: 2.5, fun: 1.4 }, dur: 10, pose: 'primp', seek: 'near' },
  dress: { label: 'Change outfit', icon: '👗', gain: { fun: 2 }, dur: 3, pose: 'primp', outfit: true },
  water: { label: 'Water the plant', icon: '🌱', gain: { fun: 1.6 }, dur: 7, pose: 'use', prop: 'can', fx: 'drop' },
  smell: { label: 'Smell the flowers', icon: '🌸', gain: { fun: 2 }, dur: 6, pose: 'stand' },
  yoga: { label: 'Do yoga', icon: '🧘', gain: { energy: 1.4, fun: 1.6 }, dur: 16, pose: 'yoga' },
  bounce: { label: 'Bounce', icon: '🤸', gain: { fun: 4 }, dur: 14, pose: 'bounce' },
  swim: { label: 'Go for a swim', icon: '🏊', gain: { fun: 3, hygiene: 1.2 }, dur: 18, pose: 'swim', fx: 'drop' },
  soak: { label: 'Soak', icon: '♨️', gain: { fun: 2.2, energy: 1.2, hygiene: 1 }, dur: 18, pose: 'soak', fx: 'steam' },
  swing: { label: 'Swing', icon: '😄', gain: { fun: 3.4 }, dur: 16, pose: 'swing' },
  gaze: { label: 'Stargaze', icon: '🔭', gain: { fun: 3 }, dur: 14, pose: 'peek' },
  warm: { label: 'Warm up', icon: '🔥', gain: { energy: 1.2, fun: 1.4 }, dur: 14, pose: 'floor' },
  gifts: { label: 'Admire the tree', icon: '🎄', gain: { fun: 3 }, dur: 10, pose: 'stand' },
  mail: { label: 'Check the mail', icon: '💌', gain: { social: 4 }, dur: 6, pose: 'use' },
};

export const CATS = [
  ['living', 'Living'], ['bed', 'Bedroom'], ['kitchen', 'Kitchen'], ['bath', 'Bathroom'],
  ['fun', 'Fun'], ['decor', 'Decor'], ['light', 'Lights'], ['wall', 'Walls & windows'],
  ['festive', 'Festive'], ['garden', 'Garden'],
];

export const ITEMS = {};
const WHITE = '#fdf8f1', WOOD = '#b98457', DARK = '#4d4256', METAL = '#cfd2da', GOLD = '#e6b450', LEAF = '#6fae74', SCREEN = '#2c3348';

function def(id, name, cat, size, colors, build, extra = {}) {
  ITEMS[id] = { id, name, cat, w: size[0], d: size[1], h: size[2], colors, build, kind: 'floor', ...extra };
}

/* ---------- Living ---------- */
function sofa(k, w, a, b) {
  k.box(w, 0.26, 0.85, 0, 0.12, 0, a, { r: 0.08 });
  k.box(w, 0.62, 0.24, 0, 0.24, -0.33, a, { r: 0.11 });
  for (const s of [-1, 1]) k.box(0.2, 0.42, 0.85, s * (w / 2 - 0.1), 0.18, 0, a, { r: 0.1 });
  const n = Math.round((w - 0.4) / 0.62), cw = (w - 0.42) / n;
  for (let i = 0; i < n; i++) k.box(cw - 0.02, 0.14, 0.62, -w / 2 + 0.21 + cw * (i + 0.5), 0.36, 0.08, b, { r: 0.06 });
  k.legs(w, 0.85, 0.13, WOOD, 0.04, 0.1);
}
def('sofa', 'Comfy sofa', 'living', [2, 0.9, 0.86], ['#f29bb0', '#f8bccb'], (k, a, b) => sofa(k, 2, a, b),
  { use: ['sit', 'nap'], seats: [[-0.45, 0.1, 0.5], [0.45, 0.1, 0.5]], lie: [[0, 0.05, 0.52, 1]] });
def('loveseat', 'Loveseat', 'living', [1.5, 0.9, 0.86], ['#8fbfa9', '#b2d8c6'], (k, a, b) => sofa(k, 1.5, a, b),
  { use: ['sit'], seats: [[-0.3, 0.1, 0.5], [0.3, 0.1, 0.5]] });
def('armchair', 'Armchair', 'living', [1, 0.9, 0.9], ['#f4c15d', '#f9d88f'], (k, a, b) => sofa(k, 1, a, b), { use: ['sit'], seats: [[0, 0.1, 0.5]] });
def('beanbag', 'Beanbag', 'living', [0.9, 0.9, 0.6], ['#b18fd8'], (k, a) => {
  k.sph(0.45, 0, 0.24, 0.02, a, { sy: 0.58 }); k.sph(0.33, 0, 0.42, -0.16, a, { sy: 0.7 }); k.sph(0.04, 0, 0.66, -0.18, a);
}, { use: ['sit'], seats: [[0, 0.12, 0.42]] });
def('coffee', 'Coffee table', 'living', [1.2, 0.7, 0.42], [WOOD], (k, a) => { k.box(1.2, 0.07, 0.7, 0, 0.35, 0, a, { r: 0.03 }); k.box(1, 0.04, 0.5, 0, 0.14, 0, a); k.legs(1.2, 0.7, 0.36, a, 0.04, 0.09); }, { top: 0.42 });
def('sidetable', 'Side table', 'living', [0.5, 0.5, 0.55], ['#fdf8f1', GOLD], (k, a, b) => { k.cyl(0.25, 0.25, 0.05, 0, 0.5, 0, a); k.cyl(0.03, 0.03, 0.5, 0, 0.02, 0, b); k.cyl(0.16, 0.18, 0.03, 0, 0, 0, b); }, { top: 0.55 });
def('tv', 'TV and stand', 'living', [1.6, 0.5, 1.35], [WOOD, DARK], (k, a, b) => {
  k.box(1.6, 0.36, 0.48, 0, 0.1, 0, a); k.legs(1.6, 0.48, 0.12, b);
  for (const s of [-1, 1]) { k.box(0.72, 0.26, 0.03, s * 0.38, 0.15, 0.235, '#d9ab7e'); k.sph(0.025, s * 0.08, 0.28, 0.27, GOLD); }
  k.box(0.4, 0.05, 0.2, 0, 0.46, 0, b); k.box(1.34, 0.8, 0.07, 0, 0.52, 0, b); k.box(1.24, 0.7, 0.02, 0, 0.57, 0.035, SCREEN, { r: 0.01 });
}, { use: ['tv', 'game'], screen: [0, 0.92, 0.055, 1.22, 0.68] });
def('retrotv', 'Retro TV', 'living', [0.9, 0.5, 1.2], ['#ef8f7a'], (k, a) => {
  k.box(0.9, 0.62, 0.48, 0, 0.42, 0, a, { r: 0.1 }); k.legs(0.8, 0.44, 0.45, WOOD); k.box(0.58, 0.44, 0.03, -0.1, 0.51, 0.235, SCREEN, { r: 0.012 });
  k.cyl(0.04, 0.04, 0.05, 0.32, 0.82, 0.24, WHITE, { rx: Math.PI / 2 }); k.cyl(0.04, 0.04, 0.05, 0.32, 0.66, 0.24, WHITE, { rx: Math.PI / 2 });
  for (const s of [-1, 1]) k.cyl(0.008, 0.008, 0.34, s * 0.11, 1.0, 0, METAL, { rz: -s * 0.55 });
}, { use: ['tv'], screen: [-0.1, 0.73, 0.255, 0.56, 0.42] });
def('bookshelf', 'Bookshelf', 'living', [1.1, 0.4, 1.9], [WOOD, '#e8577e'], (k, a, b) => {
  k.box(1.1, 1.9, 0.04, 0, 0, -0.17, a); for (const s of [-1, 1]) k.box(0.06, 1.9, 0.4, s * 0.52, 0, 0, a);
  const cols = [b, '#7cc6a4', '#ffd166', '#7fa8de', '#fdf8f1', '#b18fd8'];
  for (let r = 0; r < 5; r++) {
    k.box(1.06, 0.05, 0.38, 0, r * 0.45 + 0.03, 0, a);
    if (r < 4) for (let i = 0, x = -0.46; x < (r % 2 ? 0.2 : 0.44); i++) { const w = 0.05 + ((i * 3 + r) % 4) * 0.012; k.box(w, 0.25 + ((i * 5 + r) % 4) * 0.03, 0.24, x + w / 2, r * 0.45 + 0.08, 0, cols[(i + r * 2) % 6], { r: 0.008 }); x += w + 0.006; }
    if (r === 1 || r === 3) k.sph(0.08, 0.34, r * 0.45 + 0.16, 0, r === 1 ? GOLD : LEAF);
  }
}, { use: ['read'], top: 1.88 });
def('fireplace', 'Fireplace', 'living', [1.6, 0.5, 1.3], ['#fdf8f1', '#c98a78'], (k, a, b) => {
  k.box(1.6, 0.08, 0.5, 0, 0, 0, b); k.box(1.4, 1.1, 0.12, 0, 0.08, -0.17, b);
  for (const s of [-1, 1]) k.box(0.32, 1.08, 0.38, s * 0.55, 0.08, -0.03, a);
  k.box(1.42, 0.32, 0.38, 0, 0.84, -0.03, a); k.box(1.6, 0.09, 0.5, 0, 1.16, 0, a);
  k.box(0.78, 0.76, 0.03, 0, 0.08, -0.1, DARK);
  for (const [x, r] of [[-0.12, 0.3], [0.12, -0.3]]) k.cyl(0.05, 0.05, 0.5, x, -0.03, 0.02, '#7a5236', { rz: Math.PI / 2 + r * 0.4 });
  for (const [x, s, c] of [[-0.14, 0.8, '#ff9a3c'], [0.02, 1.15, '#ffc24a'], [0.17, 0.75, '#ff8433'], [0.02, 0.6, '#fff0a8']]) k.sph(0.12, x, 0.3 + (s - 0.8) * 0.1, c === '#fff0a8' ? 0.08 : 0.02, c, { sy: s * 1.7, sz: 0.5, mat: 'glow' });
}, { use: ['warm'], top: 1.25, light: { y: 0.6, z: 0.7, color: '#ff9a4d', power: 1.1, always: true } });
def('desk', 'Desk', 'living', [1.3, 0.65, 0.76], ['#fdf8f1', '#f29bb0'], (k, a, b) => {
  k.box(1.3, 0.06, 0.65, 0, 0.7, 0, a); k.legs(1.3, 0.65, 0.7, a, 0.04); k.box(0.36, 0.5, 0.56, 0.42, 0.2, 0, a);
  for (const y of [0.24, 0.47]) { k.box(0.31, 0.19, 0.03, 0.42, y, 0.28, b); k.sph(0.022, 0.42, y + 0.1, 0.31, GOLD); }
}, { top: 0.76 });
def('chair', 'Chair', 'living', [0.5, 0.5, 0.95], [WOOD, '#f8bccb'], (k, a, b) => {
  k.legs(0.48, 0.48, 0.42, a, 0.03, 0.05); k.box(0.48, 0.05, 0.48, 0, 0.4, 0, a); k.box(0.42, 0.06, 0.42, 0, 0.43, 0.01, b, { r: 0.03 });
  for (const s of [-1, 1]) k.cyl(0.025, 0.025, 0.5, s * 0.19, 0.43, -0.2, a, { seg: 8 });
  k.box(0.46, 0.2, 0.05, 0, 0.76, -0.2, a, { r: 0.025 });
}, { use: ['sit'], seats: [[0, 0.03, 0.49]] });
def('piano', 'Piano', 'living', [1.5, 0.7, 1.15], ['#6b4a5e'], (k, a) => {
  k.box(1.5, 1.15, 0.36, 0, 0, -0.17, a); k.box(1.5, 0.12, 0.36, 0, 0.62, 0.16, a); k.box(1.3, 0.03, 0.2, 0, 0.74, 0.2, WHITE, { r: 0.005 });
  for (let i = 0; i < 12; i++) if (![2, 6, 9].includes(i)) k.box(0.05, 0.03, 0.12, -0.58 + i * 0.105, 0.765, 0.16, DARK, { r: 0.005 });
  for (const s of [-1, 1]) k.box(0.1, 0.62, 0.1, s * 0.68, 0, 0.27, a); k.box(0.5, 0.26, 0.02, 0, 0.84, 0.03, WHITE, { rx: -0.2 });
}, { use: ['piano'], top: 1.15 });
def('plantbig', 'Potted palm', 'decor', [0.6, 0.6, 1.5], ['#e79a7c', LEAF], (k, a, b) => {
  k.lathe([[0, 0], [0.19, 0], [0.25, 0.34], [0.28, 0.34], [0.28, 0.4], [0.22, 0.4], [0, 0.36]], 0, 0, 0, a); k.cyl(0.025, 0.035, 0.6, 0, 0.35, 0, '#8a6a4c');
  for (let i = 0; i < 9; i++) { const t = (i / 9) * Math.PI * 2, u = i % 3 * 0.18; k.sph(0.3, Math.cos(t) * 0.22, 0.95 + u, Math.sin(t) * 0.22, b, { sx: 1, sy: 0.12, sz: 0.34, ry: -t, rz: 0.55, seg: 10 }); }
}, { use: ['water'] });
def('rug', 'Oval rug', 'decor', [2, 1.4, 0.02], ['#f8bccb', '#fdf8f1'], (k, a, b) => { k.cyl(1, 1, 0.014, 0, 0, 0, a, { sz: 0.7, seg: 40 }); k.cyl(0.82, 0.82, 0.018, 0, 0, 0, b, { sz: 0.66, seg: 40 }); k.cyl(0.68, 0.68, 0.022, 0, 0, 0, a, { sz: 0.6, seg: 40 }); }, { kind: 'rug' });
def('rugbig', 'Large rug', 'decor', [3, 2, 0.02], ['#7fa8de', '#fdf8f1'], (k, a, b) => { k.box(3, 0.014, 2, 0, 0, 0, a, { r: 0 }); k.box(2.7, 0.018, 1.7, 0, 0, 0, b, { r: 0 }); k.box(2.56, 0.022, 1.56, 0, 0, 0, a, { r: 0 }); k.cyl(0.4, 0.4, 0.026, 0, 0, 0, b, { seg: 4 }); }, { kind: 'rug' });
def('rugheart', 'Heart rug', 'decor', [1.5, 1.5, 0.02], ['#e8577e'], (k, a) => { k.box(0.84, 0.018, 0.84, 0, 0, 0.05, a, { r: 0, ry: Math.PI / 4 }); for (const s of [-1, 1]) k.cyl(0.42, 0.42, 0.018, s * 0.297, 0, -0.247, a, { seg: 32 }); }, { kind: 'rug' });

/* ---------- Bedroom ---------- */
function bed(k, w, a, b) {
  k.box(w, 0.26, 2.05, 0, 0.1, 0, WOOD, { r: 0.04 }); k.box(w, 1.05, 0.1, 0, 0, -0.98, a, { r: 0.05 }); k.box(w, 0.5, 0.08, 0, 0, 1, a, { r: 0.04 });
  k.box(w - 0.08, 0.2, 1.9, 0, 0.32, 0, WHITE, { r: 0.07 }); k.box(w - 0.02, 0.2, 1.3, 0, 0.35, 0.3, b, { r: 0.08 }); k.box(w - 0.01, 0.21, 0.22, 0, 0.35, -0.32, WHITE, { r: 0.08 });
  for (const x of w > 1.3 ? [-0.38, 0.38] : [0]) k.box(0.58, 0.14, 0.36, x, 0.5, -0.7, WHITE, { r: 0.07, rx: -0.2 });
}
def('bed', 'Single bed', 'bed', [1.1, 2.1, 1.05], ['#fdf8f1', '#f29bb0'], (k, a, b) => bed(k, 1.1, a, b), { use: ['sleep'], lie: [[0, 0, 0.56, 0]] });
def('bigbed', 'Double bed', 'bed', [1.7, 2.1, 1.05], ['#a77bca', '#d9c2ee'], (k, a, b) => bed(k, 1.7, a, b), { use: ['sleep'], lie: [[-0.4, 0, 0.56, 0], [0.4, 0, 0.56, 0]] });
def('canopy', 'Canopy bed', 'bed', [1.8, 2.2, 2.3], ['#fdf8f1', '#f7b3c6'], (k, a, b) => {
  bed(k, 1.7, a, b); for (const x of [-1, 1]) for (const z of [-1, 1]) { k.cyl(0.035, 0.035, 2.2, x * 0.84, 0, z * 1.02, a); k.sph(0.06, x * 0.84, 2.24, z * 1.02, GOLD); k.box(0.12, 1.65, 0.14, x * 0.8, 0.5, z * 0.96, b, { r: 0.05 }); }
  k.box(1.76, 0.05, 2.12, 0, 2.12, 0, b); for (let i = 0; i < 6; i++) k.sph(0.17, -0.72 + i * 0.288, 2.1, 1.04, b, { sz: 0.25, sy: 0.8 });
}, { use: ['sleep'], lie: [[-0.4, 0, 0.56, 0], [0.4, 0, 0.56, 0]] });
def('crib', 'Cot', 'bed', [1, 0.7, 0.9], ['#fdf8f1', '#bfe3d3'], (k, a, b) => {
  k.box(0.94, 0.12, 0.62, 0, 0.3, 0, b, { r: 0.05 }); for (const x of [-1, 1]) for (const z of [-1, 1]) k.cyl(0.035, 0.035, 0.88, x * 0.46, 0, z * 0.31, a);
  for (const z of [-1, 1]) { k.box(0.94, 0.05, 0.04, 0, 0.8, z * 0.31, a); for (let i = 0; i < 7; i++) k.cyl(0.014, 0.014, 0.5, -0.36 + i * 0.12, 0.3, z * 0.31, a, { seg: 6 }); }
  k.sph(0.09, -0.28, 0.5, 0, '#d9a878'); k.sph(0.07, -0.28, 0.62, 0, '#d9a878');
});
def('nightstand', 'Nightstand', 'bed', [0.5, 0.45, 0.55], ['#fdf8f1', '#f29bb0'], (k, a, b) => { k.box(0.5, 0.45, 0.45, 0, 0.1, 0, a); k.legs(0.5, 0.45, 0.12, WOOD); for (const y of [0.14, 0.34]) { k.box(0.42, 0.17, 0.03, 0, y, 0.22, b); k.sph(0.022, 0, y + 0.085, 0.25, GOLD); } }, { top: 0.55 });
def('wardrobe', 'Wardrobe', 'bed', [1.2, 0.6, 2.05], ['#fdf8f1', '#f8bccb'], (k, a, b) => {
  k.box(1.2, 1.9, 0.58, 0, 0.08, 0, a, { r: 0.04 }); k.box(1.28, 0.09, 0.64, 0, 1.96, 0, a, { r: 0.04 }); k.legs(1.2, 0.58, 0.1, WOOD);
  for (const s of [-1, 1]) { k.box(0.54, 1.72, 0.03, s * 0.285, 0.16, 0.29, b); k.box(0.38, 0.7, 0.02, s * 0.285, 1.04, 0.31, a); k.box(0.38, 0.6, 0.02, s * 0.285, 0.3, 0.31, a); k.sph(0.03, s * 0.06, 1, 0.33, GOLD); }
}, { use: ['dress'], top: 2.05 });
def('dresser', 'Dresser', 'bed', [1.2, 0.5, 0.85], ['#8fbfa9', '#fdf8f1'], (k, a, b) => { k.box(1.2, 0.74, 0.5, 0, 0.1, 0, a); k.legs(1.2, 0.5, 0.12, WOOD); for (const y of [0.15, 0.38, 0.61]) for (const s of [-1, 1]) { k.box(0.53, 0.19, 0.03, s * 0.285, y, 0.25, b); k.sph(0.024, s * 0.285, y + 0.095, 0.28, GOLD); } }, { use: ['dress'], top: 0.85 });
def('vanity', 'Vanity table', 'bed', [1.1, 0.5, 1.6], ['#f8bccb', GOLD], (k, a, b) => {
  k.box(1.1, 0.2, 0.5, 0, 0.55, 0, a, { r: 0.04 }); k.legs(1.1, 0.5, 0.56, a, 0.035); for (const s of [-1, 1]) k.sph(0.022, s * 0.25, 0.65, 0.26, b);
  k.cyl(0.37, 0.37, 0.05, 0, 1.13, -0.2, b, { rx: Math.PI / 2, sz: 1 }); k.cyl(0.33, 0.33, 0.06, 0, 1.13, -0.19, '#dff1f7', { rx: Math.PI / 2 });
  for (let i = 0; i < 7; i++) { const t = Math.PI * (i / 6); k.sph(0.035, Math.cos(t) * 0.36, 1.16 + Math.sin(t) * 0.36, -0.15, '#fff1c4', { mat: 'glow' }); }
  k.cyl(0.03, 0.04, 0.12, 0.38, 0.75, 0, '#b18fd8'); k.box(0.06, 0.09, 0.05, 0.27, 0.75, 0.04, '#e8577e'); k.cyl(0.05, 0.05, 0.05, -0.36, 0.75, 0.05, WHITE);
}, { use: ['primp'], light: { y: 1.3, z: 0.4, power: 0.45 } });
def('stool', 'Pouffe', 'bed', [0.5, 0.5, 0.45], ['#f29bb0', GOLD], (k, a, b) => { k.cyl(0.24, 0.24, 0.24, 0, 0.18, 0, a); k.sph(0.24, 0, 0.42, 0, a, { sy: 0.25 }); k.cyl(0.245, 0.245, 0.03, 0, 0.18, 0, b); k.legs(0.42, 0.42, 0.18, b, 0.02); }, { use: ['sit'], seats: [[0, 0, 0.48]] });
def('teddy', 'Teddy bear', 'bed', [0.35, 0.3, 0.45], ['#d9a878', '#e8577e'], (k, a, b) => { k.sph(0.13, 0, 0.13, 0, a); k.sph(0.11, 0, 0.32, 0.01, a); for (const s of [-1, 1]) { k.sph(0.045, s * 0.085, 0.41, 0, a); k.sph(0.05, s * 0.13, 0.18, 0.05, a); k.sph(0.055, s * 0.08, 0.05, 0.12, a); k.sph(0.014, s * 0.04, 0.34, 0.11, DARK, { seg: 8 }); k.sph(0.04, s * 0.04, 0.225, 0.1, b, { sy: 0.7 }); } k.sph(0.045, 0, 0.3, 0.1, '#f0d2ae'); k.sph(0.015, 0, 0.32, 0.14, DARK, { seg: 8 }); }, { kind: 'top' });

/* ---------- Kitchen ---------- */
const counterBase = (k, w, a, b) => { k.box(w, 0.8, 0.58, 0, 0.06, -0.01, a, { r: 0.015 }); k.box(w - 0.06, 0.08, 0.5, 0, 0, -0.03, DARK, { r: 0 }); k.box(w, 0.06, 0.64, 0, 0.84, 0, b, { r: 0.015 }); };
const doors = (k, xs, w, c) => xs.forEach((x) => { k.box(w, 0.46, 0.025, x, 0.12, 0.285, c); k.box(w, 0.17, 0.025, x, 0.62, 0.285, c); k.box(0.12, 0.02, 0.03, x, 0.52, 0.31, GOLD, { r: 0.008 }); k.box(0.12, 0.02, 0.03, x, 0.7, 0.31, GOLD, { r: 0.008 }); });
def('counter', 'Counter', 'kitchen', [1, 0.65, 0.9], ['#a8d5c2', '#fdf8f1'], (k, a, b) => { counterBase(k, 1, a, b); doors(k, [-0.245, 0.245], 0.45, a); }, { top: 0.9 });
def('sinkk', 'Kitchen sink', 'kitchen', [1, 0.65, 1.15], ['#a8d5c2', '#fdf8f1'], (k, a, b) => { counterBase(k, 1, a, b); doors(k, [-0.245, 0.245], 0.45, a); k.box(0.56, 0.03, 0.4, 0, 0.88, 0.04, METAL); k.box(0.48, 0.02, 0.32, 0, 0.895, 0.04, '#9fb3bf'); k.cyl(0.02, 0.02, 0.24, 0, 0.9, -0.22, METAL); k.tor(0.09, 0.018, 0, 1.13, -0.13, METAL, { ry: Math.PI / 2, arc: Math.PI }); }, { use: ['wash'] });
def('stove', 'Cooker', 'kitchen', [0.8, 0.65, 1.1], ['#f29bb0', '#fdf8f1'], (k, a, b) => {
  k.box(0.8, 0.88, 0.62, 0, 0.02, 0, a, { r: 0.04 }); k.box(0.8, 0.2, 0.06, 0, 0.88, -0.29, a); k.box(0.62, 0.4, 0.03, 0, 0.18, 0.3, b); k.box(0.46, 0.24, 0.02, 0, 0.25, 0.315, DARK); k.box(0.56, 0.03, 0.04, 0, 0.61, 0.34, METAL);
  for (let i = 0; i < 4; i++) { k.cyl(0.035, 0.035, 0.04, -0.27 + i * 0.18, 0.73, 0.32, b, { rx: Math.PI / 2 }); k.cyl(0.11, 0.11, 0.02, i % 2 ? 0.19 : -0.19, 0.9, i < 2 ? -0.13 : 0.14, DARK); }
  k.cyl(0.12, 0.1, 0.12, 0.19, 0.92, 0.14, '#ffd166'); k.cyl(0.125, 0.125, 0.02, 0.19, 1.04, 0.14, '#ffd166'); k.sph(0.022, 0.19, 1.08, 0.14, DARK);
}, { use: ['cook', 'bake'] });
def('fridge', 'Fridge', 'kitchen', [0.85, 0.7, 1.75], ['#a8d5c2'], (k, a) => { k.box(0.85, 1.7, 0.62, 0, 0.05, -0.03, a, { r: 0.1 }); k.box(0.8, 1.05, 0.08, 0, 0.1, 0.28, a, { r: 0.04 }); k.box(0.8, 0.5, 0.08, 0, 1.2, 0.28, a, { r: 0.04 }); for (const y of [0.75, 1.3]) k.box(0.04, 0.3, 0.05, -0.3, y, 0.34, METAL, { r: 0.02 }); k.box(0.14, 0.16, 0.01, 0.12, 0.85, 0.325, '#ffd166', { r: 0 }); k.sph(0.025, 0.2, 1.45, 0.33, '#e8577e'); }, { use: ['snack'] });
def('table', 'Dining table', 'kitchen', [1.6, 0.9, 0.76], [WOOD], (k, a) => { k.box(1.6, 0.07, 0.9, 0, 0.69, 0, a, { r: 0.03 }); k.box(1.4, 0.08, 0.7, 0, 0.61, 0, a); k.legs(1.6, 0.9, 0.7, a, 0.05, 0.1); }, { top: 0.76 });
def('roundtable', 'Round table', 'kitchen', [1.1, 1.1, 0.76], ['#fdf8f1'], (k, a) => { k.cyl(0.55, 0.55, 0.06, 0, 0.7, 0, a, { seg: 36 }); k.lathe([[0, 0], [0.32, 0], [0.3, 0.05], [0.08, 0.12], [0.06, 0.4], [0.1, 0.68], [0.16, 0.7]], 0, 0, 0, a); }, { top: 0.76 });
def('barstool', 'Bar stool', 'kitchen', [0.45, 0.45, 0.7], [GOLD, '#f29bb0'], (k, a, b) => { k.cyl(0.19, 0.19, 0.08, 0, 0.6, 0, b); k.legs(0.4, 0.4, 0.6, a, 0.018, 0.06); k.tor(0.15, 0.014, 0, 0.22, 0, a, { rx: Math.PI / 2 }); }, { use: ['sit'], seats: [[0, 0, 0.68]] });
def('coffeemaker', 'Coffee machine', 'kitchen', [0.35, 0.35, 0.42], ['#e8577e'], (k, a) => { k.box(0.3, 0.06, 0.32, 0, 0, 0, a); k.box(0.3, 0.38, 0.13, 0, 0.02, -0.1, a); k.box(0.3, 0.11, 0.3, 0, 0.3, 0, a); k.cyl(0.075, 0.065, 0.14, 0, 0.07, 0.06, '#6b4632'); k.sph(0.018, 0.09, 0.36, 0.155, '#ffd166', { mat: 'glow' }); }, { kind: 'top', use: ['coffee'] });
def('toaster', 'Toaster', 'kitchen', [0.35, 0.25, 0.25], ['#8fc7df'], (k, a) => { k.box(0.32, 0.2, 0.2, 0, 0.02, 0, a, { r: 0.06 }); for (const z of [-0.045, 0.045]) k.box(0.2, 0.09, 0.03, 0, 0.17, z, '#d99f5e', { r: 0.014 }); k.box(0.03, 0.05, 0.04, 0.17, 0.12, 0, METAL); }, { kind: 'top', use: ['snack'] });
def('cake', 'Birthday cake', 'kitchen', [0.4, 0.4, 0.5], ['#f8bccb', '#fdf8f1'], (k, a, b) => { k.cyl(0.2, 0.2, 0.02, 0, 0.1, 0, WHITE); k.cyl(0.04, 0.09, 0.1, 0, 0, 0, WHITE); k.cyl(0.16, 0.16, 0.12, 0, 0.12, 0, a); k.cyl(0.11, 0.11, 0.1, 0, 0.24, 0, b); for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; k.sph(0.025, Math.cos(t) * 0.14, 0.25, Math.sin(t) * 0.14, '#e8577e', { seg: 8 }); } for (let i = 0; i < 3; i++) { const t = i * 2.1; k.cyl(0.008, 0.008, 0.08, Math.cos(t) * 0.05, 0.34, Math.sin(t) * 0.05, '#7fa8de', { seg: 6 }); k.sph(0.014, Math.cos(t) * 0.05, 0.435, Math.sin(t) * 0.05, '#ffc24a', { sy: 1.6, mat: 'glow', seg: 8 }); } }, { kind: 'top', use: ['snack'] });
def('fruit', 'Fruit bowl', 'kitchen', [0.35, 0.35, 0.22], ['#7fa8de'], (k, a) => { k.lathe([[0, 0.02], [0.08, 0], [0.16, 0.1], [0.17, 0.1], [0.09, 0.03], [0, 0.04]], 0, 0, 0, a); for (const [x, z, c] of [[-0.06, 0.02, '#e84d4d'], [0.06, 0.04, '#ff9f3f'], [0, -0.06, '#8cc152'], [0.01, 0.02, '#ffd34d']]) k.sph(0.055, x, 0.12 + (c === '#ffd34d' ? 0.05 : 0), z, c); }, { kind: 'top', use: ['snack'] });
def('teaset', 'Tea set', 'kitchen', [0.5, 0.35, 0.22], ['#fdf8f1', '#f29bb0'], (k, a, b) => { k.cyl(0.22, 0.22, 0.015, 0, 0, 0, b, { sz: 0.7 }); k.sph(0.08, 0, 0.09, 0, a); k.sph(0.045, 0, 0.16, 0, b, { sy: 0.6 }); k.sph(0.014, 0, 0.195, 0, GOLD); k.cyl(0.012, 0.02, 0.11, 0.1, 0.07, 0, a, { rz: -0.8 }); k.tor(0.04, 0.01, -0.09, 0.09, 0, a); for (const s of [-1, 1]) { k.cyl(0.035, 0.022, 0.045, s * 0.14, 0.015, 0.07, a); k.cyl(0.03, 0.03, 0.004, s * 0.14, 0.055, 0.07, '#b5713f'); } }, { kind: 'top', use: ['coffee'] });

/* ---------- Bathroom ---------- */
def('tub', 'Clawfoot tub', 'bath', [1.7, 0.85, 0.75], ['#fdf8f1', GOLD], (k, a, b) => {
  k.lathe([[0, 0.12], [0.3, 0.12], [0.38, 0.3], [0.41, 0.58], [0.44, 0.6], [0.44, 0.63], [0.37, 0.62], [0.34, 0.3], [0, 0.2]], 0, 0, 0, a, { sx: 1.9 });
  k.cyl(0.36, 0.36, 0.02, 0, 0.47, 0, '#bfe6f2', { sx: 1.9 }); for (let i = 0; i < 12; i++) k.sph(0.07 + (i % 3) * 0.025, -0.52 + (i % 6) * 0.2, 0.5, i < 6 ? -0.12 : 0.13, '#ffffff', { seg: 10 });
  for (const x of [-1, 1]) for (const z of [-1, 1]) k.sph(0.06, x * 0.5, 0.07, z * 0.22, b); k.cyl(0.02, 0.02, 0.3, 0.78, 0.55, 0, b); k.box(0.16, 0.03, 0.03, 0.71, 0.84, 0, b);
}, { use: ['bath'], seats: [[-0.25, 0, 0.42, 1]] });
def('shower', 'Shower', 'bath', [1, 1, 2.1], [GOLD, '#dff1f7'], (k, a, b) => {
  k.box(1, 0.1, 1, 0, 0, 0, WHITE); k.box(1, 2, 0.05, 0, 0.1, -0.47, b); for (const s of [-1, 1]) k.box(0.03, 1.9, 0.03, s * 0.48, 0.1, 0.48, a); k.box(1, 0.04, 0.04, 0, 1.98, 0.48, a);
  for (const s of [-1, 1]) k.box(0.02, 1.85, 0.94, s * 0.48, 0.1, 0, '#d6eef5', { mat: 'water', r: 0 }); k.cyl(0.018, 0.018, 1.2, 0, 0.8, -0.43, a); k.cyl(0.1, 0.12, 0.03, 0, 1.95, -0.25, a); k.box(0.03, 0.03, 0.2, 0, 1.98, -0.34, a); k.sph(0.04, 0, 1, -0.41, a);
}, { use: ['shower'], on: 0.1 });
def('toilet', 'Toilet', 'bath', [0.55, 0.7, 0.9], ['#fdf8f1', '#f8bccb'], (k, a, b) => { k.box(0.48, 0.38, 0.2, 0, 0.42, -0.24, a, { r: 0.05 }); k.box(0.52, 0.05, 0.24, 0, 0.8, -0.24, a); k.cyl(0.21, 0.14, 0.38, 0, 0, 0.06, a, { sz: 1.15 }); k.cyl(0.23, 0.23, 0.06, 0, 0.38, 0.06, b, { sz: 1.15 }); k.sph(0.02, 0.15, 0.7, -0.12, GOLD); }, { use: ['toilet'], seats: [[0, 0.1, 0.46]] });
def('sinkb', 'Basin', 'bath', [0.7, 0.5, 1.05], ['#fdf8f1', '#8fc7df'], (k, a, b) => { k.box(0.66, 0.6, 0.44, 0, 0.1, -0.02, b); k.legs(0.6, 0.4, 0.12, WOOD); k.box(0.7, 0.12, 0.5, 0, 0.7, 0, a, { r: 0.05 }); k.cyl(0.18, 0.14, 0.02, 0, 0.812, 0.03, '#cfe6ee', { sx: 1.3 }); k.cyl(0.02, 0.02, 0.18, 0, 0.8, -0.18, GOLD); k.box(0.03, 0.03, 0.14, 0, 0.96, -0.12, GOLD); for (const s of [-1, 1]) k.sph(0.02, s * 0.06, 0.45, 0.22, GOLD); }, { use: ['wash'] });
def('towels', 'Towel rack', 'bath', [0.7, 0.35, 1], [GOLD, '#f29bb0'], (k, a, b) => { for (const s of [-1, 1]) k.cyl(0.02, 0.02, 1, s * 0.32, 0, 0, a); for (const y of [0.5, 0.95]) k.cyl(0.015, 0.015, 0.64, 0, y - 0.32, 0, a, { rz: Math.PI / 2 }); k.box(0.24, 0.5, 0.07, -0.13, 0.48, 0, b, { r: 0.03 }); k.box(0.24, 0.42, 0.07, 0.15, 0.56, 0, WHITE, { r: 0.03 }); k.box(0.66, 0.03, 0.34, 0, 0.1, 0, a); });
def('duck', 'Rubber duck', 'bath', [0.25, 0.25, 0.25], ['#ffd34d'], (k, a) => { k.sph(0.1, 0, 0.09, 0, a, { sz: 1.2, sy: 0.85 }); k.sph(0.07, 0, 0.2, 0.05, a); k.sph(0.03, 0, 0.19, 0.125, '#ff8c3f', { sy: 0.5 }); for (const s of [-1, 1]) k.sph(0.011, s * 0.035, 0.22, 0.11, DARK, { seg: 6 }); }, { kind: 'top' });
def('bathmat', 'Bath mat', 'bath', [1, 0.6, 0.03], ['#8fc7df', '#fdf8f1'], (k, a, b) => { k.box(1, 0.03, 0.6, 0, 0, 0, a, { r: 0.014 }); k.box(0.8, 0.033, 0.4, 0, 0, 0, b, { r: 0.014 }); }, { kind: 'rug' });

/* ---------- Fun ---------- */
def('stereo', 'Record player', 'fun', [1, 0.45, 0.95], [WOOD, '#e8577e'], (k, a, b) => { k.box(1, 0.6, 0.45, 0, 0.18, 0, a); k.legs(1, 0.45, 0.2, DARK); for (const s of [-1, 1]) { k.cyl(0.17, 0.17, 0.03, s * 0.25, 0.47, 0.22, DARK, { rx: Math.PI / 2 }); k.cyl(0.07, 0.07, 0.04, s * 0.25, 0.47, 0.225, b, { rx: Math.PI / 2 }); } k.box(0.5, 0.08, 0.38, 0, 0.78, 0, b); k.cyl(0.16, 0.16, 0.02, -0.04, 0.86, 0, DARK); k.cyl(0.05, 0.05, 0.022, -0.04, 0.86, 0, '#ffd166'); k.box(0.02, 0.02, 0.2, 0.18, 0.88, 0.03, METAL, { ry: 0.3 }); }, { use: ['music'] });
def('easel', 'Easel', 'fun', [0.8, 0.7, 1.55], [WOOD], (k, a) => { for (const s of [-1, 1]) k.box(0.05, 1.5, 0.05, s * 0.24, 0, 0.05, a, { rz: s * -0.12 }); k.box(0.05, 1.45, 0.05, 0, 0, -0.2, a, { rx: 0.22 }); k.box(0.66, 0.04, 0.12, 0, 0.62, 0.11, a); k.box(0.62, 0.7, 0.04, 0, 0.67, 0.1, WHITE); k.box(0.56, 0.3, 0.01, 0, 0.7, 0.122, '#8cc7a1', { r: 0 }); k.box(0.56, 0.33, 0.01, 0, 1, 0.122, '#bfe3f2', { r: 0 }); k.sph(0.07, 0.15, 1.2, 0.125, '#ffd166', { sz: 0.1 }); k.sph(0.1, -0.12, 0.97, 0.13, '#e8577e', { sz: 0.1 }); }, { use: ['paint'] });
def('guitar', 'Guitar', 'fun', [0.5, 0.4, 1.05], ['#e59a4f'], (k, a) => { k.legs(0.36, 0.36, 0.16, DARK, 0.015); k.sph(0.2, 0, 0.3, 0, a, { sz: 0.28 }); k.sph(0.155, 0, 0.52, 0, a, { sz: 0.32 }); k.cyl(0.06, 0.06, 0.01, 0, 0.41, 0.055, DARK, { rx: Math.PI / 2 }); k.box(0.05, 0.5, 0.03, 0, 0.5, 0.045, '#6b4632'); k.box(0.09, 0.13, 0.03, 0, 0.95, 0.04, '#6b4632'); }, { use: ['guitar'] });
def('laptop', 'Laptop', 'fun', [0.45, 0.35, 0.3], ['#f8bccb'], (k, a) => { k.box(0.42, 0.02, 0.28, 0, 0, 0.02, a, { r: 0.008 }); k.box(0.36, 0.006, 0.14, 0, 0.018, 0, WHITE, { r: 0 }); k.box(0.42, 0.28, 0.02, 0, 0.015, -0.14, a, { r: 0.008, rx: -0.2 }); k.box(0.37, 0.23, 0.01, 0, 0.04, -0.125, '#a9dcf2', { r: 0, rx: -0.2, mat: 'glow' }); }, { kind: 'top', use: ['compute'] });
def('arcade', 'Arcade machine', 'fun', [0.75, 0.8, 1.75], ['#8a6fd1', '#ffd166'], (k, a, b) => { k.box(0.75, 1.75, 0.5, 0, 0, -0.14, a, { r: 0.05 }); k.box(0.75, 0.85, 0.3, 0, 0, 0.22, a, { r: 0.04 }); k.box(0.7, 0.05, 0.3, 0, 0.84, 0.24, DARK); k.box(0.6, 0.45, 0.03, 0, 1, 0.105, SCREEN, { r: 0.01 }); k.box(0.68, 0.18, 0.04, 0, 1.52, 0.11, b, { mat: 'glow' }); k.cyl(0.012, 0.012, 0.1, -0.18, 0.88, 0.24, METAL); k.sph(0.035, -0.18, 1, 0.24, '#e8577e'); for (let i = 0; i < 3; i++) k.cyl(0.03, 0.03, 0.025, 0.05 + i * 0.09, 0.88, 0.24, ['#7cc6a4', '#ffd166', '#7fa8de'][i]); }, { use: ['game'], screen: [0, 1.225, 0.125, 0.58, 0.43], noSeek: true });
def('toybox', 'Toy box', 'fun', [0.9, 0.55, 0.65], ['#7cc6a4', '#ffd166'], (k, a, b) => { k.box(0.9, 0.42, 0.5, 0, 0.02, 0, a, { r: 0.04 }); k.box(0.94, 0.06, 0.54, 0, 0.4, 0, b); k.sph(0.13, -0.24, 0.54, 0, '#e8577e'); k.box(0.17, 0.17, 0.17, 0.04, 0.44, 0.06, '#7fa8de', { ry: 0.5 }); k.sph(0.1, 0.28, 0.5, 0, '#d9a878'); k.sph(0.08, 0.28, 0.64, 0, '#d9a878'); k.sph(0.09, 0, 0.23, 0.25, b, { sz: 0.2 }); }, { use: ['toys'] });
def('blocks', 'Toy blocks', 'fun', [0.6, 0.5, 0.42], ['#e8577e'], (k, a) => { k.box(0.19, 0.19, 0.19, -0.13, 0, 0, a); k.box(0.19, 0.19, 0.19, 0.1, 0, 0.04, '#7fa8de', { ry: 0.3 }); k.box(0.18, 0.18, 0.18, -0.02, 0.19, 0.01, '#ffd166', { ry: -0.2 }); k.sph(0.07, 0.24, 0.07, 0.16, '#7cc6a4'); }, { use: ['toys'] });
def('minihouse', 'Tiny dollhouse', 'fun', [0.8, 0.45, 0.95], ['#f8bccb', '#a77bca'], (k, a, b) => { k.box(0.76, 0.62, 0.04, 0, 0, -0.18, a); for (const s of [-1, 0, 1]) k.box(0.03, 0.62, 0.38, s * 0.365, 0, 0, a); for (const y of [0, 0.3, 0.6]) k.box(0.76, 0.03, 0.4, 0, y, 0, WHITE); for (const s of [-1, 1]) k.box(0.54, 0.04, 0.44, s * 0.2, 0.73, 0, b, { rz: -s * 0.68 }); k.box(0.16, 0.08, 0.12, -0.2, 0.03, 0, '#7cc6a4'); k.box(0.18, 0.07, 0.24, 0.2, 0.33, 0, '#ffd166'); k.cyl(0.05, 0.05, 0.1, 0.2, 0.03, 0, '#7fa8de'); k.box(0.12, 0.16, 0.08, -0.22, 0.33, -0.05, '#e8577e'); }, { use: ['dolls'] });
def('yogamat', 'Yoga mat', 'fun', [0.8, 1.8, 0.02], ['#b18fd8'], (k, a) => { k.box(0.8, 0.02, 1.7, 0, 0, 0, a, { r: 0.008 }); k.cyl(0.05, 0.05, 0.8, 0, -0.35, -0.86, a, { rz: Math.PI / 2 }); }, { kind: 'rug', use: ['yoga'], on: 0.02 });
def('telescope', 'Telescope', 'fun', [0.7, 0.7, 1.4], ['#7fa8de', GOLD], (k, a, b) => { for (let i = 0; i < 3; i++) { const t = i * 2.094 + 0.5; k.cyl(0.018, 0.018, 0.92, Math.cos(t) * 0.14, 0, Math.sin(t) * 0.14, WOOD, { rz: Math.cos(t) * 0.3, rx: -Math.sin(t) * 0.3 }); } k.sph(0.05, 0, 0.92, 0, b); k.cyl(0.08, 0.06, 0.75, 0, 0.68, -0.08, a, { rx: -0.9 }); k.cyl(0.09, 0.09, 0.05, 0, 1.24, -0.33, b, { rx: -0.9 }); }, { use: ['gaze'] });

/* ---------- Decor & lights ---------- */
def('vase', 'Vase of flowers', 'decor', [0.3, 0.3, 0.5], ['#8fc7df', '#e8577e'], (k, a, b) => { k.lathe([[0, 0], [0.06, 0], [0.09, 0.08], [0.04, 0.18], [0.055, 0.21], [0, 0.2]], 0, 0, 0, a); for (let i = 0; i < 6; i++) { const t = i * 1.05, r = i ? 0.09 : 0; k.cyl(0.006, 0.006, 0.2, Math.cos(t) * r * 0.5, 0.18, Math.sin(t) * r * 0.5, LEAF, { seg: 5, rz: -Math.cos(t) * r * 3, rx: Math.sin(t) * r * 3 }); k.sph(0.045, Math.cos(t) * r, 0.4 + (i % 2) * 0.03, Math.sin(t) * r, i % 2 ? b : '#fbd3dd', { seg: 9 }); k.sph(0.017, Math.cos(t) * r * 1.2, 0.435 + (i % 2) * 0.03, Math.sin(t) * r * 1.2, '#ffd166', { seg: 6 }); } }, { kind: 'top', use: ['smell'] });
def('succulent', 'Little plant', 'decor', [0.25, 0.25, 0.28], ['#fdf8f1', LEAF], (k, a, b) => { k.cyl(0.08, 0.06, 0.12, 0, 0, 0, a); for (let i = 0; i < 9; i++) { const t = i * 0.7; k.sph(0.045, Math.cos(t) * 0.055, 0.15 + (i % 3) * 0.03, Math.sin(t) * 0.055, b, { sy: 1.4, seg: 8 }); } }, { kind: 'top', use: ['water'] });
def('books', 'Stack of books', 'decor', [0.35, 0.25, 0.2], ['#e8577e'], (k, a) => { k.box(0.3, 0.055, 0.21, 0, 0, 0, a, { r: 0.01 }); k.box(0.27, 0.05, 0.19, 0.01, 0.055, 0, '#7cc6a4', { r: 0.01, ry: 0.15 }); k.box(0.24, 0.045, 0.17, 0, 0.105, 0, '#ffd166', { r: 0.01, ry: -0.2 }); }, { kind: 'top', use: ['read'] });
def('globe', 'Globe', 'decor', [0.3, 0.3, 0.42], ['#7fc3e0'], (k, a) => { k.cyl(0.09, 0.1, 0.03, 0, 0, 0, WOOD); k.cyl(0.014, 0.014, 0.09, 0, 0.03, 0, GOLD); k.sph(0.13, 0, 0.25, 0, a); for (const [x, y, z] of [[0.05, 0.3, 0.1], [-0.07, 0.22, 0.09], [0.09, 0.2, -0.05]]) k.sph(0.055, x, y, z, LEAF, { seg: 8 }); k.tor(0.15, 0.008, 0, 0.25, 0, GOLD, { arc: Math.PI, rz: -1.2 }); }, { kind: 'top' });
def('divider', 'Folding screen', 'decor', [1.5, 0.35, 1.7], ['#fdf8f1', '#f8bccb'], (k, a, b) => { for (let i = 0; i < 3; i++) { const r = i % 2 ? -0.35 : 0.35; k.box(0.5, 1.65, 0.04, -0.47 + i * 0.47, 0.03, 0, a, { ry: r }); k.box(0.4, 1.5, 0.05, -0.47 + i * 0.47, 0.1, 0, b, { ry: r }); } });
def('mirror', 'Standing mirror', 'decor', [0.7, 0.45, 1.65], [GOLD], (k, a) => { k.box(0.66, 1.6, 0.06, 0, 0.04, 0, a, { r: 0.03, rx: -0.08 }); k.box(0.54, 1.46, 0.02, 0, 0.11, 0.035, '#dcf0f7', { r: 0.008, rx: -0.08 }); k.box(0.5, 0.04, 0.36, 0, 0, 0, a); }, { use: ['primp'] });
def('petbed', 'Pet bed', 'decor', [0.8, 0.65, 0.22], ['#7fa8de', '#fdf8f1'], (k, a, b) => { k.tor(0.27, 0.09, 0, 0.09, 0, a, { rx: Math.PI / 2, sx: 1.15 }); k.sph(0.27, 0, 0.06, 0, b, { sy: 0.24, sx: 1.15 }); });

function shadeLamp(k, y, r, col) { k.cyl(r * 0.62, r, r * 1.05, 0, y, 0, col, { mat: 'glow' }); }
def('floorlamp', 'Floor lamp', 'light', [0.45, 0.45, 1.6], [GOLD, '#fff0cf'], (k, a, b) => { k.cyl(0.16, 0.18, 0.03, 0, 0, 0, a); k.cyl(0.018, 0.018, 1.3, 0, 0.03, 0, a); shadeLamp(k, 1.28, 0.22, b); }, { light: { y: 1.4, power: 1 } });
def('tablelamp', 'Table lamp', 'light', [0.3, 0.3, 0.45], ['#f29bb0', '#fff0cf'], (k, a, b) => { k.lathe([[0, 0], [0.08, 0], [0.09, 0.02], [0.03, 0.05], [0.06, 0.13], [0.02, 0.22], [0, 0.24]], 0, 0, 0, a); shadeLamp(k, 0.24, 0.14, b); }, { kind: 'top', light: { y: 0.4, power: 0.7 } });
def('pendant', 'Pendant light', 'light', [0.5, 0.5, 0.7], ['#e8577e'], (k, a) => { k.cyl(0.05, 0.05, 0.03, 0, 0.67, 0, WHITE); k.cyl(0.008, 0.008, 0.4, 0, 0.28, 0, DARK); k.lathe([[0.03, 0.3], [0.07, 0.26], [0.22, 0.06], [0.21, 0.06], [0.05, 0.25]], 0, 0, 0, a); k.sph(0.07, 0, 0.1, 0, '#fff3cd', { mat: 'glow' }); }, { kind: 'ceil', light: { y: -0.05, power: 1.1 } });
def('chandelier', 'Chandelier', 'light', [0.9, 0.9, 0.8], [GOLD], (k, a) => { k.cyl(0.07, 0.07, 0.03, 0, 0.77, 0, a); k.cyl(0.012, 0.012, 0.5, 0, 0.27, 0, a); k.sph(0.07, 0, 0.27, 0, a); k.sph(0.04, 0, 0.15, 0, '#dff1f7'); k.tor(0.34, 0.018, 0, 0.26, 0, a, { rx: Math.PI / 2 }); for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3, x = Math.cos(t) * 0.34, z = Math.sin(t) * 0.34; k.cyl(0.022, 0.022, 0.1, x, 0.27, z, WHITE); k.sph(0.032, x, 0.41, z, '#ffe9a8', { sy: 1.5, mat: 'glow', seg: 8 }); k.sph(0.02, x, 0.19, z, '#dff1f7', { sy: 1.8, seg: 8 }); } }, { kind: 'ceil', light: { y: 0, power: 1.4 } });
def('lava', 'Lava lamp', 'light', [0.2, 0.2, 0.42], ['#a77bca', '#ff8fb0'], (k, a, b) => { k.cyl(0.05, 0.085, 0.12, 0, 0, 0, a); k.cyl(0.04, 0.07, 0.22, 0, 0.12, 0, b, { mat: 'glow' }); k.cyl(0.02, 0.042, 0.06, 0, 0.34, 0, a); for (const [x, y] of [[0.02, 0.18], [-0.015, 0.26]]) k.sph(0.032, x, y, 0.035, '#fff0f5', { mat: 'glow', seg: 8 }); }, { kind: 'top', light: { y: 0.3, color: '#ff8fc0', power: 0.5 } });
def('candles', 'Candles', 'light', [0.35, 0.25, 0.25], ['#fdf8f1'], (k, a) => { for (const [x, z, h] of [[-0.09, 0, 0.12], [0.02, 0.04, 0.18], [0.1, -0.03, 0.09]]) { k.cyl(0.035, 0.035, h, x, 0, z, a); k.sph(0.016, x, h + 0.03, z, '#ffc24a', { sy: 1.7, mat: 'glow', seg: 8 }); } }, { kind: 'top', light: { y: 0.3, color: '#ffb35c', power: 0.45 } });

/* ---------- Walls & windows (depth is thickness; y is the centre) ---------- */
def('window', 'Window', 'wall', [1.2, 0.1, 1.3], ['#fdf8f1'], (k, a) => { k.box(1.2, 1.3, 0.05, 0, -0.65, 0, a); k.box(1.02, 1.1, 0.02, 0, -0.54, 0.02, '#ffffff', { mat: 'sky', r: 0 }); k.box(0.05, 1.12, 0.05, 0, -0.55, 0.02, a, { r: 0.01 }); k.box(1.04, 0.05, 0.05, 0, 0, 0.02, a, { r: 0.01 }); k.box(1.3, 0.07, 0.16, 0, -0.69, 0.05, a); }, { kind: 'wall', y: 1.6 });
def('curtains', 'Window with curtains', 'wall', [1.7, 0.16, 1.6], ['#fdf8f1', '#f29bb0'], (k, a, b) => { k.box(1.2, 1.3, 0.05, 0, -0.65, -0.03, a); k.box(1.02, 1.1, 0.02, 0, -0.54, -0.01, '#ffffff', { mat: 'sky', r: 0 }); k.box(0.05, 1.12, 0.05, 0, -0.55, -0.01, a, { r: 0.01 }); k.box(1.04, 0.05, 0.05, 0, 0, -0.01, a, { r: 0.01 }); k.cyl(0.02, 0.02, 1.7, 0, -0.12, 0.05, GOLD, { rz: Math.PI / 2 }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.cyl(0.055, 0.07, 1.42, s * (0.42 + i * 0.1), -0.72, 0.04, b, { seg: 10 }); k.sph(0.035, -0.85, 0.73, 0.05, GOLD); k.sph(0.035, 0.85, 0.73, 0.05, GOLD); }, { kind: 'wall', y: 1.6 });
def('roundwindow', 'Round window', 'wall', [0.9, 0.1, 0.9], ['#fdf8f1'], (k, a) => { k.cyl(0.38, 0.38, 0.02, 0, -0.01, 0, '#ffffff', { rx: Math.PI / 2, mat: 'sky', seg: 32 }); k.tor(0.4, 0.05, 0, 0, 0.01, a); k.box(0.04, 0.76, 0.04, 0, -0.38, 0.01, a); k.box(0.76, 0.04, 0.04, 0, -0.02, 0.01, a); }, { kind: 'wall', y: 1.7 });
def('door', 'Front door', 'wall', [1, 0.12, 2.1], ['#e8577e', '#fdf8f1'], (k, a, b) => { k.box(1, 2.1, 0.05, 0, -1.05, 0, b); k.box(0.84, 2, 0.06, 0, -1.04, 0.02, a); for (const s of [-1, 1]) { k.box(0.3, 0.6, 0.02, s * 0.2, -0.9, 0.055, a); k.box(0.3, 0.6, 0.02, s * 0.2, 0.18, 0.05, '#ffffff', { mat: 'sky', r: 0 }); } k.sph(0.04, 0.32, -0.08, 0.09, GOLD); }, { kind: 'wall', y: 1.05 });
def('picture', 'Landscape picture', 'wall', [0.9, 0.06, 0.65], [GOLD], (k, a) => { k.box(0.9, 0.65, 0.04, 0, -0.325, 0, a); k.box(0.78, 0.53, 0.02, 0, -0.265, 0.02, '#bfe3f2', { r: 0 }); k.sph(0.32, -0.14, -0.27, 0.028, '#8cc7a1', { sz: 0.02, sy: 0.7 }); k.sph(0.3, 0.12, -0.28, 0.034, '#6fae88', { sz: 0.02, sy: 0.5, sx: 0.85 }); k.sph(0.07, 0.22, 0.13, 0.03, '#ffd166', { sz: 0.1 }); k.box(0.9, 0.08, 0.05, 0, -0.325, 0.01, a); }, { kind: 'wall', y: 1.7 });
def('portrait', 'Cat portrait', 'wall', [0.6, 0.06, 0.75], ['#e8577e'], (k, a) => { k.box(0.6, 0.75, 0.04, 0, -0.375, 0, a); k.box(0.48, 0.63, 0.02, 0, -0.315, 0.02, '#fff0cf', { r: 0 }); k.sph(0.19, 0, -0.2, 0.03, '#8f8597', { sz: 0.1, sy: 0.65 }); k.sph(0.14, 0, 0, 0.035, '#a79db0', { sz: 0.1 }); for (const s of [-1, 1]) { k.cyl(0.001, 0.05, 0.1, s * 0.09, 0.08, 0.035, '#a79db0', { seg: 4 }); k.sph(0.018, s * 0.05, 0.02, 0.05, DARK, { seg: 8 }); } k.sph(0.014, 0, -0.03, 0.052, '#f29bb0', { seg: 8 }); }, { kind: 'wall', y: 1.7 });
def('gallery', 'Photo gallery', 'wall', [1.2, 0.06, 0.8], ['#fdf8f1', '#f29bb0'], (k, a, b) => { const f = [[-0.38, 0.14, 0.36, 0.44, b], [0.02, 0.2, 0.34, 0.3, '#7cc6a4'], [0.4, 0.1, 0.32, 0.4, '#ffd166'], [-0.38, -0.27, 0.36, 0.26, '#7fa8de'], [0.02, -0.18, 0.34, 0.36, '#b18fd8'], [0.4, -0.27, 0.32, 0.24, b]]; for (const [x, y, w, h, c] of f) { k.box(w, h, 0.04, x, y - h / 2, 0, a); k.box(w - 0.1, h - 0.1, 0.02, x, y - h / 2 + 0.05, 0.016, c, { r: 0 }); k.sph(0.05, x, y, 0.022, WHITE, { sz: 0.2, seg: 8 }); } }, { kind: 'wall', y: 1.65 });
def('wallmirror', 'Oval mirror', 'wall', [0.7, 0.06, 0.95], [GOLD], (k, a) => { k.cyl(0.35, 0.35, 0.04, 0, -0.02, 0, a, { rx: Math.PI / 2, sz: 1.35, seg: 32 }); k.cyl(0.3, 0.3, 0.05, 0, -0.02, 0, '#dcf0f7', { rx: Math.PI / 2, sz: 1.37, seg: 32 }); }, { kind: 'wall', y: 1.6 });
def('clock', 'Wall clock', 'wall', [0.5, 0.06, 0.5], ['#7cc6a4'], (k, a) => { k.cyl(0.25, 0.25, 0.05, 0, -0.025, 0, a, { rx: Math.PI / 2, seg: 28 }); k.cyl(0.2, 0.2, 0.06, 0, -0.03, 0, WHITE, { rx: Math.PI / 2, seg: 28 }); k.box(0.02, 0.14, 0.01, 0, 0, 0.035, DARK, { r: 0 }); k.box(0.1, 0.02, 0.01, 0.05, -0.01, 0.035, DARK, { r: 0 }); k.sph(0.018, 0, 0, 0.035, '#e8577e', { seg: 8 }); }, { kind: 'wall', y: 2 });
def('shelf', 'Wall shelf', 'wall', [1, 0.26, 0.45], [WOOD], (k, a) => { k.box(1, 0.05, 0.24, 0, -0.2, 0, a); for (const s of [-1, 1]) k.box(0.04, 0.12, 0.16, s * 0.36, -0.31, -0.03, a); k.cyl(0.05, 0.04, 0.09, -0.34, -0.15, 0, WHITE); k.sph(0.075, -0.34, 0, 0, LEAF); for (let i = 0; i < 5; i++) k.box(0.05, 0.2 + (i % 3) * 0.03, 0.15, 0 + i * 0.055, -0.15, 0, ['#e8577e', '#7fa8de', '#ffd166', '#7cc6a4', '#b18fd8'][i], { r: 0.006 }); k.sph(0.05, 0.4, -0.1, 0, GOLD); }, { kind: 'wall', y: 1.75 });
def('cupboard', 'Wall cupboard', 'wall', [1, 0.36, 0.7], ['#a8d5c2'], (k, a) => { k.box(1, 0.7, 0.34, 0, -0.35, 0, a, { r: 0.02 }); for (const s of [-1, 1]) { k.box(0.45, 0.62, 0.025, s * 0.245, -0.31, 0.17, a); k.sph(0.022, s * 0.06, -0.2, 0.2, GOLD); } }, { kind: 'wall', y: 1.95 });
def('fairylights', 'Fairy lights', 'wall', [2, 0.08, 0.5], ['#ffe39a'], (k, a) => { for (let i = 0; i < 17; i++) { const x = -0.96 + i * 0.12, y = 0.15 - Math.abs(Math.sin((i / 8) * Math.PI)) * 0.26; k.sph(0.032, x, y - 0.03, 0.01, i % 3 ? a : '#ffb3cb', { mat: 'glow', seg: 8 }); k.box(0.125, 0.008, 0.008, x + 0.03, y, 0, DARK, { r: 0 }); } }, { kind: 'wall', y: 2.4, light: { y: 0, z: 0.5, power: 0.6 } });
def('wings', 'Angel wings', 'wall', [1.2, 0.1, 0.9], ['#fffdf9', GOLD], (k, a, b) => { for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { k.sph(0.24 - i * 0.012, s * (0.13 + i * 0.075), 0.2 - i * 0.03, 0.01 + i * 0.002, a, { sx: 0.26, sy: 1.15 - i * 0.05, sz: 0.12, rz: s * (0.35 + i * 0.14) }); } k.tor(0.15, 0.018, 0, 0.42, 0.03, b, { sy: 0.4 }); }, { kind: 'wall', y: 1.7 });
def('heartsign', 'Neon heart', 'wall', [0.7, 0.08, 0.65], ['#ff6f9c'], (k, a) => { const n = 26; for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; k.sph(0.034, (0.019 * 16 * Math.sin(t) ** 3), 0.019 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)), 0.02, a, { mat: 'glow', seg: 8 }); } }, { kind: 'wall', y: 1.8, light: { y: 0, z: 0.5, color: '#ff7fb0', power: 0.7 } });

/* ---------- Festive ---------- */
def('xmastree', 'Christmas tree', 'festive', [1.2, 1.2, 2.3], ['#3f8f63', '#e8577e'], (k, a, b) => { k.cyl(0.09, 0.11, 0.3, 0, 0, 0, '#7a5236'); k.cyl(0.26, 0.2, 0.2, 0, 0, 0, b); for (let i = 0; i < 4; i++) k.cyl(0.03, 0.58 - i * 0.13, 0.7, 0, 0.26 + i * 0.4, 0, a, { seg: 14 }); for (let i = 0; i < 30; i++) { const y = 0.36 + i * 0.056, tier = Math.min(3, Math.floor((y - 0.26) / 0.4)), r = (0.58 - tier * 0.13) * (1 - (y - 0.26 - tier * 0.4) / 0.72), t = i * 2.4; k.sph(i % 2 ? 0.045 : 0.028, Math.cos(t) * r, y, Math.sin(t) * r, i % 2 ? [b, GOLD, '#7fa8de'][i % 3] : '#fff0a8', { mat: i % 2 ? 'solid' : 'glow', seg: 8 }); } k.sph(0.1, 0, 2.2, 0, '#ffd34d', { mat: 'glow', seg: 6 }); }, { use: ['gifts'], light: { y: 1.4, z: 0.6, color: '#ffd9a0', power: 0.9 } });
def('present', 'Presents', 'festive', [0.7, 0.5, 0.45], ['#e8577e', '#ffd166'], (k, a, b) => { k.box(0.34, 0.28, 0.32, -0.14, 0, 0, a); k.box(0.35, 0.285, 0.06, -0.14, 0, 0, b); k.box(0.06, 0.285, 0.33, -0.14, 0, 0, b); for (const s of [-1, 1]) k.sph(0.06, -0.14 + s * 0.055, 0.32, 0, b, { sy: 0.6, rz: s * 0.5 }); k.box(0.24, 0.18, 0.24, 0.2, 0, 0.08, '#7cc6a4'); k.box(0.05, 0.185, 0.25, 0.2, 0, 0.08, WHITE); k.sph(0.04, 0.2, 0.2, 0.08, WHITE); });
def('wreath', 'Wreath', 'festive', [0.6, 0.12, 0.65], ['#3f8f63', '#e8577e'], (k, a, b) => { for (let i = 0; i < 16; i++) { const t = i * Math.PI / 8; k.sph(0.08, Math.cos(t) * 0.21, Math.sin(t) * 0.21, 0, a, { seg: 8 }); if (i % 3 === 0) k.sph(0.026, Math.cos(t) * 0.21, Math.sin(t) * 0.21, 0.075, b, { seg: 8 }); } for (const s of [-1, 1]) k.sph(0.08, s * 0.075, -0.2, 0.07, b, { sy: 0.6, sz: 0.5, rz: s * 0.4 }); k.sph(0.035, 0, -0.2, 0.09, b); }, { kind: 'wall', y: 1.7 });
def('stocking', 'Stockings', 'festive', [0.9, 0.12, 0.5], ['#e8577e', '#7cc6a4'], (k, a, b) => { [a, b, a].forEach((c, i) => { const x = -0.3 + i * 0.3; k.box(0.13, 0.27, 0.07, x, -0.12, 0, c, { r: 0.03 }); k.box(0.2, 0.12, 0.07, x + 0.035, -0.2, 0, c, { r: 0.04 }); k.box(0.16, 0.08, 0.09, x, 0.13, 0, WHITE, { r: 0.03 }); }); }, { kind: 'wall', y: 1 });
def('pumpkin', 'Pumpkin', 'festive', [0.5, 0.5, 0.45], ['#f28c38'], (k, a) => { for (let i = 0; i < 7; i++) { const t = i * Math.PI * 2 / 7; k.sph(0.16, Math.cos(t) * 0.09, 0.17, Math.sin(t) * 0.09, a, { sy: 1.05 }); } k.cyl(0.02, 0.035, 0.1, 0, 0.32, 0, '#6b8f4e', { rz: 0.2 }); for (const s of [-1, 1]) k.cyl(0.001, 0.035, 0.05, s * 0.07, 0.19, 0.238, '#ffd34d', { mat: 'glow', seg: 3 }); k.box(0.14, 0.03, 0.02, 0, 0.11, 0.236, '#ffd34d', { mat: 'glow' }); }, { kind: 'top', light: { y: 0.3, z: 0.3, color: '#ffa64d', power: 0.4 } });
def('balloons', 'Balloons', 'festive', [0.6, 0.6, 1.8], ['#e8577e', '#7fa8de'], (k, a, b) => { k.box(0.14, 0.1, 0.14, 0, 0, 0, WHITE); [[-0.14, 1.45, 0, a], [0.13, 1.55, 0.03, b], [0, 1.3, 0.13, '#ffd166'], [0.02, 1.66, -0.12, '#fdf8f1']].forEach(([x, y, z, c]) => { k.sph(0.15, x, y, z, c, { sy: 1.2 }); k.cyl(0.004, 0.004, y - 0.24, x / 2, 0.08, z / 2, METAL, { seg: 4, rz: -x * 0.75, rx: z * 0.75 }); }); });
def('garland', 'Bunting', 'festive', [2, 0.06, 0.45], ['#f29bb0', '#ffd166'], (k, a, b) => { for (let i = 0; i < 9; i++) { const x = -0.88 + i * 0.22, y = 0.1 - (1 - ((i - 4) / 4) ** 2) * 0.16; k.cyl(0.115, 0.001, 0.2, x, y - 0.2, 0, [a, b, '#7cc6a4', WHITE][i % 4], { seg: 3, sz: 0.12, ry: 0 }); k.box(0.225, 0.012, 0.012, x, y, 0, DARK, { r: 0 }); } }, { kind: 'wall', y: 2.4 });

/* ---------- Garden (outdoors, but most work anywhere) ---------- */
const canopyTree = (k, a) => { k.cyl(0.1, 0.15, 1.2, 0, 0, 0, '#8a6446'); k.sph(0.62, 0, 1.75, 0, a); k.sph(0.45, 0.42, 1.5, 0.1, a); k.sph(0.45, -0.42, 1.55, -0.05, a); k.sph(0.42, 0.05, 2.2, 0, a); };
def('tree', 'Leafy tree', 'garden', [1, 1, 2.6], ['#79b86f'], (k, a) => canopyTree(k, a), { yard: true });
def('blossom', 'Blossom tree', 'garden', [1, 1, 2.6], ['#f9b8cc'], (k, a) => { canopyTree(k, a); for (let i = 0; i < 26; i++) { const t = i * 2.4, y = 1.35 + (i % 9) * 0.11; k.sph(0.06, Math.cos(t) * 0.68, y, Math.sin(t) * 0.55, '#fff0f5', { seg: 6 }); } }, { yard: true });
def('pine', 'Pine tree', 'garden', [1, 1, 2.6], ['#4f9270'], (k, a) => { k.cyl(0.1, 0.13, 0.5, 0, 0, 0, '#7a5236'); for (let i = 0; i < 4; i++) k.cyl(0.02, 0.6 - i * 0.12, 0.8, 0, 0.4 + i * 0.44, 0, a, { seg: 12 }); }, { yard: true });
def('hedge', 'Hedge', 'garden', [1, 0.5, 0.8], ['#6fae74'], (k, a) => { k.box(1, 0.78, 0.46, 0, 0, 0, a, { r: 0.12 }); }, { yard: true });
def('fence', 'Picket fence', 'garden', [1, 0.2, 0.75], ['#fdf8f1'], (k, a) => { for (let i = 0; i < 5; i++) { k.box(0.11, 0.6, 0.03, -0.4 + i * 0.2, 0, 0.02, a, { r: 0.01 }); k.cyl(0.001, 0.078, 0.1, -0.4 + i * 0.2, 0.6, 0.02, a, { seg: 4, ry: Math.PI / 4, sz: 0.3 }); } for (const y of [0.16, 0.42]) k.box(1, 0.07, 0.03, 0, y, -0.01, a, { r: 0.01 }); }, { yard: true });
def('flowerbed', 'Flower bed', 'garden', [1, 0.6, 0.45], ['#e8577e', '#ffd166'], (k, a, b) => { k.box(1, 0.14, 0.6, 0, 0, 0, '#8a6446', { r: 0.05 }); for (let i = 0; i < 12; i++) { const x = -0.38 + (i % 6) * 0.153, z = i < 6 ? -0.13 : 0.14, h = 0.14 + (i % 3) * 0.05; k.cyl(0.012, 0.012, h, x, 0.13, z, LEAF, { seg: 5 }); k.sph(0.06, x, 0.16 + h, z, [a, b, '#fdf8f1', '#b18fd8'][i % 4], { sy: 0.65, seg: 9 }); k.sph(0.022, x, 0.2 + h, z, '#ffe08a', { seg: 6 }); k.sph(0.05, x + 0.05, 0.17, z + 0.03, LEAF, { sy: 0.6, seg: 7 }); } }, { use: ['water', 'smell'], yard: true });
def('pool', 'Swimming pool', 'garden', [3.5, 2.5, 0.35], ['#fdf8f1', '#69c9e0'], (k, a, b) => { for (const s of [-1, 1]) { k.box(3.5, 0.32, 0.22, 0, 0, s * 1.14, a, { r: 0.06 }); k.box(0.22, 0.32, 2.5, s * 1.64, 0, 0, a, { r: 0.06 }); } k.box(3.1, 0.24, 2.1, 0, 0.01, 0, b, { mat: 'water', r: 0 }); k.tor(0.28, 0.1, 0.9, 0.27, 0.45, '#f29bb0', { rx: Math.PI / 2 }); for (const s of [-1, 1]) k.tor(0.16, 0.02, -1.62, 0.36, s * 0.18, METAL, { arc: Math.PI }); }, { use: ['swim'], yard: true, on: -0.35 });
def('hottub', 'Hot tub', 'garden', [1.8, 1.8, 0.75], [WOOD, '#8fd8e8'], (k, a, b) => { k.lathe([[0.72, 0.1], [0.72, 0.6], [0.88, 0.6], [0.9, 0.7], [0.72, 0.72], [0.7, 0.7]], 0, 0, 0, WHITE); k.cyl(0.88, 0.86, 0.66, 0, 0, 0, a, { seg: 28 }); k.cyl(0.73, 0.73, 0.02, 0, 0.665, 0, b, { mat: 'water', seg: 28 }); for (let i = 0; i < 12; i++) k.sph(0.05 + (i % 3) * 0.02, Math.cos(i * 2.4) * 0.45, 0.68, Math.sin(i * 2.4) * 0.45, '#fff', { seg: 8 }); }, { use: ['soak'], seats: [[-0.35, 0.05, 0.52], [0.35, 0.05, 0.52]], yard: true });
def('swing', 'Garden swing', 'garden', [1.8, 1, 2], ['#fdf8f1', '#f29bb0'], (k, a, b) => { for (const s of [-1, 1]) for (const z of [-1, 1]) k.cyl(0.04, 0.045, 2, s * 0.85, 0, z * 0.24, a, { rx: -z * 0.22 }); k.cyl(0.045, 0.045, 1.8, 0, 1.04, 0, a, { rz: Math.PI / 2 }); }, { use: ['swing'], yard: true, seats: [[0, 0, 0.55]], swing: true });
def('trampoline', 'Trampoline', 'garden', [1.8, 1.8, 0.5], ['#7fa8de', '#4d4256'], (k, a, b) => { k.tor(0.78, 0.09, 0, 0.42, 0, a, { rx: Math.PI / 2 }); k.cyl(0.74, 0.74, 0.03, 0, 0.4, 0, b, { seg: 28 }); for (let i = 0; i < 6; i++) k.cyl(0.03, 0.03, 0.4, Math.cos(i * 1.047) * 0.78, 0, Math.sin(i * 1.047) * 0.78, METAL); }, { use: ['bounce'], yard: true, on: 0.43 });
def('bbq', 'Barbecue', 'garden', [1, 0.6, 1.05], ['#e8577e'], (k, a) => { k.legs(0.6, 0.5, 0.6, DARK, 0.022); k.sph(0.3, 0, 0.68, 0, a, { sy: 0.75 }); k.cyl(0.29, 0.29, 0.02, 0, 0.74, 0, DARK); k.sph(0.29, 0, 0.98, -0.2, a, { sy: 0.2, rx: 1.2 }); k.box(0.3, 0.03, 0.4, 0.42, 0.68, 0, WOOD); for (const [x, z] of [[-0.1, 0.08], [0.1, 0.05], [0, -0.1]]) k.cyl(0.065, 0.065, 0.025, x, 0.76, z, '#8a4a2f'); }, { use: ['grill'], yard: true });
def('bench', 'Garden bench', 'garden', [1.4, 0.6, 0.85], ['#8fbfa9'], (k, a) => { for (let i = 0; i < 3; i++) { k.box(1.4, 0.04, 0.13, 0, 0.42, -0.1 + i * 0.15, a); k.box(1.4, 0.1, 0.03, 0, 0.5 + i * 0.13, -0.22 - i * 0.02, a); } for (const s of [-1, 1]) { k.box(0.06, 0.42, 0.44, s * 0.6, 0, 0.02, DARK); k.box(0.06, 0.05, 0.46, s * 0.66, 0.6, 0.02, DARK); } }, { use: ['sit'], seats: [[-0.35, 0.05, 0.46], [0.35, 0.05, 0.46]], yard: true });
def('picnic', 'Picnic blanket', 'garden', [1.8, 1.4, 0.03], ['#e8577e', '#fdf8f1'], (k, a, b) => { k.box(1.8, 0.012, 1.4, 0, 0, 0, b, { r: 0 }); for (let i = 0; i < 5; i++) k.box(0.18, 0.016, 1.4, -0.72 + i * 0.36, 0, 0, a, { r: 0 }); k.box(0.4, 0.2, 0.28, 0.5, 0.01, -0.35, '#c99a62', { r: 0.04 }); k.tor(0.15, 0.015, 0.5, 0.2, -0.35, '#a97a48', { arc: Math.PI }); k.cyl(0.12, 0.12, 0.015, -0.4, 0.015, -0.35, WHITE); k.sph(0.05, -0.43, 0.07, -0.35, '#e84d4d'); k.sph(0.05, -0.35, 0.07, -0.33, '#8cc152'); }, { kind: 'rug', use: ['picnic'], on: 0.01, yard: true });
def('fountain', 'Fountain', 'garden', [1.5, 1.5, 1.4], ['#e9e4ee', '#7fd0e6'], (k, a, b) => { k.lathe([[0, 0], [0.72, 0], [0.75, 0.32], [0.66, 0.32], [0.64, 0.12], [0, 0.12]], 0, 0, 0, a); k.cyl(0.65, 0.65, 0.02, 0, 0.24, 0, b, { mat: 'water', seg: 28 }); k.cyl(0.08, 0.13, 0.7, 0, 0.12, 0, a); k.lathe([[0, 0.78], [0.12, 0.8], [0.38, 0.95], [0.36, 0.96], [0, 0.88]], 0, 0, 0, a); k.cyl(0.33, 0.33, 0.015, 0, 0.92, 0, b, { mat: 'water' }); k.cyl(0.05, 0.06, 0.25, 0, 0.9, 0, a); k.sph(0.09, 0, 1.22, 0, a); for (let i = 0; i < 8; i++) k.cyl(0.015, 0.025, 0.65, Math.cos(i * 0.785) * 0.4, 0.26, Math.sin(i * 0.785) * 0.4, '#d5f2fa', { mat: 'water', seg: 6 }); }, { use: ['smell'], yard: true });
def('mailbox', 'Mailbox', 'garden', [0.4, 0.5, 1.15], ['#7fa8de', '#e8577e'], (k, a, b) => { k.box(0.08, 0.8, 0.08, 0, 0, 0, WHITE); k.box(0.26, 0.17, 0.42, 0, 0.78, 0, a, { r: 0.02 }); k.cyl(0.13, 0.13, 0.42, 0, 0.74, 0, a, { rx: Math.PI / 2 }); k.box(0.02, 0.2, 0.05, 0.145, 0.88, 0.05, b); k.box(0.02, 0.07, 0.12, 0.145, 1.03, 0.08, b); }, { use: ['mail'], yard: true });
def('lamppost', 'Garden lamp', 'garden', [0.4, 0.4, 1.9], ['#4d4256'], (k, a) => { k.cyl(0.1, 0.15, 0.12, 0, 0, 0, a); k.cyl(0.03, 0.04, 1.4, 0, 0.1, 0, a); k.cyl(0.13, 0.08, 0.26, 0, 1.5, 0, '#fff0c4', { mat: 'glow', seg: 6 }); k.cyl(0.02, 0.17, 0.12, 0, 1.76, 0, a, { seg: 6 }); }, { yard: true, light: { y: 1.7, power: 1.1 } });
def('stone', 'Stepping stones', 'garden', [1, 0.5, 0.03], ['#d8d2dd'], (k, a) => { k.cyl(0.2, 0.22, 0.03, -0.25, 0, 0.05, a, { sx: 1.1, seg: 9 }); k.cyl(0.18, 0.2, 0.03, 0.25, 0, -0.06, a, { sx: 1.1, seg: 8 }); }, { kind: 'rug', yard: true });
def('gnome', 'Garden gnome', 'garden', [0.35, 0.35, 0.6], ['#e8577e', '#7fa8de'], (k, a, b) => { k.cyl(0.1, 0.14, 0.2, 0, 0, 0, b); k.sph(0.09, 0, 0.26, 0.01, '#f5cba7'); k.sph(0.085, 0, 0.19, 0.07, WHITE, { sy: 1.3, sz: 0.6 }); k.cyl(0.004, 0.11, 0.26, 0, 0.3, 0, a); k.sph(0.025, 0, 0.26, 0.11, '#eda58a', { seg: 8 }); }, { yard: true });
def('snowman', 'Snowman', 'festive', [0.8, 0.8, 1.3], ['#e8577e'], (k, a) => { const s = '#fafcff'; k.sph(0.34, 0, 0.3, 0, s); k.sph(0.25, 0, 0.76, 0, s); k.sph(0.18, 0, 1.08, 0, s); k.tor(0.17, 0.045, 0, 0.94, 0, a, { rx: Math.PI / 2 }); k.cyl(0.001, 0.025, 0.16, 0, 1, 0.24, '#ff9038', { rx: Math.PI / 2 }); for (const d of [-1, 1]) { k.sph(0.02, d * 0.06, 1.13, 0.16, DARK, { seg: 8 }); k.cyl(0.012, 0.015, 0.4, d * 0.4, 0.65, 0, '#7a5236', { rz: -d * 1.1 }); } k.cyl(0.13, 0.13, 0.16, 0, 1.22, 0, DARK); k.cyl(0.2, 0.2, 0.025, 0, 1.21, 0, DARK); for (const y of [0.68, 0.8]) k.sph(0.018, 0, y, 0.25, DARK, { seg: 8 }); }, { yard: true });

addExtras(def);
addCollections(def);
export const STYLE_NAMES = Object.fromEntries(Object.entries(STYLES).map(([k, s]) => [k, s.n]));

// Colours offered for paint, fabric and clothes.
export const SWATCHES = [
  '#fdf8f1', '#f4e3cf', '#d9b48f', '#b98457', '#7a5236', '#4d4256', '#2f2b3a', '#a9a4b5',
  '#fbd3dd', '#f29bb0', '#e8577e', '#c23a52', '#ef8f7a', '#f28c38', '#f4c15d', '#ffe39a',
  '#dcecc4', '#a8d5c2', '#7cc6a4', '#5a9c6e', '#33705a', '#bfe6f2', '#8fc7df', '#7fa8de',
  '#4f6fb5', '#d9c2ee', '#b18fd8', '#8a5fb8',
];

export const itemList = (cat, style) => Object.values(ITEMS).filter((i) => i.cat === cat && (!style || i.style === style));
