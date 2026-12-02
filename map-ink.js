/* KAGE: REBIRTH — carte à l'encre
   Le brouillard se lève dans un rayon de 30 m autour de Sora et la carte se
   dessine comme une estampe : bords de pinceau irréguliers au lieu de carrés. */
import * as THREE from 'three';
import { ST } from './story.js?v=20261221';
import { R } from './util.js?v=20261221';

export const FOGN = 64;
export const REVEAL_R = 30;
const MAP_SIZE = 1900;
const CELL = MAP_SIZE / FOGN;

export function revealFog(px, pz) {
  const cx = Math.floor((px + MAP_SIZE / 2) / CELL), cz = Math.floor((pz + MAP_SIZE / 2) / CELL);
  const rad = Math.ceil(REVEAL_R / CELL) + 1;
  for (let i = -rad; i <= rad; i++) for (let j = -rad; j <= rad; j++) {
    const x = cx + i, z = cz + j;
    if (x < 0 || z < 0 || x >= FOGN || z >= FOGN) continue;
    const dx = (x + 0.5) * CELL - MAP_SIZE / 2 - px, dz = (z + 0.5) * CELL - MAP_SIZE / 2 - pz;
    if (Math.hypot(dx, dz) > REVEAL_R + CELL * 0.5) continue;
    ST.fog[z * FOGN + x] = 1;
  }
}

/* Tache d'encre : un disque au bord déchiré, pas un carré. */
function inkBlob(g, x, z, r, seed) {
  const rnd = R;
  g.beginPath();
  const N = 14;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const rr = r * (0.86 + ((i * 37 + seed * 13) % 11) / 40);
    const px = x + Math.cos(a) * rr, pz = z + Math.sin(a) * rr;
    if (i === 0) g.moveTo(px, pz); else g.lineTo(px, pz);
  }
  g.closePath(); g.fill();
}

export function inkFog(g, S) {
  const cs = S / FOGN;
  g.save();
  /* 1. l'inconnu : lavis d'encre, plus dense au centre, qui se fond vers le connu */
  for (let z = 0; z < FOGN; z++) for (let x = 0; x < FOGN; x++) {
    if (ST.fog[z * FOGN + x]) continue;
    const px = x * cs + cs / 2, pz = z * cs + cs / 2;
    const gr = g.createRadialGradient(px, pz, cs * 0.2, px, pz, cs * 1.05);
    gr.addColorStop(0, 'rgba(30,28,34,0.97)');
    gr.addColorStop(0.72, 'rgba(24,22,28,0.93)');
    gr.addColorStop(1, 'rgba(16,15,19,0.4)');
    g.fillStyle = gr;
    g.fillRect(px - cs * 1.1, pz - cs * 1.1, cs * 2.2, cs * 2.2);
  }
  /* 2. bord de pinceau sur la frontière : quelques coups de lavis en plus */
  g.fillStyle = 'rgba(26,24,30,0.8)';
  for (let z = 0; z < FOGN; z++) for (let x = 0; x < FOGN; x++) {
    if (ST.fog[z * FOGN + x]) continue;
    const px = x * cs + cs / 2, pz = z * cs + cs / 2;
    let edge = false;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, nz = z + dz;
      if (nx >= 0 && nz >= 0 && nx < FOGN && nz < FOGN && ST.fog[nz * FOGN + nx]) { edge = true; break; }
    }
    if (edge) inkBlob(g, px, pz, cs * 1.05, x * 7 + z * 3);
  }
  /* 3. coups de pinceau dans l'encre : sans eux, la zone inconnue n'est qu'un
     aplat noir. Des hachures irrégulières, légèrement plus claires, donnent
     la matière du lavis. */
  g.lineCap = 'round';
  for (let i = 0; i < 2600; i++) {
    const px = ((i * 733) % 1009) / 1009 * S, pz = ((i * 419) % 997) / 997 * S;
    const fx = Math.min(FOGN - 1, Math.floor(px / cs)), fz = Math.min(FOGN - 1, Math.floor(pz / cs));
    if (ST.fog[fz * FOGN + fx]) continue;
    const a = 0.35 + ((i * 37) % 30) / 100, len = cs * (0.25 + ((i * 13) % 40) / 60);
    g.strokeStyle = `rgba(${i % 3 ? '86,80,92' : '118,110,120'},${a * 0.42})`;
    g.lineWidth = 1 + (i % 4) * 0.7;
    g.beginPath(); g.moveTo(px, pz); g.lineTo(px + len * 0.7, pz + len * 0.55); g.stroke();
  }
  /* 4. grain de papier sur l'ensemble */
  g.globalCompositeOperation = 'overlay';
  g.fillStyle = 'rgba(242,237,228,0.045)';
  for (let i = 0; i < 900; i++) {
    const px = (i * 97 % 997) / 997 * S, pz = (i * 53 % 991) / 991 * S;
    g.fillRect(px, pz, 2, 1);
  }
  g.restore();
}
