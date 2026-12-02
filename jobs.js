/* KAGE: REBIRTH — métiers et mini-jeux
   Pêche (tirer au bon moment), cueillette (reconnaître la bonne plante),
   forge (souffler en rythme), thé (doser). Chacun rapporte des pièces ou des
   objets, et se joue vraiment au clavier. */
import { G, notify, tap } from './game.js?v=20261221';
import { ST, save, ITEMS } from './story.js?v=20261221';
import { W, terrainH, inWater } from './world.js?v=20261221';
import { addMat } from './forge.js?v=20261221';
import { S } from './audio.js?v=20261221';

let MG = null, el = null, refs = null;

function ensureDom() {
  if (el) return;
  el = document.createElement('div');
  el.id = 'minigame';
  el.style.cssText = 'position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(5,5,6,.72);z-index:60';
  el.innerHTML = `<div style="width:min(540px,88vw);background:#121214;border:1px solid rgba(242,237,228,.18);border-radius:10px;padding:22px 24px">
    <div id="mgk" style="font-family:'Shippori Mincho B1',serif;font-size:30px;color:#f2ede4;line-height:1"></div>
    <p id="mgh" style="color:#cfc8bb;margin:10px 0 18px;font-size:13px;line-height:1.6"></p>
    <div id="mgbar" style="height:12px;background:rgba(242,237,228,.12);border-radius:6px;position:relative;overflow:hidden">
      <i id="mgband" style="position:absolute;top:0;height:100%;background:rgba(95,156,120,.75)"></i>
      <i id="mgmark" style="position:absolute;top:0;width:3px;height:100%;background:#f2ede4"></i>
    </div>
    <div id="mgbtns" style="display:none;gap:8px;flex-wrap:wrap;margin-top:6px"></div>
    <div id="mgtxt" style="margin-top:14px;font-size:12px;letter-spacing:.08em;color:#c9a45c"></div>
    <div style="margin-top:16px;font-size:11px;color:#8f887c;letter-spacing:.08em">ESPACE ou clic · ÉCHAP pour partir</div>
  </div>`;
  document.body.appendChild(el);
  el.addEventListener('click', (e) => { if (e.target === el) close(); });
  refs = { k: el.querySelector('#mgk'), h: el.querySelector('#mgh'), band: el.querySelector('#mgband'), mark: el.querySelector('#mgmark'), txt: el.querySelector('#mgtxt'), btns: el.querySelector('#mgbtns'), bar: el.querySelector('#mgbar') };
}

function open(kind) {
  ensureDom();
  const cfg = {
    peche: { k: '漁', h: 'Le poisson tire. Frappe quand le curseur passe dans la zone claire. Trois prises.', band: [0.42, 0.58] },
    cueillette: { k: '草', h: 'On cherche la plante à trois dents. La silhouette est décrite plus bas.', band: null },
    forge: { k: '鍛', h: 'Le soufflet doit tomber juste. Trois coups dans la zone claire.', band: [0.40, 0.60] },
    the: { k: '茶', h: 'Maintiens ESPACE pour verser, relâche dans la zone. Deux tasses.', band: [0.52, 0.68] },
  }[kind];
  if (!cfg) return false;
  MG = { kind, t: 0, pos: 0, dir: 1, hits: 0, rounds: kind === 'the' ? 2 : 3, band: cfg.band, hold: 0, done: false, score: 0 };
  if (kind === 'cueillette') {
    const names = ['Aoi (cœur)', 'Yomogi (dentelée)', 'Sasa (bambou)', 'Kiku (trois dents)'];
    MG.correct = 3;
    refs.btns.style.display = 'flex'; refs.bar.style.display = 'none';
    refs.btns.innerHTML = names.map((n, i) => `<button data-mg="${i}" style="flex:1;min-width:110px;padding:10px;border:1px solid rgba(242,237,228,.22);border-radius:8px;background:#1b1b1e;color:#f2ede4;font-size:12px;cursor:pointer">${i + 1}. ${n}</button>`).join('');
    refs.btns.querySelectorAll('button').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); pickForage(+b.dataset.mg); }));
  } else { refs.btns.style.display = 'none'; refs.bar.style.display = 'block'; }
  refs.k.textContent = cfg.k; refs.h.textContent = cfg.h;
  refs.txt.textContent = '';
  refs.band.style.left = cfg.band ? (cfg.band[0] * 100) + '%' : '0';
  refs.band.style.width = cfg.band ? ((cfg.band[1] - cfg.band[0]) * 100) + '%' : '0';
  refs.mark.style.left = '0%';
  el.style.display = 'flex';
  G.mode = 'pause';
  if (document.pointerLockElement) document.exitPointerLock();
  return true;
}

function close() {
  if (!MG) return;
  MG = null; if (el) el.style.display = 'none';
  const pauseOpen = document.getElementById('pause') && !document.getElementById('pause').classList.contains('hide');
  if (G.mode === 'pause' && !pauseOpen) G.mode = 'play';
}

