/* KAGE: REBIRTH — profils de mouvement.
 *
 * Un profil ne remplace aucune animation : il module celles qui existent déjà
 * (Actor.animate). Toutes les valeurs sont des multiplicateurs ou des valeurs
 * absolues en unités du jeu (mètres, secondes, radians), sauf mention.
 *
 * Unités et bornes utiles :
 *   locomotion.walk/run   vitesse au sol en m/s (la démo s'en sert ; le jeu garde
 *                         son équilibrage et n'utilise que le rythme visuel)
 *   gait.stride           1 = amplitude de foulée normale (0,7 .. 1,4)
 *   gait.cadence          1 = fréquence de pas normale (0,6 .. 1,3)
 *   gait.bounce           1 = rebond normal du bassin (0 .. 2)
 *   gait.footLift         1 = levé de pied normal
 *   gait.armSwing         1 = balancement des bras normal (0 = bras collés)
 *   gait.glide            0 = pose nette, 1 = glisse (les pieds quittent peu le sol)
 *   weight.impact         0 = pas silencieux, 1 = appui lourd (secousse + poussière)
 *   weight.inertia        1 = démarrage/arrêt normal, >1 = masses qui traînent
 *   posture.lean          inclinaison du dos en radians (0,1 ≈ 6°)
 *   posture.crouch        abaissement du bassin en mètres
 *   posture.sway          balancement latéral du bassin (1 = normal)
 *   idle.breath/depth     fréquence et amplitude de la respiration à l'arrêt
 *   idle.drift            micro-mouvements d'appui quand le personnage ne bouge pas
 *   attack.windup         >1 = anticipation plus longue, <1 = départ immédiat
 *   attack.strike         >1 = frappe plus sèche (le geste couvre plus vite)
 *   attack.recover        >1 = récupération plus longue
 *   attack.snap           raideur d'application de la pose (1 = normal)
 *   dodge.style           'pas' | 'glisse' | 'bond' | 'vol' | 'blink'
 *   dodge.dist/time/dip   distance, durée et abaissement du corps
 *   hurt.flinch/recoil    amplitude du recul et de l'encaissement
 *   death.fall            vitesse de chute au sol
 *   cloth.*               poids des tissus (foulard, haori, cheveux, cape, manches)
 *   cloth.lag             retard du tissu (1 = normal, 1,5 = flotte)
 *   trail.color/width/alpha  traînée de lame
 *   shake.step/hit/heavy  secousse de caméra (0 = rien, 1 = normale)
 *   fx.dust/mist/sparks   intensité des particules au sol, brume, étincelles
 *   fx.ghost              transparence fantomatique (0 = opaque, 0,4 = spectre)
 */
export const DEFAULTS = {
  locomotion: { walk: 1.55, run: 4.2 },
  gait: { stride: 1, cadence: 1, bounce: 1, footLift: 1, armSwing: 1, glide: 0 },
  weight: { impact: 0.35, inertia: 1, land: 1 },
  posture: { lean: 0.03, crouch: 0, sway: 1, head: 0 },
  idle: { breath: 1, depth: 1, drift: 1, blink: 1 },
  attack: { windup: 1, strike: 1, recover: 1, snap: 1 },
  dodge: { style: 'pas', dist: 1, time: 1, dip: 0.08 },
  hurt: { flinch: 1, recoil: 1 },
  death: { fall: 1 },
  cloth: { scarf: 1, haori: 1, hair: 1, cape: 1, sleeve: 1, lag: 1 },
  trail: { color: '#f4f1ea', width: 1, alpha: 0.75 },
  shake: { step: 0, hit: 1, heavy: 1 },
  fx: { dust: 0, dustColor: '#c9bba0', mist: 0, mistColor: '#cfe0e8', sparks: 0, sparkColor: '#ffd9a0', ghost: 0 },
};

