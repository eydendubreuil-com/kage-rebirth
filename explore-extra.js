/* KAGE: REBIRTH — coffres scellés et sanctuaires cachés
   Un coffre par technique de dojo à trouver, un sanctuaire par région avec une
   courte énigme d'ordre (trois braises à allumer dans le bon ordre). */
import * as THREE from 'three';
import { G, notify, ring, sparks, hpMaxOf } from './game.js?v=20261221';
import { ST, save } from './story.js?v=20261221';
import { REGIONS } from './regions.js?v=20261221';
import { terrainH } from './world.js?v=20261221';
import { addMat, MATS, MAT_IDS } from './forge.js?v=20261221';
import { S } from './audio.js?v=20261221';

const TECH = {
  sakura: { id: 'sakura', name: 'Le Pas du vent' },
  kage: { id: 'kage', name: 'L\'Ombre portée' },
  yama: { id: 'yama', name: 'La Garde d\'acier' },
  akai: { id: 'akai', name: 'La Danse du feu' },
  mizu: { id: 'mizu', name: 'La Respiration de l\'eau' },
  hisui: { id: 'hisui', name: 'Le Poids du jade' },
  yuki: { id: 'yuki', name: 'Le Souffle d\'hiver' },
  raiden: { id: 'raiden', name: 'La Frappe de l\'orage' },
  tsuki: { id: 'tsuki', name: 'Le Voile de lune' },
  mugen: { id: 'mugen', name: 'Le Vide' },
};
const ORDER = ['sakura', 'kage', 'yama', 'akai', 'mizu', 'hisui', 'yuki', 'raiden', 'tsuki', 'mugen'];

export function buildExplore(scene, W) {
  const chestMat = new THREE.MeshStandardMaterial({ color: '#5a4530', roughness: 0.8 });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#3a3a3e', roughness: 0.5, metalness: 0.5 });
  const sealMat = new THREE.MeshStandardMaterial({ color: '#c9a45c', emissive: new THREE.Color('#8a6a2a'), emissiveIntensity: 0.9, roughness: 0.5 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#77736b', roughness: 0.92 });
  const fireMat = new THREE.MeshStandardMaterial({ color: '#ffb45a', emissive: new THREE.Color('#ff8a3a'), emissiveIntensity: 0.15, roughness: 0.6 });

  REGIONS.forEach((r, ri) => {
    /* --- deux coffres scellés, chacun ouvert par une technique d'un autre dojo --- */
    for (let k = 0; k < 2; k++) {
      const key = r.id + ':' + k;
      if (ST.chests && ST.chests[key]) continue;
      const a = ri * 0.7 + k * 3.1 + 2.2, d = r.r * (0.42 + k * 0.22);
      const x = r.x + Math.cos(a) * d, z = r.z + Math.sin(a) * d, y = terrainH(x, z);
      const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = a; scene.add(g);
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.62, 0.66), chestMat); box.position.y = 0.32; box.castShadow = true; g.add(box);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.92, 10, 1, false, 0, Math.PI), chestMat); lid.rotation.z = Math.PI / 2; lid.position.y = 0.64; g.add(lid);
      for (const sx of [-0.32, 0.32]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.66, 0.7), ironMat); b.position.set(sx, 0.33, 0); g.add(b); }
      const seal = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), sealMat); seal.position.y = 0.95; g.add(seal);
      const techId = ORDER[(ri + 3 + k) % ORDER.length], tech = TECH[techId];
      const it = {
        id: 'chest_' + key, kind: 'chest', x, z, y: y + 0.6, key, need: techId, needName: tech.name, mesh: g,
        label: (ST.seals[techId] ? 'Ouvrir le coffre scellé' : 'Coffre scellé — ' + tech.name + ' requise'),
        run: () => openChest(it),
      };
      W.interact.push(it);
    }

    /* --- un sanctuaire caché par région : trois braises dans l'ordre --- */
    const skey = r.id;
    if (!(ST.shrines && ST.shrines[skey] && ST.shrines[skey].done)) {
      const a = ri * 1.9 + 4.4, d = r.r * 0.5;
      const sx = r.x + Math.cos(a) * d, sz = r.z + Math.sin(a) * d, sy = terrainH(sx, sz);
      const shrine = new THREE.Group(); shrine.position.set(sx, sy, sz); scene.add(shrine);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 0.24, 12), stoneMat); base.position.y = 0.12; shrine.add(base);
      const stele = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.5, 0.28), stoneMat); stele.position.set(0, 0.95, -1.1); shrine.add(stele);
      const order = [(ri * 2 + 1) % 3, (ri * 2 + 2) % 3, (ri * 2) % 3];
      for (let b = 0; b < 3; b++) {
        const ba = b * (Math.PI * 2 / 3) + 0.5;
        const bx = sx + Math.cos(ba) * 1.05, bz = sz + Math.sin(ba) * 1.05, by = terrainH(bx, bz);
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.8, 8), stoneMat);
        col.position.set(bx, by + 0.4, bz); scene.add(col);
        const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), fireMat.clone());
        bowl.position.set(bx, by + 0.86, bz); scene.add(bowl);
        const it = {
          id: 'sanct_' + skey + '_' + b, kind: 'sanct', reg: skey, idx: b, x: bx, z: bz, y: by + 0.9,
          bowl, label: 'Allumer la braise ' + (b + 1),
          run: () => altar(it, order),
        };
        W.interact.push(it);
      }
    }
  });
}

