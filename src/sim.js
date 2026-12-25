// Life in the dollhouse: needs, decisions, walking, and doing things.
import * as THREE from 'three';
import { S, W, H, D, NEEDS, cellAt, colOf, clamp, inHouse, rectOf, stairRects } from './state.js';
import { ITEMS, ACTS } from './catalog.js';
import { Doll, Pet } from './doll.js';
import { root, itemMeshes, view } from './house.js';
import { rebuildNav, findPath, nearestOpen, randomSpot, regionOf } from './nav.js';
import { sfx } from './audio.js';

export const dolls = new Map(), pets = new Map(); // id -> actor
export const sim = { speed: 1, selected: null, needs: true, auto: true, onChange: () => {}, outfit: () => {} };
let navDirty = true;
export const touchNav = () => { navDirty = true; };

const taken = new Map(); // "item:seat" -> doll id
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const DECAY = { hunger: 0.085, energy: 0.065, fun: 0.095, social: 0.075, hygiene: 0.06 };
const NEED_ICON = { hunger: '🍽️', energy: '💤', fun: '🎈', social: '💬', hygiene: '🧼' };

export const SOCIALS = [
  { id: 'chat', label: 'Chat', icon: '💬', dur: 8, pose: 'talk', bubbles: ['🌸', '🍰', '🐱', '⭐', '🏖️', '🎵', '👗', '🍕'], bond: 4 },
  { id: 'joke', label: 'Tell a joke', icon: '😂', dur: 6, pose: 'talk', bubbles: ['😂', '🤡', '🦆'], bond: 5 },
  { id: 'praise', label: 'Give a compliment', icon: '🌟', dur: 5, pose: 'talk', bubbles: ['🌟', '💐', '👑'], bond: 6 },
  { id: 'hug', label: 'Hug', icon: '🤗', dur: 4, pose: 'hug', bubbles: ['💗'], bond: 8, close: true },
  { id: 'dance', label: 'Dance together', icon: '💃', dur: 10, pose: 'dance', bubbles: ['🎵', '🎶'], bond: 7 },
  { id: 'gossip', label: 'Share a secret', icon: '🤫', dur: 6, pose: 'talk', bubbles: ['🤫', '😮', '🙊'], bond: 5 },
];

/* ---------- Little effects: steam, bubbles, hearts ---------- */
const fxPool = [];
const FX = { steam: ['#ffffff', 0.5, 0.10], bubble: ['#d9f3fb', 0.35, 0.05], drop: ['#8fd3ee', -0.7, 0.03], heart: ['#ff6f94', 0.5, 0.07], spark: ['#ffe07a', 0.7, 0.045] };
const fxGeo = new THREE.SphereGeometry(1, 8, 6); fxGeo.userData.shared = true;
export function puff(kind, x, y, z, n = 1, spread = 0.25) {
  const [color, rise, size] = FX[kind];
  for (let i = 0; i < n; i++) {
    let p = fxPool.find((q) => q.life <= 0);
    if (!p) { if (fxPool.length > 90) return; p = { mesh: new THREE.Mesh(fxGeo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })), life: 0 }; p.mesh.raycast = () => {}; fxPool.push(p); root.add(p.mesh); }
    p.life = p.max = rnd(0.6, 1.3); p.rise = rise; p.size = size * rnd(0.6, 1.3); p.mesh.visible = true; p.mesh.material.color.set(color);
    p.mesh.position.set(x + rnd(-spread, spread), y + rnd(-0.1, 0.2), z + rnd(-spread, spread));
  }
}
function stepFx(dt) {
  for (const p of fxPool) if (p.life > 0) {
    p.life -= dt; const u = Math.max(0, p.life / p.max);
    p.mesh.position.y += p.rise * dt; p.mesh.scale.setScalar(p.size * (0.5 + (1 - u))); p.mesh.material.opacity = u * 0.8; p.mesh.visible = p.life > 0;
  }
}

