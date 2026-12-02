/* KAGE: REBIRTH — les villageois vieillissent
   Kai grandit au fil des jours de jeu et se met à parler autrement ; Sadao
   ralentit et change de répliques passé une semaine. Les changements sont
   réels (échelle du modèle, vitesse, dialogue) et persistent. */
import { G } from './game.js?v=20261221';
import { ST } from './story.js?v=20261221';

function npcById(id) { return G.npcs.find((n) => n.def && n.def.id === id); }

const KAI_LATE = [
  'J\'ai grandi, tu sais. Je porte la lame de mon père, maintenant.',
  'Un jour je monterai au dojo. Pas pour jouer : pour de vrai.',
];
const SADAO_LATE = [
  'Mes jambes se souviennent mieux que ma tête. C\'est l\'âge.',
  'J\'ai vu trois KAGE TRIAL dans ma vie. Celui-ci sent le changement.',
];

export function applyAging(quiet) {
  const day = ST.day || 1;
  const kai = npcById('kai');
  if (kai) {
    const s = Math.min(0.97, 0.66 + day * 0.006);
    kai.actor.root.scale.setScalar(s);
    kai.def.scale = s;
    if (day >= 8 && !kai.aged) {
      kai.aged = true; kai.def.barks = (kai.def.barks || []).concat(KAI_LATE);
      if (!quiet) G.emit('toast', { text: 'Kai a grandi depuis ton arrivée.', kind: 'place' });
    }
  }
  const sadao = npcById('sadao');
  if (sadao) {
    if (day >= 8 && !sadao.aged) {
      sadao.aged = true;
      sadao.def.speed = (sadao.def.speed || 1.3) * 0.78;
      sadao.def.barks = (sadao.def.barks || []).concat(SADAO_LATE);
      if (!quiet) G.emit('toast', { text: 'Sadao marche plus lentement qu\'à ton arrivée.', kind: 'place' });
    }
  }
}

export function initAging() { G.on('newday', () => applyAging(false)); }
