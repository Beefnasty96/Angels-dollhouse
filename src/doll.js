// The dolls and pets themselves: how they are built and how they move.
import * as THREE from 'three';
import { Kit, disposeTree } from './kit.js';
import { faceTexture, bubbleTexture, shade } from './textures.js';

const R = 0.27; // head radius
const HIP = 0.52, NECK = 0.98;

function hair(k, style, c) {
  const cap = (s = 1.07, tilt = -0.42, len = 0.56) => k.add(new THREE.SphereGeometry(R * s, 24, 14, 0, Math.PI * 2, 0, Math.PI * len), 0, 0.02, -0.012, c, { rx: tilt });
  const fringe = (n = 5, y = 0.12) => { for (let i = 0; i < n; i++) { const t = ((i / (n - 1)) - 0.5) * 1.7; k.sph(0.07, Math.sin(t) * 0.225, y - Math.abs(t) * 0.02, Math.cos(t) * 0.225, c, { sy: 0.9, sz: 0.5, ry: t, seg: 12 }); } };
  if (style === 'none') return;
  if (style === 'afro') { k.sph(0.36, 0, 0.12, -0.1, c); for (let i = 0; i < 22; i++) { const t = i * 2.4, y = -0.1 + i * 0.022; const q = Math.sqrt(Math.max(0.02, 0.125 - (y - 0.12) ** 2)); if (Math.sin(t) > 0.15 && y < 0.17) continue; k.sph(0.11, Math.cos(t) * q, y, Math.sin(t) * q * 0.8 - 0.1, c, { seg: 10 }); } return; }
  cap();
  if (style === 'spiky') { for (let i = 0; i < 14; i++) { const t = i * 2.4, q = 0.06 + (i / 14) * 0.17; k.cyl(0.002, 0.07, 0.2, Math.cos(t) * q, 0.2 - i * 0.006, Math.sin(t) * q - 0.05, c, { seg: 6, rz: -Math.cos(t) * q * 3.4, rx: Math.sin(t) * q * 3.4 }); } return; }
  fringe(style === 'short' ? 4 : 6, style === 'pixie' ? 0.1 : 0.12);
  if (style === 'short') return;
  if (style === 'pixie') { for (const s of [-1, 1]) k.sph(0.09, s * 0.245, 0, 0.02, c, { sy: 1.5, sx: 0.5 }); return; }
  if (['long', 'wavy', 'bob'].includes(style)) {
    const n = style === 'bob' ? 0.3 : 0.62;
    k.sph(0.275, 0, 0.02 - n * 0.33, -0.09, c, { sy: 0.7 + n, sz: 0.68 });
    for (const s of [-1, 1]) k.sph(0.09, s * 0.25, -0.06 - n * 0.12, 0.02, c, { sy: 1.4 + n, sx: 0.62 });
    if (style === 'wavy') for (let i = 0; i < 10; i++) k.sph(0.1, ((i % 5) - 2) * 0.105, -0.32 - Math.floor(i / 5) * 0.12, -0.13, c, { seg: 10 });
  }
  if (style === 'bun') { k.sph(0.13, 0, 0.32, -0.08, c); k.tor(0.09, 0.03, 0, 0.24, -0.07, shade(c, -0.2), { rx: Math.PI / 2 }); }
  if (style === 'spacebuns') for (const s of [-1, 1]) k.sph(0.12, s * 0.2, 0.25, -0.04, c);
  if (style === 'ponytail') { k.sph(0.06, 0, 0.16, -0.27, '#e8577e'); k.sph(0.12, 0, -0.03, -0.36, c, { sy: 2, rx: 0.25 }); }
  if (style === 'pigtails') for (const s of [-1, 1]) { k.sph(0.05, s * 0.28, 0.02, -0.04, '#e8577e'); k.sph(0.1, s * 0.35, -0.15, -0.04, c, { sy: 1.8, rz: s * 0.25 }); }
  if (style === 'braids') for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) k.sph(0.065 - i * 0.004, s * (0.25 - i * 0.012), -0.1 - i * 0.085, 0.03, c, { seg: 10 }); k.sph(0.035, s * 0.2, -0.52, 0.03, '#e8577e', { seg: 8 }); }
}