function reward(text, ryo, item) {
  const pl = G.pl;
  if (ryo) pl.ryo += ryo;
  if (item) {
    if (item.mat) addMat(pl, item.mat, 1);
    else if (item.inv) pl.inv[item.inv] = (pl.inv[item.inv] || 0) + 1;
  }
  refs.txt.textContent = text;
  save(true);
}

function end(success, text) {
  MG.done = true;
  S.uiOk && S.uiOk();
  setTimeout(() => { close(); }, 900);
  refs.txt.textContent = text;
}

function pickForage(i) {
  if (!MG || MG.done) return;
  MG.done = true;
  const ok = i === MG.correct;
  if (ok) { reward('La bonne plante : Kiku à trois dents. +25 ryo, un matériau.', 25, { mat: 'cerisier' }); notify('Cueillette réussie · +25 ryo', 'gold'); }
  else { reward('Ce n\'était pas la bonne plante. Rien de gagné.', 0); notify('Ce n\'était pas la bonne plante.', 'warn'); }
  setTimeout(() => close(), 900);
}

export function startJob(kind) { return open(kind); }

export function updateJobs(dt) {
  if (!MG) return;
  if (tap('Escape') || tap('KeyE')) { close(); return; }
  MG.t += dt;
  if (MG.done) return;
  if (MG.kind === 'cueillette') {
    if (tap('Digit1')) pickForage(0); else if (tap('Digit2')) pickForage(1); else if (tap('Digit3')) pickForage(2); else if (tap('Digit4')) pickForage(3);
    return;
  }
  if (MG.kind === 'the') {
    if (G.keys.Space) { MG.hold = Math.min(1, MG.hold + dt * 0.75); }
    else if (MG.hold > 0) { judgePour(); }
    MG.pos = MG.hold;
    refs.mark.style.left = (MG.pos * 100) + '%';
    return;
  }
  /* curseur oscillant pour la pêche et le soufflet */
  const speed = MG.kind === 'peche' ? 1.15 : 0.85;
  MG.pos += MG.dir * speed * dt;
  if (MG.pos > 1) { MG.pos = 1; MG.dir = -1; } if (MG.pos < 0) { MG.pos = 0; MG.dir = 1; }
  refs.mark.style.left = (MG.pos * 100) + '%';
  if (tap('Space') || tap('LMB')) {
    const [a, b] = MG.band, inside = MG.pos >= a && MG.pos <= b;
    if (inside) {
      MG.hits++;
      S.hit ? S.hit(0.6) : null;
      refs.txt.textContent = (MG.kind === 'peche' ? 'Prise ! ' : 'Le fer chante. ') + MG.hits + ' / ' + MG.rounds;
    } else {
      refs.txt.textContent = 'Raté.';
      S.clang && S.clang();
    }
    if (MG.hits >= MG.rounds) {
      if (MG.kind === 'peche') { reward('Trois poissons. +40 ryo et un onigiri.', 40, { inv: 'onigiri' }); notify('Pêche réussie · +40 ryo', 'gold'); }
      else { reward('La lame est prête. +60 ryo.', 60, null); notify('Forge réussie · +60 ryo', 'gold'); }
      end(true);
    }
  }
}

function judgePour() {
  const [a, b] = MG.band, inside = MG.hold >= a && MG.hold <= b;
  if (inside) { MG.hits++; refs.txt.textContent = 'Tasse servie. ' + MG.hits + ' / ' + MG.rounds; S.uiOk && S.uiOk(); }
  else { refs.txt.textContent = 'Trop ou pas assez : la tasse est ratée.'; }
  MG.hold = 0;
  if (MG.hits >= MG.rounds) { reward('Deux tasses parfaites. +30 ryo et un thé.', 30, { inv: 'the' }); notify('Thé servi · +30 ryo', 'gold'); end(true); }
}

/* Installations dans le monde */
export function buildJobs(scene, W) {
  const spots = [];
  /* pêche : on cherche un point d'eau près du village */
  for (let i = 0; i < 400 && !spots.length; i++) {
    const x = -70 + (i % 20) * 7, z = 20 + Math.floor(i / 20) * 7;
    if (inWater(x, z) !== null) spots.push({ kind: 'peche', x, z, label: 'Pêcher au bord de l\'eau', k: 'Pêche' });
  }
  spots.push({ kind: 'cueillette', x: -92, z: -62, label: 'Cueillir des plantes (bambouseraie)', k: 'Cueillette' });
  spots.push({ kind: 'forge', x: 8.6, z: -34, label: 'Actionner le soufflet de Raizo', k: 'Forge' });
  spots.push({ kind: 'the', x: 16.4, z: -13.2, label: 'Préparer le thé', k: 'Thé' });
  for (const [i, s] of spots.entries()) {
    W.interact.push({
      id: 'job_' + s.kind, kind: 'job', x: s.x, z: s.z, y: terrainH(s.x, s.z) + 1,
      label: s.label, job: s.kind,
      run: () => open(s.kind),
    });
  }
}
