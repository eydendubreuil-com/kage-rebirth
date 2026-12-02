/* KAGE: REBIRTH — vol en cerf-volant
   Débloqué au chapitre huit (sept sceaux). On s'élance d'une falaise : le vent
   porte Sora, A/D pour virer, Espace pour monter, E pour se poser. */
import * as THREE from 'three';
import { G, notify, ring, sparks } from './game.js?v=20261221';
import { ST } from './story.js?v=20261221';
import { REGIONS, sealsCount } from './regions.js?v=20261221';
import { terrainH } from './world.js?v=20261221';

export const KITE = { on: false, t: 0, vy: 0, mesh: null, wasOn: false };

export function kiteUnlocked() { return sealsCount(ST.seals) >= 7 || !!ST.flags.kite; }

export function buildKite(scene, W) {
  /* trois falaises : les points les plus hauts autour de trois vallées */
  const picks = [0, 4, 8].map((ri) => {
    const r = REGIONS[ri];
    let best = null;
    for (let i = 0; i < 24; i++) {
      const a = i * 0.9, d = r.r * 0.75;
      const x = r.x + Math.cos(a) * d, z = r.z + Math.sin(a) * d, y = terrainH(x, z);
      if (!best || y > best.y) best = { x, z, y };
    }
    return best;
  });
  for (const [i, p] of picks.entries()) {
    if (!p) continue;
    const it = {
      id: 'kite_' + i, kind: 'kite', x: p.x, z: p.z, y: p.y + 0.8,
      label: kiteUnlocked() ? 'Déployer le cerf-volant' : 'Cerf-volant — reviens au chapitre huit',
      run: () => startKite(),
    };
    W.interact.push(it);
  }
}

export function startKite() {
  if (!kiteUnlocked()) { notify('Le cerf-volant attend le chapitre huit : sept sceaux au moins.', 'warn'); return false; }
  if (KITE.on) return false;
  const pl = G.pl;
  KITE.on = true; KITE.t = 0; KITE.vy = 2.2;
  pl.vel.set(0, 0, 0); pl.vy = 0; pl.pose = 'air';
  if (!KITE.mesh) {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.9, 0),
      new THREE.MeshStandardMaterial({ color: '#c2392a', emissive: new THREE.Color('#3a0d08'), roughness: 0.6, side: THREE.DoubleSide }));
    m.scale.set(1, 1.6, 0.2); KITE.mesh = m; G.scene.add(m);
  }
  KITE.mesh.visible = true;
  notify('Le vent te prend · A/D pour virer, Espace pour monter, E pour te poser.', 'gold');
  ring(pl.pos.clone().setY(pl.pos.y + 1), '#e8dcc0', 1.4);
  return true;
}

export function updateKite(dt) {
  if (!KITE.on) return;
  const pl = G.pl, k = G.keys;
  KITE.t += dt;
  if (k.KeyA || k.ArrowLeft) pl.yaw += dt * 1.15;
  if (k.KeyD || k.ArrowRight) pl.yaw -= dt * 1.15;
  const spd = 11.5;
  pl.pos.x += Math.sin(pl.yaw) * spd * dt;
  pl.pos.z += Math.cos(pl.yaw) * spd * dt;
  const wantVy = k.Space ? 3.4 : -2.0;
  KITE.vy = KITE.vy + (wantVy - KITE.vy) * Math.min(1, dt * 2.4);
  pl.pos.y += KITE.vy * dt;
  const ground = terrainH(pl.pos.x, pl.pos.z);
  if (pl.pos.y < ground + 0.9) { pl.pos.y = ground + 0.1; land(); return; }
  pl.vy = 0; pl.onGround = false; pl.vel.set(0, 0, 0);
  if (G.taps && G.taps.KeyE) { G.taps.KeyE = false; land(); return; }
  if (KITE.mesh) {
    KITE.mesh.position.set(pl.pos.x - Math.sin(pl.yaw) * 1.6, pl.pos.y + 2.4, pl.pos.z - Math.cos(pl.yaw) * 1.6);
    KITE.mesh.rotation.y = pl.yaw; KITE.mesh.rotation.z = Math.sin(performance.now() * 0.004) * 0.2;
  }
  if (KITE.t > 90) land();
}

function land() {
  KITE.on = false; KITE.vy = 0;
  const pl = G.pl; pl.pose = null; pl.vy = 0;
  if (KITE.mesh) KITE.mesh.visible = false;
  sparks(pl.pos.clone().setY(pl.pos.y + 0.2), 16, '#e8dcc0', 3);
  notify('Tu te poses. Le vent reste au-dessus des falaises.');
}
