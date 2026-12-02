/* KAGE: REBIRTH — le feu de camp : conversations du soir avec les alliés */
import * as THREE from 'three';
import { W, terrainH } from './world.js?v=20261221';
import { G, notify } from './game.js?v=20261221';
import { ST, dialog, save } from './story.js?v=20261221';
import { S } from './audio.js?v=20261221';
import { CHARS } from './regions.js?v=20261221';
import { addTrust, trustLevel } from './relations.js?v=20261221';
import { CAMPFIRE_DIALOGUES } from './data/campfire_dialogues.js?v=20261221';
import { persoChoiceFor, persoOutroPending } from './personal-quests.js?v=20261221';
import { QUETES_PERSONNELLES } from './data/quetes_personnelles.js?v=20261221';

const FIRE_POS = { x: -7.2, z: -64 };
let fireMesh = null, fireLight = null, embers = [], t = 0;

/* Un feu construit en primitives, comme le reste du jeu : des bûches croisées,
   une flamme en cônes et une lumière chaude qui palpite. */
export function buildCampfire(scene, world = W) {
  const y = terrainH(FIRE_POS.x, FIRE_POS.z);
  const grp = new THREE.Group();
  grp.position.set(FIRE_POS.x, y, FIRE_POS.z);

  const stone = new THREE.MeshStandardMaterial({ color: '#6b6659', roughness: 1 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17 + (i % 3) * 0.03), stone);
    s.position.set(Math.cos(a) * 0.62, 0.07, Math.sin(a) * 0.62);
    s.rotation.set(i, i * 2, i * 3);
    s.castShadow = true; grp.add(s);
  }
  const wood = new THREE.MeshStandardMaterial({ color: '#3a2a1e', roughness: 0.95 });
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.85, 6), wood);
    b.rotation.set(Math.PI / 2 - 0.28, (i / 4) * Math.PI, 0);
    b.position.set(0, 0.1, 0); b.castShadow = true; grp.add(b);
  }
  const flameMat = new THREE.MeshBasicMaterial({ color: '#ffb45a', transparent: true, opacity: 0.9, depthWrite: false });
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.8, 7), flameMat);
  flame.position.y = 0.5; grp.add(flame);
  const core = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.46, 6), new THREE.MeshBasicMaterial({ color: '#fff0c8', transparent: true, opacity: 0.95, depthWrite: false }));
  core.position.y = 0.42; grp.add(core);

  fireLight = new THREE.PointLight('#ffa552', 3.4, 12, 1.7);
  fireLight.position.set(0, 0.85, 0); grp.add(fireLight);

  embers = [];
  const emberMat = new THREE.MeshBasicMaterial({ color: '#ffcf86', transparent: true, opacity: 0.85, depthWrite: false });
  for (let i = 0; i < 14; i++) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.022, 4, 3), emberMat.clone());
    e.userData = { t: Math.random() * 2.4, v: 0.5 + Math.random() * 0.6, sx: (Math.random() - 0.5) * 0.5, sz: (Math.random() - 0.5) * 0.5 };
    grp.add(e); embers.push(e);
  }
  fireMesh = { grp, flame, core };
  scene.add(grp);

  world.interact.push({
    id: 'campfire', kind: 'campfire', x: FIRE_POS.x, z: FIRE_POS.z, y: y + 0.9,
    label: 'S\'asseoir près du feu de camp', run: openCampfire,
  });
}

export function updateCampfire(dt) {
  if (!fireMesh) return;
  t += dt;
  const f = 1 + Math.sin(t * 9.3) * 0.09 + Math.sin(t * 21.7) * 0.05;
  fireMesh.flame.scale.set(f, 1 + Math.sin(t * 13.1) * 0.12, f);
  fireMesh.core.scale.set(1, 1 + Math.sin(t * 17.3) * 0.16, 1);
  fireMesh.flame.rotation.y += dt * 0.6;
  if (fireLight) fireLight.intensity = 3.1 + Math.sin(t * 11.3) * 0.35 + Math.sin(t * 27.1) * 0.12;
  for (const e of embers) {
    const u = e.userData; u.t += dt;
    if (u.t > 2.4) { u.t = 0; u.v = 0.5 + Math.random() * 0.6; u.sx = (Math.random() - 0.5) * 0.5; u.sz = (Math.random() - 0.5) * 0.5; }
    e.position.set(u.sx * u.t, 0.3 + u.t * u.v, u.sz * u.t);
    e.material.opacity = Math.max(0, 0.9 - u.t / 2.4);
  }
}

