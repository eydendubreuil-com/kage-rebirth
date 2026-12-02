/* KAGE: REBIRTH — alliés combattants et attaques combinées
   Un allié suit Sora, attaque l'ennemi le plus proche. S'il frappe, Sora a deux
   secondes pour porter un coup : l'attaque combinée part, une par paire. */
import * as THREE from 'three';
import { G, notify, ring, sparks, slowmo, applyHit } from './game.js?v=20261221';
import { Actor, MOVES } from './actor.js?v=20261221';
import { lookOf, CHARACTERS } from './data/characters.js?v=20261221';
import { groundAt } from './world.js?v=20261221';

export const ALLIES = { list: [], link: null, lastPair: '' };

/* Une attaque différente par paire : nom, geste et couleur. */
const PAIRS = {
  akira: { name: 'Lame croisée', move: 'l3', color: '#e8dcc0', line: 'Akira ouvre la garde, Sora tranche.' },
  hana: { name: 'Pétale et acier', move: 'l2', color: '#f6c6d3', line: 'Hana désarme, Sora frappe au cœur.' },
  reiko: { name: 'Ombre double', move: 'l4', color: '#b9b2c8', line: 'Deux ombres, un seul geste.' },
  rei: { name: 'Ombre double', move: 'l4', color: '#b9b2c8', line: 'Deux ombres, un seul geste.' },
};
const FALLBACK = { name: 'Attaque combinée', move: 'l3', color: '#ffffff', line: 'Deux lames, un seul temps.' };

const nameOf = (id) => (CHARACTERS[id] && CHARACTERS[id].name) || id;

export function spawnAlly(id, quiet) {
  if (!G.pl || ALLIES.list.some((a) => a.id === id)) return null;
  const look = lookOf(id) || {};
  const actor = new Actor(G.scene, Object.assign({ sword: true, chains: false, scarf: false }, look));
  const p = G.pl.pos;
  const a = {
    id, actor, alive: true, cool: 1.2, action: null, pending: null, delay: 0,
    pos: new THREE.Vector3(p.x + 1.8, p.y, p.z + 1.4), yaw: G.pl.yaw, speed: 0,
    facing() { return new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw)); },
    hpMax: 200, hp: 200, isAlly: true,
  };
  actor.root.position.copy(a.pos);
  ALLIES.list.push(a);
  if (!quiet) notify(nameOf(id) + ' combat à tes côtés.', 'gold');
  return a;
}

export function clearAllies() {
  for (const a of ALLIES.list) { a.actor.dispose(); }
  ALLIES.list.length = 0; ALLIES.link = null;
}

function nearestEnemy(a, max) {
  let best = null, bd = max;
  for (const e of G.enemies) {
    if (e.dead || e.nonLethal) continue;
    const d = e.pos.distanceTo(a.pos); if (d < bd) { bd = d; best = e; }
  }
  return best;
}

export function updateAllies(dt) {
  const pl = G.pl; if (!pl) return;
  if (ALLIES.link) { ALLIES.link.t -= dt; if (ALLIES.link.t <= 0) ALLIES.link = null; }
  if (!ALLIES.list.length || (G.mode !== 'play' && G.mode !== 'cutscene')) return;
  for (const a of ALLIES.list) {
    /* L'allié se place près de l'ennemi s'il y en a un, sinon il reste à deux
       pas de Sora : collé au joueur, il n'atteignait jamais sa cible. */
    const e = nearestEnemy(a, 12);
    const goal = e ? e.pos : pl.pos;
    const gx = goal.x - a.pos.x, gz = goal.z - a.pos.z, gd = Math.hypot(gx, gz) || 1e-4;
    const want = e ? 1.9 : 2.4;
    let step = 0;
    if (gd > want) { step = Math.min(5.0, Math.max(1.4, (gd - want) * 2.6)); a.pos.x += gx / gd * step * dt; a.pos.z += gz / gd * step * dt; }
    a.pos.y = groundAt(a.pos.x, a.pos.z, a.pos.y + 2.5).h; a.speed = step;
    if (e && a.action) a.yaw = Math.atan2(e.pos.x - a.pos.x, e.pos.z - a.pos.z);
    else if (step > 0.1) a.yaw = Math.atan2(gx, gz);

    a.cool -= dt;
    if (e && !a.action && a.cool <= 0 && e.pos.distanceTo(a.pos) < 2.9) {
      a.action = { move: 'l3', t: 0 };
      a.delay = 0.22; a.target = e; a.cool = 1.9;
      if (!a.actor.swordDrawn) a.actor.sheathe(false);
    }
    if (a.delay > 0 && a.target) {
      a.delay -= dt;
      if (a.delay <= 0) {
        const tgt = a.target; a.target = null;
        if (tgt && !tgt.dead && tgt.pos.distanceTo(a.pos) < 3.4) {
          applyHit(a, tgt, Object.assign({}, MOVES.l3, { dmg: 10 }), 'l3');
          ALLIES.link = { ally: a.id, t: 2, target: tgt };
          G.emit('allyHit', { ally: a.id, target: tgt });
        }
      }
    }
    if (a.action) { a.action.t += dt; if (a.action.t > 0.62) a.action = null; }
    a.actor.root.position.copy(a.pos); a.actor.root.rotation.y = a.yaw;
    a.actor.lod(G.camera.position.distanceTo(a.pos));
    a.actor.animate(dt, { speed: a.speed, stance: 'guard', action: a.action, air: false, hurtT: 0, dashT: 0, downT: 0, block: 0 });
  }
}

/* Vérifié par game.js au moment où Sora touche : la fenêtre est de 2 s. */
export function combinedReady() { return !!(ALLIES.link && ALLIES.link.t > 0); }

export function fireCombined(tgt) {
  if (!ALLIES || !ALLIES.link) return null;
  const id = ALLIES.link.ally; ALLIES.link = null;
  const pair = PAIRS[id] || FALLBACK;
  ALLIES.lastPair = pair.name;
  const p = tgt ? new THREE.Vector3(tgt.pos.x, tgt.pos.y + 1.2, tgt.pos.z) : G.pl.pos.clone();
  slowmo(0.32, 1.25); ring(p, pair.color, 2.2); sparks(p, 46, pair.color, 9);
  const ally = ALLIES.list.find((a) => a.id === id);
  if (ally) { ally.action = { move: pair.move, t: 0 }; ally.actor.sheathe(false); }
  return { name: pair.name, line: pair.line, color: pair.color };
}
