/* KAGE: REBIRTH — système de relations et confiance entre personnages */
import { ST } from './story.js?v=20261221';
import { notify } from './game.js?v=20261221';
import { CHARS } from './regions.js?v=20261221';

/* Confiance de départ */
const BASE_TRUST = { akira: 30, hana: 40, rei: 20 };

/* Seuils de niveau de relation */
const LEVELS = [
  { min: 0, key: 'inconnu', label: 'Inconnu', color: '#888' },
  { min: 20, key: 'connaissance', label: 'Connaissance', color: '#aaa' },
  { min: 40, key: 'ami', label: 'Ami', color: '#c9a45c' },
  { min: 60, key: 'confident', label: 'Confident', color: '#e8d5a0' },
  { min: 80, key: 'ame-soeur', label: 'Âme sœur', color: '#f2ede4' },
];

export function initRelations() {
  if (!ST.relations) ST.relations = {};
  /* Maîtres : confiance de départ 20 */
  const masters = ['nagi','kage','akane','hisui','iwa','kuro','nagi','raiden','tetsu','tsuki','yuki'];
  for (const m of new Set(masters)) {
    if (ST.relations[m] === undefined) ST.relations[m] = 20;
  }
  for (const c in BASE_TRUST) {
    if (ST.relations[c] === undefined) ST.relations[c] = BASE_TRUST[c];
  }
  /* Rei commence à 20 */
  if (ST.relations.rei === undefined) ST.relations.rei = 20;
}

export function addTrust(charId, amount, reason) {
  if (!ST.relations) ST.relations = {};
  if (ST.relations[charId] === undefined) ST.relations[charId] = BASE_TRUST[charId] || 20;
  const before = ST.relations[charId];
  ST.relations[charId] = Math.max(0, Math.min(100, ST.relations[charId] + amount));
  const after = ST.relations[charId];
  /* notification si changement de niveau */
  const bLv = levelOf(before), aLv = levelOf(after);
  if (bLv.key !== aLv.key) {
    const name = CHARS[charId]?.name || charId;
    notify(`${name} : ${aLv.label}`, 'gold');
  } else if (reason) {
    /* silencieux sinon */
  }
  return ST.relations[charId];
}

export function trustLevel(charId) {
  const v = ST.relations?.[charId] ?? (BASE_TRUST[charId] || 20);
  return levelOf(v);
}

export function getRelations() {
  if (!ST.relations) initRelations();
  return ST.relations;
}

function levelOf(v) {
  let res = LEVELS[0];
  for (const l of LEVELS) if (v >= l.min) res = l;
  return res;
}

export function relationTitle(charId) {
  return trustLevel(charId).label;
}

export function relationColor(charId) {
  return trustLevel(charId).color;
}

export const RELATION_LEVELS = LEVELS;
