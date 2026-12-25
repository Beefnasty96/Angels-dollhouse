// Wallpapers, floors, siding and roof tiles, all drawn on small canvases.
import * as THREE from 'three';
import { MORE_WALLS, MORE_FLOORS, wallDesigns, floorDesigns } from './patterns.js';

const cache = new Map();

export function shade(hex, amt) {
  const c = new THREE.Color(hex);
  const t = new THREE.Color(amt > 0 ? '#ffffff' : '#2b1430');
  return '#' + c.lerp(t, Math.abs(amt)).getHexString();
}

function heart(g, x, y, s) {
  g.beginPath();
  g.moveTo(x, y + s * 0.9);
  g.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.75, y - s * 1.1, x, y - s * 0.35);
  g.bezierCurveTo(x + s * 0.75, y - s * 1.1, x + s * 1.5, y - s * 0.1, x, y + s * 0.9);
  g.fill();
}
function star(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r;
    g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  g.fill();
}
function flower(g, x, y, r, petal, mid) {
  g.fillStyle = petal;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    g.beginPath(); g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.72, 0, 7); g.fill();
  }
  g.fillStyle = mid; g.beginPath(); g.arc(x, y, r * 0.55, 0, 7); g.fill();
}
const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

// Each pattern paints a 256px tile. `m` is how many metres one tile covers.
export const WALLS = {
  plain: { name: 'Plain', m: 1, draw() {} },
  stripe: { name: 'Stripes', m: 1, draw(g, a, b) { g.fillStyle = b; g.fillRect(0, 0, 64, 256); g.fillRect(128, 0, 64, 256); } },
  dots: { name: 'Dots', m: 0.8, draw(g, a, b) { g.fillStyle = b; dot(g, 64, 64, 20); dot(g, 192, 192, 20); } },
  hearts: { name: 'Hearts', m: 1, draw(g, a, b) { g.fillStyle = b; heart(g, 64, 64, 24); heart(g, 192, 192, 24); } },
  stars: { name: 'Stars', m: 1.1, draw(g, a, b) { g.fillStyle = b; star(g, 64, 70, 28); star(g, 190, 190, 20); dot(g, 190, 60, 6); dot(g, 60, 190, 6); } },
  floral: {
    name: 'Floral', m: 1.2, draw(g, a, b) {
      g.strokeStyle = '#7fae86'; g.lineWidth = 5; g.lineCap = 'round';
      for (const [x, y] of [[70, 70], [196, 190]]) {
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y + 36, x - 6, y + 56); g.stroke();
        g.fillStyle = '#7fae86'; g.beginPath(); g.ellipse(x + 16, y + 42, 13, 6, 0.6, 0, 7); g.fill();
        flower(g, x, y, 17, b, '#ffd97a');
      }
      flower(g, 186, 62, 9, shade(b, 0.35), '#ffd97a'); flower(g, 52, 190, 9, shade(b, 0.35), '#ffd97a');
    },
  },
  gingham: { name: 'Gingham', m: 0.7, draw(g, a, b) { g.fillStyle = b; g.globalAlpha = 0.5; g.fillRect(0, 0, 128, 256); g.fillRect(0, 0, 256, 128); g.globalAlpha = 1; } },
  damask: {
    name: 'Damask', m: 1.2, draw(g, a, b) {
      g.fillStyle = b;
      for (const [x, y] of [[64, 64], [192, 192]]) {
        g.beginPath(); g.ellipse(x, y, 14, 42, 0, 0, 7); g.fill();
        for (const s of [-1, 1]) {
          g.beginPath(); g.ellipse(x + s * 24, y + 10, 9, 28, s * -0.6, 0, 7); g.fill();
          g.beginPath(); g.ellipse(x + s * 18, y - 32, 7, 16, s * 0.7, 0, 7); g.fill();
        }
        dot(g, x, y + 54, 7); dot(g, x, y - 54, 7);
      }
    },
  },
  clouds: { name: 'Clouds', m: 1.8, draw(g, a, b) { g.fillStyle = b; for (const [x, y, s] of [[70, 80, 1], [190, 190, 0.8]]) { dot(g, x, y, 24 * s); dot(g, x + 28 * s, y + 6 * s, 18 * s); dot(g, x - 28 * s, y + 6 * s, 18 * s); g.fillRect(x - 38 * s, y + 4 * s, 76 * s, 20 * s); } } },
  panel: {
    name: 'Panelled', m: 1.4, tall: true, draw(g, a, b) {
      g.fillStyle = b; g.fillRect(0, 160, 256, 96);
      g.fillStyle = shade(b, 0.35); g.fillRect(0, 150, 256, 12);
      g.strokeStyle = shade(b, -0.16); g.lineWidth = 4;
      g.strokeRect(18, 176, 92, 60); g.strokeRect(146, 176, 92, 60);
    },
  },
  brick: {
    name: 'Brick', m: 1, draw(g, a, b) {
      g.fillStyle = b;
      for (let r = 0; r < 8; r++) for (let c = -1; c < 5; c++) g.fillRect(c * 64 + (r % 2) * 32 + 3, r * 32 + 3, 58, 26);
    },
  },
  tile: { name: 'Tiles', m: 0.8, draw(g, a, b) { g.strokeStyle = b; g.lineWidth = 7; g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 0, 128, 128); g.strokeRect(0, 128, 128, 128); g.strokeRect(128, 128, 128, 128); } },
};

