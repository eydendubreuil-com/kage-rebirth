/* KAGE: REBIRTH — quêtes personnelles des trois alliés (textes et objectifs) */
export const QUETES_PERSONNELLES = {
  akira: {
    id: 'perso_akira', title: 'La lame sans nom', hero: 'akira',
    intro: [
      { who: 'Akira', text: 'Mon père avait une lame sans nom. Il disait qu\'un sabre n\'a pas besoin d\'un nom pour trancher.' },
      { who: 'Akira', text: 'Il est mort sans me la laisser. Depuis, je cherche trois offrandes qu\'il avait laissées dans les vallées.' },
      { who: 'Sora', text: 'Je les chercherai avec toi.' },
    ],
    steps: [
      { text: 'Retrouve 5 offrandes au pied des autels des vallées.', kind: 'relics', n: 5 },
      { text: 'Reviens veiller près du feu de camp avec Akira.', kind: 'campfire' },
    ],
    outro: [
      { who: 'Akira', text: 'Cinq offrandes. Il en avait laissé plus que je ne croyais.' },
      { who: 'Akira', text: 'Une lame sans nom… je crois que je comprends, maintenant. Merci, Sora.' },
    ],
    reward: { xp: 200, ryo: 90, sp: 1 }, trust: 25,
  },
  hana: {
    id: 'perso_hana', title: 'Le jardin de Tsubaki', hero: 'hana',
    intro: [
      { who: 'Hana', text: 'Le salon de thé a besoin d\'une nouvelle clôture. Du bois de cerisier, rien d\'autre ne tient.' },
      { who: 'Hana', text: 'Gonbei en vend au marché. Trois pièces, et je te laisse enfin dormir tranquille.' },
    ],
    steps: [
      { text: 'Rapporte 3 pièces de bois de cerisier (étal de Gonbei, au marché).', kind: 'mats', mat: 'cerisier', n: 3 },
      { text: 'Reviens veiller près du feu de camp avec Hana.', kind: 'campfire' },
    ],
    outro: [
      { who: 'Hana', text: 'Trois pièces. Elles sont belles. Tu as bon goût, pour un sabreur.' },
      { who: 'Hana', text: 'Le thé sera pour moi. Toi, tu auras du riz. C\'est déjà ça.' },
    ],
    reward: { xp: 150, ryo: 60, sp: 1 }, trust: 25,
  },
  rei: {
    id: 'perso_rei', title: 'Les noms effacés', hero: 'rei',
    intro: [
      { who: 'Rei', text: 'Je ne me souviens pas de mon nom. Seulement de trois endroits, vus d\'en haut.' },
      { who: 'Rei', text: 'Si tu montes trois fois là où la vallée se voit entière… peut-être que je me souviendrai.' },
    ],
    steps: [
      { text: 'Atteins 3 points de vue dans les vallées (petits blocs de pierre sur les hauteurs).', kind: 'views', n: 3 },
      { text: 'Reviens veiller près du feu de camp avec Rei.', kind: 'campfire' },
    ],
    outro: [
      { who: 'Rei', text: 'Trois hauteurs. Je vois le pont, la brume, et une maison que je ne connais pas.' },
      { who: 'Rei', text: 'Ce n\'est pas mon nom. Mais c\'est un début. Reste encore un peu, Sora.' },
    ],
    reward: { xp: 180, ryo: 70, sp: 1 }, trust: 25,
  },
};
export default QUETES_PERSONNELLES;
