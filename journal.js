/* KAGE: REBIRTH — journal de Sora
   S'écrit tout seul : à chaque étape de quête franchie, à chaque quête
   terminée, à chaque duel de maître gagné, à chaque sanctuaire apaisé et à
   chaque point de vue. Deux ou trois phrases à la première personne, datées du
   jour de jeu. */
import { G } from './game.js?v=20261221';
import { ST, QUESTS } from './story.js?v=20261221';
import { W } from './world.js?v=20261221';

export function journalAdd(title, text) {
  ST.journal = ST.journal || [];
  const t = W.time || 0, h = Math.floor(t), m = Math.floor((t - h) * 60);
  ST.journal.unshift({ day: ST.day || 1, h: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, title, text });
  if (ST.journal.length > 80) ST.journal.length = 80;
  G.emit('journal');
}

function sig() {
  const out = {};
  for (const [id, q] of Object.entries(ST.quests || {})) out[id] = { step: q.step, done: !!q.done };
  return out;
}

export function initJournal() {
  let prev = sig();
  G.on('quests', () => {
    const now = sig();
    for (const [id, s] of Object.entries(now)) {
      const old = prev[id], Q = QUESTS[id];
      if (!Q) continue;
      if (!old) {
        journalAdd('Une histoire commence', `« ${Q.title} ». On m'a dit quoi faire ; le reste dépend de moi.`);
      } else if (!old.done && s.done) {
        journalAdd(Q.title, `C'est fini. « ${Q.title} » ne me réveillera plus la nuit.`);
      } else if (s.step > old.step) {
        const st = Q.steps[s.step] || Q.steps[Q.steps.length - 1];
        journalAdd(Q.title, st && st.text ? `Une étape de plus : ${st.text.replace(/^[A-Z]/, (c) => c.toLowerCase())}` : 'Une étape de plus.');
      }
    }
    prev = now;
  });
  G.on('yield', (e) => {
    if (!e || !e.name) return;
    journalAdd('Duel', `${e.name} a cédé. Je ne sais pas si j'ai gagné quelque chose, ou seulement appris.`);
  });
  G.on('sanctuary', () => journalAdd('Sanctuaire', 'Les trois braises brûlent dans le bon ordre. Je me sens plus solide qu\'hier.'));
  G.on('viewSeen', (v) => journalAdd('Point de vue', `Je me suis assis à ${v.name}. Le vent y fait un bruit que je n'oublierai pas.`));
  G.on('duelWon', () => journalAdd('Duel d\'honneur', 'La lame est restée dans le fourreau après le dernier coup. C\'est ça, gagner.'));
}

export function journalHTML() {
  const list = ST.journal || [];
  if (!list.length) return '<h3>Journal</h3><p class="qd" style="color:var(--mute)">Rien encore. Le journal s\'écrit tout seul : quêtes, duels, sanctuaires, points de vue.</p>';
  return '<h3>Journal de Sora</h3><p class="qd" style="color:var(--mute);margin-bottom:14px">Écrit à la première personne, daté du jour de jeu.</p>'
    + list.map((e) => `<div class="q"><div class="qk">Jour ${e.day} · ${e.h}</div><div class="qt">${e.title}</div><div class="qd">${e.text}</div></div>`).join('');
}