/* ---------- Shared walking ---------- */
class Actor {
  constructor(data, model) {
    this.d = data; this.m = model; this.path = []; this.face = 0; this.facing = 0; this.speed = 1.5;
    model.group.userData.actor = this; model.hit.userData.actor = this;
    root.add(model.group); this.sync();
  }
  get pos() { return { l: this.d.l, x: this.d.x, z: this.d.z }; }
  sync() { this.m.group.position.set(this.d.x, this.d.l * H, this.d.z); }
  walk(dt) { // true once there
    const g = this.m.group.position; let left = this.speed * dt * (this.path[0]?.stair ? 0.8 : 1);
    while (this.path.length && left > 0) {
      const p = this.path[0], dx = p.x - g.x, dy = p.y - g.y, dz = p.z - g.z, dist = Math.hypot(dx, dy, dz);
      if (Math.hypot(dx, dz) > 0.02) this.face = Math.atan2(dx, dz);
      if (dist <= left) { g.set(p.x, p.y, p.z); this.d.x = p.x; this.d.z = p.z; if (Number.isInteger(p.l)) this.d.l = p.l; left -= dist; this.path.shift(); }
      else { g.addScaledVector(new THREE.Vector3(dx, dy, dz), left / dist); this.d.x = g.x; this.d.z = g.z; left = 0; }
    }
    return !this.path.length;
  }
  turn(dt) {
    let q = this.face - this.facing; q = Math.atan2(Math.sin(q), Math.cos(q));
    this.facing += q * (1 - Math.exp(-dt * 11)); this.m.group.rotation.y = this.facing;
  }
  // Walks there if possible. If furniture is in the way, dolls hop by magic.
  goTo(to) {
    const path = findPath(this.pos, to);
    if (path) { this.path = path; return true; }
    const n = nearestOpen(to.l, to.x, to.z) >= 0 ? to : null;
    this.hop(n || to); return true;
  }
  hop(to) {
    const g = this.m.group.position; puff('spark', g.x, g.y + 0.6, g.z, 10);
    Object.assign(this.d, { l: to.l, x: to.x, z: to.z }); this.sync(); this.path = [];
    puff('spark', to.x, to.l * H + 0.6, to.z, 10);
  }
}

/* ---------- Dolls ---------- */
const itemById = (id) => S.house.items.find((i) => i.id === id);
function local(it, x, z) { const a = (it.r * Math.PI) / 2; return { l: it.l, x: it.x + x * Math.cos(a) + z * Math.sin(a), z: it.z - x * Math.sin(a) + z * Math.cos(a) }; }
const frontOf = (it, gap = 0.4) => local(it, 0, ITEMS[it.t].d / 2 + gap);

export class DollActor extends Actor {
  constructor(d) { super(d, new Doll(d.look)); this.state = 'idle'; this.wait = rnd(1, 4); this.queue = []; this.key = null; this.pose = 'stand'; this.nag = 5; }
  get name() { return this.d.name; }
  get doing() {
    if (this.state === 'held') return 'Being carried';
    if (this.job) return this.job.label;
    if (this.path.length) return 'Walking';
    return this.d.needs.energy < 20 ? 'Feeling sleepy' : 'Relaxing';
  }
  release() { if (this.key) taken.delete(this.key); this.key = null; }
  stop() {
    this.release(); this.m.setProp(null); this.m.tuck(null);
    if (this.screen) { this.screen.removeFromParent(); this.screen.geometry.dispose(); this.screen = null; }
    const j = this.job;
    if (j?.partner) { const p = j.partner; j.partner = null; if (p.job?.with === this) p.stop(); }
    if (this.back) { Object.assign(this.d, this.back); this.back = null; }
    if (this.lift) this.m.body.rotation.set(0, 0, 0);
    this.lift = 0; this.job = null; this.path = []; this.state = 'idle'; this.pose = 'stand'; this.opts = {}; this.wait = rnd(1.5, 5);
    if (!this.onSwing) this.sync(); this.onSwing = false; this.sync();
    sim.onChange();
  }
  // Orders from the player jump the queue; the doll finishes nothing first.
  order(fn) { this.stop(); this.wait = 6; this.byHand = true; fn(); sim.onChange(); }

