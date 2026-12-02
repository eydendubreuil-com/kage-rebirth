/* KAGE: REBIRTH — quêtes personnelles des alliés
   Chaque héros ouvre sa propre histoire quand la confiance atteint 40 :
   un objectif dans les vallées, puis une veillée près du feu pour conclure. */
import { ST, QUESTS, startQuest, save, dialog } from './story.js?v=20261221';
import { G, notify } from './game.js?v=20261221';
import { CHARS } from './regions.js?v=20261221';
import { have } from './forge.js?v=20261221';
import { addTrust } from './relations.js?v=20261221';
import { QUETES_PERSONNELLES } from './data/quetes_personnelles.js?v=20261221';

/* Seuil de confiance à partir duquel un allié se confie. */
export const PERSO_TRUST_MIN = 40;

const relicTotal = () => Object.values(ST.relics || {}).reduce((a, b) => a + (b || 0), 0);
const viewTotal = () => Object.keys(ST.views || {}).length;
const campfireCount = (hero) => ST.flags['campfire_' + hero] || 0;

/* Compteur de veillées au moment où la quête démarre : seule une veillée
   d'après compte, sinon une conversation déjà faite validerait l'étape. */
function baseOf(id) { return ST.quests[id]?.base || 0; }

function progressOf(id, step) {
  if (step.kind === 'relics') return Math.min(step.n, relicTotal()) + ' / ' + step.n;
  if (step.kind === 'mats') return Math.min(step.n, have(G.pl, step.mat)) + ' / ' + step.n;
  if (step.kind === 'views') return Math.min(step.n, viewTotal()) + ' / ' + step.n;
  return '';
}

function done(id, hero, step) {
  if (step.kind === 'relics') return relicTotal() >= step.n;
  if (step.kind === 'mats') return have(G.pl, step.mat) >= step.n;
  if (step.kind === 'views') return viewTotal() >= step.n;
  return campfireCount(hero) - baseOf(id) >= 1;
}

/* Les définitions vivent dans data/quetes_personnelles.js ; on les enregistre
   dans QUESTS pour que le journal, le suivi et l'avancement marchent comme
   les autres quêtes, sans code parallèle. */
export function initPersonalQuests() {
  for (const hero in QUETES_PERSONNELLES) {
    const def = QUETES_PERSONNELLES[hero], id = def.id;
    const steps = def.steps.map((s, i) => {
      const st = { text: s.text, progress: () => progressOf(id, s), check: () => done(id, hero, s) };
      if (i === def.steps.length - 1) {
        /* la dernière veillée : la confiance promise et le mot de la fin */
        st.end = () => {
          addTrust(hero, def.trust, 'quête personnelle');
          notify((CHARS[hero]?.name || hero) + ' · ' + (def.title || 'quête personnelle'), 'gold');
        };
      }
      return st;
    });
    QUESTS[id] = { title: def.title, kind: 'Personnelle', steps, reward: def.reward || {} };
  }
}

/* Proposition affichée au feu de camp quand l'allié est assez proche. */
export function persoChoiceFor(hero) {
  const def = QUETES_PERSONNELLES[hero];
  if (!def || ST.quests[def.id]) return null;
  if ((ST.relations?.[hero] ?? 20) < PERSO_TRUST_MIN) return null;
  const name = CHARS[hero]?.name || hero;
  return { t: 'Se confier à ' + name, f: () => confide(hero) };
}

/* La confidence : l'allié raconte, la quête s'ouvre. La veillée est consommée
   pour ce soir, mais elle ne compte pas comme celle qui conclut la quête. */
export function confide(hero) {
  const def = QUETES_PERSONNELLES[hero];
  if (!def || ST.quests[def.id]) return;
  ST.campfire = ST.campfire || { day: 0, done: {} };
  if (ST.campfire.day !== (ST.day || 1)) { ST.campfire.day = ST.day || 1; ST.campfire.done = {}; }
  ST.campfire.done[hero] = true;
  const base = campfireCount(hero);
  dialog(def.intro, null, () => {
    startQuest(def.id);
    if (ST.quests[def.id]) { ST.quests[def.id].base = base; save(true); }
  });
}

/* Vrai quand la quête n'attend plus que la veillée de conclusion. */
export function persoOutroPending(hero) {
  const def = QUETES_PERSONNELLES[hero];
  if (!def) return false;
  const q = ST.quests[def.id];
  return !!q && !q.done && q.step === 1;
}

export const PERSONAL_QUESTS = QUETES_PERSONNELLES;
