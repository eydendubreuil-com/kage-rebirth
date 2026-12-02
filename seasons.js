/* KAGE: REBIRTH — cycle des saisons
   Une saison tous les quatre jours de jeu. Changement de couleurs, de pétales et
   de teinte du sol, sans recharger la région. */
import { W, getMats } from './world.js?v=20261221';
import { ST } from './story.js?v=20261221';
import { notify } from './game.js?v=20261221';

export const SEASONS = [
  { id: 'printemps', name: 'Printemps', kanji: '春', petal: '#f6c6d3', ground: '#ffffff', glow: '#f6c6d3', petals: 1.0, text: 'Les cerisiers s\'ouvrent.' },
  { id: 'ete', name: 'Été', kanji: '夏', petal: '#dfe8c8', ground: '#f6fbf6', glow: '#e8f0c8', petals: 0.35, text: 'L\'air brûle sur les rizières.' },
  { id: 'automne', name: 'Automne', kanji: '秋', petal: '#d97a4a', ground: '#ffeedd', glow: '#e8a06a', petals: 0.8, text: 'Les érables lâchent leurs feuilles.' },
  { id: 'hiver', name: 'Hiver', kanji: '冬', petal: '#eef2f6', ground: '#e2eaf2', glow: '#dfe8f2', petals: 0.5, text: 'La neige couvre les vallées.' },
];

export function seasonOf(day) { return SEASONS[Math.floor(((day || 1) - 1) / 4) % 4]; }
export function seasonIndex(day) { return Math.floor(((day || 1) - 1) / 4) % 4; }

let current = -1;

export function applySeason(quiet) {
  const s = seasonOf(ST.day || 1), idx = seasonIndex(ST.day || 1);
  current = idx;
  const M = getMats();
  if (M.terrain) {
    /* En hiver la neige recouvre le sol : on coupe les couleurs de terrain
       (herbe, terre) pour ne garder qu'une surface claire et froide. */
    const snow = s.id === 'hiver';
    if (M.terrain.vertexColors !== !snow) { M.terrain.vertexColors = !snow; M.terrain.needsUpdate = true; }
    M.terrain.color.set(snow ? '#e6edf4' : '#ffffff');
    M.terrain.needsUpdate = true;
  }
  if (W.petals) { W.petals.material.color.set(s.petal); W.petals.material.needsUpdate = true; }
  if (W.cloudMat) W.cloudMat.color.set(s.id === 'hiver' ? '#f2f5f8' : '#ffffff');
  if (!quiet) notify('Une nouvelle saison · ' + s.name + ' ' + s.kanji + ' — ' + s.text, 'gold');
  ST.season = s.id;
  return s;
}

export function updateSeasons() {
  const idx = seasonIndex(ST.day || 1);
  if (idx !== current) applySeason(false);
}