/* Alliés présents à table : les trois héros débloqués et soi-même exclu. */
function allies() {
  return ['akira', 'hana', 'rei'].filter(id => ST.chars && ST.chars[id] && G.pl && G.pl.char !== id);
}

function canTalk(id) {
  ST.campfire = ST.campfire || { day: 0, done: {} };
  /* une conversation par allié et par jour de jeu */
  return ST.campfire.day !== (ST.day || 1) || !ST.campfire.done[id];
}

function openCampfire() {
  if (!G.pl) return;
  const list = allies();
  if (!list.length) {
    dialog([{ who: 'Le feu', text: 'Le feu crépite seul. Tu n\'as encore personne avec qui partager la veillée.' }]);
    return;
  }
  const choices = list.map((id) => ({
    t: 'Veiller avec ' + (CHARS[id]?.name || id) + (canTalk(id) ? '' : ' (déjà ce soir)'),
    f: () => talk(id),
  }));
  /* un allié assez proche peut se confier : sa quête personnelle commence */
  for (const id of list) { const p = persoChoiceFor(id); if (p) choices.push(p); }
  choices.push({ t: 'Se reposer jusqu\'à l\'aube', f: () => G.emit('rest', { x: FIRE_POS.x, z: FIRE_POS.z }) });
  choices.push({ t: 'Se relever', f: null });
  dialog([{ who: 'Feu de camp', text: 'Les braises montent vers la nuit. Avec qui veux-tu passer un moment ?' }], choices);
}

function talk(id) {
  const name = CHARS[id]?.name || id;
  if (!canTalk(id)) {
    const lv = trustLevel(id);
    dialog([{ who: name, text: 'Nous avons déjà parlé ce soir. « ' + lv.label + ' » — dors, Sora.' }]);
    return;
  }
  ST.campfire = ST.campfire || { day: 0, done: {} };
  if (ST.campfire.day !== (ST.day || 1)) { ST.campfire.day = ST.day || 1; ST.campfire.done = {}; }
  ST.campfire.done[id] = true;

  /* la veillée de conclusion d'une quête personnelle remplace la conversation habituelle */
  const outro = persoOutroPending(id) ? (QUETES_PERSONNELLES[id]?.outro || []) : [];
  const pool = CAMPFIRE_DIALOGUES[id] || [];
  const line = pool.length ? pool[(ST.campfire.done['n_' + id] || 0) % pool.length] : { who: name, text: 'Vous restez un moment sans parler. Le feu suffit.' };
  ST.campfire.done['n_' + id] = (ST.campfire.done['n_' + id] || 0) + 1;

  const trust = ST.relations?.[id] ?? 20;
  const gain = trust < 60 ? 6 : 3;
  const lines = [
    { who: 'Sora', text: 'Je peux rester un peu, si tu veux.' },
  ];
  if (outro.length) lines.push(...outro); else lines.push({ who: line.who, text: line.text });
  /* À partir d'une vraie amitié, l'allié offre quelque chose avant de dormir. */
  if (trust >= 60 && !ST.campfire.done['gift_' + id]) {
    ST.campfire.done['gift_' + id] = true;
    G.pl.inv.onigiri = (G.pl.inv.onigiri || 0) + 1;
    lines.push({ who: name, text: 'Tiens. Un onigiri pour la route. Ne me remercie pas.' });
  }
  dialog(lines, null, () => {
    /* le compteur de veillées sert aussi d'objectif aux quêtes personnelles */
    ST.flags['campfire_' + id] = (ST.flags['campfire_' + id] || 0) + 1;
    addTrust(id, gain, 'veillée');
    S.uiOk();
    notify(name + ' · confiance ' + (ST.relations[id] ?? 0) + ' / 100', 'gold');
    save(true);
  });
}

export const CAMPFIRE = { pos: FIRE_POS, open: openCampfire };
