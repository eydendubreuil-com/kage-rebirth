/* KAGE: REBIRTH — données des cinématiques.
 *
 * Deux cinématiques sont jouables ici (kuro, raiden) ; les autres sont décrites
 * en attente (wip) pour que la page les liste sans mentir sur leur état.
 *
 * Le canon vient de story.js / regions.js : Kuro est le maître du dojo de
 * l'Ombre (pluie, lanternes, « la pluie efface les traces, pas les dettes »),
 * Raiden celui du dojo du Tonnerre, un dojo sans toit (« on ne bloque pas la
 * foudre, on décide où elle tombe »).
 */

import { CINEMATICS_MORE } from './cinematics-more.js?v=20261221';

export const CINEMATICS = {
  /* ================================================================= KURO */
  kuro: {
    title: 'KURO — Coupe silencieuse',
    duration: 10.6,
    cast: [{ id: 'kuro', at: [0, 0], face: 0 }],
    cam: [
      { t: 0.0, pos: [3.8, 0.85, 5.9], look: [0, 1.15, 0], fov: 29 },
      { t: 2.6, pos: [2.3, 1.05, 3.6], look: [0, 1.35, 0], fov: 31 },
      { t: 4.1, pos: [0.95, 1.52, 2.05], look: [0, 1.62, 0], fov: 33 },
      { t: 5.3, pos: [1.7, 1.32, 2.7], look: [0, 1.28, 0], fov: 37 },
      { t: 7.3, pos: [3.3, 0.72, 5.0], look: [0, 1.0, 0], fov: 33 },
      { t: 10.6, pos: [4.4, 1.35, 6.4], look: [0, 1.0, 0], fov: 29 },
    ],
    events: [
      { t: 0.0, do: 'fade', to: 0, dur: 1.8 },
      { t: 0.0, do: 'weather', kind: 'rain', dur: 10, rate: 120, color: '#93a9be' },
      { t: 0.6, do: 'fx', kind: 'mist', at: [0, 0, 0], n: 70, color: '#aebcc6', r: 1.6 },
      { t: 1.4, do: 'snd', name: 'step' },
      { t: 2.2, do: 'look', id: 'kuro', at: [0, 1.5, 3.2] },
      { t: 3.1, do: 'snd', name: 'ui' },
      { t: 5.0, do: 'slow', scale: 0.3, dur: 0.75 },
      { t: 5.05, do: 'act', id: 'kuro', act: 'attack', move: 'l3' },
      { t: 5.1, do: 'snd', name: 'swish' },
      { t: 5.45, do: 'shake', amp: 0.035 },
      { t: 5.95, do: 'line', color: '#ffffff', dur: 0.34 },
      { t: 5.98, do: 'snd', name: 'clang' },
      { t: 6.35, do: 'fx', kind: 'sparks', at: [0.2, 1.25, 0.35], n: 26, color: '#e9f1ff' },
      { t: 6.6, do: 'act', id: 'kuro', act: 'idle', face: 0 },
      { t: 7.2, do: 'fx', kind: 'mist', at: [0, 0, 0], n: 50, color: '#a8b6c0', r: 1.3 },
      { t: 9.3, do: 'fade', to: 1, dur: 1.1, color: '#000000' },
    ],
    subs: [
      { t: 2.5, dur: 2.3, text: 'Tu as traversé le col. Peu le font sans lanterne.' },
      { t: 4.6, dur: 1.5, text: 'Ici, on ne demande pas ton nom.' },
      { t: 6.5, dur: 2.6, text: "L'ombre se souvient de tout, elle.", speaker: 'Kuro' },
    ],
  },

  /* =============================================================== RAIDEN */
  raiden: {
    title: 'RAIDEN — Foudre divine',
    duration: 9.2,
    cast: [{ id: 'raiden', at: [0, 0], face: 0 }],
    cam: [
      { t: 0.0, pos: [3.0, 1.0, 5.4], look: [0, 1.2, 0], fov: 30 },
      { t: 1.2, pos: [2.1, 1.28, 3.4], look: [0, 1.35, 0], fov: 32 },
      { t: 3.0, pos: [1.9, 1.42, 3.0], look: [0, 1.4, 0], fov: 34 },
      { t: 4.3, pos: [2.6, 1.05, 4.4], look: [0, 1.15, 0], fov: 36 },
      { t: 4.55, pos: [2.5, 1.05, 4.6], look: [-0.4, 1.0, 1.4], fov: 34 },
      { t: 5.6, pos: [3.1, 0.85, 5.1], look: [-0.3, 1.05, 1.4], fov: 32 },
      { t: 9.2, pos: [2.2, 1.45, 3.6], look: [0, 1.35, 0], fov: 33 },
    ],
    events: [
      { t: 0.0, do: 'hide', id: 'raiden', on: true },
      { t: 0.0, do: 'fade', to: 0, dur: 0.5 },
      { t: 0.0, do: 'weather', kind: 'rain', dur: 9, rate: 150, color: '#9fb4c8' },
      { t: 0.25, do: 'fx', kind: 'bolt', at: [0.1, 0, 0.5], color: '#fff3b0', amp: 0.45 },
      { t: 0.45, do: 'hide', id: 'raiden', on: false },
      { t: 0.45, do: 'face', id: 'raiden', angle: 'cam' },
      { t: 1.5, do: 'act', id: 'raiden', act: 'walk', to: [0.15, 2.1], speed: 1.15 },
      { t: 2.7, do: 'act', id: 'raiden', act: 'idle' },
      { t: 2.9, do: 'snd', name: 'ui' },
      { t: 3.4, do: 'act', id: 'raiden', act: 'attack', move: 'l1' },
      { t: 3.4, do: 'snd', name: 'swish' },
      { t: 3.95, do: 'act', id: 'raiden', act: 'attack', move: 'l3' },
      { t: 3.95, do: 'snd', name: 'swish' },
      { t: 4.35, do: 'slow', scale: 0.28, dur: 0.6 },
      { t: 4.4, do: 'fx', kind: 'bolt', at: [-0.4, 0, 1.4], color: '#ffe86b', amp: 0.7 },
      { t: 4.45, do: 'move', id: 'raiden', to: [-0.45, 1.4], dur: 0.16, speed: 9, face: 0 },
      { t: 4.5, do: 'slow', scale: 1, dur: 0.01 },
      { t: 4.7, do: 'fx', kind: 'ring', at: [-0.45, 0, 1.4], color: '#ffd34d', r: 7, dur: 0.75 },
      { t: 4.7, do: 'fx', kind: 'sparks', at: [-0.45, 1.0, 1.4], n: 48, color: '#ffe86b' },
      { t: 4.7, do: 'shake', amp: 0.22 },
      { t: 5.1, do: 'fx', kind: 'embers', at: [-0.45, 0, 1.4], n: 26, color: '#ffcf5a' },
      { t: 5.9, do: 'clip', id: 'raiden', name: 'victory', once: true, dur: 2.5 },
      { t: 6.2, do: 'weather', kind: 'rain', dur: 0 },
      { t: 8.2, do: 'fade', to: 1, dur: 0.9, color: '#000000' },
    ],
    subs: [
      { t: 0.7, dur: 1.6, text: "L'orage est à moi.", speaker: 'Raiden' },
      { t: 2.2, dur: 1.6, text: 'Mon dojo n’a pas de toit.' },
      { t: 6.0, dur: 2.2, text: 'On ne bloque pas la foudre. On décide où elle tombe.', speaker: 'Raiden' },
    ],
  },
};