  useItem(it, act, opts = {}) {
    const A = ACTS[act], def = ITEMS[it.t];
    let host = it, spot = null, kind = null;
    const free = (o, list) => (list || []).findIndex((_, i) => !taken.has(`${o.id}:${i}`));
    if (A.pose === 'lie') kind = 'lie'; else if (def.seats && !A.seek) kind = 'seats';
    if (A.seek && !def.noSeek) {
      if (A.seek === 'near' || A.seek === 'seat') { // borrow a chair close by
        const reach = A.screen && act !== 'compute' ? 4.5 : A.seek === 'near' || act === 'compute' ? 1.25 : 3.2;
        const chairs = S.house.items.filter((o) => ITEMS[o.t].seats && (ITEMS[o.t].use || []).includes('sit') && o.l === it.l && regionOf(o.l, o.x, o.z) === regionOf(it.l, it.x, it.z)
          && free(o, ITEMS[o.t].seats) >= 0 && Math.hypot(o.x - it.x, o.z - it.z) < reach).sort((a, b) => Math.hypot(a.x - it.x, a.z - it.z) - Math.hypot(b.x - it.x, b.z - it.z));
        if (chairs.length) { host = chairs[0]; kind = 'seats'; }
      }
    }
    if (kind) {
      const list = ITEMS[host.t][kind], i = free(host, list);
      if (i < 0) { this.m.say('🙅'); this.wait = 2; return false; }
      this.release(); this.key = `${host.id}:${i}`; taken.set(this.key, this.d.id);
      const [sx, sz, sy, sr = 0] = list[i];
      spot = { ...local(host, sx, sz), y: host.y + sy, face: ((host.r + sr) * Math.PI) / 2 };
    } else if (def.on !== undefined) {
      if (free(host, [0]) < 0) { this.m.say('🙅'); this.wait = 2; return false; }
      this.release(); this.key = `${host.id}:0`; taken.set(this.key, this.d.id);
      spot = { l: it.l, x: it.x, z: it.z, y: it.y + def.on, face: (it.r * Math.PI) / 2, on: true };
    }
    let goal = frontOf(host);
    if (!inHouse(host.l, goal.x, goal.z) !== !inHouse(host.l, host.x, host.z) || nearestOpen(goal.l, goal.x, goal.z, 0.9) < 0) {
      // The front is blocked, so come at it from a side.
      const d = ITEMS[host.t];
      goal = [local(host, d.w / 2 + 0.4, 0), local(host, -d.w / 2 - 0.4, 0), goal].find((p) => regionOf(p.l, p.x, p.z) === regionOf(host.l, host.x, host.z) && nearestOpen(p.l, p.x, p.z, 0.9) >= 0) || goal;
      goal.x = clamp(goal.x, -4.5, 34.5); goal.z = clamp(goal.z, 0.3, 12.7);
    }
    this.job = { act, A, item: it.id, host: host.id, spot, label: A.label, t: 0, auto: opts.auto };
    if (opts.now) { this.d.l = goal.l; this.d.x = goal.x; this.d.z = goal.z; this.path = []; this.sync(); this.begin(); } else { this.goTo(goal); this.state = 'walk'; }
    return true;
  }

