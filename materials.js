/* KAGE: REBIRTH — matériaux dans le monde
   Des lueurs posées dans les vallées, des éclats lâchés par les ennemis (10 %)
   et les achats chez Gonbei alimentent la forge. Un matériau ramassé reste
   ramassé : la liste des prises est sauvegardée. */
import * as THREE from 'three';
import { G, notify } from './game.js?v=20261221';
import { terrainH, inWater } from './world.js?v=20261221';
import { REGIONS } from './regions.js?v=20261221';
import { MATS, MAT_IDS, addMat } from './forge.js?v=20261221';
import { ST } from './story.js?v=20261221';

const picks = [];
let built = false;

const VILLAGE_SPOTS = [[0, -30], [-15, -14], [13, 5], [-7, 21], [19, -7], [-21, 11]];

function matAt(i) { return MAT_IDS[i % MAT_IDS.length]; }

function glowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function buildMaterials(scene, taken) {
  if (built) return; built = true;
  const tex = glowTex();
  const geo = new THREE.OctahedronGeometry(0.19, 0);
  const spots = [];
  VILLAGE_SPOTS.forEach(([x, z], i) => spots.push({ x, z, id: matAt(i), key: 'vil' + i }));
  REGIONS.forEach((r, ri) => {
    for (let k = 0; k < 3; k++) {
      const a = (ri * 1.7 + k * 2.1);
      const d = r.r * (0.55 + 0.12 * k);
      spots.push({ x: r.x + Math.cos(a) * d, z: r.z + Math.sin(a) * d, id: matAt(ri * 3 + k + 2), key: r.id + ':' + k });
    }
  });
  for (const s of spots) {
    if (taken[s.key]) continue;
    if (inWater(s.x, s.z) !== null) continue;
    spawnPickup(scene, tex, geo, s.x, s.z, s.id, s.key);
  }
}

function spawnPickup(scene, tex, geo, x, z, id, key) {
  const m = MATS[id]; if (!m) return null;
  const y = terrainH(x, z) + 0.85;
  const mat = new THREE.MeshStandardMaterial({ color: m.color, emissive: new THREE.Color(m.color), emissiveIntensity: 1.6, roughness: 0.3, metalness: 0.2 });
  const mesh = new THREE.Mesh(geo, mat); mesh.position.set(x, y, z); scene.add(mesh);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: m.color, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  spr.scale.setScalar(1.5); spr.position.copy(mesh.position); scene.add(spr);
  const p = { mesh, spr, x, z, y, id, key, t: Math.random() * 6, taken: false };
  picks.push(p); return p;
}

export function dropMaterial(pos, id) {
  if (!pos) return;
  const p = spawnPickup(G.scene, glowTex(), new THREE.OctahedronGeometry(0.19, 0), pos.x, pos.z, id || matAt(Math.floor(Math.random() * 8)), null);
  if (p) { p.life = 45; p.y = pos.y + 0.8; p.mesh.position.y = p.y; p.spr.position.y = p.y; }
}

export function updateMaterials(dt) {
  const pl = G.pl; if (!pl || !picks.length) return;
  for (let i = picks.length - 1; i >= 0; i--) {
    const p = picks[i]; if (p.taken) continue;
    p.t += dt;
    p.mesh.rotation.y += dt * 1.1;
    const bob = Math.sin(p.t * 2.1) * 0.09;
    p.mesh.position.y = p.y + bob; p.spr.position.y = p.mesh.position.y;
    if (p.life !== undefined) { p.life -= dt; if (p.life <= 0) { p.mesh.parent && p.mesh.parent.remove(p.mesh); p.spr.parent && p.spr.parent.remove(p.spr); picks.splice(i, 1); continue; } }
    if (G.mode !== 'play') continue;
    const d = Math.hypot(pl.pos.x - p.x, pl.pos.z - p.z);
    if (d < 2.1 && Math.abs(pl.pos.y - p.y) < 3) {
      p.taken = true;
      addMat(pl, p.id, 1);
      if (p.key) { ST.matsTaken = ST.matsTaken || {}; ST.matsTaken[p.key] = true; }
      notify('Matériau · ' + MATS[p.id].name + ' (' + MATS[p.id].text + ')', 'gold');
      p.mesh.parent && p.mesh.parent.remove(p.mesh); p.spr.parent && p.spr.parent.remove(p.spr);
      picks.splice(i, 1);
    }
  }
}

/* Au chargement d'une partie : les lueurs déjà ramassées disparaissent. */
export function syncMaterials() {
  const taken = (ST && ST.matsTaken) || {};
  for (let i = picks.length - 1; i >= 0; i--) {
    const p = picks[i];
    if (!p.key || !taken[p.key]) continue;
    p.mesh.parent && p.mesh.parent.remove(p.mesh); p.spr.parent && p.spr.parent.remove(p.spr);
    picks.splice(i, 1);
  }
}

/* 10 % des ennemis lâchent un éclat. */
export function initMaterials() {
  G.on('loaded', () => syncMaterials());
  G.on('enemyDown', (e) => {
    if (!e || !e.pos) return;
    if (Math.random() > 0.10) return;
    dropMaterial(e.pos, matAt(Math.floor(Math.random() * 8)));
  });
}
