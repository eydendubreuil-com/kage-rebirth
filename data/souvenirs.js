/* KAGE: REBIRTH — galerie des souvenirs : les moments de la route.
 *
 * Module de données uniquement. Chaque souvenir décrit un cap réel du jeu ;
 * la condition est déclarative et memories.js l'évalue sur l'état de la
 * partie (drapeau, sceaux, points de vue, veillées, quête, fin). Aucun texte
 * n'est affiché comme vécu avant que la condition soit remplie.
 */

export const SOUVENIRS = [
  {
    id: 'pont', cat: 'La route', title: "Le pont qui n'était plus",
    hint: 'Au pont des Murmures, la route s\'arrête au gué.',
    when: { flag: 'pont_oublie_vu' },
    text: "Les piliers étaient là, sous l'eau, et personne ne s'en souvenait. J'ai compris ce jour-là que la vallée perdait plus que des ponts.",
  },
  {
    id: 'camp', cat: 'La route', title: 'La route du sud-est',
    hint: 'Un camp de rônin rançonne la route du sud-est.',
    when: { flag: 'campCleared' },
    text: "Le camp a brûlé jusqu'à l'aube. La route est libre ; les voyageurs ne sauront jamais qui l'a rouverte.",
  },
  {
    id: 'duel_akira', cat: 'Le dojo', title: "L'épreuve du dojo",
    hint: "L'épreuve du dojo : bats Akira.",
    when: { flag: 'duelWon' },
    text: "Akira m'a fait tomber trois fois avant de céder. Le vent ne se dépêche pas, mais il tranche — je crois que j'ai enfin entendu la leçon.",
  },
  {
    id: 'mochi', cat: 'Les vallées', title: 'Mochi, la chatte rousse',
    hint: 'Une chatte rousse a disparu dans les rizières de l\'ouest.',
    when: { flag: 'mochiFound' },
    text: "Une chatte rousse dans les rizières, et un vieil homme qui pleure de la revoir. Certains trésors tiennent dans deux mains.",
  },
  {
    id: 'premier_sceau', cat: 'Les sceaux', title: 'Le premier sceau',
    hint: 'Obtiens un premier sceau dans un dojo.',
    when: { seals: 1 },
    text: "Le premier sceau pèse plus lourd qu'il n'y paraît. Il ne dit pas ce que j'ai gagné, seulement ce que j'ai promis.",
  },
  {
    id: 'cinq_sceaux', cat: 'Les sceaux', title: 'Cinq dojos',
    hint: "Cinq dojos t'attendent au bout des vallées.",
    when: { seals: 5 },
    text: "Cinq maîtres, cinq façons de tenir une lame. Je commence à voir la serrure derrière les sceaux.",
  },
  {
    id: 'dix_sceaux', cat: 'Les sceaux', title: 'La serrure complète',
    hint: 'Les dix dojos font une serrure.',
    when: { seals: 10 },
    text: "Dix sceaux. La serrure est complète ; il ne reste plus qu'à décider ce qu'on met derrière.",
  },
  {
    id: 'point_de_vue', cat: 'Les vallées', title: 'La vallée entière',
    hint: 'Cherche les petits blocs de pierre sur les hauteurs.',
    when: { views: 1 },
    text: "Assis sur un bloc de pierre, j'ai vu la vallée respirer d'un seul souffle. Le vent y fait un bruit que je n'oublierai pas.",
  },
  {
    id: 'premiere_veillee', cat: 'Le foyer', title: 'La première veillée',
    hint: "Assieds-toi près du feu de camp avec un allié.",
    when: { campfire: 1 },
    text: "La première veillée ne fut presque rien : du thé, des cendres, personne qui parle. C'est peut-être ça, un foyer.",
  },
  {
    id: 'cinq_veillees', cat: 'Le foyer', title: 'Cinq soirs, même feu',
    hint: 'Reviens veiller cinq fois près du feu.',
    when: { campfire: 5 },
    text: "Cinq soirs autour du même feu. On ne se raconte pas les mêmes histoires, mais on s'assoit toujours à la même place.",
  },
  {
    id: 'perso_akira', cat: 'Les alliés', title: 'La lame sans nom',
    hint: "Achève la quête personnelle d'Akira.",
    when: { quest: 'perso_akira' },
    text: "Akira a retrouvé les offrandes de son père. La lame sans nom a enfin quelqu'un pour la porter.",
  },
  {
    id: 'perso_hana', cat: 'Les alliés', title: 'Le jardin de Tsubaki',
    hint: 'Achève la quête personnelle de Hana.',
    when: { quest: 'perso_hana' },
    text: "La clôture de cerisier tient debout. Hana dit que c'est pour le thé ; je crois que c'est pour rester.",
  },
  {
    id: 'perso_rei', cat: 'Les alliés', title: 'Les noms effacés',
    hint: 'Achève la quête personnelle de Rei.',
    when: { quest: 'perso_rei' },
    text: "Rei a vu trois hauteurs et s'est souvenue d'un pont, d'une brume, d'une maison. Ce n'est pas encore son nom, mais c'est un début.",
  },
  {
    id: 'fin', cat: 'La serrure', title: 'Ce qu\'on met derrière',
    hint: 'Réunis les dix sceaux et ouvre la serrure.',
    when: { ended: true },
    text: "Les dix dojos sont réunis. Je ne sais pas ce que je suis devenu, mais je me souviens de chaque pas qui m'a mené ici.",
  },
];

export default SOUVENIRS;