function extra(k, body, look) {
  const c = look.extraColor;
  switch (look.extra) {
    case 'halo': k.tor(0.17, 0.022, 0, 0.43, 0, '#ffe07a', { rx: Math.PI / 2 - 0.12, mat: 'glow' }); break;
    case 'wings': k.tor(0.17, 0.022, 0, 0.43, 0, '#ffe07a', { rx: Math.PI / 2 - 0.12, mat: 'glow' });
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) body.sph(0.2 - i * 0.016, s * (0.14 + i * 0.07), 0.36 - i * 0.05, -0.17 - i * 0.012, '#fffdf9', { sx: 0.3, sy: 1.1, sz: 0.16, rz: s * (0.5 + i * 0.16) }); break;
    case 'bow': for (const s of [-1, 1]) k.sph(0.085, 0.16 + s * 0.075, 0.25, 0.06, c, { sy: 0.75, sz: 0.5, rz: s * 0.4 - 0.4 }); k.sph(0.035, 0.16, 0.25, 0.08, shade(c, -0.15)); break;
    case 'crown': k.cyl(0.15, 0.13, 0.08, 0, 0.24, -0.02, c); for (let i = 0; i < 7; i++) { const t = i * 0.8976; k.cyl(0.002, 0.045, 0.1, Math.cos(t) * 0.135, 0.31, Math.sin(t) * 0.135 - 0.02, c, { seg: 4 }); k.sph(0.018, Math.cos(t) * 0.137, 0.42, Math.sin(t) * 0.137 - 0.02, '#e8577e', { seg: 6 }); } break;
    case 'flower': for (let i = 0; i < 5; i++) { const t = i * 1.2566; k.sph(0.045, 0.2 + Math.cos(t) * 0.05, 0.17 + Math.sin(t) * 0.05, 0.13, c, { seg: 8, sz: 0.6 }); } k.sph(0.032, 0.21, 0.17, 0.155, '#ffd166', { seg: 8 }); break;
    case 'glasses': for (const s of [-1, 1]) { k.tor(0.075, 0.011, s * 0.092, 0.02, 0.268, c, { ry: s * 0.3 }); k.box(0.012, 0.012, 0.2, s * 0.21, 0.02, 0.16, c, { r: 0, ry: s * 0.45 }); } k.box(0.05, 0.012, 0.012, 0, 0.03, 0.282, c, { r: 0 }); break;
    case 'beanie': k.add(new THREE.SphereGeometry(R * 1.16, 20, 12, 0, 7, 0, Math.PI * 0.45), 0, 0.07, -0.02, c, { rx: -0.22 }); k.tor(0.285, 0.045, 0, 0.12, -0.02, shade(c, 0.25), { rx: Math.PI / 2 - 0.22 }); k.sph(0.075, 0, 0.42, -0.08, '#fdf8f1'); break;
    case 'santa': k.cyl(0.03, 0.27, 0.36, 0, 0.12, -0.04, '#d93a4e', { rx: -0.2 }); k.tor(0.27, 0.05, 0, 0.14, -0.02, '#fffdf9', { rx: Math.PI / 2 - 0.2 }); k.sph(0.07, 0, 0.48, -0.11, '#fffdf9'); break;
    case 'catears': for (const s of [-1, 1]) { k.cyl(0.002, 0.085, 0.16, s * 0.15, 0.22, 0, c, { seg: 4, rz: -s * 0.35 }); k.cyl(0.002, 0.045, 0.1, s * 0.15, 0.225, 0.035, '#f8bccb', { seg: 4, rz: -s * 0.35 }); } break;
  }
}

const joint = (x, y, z, kit) => { const g = new THREE.Group(); g.position.set(x, y, z); if (kit) g.add(kit.build()); return g; };
let shadowGeo;