export const FLOORS = {
  boards: {
    name: 'Boards', m: 2, draw(g, a) {
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 2; c++) {
          g.fillStyle = shade(a, ((r * 7 + c * 5) % 5) * 0.045 - 0.06);
          g.fillRect(((c * 128 + r * 53) % 256), r * 32, 128, 32);
          g.fillRect(((c * 128 + r * 53) % 256) - 256, r * 32, 128, 32);
        }
        g.fillStyle = shade(a, -0.28); g.fillRect(0, r * 32, 256, 2);
        g.fillRect((r * 53) % 256, r * 32, 2, 32); g.fillRect((r * 53 + 128) % 256, r * 32, 2, 32);
      }
    },
  },
  parquet: {
    name: 'Parquet', m: 1.4, draw(g, a) {
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) for (let i = 0; i < 4; i++) {
        g.fillStyle = shade(a, ((x * 3 + y * 5 + i * 2) % 5) * 0.05 - 0.1);
        (x + y) % 2 ? g.fillRect(x * 64 + i * 16, y * 64, 15, 63) : g.fillRect(x * 64, y * 64 + i * 16, 63, 15);
      }
    },
  },
  check: { name: 'Checker', m: 1.25, draw(g, a) { g.fillStyle = '#fffaf4'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); } },
  tiles: { name: 'Tiles', m: 1.25, draw(g, a) { g.strokeStyle = shade(a, -0.18); g.lineWidth = 4; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) g.strokeRect(i * 128, j * 128, 128, 128); } },
  carpet: {
    name: 'Carpet', m: 1, draw(g, a) {
      let s = 7;
      for (let i = 0; i < 2600; i++) {
        s = (s * 16807) % 2147483647; const x = s % 256; s = (s * 16807) % 2147483647; const y = s % 256;
        g.fillStyle = i % 2 ? shade(a, 0.14) : shade(a, -0.1); g.fillRect(x, y, 3, 3);
      }
    },
  },
  marble: {
    name: 'Marble', m: 2.5, draw(g, a) {
      g.strokeStyle = shade(a, -0.14); g.lineWidth = 2;
      for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(i * 50, 0); g.bezierCurveTo(i * 50 + 60, 90, i * 50 - 70, 160, i * 50, 256); g.stroke(); }
      g.strokeStyle = shade(a, -0.22); g.lineWidth = 3; g.strokeRect(0, 0, 256, 256);
    },
  },
  hearts: { name: 'Hearts', m: 1.2, draw(g, a) { g.fillStyle = shade(a, 0.45); heart(g, 64, 64, 22); heart(g, 192, 192, 22); } },
  grass: {
    name: 'Grass', m: 1.5, draw(g, a) {
      let s = 11;
      for (let i = 0; i < 700; i++) {
        s = (s * 16807) % 2147483647; const x = s % 256; s = (s * 16807) % 2147483647; const y = s % 256;
        g.strokeStyle = i % 2 ? shade(a, 0.16) : shade(a, -0.12); g.lineWidth = 2;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + (i % 5) - 2, y - 7); g.stroke();
      }
    },
  },
};

Object.assign(WALLS, MORE_WALLS); Object.assign(FLOORS, MORE_FLOORS);
export const WALL_DESIGNS = wallDesigns(WALLS), FLOOR_DESIGNS = floorDesigns(FLOORS);

export const SIDINGS = {
  clap: { m: 1, draw(g, a) { for (let i = 0; i < 8; i++) { g.fillStyle = shade(a, -0.14); g.fillRect(0, i * 32, 256, 4); g.fillStyle = shade(a, 0.12); g.fillRect(0, i * 32 + 4, 256, 3); } } },
  roof: {
    m: 1.5, draw(g, a) {
      for (let r = 7; r >= 0; r--) for (let c = -1; c < 5; c++) {
        const x = c * 64 + (r % 2) * 32 + 32, y = r * 32;
        g.fillStyle = shade(a, ((c * 3 + r * 5 + 9) % 4) * 0.05 - 0.07);
        g.strokeStyle = shade(a, -0.25); g.lineWidth = 2;
        g.beginPath(); g.arc(x, y + 6, 32, 0, Math.PI); g.lineTo(x - 32, y - 8); g.lineTo(x + 32, y - 8); g.closePath(); g.fill(); g.stroke();
      }
    },
  },
};

