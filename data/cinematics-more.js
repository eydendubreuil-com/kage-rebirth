/* KAGE: REBIRTH — cinématiques des dix-sept personnages restants.
 *
 * Même schéma que data/cinematics.js ; le moteur est cinematics.js (voir son
 * en-tête pour la liste des événements). Chaque scène est jouable telle quelle
 * dans test-cinematiques.html : aucune n'est une esquisse.
 *
 * Les clips disponibles sur les GLB : idle, walk, run, attack_slash,
 * attack_punch, attack_kick, block, hit, dodge, death, victory, bow.
 * Les noms de son viennent de audio.js (S).
 */

export const CINEMATICS_MORE = {
  /* ================================================================ TETSU */
  tetsu: {
    title: 'TETSU — Écrasement de fer',
    duration: 9.4,
    cast: [{ id: 'tetsu', at: [0, 0], face: 0 }],
    cam: [
      { t: 0.0, pos: [3.4, 1.05, 5.6], look: [0, 1.15, 0], fov: 31 },
      { t: 2.2, pos: [2.5, 1.2, 4.2], look: [0, 1.4, 0], fov: 33 },
      { t: 4.4, pos: [1.7, 0.6, 3.1], look: [0, 0.95, 0.4], fov: 36 },
      { t: 6.6, pos: [3.5, 1.4, 5.1], look: [0, 1.05, 0.2], fov: 31 },
      { t: 9.4, pos: [4.2, 1.5, 6.0], look: [0, 1.05, 0], fov: 30 },
    ],
    events: [
      { t: 0.0, do: 'fade', to: 0, dur: 1.6 },
      { t: 0.8, do: 'snd', name: 'step' },
      { t: 1.6, do: 'act', id: 'tetsu', act: 'walk', to: [0, -0.6], speed: 1.05 },
      { t: 3.4, do: 'act', id: 'tetsu', act: 'idle', face: 0 },
      { t: 3.9, do: 'slow', scale: 0.4, dur: 0.55 },
      { t: 4.0, do: 'act', id: 'tetsu', act: 'attack', move: 'heavy', face: 0 },
      { t: 4.05, do: 'snd', name: 'swish' },
      { t: 4.5, do: 'snd', name: 'hit' },
      { t: 4.55, do: 'fx', kind: 'ring', at: [0, 0, 0.9], color: '#e8e4da', r: 8, dur: 0.8 },
      { t: 4.55, do: 'fx', kind: 'dust', at: [0, 0.15, 0.9], n: 44, color: '#cfc9bd' },
      { t: 4.6, do: 'shake', amp: 0.12 },
      { t: 5.6, do: 'act', id: 'tetsu', act: 'idle' },
      { t: 7.2, do: 'fade', to: 1, dur: 1.5, color: '#000000' },
    ],
    subs: [
      { t: 1.4, dur: 2.4, text: 'La montagne ne frappe pas vite.', speaker: 'Tetsu' },
      { t: 4.9, dur: 2.4, text: 'Elle tombe. Une fois.', speaker: 'Tetsu' },
    ],
  },

  /* ================================================================ AKANE */
  akane: {
    title: 'AKANE — Danse écarlate',
    duration: 9.9,
    cast: [{ id: 'akane', at: [0, 0], face: 0 }],
    cam: [
      { t: 0.0, pos: [2.8, 1.25, 4.5], look: [0, 1.15, 0], fov: 32 },
      { t: 2.4, pos: [4.0, 1.15, 2.7], look: [0, 1.2, 0], fov: 33 },
      { t: 4.6, pos: [2.1, 1.0, 4.9], look: [0, 1.05, 0], fov: 35 },
      { t: 7.0, pos: [3.7, 1.4, 4.7], look: [0, 1.2, 0], fov: 31 },
      { t: 9.9, pos: [4.5, 1.5, 5.5], look: [0, 1.1, 0], fov: 30 },
    ],
    events: [
      { t: 0.0, do: 'fade', to: 0, dur: 1.4 },
      { t: 0.7, do: 'snd', name: 'draw' },
      { t: 0.9, do: 'act', id: 'akane', act: 'walk', to: [0.2, -0.4], speed: 1.2 },
      { t: 2.6, do: 'act', id: 'akane', act: 'idle', face: 0 },
      { t: 3.0, do: 'slow', scale: 0.45, dur: 0.5 },
      { t: 3.05, do: 'act', id: 'akane', act: 'attack', move: 'l2', face: 0 },
      { t: 3.1, do: 'snd', name: 'swish' },
      { t: 3.65, do: 'act', id: 'akane', act: 'attack', move: 'l3', face: 2.2 },
      { t: 3.7, do: 'snd', name: 'swish' },
      { t: 4.05, do: 'line', color: '#f2efe6', dur: 0.3 },
      { t: 4.1, do: 'fx', kind: 'embers', at: [0, 0.3, 0.6], n: 22, color: '#e08a3c' },
      { t: 4.9, do: 'act', id: 'akane', act: 'idle', face: 0.4 },
      { t: 5.2, do: 'slow', scale: 1, dur: 0.01 },
      { t: 8.6, do: 'fade', to: 1, dur: 1.3, color: '#000000' },
    ],
    subs: [
      { t: 1.2, dur: 2.2, text: 'Deux lames, un seul geste.', speaker: 'Akane' },
      { t: 4.4, dur: 2.2, text: 'Ne compte pas les coups. Compte le feu.', speaker: 'Akane' },
    ],
  },

  /* ================================================================= NAGI */
  nagi: {
    title: 'NAGI — Calme absolu',
    duration: 10.4,
    cast: [{ id: 'nagi', at: [0, 0], face: 0 }],
    cam: [
      { t: 0.0, pos: [3.3, 1.2, 5.0], look: [0, 1.2, 0], fov: 31 },
      { t: 3.6, pos: [2.0, 1.35, 3.1], look: [0, 1.4, 0], fov: 34 },
      { t: 6.4, pos: [2.4, 1.3, 3.5], look: [0, 1.35, 0], fov: 33 },
      { t: 10.4, pos: [4.1, 1.45, 5.6], look: [0, 1.1, 0], fov: 31 },
    ],
    events: [
      { t: 0.0, do: 'fade', to: 0, dur: 1.7 },
      { t: 0.0, do: 'weather', kind: 'petals', dur: 9.4, rate: 24, color: '#efe6df' },
      { t: 1.5, do: 'snd', name: 'bird' },
      { t: 3.2, do: 'clip', id: 'nagi', name: 'block', dur: 1.4 },
      { t: 3.25, do: 'snd', name: 'ui' },
      { t: 4.8, do: 'clip', id: 'nagi', name: 'idle', dur: 0.6 },
      { t: 5.3, do: 'clip', id: 'nagi', name: 'bow', once: true, dur: 2.2 },
      { t: 7.9, do: 'clip', id: 'nagi', name: 'idle', dur: 0.8 },
      { t: 8.7, do: 'fade', to: 1, dur: 1.5, color: '#000000' },
    ],
    subs: [
      { t: 1.6, dur: 2.4, text: 'Le vent ne se dépêche pas.', speaker: 'Nagi' },
      { t: 5.9, dur: 2.6, text: 'Il ne se met pas en retard non plus.', speaker: 'Nagi' },
    ],
  },

  /* ================================================================ HISUI */
  hisui: {
    title: 'HISUI — Le souffle du bambou',
    duration: 10.0,
    cast: [{ id: 'hisui', at: [0, 0], face: 0 }],
    cam: [
      { t: 0.0, pos: [3.1, 1.15, 4.8], look: [0, 1.15, 0], fov: 32 },
      { t: 3.4, pos: [2.0, 1.3, 3.0], look: [0, 1.45, 0], fov: 34 },
      { t: 6.2, pos: [2.6, 1.35, 3.6], look: [0, 1.4, 0], fov: 33 },
      { t: 10.0, pos: [4.0, 1.45, 5.4], look: [0, 1.1, 0], fov: 31 },
    ],
    events: [
      { t: 0.0, do: 'fade', to: 0, dur: 1.5 },
      { t: 0.0, do: 'weather', kind: 'petals', dur: 9.0, rate: 16, color: '#dfe8dd' },
      { t: 1.0, do: 'act', id: 'hisui', act: 'walk', to: [0, -0.3], speed: 0.8 },
      { t: 3.2, do: 'act', id: 'hisui', act: 'idle', face: 0 },
      { t: 3.8, do: 'clip', id: 'hisui', name: 'block', dur: 1.5 },
      { t: 4.2, do: 'fx', kind: 'mist', at: [0.1, 1.3, 0.3], n: 26, color: '#9fc2a6', r: 0.5 },
      { t: 4.3, do: 'snd', name: 'ui' },
      { t: 5.6, do: 'clip', id: 'hisui', name: 'idle', dur: 0.6 },
      { t: 6.2, do: 'clip', id: 'hisui', name: 'bow', once: true, dur: 2.2 },
      { t: 8.6, do: 'fade', to: 1, dur: 1.4, color: '#000000' },
    ],
    subs: [
      { t: 1.7, dur: 2.6, text: 'Le bambou ne résiste pas. Il revient.', speaker: 'Hisui' },
      { t: 6.4, dur: 2.2, text: 'C’est toute la leçon.', speaker: 'Hisui' },
    ],
  },

  /* ================================================================= YUKI */
  yuki: {
    title: 'YUKI — Lame de givre',
    duration: 10.4,
    cast: [{ id: 'yuki', at: [0, 0], face: 0 }],
    cam: [
      { t: 0.0, pos: [3.6, 1.3, 5.2], look: [0, 1.2, 0], fov: 30 },
      { t: 3.4, pos: [2.2, 1.25, 3.4], look: [0, 1.35, 0], fov: 33 },
      { t: 5.4, pos: [2.6, 1.0, 4.2], look: [0, 1.1, 0], fov: 35 },
      { t: 8.0, pos: [3.4, 1.45, 5.0], look: [0, 1.2, 0], fov: 31 },
      { t: 10.4, pos: [4.3, 1.55, 5.9], look: [0, 1.1, 0], fov: 30 },
    ],
    events: [
      { t: 0.0, do: 'fade', to: 0, dur: 1.5 },
      { t: 0.0, do: 'weather', kind: 'snow', dur: 9.6, rate: 55, color: '#eef4f7' },
      { t: 0.9, do: 'act', id: 'yuki', act: 'walk', to: [0.3, -0.6], speed: 1.0 },
      { t: 3.4, do: 'act', id: 'yuki', act: 'idle', face: 0 },
      { t: 3.9, do: 'slow', scale: 0.5, dur: 0.45 },
      { t: 4.0, do: 'act', id: 'yuki', act: 'attack', move: 'l3', face: 0 },
      { t: 4.05, do: 'snd', name: 'swish' },
      { t: 4.45, do: 'line', color: '#dceaf2', dur: 0.35 },
      { t: 4.5, do: 'fx', kind: 'mist', at: [0, 0.7, 0.8], n: 38, color: '#dbe9f0', r: 0.9 },
      { t: 4.55, do: 'snd', name: 'clang' },
      { t: 5.4, do: 'act', id: 'yuki', act: 'idle', face: 0 },
      { t: 6.4, do: 'clip', id: 'yuki', name: 'bow', once: true, dur: 2.0 },
      { t: 8.8, do: 'fade', to: 1, dur: 1.5, color: '#000000' },
    ],
    subs: [
      { t: 1.8, dur: 2.4, text: 'Ici, la neige efface les pas.', speaker: 'Yuki' },
      { t: 5.0, dur: 2.4, text: 'Ce qu’elle n’efface pas, coupe-le.', speaker: 'Yuki' },
    ],
  },

  /* ================================================================ TSUKI */
  tsuki: {
    title: 'TSUKI — Croissant argenté',
    duration: 10.2,
    cast: [{ id: 'tsuki', at: [0, 0], face: 0 }],
    cam: [
      { t: 0.0, pos: [3.8, 1.1, 5.4], look: [0, 1.1, 0], fov: 30 },
      { t: 3.2, pos: [2.3, 1.15, 3.6], look: [0, 1.3, 0], fov: 33 },
      { t: 5.0, pos: [1.9, 0.9, 3.2], look: [0, 1.05, 0.5], fov: 35 },
      { t: 7.6, pos: [3.5, 1.5, 5.0], look: [0, 1.2, 0], fov: 31 },
      { t: 10.2, pos: [4.4, 1.55, 5.8], look: [0, 1.1, 0], fov: 30 },
    ],
    events: [
      { t: 0.0, do: 'fade', to: 0, dur: 1.5 },
      { t: 0.0, do: 'fx', kind: 'mist', at: [0, 0.2, 0], n: 50, color: '#b9bec9', r: 3.0 },
      { t: 1.0, do: 'act', id: 'tsuki', act: 'walk', to: [0, -0.5], speed: 1.1 },
      { t: 3.2, do: 'act', id: 'tsuki', act: 'idle', face: 0 },
      { t: 3.8, do: 'slow', scale: 0.35, dur: 0.6 },
      { t: 3.9, do: 'act', id: 'tsuki', act: 'attack', move: 'l3', face: 0 },
      { t: 3.95, do: 'snd', name: 'swish' },
      { t: 4.35, do: 'line', color: '#eef0f4', dur: 0.4 },
      { t: 4.4, do: 'fx', kind: 'sparks', at: [0, 1.2, 0.9], n: 28, color: '#dfe2ea' },
      { t: 4.45, do: 'snd', name: 'clang' },
      { t: 4.5, do: 'shake', amp: 0.05 },
      { t: 5.3, do: 'act', id: 'tsuki', act: 'idle', face: 0 },
      { t: 6.0, do: 'clip', id: 'tsuki', name: 'bow', once: true, dur: 2.2 },
      { t: 8.7, do: 'fade', to: 1, dur: 1.5, color: '#000000' },
    ],
    subs: [
      { t: 1.7, dur: 2.4, text: 'La lune ne montre que le bord des choses.', speaker: 'Tsuki' },
      { t: 4.9, dur: 2.6, text: 'Le reste, c’est à toi de le deviner.', speaker: 'Tsuki' },
    ],
  },

  /* ================================================================= KAGE */
  kage: {
    title: 'KAGE — Pas d’ombre',
    duration: 8.4,
    cast: [{ id: 'kage', at: [0, 0], face: 0 }],
    cam: [
      { t: 0.0, pos: [3.2, 1.15, 4.9], look: [0, 1.15, 0], fov: 31 },
      { t: 2.4, pos: [2.6, 1.2, 4.2], look: [0, 1.3, -0.6], fov: 33 },
      { t: 5.0, pos: [3.4, 1.35, 4.6], look: [0, 1.15, -0.4], fov: 32 },
      { t: 8.4, pos: [4.2, 1.45, 5.2], look: [0, 1.0, -0.6], fov: 31 },
    ],
    events: [
      { t: 0.0, do: 'fade', to: 0, dur: 1.2 },
      { t: 1.2, do: 'hide', id: 'kage', on: true },
      { t: 1.25, do: 'fx', kind: 'mist', at: [0, 0.1, 0], n: 40, color: '#b7b9bd', r: 1.0 },
      { t: 1.3, do: 'snd', name: 'dash' },
      { t: 2.5, do: 'place', id: 'kage', at: [0.2, -1.3], face: Math.PI },
      { t: 2.55, do: 'hide', id: 'kage', on: false },
      { t: 2.6, do: 'fx', kind: 'mist', at: [0.2, 0.1, -1.3], n: 34, color: '#b7b9bd', r: 0.9 },
      { t: 2.8, do: 'slow', scale: 0.4, dur: 0.5 },
      { t: 2.85, do: 'act', id: 'kage', act: 'attack', move: 'l3', face: Math.PI },
      { t: 2.9, do: 'snd', name: 'swish' },
      { t: 3.3, do: 'line', color: '#f0ece2', dur: 0.3 },
      { t: 3.35, do: 'snd', name: 'clang' },
      { t: 4.4, do: 'act', id: 'kage', act: 'idle', face: Math.PI },
      { t: 5.2, do: 'hide', id: 'kage', on: true },
      { t: 5.25, do: 'fx', kind: 'mist', at: [0.2, 0.6, -1.3], n: 30, color: '#a9abaf', r: 1.1 },
      { t: 6.0, do: 'fade', to: 1, dur: 1.4, color: '#000000' },
    ],
    subs: [
      { t: 1.0, dur: 2.2, text: 'L’ombre n’a pas de pas.', speaker: 'Kage' },
      { t: 4.7, dur: 2.2, text: 'Elle a seulement déjà frappé.', speaker: 'Kage' },
    ],
  },

  /* ================================================================== IWA */
  iwa: {
    title: 'IWA — Chute de montagne',
    duration: 9.9,
    cast: [{ id: 'iwa', at: [0, 0], face: 0 }],
    cam: [
      { t: 0.0, pos: [4.0, 1.15, 6.0], look: [0, 1.25, 0], fov: 30 },
      { t: 2.8, pos: [2.8, 1.25, 4.4], look: [0, 1.5, 0], fov: 32 },
      { t: 4.4, pos: [2.0, 0.65, 3.4], look: [0, 1.0, 0.5], fov: 36 },
      { t: 6.4, pos: [4.0, 1.6, 5.6], look: [0, 1.15, 0.2], fov: 30 },
      { t: 9.9, pos: [4.8, 1.6, 6.4], look: [0, 1.05, 0], fov: 29 },
    ],
    events: [
      { t: 0.0, do: 'fade', to: 0, dur: 1.6 },
      { t: 0.9, do: 'snd', name: 'step' },
      { t: 0.9, do: 'act', id: 'iwa', act: 'walk', to: [0, -0.5], speed: 0.9 },
      { t: 3.1, do: 'act', id: 'iwa', act: 'idle', face: 0 },
      { t: 3.6, do: 'slow', scale: 0.4, dur: 0.6 },
      { t: 3.65, do: 'act', id: 'iwa', act: 'attack', move: 'heavy', face: 0 },
      { t: 3.7, do: 'snd', name: 'swish' },
      { t: 4.15, do: 'snd', name: 'hit' },
      { t: 4.2, do: 'fx', kind: 'ring', at: [0, 0, 1.0], color: '#dcd7cc', r: 9, dur: 0.9 },
      { t: 4.2, do: 'fx', kind: 'dust', at: [0, 0.2, 1.0], n: 54, color: '#cfcabd' },
      { t: 4.25, do: 'shake', amp: 0.2 },
      { t: 5.3, do: 'act', id: 'iwa', act: 'idle' },
      { t: 6.0, do: 'clip', id: 'iwa', name: 'bow', once: true, dur: 2.2 },
      { t: 8.5, do: 'fade', to: 1, dur: 1.5, color: '#000000' },
    ],
    subs: [
      { t: 1.8, dur: 2.2, text: 'Tout en haut, l’air est mince.', speaker: 'Iwa' },
      { t: 4.7, dur: 2.4, text: 'En bas, il n’y a plus rien.', speaker: 'Iwa' },
    ],
  },

  /* ================================================================= SORA */
  sora: {
    title: 'SORA — L’enfant de la vallée',
    duration: 10.6,
    cast: [{ id: 'sora', at: [0, 0], face: 0 }],
    cam: [
      { t: 0.0, pos: [3.6, 1.1, 5.6], look: [0, 1.1, 0], fov: 30 },
      { t: 3.2, pos: [2.3, 1.3, 3.5], look: [0, 1.35, 0], fov: 33 },
      { t: 6.0, pos: [2.9, 1.2, 4.2], look: [0, 1.2, 0], fov: 32 },
      { t: 10.6, pos: [4.2, 1.5, 6.0], look: [0, 1.05, 0], fov: 30 },
    ],
    events: [
      { t: 0.0, do: 'fade', to: 0, dur: 1.4 },
      { t: 0.0, do: 'weather', kind: 'petals', dur: 10, rate: 18, color: '#f0ddd8' },
      { t: 1.0, do: 'act', id: 'sora', act: 'walk', to: [0, -0.4], speed: 1.3 },
      { t: 3.0, do: 'act', id: 'sora', act: 'idle', face: 0 },
      { t: 3.4, do: 'clip', id: 'sora', name: 'victory', once: true, dur: 2.6 },
      { t: 4.2, do: 'snd', name: 'quest' },
      { t: 7.2, do: 'clip', id: 'sora', name: 'bow', once: true, dur: 2.0 },
      { t: 9.2, do: 'fade', to: 1, dur: 1.4, color: '#000000' },
    ],
    subs: [
      { t: 1.5, dur: 2.6, text: 'Je m’appelle Sora. Je viens de la vallée des cerisiers.', speaker: 'Sora' },
      { t: 4.0, dur: 2.2, text: 'Et je ne recule plus.', speaker: 'Sora' },
    ],
  },

  /* ================================================================ AKIRA */
  akira: {
    title: 'AKIRA — Le poing du dojo',
    duration: 9.8,
    cast: [{ id: 'akira', at: [0, 0], face: 0 }],
    cam: [
      { t: 0.0, pos: [3.4, 1.15, 5.2], look: [0, 1.2, 0], fov: 31 },
      { t: 2.8, pos: [2.2, 1.3, 3.6], look: [0, 1.4, 0], fov: 34 },
      { t: 4.6, pos: [2.9, 1.1, 4.4], look: [0, 1.15, 0], fov: 33 },
      { t: 9.8, pos: [4.1, 1.5, 5.8], look: [0, 1.05, 0], fov: 30 },
    ],
    events: [
      { t: 0.0, do: 'fade', to: 0, dur: 1.3 },
      { t: 0.9, do: 'act', id: 'akira', act: 'walk', to: [0, -0.4], speed: 1.4 },
      { t: 2.9, do: 'act', id: 'akira', act: 'idle', face: 0 },
      { t: 3.2, do: 'clip', id: 'akira', name: 'attack_punch', once: true, dur: 0.7 },
      { t: 3.25, do: 'snd', name: 'hit' },
      { t: 3.95, do: 'clip', id: 'akira', name: 'attack_kick', once: true, dur: 0.8 },
      { t: 4.0, do: 'snd', name: 'hit' },
      { t: 4.2, do: 'shake', amp: 0.06 },
      { t: 5.0, do: 'clip', id: 'akira', name: 'victory', once: true, dur: 2.4 },
      { t: 7.6, do: 'clip', id: 'akira', name: 'idle', dur: 0.6 },
      { t: 8.4, do: 'fade', to: 1, dur: 1.4, color: '#000000' },
    ],
    subs: [
      { t: 1.4, dur: 2.2, text: 'Tu es en retard, Sora.', speaker: 'Akira' },
      { t: 5.3, dur: 2.2, text: 'Ça, ça n’a pas changé.', speaker: 'Akira' },
    ],
  },

  /* ================================================================== REI */
  rei: {
    title: 'REI — Celle qui se souvient',
    duration: 7.6,
    cast: [{ id: 'rei', at: [0, 0], face: 0 }],
    cam: [
      { t: 0.0, pos: [3.2, 1.15, 5.0], look: [0, 1.15, 0], fov: 31 },
      { t: 2.6, pos: [2.1, 1.25, 3.4], look: [0, 1.35, 0], fov: 34 },
      { t: 4.4, pos: [2.8, 1.1, 4.0], look: [0, 1.1, 0], fov: 33 },
      { t: 7.6, pos: [3.9, 1.45, 5.4], look: [0, 1.05, 0], fov: 31 },
    ],
    events: [
      { t: 0.0, do: 'fade', to: 0, dur: 1.6 },
      { t: 2.0, do: 'snd', name: 'ui' },
      { t: 2.6, do: 'slow', scale: 0.3, dur: 0.55 },
      { t: 2.65, do: 'act', id: 'rei', act: 'attack', move: 'l3', face: 0 },
      { t: 2.7, do: 'snd', name: 'swish' },
      { t: 3.1, do: 'line', color: '#f2f0ea', dur: 0.35 },
      { t: 3.15, do: 'snd', name: 'clang' },
      { t: 3.2, do: 'fx', kind: 'sparks', at: [0, 1.2, 0.7], n: 20, color: '#e9e6de' },
      { t: 3.9, do: 'act', id: 'rei', act: 'idle', face: 0 },
      { t: 5.6, do: 'fade', to: 1, dur: 1.6, color: '#000000' },
    ],
    subs: [
      { t: 0.9, dur: 2.4, text: 'Elle se souvient de cette cour.', speaker: null },
      { t: 3.9, dur: 2.4, text: 'D’un pont. D’un nom. Pas du sien.', speaker: null },
    ],
  },

  /* ================================================================= HANA */
  hana: {
    title: 'HANA — La maîtresse du vent',
    duration: 9.2,
    cast: [{ id: 'hana', at: [0, 0], face: 0 }],
    cam: [
      { t: 0.0, pos: [3.4, 1.15, 5.2], look: [0, 1.15, 0], fov: 31 },
      { t: 2.8, pos: [2.2, 1.3, 3.5], look: [0, 1.35, 0], fov: 34 },
      { t: 5.4, pos: [2.7, 1.2, 3.9], look: [0, 1.25, 0], fov: 33 },
      { t: 9.2, pos: [4.0, 1.45, 5.5], look: [0, 1.05, 0], fov: 30 },
    ],
    events: [
      { t: 0.0, do: 'fade', to: 0, dur: 1.2 },
      { t: 0.0, do: 'weather', kind: 'petals', dur: 8.4, rate: 14, color: '#f6e4e2' },
      { t: 0.8, do: 'act', id: 'hana', act: 'walk', to: [0, -0.3], speed: 1.9 },
      { t: 2.6, do: 'act', id: 'hana', act: 'idle', face: 0 },
      { t: 3.2, do: 'clip', id: 'hana', name: 'bow', once: true, dur: 1.8 },
      { t: 5.2, do: 'clip', id: 'hana', name: 'idle', dur: 0.7 },
      { t: 6.0, do: 'snd', name: 'bird' },
      { t: 7.4, do: 'fade', to: 1, dur: 1.4, color: '#000000' },
    ],
    subs: [
      { t: 1.3, dur: 2.2, text: 'Cent quarante marches. Toujours.', speaker: 'Hana' },
      { t: 3.9, dur: 2.4, text: 'Un jour, je te les ferai payer.', speaker: 'Hana' },
    ],
  },

  /* ================================================================ DESHI */
  deshi: {
    title: 'DESHI — Entrée et défaite',
    duration: 8.6,
    cast: [{ id: 'deshi', at: [0, 0], face: 0 }],
    cam: [
      { t: 0.0, pos: [3.0, 1.2, 5.0], look: [0, 1.2, 0], fov: 32 },
      { t: 3.0, pos: [2.2, 1.3, 3.6], look: [0, 1.35, 0], fov: 34 },
      { t: 5.2, pos: [3.0, 1.05, 4.4], look: [0, 0.95, 0], fov: 33 },
      { t: 8.6, pos: [3.9, 1.35, 5.4], look: [0, 1.05, 0], fov: 31 },
    ],
    events: [
      { t: 0.0, do: 'fade', to: 0, dur: 1.2 },
      { t: 0.8, do: 'act', id: 'deshi', act: 'walk', to: [0, -0.3], speed: 1.2 },
      { t: 2.7, do: 'act', id: 'deshi', act: 'idle', face: 0 },
      { t: 3.2, do: 'clip', id: 'deshi', name: 'attack_slash', once: true, dur: 0.8 },
      { t: 3.25, do: 'snd', name: 'swish' },
      { t: 3.9, do: 'clip', id: 'deshi', name: 'hit', once: true, dur: 0.5 },
      { t: 3.95, do: 'snd', name: 'hit' },
      { t: 4.0, do: 'shake', amp: 0.05 },
      { t: 4.5, do: 'clip', id: 'deshi', name: 'death', once: true, dur: 2.4 },
      { t: 6.6, do: 'fade', to: 1, dur: 1.5, color: '#000000' },
    ],
    subs: [
      { t: 1.4, dur: 2.0, text: 'Je m’entraîne depuis l’aube.', speaker: 'Deshi' },
      { t: 4.4, dur: 1.6, text: 'Ah.', speaker: 'Deshi' },
    ],
  },

  /* ================================================================ RONIN */
  ronin: {
    title: 'RÔNIN — Entrée et défaite',
    duration: 9.0,
    cast: [{ id: 'ronin', at: [0, 0], face: 0 }],
    cam: [
      { t: 0.0, pos: [3.3, 1.15, 5.2], look: [0, 1.15, 0], fov: 31 },
      { t: 3.2, pos: [2.3, 1.25, 3.7], look: [0, 1.35, 0], fov: 34 },
      { t: 5.4, pos: [3.0, 1.0, 4.5], look: [0, 0.9, 0], fov: 33 },
      { t: 9.0, pos: [4.0, 1.35, 5.6], look: [0, 1.0, 0], fov: 31 },
    ],
    events: [
      { t: 0.0, do: 'fade', to: 0, dur: 1.4 },
      { t: 0.9, do: 'act', id: 'ronin', act: 'walk', to: [0, 0.2], speed: 0.85 },
      { t: 3.2, do: 'act', id: 'ronin', act: 'idle', face: 0 },
      { t: 3.7, do: 'clip', id: 'ronin', name: 'attack_slash', once: true, dur: 0.85 },
      { t: 3.75, do: 'snd', name: 'swish' },
      { t: 4.4, do: 'clip', id: 'ronin', name: 'hit', once: true, dur: 0.5 },
      { t: 4.45, do: 'snd', name: 'hit' },
      { t: 4.9, do: 'clip', id: 'ronin', name: 'death', once: true, dur: 2.4 },
      { t: 7.1, do: 'fade', to: 1, dur: 1.5, color: '#000000' },
    ],
    subs: [
      { t: 1.6, dur: 2.4, text: 'Un sabre sans maître rouille vite.', speaker: 'Rônin' },
      { t: 4.7, dur: 1.8, text: 'Il rouille vite.', speaker: 'Rônin' },
    ],
  },

  /* =============================================================== SHONIN */
  shonin: {
    title: 'SHONIN — Entrée et défaite',
    duration: 7.4,
    cast: [{ id: 'shonin', at: [0, 0], face: 0 }],
    cam: [
      { t: 0.0, pos: [3.1, 1.15, 5.0], look: [0, 1.15, 0], fov: 32 },
      { t: 2.8, pos: [2.3, 1.3, 3.7], look: [0, 1.35, 0], fov: 34 },
      { t: 4.4, pos: [3.2, 1.05, 4.6], look: [0, 1.0, 0], fov: 34 },
      { t: 7.4, pos: [4.1, 1.3, 5.5], look: [0, 0.95, 0], fov: 32 },
    ],
    events: [
      { t: 0.0, do: 'fade', to: 0, dur: 1.2 },
      { t: 0.8, do: 'act', id: 'shonin', act: 'walk', to: [0, 0.4], speed: 0.7 },
      { t: 2.8, do: 'act', id: 'shonin', act: 'idle', face: 0 },
      { t: 3.2, do: 'clip', id: 'shonin', name: 'hit', once: true, dur: 0.5 },
      { t: 3.25, do: 'snd', name: 'hit' },
      { t: 3.7, do: 'snd', name: 'coin' },
      { t: 3.75, do: 'fx', kind: 'sparks', at: [0, 0.9, 0.5], n: 14, color: '#c2a269' },
      { t: 3.9, do: 'act', id: 'shonin', act: 'run', to: [4.0, 4.6], speed: 4.0 },
      { t: 4.0, do: 'snd', name: 'step' },
      { t: 5.8, do: 'fade', to: 1, dur: 1.4, color: '#000000' },
    ],
    subs: [
      { t: 1.4, dur: 2.2, text: 'Marchandises de qualité…', speaker: 'Shonin' },
      { t: 3.4, dur: 1.8, text: '— enfin, presque.', speaker: 'Shonin' },
    ],
  },

  /* ============================================================== SANZOKU */
  sanzoku: {
    title: 'SANZOKU — Entrée et défaite',
    duration: 9.4,
    cast: [{ id: 'sanzoku', at: [0, 0], face: 0 }],
    cam: [
      { t: 0.0, pos: [3.4, 1.1, 5.4], look: [0, 1.15, 0], fov: 31 },
      { t: 3.0, pos: [2.3, 1.2, 3.8], look: [0, 1.35, 0], fov: 34 },
      { t: 5.4, pos: [3.1, 1.0, 4.6], look: [0, 0.9, 0], fov: 33 },
      { t: 9.4, pos: [4.2, 1.35, 5.8], look: [0, 1.0, 0], fov: 31 },
    ],
    events: [
      { t: 0.0, do: 'fade', to: 0, dur: 1.2 },
      { t: 0.9, do: 'act', id: 'sanzoku', act: 'walk', to: [0, -0.2], speed: 1.5 },
      { t: 2.9, do: 'act', id: 'sanzoku', act: 'idle', face: 0 },
      { t: 3.3, do: 'clip', id: 'sanzoku', name: 'attack_slash', once: true, dur: 0.9 },
      { t: 3.35, do: 'snd', name: 'swish' },
      { t: 4.0, do: 'clip', id: 'sanzoku', name: 'attack_slash', once: true, dur: 0.9 },
      { t: 4.05, do: 'snd', name: 'swish' },
      { t: 4.5, do: 'clip', id: 'sanzoku', name: 'hit', once: true, dur: 0.5 },
      { t: 4.55, do: 'snd', name: 'hit' },
      { t: 5.0, do: 'clip', id: 'sanzoku', name: 'death', once: true, dur: 2.6 },
      { t: 7.6, do: 'fade', to: 1, dur: 1.5, color: '#000000' },
    ],
    subs: [
      { t: 1.5, dur: 2.0, text: 'Ta bourse ou ta tête.', speaker: 'Sanzoku' },
      { t: 4.2, dur: 1.4, text: '… Ah.', speaker: 'Sanzoku' },
    ],
  },

  /* ============================================================= WASURERU */
  wasureru: {
    title: 'WASURERU — L’oublié',
    duration: 10.0,
    cast: [{ id: 'wasureru', at: [0, 0], face: 0 }],
    cam: [
      { t: 0.0, pos: [3.6, 1.2, 5.4], look: [0, 1.1, 0], fov: 31 },
      { t: 3.4, pos: [2.4, 1.3, 3.8], look: [0, 1.3, 0], fov: 34 },
      { t: 5.6, pos: [2.9, 1.15, 4.3], look: [0, 1.15, 0], fov: 33 },
      { t: 10.0, pos: [4.2, 1.4, 5.8], look: [0, 0.95, 0], fov: 31 },
    ],
    events: [
      { t: 0.0, do: 'fade', to: 0, dur: 1.8 },
      { t: 0.3, do: 'fx', kind: 'mist', at: [0, 0.1, 0], n: 50, color: '#c9c7c1', r: 2.2 },
      { t: 0.6, do: 'lift', id: 'wasureru', y: 0.26, dur: 2.5 },
      { t: 2.4, do: 'act', id: 'wasureru', act: 'walk', to: [0, -0.6], speed: 0.8 },
      { t: 4.2, do: 'act', id: 'wasureru', act: 'idle', face: 0 },
      { t: 4.4, do: 'snd', name: 'ui' },
      { t: 4.6, do: 'fx', kind: 'mist', at: [0, 0.6, 0.4], n: 34, color: '#cfcdc7', r: 1.2 },
      { t: 5.4, do: 'clip', id: 'wasureru', name: 'death', once: true, dur: 2.6 },
      { t: 5.45, do: 'fx', kind: 'mist', at: [0, 0.8, 0.2], n: 40, color: '#d5d3cd', r: 1.5 },
      { t: 7.6, do: 'hide', id: 'wasureru', on: true },
      { t: 7.7, do: 'fx', kind: 'mist', at: [0, 0.5, 0], n: 30, color: '#bdbab4', r: 2.0 },
      { t: 8.4, do: 'fade', to: 1, dur: 1.6, color: '#000000' },
    ],
    subs: [
      { t: 1.2, dur: 2.4, text: '… rentrer avant la nuit …', speaker: 'Wasureru' },
      { t: 4.6, dur: 2.4, text: '… rentrer avant la nuit …', speaker: 'Wasureru' },
    ],
  },
};

export const CINEMATICS_MORE_IDS = Object.keys(CINEMATICS_MORE);
