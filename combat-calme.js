/* KAGE: REBIRTH — jauge de calme
   Chaque parade parfaite remplit la jauge. Pleine, elle ouvre trois secondes de
   ralenti où les coups de Sora font le double. */
import { G, notify, slowmo, ring, sparks } from './game.js?v=20261221';

export const CALM = { v: 0, max: 100, boost: 0, flash: 0 };
let lastSent = -1;

export function calmAdd(n) {
  if (CALM.boost > 0) return;               /* pas d'accumulation pendant l'effet */
  CALM.v = Math.max(0, Math.min(CALM.max, CALM.v + n));
  if (CALM.v >= CALM.max) calmBurst();
  G.emit('calm', CALM.v);
}

function calmBurst() {
  const pl = G.pl; CALM.v = 0; CALM.boost = 3; CALM.flash = 1.2;
  slowmo(0.3, 3);
  notify('CALME · trois secondes, dégâts doublés', 'gold');
  if (pl) { ring(pl.pos.clone().setY(pl.pos.y + 1.0), '#fff3d6', 2.0); sparks(pl.pos.clone().setY(pl.pos.y + 1.0), 40, '#fff3d6', 7); }
  G.emit('calmBurst');
}

export function calmDmg() { return CALM.boost > 0 ? 2 : 1; }
export function calmReset() { CALM.v = 0; CALM.boost = 0; G.emit('calm', 0); }

export function calmTick(dt) {
  if (CALM.boost > 0) {
    CALM.boost -= dt;
    if (CALM.boost <= 0) { CALM.boost = 0; slowmo(1, 0); }
  }
  if (CALM.flash > 0) CALM.flash = Math.max(0, CALM.flash - dt);
  if (CALM.v !== lastSent) { lastSent = CALM.v; }
}