  begin() {
    const j = this.job; this.state = 'act';
    if (j.social) return this.beginSocial();
    const it = itemById(j.item), host = itemById(j.host);
    if (!it || !host) return this.stop();
    const { A } = j;
    this.pose = A.pose; this.opts = { mood: A.mood || (A.gain.fun > 2 ? 'joy' : null) };
    this.m.setProp(A.prop || null); this.m.say(A.icon, 2.2);
    if (j.spot) {
      this.back = { l: this.d.l, x: this.d.x, z: this.d.z };
      Object.assign(this.d, { l: j.spot.l, x: j.spot.x, z: j.spot.z }); this.sync(); this.face = this.facing = j.spot.face;
      if (host !== it && !A.prop) this.face = Math.atan2(it.x - this.d.x, it.z - this.d.z); // turn to the TV
      const seated = !j.spot.on && A.pose !== 'lie';
      if (seated) { this.opts.seat = j.spot.y; if (this.pose === 'stand') this.pose = 'sit'; }
      else { this.lift = j.spot.y; this.m.group.position.y += j.spot.y; if (A.pose === 'lie') this.m.tuck(host.c[1] || host.c[0]); }
      if (ITEMS[it.t].swing) this.onSwing = true;
    } else {
      const g = this.m.group.position; this.face = Math.atan2(it.x - g.x, it.z - g.z);
      if (A.pose === 'play') { const p = frontOf(it, 0.22); this.back = { ...this.pos }; Object.assign(this.d, p); this.sync(); this.face = (it.r * Math.PI) / 2 + Math.PI; }
      if (A.pose === 'floor' && !A.prop) this.opts.mood = 'joy';
    }
    if (A.screen && ITEMS[it.t].screen) {
      const [x, y, z, w, h] = ITEMS[it.t].screen, m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial());
      m.position.set(x, y, z); itemMeshes.get(it.id)?.add(m); this.screen = m;
    }
    if (A.outfit) sim.outfit(this);
    sfx(A.tune ? 'tune' : A.fx === 'steam' || A.fx === 'bubble' ? 'splash' : 'do');
    sim.onChange();
  }

  /* Socialising */
  meet(other, kind, auto) {
    const s = SOCIALS.find((q) => q.id === kind) || SOCIALS[0];
    if (other === this || other.state === 'held') return false;
    const busy = other.job && other.state === 'act';
    if (busy && (auto || other.job.act === 'sleep')) { if (!auto) this.m.say('😴'); return false; }
    if (!busy) { other.stop(); other.wait = 14; other.path = []; }
    const g = other.pos, side = this.d.x < g.x ? -0.75 : 0.75;
    const near = [[side, 0], [-side, 0], [0, 0.75], [0, -0.75]].map(([x, z]) => ({ l: g.l, x: g.x + x, z: g.z + z })).find((p) => regionOf(p.l, p.x, p.z) === regionOf(g.l, g.x, g.z) && nearestOpen(p.l, p.x, p.z, 0.4) >= 0) || { l: g.l, x: g.x + side, z: g.z };
    this.job = { social: s, other, label: `${s.label} with ${other.name}`, t: 0, auto };
    this.goTo(near); this.state = 'walk'; return true;
  }
  beginSocial() {
    const { social: s, other } = this.job, a = this.m.group.position, b = other.m.group.position;
    if (!dolls.has(other.d.id) || other.state === 'held' || Math.hypot(a.x - b.x, a.z - b.z) > 2.2 || other.d.l !== this.d.l) return this.stop();
    this.face = Math.atan2(b.x - a.x, b.z - a.z); this.pose = s.pose; this.opts = { mood: s.pose === 'talk' ? null : 'joy' };
    if (s.close) { this.back = { ...this.pos }; const u = 0.5 / Math.max(0.01, Math.hypot(b.x - a.x, b.z - a.z)); this.d.x = b.x - (b.x - a.x) * u; this.d.z = b.z - (b.z - a.z) * u; this.sync(); }
    this.m.say(pick(s.bubbles));
    if (!other.job) {
      other.state = 'act'; other.pose = s.pose; other.opts = { mood: 'joy' }; other.face = this.face + Math.PI;
      other.job = { with: this, label: `${s.label} with ${this.name}`, t: 0, A: { gain: { social: 3 }, dur: s.dur + 2 }, listen: true };
      this.job.partner = other;
    }
    sfx('talk'); sim.onChange();
  }

  need(k, v) { this.d.needs[k] = clamp(this.d.needs[k] + v, 0, 100); }
  get mood() { const n = this.d.needs; return NEEDS.reduce((s, k) => s + n[k], 0) / 5; }

  update(dt) {
    if (this.state !== 'held' && sim.needs) for (const k of NEEDS) if (!(this.job?.act === 'sleep' && k !== 'hunger')) this.need(k, -DECAY[k] * dt);
    if (this.state === 'walk') {
      this.pose = 'walk'; this.opts = {};
      if (this.walk(dt)) { if (this.job) this.begin(); else { this.state = 'idle'; this.pose = 'stand'; this.wait = rnd(2, 6); } }
    } else if (this.state === 'act') this.act(dt);
    else if (this.state === 'idle') { this.wait -= dt; if (this.wait <= 0) this.decide(); }
    const n = this.d.needs, low = NEEDS.reduce((a, k) => (n[k] < n[a] ? k : a), 'hunger');
    this.m.mood = !sim.needs || this.mood > 45 ? 'happy' : 'sad';
    if (sim.needs && n[low] < 22 && this.state !== 'act') { this.nag -= dt; if (this.nag < 0) { this.nag = 9; this.m.say(NEED_ICON[low]); } }
  }

  act(dt) {
    const j = this.job; if (!j) return this.stop();
    j.t += dt;
    if (j.social) {
      this.need('social', 5 * dt); this.need('fun', 1.4 * dt);
      const beat = Math.floor(j.t / 2.6);
      if (beat !== j.beat) { j.beat = beat; const me = beat % 2 === 0; (me ? this : j.other).m.say(pick(j.social.bubbles), 2); if (j.social.pose === 'talk') sfx('talk'); }
      if (j.t > j.social.dur) {
        const o = j.other; bond(this, o, j.social.bond);
        const p = this.m.group.position; puff('heart', p.x, p.y + 1.6, p.z, 4); sfx('heart'); this.stop(); o.wait = Math.max(o.wait, 2);
      }
      return;
    }
    if (j.listen) { this.need('social', 5 * dt); if (j.t > j.A.dur || !dolls.has(j.with.d.id)) this.stop(); return; }
    const { A } = j, g = this.m.group.position;
    for (const k in A.gain) this.need(k, A.gain[k] * dt);
    if (A.fx && Math.random() < dt * 7) puff(A.fx, g.x, g.y + (A.fx === 'drop' ? 0.7 : 0.9), g.z, 1, 0.4);
    if (A.pose === 'lie' && Math.floor(j.t / 5) !== j.z) { j.z = Math.floor(j.t / 5); this.m.say('💤', 2); }
    if (A.pose === 'dance' && Math.random() < dt * 0.7) this.m.say(pick(['🎵', '🎶']), 1.2);
    if (this.screen) this.screen.material.color.setHSL((Math.floor(j.t * 1.7) * 0.37) % 1, 0.55, 0.62);
    const it = itemById(j.item); if (!it) return this.stop();
    if (this.onSwing) {
      const q = Math.sin(j.t * 2.6) * Math.min(0.6, j.t * 0.2), seat = itemMeshes.get(it.id)?.getObjectByName('seat');
      if (seat) seat.rotation.x = q;
      const a = this.facing, z = -Math.sin(q) * 1.45; g.set(this.d.x + Math.sin(a) * z, this.d.l * H + (1 - Math.cos(q)) * 1.45, this.d.z + Math.cos(a) * z);
    }
    if (A.until ? j.t > 6 && this.d.needs[A.until] >= 99 : j.t > A.dur) {
      if (A.gain.fun > 2 || A.gain.hunger > 2) this.m.say(pick(['😊', '💗', '✨'])); this.stop();
    }
  }

  // Left alone, a doll looks after whatever it needs most.
  decide() {
    this.byHand = false; this.wait = rnd(3, 7);
    if (!sim.auto) return;
    const n = this.d.needs, hour = S.house.time / 60, night = hour >= 22 || hour < 6;
    let want = NEEDS.reduce((a, k) => (n[k] < n[a] ? k : a), 'hunger');
    if (night && n.energy < 88) want = 'energy';
    else if (n[want] > 62) want = pick(['fun', 'fun', 'social', 'wander', 'fun', 'wander']);
    if (want === 'wander') { const p = randomSpot(this.d.l, this.d.x, this.d.z, 5); if (p) { this.path = findPath(this.pos, p) || []; this.state = this.path.length ? 'walk' : 'idle'; } return; }
    if (want === 'social' && dolls.size > 1) {
      const o = pick([...dolls.values()].filter((q) => q !== this && !q.byHand && q.state !== 'held'));
      if (o && this.meet(o, pick(SOCIALS).id, true)) return;
    }
    const list = [];
    for (const it of S.house.items) for (const u of ITEMS[it.t].use || []) {
      const gain = ACTS[u].gain[want]; if (!gain || gain < 1 || ACTS[u].outfit || (u === 'nap' && night)) continue;
      const far = Math.hypot(it.x - this.d.x, it.z - this.d.z) + Math.abs(it.l - this.d.l) * 8;
      list.push([gain * rnd(0.4, 1.6) - far * 0.06 - (this.last === it.id ? 2 : 0) + (night && u === 'sleep' ? 4 : 0), it, u]);
    }
    list.sort((a, b) => b[0] - a[0]);
    for (const [, it, u] of list.slice(0, 4)) if (this.useItem(it, u, { auto: true })) { this.last = it.id; return; }
    if (list.length === 0) this.m.say(NEED_ICON[want] || '💭');
  }
  frame(dt) { this.turn(dt); this.m.animate(dt, this.state === 'held' ? 'held' : this.pose, this.opts); this.m.group.visible = Math.floor(this.m.group.position.y / H + 0.02) <= view.floor; }
}

