/* KAGE: REBIRTH — lettres des maîtres
   Chaque sceau obtenu apporte une lettre, lisible dans la pause. */
import { ST } from './story.js?v=20261221';
import { REGIONS } from './regions.js?v=20261221';
import { LETTRES_MAITRES } from './data/lettres_maitres.js?v=20261221';

export function lettersReceived() {
  return REGIONS.filter(reg => ST.seals?.[reg.id]);
}

export function hasLetter(regionId) { return !!ST.seals?.[regionId] && !!LETTRES_MAITRES[regionId]; }

export function lettersHTML() {
  const got = lettersReceived();
  let h = `<h3>Lettres des maîtres · ${got.length} / ${REGIONS.length}</h3>`;
  h += '<p class="qd" style="color:var(--mute);margin-bottom:14px">Chaque sceau obtenu apporte une lettre. Elles se lisent ici, à l\'abri du vent.</p>';
  if (!got.length) h += '<p class="qd" style="color:var(--mute)">Aucune lettre encore. Les maîtres écrivent quand on leur a prouvé quelque chose.</p>';
  for (const reg of got) {
    const L = LETTRES_MAITRES[reg.id]; if (!L) continue;
    h += `<div class="q"><div class="qk">${L.title} · ${reg.name}</div><div class="qt">${L.from}</div><div class="qd" style="white-space:pre-line">${L.text}</div></div>`;
  }
  const locked = REGIONS.length - got.length;
  if (locked > 0) h += `<p class="qd" style="color:var(--mute);margin-top:12px">${locked} lettre${locked > 1 ? 's' : ''} encore scellée${locked > 1 ? 's' : ''} : obtiens les sceaux des autres dojos.</p>`;
  return h;
}

export default { lettersHTML, lettersReceived, hasLetter };
