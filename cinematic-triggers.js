/* KAGE: REBIRTH — où et quand s'ouvrent les cinématiques jouables.
 *
 * Module de données : aucun code de jeu ici, seulement les correspondances.
 * Chaque scène ne se joue qu'une fois ; le moteur note son passage dans
 * ST.flags['cine_vue_' + id] (une ancienne sauvegarde sans ces drapeaux
 * verra simplement les scènes se déclencher à la première occasion).
 */

/* Premier entretien avec un maître : la scène d'entrée de son dojo. */
export const CINE_BY_REGION = {
  kage: 'kuro',    /* Quartier des Ombres — Maître Kuro */
  yama: 'tetsu',   /* Mont du Silence — Maître Tetsu */
  akai: 'akane',   /* Forteresse Écarlate — Maître Akane */
  mizu: 'nagi',    /* Temple de l'Eau — Maître Nagi */
  hisui: 'hisui',  /* Sanctuaire de Jade — Maître Hisui */
  yuki: 'yuki',    /* Village de Neige — Maître Yuki */
  raiden: 'raiden',/* Plateau de la Foudre — Maître Raiden */
  tsuki: 'tsuki',  /* Champs de Lune — Maître Tsuki */
  mugen: 'kage',   /* Dojo du Vide — Kage */
};

/* Tenanciers : Iwa tient la forge du Mont du Silence. */
export const CINE_BY_SHOP = { yama: 'iwa' };

/* Première mise à terre d'un type d'adversaire (type interne de game.js). */
export const CINE_BY_FOE = { ronin: 'ronin', brute: 'sanzoku', scout: 'wasureru' };

/* Le marchand Shonin et les disciples ont leur entrée au premier dialogue. */
export const CINE_SHONIN = 'shonin';
export const CINE_DISCIPLE = 'deshi';

/* Les quatre héros jouables : entrée la première fois qu'on les prend en main. */
export const CINE_HEROES = ['sora', 'akira', 'rei', 'hana'];

/* Clé de sauvegarde d'une scène déjà vue. */
export const cineFlag = (id) => 'cine_vue_' + id;
