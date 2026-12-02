/* KAGE: REBIRTH — postures de combat
   Une posture par sceau obtenu. Chaque posture change vraiment quelque chose :
   dégâts, cadence des coups, fenêtre de garde, et parfois un effet propre
   (coups dans le dos, brûlure, soin). La roue de sélection est branchée dans
   game.js (molette en combat). */
import { G, notify, ring, sparks } from './game.js?v=20261221';

export const POSTURES = {
  vent: { name: 'Vent', kanji: '風', dmg: 0.94, speed: 1.20, guard: 1.00, note: 'Rapide et léger : les coupes s\'enchaînent vite.' },
  ombre: { name: 'Ombre', kanji: '影', dmg: 1.00, speed: 1.06, guard: 1.00, back: 2.0, note: 'Les coups portés dans le dos font le double.' },
  acier: { name: 'Acier', kanji: '鋼', dmg: 1.32, speed: 0.80, guard: 1.45, note: 'Lent et lourd, garde renforcée.' },
  feu: { name: 'Feu', kanji: '火', dmg: 1.16, speed: 1.00, guard: 0.94, burn: 4, note: 'Les coups embrasent la cible quelques secondes.' },
  roc: { name: 'Roc', kanji: '岩', dmg: 1.14, speed: 0.92, guard: 1.35, note: 'Frappe posée, garde de pierre.' },
  jade: { name: 'Jade', kanji: '翠', dmg: 1.06, speed: 1.00, guard: 1.12, heal: 2, note: 'Chaque coup rend un peu de vie.' },
  glace: { name: 'Glace', kanji: '氷', dmg: 1.10, speed: 0.96, guard: 1.20, note: 'Coups mesurés, garde froide.' },
  foudre: { name: 'Foudre', kanji: '雷', dmg: 1.04, speed: 1.30, guard: 0.90, note: 'La cadence la plus vive des dix dojos.' },
  lune: { name: 'Lune', kanji: '月', dmg: 1.14, speed: 1.02, guard: 1.05, back: 1.5, note: 'Ombre et dos : frappe là où l\'on ne regarde pas.' },
  vide: { name: 'Vide', kanji: '空', dmg: 1.22, speed: 1.12, guard: 1.12, note: 'Un peu de chaque dojo, sans excès.' },
};
const ORDER = ['vent', 'ombre', 'acier', 'feu', 'roc', 'jade', 'glace', 'foudre', 'lune', 'vide'];

/* La liste des sceaux vient de story.js, branchée au démarrage (main.js) :
   aucun import croisé avec l'histoire. */
let sealSource = () => ({});
export function setSealSource(fn) { sealSource = typeof fn === 'function' ? fn : sealSource; }

export function unlockedPostures() {
  const seals = sealSource() || {};
  return ORDER.filter((id) => id === 'vent' || seals[id]);
}

export function postureData(pl) {
  const id = pl && POSTURES[pl.posture] ? pl.posture : 'vent';
  return POSTURES[id];
}
export function postureIdOf(pl) { return pl && POSTURES[pl.posture] ? pl.posture : 'vent'; }
export function postureMul(pl, key) { const p = postureData(pl); const v = p[key]; return typeof v === 'number' ? v : 1; }

export function setPosture(id, quiet) {
  const pl = G.pl; if (!pl || !POSTURES[id]) return false;
  if (!unlockedPostures().includes(id)) { notify('Ce sceau n\'est pas encore obtenu.', 'warn'); return false; }
  if (pl.posture === id) return true;
  pl.posture = id; pl.posturePop = 0.6;
  const p = POSTURES[id];
  ring(pl.pos.clone().setY(pl.pos.y + 1.1), '#ffffff', 1.1);
  sparks(pl.pos.clone().setY(pl.pos.y + 1.1), 18, '#fff3d6', 4);
  if (!quiet) notify('Posture · ' + p.kanji + ' ' + p.name + ' — ' + p.note, 'gold');
  G.emit('posture', id);
  return true;
}

export function cyclePosture(dir = 1) {
  const list = unlockedPostures(); if (list.length < 2) { notify('Une seule posture pour l\'instant : bats les maîtres pour en gagner.', 'warn'); return false; }
  const cur = postureIdOf(G.pl);
  let i = list.indexOf(cur); if (i < 0) i = 0;
  return setPosture(list[(i + (dir > 0 ? 1 : list.length - 1)) % list.length]);
}

/* Appelé à chaque image par game.js : la posture se stabilise juste après un
   changement (petite pulsation, aucun effet sur les dégâts). */
export function postureTick(dt) {
  const pl = G.pl; if (!pl) return;
  if (pl.posturePop > 0) pl.posturePop = Math.max(0, pl.posturePop - dt);
  if (!POSTURES[pl.posture]) pl.posture = 'vent';
}
