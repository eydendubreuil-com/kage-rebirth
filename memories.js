/* KAGE: REBIRTH — galerie des souvenirs
   Deux sources, toutes deux réelles : les scènes de cinématique déjà vécues
   (ST.flags['cine_vue_*']) et les caps de la partie (sceaux, points de vue,
   veillées, quêtes personnelles, fin). Aucun champ de sauvegarde nouveau :
   tout se relit dans l'état existant, donc les anciennes parties s'ouvrent. */
import { ST } from './story.js?v=20261221';
import { CHARS } from './regions.js?v=20261221';
import { CINEMATICS, READY } from './data/cinematics.js?v=20261221';
import { cineFlag } from './data/cinematic-triggers.js?v=20261221';
import { SOUVENIRS } from './data/souvenirs.js?v=20261221';

const seen = (id) => !!ST.flags?.[cineFlag(id)];
const seals = () => Object.values(ST.seals || {}).filter(Boolean).length;
const views = () => Object.keys(ST.views || {}).length;

/* Une veillée par allié et par soir : le compteur de chaque héros s'additionne. */
function campfires() {
  let n = 0;
  for (const [k, v] of Object.entries(ST.flags || {})) if (k.startsWith('campfire_')) n += +v || 0;
  return n;
}

function met(w) {
  if (!w) return false;
  if (w.flag !== undefined) return !!ST.flags?.[w.flag];
  if (w.seals !== undefined) return seals() >= w.seals;
  if (w.views !== undefined) return views() >= w.views;
  if (w.campfire !== undefined) return campfires() >= w.campfire;
  if (w.quest !== undefined) return !!ST.quests?.[w.quest]?.done;
  if (w.ended !== undefined) return !!ST.ended === !!w.ended;
  return false;
}

/* Les scènes vécues, dans l'ordre de lecture du moteur. */
export function memoryScenes() {
  return READY.filter(seen).map((id) => {
    const c = CINEMATICS[id] || {};
    const who = c.cast?.[0]?.id;
    return {
      id,
      title: c.title || id,
      who: CHARS[who]?.name || '',
      echo: c.subs?.[0]?.text || '',
    };
  });
}

export function memoryMoments() {
  return SOUVENIRS.map((s) => ({ ...s, done: met(s.when) }));
}

export function memoriesHTML() {
  const scenes = memoryScenes();
  const moments = memoryMoments();
  const momentsDone = moments.filter((m) => m.done).length;
  const persoDone = moments.filter((m) => m.when.quest && m.done).length;

  let h = '<h3>Galerie des souvenirs</h3>';
  h += '<p class="qd" style="color:var(--mute);margin-bottom:14px">Ce que la route a laissé. Les scènes déjà vécues se revoient ici ; les moments se remplissent d\'eux-mêmes.</p>';
  h += '<div class="souvstats">'
    + `<span><b>${scenes.length} / ${READY.length}</b>scènes vécues</span>`
    + `<span><b>${seals()} / 10</b>sceaux obtenus</span>`
    + `<span><b>${campfires()}</b>veillées au feu</span>`
    + `<span><b>${persoDone} / 3</b>quêtes personnelles</span>`
    + '</div>';

  h += `<h3 style="margin-top:24px">Les scènes vécues · ${scenes.length} / ${READY.length}</h3>`;
  if (!scenes.length) h += '<p class="qd" style="color:var(--mute)">Aucune scène encore. Les maîtres, les alliés et les routes en ouvriront.</p>';
  else {
    h += '<div class="souv">';
    for (const s of scenes) {
      h += `<div class="q"><div class="qk">Scène${s.who ? ' · ' + s.who : ''}</div><div class="qt">${s.title}</div>`
        + (s.echo ? `<div class="qd">« ${s.echo} »</div>` : '')
        + `<button data-cine="${s.id}">Revoir cette scène</button></div>`;
    }
    h += '</div>';
  }

  h += `<h3 style="margin-top:26px">Les moments · ${momentsDone} / ${moments.length}</h3>`;
  h += '<div class="souv">';
  for (const m of moments) {
    h += m.done
      ? `<div class="q"><div class="qk">${m.cat}</div><div class="qt">${m.title}</div><div class="qd">${m.text}</div></div>`
      : `<div class="q souvlock"><div class="qk">À vivre</div><div class="qt">${m.title}</div><div class="qd">${m.hint}</div></div>`;
  }
  h += '</div>';
  return h;
}

export default { memoriesHTML, memoryScenes, memoryMoments };