export const PROFILES = {
  /* ------------------------------------------------------------------ héros */
  sora: {
    note: 'Équilibré et déterminé : appuis nets, écharpe qui flotte, coups directs.',
    locomotion: { walk: 1.62, run: 4.35 },
    gait: { stride: 1.02, cadence: 1, bounce: 1, footLift: 1, armSwing: 1, glide: 0 },
    weight: { impact: 0.5, inertia: 1, land: 1 },
    posture: { lean: 0.035, crouch: 0.005, sway: 1, head: 0 },
    idle: { breath: 1.05, depth: 1.05, drift: 1 },
    attack: { windup: 0.9, strike: 1.1, recover: 0.9, snap: 1.05 },
    dodge: { style: 'pas', dist: 1, time: 0.95, dip: 0.09 },
    hurt: { flinch: 1, recoil: 1 },
    cloth: { scarf: 1.45, haori: 1, hair: 1.05, cape: 1, sleeve: 1, lag: 1.1 },
    trail: { color: '#f2eee6', width: 1, alpha: 0.8 },
    shake: { step: 0.03, hit: 1, heavy: 1.2 },
    fx: { dust: 0.12, dustColor: '#cbbda2', sparks: 8, sparkColor: '#ffe6b8' },
  },

  akira: {
    note: 'Économe et précis : aucun geste inutile, coups courts, récupération minime.',
    locomotion: { walk: 1.5, run: 3.95 },
    gait: { stride: 1.06, cadence: 0.95, bounce: 0.8, footLift: 0.9, armSwing: 0.5, glide: 0 },
    weight: { impact: 0.55, inertia: 1.15, land: 1.05 },
    posture: { lean: 0.015, crouch: 0.012, sway: 0.55, head: -0.02 },
    idle: { breath: 0.75, depth: 0.65, drift: 0.4, blink: 0.8 },
    attack: { windup: 0.75, strike: 1.3, recover: 0.5, snap: 1.2 },
    dodge: { style: 'pas', dist: 0.85, time: 0.8, dip: 0.07 },
    hurt: { flinch: 0.7, recoil: 0.5 },
    cloth: { scarf: 0.6, haori: 0.9, hair: 0.6, cape: 1, sleeve: 0.7, lag: 0.85 },
    trail: { color: '#e9e4d6', width: 0.9, alpha: 0.7 },
    shake: { step: 0.02, hit: 0.85, heavy: 1 },
    fx: { dust: 0.06, dustColor: '#c4b79c', sparks: 6, sparkColor: '#f2ead6' },
  },

  rei: {
    note: 'Léger et fluide : immobilité avant la coupe, déplacement silencieux, une seule frappe.',
    locomotion: { walk: 1.72, run: 4.9 },
    gait: { stride: 1.1, cadence: 1.08, bounce: 0.45, footLift: 0.75, armSwing: 0.45, glide: 0.15 },
    weight: { impact: 0.12, inertia: 0.8, land: 0.75 },
    posture: { lean: 0.02, crouch: 0.01, sway: 0.4, head: 0 },
    idle: { breath: 0.55, depth: 0.4, drift: 0.15, blink: 0.7 },
    attack: { windup: 1.35, strike: 2, recover: 0.75, snap: 1.15 },
    dodge: { style: 'glisse', dist: 1.35, time: 0.9, dip: 0.04 },
    hurt: { flinch: 0.8, recoil: 0.85 },
    cloth: { scarf: 0.8, haori: 1, hair: 0.95, cape: 1, sleeve: 0.85, lag: 0.85 },
    trail: { color: '#dfe9f2', width: 0.85, alpha: 0.55 },
    shake: { step: 0, hit: 0.6, heavy: 0.8 },
    fx: { dust: 0.03, dustColor: '#cfd6cf', mist: 0.18, mistColor: '#dbe7ef', sparks: 5, sparkColor: '#e6f0f8' },
  },

  hana: {
    note: 'Vive et enjouée : petits pas rebondissants, gestes un peu imparfaits.',
    locomotion: { walk: 1.66, run: 4.45 },
    gait: { stride: 0.85, cadence: 1.32, bounce: 1.8, footLift: 1.2, armSwing: 1.35, glide: 0 },
    weight: { impact: 0.3, inertia: 0.8, land: 0.9 },
    posture: { lean: 0.05, crouch: 0.008, sway: 1.5, head: 0.03 },
    idle: { breath: 1.5, depth: 1.4, drift: 1.4, blink: 1.2 },
    attack: { windup: 0.95, strike: 0.95, recover: 1.1, snap: 0.9 },
    dodge: { style: 'pas', dist: 1.15, time: 0.85, dip: 0.1 },
    hurt: { flinch: 1.2, recoil: 1.05 },
    cloth: { scarf: 1.1, haori: 1.15, hair: 1.2, cape: 1, sleeve: 1.25, lag: 1.1 },
    trail: { color: '#f6d7dd', width: 0.95, alpha: 0.7 },
    shake: { step: 0.03, hit: 0.9, heavy: 1 },
    fx: { dust: 0.15, dustColor: '#e0c9bc', sparks: 6, sparkColor: '#ffd9e2' },
  },

  /* ----------------------------------------------------------------- maîtres */
  kuro: {
    note: 'Calme puis soudain : longues pauses, frappes brutales sans mouvement parasite.',
    locomotion: { walk: 1.45, run: 4.0 },
    gait: { stride: 1.05, cadence: 0.9, bounce: 0.6, footLift: 0.85, armSwing: 0.35, glide: 0 },
    weight: { impact: 0.45, inertia: 1.2, land: 1.1 },
    posture: { lean: 0.02, crouch: 0.02, sway: 0.3, head: 0 },
    idle: { breath: 0.45, depth: 0.5, drift: 0.12, blink: 0.5 },
    attack: { windup: 1.5, strike: 1.65, recover: 0.85, snap: 1.25 },
    dodge: { style: 'pas', dist: 0.9, time: 1, dip: 0.06 },
    hurt: { flinch: 0.6, recoil: 0.45 },
    cloth: { scarf: 0.7, haori: 1, hair: 0.7, cape: 1, sleeve: 0.7, lag: 0.7 },
    trail: { color: '#cfd6dd', width: 1, alpha: 0.6 },
    shake: { step: 0.02, hit: 0.9, heavy: 1.3 },
    fx: { dust: 0.05, dustColor: '#a8a49c', mist: 0.12, mistColor: '#c3ccd4', sparks: 7, sparkColor: '#e3e9ef' },
  },

  tetsu: {
    note: 'Lent et lourd : pas qui résonnent, chaque coup fait trembler sol et caméra.',
    locomotion: { walk: 1.22, run: 3.2 },
    gait: { stride: 1.28, cadence: 0.72, bounce: 0.55, footLift: 0.8, armSwing: 0.65, glide: 0 },
    weight: { impact: 1.6, inertia: 1.7, land: 1.5 },
    posture: { lean: 0.06, crouch: 0.03, sway: 0.8, head: 0.01 },
    idle: { breath: 0.7, depth: 1.6, drift: 0.6, blink: 0.8 },
    attack: { windup: 1.55, strike: 0.85, recover: 1.5, snap: 0.8 },
    dodge: { style: 'pas', dist: 0.7, time: 1.3, dip: 0.15 },
    hurt: { flinch: 0.5, recoil: 0.9 },
    death: { fall: 0.8 },
    cloth: { scarf: 0.7, haori: 1.1, hair: 0, cape: 1, sleeve: 0.9, lag: 1.35 },
    trail: { color: '#d8c9a8', width: 1.2, alpha: 0.7 },
    shake: { step: 0.13, hit: 1.5, heavy: 2.3 },
    fx: { dust: 0.55, dustColor: '#b9a88c', sparks: 9, sparkColor: '#e8d9b4' },
  },

  akane: {
    note: 'Danse à deux lames : rotations rapides, haori qui tournoie, traînées rouges.',
    locomotion: { walk: 1.7, run: 4.6 },
    gait: { stride: 0.98, cadence: 1.22, bounce: 1, footLift: 1.05, armSwing: 1.1, glide: 0.1 },
    weight: { impact: 0.4, inertia: 0.9, land: 0.9 },
    posture: { lean: 0.03, crouch: 0.01, sway: 1.35, head: 0.02 },
    idle: { breath: 1.1, depth: 0.9, drift: 1.1 },
    attack: { windup: 0.75, strike: 1.35, recover: 0.8, snap: 1.15 },
    dodge: { style: 'glisse', dist: 1.45, time: 0.8, dip: 0.05 },
    hurt: { flinch: 0.9, recoil: 0.9 },
    cloth: { scarf: 0.8, haori: 1.9, hair: 1.4, cape: 1, sleeve: 1.2, lag: 1.15 },
    trail: { color: '#e2513f', width: 1.2, alpha: 0.95 },
    shake: { step: 0.02, hit: 1, heavy: 1.2 },
    fx: { dust: 0.05, dustColor: '#c9a89a', sparks: 13, sparkColor: '#ff6a4a' },
  },

  nagi: {
    note: 'Très lent et équilibré : bâton, contres et esquives minimales, aucune agitation.',
    locomotion: { walk: 1.2, run: 3.0 },
    gait: { stride: 1.12, cadence: 0.8, bounce: 0.4, footLift: 0.75, armSwing: 0.28, glide: 0.1 },
    weight: { impact: 0.3, inertia: 1.4, land: 1.2 },
    posture: { lean: 0.035, crouch: 0.02, sway: 0.5, head: 0.01 },
    idle: { breath: 0.6, depth: 0.9, drift: 0.3, blink: 0.8 },
    attack: { windup: 1.25, strike: 0.9, recover: 1.25, snap: 0.85 },
    dodge: { style: 'pas', dist: 0.6, time: 1.25, dip: 0.06 },
    hurt: { flinch: 0.6, recoil: 0.45 },
    cloth: { scarf: 0.7, haori: 1, hair: 0.8, cape: 1, sleeve: 1.15, lag: 1.25 },
    trail: { color: '#bcd3c8', width: 0.9, alpha: 0.6 },
    shake: { step: 0.04, hit: 0.7, heavy: 0.9 },
    fx: { dust: 0.14, dustColor: '#b9c3b4', sparks: 6, sparkColor: '#cfe0d2' },
  },

  hisui: {
    note: 'Élégant et circulaire : gestes amples, reflets dorés, jamais pressé.',
    locomotion: { walk: 1.55, run: 4.1 },
    gait: { stride: 1.15, cadence: 0.95, bounce: 0.7, footLift: 0.95, armSwing: 0.85, glide: 0.15 },
    weight: { impact: 0.3, inertia: 1.2, land: 1 },
    posture: { lean: 0.02, crouch: 0.005, sway: 0.9, head: 0 },
    idle: { breath: 0.85, depth: 0.9, drift: 0.7 },
    attack: { windup: 1.2, strike: 1.1, recover: 1.15, snap: 0.9 },
    dodge: { style: 'glisse', dist: 1.1, time: 1.1, dip: 0.04 },
    hurt: { flinch: 0.75, recoil: 0.7 },
    cloth: { scarf: 0.9, haori: 1.5, hair: 1.1, cape: 1, sleeve: 1.4, lag: 1.25 },
    trail: { color: '#e6c46a', width: 1.05, alpha: 0.8 },
    shake: { step: 0.02, hit: 0.8, heavy: 1 },
    fx: { dust: 0.06, dustColor: '#c8c0a8', sparks: 9, sparkColor: '#f0d488' },
  },

  yuki: {
    note: 'Glisse au lieu de marcher : précis, glacials, brume froide aux pieds.',
    locomotion: { walk: 1.5, run: 4.2 },
    gait: { stride: 1.22, cadence: 0.85, bounce: 0.2, footLift: 0.55, armSwing: 0.4, glide: 0.75 },
    weight: { impact: 0.08, inertia: 0.85, land: 0.7 },
    posture: { lean: 0.01, crouch: 0.012, sway: 0.4, head: 0 },
    idle: { breath: 0.5, depth: 0.5, drift: 0.35, blink: 0.8 },
    attack: { windup: 1.1, strike: 1.25, recover: 0.95, snap: 1.1 },
    dodge: { style: 'glisse', dist: 1.55, time: 1.0, dip: 0.02 },
    hurt: { flinch: 0.7, recoil: 0.6 },
    cloth: { scarf: 0.8, haori: 1.1, hair: 1.2, cape: 1.5, sleeve: 0.9, lag: 1.4 },
    trail: { color: '#cfe9f5', width: 0.95, alpha: 0.7 },
    shake: { step: 0, hit: 0.7, heavy: 0.9 },
    fx: { dust: 0.02, dustColor: '#dbe6ec', mist: 0.6, mistColor: '#dceaf2', sparks: 6, sparkColor: '#dff2fb' },
  },

  raiden: {
    note: 'Explosif et imprévisible : grands bonds, fentes éclair, étincelles jaunes.',
    locomotion: { walk: 1.75, run: 5.1 },
    gait: { stride: 1.18, cadence: 1.15, bounce: 1.4, footLift: 1.35, armSwing: 1.35, glide: 0.05 },
    weight: { impact: 0.75, inertia: 0.85, land: 1.3 },
    posture: { lean: 0.06, crouch: 0.015, sway: 1.2, head: 0.02 },
    idle: { breath: 1.3, depth: 1.35, drift: 1.6, blink: 1.1 },
    attack: { windup: 0.7, strike: 1.55, recover: 0.7, snap: 1.25 },
    dodge: { style: 'bond', dist: 1.7, time: 0.7, dip: 0.03 },
    hurt: { flinch: 1.2, recoil: 1.15 },
    cloth: { scarf: 0.9, haori: 1.15, hair: 1.1, cape: 1, sleeve: 1.2, lag: 1.05 },
    trail: { color: '#f2d85a', width: 1.2, alpha: 0.95 },
    shake: { step: 0.06, hit: 1.3, heavy: 1.7 },
    fx: { dust: 0.15, dustColor: '#b6a98e', sparks: 18, sparkColor: '#ffe04a' },
  },

  tsuki: {
    note: 'Arcs de lune : grandes frappes en croissant, déplacement presque flottant.',
    locomotion: { walk: 1.5, run: 4.0 },
    gait: { stride: 1.22, cadence: 0.9, bounce: 0.25, footLift: 0.6, armSwing: 0.7, glide: 0.6 },
    weight: { impact: 0.1, inertia: 1, land: 0.8 },
    posture: { lean: 0.02, crouch: 0.01, sway: 0.7, head: 0 },
    idle: { breath: 0.6, depth: 0.6, drift: 0.4 },
    attack: { windup: 1.15, strike: 1.3, recover: 1.05, snap: 1 },
    dodge: { style: 'vol', dist: 1.35, time: 1.05, dip: 0 },
    hurt: { flinch: 0.75, recoil: 0.6 },
    cloth: { scarf: 0.9, haori: 1.3, hair: 1.3, cape: 1.2, sleeve: 1.2, lag: 1.35 },
    trail: { color: '#dfe3ec', width: 1.3, alpha: 0.85 },
    shake: { step: 0, hit: 0.8, heavy: 1 },
    fx: { dust: 0.02, dustColor: '#c9ced8', mist: 0.28, mistColor: '#cfd6e4', sparks: 7, sparkColor: '#eef1f8' },
  },

  kage: {
    note: 'Silencieux et très bas : disparitions et réapparitions dans un flou d’ombre.',
    locomotion: { walk: 1.62, run: 4.75 },
    gait: { stride: 1.12, cadence: 1.1, bounce: 0.18, footLift: 0.6, armSwing: 0.3, glide: 0.85 },
    weight: { impact: 0.05, inertia: 0.8, land: 0.8 },
    posture: { lean: 0.085, crouch: 0.06, sway: 0.3, head: -0.02 },
    idle: { breath: 0.35, depth: 0.3, drift: 0.1, blink: 0.4 },
    attack: { windup: 1.25, strike: 1.7, recover: 0.7, snap: 1.2 },
    dodge: { style: 'blink', dist: 1.8, time: 0.6, dip: 0 },
    hurt: { flinch: 0.5, recoil: 0.4 },
    cloth: { scarf: 1, haori: 1.2, hair: 1, cape: 1.3, sleeve: 0.9, lag: 1.3 },
    trail: { color: '#8f9aae', width: 1, alpha: 0.55 },
    shake: { step: 0, hit: 0.6, heavy: 0.9 },
    fx: { dust: 0, mist: 0.5, mistColor: '#2a2f3a', sparks: 8, sparkColor: '#9aa6bb', ghost: 0.22 },
  },

  iwa: {
    note: 'Géant lent : chaque pas fait trembler, frappes de marteau avec onde de choc.',
    locomotion: { walk: 1.08, run: 2.8 },
    gait: { stride: 1.35, cadence: 0.6, bounce: 0.45, footLift: 0.7, armSwing: 0.55, glide: 0 },
    weight: { impact: 2.2, inertia: 2.1, land: 1.8 },
    posture: { lean: 0.05, crouch: 0.05, sway: 1.1, head: 0.02 },
    idle: { breath: 0.8, depth: 2, drift: 0.5, blink: 0.7 },
    attack: { windup: 1.85, strike: 0.75, recover: 1.8, snap: 0.6 },
    dodge: { style: 'pas', dist: 0.5, time: 1.4, dip: 0.18 },
    hurt: { flinch: 0.35, recoil: 1.1 },
    death: { fall: 0.7 },
    cloth: { scarf: 0.6, haori: 1, hair: 0, cape: 1, sleeve: 0.85, lag: 1.5 },
    trail: { color: '#cbbfa6', width: 1.45, alpha: 0.75 },
    shake: { step: 0.2, hit: 1.8, heavy: 2.7 },
    fx: { dust: 0.75, dustColor: '#a8957a', sparks: 10, sparkColor: '#d8c7a4' },
  },

  /* ------------------------------------------------------------------- types */
  deshi: {
    note: 'Forme de manuel : un peu raide, hésitant, gestes appris.',
    locomotion: { walk: 1.42, run: 3.8 },
    gait: { stride: 0.95, cadence: 1.02, bounce: 1.15, footLift: 1.1, armSwing: 0.9, glide: 0 },
    weight: { impact: 0.35, inertia: 1.05, land: 1 },
    posture: { lean: 0.055, crouch: 0.02, sway: 0.9, head: 0.01 },
    idle: { breath: 1.2, depth: 1.15, drift: 1.1 },
    attack: { windup: 1.35, strike: 0.85, recover: 1.15, snap: 0.9 },
    dodge: { style: 'pas', dist: 0.9, time: 1.05, dip: 0.1 },
    hurt: { flinch: 1.3, recoil: 1.1 },
    cloth: { scarf: 0.8, haori: 0.9, hair: 0.8, cape: 1, sleeve: 0.9, lag: 0.95 },
    trail: { color: '#e8e2d2', width: 0.9, alpha: 0.65 },
    shake: { step: 0.02, hit: 0.9, heavy: 1 },
    fx: { dust: 0.12, dustColor: '#cbbfa6', sparks: 6, sparkColor: '#efe7d4' },
  },

  ronin: {
    note: 'Fatigué mais efficace : économie de mouvement, poussière aux pieds.',
    locomotion: { walk: 1.38, run: 3.7 },
    gait: { stride: 1, cadence: 0.92, bounce: 0.85, footLift: 0.85, armSwing: 0.55, glide: 0 },
    weight: { impact: 0.65, inertia: 1.3, land: 1.15 },
    posture: { lean: 0.07, crouch: 0.03, sway: 0.8, head: 0.02 },
    idle: { breath: 1.1, depth: 1.25, drift: 1, blink: 1.1 },
    attack: { windup: 1.05, strike: 1.15, recover: 0.75, snap: 1.05 },
    dodge: { style: 'pas', dist: 0.95, time: 1, dip: 0.1 },
    hurt: { flinch: 0.9, recoil: 0.9 },
    cloth: { scarf: 0.9, haori: 1, hair: 0.9, cape: 1, sleeve: 0.9, lag: 1.1 },
    trail: { color: '#d6cdb8', width: 1, alpha: 0.65 },
    shake: { step: 0.05, hit: 0.95, heavy: 1.15 },
    fx: { dust: 0.4, dustColor: '#b9a98d', sparks: 7, sparkColor: '#e6dcc4' },
  },

  shonin: {
    note: 'Ne combat pas : se balance sous sa charge et fuit les coups.',
    locomotion: { walk: 1.25, run: 3.5 },
    gait: { stride: 0.9, cadence: 0.95, bounce: 1.25, footLift: 0.8, armSwing: 0.25, glide: 0 },
    weight: { impact: 0.55, inertia: 1.45, land: 1.2 },
    posture: { lean: 0.12, crouch: 0.02, sway: 1.6, head: 0.03 },
    idle: { breath: 1.35, depth: 1.35, drift: 1.3, blink: 1.2 },
    attack: { windup: 1.7, strike: 0.6, recover: 1.7, snap: 0.7 },
    dodge: { style: 'pas', dist: 1.3, time: 0.7, dip: 0.08 },
    hurt: { flinch: 1.5, recoil: 1.3 },
    cloth: { scarf: 0.8, haori: 1, hair: 0.9, cape: 1, sleeve: 1.1, lag: 1.25 },
    trail: { color: '#d9cfae', width: 0.8, alpha: 0.5 },
    shake: { step: 0.05, hit: 1.1, heavy: 1.2 },
    fx: { dust: 0.3, dustColor: '#cbbd9e', sparks: 4, sparkColor: '#ded3b4' },
  },

  sanzoku: {
    note: 'Brutal et sauvage : coups larges mal contrôlés, bagarreur sale.',
    locomotion: { walk: 1.58, run: 4.15 },
    gait: { stride: 1.15, cadence: 1.05, bounce: 1.3, footLift: 1.15, armSwing: 1.5, glide: 0 },
    weight: { impact: 1.1, inertia: 1.45, land: 1.3 },
    posture: { lean: 0.09, crouch: 0.04, sway: 1.7, head: 0.03 },
    idle: { breath: 1.3, depth: 1.5, drift: 1.5, blink: 1.1 },
    attack: { windup: 1.4, strike: 1.25, recover: 1.35, snap: 0.9 },
    dodge: { style: 'pas', dist: 1.1, time: 0.9, dip: 0.12 },
    hurt: { flinch: 0.8, recoil: 1.25 },
    cloth: { scarf: 0.9, haori: 1.1, hair: 1, cape: 1, sleeve: 1.25, lag: 1.2 },
    trail: { color: '#c9b49a', width: 1.3, alpha: 0.7 },
    shake: { step: 0.09, hit: 1.25, heavy: 1.6 },
    fx: { dust: 0.45, dustColor: '#a89073', sparks: 8, sparkColor: '#e2cfae' },
  },

  wasureru: {
    note: 'Fantomatique : flotte, les pieds ne touchent pas vraiment le sol.',
    locomotion: { walk: 1.52, run: 4.0 },
    gait: { stride: 1.1, cadence: 0.82, bounce: 0.05, footLift: 0.35, armSwing: 0.35, glide: 1.5 },
    weight: { impact: 0, inertia: 1.1, land: 0.6 },
    posture: { lean: 0.02, crouch: 0.035, sway: 0.5, head: -0.03 },
    idle: { breath: 0.35, depth: 0.25, drift: 0.25, blink: 0.5 },
    attack: { windup: 1.35, strike: 1.1, recover: 1.25, snap: 0.85 },
    dodge: { style: 'blink', dist: 1.55, time: 0.85, dip: 0 },
    hurt: { flinch: 0.4, recoil: 0.3 },
    death: { fall: 0.6 },
    cloth: { scarf: 1, haori: 1.2, hair: 1.6, cape: 1.2, sleeve: 1.35, lag: 1.6 },
    trail: { color: '#b9c2c8', width: 1, alpha: 0.45 },
    shake: { step: 0, hit: 0.5, heavy: 0.8 },
    fx: { dust: 0, mist: 0.85, mistColor: '#aeb8c2', sparks: 5, sparkColor: '#c8d2d8', ghost: 0.3 },
  },
};

export const PROFILE_IDS = Object.keys(PROFILES);

/* Description courte, pour la page de démo et les fiches. */
export function profileNote(id) { return (PROFILES[id] && PROFILES[id].note) || ''; }