export function bond(a, b, v) {
  const f = clamp((a.d.friends[b.d.id] || 10) + v, 0, 100);
  a.d.friends[b.d.id] = b.d.friends[a.d.id] = f;
}

/* ---------- Pets ---------- */
export class PetActor extends Actor {
  constructor(d) { super(d, new Pet(d)); this.speed = 1.9; this.wait = rnd(1, 5); this.pose = 'stand'; this.state = 'idle'; }
  get name() { return this.d.name; }
  cheer() { this.path = []; this.state = 'joy'; this.wait = 3; this.pose = 'joy'; const g = this.m.group.position; puff('heart', g.x, g.y + 0.6, g.z, 5); this.m.say('💗'); sfx('heart'); }
  update(dt) {
    if (this.state === 'held') return;
    if (this.state === 'walk') { this.pose = 'walk'; if (this.walk(dt)) { this.state = 'idle'; const bed = this.bed && itemById(this.bed); this.pose = 'stand'; this.wait = rnd(2, 6); if (bed) { this.hopTo(bed); this.pose = 'nap'; this.wait = rnd(14, 26); this.m.say('💤'); } this.bed = null; } return; }
    this.wait -= dt; if (this.wait > 0) return;
    const r = Math.random(); this.state = 'idle';
    if (r < 0.2) { this.pose = 'nap'; this.wait = rnd(8, 16); this.m.say('💤'); return; }
    const beds = S.house.items.filter((i) => i.t === 'petbed');
    if (r < 0.38 && beds.length) { const b = pick(beds), p = findPath(this.pos, frontOf(b, 0.3)); if (p) { this.path = p; this.bed = b.id; this.state = 'walk'; return; } }
    const pal = r < 0.6 && dolls.size ? pick([...dolls.values()]).pos : this.pos, to = randomSpot(pal.l, pal.x, pal.z, 3), p = to && findPath(this.pos, to);
    this.pose = 'stand'; this.wait = 3; if (p) { this.path = p; this.state = 'walk'; }
  }
  hopTo(b) { this.d.x = b.x; this.d.z = b.z; this.sync(); this.m.group.position.y += 0.08; }
  frame(dt) { this.turn(dt); this.m.animate(dt, this.state === 'held' ? 'walk' : this.pose); this.m.group.visible = Math.floor(this.m.group.position.y / H + 0.02) <= view.floor; }
}

