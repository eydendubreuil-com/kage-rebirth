/* KAGE: REBIRTH — forge et matériaux
   Trois matériaux au plus sur la lame. Chaque matériau change réellement une
   statistique du combat (dégâts, cadence, garde, brûlure, engourdissement,
   soin). Les matériaux se ramassent dans les vallées, tombent des ennemis et
   s'achètent chez Gonbei. */
import { G, notify, ring, sparks } from './game.js?v=20261221';

export const MATS = {
  fer: { name: 'Fer noir', kanji: '鉄', color: '#59606a', price: 90, dmg: 0.10, text: '+10 % de dégâts' },
  etain: { name: 'Étain de lune', kanji: '月', color: '#c8cfd8', price: 140, dmg: 0.06, guard: 0.06, text: '+6 % dégâts, +6 % garde' },
  cerisier: { name: 'Bois de cerisier', kanji: '桜', color: '#c98b8b', price: 70, speed: 0.07, text: '+7 % de cadence' },
  jade: { name: 'Jade', kanji: '翠', color: '#5f9c78', price: 160, guard: 0.12, text: '+12 % de garde' },
  foudre: { name: 'Éclat de foudre', kanji: '雷', color: '#e8d98a', price: 210, speed: 0.13, text: '+13 % de cadence' },
  cendre: { name: 'Cendre volcanique', kanji: '灰', color: '#a85a3a', price: 180, burn: 3, text: 'les coups brûlent trois secondes' },
  givre: { name: 'Givre de lune', kanji: '氷', color: '#a8d8e8', price: 190, freeze: 2.5, text: 'engourdit la cible 2,5 s' },
  soie: { name: 'Soie de renard', kanji: '狐', color: '#e8dcc8', price: 120, heal: 2, text: 'rend 2 PV à chaque coup' },
};
export const MAT_IDS = Object.keys(MATS);
export const SLOTS = 3;

export function bladeOf(pl) {
  if (!pl) return { mats: [] };
  if (!pl.blade || !Array.isArray(pl.blade.mats)) pl.blade = { mats: [] };
  if (pl.blade.mats.length > SLOTS) pl.blade.mats.length = SLOTS;
  return pl.blade;
}
export function installed(pl) { return bladeOf(pl).mats; }
export function have(pl, id) { return (pl && pl.mats && pl.mats[id]) || 0; }
export function addMat(pl, id, n = 1) {
  if (!pl || !MATS[id]) return false;
  pl.mats = pl.mats || {}; pl.mats[id] = (pl.mats[id] || 0) + n;
  return true;
}
export function bladeBonus(pl, key) {
  if (!pl) return 0;
  let v = 0;
  for (const id of installed(pl)) { const m = MATS[id]; if (m && typeof m[key] === 'number') v += m[key]; }
  return v;
}
export function bladeName(pl) {
  const mats = installed(pl);
  if (!mats.length) return 'Lame nue';
  if (mats.length === 1) return 'Lame de ' + MATS[mats[0]].name.toLowerCase();
  return 'Lame ' + mats.map((id) => MATS[id].name.toLowerCase()).join(' · ');
}

export function install(id) {
  const pl = G.pl; if (!pl || !MATS[id]) return false;
  if (have(pl, id) < 1) { notify('Tu n\'as pas de ' + MATS[id].name.toLowerCase() + '.', 'warn'); return false; }
  const mats = installed(pl);
  if (mats.length >= SLOTS) { notify('La lame accepte trois matériaux : retire-en un d\'abord.', 'warn'); return false; }
  pl.mats[id]--; if (pl.mats[id] <= 0) delete pl.mats[id];
  mats.push(id);
  ring(pl.pos.clone().setY(pl.pos.y + 1.0), MATS[id].color, 1.2);
  sparks(pl.pos.clone().setY(pl.pos.y + 1.0), 16, MATS[id].color, 3);
  notify(bladeName(pl) + ' · ' + MATS[id].name, 'gold');
  G.emit('forge');
  return true;
}
export function removeAt(i) {
  const pl = G.pl, mats = installed(pl);
  if (!pl || i < 0 || i >= mats.length) return false;
  const id = mats.splice(i, 1)[0];
  addMat(pl, id, 1);
  notify(MATS[id].name + ' retiré de la lame (il est de nouveau dans ton sac).');
  G.emit('forge');
  return true;
}

/* ---------- panneau de forge (menu pause) ---------- */
export function forgeHTML() {
  const pl = G.pl, mats = installed(pl);
  const rows = mats.map((id, i) => {
    const m = MATS[id];
    return `<div class="item"><div><div class="nm">${m.kanji} ${m.name}</div><div class="ds">${m.text}</div></div><button data-forge-remove="${i}">Retirer</button></div>`;
  }).join('') || '<p class="qd" style="color:var(--mute)">La lame est nue. Ajoute jusqu\'à trois matériaux.</p>';
  const stock = MAT_IDS.filter((id) => have(pl, id) > 0).map((id) => {
    const m = MATS[id];
    return `<div class="item"><div><div class="nm">${m.kanji} ${m.name} × ${have(pl, id)}</div><div class="ds">${m.text}</div></div><button data-forge-install="${id}" ${mats.length >= SLOTS ? 'disabled style="opacity:.4"' : ''}>Forger</button></div>`;
  }).join('') || '<p class="qd" style="color:var(--mute)">Aucun matériau. Cherche les lueurs dans les vallées, ouvre les coffres, bats des rônin — ou achète-en chez Gonbei, au marché.</p>';
  const b = (k, l) => `${l} ${bladeBonus(pl, k) ? '+' + Math.round(bladeBonus(pl, k) * 100) + ' %' : '—'}`;
  return `<h3>Forge · ${bladeName(pl)}</h3>
    <p class="qd" style="color:var(--mute);margin-bottom:14px">« Le fer se souvient du feu. » Trois emplacements, chaque matériau agit vraiment en combat.</p>
    <div class="q"><div class="qk">Lame</div><div class="qt">${b('dmg', 'Dégâts')} · ${b('speed', 'Cadence')} · ${b('guard', 'Garde')}${bladeBonus(pl, 'burn') ? ' · brûlure ' + bladeBonus(pl, 'burn') + ' s' : ''}${bladeBonus(pl, 'freeze') ? ' · engourdit ' + bladeBonus(pl, 'freeze') + ' s' : ''}${bladeBonus(pl, 'heal') ? ' · soin ' + bladeBonus(pl, 'heal') + ' PV' : ''}</div></div>
    <h3 style="margin-top:20px">Sur la lame · ${mats.length} / ${SLOTS}</h3>${rows}
    <h3 style="margin-top:20px">Matériaux en sac</h3>${stock}`;
}