export class Doll {
  constructor(look) {
    this.group = new THREE.Group();
    this.body = new THREE.Group(); this.group.add(this.body);
    this.hit = new THREE.Mesh(new THREE.CapsuleGeometry(0.33, 0.95, 3, 8), new THREE.MeshBasicMaterial({ visible: false }));
    this.hit.position.y = 0.8; this.group.add(this.hit);
    this.bubble = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false }));
    this.bubble.scale.setScalar(0.62); this.bubble.renderOrder = 9; this.bubble.visible = false; this.group.add(this.bubble);
    this.t = Math.random() * 10; this.mood = 'happy'; this.blinkAt = 2; this.bubbleT = 0;
    this.setLook(look);
  }

  setLook(look) {
    this.look = look;
    for (const c of [...this.body.children]) { this.body.remove(c); disposeTree(c); }
    const { skin, top, bottom, shoes, outfit } = look, scale = look.size === 'child' ? 0.74 : 1;
    this.scale = scale; this.body.scale.setScalar(scale);
    this.hit.scale.setScalar(scale); this.hit.position.y = 0.8 * scale;
    this.bubble.position.y = 1.95 * scale + (1 - scale) * 0.2;
    const longSleeve = ['sweater', 'suit', 'pyjamas', 'gown'].includes(outfit);
    const bare = ['dress', 'skirt', 'shorts'].includes(outfit), gown = outfit === 'gown';

    const t = new Kit(), isDress = outfit === 'dress' || gown;
    t.cyl(0.115, 0.17, 0.42, 0, 0.02, 0, top); t.sph(0.17, 0, 0.03, 0, isDress ? top : bottom, { sy: 0.75 }); t.sph(0.118, 0, 0.43, 0, top, { sy: 0.6 }); t.cyl(0.055, 0.06, 0.1, 0, 0.42, 0, skin);
    if (outfit === 'dress') { t.lathe([[0.13, 0.18], [0.2, 0.06], [0.31, -0.2], [0.29, -0.2], [0.12, 0.1]], 0, 0, 0, top); t.tor(0.3, 0.018, 0, -0.19, 0, bottom, { rx: Math.PI / 2 }); t.tor(0.137, 0.022, 0, 0.19, 0, bottom, { rx: Math.PI / 2 }); }
    if (gown) { t.lathe([[0.13, 0.2], [0.2, 0.05], [0.37, -0.46], [0.35, -0.46], [0.12, 0.1]], 0, 0, 0, top); t.tor(0.36, 0.022, 0, -0.45, 0, bottom, { rx: Math.PI / 2 }); t.tor(0.137, 0.025, 0, 0.2, 0, bottom, { rx: Math.PI / 2 }); for (let i = 0; i < 9; i++) t.sph(0.017, Math.cos(i * 0.7) * 0.29, -0.2 - (i % 3) * 0.05, Math.sin(i * 0.7) * 0.29, bottom, { seg: 6 }); }
    if (outfit === 'skirt') { t.lathe([[0.15, 0.12], [0.29, -0.15], [0.27, -0.15], [0.13, 0.08]], 0, 0, 0, bottom); }
    if (outfit === 'overalls') { t.box(0.2, 0.2, 0.05, 0, 0.12, 0.125, bottom, { r: 0.02, rx: -0.1 }); for (const s of [-1, 1]) { t.box(0.035, 0.2, 0.03, s * 0.075, 0.28, 0.115, bottom, { rx: -0.18 }); t.sph(0.015, s * 0.075, 0.3, 0.145, '#ffd166', { seg: 6 }); } t.cyl(0.165, 0.175, 0.14, 0, 0, 0, bottom); }
    if (outfit === 'suit') { t.box(0.09, 0.22, 0.03, 0, 0.2, 0.12, '#fffdf9', { rx: -0.13 }); t.box(0.035, 0.17, 0.03, 0, 0.21, 0.135, bottom, { rx: -0.13 }); }
    if (outfit === 'sweater') { t.tor(0.155, 0.025, 0, 0.05, 0, shade(top, -0.12), { rx: Math.PI / 2 }); t.tor(0.075, 0.025, 0, 0.45, 0, shade(top, -0.12), { rx: Math.PI / 2 }); }
    if (outfit === 'pyjamas') for (let i = 0; i < 4; i++) t.sph(0.015, 0, 0.1 + i * 0.09, 0.163 - i * 0.014, '#fffdf9', { seg: 6 });
    if (outfit === 'tee') t.sph(0.045, 0, 0.25, 0.135, bottom, { sz: 0.3 });

    const head = new Kit();
    head.sph(R, 0, 0, 0, skin, { sy: 0.95, seg: 26 }); head.sph(0.022, 0, -0.045, R - 0.003, shade(skin, -0.08), { seg: 8 });
    for (const s of [-1, 1]) head.sph(0.05, s * (R - 0.005), -0.03, 0, skin, { sx: 0.5, seg: 10 });
    hair(head, look.hair, look.hairColor); extra(head, t, look);

    this.pelvis = joint(0, HIP, 0); this.torso = joint(0, 0, 0, t); this.body.add(this.pelvis); this.pelvis.add(this.torso);
    this.head = joint(0, NECK - HIP + 0.22, 0.01, head); this.torso.add(this.head);
    this.face = new THREE.Mesh(new THREE.SphereGeometry(R * 1.006, 20, 16, Math.PI / 2 - 0.88, 1.76, 0.88, 1.5), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -1 }));
    this.face.scale.y = 0.95; this.head.add(this.face); this.face0 = '';
    this.arms = []; this.legs = [];
    for (const s of [-1, 1]) {
      const a = new Kit(); a.cyl(0.05, 0.042, longSleeve ? 0.3 : 0.14, 0, longSleeve ? -0.3 : -0.14, 0, top, { seg: 12 }); a.sph(0.056, 0, 0, 0, top, { seg: 12 });
      if (!longSleeve) a.cyl(0.036, 0.034, 0.2, 0, -0.31, 0, skin, { seg: 10 }); a.sph(0.048, 0, -0.34, 0, skin, { seg: 12 });
      const arm = joint(s * 0.15, 0.4, 0, a); this.torso.add(arm); this.arms.push(arm);
      const g = new Kit(), len = HIP - 0.06;
      if (bare || gown) { g.cyl(0.05, 0.042, len, 0, -len, 0, skin, { seg: 12 }); if (outfit === 'shorts') g.cyl(0.075, 0.088, 0.2, 0, -0.2, 0, bottom, { seg: 14 }); g.cyl(0.05, 0.048, 0.09, 0, -len + 0.02, 0, '#fffdf9', { seg: 12 }); }
      else g.cyl(0.075, 0.062, len - 0.02, 0, -len + 0.02, 0, bottom, { seg: 14 });
      g.sph(0.075, 0, -len + 0.01, 0.03, shoes, { sy: 0.7, sz: 1.35, seg: 12 });
      const leg = joint(s * 0.085, 0, 0, g); this.pelvis.add(leg); this.legs.push(leg);
    }
    this.hand = joint(0, -0.36, 0.03); this.arms[1].add(this.hand);
    this.group.traverse((o) => { if (o !== this.hit) o.raycast = () => {}; });
  }

  setProp(name) {
    if (this.prop === name) return;
    this.prop = name;
    for (const c of [...this.hand.children]) { this.hand.remove(c); disposeTree(c); }
    if (!name) return;
    const k = new Kit();
    if (name === 'book') { for (const s of [-1, 1]) { k.box(0.17, 0.02, 0.22, -0.15 + s * 0.085, 0, 0.05, '#e8577e', { rz: s * 0.2 }); k.box(0.15, 0.02, 0.2, -0.15 + s * 0.08, 0.018, 0.05, '#fffdf9', { rz: s * 0.2 }); } }
    if (name === 'berry') { k.sph(0.06, 0, 0, 0.03, '#e8435e', { sy: 1.2 }); k.sph(0.03, 0, 0.06, 0.03, '#6fae74', { sy: 0.5 }); }
    if (name === 'mug') { k.cyl(0.05, 0.045, 0.1, 0, -0.03, 0.04, '#7fa8de'); k.tor(0.03, 0.01, 0.06, 0.02, 0.04, '#7fa8de'); }
    if (name === 'cupcake') { k.cyl(0.05, 0.035, 0.06, 0, 0, 0.04, '#ffd166'); k.sph(0.055, 0, 0.07, 0.04, '#f8bccb', { sy: 0.8 }); k.sph(0.018, 0, 0.12, 0.04, '#e8435e'); }
    if (name === 'pan') { k.cyl(0.13, 0.11, 0.04, 0, 0, 0.26, '#4d4256'); k.cyl(0.015, 0.015, 0.2, 0, -0.09, 0.08, '#b98457', { rx: Math.PI / 2 }); k.sph(0.06, 0.02, 0.045, 0.26, '#fffdf9', { sy: 0.2 }); k.sph(0.028, 0.02, 0.055, 0.26, '#ffc24a', { sy: 0.6 }); }
    if (name === 'brush') { k.cyl(0.01, 0.01, 0.24, 0, -0.08, 0.08, '#b98457', { rx: 1.3 }); k.sph(0.02, 0, 0.06, 0.2, '#e8577e'); }
    if (name === 'can') { k.cyl(0.08, 0.09, 0.14, 0, -0.1, 0.08, '#7cc6a4'); k.cyl(0.015, 0.02, 0.18, 0, -0.06, 0.2, '#7cc6a4', { rx: 0.9 }); }
    if (name === 'guitar') { k.sph(0.14, -0.1, 0.02, 0.1, '#e59a4f', { sz: 0.3 }); k.sph(0.105, -0.24, 0.06, 0.1, '#e59a4f', { sz: 0.3 }); k.box(0.42, 0.035, 0.03, -0.45, 0.1, 0.12, '#6b4632', { rz: -0.25 }); }
    this.hand.add(k.build());
  }

  // A blanket for beds and naps.
  tuck(color) {
    if (this.cover) { disposeTree(this.cover); this.cover.removeFromParent(); this.cover = null; }
    if (!color) return;
    this.cover = new Kit().box(0.68, 0.36, 1.05, 0, -0.03, 0.36, color, { r: 0.15 }).box(0.7, 0.35, 0.16, 0, -0.01, -0.14, '#fffdf9', { r: 0.07 }).build();
    this.cover.scale.setScalar(this.scale); this.cover.traverse((o) => { o.raycast = () => {}; }); this.group.add(this.cover);
  }

  say(emoji, secs = 2.4) {
    this.bubble.material.map = bubbleTexture(emoji); this.bubble.material.needsUpdate = true;
    this.bubble.visible = true; this.bubbleT = secs;
  }

  // `pose` picks an animation; `lift` raises the whole doll (seats, beds, water).
  animate(dt, pose, o = {}) {
    this.t += dt;
    const t = this.t, L = this.legs, A = this.arms, b = this.body, sin = Math.sin;
    let y = 0, tilt = 0, roll = 0, pel = HIP, twist = 0, hx = sin(t * 0.7) * 0.04, hy = sin(t * 0.43) * 0.16, hz = 0;
    let a0 = [0, 0, -0.14 - sin(t * 1.6) * 0.02], a1 = [0, 0, 0.14 + sin(t * 1.6) * 0.02], l0 = [0, 0, 0], l1 = [0, 0, 0];
    const sit = () => { l0 = [-1.5, 0, -0.06]; l1 = [-1.5, 0, 0.06]; y = (o.seat ?? 0) / this.scale - HIP + 0.1; };
    switch (pose) {
      case 'walk': { const s = sin(t * 10); l0[0] = s * 0.6; l1[0] = -s * 0.6; a0[0] = -s * 0.5; a1[0] = s * 0.5; y = Math.abs(sin(t * 10)) * 0.025; hz = s * 0.03; break; }
      case 'held': { const s = sin(t * 9); l0[0] = s * 0.35; l1[0] = -s * 0.35; a0[2] = -2.3 - s * 0.2; a1[2] = 2.3 + s * 0.2; roll = sin(t * 4) * 0.1; break; }
      case 'sit': sit(); a0[0] = a1[0] = -0.5; break;
      case 'floor': sit(); y = -HIP + 0.13; { const s = sin(t * 3.4); a0[0] = -1 + s * 0.35; a1[0] = -1 - s * 0.35; hx = 0.18; } break;
      case 'lie': tilt = -Math.PI / 2; a0 = [0, 0, -0.1]; a1 = [0, 0, 0.1]; hy = 0; hx = sin(t * 1.4) * 0.02; break;
      case 'eat': { if (o.seat) sit(); a1[0] = -1.55 - Math.max(0, sin(t * 2.6)) * 0.75; a1[2] = -0.25; a0[0] = -0.4; hx = 0.06; break; }
      case 'stir': a1[0] = -1.25 + sin(t * 5) * 0.12; a0[0] = -0.9; hx = 0.18; twist = sin(t * 2.5) * 0.06; break;
      case 'read': if (o.seat) sit(); a0 = [-1.15, 0, 0.32]; a1 = [-1.15, 0, -0.05]; hx = 0.24; hy = sin(t * 0.8) * 0.1; break;
      case 'use': if (o.seat) sit(); a0[0] = -1.2 + sin(t * 8) * 0.09; a1[0] = -1.2 - sin(t * 8) * 0.09; hx = 0.1; break;
      case 'play': { a0[0] = -1.3 + sin(t * 7) * 0.12; a1[0] = -1.3 - sin(t * 7) * 0.12; hz = sin(t * 2.4) * 0.1; break; }
      case 'strum': a1 = [-0.95 + sin(t * 9) * 0.12, 0, -0.35]; a0 = [-1.1, 0, 0.5]; hz = sin(t * 4.5) * 0.09; roll = sin(t * 4.5) * 0.03; break;
      case 'paint': a1[0] = -1.55 + sin(t * 3) * 0.25; a1[2] = sin(t * 2.1) * 0.25; hz = sin(t) * 0.08; break;
      case 'primp': a0[0] = -2.4; a0[2] = 0.3; a1[0] = -2.2 + sin(t * 4) * 0.2; a1[2] = -0.3; hz = sin(t * 2) * 0.1; if (o.seat) sit(); break;
      case 'wash': a0[0] = -2.4 + sin(t * 7) * 0.4; a1[0] = -2.4 - sin(t * 7) * 0.4; hx = -0.15; twist = sin(t * 1.3) * 0.5; break;
      case 'soak': sit(); y = (o.seat ?? 0.4) / this.scale - HIP + 0.1; a0[2] = -1.1; a1[2] = 1.1; hx = -0.12; break;
      case 'dance': { const s = sin(t * 7); y = Math.abs(s) * 0.07; roll = s * 0.09; twist = sin(t * 3.5) * 0.5; a0 = [-0.4, 0, -1.7 - s * 0.6]; a1 = [-0.4, 0, 1.7 - s * 0.6]; l0[2] = -0.12 - s * 0.12; l1[2] = 0.12 - s * 0.12; hz = -s * 0.14; break; }
      case 'yoga': { const p = Math.floor(t / 4) % 2, u = Math.min(1, (t % 4) * 1.4); a0[2] = -Math.PI * 0.94 * u; a1[2] = Math.PI * 0.94 * u; if (p) { l1 = [0, 0, 0.85 * u]; roll = -0.08 * u; } break; }
      case 'bounce': { const s = Math.abs(sin(t * 3.4)); y = s * 0.95; a0[2] = -0.8 - s * 1.5; a1[2] = 0.8 + s * 1.5; l0[2] = -s * 0.35; l1[2] = s * 0.35; break; }
      case 'swim': { a0[2] = -1.2 + sin(t * 3) * 0.5; a1[2] = 1.2 - sin(t * 3) * 0.5; a0[0] = a1[0] = -0.7; l0[0] = sin(t * 6) * 0.4; l1[0] = -sin(t * 6) * 0.4; y = sin(t * 2) * 0.04 - 0.16; tilt = 0.25; break; }
      case 'swing': sit(); a0[0] = a1[0] = -0.2; a0[2] = -0.7; a1[2] = 0.7; a0[0] = a1[0] = -1.9; break;
      case 'peek': a0[0] = a1[0] = -1.7; tilt = 0.12; hx = -0.25; hy = 0; break;
      case 'talk': { const s = sin(t * 5 + this.hit.id); a1 = [-0.8 + s * 0.35, 0, 0.25]; a0[0] = -0.3 - s * 0.15; hx = sin(t * 6) * 0.07; break; }
      case 'wave': a1 = [0, 0, 2.5 + sin(t * 9) * 0.35]; hz = 0.1; break;
      case 'hug': a0 = [-1.35, 0, 0.45]; a1 = [-1.35, 0, -0.45]; tilt = 0.1; roll = sin(t * 3) * 0.06; hy = 0; hz = 0.18; break;
    }
    const k = o.snap ? 1 : 1 - Math.exp(-dt * 12), ease = (obj, r) => { obj.rotation.x += (r[0] - obj.rotation.x) * k; obj.rotation.y += (r[1] - obj.rotation.y) * k; obj.rotation.z += (r[2] - obj.rotation.z) * k; };
    ease(L[0], l0); ease(L[1], l1); ease(A[0], a0); ease(A[1], a1); ease(this.head, [hx, hy, hz]);
    this.torso.rotation.y += (twist - this.torso.rotation.y) * k;
    b.rotation.x += (tilt - b.rotation.x) * k; b.rotation.z += (roll - b.rotation.z) * k;
    const lying = pose === 'lie';
    b.position.y += (y * this.scale + (lying ? 0.16 : 0) - b.position.y) * k;
    b.position.z += ((lying ? 0.72 * this.scale : 0) - b.position.z) * k;
    this.pelvis.position.y = pel;

    let mood = o.mood || this.mood;
    this.blinkAt -= dt; if (this.blinkAt < 0) { if (mood !== 'sleep' && mood !== 'joy') mood = 'blink'; if (this.blinkAt < -0.13) this.blinkAt = 2 + Math.random() * 4; }
    if (pose === 'talk' && sin(t * 11) > 0) mood = 'talk';
    if (mood !== this.face0) { this.face0 = mood; this.face.material.map = faceTexture(this.look.eyes, mood, this.look.lashes); this.face.material.needsUpdate = true; }
    if (this.bubbleT > 0) { this.bubbleT -= dt; if (this.bubbleT <= 0) this.bubble.visible = false; }
  }
  dispose() { disposeTree(this.group); this.group.removeFromParent(); }
}

