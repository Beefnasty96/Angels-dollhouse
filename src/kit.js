// A tiny modelling kit: items are built from simple shapes, with colours baked
// into the vertices so each item draws in one to three calls.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WALLS, patternMat } from './textures.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const solidMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 });
export const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true });
export const skyMat = new THREE.MeshBasicMaterial({ color: '#bfe6ff' });
export const waterMat = new THREE.MeshStandardMaterial({
  vertexColors: true, roughness: 0.12, transparent: true, opacity: 0.82,
});
export const glassMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.15, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide });
const MATS = { glass: glassMat, solid: solidMat, glow: glowMat, sky: skyMat, water: waterMat };

const tmpColor = new THREE.Color();
const m4 = new THREE.Matrix4();
const quat = new THREE.Quaternion();
const eul = new THREE.Euler();

// Lays a printed fabric over a shape: wrapped around it for clothes (`wrap`),
// or flat on each side for furniture.
function fabricUV(g, o) {
  const p = g.attributes.position, n = p.count, uv = new Float32Array(n * 2), m = WALLS[o.print.p].m * (o.wrap ? 0.17 : 0.42), nor = g.attributes.normal;
  if (o.wrap) {
    g.computeBoundingBox(); const b = g.boundingBox, cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2;
    const reps = Math.max(1, Math.round((Math.PI * (b.max.x - b.min.x + b.max.z - b.min.z) * 0.42) / m));
    for (let i = 0; i < n; i += 3) {
      const u = [0, 1, 2].map((j) => Math.atan2(p.getX(i + j) - cx, p.getZ(i + j) - cz) / (Math.PI * 2)), top = Math.max(...u);
      u.forEach((v, j) => { uv[(i + j) * 2] = (top - v > 0.5 ? v + 1 : v) * reps; uv[(i + j) * 2 + 1] = p.getY(i + j) / m; });
    }
  } else if (o.print.fit) for (let i = 0; i < n; i++) { uv[i * 2] = p.getX(i) / o.print.fit + 0.5; uv[i * 2 + 1] = p.getY(i) / o.print.fit + 0.5; } // a picture, centred
  else for (let i = 0; i < n; i += 3) { // one direction per triangle, so nothing smears round corners
    let x = 0, y = 0, z = 0; for (let j = i; j < i + 3; j++) { x += nor.getX(j); y += nor.getY(j); z += nor.getZ(j); } x = Math.abs(x); y = Math.abs(y); z = Math.abs(z);
    for (let j = i; j < i + 3; j++) { uv[j * 2] = (x > y && x > z ? p.getZ(j) : p.getX(j)) / m; uv[j * 2 + 1] = (y >= x && y >= z ? -p.getZ(j) : p.getY(j)) / m; }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

export class Kit {
  constructor() { this.parts = { solid: [], glow: [], sky: [], water: [], glass: [] }; }

  // Adds a geometry centred on (x, y, z), after rotation and scale.
  add(geo, x, y, z, col, o = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    g.deleteAttribute('uv');
    quat.setFromEuler(eul.set(o.rx || 0, o.ry || 0, o.rz || 0));
    m4.compose(new THREE.Vector3(x, y, z), quat, new THREE.Vector3(o.sx || 1, o.sy || 1, o.sz || 1));
    g.applyMatrix4(m4);
    const n = g.attributes.position.count;
    if (o.print && o.print.p !== 'plain') { fabricUV(g, o); (this.parts['print|' + [o.print.p, o.print.a, o.print.b].join('|')] ||= []).push(g); return this; }
    const arr = new Float32Array(n * 3);
    tmpColor.set(col);
    for (let i = 0; i < n; i++) tmpColor.toArray(arr, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    this.parts[o.mat || 'solid'].push(g);
    return this;
  }
  // Boxes, cylinders and cones take y as the height of their underside.
  box(w, h, d, x, y, z, col, o = {}) {
    const r = Math.min(o.r ?? 0.03, w / 2.01, h / 2.01, d / 2.01);
    const g = r > 0.004 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d);
    return this.add(g, x, y + h / 2, z, col, o);
  }
  cyl(rt, rb, h, x, y, z, col, o = {}) {
    return this.add(new THREE.CylinderGeometry(rt, rb, h, o.seg || 20), x, y + h / 2, z, col, o);
  }
  sph(r, x, y, z, col, o = {}) {
    return this.add(new THREE.SphereGeometry(r, o.seg || 18, o.seg ? Math.max(6, o.seg - 4) : 12), x, y, z, col, o);
  }
  tor(r, t, x, y, z, col, o = {}) {
    return this.add(new THREE.TorusGeometry(r, t, 8, 24, o.arc || Math.PI * 2), x, y, z, col, o);
  }
  lathe(pts, x, y, z, col, o = {}) {
    // Profiles must run upwards for the surface to face outwards.
    if (pts[0][1] > pts[pts.length >> 1][1]) pts = [...pts].reverse();
    const spin = (q) => new THREE.LatheGeometry(q.map((p) => new THREE.Vector2(p[0], p[1])), 22, o.from || 0, o.arc || Math.PI * 2);
    if (o.arc) this.add(spin([...pts].reverse()), x, y, z, col, o); // an open shape shows its inside too
    return this.add(spin(pts), x, y, z, col, o);
  }
  // The top part of a sphere, for caps, hats and domes.
  dome(r, len, x, y, z, col, o = {}) { return this.add(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI * len), x, y, z, col, o); }
  // Remembers what is there now; `widen` then stretches only what was added since.
  mark() { return Object.fromEntries(Object.entries(this.parts).map(([k, v]) => [k, v.length])); }
  widen(mark, f) { for (const k in this.parts) this.parts[k].slice(mark[k] || 0).forEach((g) => g.scale(f, 1, f)); }
  legs(w, d, h, col, r = 0.035, inset = 0.07) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      this.cyl(r, r * 0.8, h, sx * (w / 2 - inset), 0, sz * (d / 2 - inset), col, { seg: 10 });
    return this;
  }
  build() {
    const group = new THREE.Group();
    for (const key in this.parts) {
      if (!this.parts[key].length) continue;
      const mesh = new THREE.Mesh(mergeGeometries(this.parts[key]), MATS[key] || patternMat('fabric', WALLS, ...key.split('|').slice(1))), solid = key === 'solid' || !MATS[key];
      mesh.castShadow = solid;
      mesh.receiveShadow = solid || key === 'water';
      group.add(mesh);
    }
    return group;
  }
}

export function disposeTree(obj) {
  obj.traverse((o) => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); });
}
