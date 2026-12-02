/* KAGE: REBIRTH — fiches de personnages.
 *
 * Source unique : les planches de assets/personnages/. Les noms, rôles et
 * couleurs viennent du jeu et des planches ; le texte imprimé sur les images
 * (titres, katakana, légendes) est ignoré, il est faux sur plusieurs fiches.
 *
 * Les palettes sont échantillonnées au pixel par tools/sample-sheets.py
 * (tools/palettes.json). Quelques valeurs trop sombres ont été éclaircies de
 * 8 à 12 % pour rester lisibles une fois éclairées en 3D ; c'est signalé.
 */

export const CHARACTERS = {
  akira: {
    name: 'Akira', role: 'Héros · le poing du dojo', group: 'heros',
    silhouette: 'large', outfit: 'indigo', scale: 1.07, skin: 0,
    hair: { style: 'catogan', color: '#181818' },
    palette: { top: '#141a1d', inner: '#1b1b1e', hakama: '#141a1d', obi: '#0d1112', accent: '#555555', pattern: 'asanoha', pat: 'rgba(255,255,255,0.055)' },
    flags: { band: true, scarf: true, bigScarf: true, chains: true, sword: true, forearm: 'dark' },
    accessories: ['bandeau gris sur le front', 'écharpe grise à pans longs', 'protège-avant-bras lacés', 'mon du dojo sur la poitrine'],
    weapon: { type: 'katana', carry: 'fourreau au flanc gauche' },
    sheet: 'assets/personnages/akira.webp',
    portrait: null,
    notes: 'Cheveux courts hérissés avec un catogan haut ; kimono noir, hakama noir, tout en valeur très sombre.',
  },

  deshi: {
    name: 'Deshi', role: "Élève du dojo", group: 'types',
    silhouette: 'normale', outfit: 'cendre', scale: 0.97, skin: 0,
    hair: { style: 'court', color: '#1b1b1b' },
    palette: { top: '#f2efe7', inner: '#f7f3ea', hakama: '#181e22', obi: '#ded8ca', accent: '#c2a269', pattern: 'none', pat: 'rgba(0,0,0,0)' },
    flags: { sword: true },
    accessories: ['kimono blanc à manches courtes', 'hakama noir', 'obi blanc', 'sandales de paille'],
    weapon: { type: 'katana', carry: 'fourreau au flanc gauche' },
    sheet: 'assets/personnages/deshi.webp',
    portrait: null,
    notes: 'Le plus jeune et le plus fin des silhouettes ; blanc et noir francs, aucun ornement.',
  },

  hana: {
    name: 'Hana', role: 'Héros · la maîtresse du vent', group: 'heros',
    silhouette: 'fine', outfit: 'hana', scale: 0.94, skin: 0,
    hair: { style: 'bob', color: '#282421' },
    palette: { top: '#fdead4', inner: '#f5ead8', hakama: '#b6636a', obi: '#b25c67', accent: '#c9788a', pattern: 'dots', pat: 'rgba(214,120,140,0.20)' },
    flags: { flower: true, satchel: true, sword: true, forearm: 'leather' },
    accessories: ['fleur rose dans les cheveux', 'bandoulière de cuir et besace ronde', 'protège-avant-bras dorés', 'kimono crème à fleurs de sakura'],
    weapon: { type: 'wakizashi', carry: 'fourreau brun au flanc gauche' },
    sheet: 'assets/personnages/hana.webp',
    portrait: null,
    notes: 'Carré court, frange droite, fleur à la tempe gauche ; rose poudré sur crème.',
  },

  akane: {
    name: 'Akane', role: 'Maîtresse du dojo Écarlate', group: 'maitres',
    silhouette: 'normale', outfit: 'akane', scale: 1.0, skin: 0,
    hair: { style: 'longtail', color: '#252120' },
    palette: { top: '#8a3434', inner: '#1a181a', hakama: '#252324', obi: '#222222', accent: '#8e2b31', pattern: 'none', pat: 'rgba(0,0,0,0)' },
    flags: { band: false, chains: true, sword: true, secondSword: true, forearm: 'dark' },
    accessories: ['queue de cheval haute, lien rouge', 'deux sabres : un à la hanche, un dans le dos', 'protège-avant-bras de cuir noir'],
    weapon: { type: 'deux katanas', carry: 'un au flanc gauche, un en travers du dos' },
    sheet: 'assets/personnages/akane.webp',
    portrait: null,
    notes: 'Rouge sombre et noir ; silhouette longue, jambes couvertes par le hakama.',
  },

  hisui: {
    name: 'Hisui', role: 'Maître du dojo de Jade', group: 'maitres',
    silhouette: 'fine', outfit: 'hisui', scale: 1.05, skin: 0,
    hair: { style: 'long', color: '#131a15' },
    palette: { top: '#14402c', inner: '#e8e2d2', hakama: '#16281d', obi: '#b58a3c', accent: '#cf892f', pattern: 'none', pat: 'rgba(0,0,0,0)' },
    flags: { sword: false, pendant: true, trim: true },
    accessories: ['haori vert à liserés dorés', 'pendentif de jade', 'cheveux longs avec petite queue haute'],
    weapon: { type: 'aucune', carry: '—' },
    sheet: 'assets/personnages/hisui.webp',
    portrait: null,
    notes: 'Le plus grand des maîtres après Iwa ; vert émeraude, or et blanc cassé.',
  },

  iwa: {
    name: 'Iwa', role: 'Forgeron · maître de la Montagne', group: 'maitres',
    silhouette: 'géante', outfit: 'tetsu', scale: 1.22, skin: 1,
    hair: { style: 'bald', color: '#b9b3a6' },
    palette: { top: '#4a3e31', inner: '#3b3027', hakama: '#3f2d1e', obi: '#3a3b38', accent: '#8d7a56', pattern: 'none', pat: 'rgba(0,0,0,0)' },
    flags: { beard: true, armor: true, hammer: true, sword: false },
    accessories: ['crâne rasé, barbe grise', 'armure lamellaire et plaques d’épaules', 'grande masse de guerre portée dans le dos'],
    weapon: { type: 'masse de guerre', carry: 'manche en travers du dos, tête au-dessus de l’épaule' },
    sheet: 'assets/personnages/iwa.webp',
    portrait: 'assets/portraits/iwa.jpg',
    notes: 'Silhouette la plus large et la plus haute ; épaules doublées par l’armure.',
  },

  kage: {
    name: 'Kage', role: 'Maître du dojo du Vide', group: 'maitres',
    silhouette: 'normale', outfit: 'mugen', scale: 1.03, skin: 0,
    hair: { style: 'capuche', color: '#1b1a1d' },
    palette: { top: '#1a191c', inner: '#1a191c', hakama: '#141018', obi: '#10081b', accent: '#d3d5d9', pattern: 'none', pat: 'rgba(0,0,0,0)' },
    flags: { mask: true, chains: true, sword: true, cape: true, hoodOpen: true },
    accessories: ['capuche et masque de tissu', 'cape noire à pan court', 'chaîne d’acier à la ceinture'],
    weapon: { type: 'katana', carry: 'fourreau au flanc gauche' },
    sheet: 'assets/personnages/kage.webp',
    portrait: null,
    notes: 'Presque entièrement noir ; seuls les yeux clairs et la chaîne d’acier dépassent.',
  },

  kuro: {
    name: 'Kuro', role: 'Maître du dojo de l’Ombre', group: 'maitres',
    silhouette: 'fine', outfit: 'kuro', scale: 1.05, skin: 0, frameX: 0.97,
    hair: { style: 'court', color: '#1a1a1c' }, streak: '#cfcdc6',
    palette: { top: '#262423', inner: '#0e0e11', hakama: '#0d1212', obi: '#080a09', accent: '#d9d5cc', pattern: 'asanoha', pat: 'rgba(255,255,255,0.05)' },
    flags: { band: true, swordBack: true, forearm: 'dark', cordColor: '#2b2b2b', plainTrim: true },
    accessories: ['bandeau blanc sur le front', 'mèche argentée sur le visage', 'kimono et hakama noirs', 'sabre porté dans le dos'],
    weapon: { type: 'katana', carry: 'en travers du dos, poignée à l’épaule gauche' },
    sheet: 'assets/personnages/kuro.webp', portrait: null,
    notes: 'Tout en noir, une seule mèche claire et le bandeau blanc ; silhouette sèche.',
  },

  nagi: {
    name: 'Nagi', role: 'Maître du temple de l’Eau', group: 'maitres',
    silhouette: 'normale', outfit: 'nagi', scale: 1.02, skin: 1, frameX: 0.99,
    hair: { style: 'bald', color: '#e9e5da' },
    palette: { top: '#8cb8a5', inner: '#9cc4b1', hakama: '#594123', obi: '#46351f', accent: '#a57143', pattern: 'none', pat: 'rgba(0,0,0,0)' },
    flags: { beard: true, longBeard: true, staff: true, sword: false },
    accessories: ['crâne rasé et longue barbe blanche', 'kimono vert d’eau taché', 'hakama brun', 'bâton de marche en bois'],
    weapon: { type: 'bâton', carry: 'tenu à la main droite' },
    sheet: 'assets/personnages/nagi.webp', portrait: null,
    notes: 'Le plus âgé ; barbe jusqu’à la poitrine, épaules voûtées, bâton plus haut que lui.',
  },

  raiden: {
    name: 'Raiden', role: 'Maître du dojo du Tonnerre', group: 'maitres',
    silhouette: 'large', outfit: 'raiden', scale: 1.08, skin: 1, frameX: 1.06,
    hair: { style: 'catogan', color: '#0b0e09' },
    palette: { top: '#3a2342', inner: '#b97c58', hakama: '#211328', obi: '#13161e', accent: '#e7c624', pattern: 'none', pat: 'rgba(0,0,0,0)' },
    flags: { swordBack: true, forearm: 'dark', openChest: true },
    accessories: ['kimono violet ouvert sur la poitrine', 'liserés jaune foudre', 'protège-avant-bras de cuir', 'sabre dans le dos'],
    weapon: { type: 'katana', carry: 'en travers du dos' },
    sheet: 'assets/personnages/raiden.webp', portrait: null,
    notes: 'Carrure large, sourire large, jaune électrique sur violet.',
  },

  tetsu: {
    name: 'Tetsu', role: 'Maître de la Montagne', group: 'maitres',
    silhouette: 'large', outfit: 'tetsu', scale: 1.14, skin: 1, frameX: 1.10,
    hair: { style: 'buzz', color: '#3b362c' },
    palette: { top: '#1b242a', inner: '#1b242a', hakama: '#141f24', obi: '#474050', accent: '#8b9297', pattern: 'none', pat: 'rgba(0,0,0,0)' },
    flags: { armor: true, swordBack: true, forearm: 'dark' },
    accessories: ['crâne rasé', 'armure d’acier complète', 'obi violet-gris', 'sabre dans le dos'],
    weapon: { type: 'katana', carry: 'en travers du dos' },
    sheet: 'assets/personnages/tetsu.webp', portrait: null,
    notes: 'Le plus massif après Iwa ; acier bleui, aucune couleur vive.',
  },

  tsuki: {
    name: 'Tsuki', role: 'Maître du dojo de la Lune', group: 'maitres',
    silhouette: 'fine', outfit: 'tsuki', scale: 1.03, skin: 0, frameX: 0.95,
    hair: { style: 'lowtail', color: '#cfd0d2' },
    palette: { top: '#0f1f2d', inner: '#16293a', hakama: '#0b1a26', obi: '#04070f', accent: '#e6d8cb', pattern: 'none', pat: 'rgba(0,0,0,0)' },
    flags: { swordBack: true, sleeveMon: true },
    accessories: ['cheveux argentés en queue basse', 'kimono bleu nuit', 'mon blanc sur les manches', 'sabre dans le dos'],
    weapon: { type: 'katana', invert: 'lame courbe', carry: 'en travers du dos' },
    sheet: 'assets/personnages/tsuki.webp', portrait: null,
    notes: 'Bleu nuit et argent ; longues mèches devant le visage.',
  },

  yuki: {
    name: 'Yuki', role: 'Maître du village de Neige', group: 'maitres',
    silhouette: 'fine', outfit: 'yuki', scale: 1.04, skin: 0, frameX: 0.95,
    hair: { style: 'lowtail', color: '#dedcd8' },
    palette: { top: '#f2f4f3', inner: '#f6f8f7', hakama: '#b7d3df', obi: '#5f93ac', accent: '#4a9fc4', pattern: 'none', pat: 'rgba(0,0,0,0)' },
    flags: { fur: true, sword: true, sayaColor: '#4a9fc4' },
    accessories: ['col de fourrure blanche', 'kimono blanc dégradé bleu', 'hakama blanc et bleu', 'katana à fourreau bleu'],
    weapon: { type: 'katana', carry: 'fourreau bleu au flanc gauche' },
    sheet: 'assets/personnages/yuki.webp', portrait: null,
    notes: 'Blanc, glace et fourrure ; cheveux blancs en queue basse.',
  },

  rei: {
    name: 'Rei', role: 'Celle qui se souvient', group: 'heros',
    silhouette: 'fine', outfit: 'kage', scale: 0.97, skin: 0, frameX: 0.94,
    hair: { style: 'catogan', color: '#141216' },
    palette: { top: '#fdfcf7', inner: '#eef4f5', hakama: '#a6c9d2', obi: '#9fc4d2', accent: '#6fa9c6', pattern: 'none', pat: 'rgba(0,0,0,0)' },
    flags: { female: true, swordBack: true, forearm: 'white' },
    accessories: ['kimono blanc à manches courtes', 'hakama bleu pâle', 'bandes blanches aux avant-bras', 'sabre dans le dos'],
    weapon: { type: 'katana', carry: 'en travers du dos' },
    sheet: 'assets/personnages/rei.webp', portrait: null,
    notes: 'Blanc et bleu pâle, silhouette menue ; le sabre dépasse de l’épaule.',
  },

  ronin: {
    name: 'Rônin', role: 'Type · sabreur sans maître', group: 'types',
    silhouette: 'normale', outfit: 'cendre', scale: 1.02, skin: 1, frameX: 1.0,
    hair: { style: 'catogan', color: '#1a1818' },
    palette: { top: '#4c4032', inner: '#6a5a46', hakama: '#40484d', obi: '#1e1c1a', accent: '#bea06b', pattern: 'none', pat: 'rgba(0,0,0,0)' },
    flags: { swordBack: true, hatHold: true, forearm: 'navy' },
    accessories: ['kimono brun usé', 'hakama bleu-gris', 'protège-bras bleu nuit', 'chapeau de paille tenu à la main'],
    weapon: { type: 'katana', carry: 'en travers du dos' },
    sheet: 'assets/personnages/ronin.webp', portrait: null,
    notes: 'Vêtements fatigués, chapeau porté à la main et non sur la tête.',
  },

  sora: {
    name: 'Sora', role: 'Héros · l’enfant de la vallée', group: 'heros',
    silhouette: 'normale', outfit: 'encre', scale: 1.0, skin: 0, frameX: 0.98,
    hair: { style: 'catogan', color: '#16181c' },
    palette: { top: '#1e2a38', inner: '#141a22', hakama: '#1a2430', obi: '#10141a', accent: '#9c352f', pattern: 'asanoha', pat: 'rgba(255,255,255,0.05)' },
    flags: { band: true, bandColor: '#e8e3d6', scarf: true, bigScarf: true, chains: true, swordBack: true, forearm: 'dark', monColor: '#e8e3d6', cordColor: '#20242a', plainTrim: true },
    accessories: ['bandeau blanc', 'longue écharpe rouge', 'kimono bleu nuit', 'mon blanc sur la poitrine', 'sabre dans le dos'],
    weapon: { type: 'katana', carry: 'en travers du dos' },
    sheet: 'assets/personnages/sora.webp', portrait: null,
    notes: 'Bleu nuit, écharpe rouge et bandeau blanc ; le sabre dépasse de l’épaule.',
  },

  sanzoku: {
    name: 'Sanzoku', role: 'Type · pillard des montagnes', group: 'types',
    silhouette: 'large', outfit: 'cendre', scale: 1.04, skin: 1, frameX: 1.03,
    hair: { style: 'catogan', color: '#151416' },
    palette: { top: '#5a2422', inner: '#3a1a18', hakama: '#1f1815', obi: '#372b2b', accent: '#95918e', pattern: 'none', pat: 'rgba(0,0,0,0)' },
    flags: { band: true, bandColor: '#8a8377', scar: true, ragged: true, swordBack: true, forearm: 'dark' },
    accessories: ['bandeau gris', 'cicatrice sur la joue', 'kimono rouge déchiré', 'protège-bras de cuir', 'sabre dans le dos'],
    weapon: { type: 'katana', carry: 'en travers du dos' },
    sheet: 'assets/personnages/sanzoku.webp', portrait: null,
    notes: 'Rouge sombre, tissu effiloché, avant-bras nus et bandeau noué.',
  },

  shonin: {
    name: 'Shonin', role: 'Type · marchand voyageur', group: 'types',
    silhouette: 'normale', outfit: 'foret', scale: 0.98, skin: 1, frameX: 1.0,
    hair: { style: 'catogan', color: '#171614' },
    palette: { top: '#4d5c38', inner: '#3c4a2e', hakama: '#3b3428', obi: '#333229', accent: '#a98b57', pattern: 'none', pat: 'rgba(0,0,0,0)' },
    flags: { sword: true, pack: true, abacus: true, forearm: 'navy' },
    accessories: ['grand sac de toile et cadre de bois', 'boulier à la ceinture', 'kimono vert', 'hakama brun', 'katana au flanc'],
    weapon: { type: 'katana', carry: 'fourreau au flanc gauche' },
    sheet: 'assets/personnages/shonin.webp', portrait: null,
    notes: 'Le sac et le boulier font toute la silhouette ; habits usés mais propres.',
  },

  wasureru: {
    name: 'Wasureru', role: 'Type · l’oublié', group: 'types',
    silhouette: 'fine', outfit: 'cendre', scale: 1.03, skin: 0, frameX: 0.95,
    hair: { style: 'long', color: '#141416' }, longHair: true,
    palette: { top: '#b9b6ae', inner: '#94908d', hakama: '#3f4044', obi: '#2a2b2d', accent: '#cfccc4', pattern: 'none', pat: 'rgba(0,0,0,0)' },
    flags: { ragged: true, swordBack: true, forearm: 'dark' },
    accessories: ['cheveux noirs très longs', 'kimono gris déchiré', 'bandes aux avant-bras', 'sabre dans le dos'],
    weapon: { type: 'katana', carry: 'en travers du dos' },
    sheet: 'assets/personnages/wasureru.webp', portrait: null,
    notes: 'Gris délavé, tissu en lambeaux, visage mangé par les cheveux.',
  },
};

