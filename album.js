/* KAGE: REBIRTH — album : les visages rencontrés et les souvenirs de la route
   Tout vient de l'état réel de la partie : héros débloqués, confiance,
   maîtres approchés, lieux découverts, points de vue. Aucune fiche inventée. */
import { ST } from './story.js?v=20261221';
import { W } from './world.js?v=20261221';
import { CHARS, REGIONS } from './regions.js?v=20261221';
import { trustLevel } from './relations.js?v=20261221';
import { ALBUM_HEROS, ALBUM_MAITRES } from './data/album.js?v=20261221';

const HEROS = ['sora', 'akira', 'hana', 'rei'];

/* Un maître est inscrit dès que son chapitre est ouvert (ou son sceau obtenu). */
function masterMet(reg) { return !!(ST.seals?.[reg.id] || ST.quests?.['main' + reg.num]); }

export function albumHTML() {
  let h = '<h3>Galerie</h3>';
  const heroes = HEROS.filter(id => id === 'sora' || ST.chars?.[id]);
  for (const id of heroes) {
    const c = CHARS[id], a = ALBUM_HEROS[id] || {};
    let meta = a.role || c.title;
    if (id !== 'sora') { const lv = trustLevel(id); meta += ' · ' + lv.label + ' (' + (ST.relations?.[id] ?? 20) + ' / 100)'; }
    h += `<div class="q"><div class="qk">${meta}</div><div class="qt">${c.name}</div><div class="qd">${a.note || c.blurb || ''}</div></div>`;
  }

  const masters = REGIONS.filter(masterMet);
  h += `<h3 style="margin-top:26px">Les maîtres · ${masters.length} / ${REGIONS.length}</h3>`;
  if (!masters.length) h += '<p class="qd" style="color:var(--mute)">Aucun encore. Les dojos t\'attendent au bout des vallées.</p>';
  for (const reg of masters) {
    h += `<div class="q"><div class="qk">${reg.kanji} ${reg.name}${ST.seals?.[reg.id] ? ' · sceau obtenu' : ''}</div><div class="qt">${reg.master}</div><div class="qd">${ALBUM_MAITRES[reg.id] || ''}</div></div>`;
  }

  const places = (W.pois || []).filter(p => ST.disc?.[p.id]);
  const views = Object.values(ST.views || {});
  h += `<h3 style="margin-top:26px">Souvenirs</h3>`;
  h += `<div class="q"><div class="qk">Lieux découverts · ${places.length} / ${(W.pois || []).length}</div><div class="qt">${places.length ? places.map(p => p.name).join(' · ') : 'Aucun encore.'}</div></div>`;
  h += `<div class="q"><div class="qk">Points de vue · ${views.length} / 30</div><div class="qt">${views.length ? views.join(' · ') : 'Aucun encore. Cherche les petits blocs de pierre sur les hauteurs.'}</div></div>`;
  return h;
}

export default { albumHTML };
