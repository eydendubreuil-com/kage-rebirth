/* KAGE: REBIRTH — points de vue
   Trois par région. Sora s'assoit, la caméra fait un panoramique de huit
   secondes, le nom du lieu s'écrit en calligraphie et entre dans le carnet. */
import * as THREE from 'three';
import { G, notify, ring, sparks } from './game.js?v=20261221';
import { ST } from './story.js?v=20261221';
import { REGIONS } from './regions.js?v=20261221';
import { terrainH, groundAt } from './world.js?v=20261221';
import { card } from './ui.js?v=20261221';

export const VIEW_TIME = 8;
let active = null;
const marquee = [];

export function buildViewpoints(scene, W) {
  const mat = new THREE.MeshStandardMaterial({ color: '#8d8880', roughness: 0.92 });
  const glowMat = new THREE.MeshStandardMaterial({ color: '#c9a45c', emissive: new THREE.Color('#c9a45c'), emissiveIntensity: 1.2, roughness: 0.5 });
  const NAMES = ['Belvédère', 'Crête du vent', 'Vue du soir'];
  REGIONS.forEach((r, ri) => {
    for (let i = 0; i < 3; i++) {
      const a = ri * 0.9 + i * 2.1 + 0.4;
      const d = r.r * (0.58 + i * 0.1);
      const x = r.x + Math.cos(a) * d, z = r.z + Math.sin(a) * d;
      const y = terrainH(x, z);
      const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.28, 10), mat);
      seat.position.set(x, y + 0.14, z); seat.receiveShadow = true; scene.add(seat);
      const lamp = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), glowMat);
      lamp.position.set(x + 0.9, y + 0.9, z); scene.add(lamp); marquee.push(lamp);
      const key = r.id + ':' + i;
      const name = (r.name.split(' ')[0] || r.name) + ' · ' + NAMES[i];
      const it = {
        id: 'view_' + key, kind: 'view', x, z, y: y + 0.8, key, name, seat,
        label: ST.views[key] ? 'Se rasseoir (' + name + ')' : 'S\'asseoir et contempler — ' + name,
        run: () => startView(it),
      };
      W.interact.push(it);
    }
  });
}

export function startView(v) {
  if (G.mode !== 'play') return;
  const pl = G.pl;
  active = { v, t: 0, cx: pl.pos.x, cz: pl.pos.z, cy: pl.pos.y, a0: Math.atan2(pl.pos.x - v.x, pl.pos.z - v.z) };
  pl.pose = 'sit'; pl.vel.set(0, 0, 0);
  G.mode = 'cutscene';
  if (document.pointerLockElement) document.exitPointerLock();
  card(v.name.split(' · ')[0] || v.name, 'Point de vue');
  ring(new THREE.Vector3(v.x, v.y, v.z), '#e8dcc0', 1.4);
  sparks(new THREE.Vector3(v.x, v.y, v.z), 18, '#e8dcc0', 3);
}

export function updateViewpoints(dt) {
  for (const l of marquee) { l.rotation.y += dt; l.position.y += Math.sin(performance.now() * 0.002) * 0.0006; }
  if (!active) return;
  const pl = G.pl, v = active.v;
  active.t += dt;
  const u = active.t / VIEW_TIME;
  const a = active.a0 + u * Math.PI * 1.15;
  const R0 = 4.6;
  const pos = new THREE.Vector3(v.x + Math.cos(a) * R0, v.y + 2.5 + Math.sin(u * Math.PI) * 0.5, v.z + Math.sin(a) * R0);
  const look = new THREE.Vector3(v.x + Math.cos(a + 0.6) * 10, v.y + 1.2, v.z + Math.sin(a + 0.6) * 10);
  G.camOverride = { pos, look, fov: 52 };
  if (active.t >= VIEW_TIME) endView();
}

function endView() {
  const pl = G.pl, v = active.v;
  active = null;
  pl.pose = null;
  G.camOverride = null; G.mode = 'play';
  card(null);
  ST.views = ST.views || {};
  const first = !ST.views[v.key];
  ST.views[v.key] = v.name;
  G.emit('viewSeen', v);
  if (first) { notify('Point de vue ajouté au carnet · ' + v.name, 'gold'); G.emit('quests'); }
}
