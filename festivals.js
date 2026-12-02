/* KAGE: REBIRTH — fêtes saisonnières
   Une fête par saison, le premier jour de chaque saison (tous les seize jours).
   Décor de lanternes, musique, deux activités et une tenue de fête. */
import * as THREE from 'three';
import { G, notify, ring } from './game.js?v=20261221';
import { ST, save } from './story.js?v=20261221';
import { terrainH, W } from './world.js?v=20261221';
import { music } from './audio.js?v=20261221';
import { startJob } from './jobs.js?v=20261221';

export const FESTIVALS = {
  printemps: { name: 'Fête des lanternes', kanji: '灯', color: '#d94a3a', text: 'Des lanternes de papier montent vers les cerisiers.' },
  ete: { name: 'Fête de l\'orage', kanji: '雷', color: '#c9a45c', text: 'On frappe des tambours pour appeler la pluie.' },
  automne: { name: 'Fête des érables', kanji: '楓', color: '#d97a4a', text: 'Les feuilles rouges flottent sur le ruisseau.' },
  hiver: { name: 'Fête du premier flocon', kanji: '雪', color: '#dfe8f2', text: 'On boit le premier thé de neige de l\'année.' },
};

let deco = [];
let marks = [];

export function isFestivalDay(day) { return day > 1 && day % 16 === 1; }
export function festivalOf(season) { return FESTIVALS[season] || FESTIVALS.printemps; }

export function buildFestivals(scene, W) { /* les activités sont posées à l'ouverture de la fête */ }

export function startFestival(quiet) {
  const s = ST.season || 'printemps', f = festivalOf(s);
  ST.festivals = ST.festivals || {};
  const first = !ST.festivals[s];
  ST.festivals[s] = true;
  clearDeco();
  const pl = G.pl;
  for (let i = 0; i < 18; i++) {
    const a = i * 0.61, x = pl.pos.x + Math.cos(a) * (6 + (i % 3) * 3), z = pl.pos.z + Math.sin(a) * (6 + (i % 3) * 3);
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6),
      new THREE.MeshStandardMaterial({ color: f.color, emissive: new THREE.Color(f.color), emissiveIntensity: 2.0, roughness: 0.7 }));
    m.position.set(x, terrainH(x, z) + 2.6 + (i % 4) * 0.4, z);
    G.scene.add(m); deco.push(m);
  }
  ST.festival = { season: s, day: ST.day };
  music('dojo');
  /* deux activités : l'une au bord de l'eau, l'autre près du marché */
  const spots = [[pl.pos.x + 5, pl.pos.z + 1], [pl.pos.x - 4, pl.pos.z - 2]];
  spots.forEach(([x, z], i) => {
    const it = {
      id: 'fest_' + s + '_' + i, kind: 'festival', x, z, y: terrainH(x, z) + 1,
      label: i === 0 ? f.name + ' · tirer les lanternes' : f.name + ' · servir le thé de la fête',
      run: () => { startJob(i === 0 ? 'peche' : 'the'); G.pl.ryo += 20; notify('Activité de fête · +20 ryo', 'gold'); return true; },
    };
    marks.push(it); W.interact.push(it);
  });
  if (first) {
    notify(f.name + ' · ' + f.kanji + ' — ' + f.text, 'gold');
    G.emit('festival', s);
  }
  save(true);
}

function clearDeco() {
  for (const m of deco) m.parent && m.parent.remove(m);
  deco = [];
  for (const it of marks) { const i = W.interact.indexOf(it); if (i >= 0) W.interact.splice(i, 1); }
  marks = [];
}

export function initFestivals() {
  G.on('newday', (day) => {
    if (isFestivalDay(day)) startFestival(false);
    else if (ST.festival && day > ST.festival.day + 1) { clearDeco(); ST.festival = null; }
  });
}
