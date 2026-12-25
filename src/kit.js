// A tiny modelling kit: items are built from simple shapes, with colours baked
// into the vertices so each item draws in one to three calls.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const solidMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 });
export const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true });
export const skyMat = new THREE.MeshBasicMaterial({ color: '#bfe6ff' });
export const waterMat = new THREE.MeshStandardMaterial({
  vertexColors: true, roughness: 0.12, transparent: true, opacity: 0.82,
});
const MATS = { solid: solidMat, glow: glowMat, sky: skyMat, water: waterMat };

const tmpColor = new THREE.Color();
const m4 = new THREE.Matrix4();
const quat = new THREE.Quaternion();
const eul = new THREE.Euler();

export class Kit {
  constructor() { this.parts = { solid: [], glow: [], sky: [], water: [] }; }

  // Adds a geometry centred on (x, y, z), after rotation and scale.
  add(geo, x, y, z, col, o = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    g.deleteAttribute('uv');
    quat.setFromEuler(eul.set(o.rx || 0, o.ry || 0, o.rz || 0));
    m4.compose(new THREE.Vector3(x, y, z), quat, new THREE.Vector3(o.sx || 1, o.sy || 1, o.sz || 1));
    g.applyMatrix4(m4);
    const n = g.attributes.position.count;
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
    return this.add(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), 22), x, y, z, col, o);
  }
  legs(w, d, h, col, r = 0.035, inset = 0.07) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      this.cyl(r, r * 0.8, h, sx * (w / 2 - inset), 0, sz * (d / 2 - inset), col, { seg: 10 });
    return this;
  }
  build() {
    const group = new THREE.Group();
    for (const key in this.parts) {
      if (!this.parts[key].length) continue;
      const mesh = new THREE.Mesh(mergeGeometries(this.parts[key]), MATS[key]);
      mesh.castShadow = key === 'solid';
      mesh.receiveShadow = key === 'solid' || key === 'water';
      group.add(mesh);
    }
    return group;
  }
}

export function disposeTree(obj) {
  obj.traverse((o) => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); });
}