/* ---------- Running the household ---------- */
export function rebuildActors() {
  for (const a of [...dolls.values(), ...pets.values()]) a.m.dispose();
  dolls.clear(); pets.clear(); taken.clear(); sim.selected = null; navDirty = true;
  S.house.dolls.forEach((d) => dolls.set(d.id, new DollActor(d)));
  S.house.pets.forEach((d) => pets.set(d.id, new PetActor(d)));
  sim.selected = dolls.values().next().value || null;
}
export function addDoll(d) { const a = new DollActor(d); dolls.set(d.id, a); return a; }
export function addPet(d) { const a = new PetActor(d); pets.set(d.id, a); return a; }
export function removeActor(a) {
  a.stop?.(); a.m.dispose(); dolls.delete(a.d.id); pets.delete(a.d.id);
  S.house.dolls = S.house.dolls.filter((d) => d !== a.d); S.house.pets = S.house.pets.filter((d) => d !== a.d);
  for (const d of S.house.dolls) delete d.friends[a.d.id];
  if (sim.selected === a) sim.selected = dolls.values().next().value || null;
}

// After building, make sure nobody is stuck in a wall, a sofa or thin air.
export function settleActors(changed = null) {
  if (navDirty) { rebuildNav(); navDirty = false; }
  for (const a of [...dolls.values(), ...pets.values()]) {
    if (a.state === 'held') continue;
    const it = a.job?.host;
    if (it && changed === it) a.stop();
    if (a.state === 'act' && a.job?.spot && itemById(it)) continue;
    if (a.state === 'act' || a.path.length) { if (changed === null) { if (a.stop) a.stop(); else { a.path = []; a.state = 'idle'; } } else continue; }
    place(a, a.d.l, a.d.x, a.d.z);
  }
}
export function place(a, l, x, z) {
  while (l > 0 && !cellAt(l, colOf(x))) l--;
  const inStuff = S.house.items.some((i) => i.l === l && ITEMS[i.t].kind === 'floor' && (() => { const r = rectOf(i); return x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1; })())
    || stairRects(l).some((r) => x > r.x0 && x < r.x1 && z < r.z1);
  if (inStuff) for (const [ox, oz] of [[0, 0.5], [0, 1], [0.7, 0], [-0.7, 0], [0, 1.6], [1.4, 0], [-1.4, 0], [0, -1]]) {
    const n = { x: x + ox, z: z + oz };
    if (regionOf(l, n.x, n.z) === regionOf(l, x, z) && nearestOpen(l, n.x, n.z, 0.36) >= 0) { x = n.x; z = n.z; break; }
  }
  a.d.l = l; a.d.x = x; a.d.z = z; a.sync();
}

export function stepSim(dt) {
  if (navDirty) { rebuildNav(); navDirty = false; }
  const n = Math.max(1, Math.ceil((dt * sim.speed) / 0.05)), h = (dt * sim.speed) / n;
  for (let i = 0; i < n && sim.speed; i++) {
    S.house.time += h; if (S.house.time >= 1440) { S.house.time -= 1440; S.house.day++; }
    for (const a of dolls.values()) a.update(h);
    for (const a of pets.values()) a.update(h);
  }
  const f = sim.speed ? dt * Math.min(2, sim.speed) : 0;
  for (const a of dolls.values()) a.frame(a.state === 'held' ? dt : f);
  for (const a of pets.values()) a.frame(a.state === 'held' ? dt : f);
  stepFx(f);
}