export class Pet {
  constructor(data) {
    this.group = new THREE.Group(); this.t = Math.random() * 9;
    this.hit = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); this.hit.position.y = 0.25; this.group.add(this.hit);
    this.bubble = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false })); this.bubble.scale.setScalar(0.5); this.bubble.position.y = 0.95; this.bubble.visible = false; this.bubble.renderOrder = 9; this.group.add(this.bubble);
    this.bubbleT = 0; this.body = new THREE.Group(); this.group.add(this.body); this.setLook(data);
  }
  setLook({ kind, color }) {
    for (const c of [...this.body.children]) { this.body.remove(c); disposeTree(c); }
    const light = shade(color, 0.5), ink = '#3a2a35', b = new Kit(), h = new Kit(), tail = new Kit(), bunny = kind === 'bunny';
    b.sph(0.15, 0, 0.2, 0, color, { sz: bunny ? 1.25 : 1.6 }); b.sph(0.11, 0, 0.18, 0.08, light, { sz: 1.3 });
    h.sph(0.15, 0, 0, 0, color, { sx: 1.08 });
    for (const s of [-1, 1]) {
      h.sph(0.026, s * 0.06, 0.02, 0.137, ink, { seg: 10 }); h.sph(0.009, s * 0.06 + 0.008, 0.032, 0.16, '#fff', { seg: 6 });
      if (kind === 'cat') { h.cyl(0.002, 0.058, 0.12, s * 0.09, 0.1, 0, color, { seg: 4, rz: -s * 0.25 }); h.cyl(0.002, 0.032, 0.08, s * 0.09, 0.105, 0.025, '#f8bccb', { seg: 4, rz: -s * 0.25 }); }
      if (kind === 'dog') h.sph(0.07, s * 0.15, 0.01, -0.01, shade(color, -0.25), { sy: 1.6, sx: 0.5, rz: s * 0.25 });
      if (bunny) { h.sph(0.045, s * 0.065, 0.25, -0.02, color, { sy: 3.2, sz: 0.6, rz: -s * 0.12 }); h.sph(0.026, s * 0.065, 0.25, 0.005, '#f8bccb', { sy: 3.8, sz: 0.5, rz: -s * 0.12 }); }
    }
    h.sph(kind === 'dog' ? 0.075 : 0.055, 0, -0.045, 0.115, light, { sx: 1.3, sy: 0.8 }); h.sph(0.02, 0, -0.015, kind === 'dog' ? 0.185 : 0.165, kind === 'dog' ? ink : '#e88a9c', { seg: 8 });
    if (kind === 'cat') for (let i = 0; i < 5; i++) tail.sph(0.036, 0, i * 0.065, -i * i * 0.008, i > 3 ? light : color, { seg: 8 });
    else if (kind === 'dog') tail.sph(0.045, 0, 0.09, -0.03, color, { sy: 2.4, rx: -0.4 }); else tail.sph(0.07, 0, 0.02, 0, light);
    b.tor(0.11, 0.02, 0, 0.27, 0.15, '#e8577e', { rx: 1 });
    this.main = joint(0, 0, 0, b); this.head = joint(0, 0.36, 0.2, h); this.tail = joint(0, 0.24, bunny ? -0.18 : -0.22, tail); this.main.add(this.head, this.tail); this.body.add(this.main);
    this.legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => { const k = new Kit(); k.cyl(0.04, 0.036, 0.15, 0, -0.14, 0, color, { seg: 8 }); k.sph(0.043, 0, -0.14, 0.012, light, { seg: 8, sy: 0.7 }); const g = joint(x * 0.08, 0.16, z * 0.13, k); this.main.add(g); return g; });
    this.group.traverse((o) => { if (o !== this.hit) o.raycast = () => {}; });
  }
  say(e, s = 2) { this.bubble.material.map = bubbleTexture(e); this.bubble.material.needsUpdate = true; this.bubble.visible = true; this.bubbleT = s; }
  animate(dt, pose) {
    this.t += dt; const t = this.t, s = Math.sin(t * 13);
    this.legs.forEach((l, i) => { l.rotation.x = pose === 'walk' ? (i % 3 ? s : -s) * 0.6 : pose === 'nap' ? -1.4 : 0; });
    this.main.position.y = pose === 'walk' ? Math.abs(s) * 0.03 : pose === 'nap' ? -0.09 : pose === 'joy' ? Math.abs(Math.sin(t * 8)) * 0.16 : 0;
    this.main.scale.y = 1 + Math.sin(t * 2) * 0.015;
    this.head.rotation.x = pose === 'nap' ? 0.5 : Math.sin(t * 0.8) * 0.08; this.head.rotation.y = pose === 'nap' ? 0.4 : Math.sin(t * 0.5) * 0.35;
    this.tail.rotation.z = Math.sin(t * (pose === 'joy' ? 16 : 3)) * 0.4;
    if (this.bubbleT > 0) { this.bubbleT -= dt; if (this.bubbleT <= 0) this.bubble.visible = false; }
  }
  dispose() { disposeTree(this.group); this.group.removeFromParent(); }
}