function openChest(it) {
  if (!ST.seals[it.need]) {
    notify('Coffre scellé · ' + it.needName + ' requise. Le sceau s\'ouvrira plus tard.', 'warn');
    return false;
  }
  ST.chests = ST.chests || {};
  ST.chests[it.key] = true;
  const mat = MAT_IDS[(it.key.length + it.need.length) % MAT_IDS.length];
  const ryo = 60;
  G.pl.ryo += ryo; addMat(G.pl, mat, 1);
  /* un objet de décoration pour la maison, un par coffre */
  const DECOS = ['lanterne', 'vase', 'estampe', 'natte'];
  const deco = DECOS[(Object.keys(ST.chests).length + it.key.length) % DECOS.length];
  G.pl.inv[deco] = (G.pl.inv[deco] || 0) + 1;
  S.coin();
  ring(new THREE.Vector3(it.x, it.y + 0.3, it.z), '#e8dcc0', 1.2);
  sparks(new THREE.Vector3(it.x, it.y + 0.3, it.z), 24, '#ffe7b0', 4);
  if (it.mesh) it.mesh.visible = false;
  notify('Coffre ouvert · +' + ryo + ' ryo · ' + MATS[mat].name + ' · un objet pour la maison', 'gold');
  save(true);
  return true;
}

function altar(it, order) {
  ST.shrines = ST.shrines || {};
  const st = ST.shrines[it.reg] = ST.shrines[it.reg] || { seq: [], done: false };
  if (st.done) return notify('Le sanctuaire est apaisé.');
  const step = st.seq.length;
  if (order[step] !== it.idx) {
    st.seq = [];
    notify('Les braises s\'éteignent : ce n\'est pas l\'ordre. Regarde la stèle.', 'warn');
    S.clang && S.clang();
    return false;
  }
  st.seq.push(it.idx);
  if (it.bowl) { it.bowl.material.emissiveIntensity = 2.6; it.bowl.material.color.set('#ffd9a0'); }
  S.fire && S.fire();
  sparks(new THREE.Vector3(it.x, it.y + 0.2, it.z), 14, '#ffb35a', 3);
  if (st.seq.length === 3) {
    st.done = true;
    G.pl.blessings = (G.pl.blessings || 0) + 2;
    G.pl.hpMax = hpMaxOf(G.pl); G.pl.hp = G.pl.hpMax;
    ST.memories = (ST.memories || 0) + 1;
    S.bell && S.bell();
    ring(new THREE.Vector3(it.x, it.y + 0.6, it.z), '#ffe7b0', 2.4);
    notify('Sanctuaire apaisé · +10 points de vie maximum · une mémoire retrouvée', 'gold');
    save(true);
    G.emit('sanctuary', it.reg);
  } else notify('Une braise s\'allume. (' + st.seq.length + ' / 3)');
  return true;
}

export function resetShrines() { for (const k in ST.shrines || {}) if (!ST.shrines[k].done) ST.shrines[k].seq = []; }
