/* KAGE: REBIRTH — la maison de Sora
   Une petite maison à l'est du village, quatre emplacements de décoration. Les
   objets se gagnent (coffres, récompenses) et se placent depuis le menu ; la
   disposition est sauvegardée. */
import * as THREE from 'three';
import { G, notify, ring, sparks } from './game.js?v=20261221';
import { ST, save, ITEMS } from './story.js?v=20261221';
import { terrainH } from './world.js?v=20261221';
import { S } from './audio.js?v=20261221';

export const DECOS = {
  lanterne: { name: 'Lanterne de papier', kanji: '灯', color: '#d94a3a' },
  vase: { name: 'Vase bleu', kanji: '瓶', color: '#3f5a7a' },
  estampe: { name: 'Estampe de la vallée', kanji: '絵', color: '#c9a45c' },
  natte: { name: 'Natte de paille', kanji: '蓆', color: '#b8a878' },
};
export const SLOTS = 4;

const HX = 30, HZ = 20;
let built = false, slotMeshes = [];

export function buildHouse(scene, W) {
  if (built) return; built = true;
  const x = HX, z = HZ, y = terrainH(x, z);
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = -0.35; scene.add(g);
  const wood = new THREE.MeshStandardMaterial({ color: '#5a4430', roughness: 0.85 });
  const plaster = new THREE.MeshStandardMaterial({ color: '#d9d0bd', roughness: 0.9 });
  const roofM = new THREE.MeshStandardMaterial({ color: '#5d6672', roughness: 0.7, side: THREE.DoubleSide });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.28, 6.2), wood); floor.position.y = 0.14; g.add(floor);
  const mk = (w, h, d, px, py, pz, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(px, py, pz); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  mk(7.2, 2.6, 0.24, 0, 1.44, -3.1, plaster);
  mk(0.24, 2.6, 6.2, -3.6, 1.44, 0, plaster);
  mk(0.24, 2.6, 6.2, 3.6, 1.44, 0, plaster);
  mk(2.2, 2.6, 0.24, -2.2, 1.44, 3.1, plaster);
  mk(2.2, 2.6, 0.24, 2.2, 1.44, 3.1, plaster);
  mk(2.8, 0.9, 0.22, 0, 2.15, 3.1, plaster);
  const r1 = mk(4.6, 0.26, 7.0, -1.75, 3.05, 0, roofM); r1.rotation.z = -0.52;
  const r2 = mk(4.6, 0.26, 7.0, 1.75, 3.05, 0, roofM); r2.rotation.z = 0.52;
  mk(0.34, 0.34, 7.2, 0, 3.95, 0, roofM);
  mk(7.2, 0.22, 0.3, 0, 2.86, -3.15, wood);
  const ped = new THREE.MeshStandardMaterial({ color: '#6b675f', roughness: 0.9 });
  for (let i = 0; i < SLOTS; i++) {
    const a = i * (Math.PI / 2) + Math.PI / 4;
    const px = Math.cos(a) * 2.2, pz = Math.sin(a) * 1.7;
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.7), ped);
    p.position.set(px, 0.4, pz); g.add(p);
    slotMeshes[i] = null;
  }
  const it = {
    id: 'house_door', kind: 'house', x: x - Math.sin(-0.35) * 3.4, z: z + Math.cos(-0.35) * 3.4, y: y + 1,
    label: 'Entrer chez soi (décorer)',
    run: () => import('./ui.js?v=20261221').then((U) => U.pauseOpen('maison')),
  };
  W.interact.push(it);
  refreshHouse(scene);
}

/* Redessine les objets placés sur les emplacements (après chargement). */
export function refreshHouse(scene) {
  ST.house = ST.house || {};
  const g = scene.children.find((o) => o.type === 'Group' && Math.abs(o.position.x - HX) < 0.5 && Math.abs(o.position.z - HZ) < 0.5);
  if (!g) return;
  for (let i = 0; i < SLOTS; i++) {
    if (slotMeshes[i]) { g.remove(slotMeshes[i]); slotMeshes[i] = null; }
    const id = ST.house[i];
    if (!id || !DECOS[id]) continue;
    const d = DECOS[id];
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.5, 0.34),
      new THREE.MeshStandardMaterial({ color: d.color, emissive: new THREE.Color(d.color), emissiveIntensity: id === 'lanterne' ? 1.4 : 0.15, roughness: 0.6 }));
    const a = i * (Math.PI / 2) + Math.PI / 4;
    m.position.set(Math.cos(a) * 2.2, 0.82, Math.sin(a) * 1.7);
    g.add(m); slotMeshes[i] = m;
  }
}

export function placeDeco(slot, id) {
  ST.house = ST.house || {};
  const pl = G.pl;
  if (!(pl.inv[id] > 0)) { notify('Tu n\'as pas cet objet.', 'warn'); return false; }
  const prev = ST.house[slot];
  if (prev) { pl.inv[prev] = (pl.inv[prev] || 0) + 1; }
  pl.inv[id]--;
  ST.house[slot] = id;
  S.uiOk && S.uiOk();
  notify(DECOS[id].name + ' posé sur l\'emplacement ' + (slot + 1) + '.');
  refreshHouse(G.scene); save(true);
  return true;
}

export function clearDeco(slot) {
  ST.house = ST.house || {};
  const prev = ST.house[slot];
  if (!prev) return false;
  G.pl.inv[prev] = (G.pl.inv[prev] || 0) + 1;
  delete ST.house[slot];
  refreshHouse(G.scene); save(true);
  return true;
}

export function houseHTML() {
  ST.house = ST.house || {};
  const owned = Object.keys(DECOS).filter((k) => (G.pl.inv[k] || 0) > 0);
  let h = '<h3>Ma maison</h3><p class="qd" style="color:var(--mute);margin-bottom:14px">Quatre emplacements. Les objets se trouvent dans les coffres scellés et chez Gonbei.</p>';
  for (let i = 0; i < SLOTS; i++) {
    const cur = ST.house[i];
    h += `<div class="item"><div><div class="nm">Emplacement ${i + 1} · ${cur ? DECOS[cur].name : 'vide'}</div><div class="ds">${cur ? 'Tu peux le retirer pour le ranger.' : 'Choisis un objet à poser.'}</div></div>`;
    h += cur ? `<button data-deco-clear="${i}">Retirer</button>` : '';
    h += '</div>';
    if (!cur) h += `<div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px 2px">${owned.map((k) => `<button data-deco="${i}:${k}" style="padding:7px 11px;border:1px solid rgba(242,237,228,.22);border-radius:16px;background:#1b1b1e;color:#f2ede4;font-size:12px;cursor:pointer">${DECOS[k].kanji} ${DECOS[k].name} ×${G.pl.inv[k]}</button>`).join('') || '<span class="qd" style="color:var(--mute)">Aucun objet de décoration en sac.</span>'}</div>`;
  }
  return h;
}
