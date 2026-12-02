/* KAGE: REBIRTH — moteur de cinématiques.
 *
 * Une cinématique est une donnée (data/cinematics.js) : une durée, des clés de
 * caméra, des événements datés, des sous-titres. Le moteur ne connaît aucun
 * personnage : il joue la timeline et rien d'autre.
 *
 * Schéma d'une cinématique :
 *   {
 *     title, duration,
 *     cast: [{ id, at: [x, z], face }],
 *     cam:  [{ t, pos: [x,y,z], look: [x,y,z], fov }],
 *     events: [{ t, ... }],          // voir plus bas
 *     subs: [{ t, dur, text }],
 *   }
 *
 * Événements :
 *   { do:'act',  id, act:'walk'|'run'|'idle', to:[x,z], speed }
 *   { do:'clip', id, name, once, speed, dur }        force un clip du GLB
 *   { do:'look', id, at:[x,y,z]|null }
 *   { do:'lift', id, y, dur }                       décolle les pieds du sol
 *   { do:'hide', id, on }
 *   { do:'place', id, at:[x,z], face }
 *   { do:'face', id, angle }
 *   { do:'fade', to:0|1, dur, color }
 *   { do:'flash', color, dur }
 *   { do:'slow', scale, dur }
 *   { do:'shake', amp, dur }
 *   { do:'fx', kind, at:[x,y,z], n, color, dur, r, snd }
 *   { do:'weather', kind:'rain'|'snow'|'petals', dur, color }
 *   { do:'line', at, color, dur }                    ligne de lumière à l'écran
 *   { do:'snd', name }
 *   { do:'end' }
 *
 * Rien ne bloque jamais : update() est enveloppé, une erreur arrête la scène
 * proprement et rend la main (onEnd(true)).
 */
import * as THREE from 'three';
import { Actor } from './actor.js?v=20261221';
import { lookOf } from './data/characters.js?v=20261221';
import { CINEMATICS } from './data/cinematics.js?v=20261221';
import { clamp, lerp, dampAngle } from './util.js?v=20261221';
import { audioInit, music, S } from './audio.js?v=20261221';

const V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const ease = (u) => u * u * (3 - 2 * u);

