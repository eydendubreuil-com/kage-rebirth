/* KAGE: REBIRTH — défis de maître
   Trois défis par dojo, évalués pendant le duel contre le maître : sans prendre
   de coup, sans technique, en moins de deux minutes. Réussis, ils donnent un
   titre de maître, affiché dans le menu. */
import { G, notify } from './game.js?v=20261221';
import { ST, save } from './story.js?v=20261221';
import { REGIONS } from './regions.js?v=20261221';

export const DEFS = [
  { id: 'noHit', label: 'Sans prendre un coup' },
  { id: 'noTech', label: 'Sans technique (ni Q, ni R)' },
  { id: 'fast', label: 'En moins de 2 minutes' },
];
let watch = null, started = false;

export function stateOf(regId) { return ST.challenges[regId] || (ST.challenges[regId] = {}); }
export function listOf(regId) { const s = stateOf(regId); return DEFS.map((d) => ({ id: d.id, label: d.label, done: !!s[d.id] })); }
export function titleOf(regId) { const s = stateOf(regId); return DEFS.filter((d) => s[d.id]).length; }

export function initChallenges() {
  if (started) return; started = true;
  G.on('aggro', (e) => {
    if (e.type !== 'boss' || watch) return;
    const reg = G.region || REGIONS[0];
    watch = { t: performance.now(), region: reg.id, boss: e, hit: false, tech: false };
  });
  G.on('playerHit', () => { if (watch) watch.hit = true; });
  G.on('technique', () => { if (watch) watch.tech = true; });
  G.on('ultimate', () => { if (watch) watch.tech = true; });
  G.on('yield', (e) => {
    if (!watch || watch.boss !== e) return;
    const s = stateOf(watch.region), got = [];
    const secs = (performance.now() - watch.t) / 1000;
    if (!watch.hit && !s.noHit) { s.noHit = true; got.push(DEFS[0].label); }
    if (!watch.tech && !s.noTech) { s.noTech = true; got.push(DEFS[1].label); }
    if (secs < 120 && !s.fast) { s.fast = true; got.push(DEFS[2].label); }
    watch = null;
    if (got.length) { notify('Défi réussi · ' + got.join(' · '), 'gold'); save(true); G.emit('defis'); }
  });
}

/* Appelé au démarrage d'un duel de maître depuis l'histoire, pour que le chrono
   ne démarre pas sur une simple passe devant le dojo. */
export function armWatch() { if (watch) watch.t = performance.now(); }