export function drawTile(set, p, a, b, size = 256) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const g = cv.getContext('2d');
  g.scale(size / 256, size / 256);
  g.fillStyle = a; g.fillRect(0, 0, 256, 256);
  set[p].draw(g, a, b);
  return cv;
}

// Materials are cached by pattern and colour, so repainting a room is cheap.
export function patternMat(kind, set, p, a, b = '#ffffff') {
  const key = [kind, p, a, b].join('|');
  if (!cache.has(key)) {
    const t = new THREE.CanvasTexture(drawTile(set, p, a, b));
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    const mat = new THREE.MeshStandardMaterial({ map: t, roughness: kind === 'floor' ? 0.6 : 0.92 });
    mat.userData.m = set[p].m;
    mat.userData.tall = set[p].tall;
    cache.set(key, mat);
    // Trying on hundreds of designs must not fill the tablet's memory. A
    // material still in use simply uploads its picture again.
    if (cache.size > 140) { const [old, m] = cache.entries().next().value; cache.delete(old); m.map.dispose(); m.dispose(); }
  } else { const m = cache.get(key); cache.delete(key); cache.set(key, m); }
  return cache.get(key);
}

const faceCache = new Map();
export function faceTexture(eye, mood, lashes) {
  const key = eye + mood + lashes;
  if (faceCache.has(key)) return faceCache.get(key);
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const g = cv.getContext('2d');
  g.lineCap = 'round';
  g.fillStyle = 'rgba(244,96,120,0.32)';
  g.beginPath(); g.ellipse(50, 158, 24, 15, 0, 0, 7); g.ellipse(206, 158, 24, 15, 0, 0, 7); g.fill();
  const ink = '#3a2233';
  for (const s of [-1, 1]) {
    const x = 128 + s * 50, y = 116;
    g.strokeStyle = ink; g.lineWidth = 6;
    if (mood === 'sleep' || mood === 'blink') {
      g.beginPath(); g.arc(x, y, 18, 0.25, Math.PI - 0.25); g.stroke();
    } else if (mood === 'joy') {
      g.beginPath(); g.arc(x, y + 12, 18, Math.PI + 0.2, -0.2); g.stroke();
    } else {
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, 20, 25, 0, 0, 7); g.fill();
      g.fillStyle = eye; g.beginPath(); g.ellipse(x, y + 2, 16, 21, 0, 0, 7); g.fill();
      g.fillStyle = ink; g.beginPath(); g.ellipse(x, y + 4, 9, 13, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; dot(g, x - 6, y - 7, 6); dot(g, x + 6, y + 9, 3);
      g.lineWidth = 6; g.beginPath(); g.ellipse(x, y, 21, 26, 0, Math.PI + 0.35, -0.35); g.stroke();
    }
    if (lashes) {
      g.lineWidth = 4;
      const up = mood === 'sleep' || mood === 'blink' ? 14 : -14;
      g.beginPath(); g.moveTo(x + s * 18, y + up); g.lineTo(x + s * 28, y + up + (up > 0 ? 6 : -8)); g.stroke();
      g.beginPath(); g.moveTo(x + s * 13, y + up * 1.4); g.lineTo(x + s * 20, y + up * 1.4 + (up > 0 ? 8 : -10)); g.stroke();
    }
    g.lineWidth = 5; g.strokeStyle = 'rgba(58,34,51,0.65)';
    const tilt = mood === 'sad' ? -7 : 0;
    g.beginPath(); g.moveTo(x - s * 14, 74 + tilt); g.quadraticCurveTo(x, 66, x + s * 16, 74 - tilt); g.stroke();
  }
  g.strokeStyle = '#a5354f'; g.fillStyle = '#a5354f'; g.lineWidth = 6;
  g.beginPath();
  if (mood === 'talk') { g.ellipse(128, 180, 13, 15, 0, 0, 7); g.fill(); }
  else if (mood === 'joy') { g.moveTo(104, 170); g.quadraticCurveTo(128, 212, 152, 170); g.closePath(); g.fill(); }
  else if (mood === 'sad') { g.arc(128, 194, 15, Math.PI + 0.4, -0.4); g.stroke(); }
  else if (mood === 'sleep') { g.arc(128, 178, 7, 0, 7); g.fill(); }
  else { g.arc(128, 166, 20, 0.4, Math.PI - 0.4); g.stroke(); }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  faceCache.set(key, t);
  return t;
}

const bubbleCache = new Map();
export function bubbleTexture(emoji) {
  if (!bubbleCache.has(emoji)) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const g = cv.getContext('2d');
    g.fillStyle = '#fffdf9'; g.strokeStyle = '#4b2142'; g.lineWidth = 5;
    g.beginPath(); g.arc(64, 56, 46, Math.PI * 0.62, Math.PI * 2.4); g.lineTo(60, 122); g.closePath(); g.fill(); g.stroke();
    g.font = '52px "Noto Color Emoji", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#4b2142'; g.fillText(emoji, 64, 60);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    bubbleCache.set(emoji, t);
  }
  return bubbleCache.get(emoji);
}
