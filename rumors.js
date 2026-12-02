/* KAGE: REBIRTH — rumeurs de l'auberge
   L'aubergiste annonce un événement ; il arrive vraiment le lendemain de jeu.
   Guerre (rôdeurs sur les routes, prix en hausse), caravane (prix en baisse),
   orage (pluie forcée), préparation de fête (lanternes). */
import * as THREE from 'three';
import { G, notify, spawnEnemy, ring, sparks } from './game.js?v=20261221';
import { ST, save } from './story.js?v=20261221';
import { REGIONS } from './regions.js?v=20261221';
import { W, terrainH } from './world.js?v=20261221';
import { S } from './audio.js?v=20261221';

const RUMORS = [
  { kind: 'guerre', text: 'Trois rôdeurs ont été vus sur la route est. Les prix vont monter, comme toujours.' },
  { kind: 'caravane', text: 'Une caravane du nord arrive demain. Tout sera moins cher, profites-en.' },
  { kind: 'orage', text: 'Un orage descend des montagnes. Les chemins seront mauvais demain.' },
  { kind: 'fete', text: 'On prépare une fête pour demain. Il y aura des lanternes partout.' },
];

export function buildRumors(scene, W) {
  const spots = [];
  if (W.inn) spots.push([W.inn.counter[0] - 0.4, W.inn.counter[1] + 0.2]);
  spots.push([-3.2, 4.4]);
  for (const [i, [x, z]] of spots.entries()) {
    W.interact.push({
      id: 'rumor_' + i, kind: 'rumor', x, z, y: terrainH(x, z) + 1.1,
      label: 'Écouter les rumeurs',
      run: () => askRumor(),
    });
  }
}

export function askRumor() {
  const pl = G.pl;
  if (ST.event && !ST.event.fired) { notify('Tu connais déjà la rumeur : ' + ST.event.text, 'warn'); return false; }
  if (pl.ryo < 5) { notify('L\'aubergiste veut bien parler, mais pas gratuitement. (5 ryo)', 'warn'); return false; }
  pl.ryo -= 5;
  const r = RUMORS[Math.floor(Math.random() * RUMORS.length)];
  ST.event = { kind: r.kind, text: r.text, day: ST.day || 1, fired: 0 };
  S.uiOk(); notify('Rumeur · ' + r.text + ' (5 ryo)', 'gold');
  save(true);
  return true;
}

function fireEvent(ev) {
  const reg = G.region || REGIONS[0];
  if (ev.kind === 'guerre') {
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + 0.6, d = 26;
      const x = reg.x + Math.cos(a) * d, z = reg.z + Math.sin(a) * d;
      spawnEnemy('ronin', x, z, { aggro: true, tag: 'rumor' });
    }
    notify('La rumeur était vraie : des rôdeurs sur la route. Les prix montent.', 'warn');
  } else if (ev.kind === 'caravane') {
    notify('La caravane est là : tout est moins cher aujourd\'hui.', 'gold');
  } else if (ev.kind === 'orage') {
    W.weather.target = 'pluie';
    notify('L\'orage éclate sur la vallée. Les chemins sont mauvais.', 'warn');
  } else if (ev.kind === 'fete') {
    const pl = G.pl;
    for (let i = 0; i < 12; i++) {
      const a = i * 0.52, x = pl.pos.x + Math.cos(a) * 7, z = pl.pos.z + Math.sin(a) * 7;
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6),
        new THREE.MeshStandardMaterial({ color: '#d94a3a', emissive: new THREE.Color('#d94a3a'), emissiveIntensity: 1.8, roughness: 0.7 }));
      m.position.set(x, terrainH(x, z) + 2.6, z); G.scene.add(m);
    }
    ring(pl.pos.clone().setY(pl.pos.y + 1), '#ffb45a', 2);
    notify('La fête commence : des lanternes dansent au-dessus du village.', 'gold');
  }
  S.bell && S.bell();
}

export function initRumors() {
  G.on('newday', (day) => {
    const ev = ST.event;
    if (!ev || ev.fired) return;
    if (day - ev.day >= 1) { ev.fired = day; fireEvent(ev); }
  });
  G.on('newday', (day) => {
    const ev = ST.event;
    if (ev && ev.fired && day - ev.fired >= 1) { ST.event = null; }
  });
}
