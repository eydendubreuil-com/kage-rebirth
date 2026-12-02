/* KAGE: REBIRTH — marché vivant
   Les prix bougent avec la saison et les événements de la région, entre -30 %
   et +50 %. Le prix affiché est exactement celui qui est débité. */
import { ST } from './story.js?v=20261221';
import { clamp } from './util.js?v=20261221';

export function marketMood() {
  const ev = ST.event && ST.event.kind;
  let f = 0; const why = [];
  if (ST.season === 'hiver') { f += 0.22; why.push('l\'hiver'); }
  if (ST.season === 'automne') { f += 0.08; why.push('la récolte'); }
  if (ev === 'guerre') { f += 0.30; why.push('les rôdeurs sur les routes'); }
  if (ev === 'caravane') { f -= 0.25; why.push('la caravane du nord'); }
  if (ev === 'orage') { f -= 0.10; why.push('l\'orage qui bloque les routes'); }
  const wob = ((((ST.day || 1) * 37) + 11) % 19 - 9) / 100;
  f = clamp(f + wob, -0.3, 0.5);
  return { f, why };
}

export function priceOf(base) { return Math.max(1, Math.round(base * (1 + marketMood().f))); }

export function marketLine() {
  const m = marketMood();
  const pct = Math.round(m.f * 100);
  const sign = pct > 0 ? '+' : '';
  const reason = m.why.length ? ' · ' + m.why.join(', ') : '';
  return `Prix du jour ${sign}${pct} %${reason}`;
}