/* Intentions d'origine des dix-sept scènes, gardées comme référence : elles
   sont désormais toutes jouables (data/cinematics-more.js). */
export const PENDING = {
  tetsu: { title: 'Écrasement de fer', beat: 'Frappe le sol à deux mains, la poussière se lève.', special: 'Onde de choc au sol.' },
  akane: { title: 'Danse écarlate', beat: 'Tourne dans les flammes, ses deux lames s’allument.', special: 'Série de coups circulaires.' },
  nagi: { title: 'Calme absolu', beat: 'Assis au bord de l’eau, se lève sans bruit.', special: 'Contre parfait, aucune agitation.' },
  hisui: { title: 'Lame de jade', beat: 'Une feuille de jade tombe, il l’attrape.', special: 'Fente élégante, reflets verts et dorés.' },
  yuki: { title: 'Lame de givre', beat: 'La neige tombe, il avance sans laisser de traces.', special: 'Gel au sol et brume.' },
  tsuki: { title: 'Croissant argenté', beat: 'La lune se lève derrière lui, ses lames brillent.', special: 'Grand arc de lumière.' },
  kage: { title: "Pas d'ombre", beat: 'On ne le voit pas : une voix, une ombre.', special: 'Disparition, attaque dans le dos.' },
  iwa: { title: 'Chute de montagne', beat: 'Il porte son marteau géant, la montagne tremble.', special: 'Coup de marteau et pluie de pierres.' },
  sora: { title: 'Entrée — l’enfant de la vallée', beat: 'Présentation courte, écharpe qui flotte.', special: 'Pose de victoire.' },
  akira: { title: 'Entrée — le poing du dojo', beat: 'Présentation courte, aucun geste inutile.', special: 'Pose de victoire.' },
  rei: { title: 'Entrée — celle qui se souvient', beat: 'Présentation courte, immobilité avant la coupe.', special: 'Pose de victoire.' },
  hana: { title: 'Entrée — la maîtresse du vent', beat: 'Présentation courte, petits pas rebondissants.', special: 'Pose de victoire.' },
  deshi: { title: 'Entrée et défaite', beat: 'Forme de manuel, un peu raide.', special: 'Défaite.' },
  ronin: { title: 'Entrée et défaite', beat: 'Fatigué mais efficace.', special: 'Défaite, poussière aux pieds.' },
  shonin: { title: 'Entrée et défaite', beat: 'Marche en se balançant sous sa charge.', special: 'Lâche son sac et fuit.' },
  sanzoku: { title: 'Entrée et défaite', beat: 'Brutal et sauvage, coups larges.', special: 'Défaite.' },
  wasureru: { title: 'Entrée et défaite', beat: 'Flotte, les pieds ne touchent pas le sol.', special: 'Se dissout en brume.' },
};

/* Les dix-sept autres scènes vivent dans leur propre fichier de données. */
Object.assign(CINEMATICS, CINEMATICS_MORE);

export const READY = ['kuro', 'raiden', ...Object.keys(CINEMATICS_MORE)];
