/* KAGE: REBIRTH — chats errants
   Trois chats cachés par région, caressables. Trente chats caressés ouvrent une
   tenue spéciale. */
import * as THREE from 'three';
import { G, notify, ring, sparks } from './game.js?v=20261221';
import { ST } from './story.js?v=20261221';
import { REGIONS } from './regions.js?v=20261221';
import { Cat } from './actor.js?v=20261221';
import { terrainH } from './world.js?v=20261221';
import { S } from './audio.js?v=20261221';

const COLORS = ['#2a2420', '#d9c39a', '#8a6a4a', '#c9c2b6'];
const TARGET = 30;
const pets = [];

export function buildCats(scene, W) {
  const NAMES = ['Chat de l\'ombre', 'Chat des toits', 'Chat des herbes'];
  REGIONS.forEach((r, ri) => {
    for (let i = 0; i < 3; i++) {
      const key = r.id + ':' + i;
      if (ST.pets && ST.pets[key]) continue;
      const a = ri * 1.3 + i * 2.4 + 1.1;
      const d = r.r * (0.34 + i * 0.14);
      const x = r.x + Math.cos(a) * d, z = r.z + Math.sin(a) * d;
      const cat = new Cat(scene, COLORS[(ri + i) % COLORS.length]);
      cat.root.position.set(x, terrainH(x, z), z);
      cat.home = { x, z };
      G.cats.push(cat);
      const it = {
        id: 'cat_' + key, kind: 'cat', x, z, y: terrainH(x, z) + 0.4, key, cat,
        label: 'Caresser le ' + (NAMES[i] || 'chat'),
        run: () => petCat(it),
      };
      pets.push(it);
    }
  });
  for (const it of pets) W.interact.push(it);
}

export function petCat(it) {
  const pl = G.pl;
  ST.pets = ST.pets || {};
  const first = !ST.pets[it.key];
  ST.pets[it.key] = true;
  S.meow && S.meow();
  ring(new THREE.Vector3(it.x, it.y, it.z), '#e8dcc0', 0.7);
  sparks(new THREE.Vector3(it.x, it.y, it.z), 10, '#f2ede4', 2);
  const n = Object.keys(ST.pets).length;
  if (first) notify('Le chat ronronne. (' + n + ' / ' + TARGET + ')');
  it.cat.state = 'assis'; it.cat.t = 6;
  if (n >= TARGET && !ST.unlocks.neko) {
    ST.unlocks.neko = true;
    notify('Trente chats caressés · la tenue du Chat te revient.', 'gold');
    G.emit('unlock');
  }
  return true;
}

export function countCats() { return Object.keys(ST.pets || {}).length; }
