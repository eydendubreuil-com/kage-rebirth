/* KAGE: REBIRTH — duels d'honneur
   Dix rônin par région, du plus faible au plus fort. On accepte ou on refuse
   depuis le menu (refuser ne coûte rien). Une victoire donne des pièces et une
   place au classement des duellistes de la région. */
import { G, notify, spawnEnemy, ring, sparks } from './game.js?v=20261221';
import { ST, save } from './story.js?v=20261221';
import { REGIONS } from './regions.js?v=20261221';

const RONIN = ['Jiro', 'Saburo', 'Kenta', 'Ryô', 'Toma', 'Izô', 'Gen', 'Hyô', 'Bun', 'Sadao'];
let started = false;

export function board(regId) {
  const st = ST.duels[regId] || (ST.duels[regId] = { wins: {} });
  return RONIN.map((name, i) => ({
    i, name, done: !!st.wins[i],
    hp: 90 + i * 26,
    ryo: 24 + i * 14,
  }));
}
export function rankOf(regId) { const st = ST.duels[regId]; return st ? Object.keys(st.wins).length : 0; }

export function startDuel(i) {
  const pl = G.pl; if (!pl || pl.dead) return false;
  if (G.mode !== 'play') { notify('On ne dégaine pas dans un menu.', 'warn'); return false; }
  if (G.activeDuel) { notify('Un duel est déjà en cours.', 'warn'); return false; }
  if (G.enemies.some(e => e.tag && e.tag.indexOf('duel:') === 0 && !e.dead)) { notify('Ton adversaire t\'attend.', 'warn'); return false; }
  const reg = G.region || REGIONS[0];
  const d = board(reg.id)[i]; if (!d || d.done) return false;
  const ang = Math.atan2(pl.pos.x, pl.pos.z) + 1.4;
  const x = pl.pos.x + Math.sin(ang) * 7, z = pl.pos.z + Math.cos(ang) * 7;
  const e = spawnEnemy('ronin', x, z, { hp: d.hp, aggro: true, tag: 'duel:' + reg.id + ':' + i, name: d.name });
  e.duel = { region: reg.id, i };
  G.activeDuel = { region: reg.id, i, name: d.name };
  notify(d.name + ' · ' + (i + 1) + 'ᵉ lame de ' + reg.name + ' — ' + d.hp + ' PV', 'gold');
  ring(e.pos.clone().setY(e.pos.y + 1.1), '#e8dcc0', 1.6);
  sparks(e.pos.clone().setY(e.pos.y + 1.1), 20, '#e8dcc0', 5);
  return true;
}

export function initDuels() {
  if (started) return; started = true;
  G.on('enemyDown', (e) => {
    if (!e.duel || !G.activeDuel) return;
    const { region, i } = e.duel;
    const st = ST.duels[region] || (ST.duels[region] = { wins: {} });
    st.wins[i] = true;
    const d = board(region)[i];
    G.pl.ryo += d.ryo;
    G.activeDuel = null;
    const n = Object.keys(st.wins).length;
    notify('Duel gagné · ' + d.name + ' — ' + d.ryo + ' ryo · ' + n + ' / 10 lames', 'gold');
    save(true);
    G.emit('duelWon', { region, i });
  });
}