export const CHARACTER_IDS = Object.keys(CHARACTERS);

/* Le look passé à Actor : une seule source pour le jeu et la page de test. */
export function lookOf(id, extra = {}) {
  const c = CHARACTERS[id];
  if (!c) return extra;
  /* Tous les accessoires sont explicitement faux par défaut : sans cela, les
     valeurs d'Actor (écharpe, chaînes, sabre) s'ajoutaient à chaque personnage. */
  return Object.assign({
    outfit: c.outfit, palette: c.palette, scale: c.scale, skin: c.skin,
    frameX: c.frameX, streak: c.streak,
    /* Modèle 3D animé du personnage (models3d.js) : même identifiant que la fiche. */
    model: id,
    hair: c.hair.style, hairColor: c.hair.color, name: c.name,
    scarf: false, bigScarf: false, chains: false, band: false, mask: false, kasa: false,
    sword: false, swordBack: false, secondSword: false, beard: false, longBeard: false,
    horns: false, flower: false, cape: false, armor: false, hammer: false, staff: false,
    hatHold: false, fur: false, female: false, openChest: false, sleeveMon: false,
    pendant: false, trim: false, satchel: false, forearm: false, hoodOpen: false,
    pack: false, abacus: false, scar: false, ragged: false, longHair: false,
    bandColor: undefined, monColor: undefined,
  }, c.flags, extra);
}