function sprite() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class Cinema {
  constructor({ scene, camera, ui }) {
    this.scene = scene; this.camera = camera; this.ui = ui;
    this.cast = new Map(); this.state = new Map();
    this.playing = false; this.paused = false;
    this.id = null; this.data = null; this.t = 0; this.slow = 1; this._slowUntil = 0;
    this.fade = 1; this._fade = null; this.flash = 0; this.shakeAmp = 0;
    this.onEnd = null; this._ei = 0; this._sub = null;
    this._buildDom(); this._buildFx();
  }

  /* ---------------------------------------------------------------- DOM */
  _buildDom() {
    const ui = this.ui;
    ui.innerHTML = `
      <div class="cine-bars"><i></i><i></i></div>
      <div class="cine-sub"></div>
      <div class="cine-fade"></div>
      <div class="cine-flash"></div>
      <button class="cine-skip" type="button">PASSER <span>Échap</span></button>
      <div class="cine-title"></div>`;
    this.$bars = ui.querySelector('.cine-bars');
    this.$sub = ui.querySelector('.cine-sub');
    this.$fade = ui.querySelector('.cine-fade');
    this.$flash = ui.querySelector('.cine-flash');
    this.$title = ui.querySelector('.cine-title');
    ui.querySelector('.cine-skip').addEventListener('click', () => this.skip());
    this._onKey = (e) => { if (this.playing && (e.key === 'Escape' || e.key === 'Enter')) this.skip(); };
    addEventListener('keydown', this._onKey);
    this.$fade.style.opacity = '1';
  }

  _buildFx() {
    const N = 700;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    this.pg = g;
    this.points = new THREE.Points(g, new THREE.PointsMaterial({
      size: 0.22, map: sprite(), vertexColors: true, transparent: true,
      depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    this.points.frustumCulled = false; this.scene.add(this.points);
    this.parts = []; for (let i = 0; i < N; i++) this.parts.push({ life: 0, max: 1, p: new THREE.Vector3(), v: new THREE.Vector3(), c: new THREE.Color(), g: 2, drag: 0.96 });
    this._pc = 0;

    /* onde de choc au sol */
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 6, 48), new THREE.MeshBasicMaterial({ color: '#ffd34d', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.ring.rotation.x = -Math.PI / 2; this.ring.visible = false; this.scene.add(this.ring);
    this.ringT = 0; this.ringR = 6; this.ringDur = 0.7;

    /* éclair : ruban (une ligne WebGL fait 1 px, illisible en grand) */
    this.bolt = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#fff6c9', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    this.bolt.frustumCulled = false; this.bolt.visible = false; this.scene.add(this.bolt);
    this.boltT = 0;

    /* ligne de lumière à l'écran (coupe silencieuse) */
    this.line = new THREE.Mesh(new THREE.PlaneGeometry(9, 0.035), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false }));
    this.line.position.set(0, 0.02, -2); this.line.renderOrder = 999; this.camera.add(this.line);
    this.lineT = 0;

    this.weather = null;
  }

  /* ------------------------------------------------------------- casting */
  async load(id) {
    const data = CINEMATICS[id];
    if (!data) throw new Error('cinématique inconnue : ' + id);
    this.clear();
    this.id = id; this.data = JSON.parse(JSON.stringify(data));
    for (const c of this.data.cast || []) {
      const a = new Actor(this.scene, Object.assign({}, lookOf(c.id), { profile: c.id }));
      const at = c.at || [0, 0];
      a.root.position.set(at[0], 0, at[1]);
      a.root.rotation.y = c.face === undefined ? 0 : c.face;
      if (a.body) a.body.visible = false;
      a.lookAt = null;
      this.cast.set(c.id, a);
      this.state.set(c.id, { speed: 0, action: null, target: null, face: c.face === undefined ? 0 : c.face, free: null, freeUntil: 0, hidden: false, move: null, lift: null });
    }
    /* On attend le GLB : jamais de mannequin de secours à l'écran. */
    await Promise.all([...this.cast.values()].map((a) => new Promise((res) => {
      let n = 0; const tick = () => { if (a.modelId || n++ > 300) res(); else requestAnimationFrame(tick); }; tick();
    })));
    return this.data;
  }

  play(id, { onEnd, music: track } = {}) {
    this.onEnd = onEnd || null;
    this.t = 0; this._ei = 0; this.slow = 1; this._slowUntil = 0;
    this.fade = 1; this._fade = null; this.flash = 0; this.shakeAmp = 0;
    this.playing = true; this.paused = false;
    this.$bars.classList.add('on');
    this.$title.classList.remove('on');
    this.$sub.classList.remove('on');
    for (const [cid, a] of this.cast) {
      const c = (this.data.cast || []).find((k) => k.id === cid) || {};
      const at = c.at || [0, 0];
      a.root.visible = true; a.root.position.set(at[0], 0, at[1]);
      a.root.rotation.y = c.face === undefined ? 0 : c.face;
      const s = this.state.get(cid);
      Object.assign(s, { speed: 0, action: null, target: null, face: a.root.rotation.y, free: null, freeUntil: 0, hidden: false, move: null, lift: null });
      a.root.position.y = 0;
    }
    try { audioInit(); } catch (e) { /* pas de son : on continue */ }
    if (track) { try { music(track); } catch (e) { /* idem */ } }
    return this;
  }

  /* --------------------------------------------------------------- temps */
  update(dt) {
    if (!this.playing || this.paused) return;
    try { this._step(dt); } catch (err) {
      console.warn('[cinéma] erreur, scène interrompue :', err);
      this.finish(true);
    }
  }

  _step(rawDt) {
    const d = this.data;
    let dt = Math.min(0.05, rawDt);
    if (this._slowUntil && this.t >= this._slowUntil) { this.slow = 1; this._slowUntil = 0; }
    dt *= this.slow;
    this.t += dt;
    const t = this.t;

    /* événements dans l'ordre */
    const ev = d.events || [];
    while (this._ei < ev.length && ev[this._ei].t <= t) this._event(ev[this._ei++], dt);

    /* caméra */
    this._camera(t);

    /* comédiens */
    for (const [cid, a] of this.cast) {
      const s = this.state.get(cid);
      if (s.hidden) { a.root.visible = false; continue; }
      a.root.visible = true;
      if (s.free && t < s.freeUntil) { a.mixer.update(dt); continue; }
      if (s.free && t >= s.freeUntil) s.free = null;

      if (s.move) {
        const m = s.move, k = clamp((t - m.t0) / Math.max(0.05, m.dur), 0, 1), u = ease(k);
        a.root.position.x = lerp(m.from.x, m.to.x, u);
        a.root.position.z = lerp(m.from.z, m.to.z, u);
        s.speed = m.speed || 4;
        if (m.face !== undefined) s.face = m.face;
        if (k >= 1) s.move = null;
      } else if (s.target) {
        const dx = s.target.x - a.root.position.x, dz = s.target.z - a.root.position.z;
        const dist = Math.hypot(dx, dz), sp = s.walkSpeed || 1.35;
        if (dist > 0.06) {
          const step = Math.min(dist, sp * dt);
          a.root.position.x += (dx / dist) * step; a.root.position.z += (dz / dist) * step;
          s.speed = sp; s.face = Math.atan2(dx, dz);
        } else { s.target = null; s.speed = 0; }
      } else s.speed = 0;

      /* Décollage (Wasureru, esprits) : le socle reste au sol, le corps monte. */
      if (s.lift) {
        const k = clamp((t - s.lift.t0) / Math.max(0.05, s.lift.dur), 0, 1);
        a.root.position.y = lerp(s.lift.from, s.lift.to, ease(k));
        if (k >= 1) s.lift = null;
      }

      a.root.rotation.y = dampAngle(a.root.rotation.y, s.face, 7, dt);
      if (s.action) {
        s.action.t += dt;
        const dur = MOVES_DUR[s.action.move] || 0.6;
        if (s.action.t >= dur) s.action = null;
      }
      a.animate(dt, { speed: s.speed, stance: 'free', action: s.action, downT: 0, dead: false });
    }

    this._fx(dt);
    this._overlay(t, dt);

    if (t >= (d.duration || 10)) this.finish(false);
  }

  _camera(t) {
    const keys = this.data.cam || [];
    if (!keys.length) return;
    let i = 0; while (i < keys.length - 1 && keys[i + 1].t <= t) i++;
    const A = keys[i], B = keys[Math.min(i + 1, keys.length - 1)];
    const span = Math.max(0.001, B.t - A.t);
    const u = ease(clamp((t - A.t) / span, 0, 1));
    const pos = V3(A.pos).lerp(V3(B.pos), B === A ? 0 : u);
    const look = V3(A.look).lerp(V3(B.look), B === A ? 0 : u);
    const fov = lerp(A.fov || 38, B.fov || 38, u);

    /* respiration de caméra : jamais parfaitement fixe */
    const b = Math.sin(t * 1.7) * 0.006 + Math.sin(t * 0.63) * 0.004;
    pos.y += b;
    if (this.shakeAmp > 0.0001) {
      const s = this.shakeAmp;
      pos.x += (Math.random() - 0.5) * s; pos.y += (Math.random() - 0.5) * s; pos.z += (Math.random() - 0.5) * s * 0.5;
      this.shakeAmp = Math.max(0, this.shakeAmp - 2.6 * (1 / 60));
    }
    this.camera.position.copy(pos);
    this.camera.lookAt(look);
    if (Math.abs(this.camera.fov - fov) > 0.01) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
  }

  _event(e, dt) {
    const a = e.id ? this.cast.get(e.id) : null, s = e.id ? this.state.get(e.id) : null;
    switch (e.do) {
      case 'act':
        if (!a) return;
        if (e.act === 'walk' || e.act === 'run') {
          s.walkSpeed = e.speed || (e.act === 'run' ? 4.2 : 1.35);
          s.target = e.to ? { x: e.to[0], z: e.to[1] } : null;
          if (e.face !== undefined) s.face = e.face;
        } else if (e.act === 'attack') {
          s.action = { move: e.move || 'l2', t: 0 }; s.speed = 0; s.target = null;
          if (e.face !== undefined) s.face = e.face;
          if (a.lookAt && e.face !== undefined) a.lookAt = null;
        } else { s.speed = 0; s.target = null; if (e.face !== undefined) s.face = e.face; }
        break;
      case 'clip':
        if (!a) return;
        a.play(e.name, { once: !!e.once, speed: e.speed || 1, fade: e.fade === undefined ? 0.15 : e.fade, restart: true });
        s.free = { name: e.name }; s.freeUntil = this.t + (e.dur || (a.clips && a.clips[e.name] ? a.clips[e.name].duration : 1));
        s.speed = 0; s.target = null;
        break;
      case 'look':
        if (a) a.lookAt = e.at ? V3(e.at) : null;
        break;
      case 'lift':
        if (a) s.lift = { from: a.root.position.y, to: e.y === undefined ? 0.3 : e.y, t0: this.t, dur: e.dur || 1.2 };
        break;
      case 'hide':
        if (s) { s.hidden = !!e.on; a.root.visible = !e.on; }
        break;
      case 'place':
        if (a) { a.root.position.set(e.at[0], 0, e.at[1]); if (e.face !== undefined) { s.face = e.face; a.root.rotation.y = e.face; } s.target = null; }
        break;
      case 'face':
        if (s) { s.face = e.angle === 'cam' ? Math.atan2(this.camera.position.x - a.root.position.x, this.camera.position.z - a.root.position.z) : e.angle; }
        break;
      case 'move':
        if (s) s.move = { from: { x: a.root.position.x, z: a.root.position.z }, to: { x: e.to[0], z: e.to[1] }, t0: this.t, dur: e.dur || 0.4, speed: e.speed || 5, face: e.face };
        break;
      case 'fade': this._fade = { from: this.fade, to: e.to, t: 0, dur: e.dur || 0.6, color: e.color }; break;
      case 'flash':
        this.flash = 1; this.$flash.style.background = e.color || '#ffffff';
        this._flashDur = e.dur || 0.18;
        break;
      case 'slow': this.slow = e.scale; this._slowUntil = this.t + (e.dur || 1); break;
      case 'shake': this.shakeAmp = Math.max(this.shakeAmp, e.amp || 0.12); break;
      case 'snd': try { if (S && typeof S[e.name] === 'function') S[e.name](e.p || 1); } catch (err) { /* silencieux */ } break;
      case 'line':
        this.line.material.color.set(e.color || '#ffffff');
        this.line.material.opacity = 1; this.lineT = (e.dur || 0.3);
        if (e.at) this.line.position.set(0, e.at[1] - 1.05, -2);
        break;
      case 'fx': this._burst(e); break;
      case 'weather': this.weather = e.dur > 0 ? { kind: e.kind, until: this.t + e.dur, color: e.color, rate: e.rate || 90 } : null; break;
      case 'end': this.finish(false); break;
      default: break;
    }
  }

  /* ----------------------------------------------------------------- FX */
  _spawn(p, vx, vy, vz, color, life, grav, drag) {
    const q = this.parts[this._pc = (this._pc + 1) % this.parts.length];
    q.life = q.max = life; q.p.copy(p); q.v.set(vx, vy, vz); q.c.set(color); q.g = grav; q.drag = drag;
  }

  _burst(e) {
    const p = e.at ? V3(e.at) : new THREE.Vector3(0, 0.2, 0);
    const n = e.n || 20, col = e.color || '#d8c8a8';
    if (e.kind === 'bolt') {
      const pts = []; let x = p.x, z = p.z, y = 22;
      pts.push(new THREE.Vector3(x + (Math.random() - 0.5) * 2, y, z));
      while (y > 0.4) {
        y -= 1.4 + Math.random() * 1.2;
        x = lerp(x, p.x, 0.55) + (Math.random() - 0.5) * 1.1;
        z = lerp(z, p.z, 0.55) + (Math.random() - 0.5) * 1.1;
        pts.push(new THREE.Vector3(x, Math.max(0.2, y), z));
      }
      /* ruban large, orienté face caméra */
      const w = e.width || 0.014, camDir = new THREE.Vector3(); this.camera.getWorldDirection(camDir);
      const vert = [], ind = [], dir = new THREE.Vector3(), side = new THREE.Vector3();
      for (let i = 0; i < pts.length; i++) {
        dir.subVectors(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize();
        side.crossVectors(dir, camDir).normalize().multiplyScalar(w);
        vert.push(pts[i].x - side.x, pts[i].y - side.y, pts[i].z - side.z,
                  pts[i].x + side.x, pts[i].y + side.y, pts[i].z + side.z);
        if (i) { const k = (i - 1) * 2; ind.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      }
      this.bolt.geometry.dispose();
      this.bolt.geometry = new THREE.BufferGeometry();
      this.bolt.geometry.setAttribute('position', new THREE.Float32BufferAttribute(vert, 3));
      this.bolt.geometry.setIndex(ind);
      this.bolt.material.color.set(e.color || '#fff6c9');
      this.bolt.material.opacity = 1; this.bolt.visible = true; this.boltT = e.dur || 0.18;
      this.flash = 0.7; this.$flash.style.background = e.color || '#fff6c9'; this._flashDur = 0.13;
      this.shakeAmp = Math.max(this.shakeAmp, e.amp || 0.4);
      if (e.snd !== null) { try { S.hit(1.5); S.clang(true); } catch (err) { /* */ } }
      for (let i = 0; i < (e.n || 26); i++) this._spawn(p.clone().setY(0.2), (Math.random() - 0.5) * 6, 1 + Math.random() * 4, (Math.random() - 0.5) * 6, col, 0.5 + Math.random() * 0.5, 7, 0.92);
      return;
    }
    if (e.kind === 'ring') {
      this.ring.material.color.set(e.color || '#ffd34d'); this.ring.material.opacity = 0.9;
      this.ring.position.set(p.x, 0.04, p.z); this.ring.visible = true;
      this.ringT = 0; this.ringR = e.r || 7; this.ringDur = e.dur || 0.7;
      return;
    }
    if (e.kind === 'mist') {
      for (let i = 0; i < (e.n || 60); i++) {
        const a = Math.random() * Math.PI * 2, r = Math.random() * (e.r || 1.2);
        this._spawn(new THREE.Vector3(p.x + Math.cos(a) * r, p.y + 0.1, p.z + Math.sin(a) * r),
          (Math.random() - 0.5) * 0.4, 0.1 + Math.random() * 0.25, (Math.random() - 0.5) * 0.4, e.color || '#d6e2e8', 2 + Math.random() * 1.4, -0.05, 0.98);
      }
      return;
    }
    const k = e.kind;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = k === 'sparks' ? 2 + Math.random() * 6 : 0.3 + Math.random() * 1.2;
      if (k === 'sparks') this._spawn(p, Math.cos(a) * sp, 1 + Math.random() * 4, Math.sin(a) * sp, col, 0.25 + Math.random() * 0.4, 9, 0.9);
      else if (k === 'embers') this._spawn(p.clone().setY(Math.random() * 0.4), (Math.random() - 0.5) * 0.6, 0.6 + Math.random() * 1.4, (Math.random() - 0.5) * 0.6, col, 1 + Math.random() * 1.4, -0.4, 0.98);
      else this._spawn(p, Math.cos(a) * sp, 0.25 + Math.random() * 0.9, Math.sin(a) * sp, col, 0.6 + Math.random() * 0.7, 1.3, 0.93);
    }
    if (e.snd) { try { S[e.snd] && S[e.snd](1); } catch (err) { /* */ } }
  }

  _fx(dt) {
    /* météo */
    if (this.weather) {
      if (this.t > this.weather.until) this.weather = null;
      else {
        const w = this.weather, c = this.camera.position;
        const n = Math.round(w.rate * dt) + (Math.random() < (w.rate * dt) % 1 ? 1 : 0);
        for (let i = 0; i < n; i++) {
          const x = c.x + (Math.random() - 0.5) * 16, z = c.z + (Math.random() - 0.5) * 16;
          if (w.kind === 'snow') this._spawn(new THREE.Vector3(x, 7 + Math.random() * 3, z), (Math.random() - 0.5) * 0.4, -0.7 - Math.random() * 0.5, (Math.random() - 0.5) * 0.4, w.color || '#eaf2f6', 6, 0.05, 1);
          else if (w.kind === 'petals') this._spawn(new THREE.Vector3(x, 5 + Math.random() * 3, z), 0.4 + Math.random() * 0.4, -0.5 - Math.random() * 0.3, (Math.random() - 0.5) * 0.5, w.color || '#f0b6c4', 6, 0.02, 1);
          else this._spawn(new THREE.Vector3(x, 7 + Math.random() * 3, z), 0, -9 - Math.random() * 4, 0, w.color || '#9fb4c8', 0.7, 0, 1);
        }
      }
    }

    const pos = this.pg.attributes.position.array, col = this.pg.attributes.color.array;
    for (let i = 0; i < this.parts.length; i++) {
      const q = this.parts[i];
      if (q.life > 0) {
        q.life -= dt; q.v.y -= q.g * dt; q.v.multiplyScalar(q.drag); q.p.addScaledVector(q.v, dt);
        if (q.p.y < 0.01) { q.p.y = 0.01; q.v.y = 0; q.v.x *= 0.8; q.v.z *= 0.8; }
      }
      const a = Math.max(0, q.life / q.max);
      pos[i * 3] = q.p.x; pos[i * 3 + 1] = q.p.y; pos[i * 3 + 2] = q.p.z;
      col[i * 3] = q.c.r * a; col[i * 3 + 1] = q.c.g * a; col[i * 3 + 2] = q.c.b * a;
    }
    this.pg.attributes.position.needsUpdate = true; this.pg.attributes.color.needsUpdate = true;

    if (this.ring.visible) {
      this.ringT += dt;
      const u = clamp(this.ringT / this.ringDur, 0, 1);
      this.ring.scale.setScalar(0.3 + this.ringR * u);
      this.ring.material.opacity = 0.9 * (1 - u);
      if (u >= 1) this.ring.visible = false;
    }
    if (this.bolt.visible) { this.boltT -= dt; this.bolt.material.opacity = Math.max(0, this.boltT / 0.18); if (this.boltT <= 0) this.bolt.visible = false; }
    if (this.line.material.opacity > 0) { this.lineT -= dt; this.line.material.opacity = Math.max(0, this.lineT / 0.3); }
    if (this.flash > 0) { this.flash = Math.max(0, this.flash - dt / (this._flashDur || 0.2)); }
  }

  _overlay(t, dt) {
    /* fondu */
    if (this._fade) {
      const f = this._fade; f.t += dt;
      const u = clamp(f.t / f.dur, 0, 1);
      this.fade = lerp(f.from, f.to, ease(u));
      if (f.color) this.$fade.style.background = f.color;
      if (u >= 1) this._fade = null;
    }
    this.$fade.style.opacity = String(this.fade);
    this.$flash.style.opacity = String(this.flash * 0.32);

    /* sous-titres */
    const subs = this.data.subs || [];
    let cur = null;
    for (const s of subs) if (t >= s.t && t < s.t + (s.dur || 3.2)) cur = s;
    if (cur !== this._sub) {
      this._sub = cur;
      if (cur) { this.$sub.textContent = cur.text; this.$sub.classList.add('on'); }
      else this.$sub.classList.remove('on');
      if (cur && cur.speaker) this.$sub.dataset.who = cur.speaker; else delete this.$sub.dataset.who;
    }
  }

  /* -------------------------------------------------------------- sortie */
  finish(aborted) {
    if (!this.playing) return;
    this.playing = false;
    this.weather = null;
    this.$bars.classList.remove('on');
    this.$sub.classList.remove('on');
    this.line.material.opacity = 0;
    this.$fade.style.opacity = '1';
    if (this.data && this.data.title) {
      this.$title.textContent = this.data.title;
      this.$title.classList.add('on');
      clearTimeout(this._titleT);
      this._titleT = setTimeout(() => this.$title.classList.remove('on'), 2600);
    }
    try { music('jour'); } catch (e) { /* */ }
    const cb = this.onEnd; this.onEnd = null;
    if (cb) cb(!!aborted);
  }

  skip() { if (this.playing) this.finish(false); }

  clear() {
    for (const a of this.cast.values()) { try { if (a.lookAt) a.lookAt = null; a.dispose(); } catch (e) { /* */ } }
    this.cast.clear(); this.state.clear();
    this.playing = false; this.data = null; this.id = null;
  }

  dispose() { this.clear(); removeEventListener('keydown', this._onKey); }
}

/* Durées des coups joués par le moteur : celle du jeu, pas celle du clip. */
const MOVES_DUR = { l1: 0.42, l2: 0.44, l3: 0.58, l4: 0.62, l5: 0.72, heavy: 0.95, special: 0.9, e1: 0.75, e2: 1.05 };

export { CINEMATICS };
