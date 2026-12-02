/* KAGE: REBIRTH — personnages : modèle procédural, animation, tissus simulés, personnalisation */
import * as THREE from 'three';
import { T, clamp, lerp, damp, R, rr } from './util.js?v=20261221';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { loadCharacter, instanceOf } from './models3d.js?v=20261221';
import { Movement, retime } from './movement.js?v=20261221';

export const SKINS = ['#e8c4a4', '#d0a07a', '#9c6a48'];
export const OUTFITS = {
  encre:  { name: 'Encre', top: '#1d1c1f', inner: '#e9e2d2', hakama: '#141317', obi: '#9e2c22', accent: '#b83324', pattern: 'asanoha', pat: 'rgba(255,255,255,0.08)' },
  indigo: { name: 'Indigo', top: '#22324e', inner: '#e8e2d4', hakama: '#1a2236', obi: '#e8e2d4', accent: '#d8cfb8', pattern: 'seigaiha', pat: 'rgba(255,255,255,0.1)' },
  sakura: { name: 'Sakura', top: '#e9dfd0', inner: '#c75b78', hakama: '#3c2b33', obi: '#c75b78', accent: '#c75b78', pattern: 'dots', pat: 'rgba(199,91,120,0.25)' },
  foret:  { name: 'Forêt', top: '#3c4a32', inner: '#d9d2bd', hakama: '#2a2e22', obi: '#8a6a34', accent: '#8a6a34', pattern: 'stripe', pat: 'rgba(0,0,0,0.18)' },
  cendre: { name: 'Cendre', top: '#5a5652', inner: '#1c1b1a', hakama: '#2e2c2a', obi: '#b08a3e', accent: '#b08a3e', pattern: 'asanoha', pat: 'rgba(0,0,0,0.15)' },
  kage:   { name: 'Kage (débloquée au chapitre 1)', top: '#0c0c0e', inner: '#5a5f68', hakama: '#09090b', obi: '#c8ccd2', accent: '#c8ccd2', pattern: 'seigaiha', pat: 'rgba(200,204,210,0.07)', locked: 'kage' },
  hana:   { name: 'Disciple de Hana (débloquée en mission)', top: '#f1e9dc', inner: '#9e2c22', hakama: '#9e2c22', obi: '#1c1b1a', accent: '#9e2c22', pattern: 'dots', pat: 'rgba(158,44,34,0.18)', locked: 'hana' },
  /* Une tenue par dojo : elle s'ouvre avec le sceau de la vallée correspondante. */
  kuro:   { name: 'Ombre de Kuro', top: '#15161c', inner: '#2f3440', hakama: '#101116', obi: '#8c2c2c', accent: '#8c2c2c', pattern: 'seigaiha', pat: 'rgba(140,44,44,0.16)', locked: 'kage' },
  tetsu:  { name: 'Acier de Tetsu', top: '#3d4856', inner: '#c9d3dc', hakama: '#26303b', obi: '#b08a3e', accent: '#b08a3e', pattern: 'asanoha', pat: 'rgba(176,138,62,0.14)', locked: 'yama' },
  akane:  { name: 'Écarlate', top: '#7b1d1d', inner: '#f0dfc5', hakama: '#3a1515', obi: '#d8b060', accent: '#d8b060', pattern: 'dots', pat: 'rgba(216,176,96,0.18)', locked: 'akai' },
  nagi:   { name: 'Eau de Nagi', top: '#2a5560', inner: '#e6eee8', hakama: '#1e3a44', obi: '#cfe4e2', accent: '#cfe4e2', pattern: 'seigaiha', pat: 'rgba(207,228,226,0.15)', locked: 'sakura' },
  hisui:  { name: 'Jade', top: '#2d5a44', inner: '#dfe8d2', hakama: '#1f3a2c', obi: '#c9d8a8', accent: '#c9d8a8', pattern: 'asanoha', pat: 'rgba(201,216,168,0.14)', locked: 'hisui' },
  yuki:   { name: 'Neige', top: '#dfe6ec', inner: '#8fb6cd', hakama: '#4a5f70', obi: '#a8c8d8', accent: '#a8c8d8', pattern: 'dots', pat: 'rgba(143,182,205,0.2)', locked: 'yuki' },
  raiden: { name: 'Foudre', top: '#3a2f5c', inner: '#e8e2f0', hakama: '#241d3a', obi: '#c9a45c', accent: '#c9a45c', pattern: 'stripe', pat: 'rgba(201,164,92,0.18)', locked: 'raiden' },
  tsuki:  { name: 'Lune', top: '#454b63', inner: '#eef0f6', hakama: '#2a2e3d', obi: '#d8dce8', accent: '#d8dce8', pattern: 'seigaiha', pat: 'rgba(216,220,232,0.13)', locked: 'tsuki' },
  mugen:  { name: 'Vide', top: '#0e0e10', inner: '#d8d4c8', hakama: '#08080a', obi: '#e8e4da', accent: '#e8e4da', pattern: 'asanoha', pat: 'rgba(232,228,218,0.1)', locked: 'mugen' },
  matsuri: { name: 'Tenue de fête', top: '#8a2f2f', inner: '#f2e4c8', hakama: '#3a2a2a', obi: '#e8c86a', accent: '#e8c86a', pattern: 'dots', pat: 'rgba(232,200,106,0.22)', locked: 'matsuri' },
  neko:   { name: 'Tenue du Chat (30 chats caressés)', top: '#3a3a40', inner: '#d8d4c8', hakama: '#26262b', obi: '#c9a45c', accent: '#c9a45c', pattern: 'dots', pat: 'rgba(201,164,92,0.2)', locked: 'neko' },
  daichi: { name: 'Enfance de Daichi (fin du jeu)', top: '#6b5a44', inner: '#d9cbb0', hakama: '#4a3f31', obi: '#8a6a3a', accent: '#8a6a3a', pattern: 'stripe', pat: 'rgba(60,48,32,0.22)', locked: 'daichi' },
};
export const HAIRS = { chignon: 'Chignon', queue: 'Queue de cheval', court: 'Court', capuche: 'Capuche de ninja' };

/* Vitesse au sol que le cycle d'un clip parcourt réellement (m/s), mesurée
   sur la position des pieds du squelette livré. Sans elle, on jouait la
   marche à une cadence arbitraire : les pieds patinaient, d'où l'impression
   de personnages « pas fluides ». */
const GAIT = new Map();
const _qa = new THREE.Quaternion();

const J = ['hips', 'spine', 'chest', 'neck', 'head', 'shL', 'elL', 'hnL', 'shR', 'elR', 'hnR', 'thL', 'knL', 'ftL', 'thR', 'knR', 'ftR'];
const NJ = J.length;
/* Écartement de repos des bras, en radians : décolle les mains du hakama. */
const ARM_OUT = 0.15;
export function pose(o = {}) { const p = new Float32Array(NJ * 3 + 3); for (const k in o) { if (k === 'y') p[NJ * 3] = o.y; else if (k === 'rx') p[NJ * 3 + 1] = o.rx; else if (k === 'rz') p[NJ * 3 + 2] = o.rz; else { const i = J.indexOf(k); if (i >= 0) { p[i * 3] = o[k][0] || 0; p[i * 3 + 1] = o[k][1] || 0; p[i * 3 + 2] = o[k][2] || 0; } } } return p; }
export function mix(out, a, b, t) { for (let i = 0; i < out.length; i++) out[i] = a[i] + (b[i] - a[i]) * t; return out; }
function addTo(out, a, w) { for (let i = 0; i < out.length; i++) out[i] += a[i] * w; }

/* ---------- poses de référence ---------- */
export const P = {
  idle: pose({ spine: [0.04, 0, 0], neck: [-0.02, 0, 0], shL: [0.05, 0, 0.12], shR: [0.05, 0, -0.12], elL: [-0.18, 0, 0], elR: [-0.18, 0, 0], thL: [0, 0, 0.03], thR: [0, 0, -0.03], hnL: [0, 0, 0], hnR: [0, 0, 0] }),
  guard: pose({ y: -0.07, hips: [0, 0.45, 0], spine: [0.08, -0.25, 0], chest: [0, -0.15, 0], head: [0, -0.2, 0], shR: [-0.75, -0.25, -0.35], elR: [-1.05, 0, 0], hnR: [0.2, 0, 0.4], shL: [-0.9, 0.5, 0.35], elL: [-1.15, 0, 0], thL: [-0.5, 0.35, 0.12], knL: [0.55, 0, 0], ftL: [-0.05, 0, 0], thR: [0.35, 0.3, -0.12], knR: [0.4, 0, 0], ftR: [-0.25, 0, 0] }),
  block: pose({ y: -0.1, hips: [0, 0.4, 0], spine: [0.0, -0.2, 0], shR: [-1.9, -0.4, -0.6], elR: [-0.6, 0, 0], hnR: [0.1, 0, 1.5], shL: [-1.8, 0.6, 0.5], elL: [-0.9, 0, 0], thL: [-0.45, 0.3, 0.15], knL: [0.6, 0, 0], thR: [0.4, 0.3, -0.15], knR: [0.5, 0, 0] }),
  jump: pose({ spine: [0.2, 0, 0], shL: [-0.6, 0, 0.5], shR: [-0.6, 0, -0.5], elL: [-1, 0, 0], elR: [-1, 0, 0], thL: [-1.2, 0, 0], knL: [1.5, 0, 0], thR: [-0.4, 0, 0], knR: [1.1, 0, 0] }),
  land: pose({ y: -0.25, spine: [0.35, 0, 0], shL: [-0.3, 0, 0.4], shR: [-0.3, 0, -0.4], elL: [-0.6, 0, 0], elR: [-0.6, 0, 0], thL: [-0.9, 0, 0.1], knL: [1.5, 0, 0], ftL: [-0.5, 0, 0], thR: [-0.7, 0, -0.1], knR: [1.4, 0, 0], ftR: [-0.6, 0, 0] }),
  dash: pose({ y: -0.28, rx: 0.15, spine: [0.45, 0, 0], chest: [0.2, 0, 0], shL: [0.9, 0, 0.3], shR: [0.6, 0, -0.4], elL: [-0.3, 0, 0], elR: [-0.4, 0, 0], thL: [-1.1, 0, 0], knL: [1.3, 0, 0], thR: [0.7, 0, 0], knR: [0.9, 0, 0], ftR: [0.4, 0, 0] }),
  hurt: pose({ y: -0.05, rx: -0.12, spine: [-0.35, 0.2, 0], chest: [-0.2, 0, 0], head: [-0.3, 0, 0], shL: [-0.4, 0, 0.6], shR: [0.3, 0, -0.7], elL: [-0.9, 0, 0], elR: [-0.5, 0, 0], thL: [-0.3, 0, 0], knL: [0.4, 0, 0], thR: [0.3, 0, 0], knR: [0.3, 0, 0] }),
  down: pose({ y: -0.78, rx: -1.45, spine: [-0.1, 0, 0], head: [0.2, 0.4, 0], shL: [-2.6, 0, 0.6], shR: [-2.4, 0, -0.8], elL: [-0.4, 0, 0], elR: [-0.6, 0, 0], thL: [-0.3, 0, 0.2], knL: [0.6, 0, 0], thR: [-0.1, 0, -0.2], knR: [0.2, 0, 0] }),
  seiza: pose({ y: -0.62, spine: [0.02, 0, 0], shL: [-0.5, 0, 0.1], shR: [-0.5, 0, -0.1], elL: [-0.9, 0, 0], elR: [-0.9, 0, 0], thL: [-1.5, 0, 0.08], knL: [3.0, 0, 0], ftL: [0.6, 0, 0], thR: [-1.5, 0, -0.08], knR: [3.0, 0, 0], ftR: [0.6, 0, 0] }),
  sit: pose({ y: -0.48, spine: [0.05, 0, 0], shL: [-0.4, 0, 0.1], shR: [-0.4, 0, -0.1], elL: [-0.7, 0, 0], elR: [-0.7, 0, 0], thL: [-1.5, 0, 0.1], knL: [1.5, 0, 0], thR: [-1.5, 0, -0.1], knR: [1.5, 0, 0] }),
  bow: pose({ spine: [0.55, 0, 0], chest: [0.15, 0, 0], neck: [0.2, 0, 0], shL: [0.15, 0, 0.05], shR: [0.15, 0, -0.05], elL: [-0.1, 0, 0], elR: [-0.1, 0, 0] }),
  climb: pose({ spine: [0.1, 0, 0], shL: [-2.6, 0, 0.3], shR: [-1.6, 0, -0.3], elL: [-0.6, 0, 0], elR: [-1.2, 0, 0], thL: [-1.1, 0, 0], knL: [1.4, 0, 0], thR: [-0.2, 0, 0], knR: [0.5, 0, 0] }),
  talk: pose({ spine: [0.04, 0, 0], shR: [-0.5, 0.3, -0.2], elR: [-1.3, 0, 0], hnR: [0, 0, 0.4], shL: [0.05, 0, 0.12], elL: [-0.2, 0, 0] }),
  sweep: pose({ spine: [0.35, 0, 0], shL: [-0.7, 0.3, 0.2], shR: [-0.5, -0.2, -0.1], elL: [-0.5, 0, 0], elR: [-0.9, 0, 0], thL: [-0.2, 0, 0.05], knL: [0.25, 0, 0], thR: [0.1, 0, -0.05], knR: [0.2, 0, 0] }),
  ko: pose({ y: -0.6, rx: 0.05, spine: [0.6, 0, 0], head: [0.4, 0, 0], shL: [-0.1, 0, 0.2], shR: [-0.2, 0, -0.2], thL: [-1.6, 0, 0.1], knL: [2.4, 0, 0], thR: [-1.0, 0, -0.1], knR: [1.8, 0, 0] }),
  swim: pose({ rx: 1.32, y: 0.25, spine: [-0.22, 0, 0], chest: [-0.05, 0, 0], head: [0.35, 0, 0], shL: [-2.45, 0, 0.32], shR: [-2.45, 0, -0.32], elL: [-0.7, 0, 0], elR: [-0.7, 0, 0], thL: [0.22, 0, 0.06], knL: [0.28, 0, 0], ftL: [-0.4, 0, 0], thR: [0.22, 0, -0.06], knR: [0.28, 0, 0], ftR: [-0.4, 0, 0] }),
  kneel: pose({ y: -0.55, rx: 0.12, spine: [0.3, 0, 0], head: [0.1, 0, 0], shL: [-0.5, 0, 0.2], shR: [-0.7, 0, -0.2], elL: [-0.8, 0, 0], elR: [-0.9, 0, 0], thL: [-1.5, 0, 0.1], knL: [2.1, 0, 0], thR: [0.2, 0, -0.1], knR: [1.2, 0, 0] }),
};
/* attaques : images clés (t en fraction), fenêtre active, portée, dégâts */
const K = (t, o) => ({ t, p: pose(o) });
export const MOVES = {
  l1: { dur: 0.42, act: [0.32, 0.55], dmg: 9, range: 2.5, arc: 1.4, push: 1.4, lunge: 2.2, next: 'l2', keys: [
    K(0, { y: -0.08, hips: [0, 0.6, 0], spine: [0.1, 0.6, 0], shR: [-1.3, 0.9, -1.1], elR: [-0.9, 0, 0], hnR: [0, 0, 1.2], shL: [-0.4, 0, 0.3], elL: [-1.2, 0, 0], thL: [-0.5, 0.4, 0.1], knL: [0.6, 0, 0], thR: [0.35, 0.3, -0.1], knR: [0.4, 0, 0] }),
    K(0.5, { y: -0.12, hips: [0, -0.3, 0], spine: [0.15, -0.7, 0], shR: [-1.4, -1.0, -0.4], elR: [-0.2, 0, 0], hnR: [0, 0, 1.4], shL: [-0.2, 0, 0.6], elL: [-0.6, 0, 0], thL: [-0.7, 0.2, 0.1], knL: [0.7, 0, 0], thR: [0.5, 0.2, -0.1], knR: [0.3, 0, 0] }),
    K(1, null)] },
  l2: { dur: 0.44, act: [0.3, 0.55], dmg: 10, range: 2.6, arc: 1.3, push: 1.6, lunge: 2.4, next: 'l3', keys: [
    K(0, { y: -0.1, hips: [0, -0.4, 0], spine: [0.15, -0.6, 0], shR: [0.2, -0.5, -0.5], elR: [-0.5, 0, 0], hnR: [0, 0, 0.3], shL: [-0.3, 0, 0.4], elL: [-1, 0, 0], thL: [-0.6, 0, 0.1], knL: [0.6, 0, 0], thR: [0.4, 0, -0.1], knR: [0.4, 0, 0] }),
    K(0.5, { y: -0.04, hips: [0, 0.5, 0], spine: [-0.05, 0.7, 0], shR: [-2.4, 0.6, -0.6], elR: [-0.3, 0, 0], hnR: [0, 0, 0.6], shL: [-0.5, 0, 0.5], elL: [-0.8, 0, 0], thL: [-0.4, 0.3, 0.1], knL: [0.4, 0, 0], thR: [0.3, 0.3, -0.1], knR: [0.3, 0, 0] }),
    K(1, null)] },
  l3: { dur: 0.58, act: [0.36, 0.56], dmg: 15, range: 2.7, arc: 1.1, push: 3.2, lunge: 3.0, next: 'l4', keys: [
    K(0, { y: -0.02, hips: [0, 0.2, 0], spine: [-0.25, 0.1, 0], shR: [-3.0, 0.2, -0.2], elR: [-0.6, 0, 0], hnR: [0.3, 0, 0], shL: [-2.9, 0.3, 0.3], elL: [-0.7, 0, 0], thL: [-0.3, 0.2, 0.1], knL: [0.3, 0, 0], thR: [0.2, 0.2, -0.1], knR: [0.3, 0, 0] }),
    K(0.5, { y: -0.3, hips: [0, 0.2, 0], spine: [0.55, 0.05, 0], shR: [-0.9, 0.1, -0.2], elR: [-0.1, 0, 0], hnR: [0.3, 0, 0], shL: [-0.9, 0.3, 0.3], elL: [-0.2, 0, 0], thL: [-1.0, 0.2, 0.1], knL: [1.1, 0, 0], thR: [0.6, 0.2, -0.1], knR: [0.5, 0, 0] }),
    K(1, null)] },
  l5: { dur: 0.72, act: [0.3, 0.64], dmg: 22, range: 3.2, arc: 2.9, push: 5.5, lunge: 1.2, skill: 'cinquieme', keys: [
    K(0, { y: -0.18, hips: [0, -0.5, 0], spine: [0.1, -0.3, 0], shR: [-0.8, -0.5, -0.5], elR: [-1.0, 0, 0], shL: [0.4, 0.4, 0.4], elL: [-0.8, 0, 0], thL: [-0.4, 0, 0.1], knL: [0.7, 0, 0], thR: [0.5, 0, -0.1], knR: [0.9, 0, 0] }),
    K(0.42, { y: -0.1, hips: [0, -2.0, 0], spine: [0.05, -1.0, 0], chest: [0, -0.4, 0], shR: [0.3, 0, -0.9], elR: [-0.4, 0, 0], shL: [-0.9, 0.8, 0.4], elL: [-0.6, 0, 0], thL: [-0.3, 0, 0.1], knL: [0.4, 0, 0], thR: [-2.1, -0.25, -0.15], knR: [0.15, 0, 0], ftR: [-0.5, 0, 0] }),
    K(1, null)] },
  l4: { dur: 0.62, act: [0.3, 0.62], dmg: 18, range: 3.0, arc: 3.1, push: 3.8, lunge: 1.5, skill: 'quatrieme', keys: [
    K(0, { y: -0.2, hips: [0, 1.2, 0], spine: [0.2, 0.8, 0], shR: [-1.5, 1.2, -1.2], elR: [-0.4, 0, 0], hnR: [0, 0, 1.3], shL: [-0.3, 0, 0.6], elL: [-0.9, 0, 0], thL: [-0.9, 0.5, 0.2], knL: [1.0, 0, 0], thR: [0.6, 0.5, -0.2], knR: [0.7, 0, 0] }),
    K(0.55, { y: -0.25, hips: [0, -2.4, 0], spine: [0.2, -0.9, 0], shR: [-1.5, -1.2, -0.2], elR: [-0.1, 0, 0], hnR: [0, 0, 1.4], shL: [-0.3, 0, 0.8], elL: [-0.6, 0, 0], thL: [-0.9, 0.5, 0.2], knL: [1.0, 0, 0], thR: [0.6, 0.5, -0.2], knR: [0.7, 0, 0] }),
    K(1, null)] },
  heavy: { dur: 0.95, act: [0.52, 0.7], dmg: 26, range: 3.0, arc: 1.6, push: 5, lunge: 3.6, heavy: true, keys: [
    K(0, { y: -0.12, hips: [0, 0.9, 0], spine: [0.0, 0.9, 0], chest: [0, 0.3, 0], shR: [-2.2, 1.4, -0.9], elR: [-1.0, 0, 0], hnR: [0, 0, 1.0], shL: [-2.0, 1.1, 0.3], elL: [-1.0, 0, 0], thL: [-0.6, 0.5, 0.15], knL: [0.8, 0, 0], thR: [0.5, 0.5, -0.15], knR: [0.6, 0, 0] }),
    K(0.42, { y: -0.16, hips: [0, 1.1, 0], spine: [-0.1, 1.1, 0], chest: [0, 0.4, 0], shR: [-2.6, 1.6, -1.0], elR: [-1.1, 0, 0], hnR: [0, 0, 1.0], shL: [-2.3, 1.2, 0.3], elL: [-1.1, 0, 0], thL: [-0.7, 0.6, 0.15], knL: [0.9, 0, 0], thR: [0.6, 0.6, -0.15], knR: [0.7, 0, 0] }),
    K(0.62, { y: -0.34, hips: [0, -0.7, 0], spine: [0.5, -0.9, 0], chest: [0, -0.3, 0], shR: [-1.0, -1.2, -0.3], elR: [-0.1, 0, 0], hnR: [0, 0, 1.4], shL: [-0.9, -0.6, 0.5], elL: [-0.3, 0, 0], thL: [-1.1, 0.3, 0.15], knL: [1.2, 0, 0], thR: [0.8, 0.3, -0.15], knR: [0.5, 0, 0] }),
    K(1, null)] },
  special: { dur: 0.9, act: [0.3, 0.75], dmg: 34, range: 3.2, arc: 1.2, push: 4, lunge: 13, multi: 3, cost: 50, keys: [
    K(0, { y: -0.3, rx: 0.2, spine: [0.5, 0.4, 0], shR: [0.5, 0.6, -0.7], elR: [-0.6, 0, 0], hnR: [0, 0, 0.9], shL: [-0.6, 0, 0.6], elL: [-1.2, 0, 0], thL: [-1.1, 0, 0.1], knL: [1.3, 0, 0], thR: [0.6, 0, -0.1], knR: [0.9, 0, 0] }),
    K(0.45, { y: -0.36, rx: 0.25, spine: [0.5, -0.9, 0], shR: [-1.5, -1.3, -0.3], elR: [-0.1, 0, 0], hnR: [0, 0, 1.5], shL: [0.4, 0, 0.9], elL: [-0.3, 0, 0], thL: [-1.2, 0, 0.1], knL: [1.3, 0, 0], thR: [0.8, 0, -0.1], knR: [0.6, 0, 0] }),
    K(1, null)] },
  parry: { dur: 0.32, act: [0, 0], keys: [K(0, null), K(0.35, { y: -0.08, spine: [0, 0.5, 0], shR: [-1.6, 0.8, -0.9], elR: [-0.7, 0, 0], hnR: [0, 0, 1.6], shL: [-0.3, 0, 0.5], elL: [-1, 0, 0], thL: [-0.4, 0.3, 0.1], knL: [0.5, 0, 0], thR: [0.3, 0.3, -0.1], knR: [0.4, 0, 0] }), K(1, null)] },
  e1: { dur: 0.75, act: [0.55, 0.72], dmg: 11, range: 2.4, arc: 1.2, push: 2, lunge: 2.5, keys: null },
  e2: { dur: 1.05, act: [0.66, 0.82], dmg: 20, range: 2.8, arc: 1.4, push: 4.5, lunge: 4, heavy: true, unblockable: true, keys: null },
};
MOVES.e1.keys = MOVES.l1.keys; MOVES.e2.keys = MOVES.heavy.keys;
MOVES.l4.next = 'l5';

/* ---------- chaîne verlet (foulard, cheveux, rubans) rendue en ruban ---------- */
class Chain {
  constructor(scene, n, seg, width, mat) {
    this.p = []; for (let i = 0; i < n; i++) this.p.push({ x: 0, y: -i * seg, z: 0, px: 0, py: -i * seg, pz: 0 });
    this.seg = seg; this.w = width; this.init = false;
    const g = new THREE.BufferGeometry(); this.pos = new Float32Array(n * 2 * 3); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    const idx = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(idx);
    const uv = []; for (let i = 0; i < n; i++) uv.push(0, i / (n - 1), 1, i / (n - 1)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.castShadow = true; scene.add(this.mesh);
  }
  step(anchor, side, dt, wind, gravity = 9.8) {
    const p = this.p; const d = Math.min(dt, 1 / 30);
    if (this.init && Math.hypot(p[0].x - anchor.x, p[0].y - anchor.y, p[0].z - anchor.z) > 1.5) this.init = false;
    if (!this.init) { for (let i = 0; i < p.length; i++) { p[i].x = p[i].px = anchor.x; p[i].y = p[i].py = anchor.y - i * this.seg; p[i].z = p[i].pz = anchor.z; } this.init = true; }
    p[0].x = anchor.x; p[0].y = anchor.y; p[0].z = anchor.z;
    for (let i = 1; i < p.length; i++) { const q = p[i]; const vx = (q.x - q.px) * 0.94, vy = (q.y - q.py) * 0.94, vz = (q.z - q.pz) * 0.94; q.px = q.x; q.py = q.y; q.pz = q.z;
      q.x += vx + wind.x * d * d; q.y += vy - gravity * d * d; q.z += vz + wind.z * d * d; }
    for (let k = 0; k < 4; k++) for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = Math.hypot(dx, dy, dz) || 1e-4, f = (l - this.seg) / l;
      if (i === 0) { b.x -= dx * f; b.y -= dy * f; b.z -= dz * f; } else { a.x += dx * f * 0.5; a.y += dy * f * 0.5; a.z += dz * f * 0.5; b.x -= dx * f * 0.5; b.y -= dy * f * 0.5; b.z -= dz * f * 0.5; } }
    /* Ruban effilé qui se vrille : un foulard n'est pas une planche de bois. */
    this.tw = (this.tw || 0) + d * 1.4;
    for (let i = 0; i < p.length; i++) {
      const u = i / (p.length - 1 || 1), w = this.w * (1 - u * 0.62);
      const tw = Math.sin(this.tw + u * 3.4) * 0.9 * u, c = Math.cos(tw), sn = Math.sin(tw);
      const ox = side.x * c * w, oy = side.y * c * w + sn * w * 0.55, oz = side.z * c * w;
      this.pos.set([p[i].x - ox, p[i].y - oy, p[i].z - oz, p[i].x + ox, p[i].y + oy, p[i].z + oz], i * 6);
    }
    this.mesh.geometry.attributes.position.needsUpdate = true; this.mesh.geometry.computeVertexNormals();
  }
  dispose(scene) { scene.remove(this.mesh); this.mesh.geometry.dispose(); }
}

/* Type de GLB par défaut : plus aucun personnage procédural dans le monde.
   Les villageois, élèves et marchands qui n'ont pas de modèle propre prennent
   le type qui correspond à leur rôle ; la teinte et l'échelle les distinguent. */
function defaultModelFor(o) {
  if (o.model) return o.model;
  if (o.mask || o.hair === 'capuche') return 'wasureru';
  if (o.kasa || o.beard || o.horns || o.ragged) return 'sanzoku';
  if (o.pack || o.abacus || o.shop) return 'shonin';
  /* Enfants et petits gabarits : le type le plus fin. */
  if ((o.scale || 1) < 0.8) return 'deshi';
  /* Les autres habitants se répartissent sur les types existants, de façon
     stable (même nom = même type d'une partie à l'autre). */
  const s = (o.id || '') + '|' + (o.name || '') + '|' + (o.hair || '');
  let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  const pool = ['deshi', 'deshi', 'deshi', 'deshi', 'deshi', 'deshi', 'shonin', 'shonin', 'wasureru', 'ronin'];
  return pool[(h >>> 8) % pool.length];
}

const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _wv = new THREE.Vector3(), _q = new THREE.Quaternion();
const MAT_CACHE = new Map();
/* Les matériaux de personnage restent tels quels. Un ancien liseré calculé sur
   l'angle de vue assombrissait le bord de CHAQUE pièce du modèle : sur un GLB
   fait de plusieurs maillages, cela découpait le personnage en morceaux cernés
   de noir. La silhouette se détache désormais par l'éclairage seul. */
function actorShader(m) { return m; }
function mat(key, f) { if (!MAT_CACHE.has(key)) MAT_CACHE.set(key, actorShader(f())); return MAT_CACHE.get(key); }
/* Une palette propre à un personnage remplace les couleurs de sa tenue. La clé
   dérive du contenu : deux personnages qui partagent une tenue mais pas ses
   couleurs obtiennent des matériaux et des textures distincts. */
function paletteKey(p) {
  if (!p || typeof p !== 'object') return '';
  const s = JSON.stringify(p); let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return ':' + h.toString(36);
}

export class Actor {
  constructor(scene, o = {}) {
    this.scene = scene; this.o = Object.assign({ outfit: 'encre', hair: 'chignon', skin: 0, scarf: true, band: false, kasa: false, mask: false, scale: 1, sword: true, chains: true, hairColor: '#141210', name: '' }, o);
    this.root = new THREE.Group(); scene.add(this.root);
    this.cur = pose(); this.tmp = pose(); this.base = pose(); mix(this.cur, P.idle, P.idle, 0);
    this.phase = R() * 6; this.blinkT = rr(1, 4); this.blink2 = 0; this.emotion = 'neutre'; this.talking = 0; this.lookAt = null; this.headYaw = 0;
    this.chains = []; this.swordDrawn = false;
    /* Profil de mouvement : choisi par personnage, jamais inventé à la volée. */
    this.mvo = new Movement(o.profile || o.model || o.name || '');
    this.build();
  }
  build() {
    const o = this.o, s = o.scale;
    /* Le modèle 3D est détaché le temps de reconstruire le corps procédural :
       sinon mergeStatic() le fusionnerait en maillage fixe. Il est remis après. */
    if (this.modelRoot) this.modelRoot.removeFromParent();
    /* Le sabre de la construction précédente peut être resté dans la main du
       modèle : on le retire, sinon les lames s'empilent. */
    if (this.modelSword) { this.modelSword.removeFromParent(); this.modelSword = null; }
    this.sword = null;
    const OF = o.palette ? Object.assign({}, OUTFITS[o.outfit] || OUTFITS.encre, o.palette) : (OUTFITS[o.outfit] || OUTFITS.encre);
    const pk = o.palette ? paletteKey(o.palette) : '';
    for (const c of this.chains) c.dispose(this.scene); this.chains = [];
    /* Le corps précédent est jeté : ses géométries aussi, sinon chaque
       changement de tenue laisse un personnage entier en mémoire vidéo. */
    this._freeBody();
    while (this.root.children.length) this.root.remove(this.root.children[0]);
    const skin = mat('skin' + o.skin, () => new THREE.MeshStandardMaterial({ color: SKINS[o.skin] || o.skin, roughness: 0.5, envMapIntensity: 0.45 }));
    const topM = mat('top' + o.outfit + pk, () => new THREE.MeshStandardMaterial({ map: T.cloth(o.outfit + pk + 't', OF.top, OF.pattern, OF.pat), roughness: 0.92 }));
    const hakM = mat('hak' + o.outfit + pk, () => new THREE.MeshStandardMaterial({ map: T.cloth(o.outfit + pk + 'h', OF.hakama, 'stripe', 'rgba(0,0,0,0.12)'), roughness: 0.95, side: THREE.DoubleSide }));
    const inM = mat('in' + OF.inner + pk, () => new THREE.MeshStandardMaterial({ color: OF.inner, roughness: 0.9 }));
    const obiM = mat('obi' + OF.obi + pk, () => new THREE.MeshStandardMaterial({ color: OF.obi, roughness: 0.8 }));
    const accM = mat('acc' + OF.accent + pk, () => new THREE.MeshStandardMaterial({ color: OF.accent, roughness: 0.85, side: THREE.DoubleSide }));
    const hairM = mat('hair' + o.hairColor, () => new THREE.MeshStandardMaterial({ color: o.hairColor, roughness: 0.5, metalness: 0.05 }));
    const hairHiM = mat('hairHi' + o.hairColor, () => new THREE.MeshStandardMaterial({ color: new THREE.Color(o.hairColor).offsetHSL(0, 0, 0.09), roughness: 0.42 }));
    const dark = mat('eye', () => new THREE.MeshStandardMaterial({ color: '#16110e', roughness: 0.3 }));
    const white = mat('white', () => new THREE.MeshStandardMaterial({ color: '#f7f1e7', roughness: 0.3, envMapIntensity: 0.3 }));
    const irisCol = o.iris || '#6b4a2b';
    const irisM = mat('iris' + irisCol, () => new THREE.MeshStandardMaterial({ map: T.iris(irisCol.replace('#', ''), irisCol), color: '#ffffff', roughness: 0.16 }));
    const pupilM = mat('pupil', () => new THREE.MeshStandardMaterial({ color: '#080706', roughness: 0.22 }));
    const shineM = mat('eyeShine', () => new THREE.MeshBasicMaterial({ color: '#fffdf7' }));
    const lipM = mat('lip' + o.skin, () => new THREE.MeshStandardMaterial({ color: ['#a4625a', '#8c5242', '#6d3b30'][o.skin] || '#8c5242', roughness: 0.4 }));
    const mouthIn = mat('mouthIn', () => new THREE.MeshStandardMaterial({ color: '#3a1a16', roughness: 0.85 }));
    const lashM = mat('lash', () => new THREE.MeshStandardMaterial({ color: '#0b0807', roughness: 0.7 }));
    const stitM = mat('stitch', () => new THREE.MeshStandardMaterial({ color: '#cfc3a8', roughness: 0.8 }));
    const cordCol = o.cordColor || OF.accent;
    const cordM = mat('cord' + cordCol + pk, () => new THREE.MeshStandardMaterial({ color: cordCol, roughness: 0.5 }));
    const trimM = o.plainTrim ? topM : accM;
    const monM = o.monColor ? mat('mon' + o.monColor, () => new THREE.MeshStandardMaterial({ color: o.monColor, roughness: 0.8 })) : accM;
    const tabi = mat('tabi', () => new THREE.MeshStandardMaterial({ color: '#e9e4da', roughness: 0.9 }));
    const steel = mat('steel', () => new THREE.MeshStandardMaterial({ color: '#d9dde2', roughness: 0.18, metalness: 1 }));
    const wrap = mat('wrap', () => new THREE.MeshStandardMaterial({ color: '#1a1714', roughness: 0.8 }));
    const lac = mat('lac', () => new THREE.MeshStandardMaterial({ color: '#2a1410', roughness: 0.3, metalness: 0.2 }));
    const goldM = mat('gold', () => new THREE.MeshStandardMaterial({ color: '#b08a3e', roughness: 0.35, metalness: 0.9 }));
    const kasaM = mat('kasa', () => new THREE.MeshStandardMaterial({ map: T.tatami(), color: '#c9b98a', roughness: 0.9, side: THREE.DoubleSide }));
    const leatherM = mat('leather', () => new THREE.MeshStandardMaterial({ color: '#5b3b24', roughness: 0.82 }));
    const jadeM = mat('jade', () => new THREE.MeshStandardMaterial({ color: '#3f8f5a', roughness: 0.35, metalness: 0.1 }));
    const navyM = mat('navyGuard', () => new THREE.MeshStandardMaterial({ color: '#3a4d68', roughness: 0.6, metalness: 0.25 }));
    const furM = mat('fur', () => new THREE.MeshStandardMaterial({ color: '#e9e7e1', roughness: 1 }));
    const streakM = mat('streak' + (o.streak || ''), () => new THREE.MeshStandardMaterial({ color: o.streak || '#cfcdc6', roughness: 0.45 }));
    const add = (parent, geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); me.castShadow = true; me.receiveShadow = true; parent.add(me); return me; };
    const G = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
    const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 10);
    const lathe = (pts, seg = 16) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg);

    const j = this.j = {};
    const body = this.body = G(this.root, 0, 0, 0); body.scale.set(s * (o.frameX || 1), s, s);
    j.hips = G(body, 0, 0.95, 0);
    j.spine = G(j.hips, 0, 0.06, 0); j.chest = G(j.spine, 0, 0.2, 0); j.neck = G(j.chest, 0, 0.27, 0); j.head = G(j.neck, 0, 0.08, 0);
    j.shL = G(j.chest, 0.19, 0.22, 0); j.elL = G(j.shL, 0, -0.29, 0); j.hnL = G(j.elL, 0, -0.26, 0);
    j.shR = G(j.chest, -0.19, 0.22, 0); j.elR = G(j.shR, 0, -0.29, 0); j.hnR = G(j.elR, 0, -0.26, 0);
    j.thL = G(j.hips, 0.1, -0.04, 0); j.knL = G(j.thL, 0, -0.44, 0); j.ftL = G(j.knL, 0, -0.43, 0);
    j.thR = G(j.hips, -0.1, -0.04, 0); j.knR = G(j.thR, 0, -0.44, 0); j.ftR = G(j.knR, 0, -0.43, 0);
    /* torse : kimono croisé */
    add(j.spine, lathe([[0, -0.02], [0.17, -0.02], [0.175, 0.08], [0.17, 0.2]]), topM);
    add(j.chest, lathe([[0, 0], [0.17, 0], [0.19, 0.1], [0.2, 0.18], [0.17, 0.25], [0.08, 0.29], [0, 0.29]]), topM).scale.set(1, 1, 0.78);
    /* Col croisé : les revers s'écartent vers les épaules et se rejoignent à la taille.
       Les signes étaient inversés, ce qui dessinait un X sur la poitrine. */
    add(j.chest, new THREE.BoxGeometry(0.05, 0.27, 0.02), inM, 0.045, 0.13, 0.152, 0, 0, -0.42);
    add(j.chest, new THREE.BoxGeometry(0.05, 0.27, 0.02), inM, -0.045, 0.13, 0.155, 0, 0, 0.42);
    add(j.chest, new THREE.BoxGeometry(0.035, 0.26, 0.022), topM, -0.055, 0.12, 0.158, 0, 0, 0.42);
    add(j.chest, new THREE.CylinderGeometry(0.105, 0.14, 0.055, 14, 1, true), inM, 0, 0.255, 0);
    add(j.chest, new THREE.BoxGeometry(0.04, 0.235, 0.018), inM, 0.055, 0.12, 0.157, 0, 0, -0.36);
    /* liserés du kimono et mon du dojo : les tenues gagnent une vraie finition */
    add(j.chest, new THREE.BoxGeometry(0.012, 0.30, 0.018), trimM, 0.060, 0.13, 0.161, 0, 0, -0.43);
    add(j.chest, new THREE.BoxGeometry(0.012, 0.30, 0.018), trimM, -0.060, 0.13, 0.158, 0, 0, 0.43);
        const crest = add(j.chest, new THREE.CircleGeometry(0.024, 18), monM, -0.05, 0.198, 0.156); crest.rotation.z = 0.2;
    /* Poitrine nue sous le kimono ouvert (Raiden). */
    if (o.openChest) {
      add(j.chest, new THREE.BoxGeometry(0.075, 0.21, 0.008), skin, 0, 0.155, 0.150);
      add(j.chest, new THREE.BoxGeometry(0.095, 0.035, 0.006), skin, 0, 0.055, 0.152);
    }
    add(j.chest, new THREE.TorusGeometry(0.025, 0.0028, 4, 18), goldM, -0.05, 0.198, 0.157);
    add(j.hips, new THREE.CylinderGeometry(0.185, 0.18, 0.13, 18), obiM, 0, 0.06, 0).scale.z = 0.8;
    add(j.hips, new THREE.BoxGeometry(0.16, 0.09, 0.07), obiM, 0, 0.07, -0.16);
    add(j.hips, new THREE.BoxGeometry(0.06, 0.18, 0.025), obiM, 0.02, -0.1, 0.17, 0.12, 0, 0.18);
    add(j.hips, new THREE.BoxGeometry(0.05, 0.14, 0.02), obiM, -0.04, -0.08, 0.168, 0.1, 0, -0.2);
    /* cordon d'obi et nœud dans le dos */
    add(j.hips, new THREE.TorusGeometry(0.19, 0.0055, 5, 26), cordM, 0, 0.074, 0, Math.PI / 2).scale.z = 0.82;
    add(j.hips, new THREE.SphereGeometry(0.026, 10, 8), cordM, 0, 0.072, -0.19).scale.set(1.25, 0.8, 0.7);
    for (const sx of [-1, 1]) add(j.hips, new THREE.CapsuleGeometry(0.006, 0.07, 2, 6), cordM, sx * 0.035, 0.03, -0.185, 0.3, 0, sx * 0.35);
    for (const sx of [-1, 1]) add(j.hips, new THREE.BoxGeometry(0.018, 0.16, 0.012), inM, sx * 0.065, -0.02, 0.162, 0, 0, sx * 0.08);
    /* hakama : jambes larges + pans avant / arrière */
    for (const t of [j.thL, j.thR]) { add(t, new THREE.CylinderGeometry(0.12, 0.2, 0.86, 14, 1, true), hakM, 0, -0.4, 0); add(t, new THREE.CylinderGeometry(0.2, 0.2, 0.01, 14), hakM, 0, -0.83, 0); }
    j.hakF = G(j.hips, 0, 0.02, 0.12); add(j.hakF, new THREE.BoxGeometry(0.36, 0.72, 0.02), hakM, 0, -0.36, 0);
    j.hakB = G(j.hips, 0, 0.04, -0.13); add(j.hakB, new THREE.BoxGeometry(0.38, 0.74, 0.02), hakM, 0, -0.37, 0);
    const pleatM = mat('pleat' + o.outfit + pk, () => new THREE.MeshStandardMaterial({ color: new THREE.Color(OF.hakama).offsetHSL(0, 0, -0.045), roughness: 0.95 }));
    for (const px of [-0.13, -0.065, 0, 0.065, 0.13]) {
      add(j.hakF, new THREE.BoxGeometry(0.011, 0.68, 0.012), pleatM, px, -0.36, 0.012);
      add(j.hakB, new THREE.BoxGeometry(0.011, 0.70, 0.012), pleatM, px, -0.37, -0.012);
    }
    add(j.hips, lathe([[0.17, 0.04], [0.2, -0.04], [0.24, -0.14]], 14), hakM).scale.z = 0.82;
    /* Ourlet effiloché (Sanzoku, Wasureru). */
    if (o.ragged) for (const z of [0.158, -0.158]) for (let k = 0; k < 7; k++) {
      add(j.hips, new THREE.ConeGeometry(0.026, 0.08 + (k % 3) * 0.03, 3), hakM, -0.15 + k * 0.05, -0.80, z, Math.PI, 0, (k - 3) * 0.05);
    }
    /* bras : manches larges, avant-bras, mains */
    for (const [sh, el, hn, side] of [[j.shL, j.elL, j.hnL, 1], [j.shR, j.elR, j.hnR, -1]]) {
      add(sh, cap(0.055, 0.2), topM, 0, -0.14, 0);
      add(sh, new THREE.CylinderGeometry(0.075, 0.13, 0.3, 12, 1, true), topM, 0, -0.17, 0);
      const flap = G(sh, 0, -0.06, 0); add(flap, new THREE.BoxGeometry(0.02, 0.24, 0.2), topM, side * 0.03, -0.16, 0); j[side > 0 ? 'flapL' : 'flapR'] = flap;
      add(sh, new THREE.SphereGeometry(0.07, 10, 8), topM, 0, -0.01, 0).scale.set(1, 0.82, 1);
      add(el, cap(0.042, 0.17), skin, 0, -0.12, 0);
      add(el, new THREE.CylinderGeometry(0.048, 0.052, 0.12, 10), wrap, 0, -0.2, 0);
      add(el, new THREE.CylinderGeometry(0.052, 0.058, 0.055, 10, 1, true), topM, 0, -0.255, 0);
      const hand = G(hn, 0, 0, 0);
      add(hand, new THREE.BoxGeometry(0.058, 0.072, 0.036), skin, 0, -0.035, 0.012);
      for (let fi = 0; fi < 4; fi++) { add(hand, cap(0.0072, 0.036), skin, -0.021 + fi * 0.014, -0.083, 0.016, 0.08); add(hand, new THREE.SphereGeometry(0.0058, 6, 5), skin, -0.021 + fi * 0.014, -0.052, 0.019); }
      add(hand, cap(0.009, 0.032), skin, 0.031, -0.045, 0.012, 0, 0, -0.72);
      add(hand, new THREE.CylinderGeometry(0.048, 0.045, 0.035, 10, 1, true), wrap, 0, 0.002, 0);
      add(sh, new THREE.TorusGeometry(0.127, 0.003, 4, 18), stitM, 0, -0.315, 0, Math.PI / 2);
    }
    for (const [ft] of [[j.ftL], [j.ftR]]) {
      add(ft, new THREE.BoxGeometry(0.09, 0.07, 0.24), tabi, 0, -0.03, 0.05);
      add(ft, new THREE.BoxGeometry(0.1, 0.02, 0.26), lac, 0, -0.07, 0.05);
      add(ft, new THREE.BoxGeometry(0.095, 0.012, 0.026), wrap, 0, 0.01, 0.09, 0.1);
      add(ft, new THREE.BoxGeometry(0.085, 0.012, 0.02), wrap, 0, -0.005, 0.02);
      add(ft, new THREE.CylinderGeometry(0.042, 0.045, 0.045, 8, 1, true), hakM, 0, 0.03, -0.01);
    }
    /* tête : crâne, mâchoire, pommettes, arcades et nez sont construits
       séparément. Une simple sphère donnait un visage de poupée ; ces volumes
       créent un vrai profil humain, lisible même de trois quarts. */
    const H = j.head;
    const headM = add(H, new THREE.SphereGeometry(0.1, 28, 22), skin, 0, 0.1, 0.004); headM.scale.set(0.94, 1.1, 1.0);
    const jaw = add(H, new THREE.SphereGeometry(0.082, 22, 16), skin, 0, 0.052, 0.018); jaw.scale.set(0.86, 0.74, 0.92);
    if (o.female) { jaw.scale.x *= 0.93; headM.scale.x *= 0.97; }
    add(H, new THREE.SphereGeometry(0.03, 14, 12), skin, 0, 0.032, 0.086).scale.set(1.15, 0.82, 0.7);
    for (const sx of [-1, 1]) {
      add(H, new THREE.SphereGeometry(0.032, 14, 12), skin, sx * 0.057, 0.091, 0.061).scale.set(1, 0.7, 0.58);
      add(H, new THREE.SphereGeometry(0.03, 12, 10), skin, sx * 0.047, 0.134, 0.057).scale.set(1.3, 0.38, 0.52);
      add(H, new THREE.SphereGeometry(0.022, 12, 10), skin, sx * 0.096, 0.098, 0.002).scale.set(0.52, 1.06, 0.92);
      add(H, new THREE.TorusGeometry(0.0145, 0.0035, 5, 12), skin, sx * 0.097, 0.099, 0.004, 0, Math.PI / 2, 0).scale.set(0.9, 1.05, 0.65);
      add(H, new THREE.SphereGeometry(0.009, 8, 6), mat('earIn', () => new THREE.MeshStandardMaterial({ color: '#b57c63', roughness: 0.66 })), sx * 0.099, 0.096, 0.008).scale.set(0.42, 0.68, 0.4);
    }
    /* nez : arête, pointe et ailes */
    add(H, new THREE.CapsuleGeometry(0.0076, 0.045, 3, 8), skin, 0, 0.083, 0.096, 0.18).scale.set(0.80, 1, 1.02);
    add(H, new THREE.SphereGeometry(0.0095, 10, 8), skin, 0, 0.061, 0.105).scale.set(1, 0.84, 0.86);
    for (const sx of [-1, 1]) {
      add(H, new THREE.SphereGeometry(0.0085, 8, 6), skin, sx * 0.013, 0.059, 0.101).scale.set(0.9, 0.78, 0.7);
      add(H, new THREE.SphereGeometry(0.0034, 6, 5), mouthIn, sx * 0.0105, 0.0555, 0.1095).scale.set(0.6, 0.42, 0.3);
    }
    /* yeux : sclère, iris fibreux, pupille, reflet, paupière et cils */
    this.eyes = []; this.brows = []; this.lids = [];
    for (const sx of [-1, 1]) {
      const w = add(H, new THREE.SphereGeometry(0.0182, 16, 12), white, sx * 0.031, 0.108, 0.084); w.scale.set(1.55, 0.60, 0.68);
      const ir = add(H, new THREE.CircleGeometry(0.0134, 22), irisM, sx * 0.031, 0.108, 0.1012); ir.scale.set(1, 0.86, 1);
      const pu = add(H, new THREE.CircleGeometry(0.0062, 16), pupilM, sx * 0.031, 0.108, 0.1019); pu.scale.set(1, 0.9, 1);
      add(H, new THREE.TorusGeometry(0.0134, 0.0014, 4, 22), lashM, sx * 0.031, 0.108, 0.1016).scale.set(1, 0.86, 1);
      const sh = add(H, new THREE.CircleGeometry(0.0022, 10), shineM, sx * 0.0345, 0.1125, 0.1026);
      for (const part of [w, ir, pu, sh]) { part.userData.baseScaleY = part.scale.y; this.eyes.push(part); }
      const lid = add(H, new THREE.SphereGeometry(0.0215, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.44), skin, sx * 0.035, 0.1185, 0.084); lid.scale.set(1.28, 0.62, 0.72); lid.rotation.x = -0.38; this.lids.push(lid);
      for (let k = 0; k < 3; k++) add(H, new THREE.BoxGeometry(0.015, 0.0016, 0.003), lashM, sx * (0.024 + k * 0.007), 0.1185 + k * 0.0008, 0.0995, 0, 0, sx * (0.14 - k * 0.06));
      this.brows.push(add(H, new THREE.CapsuleGeometry(o.female ? 0.0042 : 0.0048, o.female ? 0.024 : 0.026, 2, 6), hairM, sx * 0.033, 0.1345, 0.094, 0, 0, Math.PI / 2 + sx * 0.1));
    }
    /* lèvres charnues, bouche intérieure et menton */
    add(H, new THREE.SphereGeometry(0.058, 12, 9), skin, 0, 0.028, 0.012).scale.set(0.82, 0.48, 0.78);
    this.mouth = G(H, 0, 0.0435, 0.101);
    add(this.mouth, new THREE.CapsuleGeometry(0.0022, 0.020, 2, 6), lipM, 0, 0.0022, 0.001, 0, 0, Math.PI / 2);
    add(this.mouth, new THREE.CapsuleGeometry(0.0028, 0.018, 2, 6), lipM, 0, -0.0028, 0.002, 0, 0, Math.PI / 2).scale.set(1, 0.8, 1);
    add(this.mouth, new THREE.BoxGeometry(0.017, 0.0016, 0.002), mouthIn, 0, -0.0002, 0.0015);
    for (const sx of [-1, 1]) add(this.mouth, new THREE.SphereGeometry(0.0018, 6, 5), lipM, sx * 0.0118, 0.0012, 0.001).scale.set(0.7, 0.9, 0.6);
    /* cheveux */
    const hairCap = add(H, new THREE.SphereGeometry(0.108, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), hairM, 0, 0.115, -0.006); hairCap.scale.set(1, 1.12, 1.06); hairCap.rotation.x = -0.25;
    const hairBack = add(H, new THREE.SphereGeometry(0.1, 16, 10, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.4), hairM, 0, 0.1, -0.02); hairBack.scale.set(1.03, 1.1, 1.06);
    if (o.hair === 'bald') { hairCap.visible = false; hairBack.visible = false; }
    if (o.hair === 'chignon') {
      add(H, new THREE.CylinderGeometry(0.022, 0.03, 0.09, 10), hairM, 0, 0.215, -0.04, -0.6);
      add(H, new THREE.SphereGeometry(0.035, 12, 9), hairM, 0, 0.23, -0.07);
      add(H, new THREE.CapsuleGeometry(0.014, 0.11, 3, 6), hairM, -0.084, 0.075, -0.005, 0, 0, 0.22);
      add(H, new THREE.CapsuleGeometry(0.014, 0.11, 3, 6), hairM, 0.084, 0.075, -0.005, 0, 0, -0.22);
      add(H, new THREE.CylinderGeometry(0.006, 0.006, 0.14, 6), goldM, 0, 0.235, -0.04, 0, 0, Math.PI / 2);
    }
    if (o.hair === 'court') {
      for (let k = 0; k < 7; k++) add(H, new THREE.ConeGeometry(0.03, 0.08, 5), hairM, (k - 3) * 0.025, 0.17, 0.08, 1.9, 0, (k - 3) * 0.12);
      add(H, new THREE.BoxGeometry(0.018, 0.075, 0.02), hairM, -0.089, 0.075, 0.03, 0, 0, 0.12);
      add(H, new THREE.BoxGeometry(0.018, 0.075, 0.02), hairM, 0.089, 0.075, 0.03, 0, 0, -0.12);
    }
    if (o.hair === 'queue') {
      add(H, new THREE.SphereGeometry(0.03, 10, 8), hairM, 0, 0.17, -0.1);
      add(H, new THREE.CapsuleGeometry(0.03, 0.28, 4, 8), hairM, 0, 0.01, -0.17, 0.35, 0, 0.04);
      add(H, new THREE.ConeGeometry(0.045, 0.14, 7), hairM, 0, -0.135, -0.23, -0.3);
      add(H, new THREE.TorusGeometry(0.033, 0.008, 6, 12), accM, 0, 0.13, -0.11, 0, 0, Math.PI / 2);
      if (o.chains) { const c = new Chain(this.scene, 7, 0.07, 0.035, hairM); c.attach = () => this.wpos(H, 0, 0.16, -0.12); c.side = 'x'; this.chains.push(c); }
    }
    /* Catogan : court hérissé + petite queue haute, comme Akira. */
    if (o.hair === 'catogan') {
      for (let k = 0; k < 7; k++) add(H, new THREE.ConeGeometry(0.028, o.band ? 0.062 : 0.085, 5), hairM, (k - 3) * 0.024, o.band ? 0.163 : 0.185, 0.055, 1.55, 0, (k - 3) * 0.14);
      add(H, new THREE.SphereGeometry(0.032, 10, 8), hairM, 0, 0.205, -0.06);
      add(H, new THREE.CapsuleGeometry(0.028, 0.14, 3, 7), hairM, 0, 0.13, -0.13, 0.5, 0, 0.1);
      add(H, new THREE.TorusGeometry(0.03, 0.007, 5, 12), accM, 0, 0.195, -0.065, 0, 0, Math.PI / 2);
    }
    /* Carré court : Hana. Deux pans qui encadrent la mâchoire et une frange pleine. */
    if (o.hair === 'bob') {
      for (const sx of [-1, 1]) add(H, new THREE.CapsuleGeometry(0.024, 0.13, 3, 8), hairM, sx * 0.095, 0.075, -0.012, 0.02, 0, sx * 0.06);
      add(H, new THREE.BoxGeometry(0.19, 0.09, 0.07), hairM, 0, 0.055, -0.072);
      add(H, new THREE.BoxGeometry(0.155, 0.038, 0.035), hairM, 0, 0.152, 0.082, -0.18);
    }
    /* Longs : Hisui (queue haute courte) et Akane (queue haute très longue). */
    if (o.hair === 'long' || o.hair === 'longtail') {
      const tail = o.longHair ? 0.68 : (o.hair === 'long' ? 0.30 : 0.62);
      add(H, new THREE.CapsuleGeometry(0.058, 0.32, 4, 10), hairM, 0, 0.02, -0.085, 0.08);
      /* masse dans le dos : sans elle, les cheveux longs disparaissent de face */
      add(H, new THREE.CapsuleGeometry(0.085, o.longHair ? 0.62 : 0.40, 4, 12), hairM, 0, o.longHair ? -0.22 : -0.10, -0.105, 0.05).scale.z = 0.7;
      for (const sx of [-1, 1]) add(H, new THREE.CapsuleGeometry(0.020, o.longHair ? 0.44 : 0.26, 3, 6), hairM, sx * 0.080, o.longHair ? -0.10 : 0.02, -0.015, 0.12, 0, sx * 0.05);
      if (!o.longHair) {
        add(H, new THREE.SphereGeometry(0.035, 10, 8), hairM, 0, 0.215, -0.045);
        add(H, new THREE.CapsuleGeometry(0.032, tail, 4, 8), hairM, 0, 0.16 - tail * 0.55, -0.16, 0.22, 0, 0.06);
        add(H, new THREE.TorusGeometry(0.031, 0.008, 5, 12), accM, 0, 0.205, -0.05, 0, 0, Math.PI / 2);
      } else {
        add(H, new THREE.CapsuleGeometry(0.040, 0.50, 4, 8), hairM, 0, -0.36, -0.145, 0.06);
      }
    }
    /* Crâne rasé court (Tetsu) : on garde une calotte fine, sans mèches. */
    if (o.hair === 'buzz') {
      hairCap.scale.set(0.972, 1.02, 0.99);
      hairBack.scale.set(0.972, 1.02, 0.99);
    }
    /* Queue basse (Tsuki, Yuki) : masse dans le dos et lien à la nuque. */
    if (o.hair === 'lowtail') {
      add(H, new THREE.CapsuleGeometry(0.060, 0.30, 4, 10), hairM, 0, 0.02, -0.085, 0.08);
      add(H, new THREE.CapsuleGeometry(0.088, 0.42, 4, 12), hairM, 0, -0.12, -0.115, 0.05).scale.z = 0.72;
      add(H, new THREE.SphereGeometry(0.042, 10, 8), hairM, 0, 0.015, -0.125);
      add(H, new THREE.CapsuleGeometry(0.034, 0.50, 4, 8), hairM, 0, -0.28, -0.155, 0.10);
      add(H, new THREE.TorusGeometry(0.038, 0.008, 5, 12), accM, 0, 0.015, -0.125, 0, 0, Math.PI / 2);
    }
    /* Mèche claire de Kuro, posée sur le devant. */
    if (o.streak) {
      add(H, new THREE.CapsuleGeometry(0.013, 0.13, 2, 6), streakM, -0.050, 0.165, 0.065, 0.18, 0, 0.30);
      add(H, new THREE.CapsuleGeometry(0.008, 0.09, 2, 5), streakM, 0.028, 0.180, 0.055, 0.20, 0, -0.25);
      add(H, new THREE.BoxGeometry(0.050, 0.020, 0.030), streakM, -0.055, 0.190, 0.020, 0, 0, 0.20);
    }
    /* mèches de lumière : cassent l'aspect bloc de la chevelure */
    if (o.hair !== 'buzz') for (let hi = 0; hi < 3; hi++) add(H, new THREE.CapsuleGeometry(0.004, 0.075, 2, 4), hairHiM, -0.045 + hi * 0.045, 0.175, 0.045, 0.15, 0, (hi - 1) * 0.18);
    /* mèches avant, pattes et longueurs : la coiffure gagne du relief */
    if (o.hair !== 'capuche' && o.hair !== 'bald' && o.hair !== 'buzz' && !o.mask) {
      for (const sx of [-1, 1]) {
        add(H, new THREE.CapsuleGeometry(0.011, 0.085, 2, 6), hairM, sx * 0.06, 0.169, 0.072, 0.26, 0, sx * 0.34);
        add(H, new THREE.CapsuleGeometry(0.008, 0.07, 2, 6), hairM, sx * 0.085, 0.104, 0.044, 0.08, 0, sx * 0.2);
        add(H, new THREE.CapsuleGeometry(0.013, 0.15, 2, 6), hairM, sx * 0.088, 0.088, -0.05, -0.1, 0, sx * 0.1);
        add(H, new THREE.CapsuleGeometry(0.0035, 0.09, 2, 4), hairHiM, sx * 0.072, 0.15, 0.077, 0.3, 0, sx * 0.5);
      }
      add(H, new THREE.CapsuleGeometry(0.005, 0.07, 2, 4), hairHiM, 0.012, 0.13, 0.086, 0.15, 0, 0.12);
    }
    if (o.hair === 'capuche' || o.mask) {
      /* Capuche de Kage : ouverte sur le visage, sinon elle avale le masque et les yeux. */
      const phi = o.hoodOpen ? [Math.PI / 2 + 0.62, Math.PI * 2 - 1.24] : [0, Math.PI * 2];
      const hood = add(H, new THREE.SphereGeometry(0.118, 20, 14, phi[0], phi[1], 0, Math.PI * 0.62), topM, 0, 0.105, -0.01); hood.scale.set(1.02, 1.12, 1.1); hood.rotation.x = -0.15;
      if (o.hair === 'capuche') hairCap.visible = false;
    }
    if (o.mask) add(H, new THREE.CylinderGeometry(0.098, 0.09, 0.075, 18, 1, true, -1.3, 2.6), topM, 0, 0.05, 0.012);
    if (o.band) {
      const bm = o.bandColor ? mat('band' + o.bandColor, () => new THREE.MeshStandardMaterial({ color: o.bandColor, roughness: 0.85 })) : accM;
      add(H, new THREE.TorusGeometry(0.104, 0.012, 6, 24), bm, 0, 0.15, 0, Math.PI / 2 - 0.25);
      if (o.chains) for (const sx of [-1, 1]) { const c = new Chain(this.scene, 5, 0.06, 0.016, bm); c.attach = () => this.wpos(H, sx * 0.015, 0.15, -0.11); c.side = 'y'; this.chains.push(c); }
    }
    if (o.kasa) { const k = add(H, new THREE.ConeGeometry(0.34, 0.16, 24, 1, true), kasaM, 0, 0.24, 0); k.rotation.x = 0.05; add(H, new THREE.ConeGeometry(0.34, 0.16, 24), kasaM, 0, 0.238, 0).scale.set(0.98, 0.95, 0.98); }
    if (o.scarf) {
      const sr = o.bigScarf ? 0.105 : 0.075, st = o.bigScarf ? 0.045 : 0.03;
      add(j.neck, new THREE.TorusGeometry(sr, st, 8, 18), accM, 0, 0.01, 0, Math.PI / 2);
      if (o.bigScarf) {
        /* pans qui retombent sur la poitrine et dans le dos, plutôt qu'un anneau */
        add(j.chest, new THREE.BoxGeometry(0.115, 0.40, 0.022), accM, 0.035, -0.055, 0.156, 0, 0, 0.07);
        add(j.chest, new THREE.BoxGeometry(0.125, 0.46, 0.022), accM, -0.030, -0.075, -0.150, 0, 0, -0.06);
        add(j.chest, new THREE.BoxGeometry(0.060, 0.24, 0.020), accM, 0.095, -0.030, 0.150, 0, 0, 0.18);
      }
      if (o.chains) for (const sx of [-1, 1]) { const c = new Chain(this.scene, 8, 0.1, 0.045, accM); c.attach = () => this.wpos(j.neck, sx * 0.03, 0.0, -0.08); c.side = 'y'; this.chains.push(c); }
    }
    if (o.beard) {
      const beardM = mat('beard' + o.hairColor, () => new THREE.MeshStandardMaterial({ color: o.hairColor, roughness: 0.9 }));
      const long = !!o.longBeard;
      add(H, new THREE.ConeGeometry(0.062, long ? 0.30 : 0.17, 9), beardM, 0, long ? -0.195 : -0.012, 0.055, Math.PI).scale.z = 0.85;
      add(H, new THREE.CapsuleGeometry(0.010, 0.052, 2, 6), beardM, 0, 0.043, 0.105, 0, 0, Math.PI / 2);
      if (long) for (const sx of [-1, 1]) add(H, new THREE.CapsuleGeometry(0.018, 0.15, 3, 6), beardM, sx * 0.048, -0.095, 0.055, 0.05, 0, sx * 0.10);
    }
    /* Fleur de cheveux (Hana) : cinq pétales et un cœur doré. */
    if (o.flower) {
      const fg = G(H, 0.088, 0.163, 0.042); fg.rotation.set(0.2, 0.6, -0.25);
      for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; add(fg, new THREE.SphereGeometry(0.017, 8, 6), accM, Math.cos(a) * 0.020, Math.sin(a) * 0.020, 0).scale.set(1, 1.25, 0.5); }
      add(fg, new THREE.SphereGeometry(0.009, 8, 6), goldM, 0, 0, 0.010);
    }
    /* Cape courte de Kage : tombée des épaules, ouverte devant. */
    if (o.cape) {
      /* Groupe à part : mergeStatic() ne fusionne que les maillages d'un même
         groupe, la cape reste donc animable (claquement, inertie). */
      const cg = G(j.chest, 0, 0, 0);
      const cape = add(cg, new THREE.CylinderGeometry(0.15, 0.33, 0.56, 18, 1, true, 0.70, Math.PI * 2 - 1.40), topM, 0, -0.13, -0.05);
      cape.scale.z = 0.66;
      add(j.chest, new THREE.TorusGeometry(0.152, 0.016, 6, 20), topM, 0, 0.15, -0.02, Math.PI / 2).scale.z = 0.8;
      this.cape = cg;
    }
    /* Grand sac de toile et cadre de bois (Shonin). */
    if (o.pack) {
      const packM = mat('packCanvas', () => new THREE.MeshStandardMaterial({ color: '#8a7a5f', roughness: 0.95 }));
      const woodM = mat('packWood', () => new THREE.MeshStandardMaterial({ color: '#6b4a2e', roughness: 0.9 }));
      add(j.chest, new THREE.BoxGeometry(0.34, 0.34, 0.24), packM, 0, 0.10, -0.30);
      add(j.chest, new THREE.CylinderGeometry(0.105, 0.105, 0.36, 12), packM, 0, 0.26, -0.32, 0, 0, Math.PI / 2);
      for (const sx of [-1, 1]) add(j.chest, new THREE.BoxGeometry(0.035, 0.52, 0.018), leatherM, sx * 0.085, 0.06, 0.158, 0, 0, sx * 0.28);
      for (const sx of [-1, 1]) add(j.chest, new THREE.BoxGeometry(0.022, 0.62, 0.022), woodM, sx * 0.20, 0.02, -0.30);
    }
    /* Boulier du marchand, à la ceinture. */
    if (o.abacus) {
      const ab = G(j.hips, -0.17, -0.02, 0.17); ab.rotation.z = 0.06;
      add(ab, new THREE.BoxGeometry(0.115, 0.10, 0.018), leatherM, 0, 0, 0);
      add(ab, new THREE.BoxGeometry(0.10, 0.085, 0.02), mat('abacusFace', () => new THREE.MeshStandardMaterial({ color: '#c9c2b0', roughness: 0.9 })), 0, 0, 0.001);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) add(ab, new THREE.SphereGeometry(0.006, 6, 5), goldM, -0.04 + c * 0.02, 0.032 - r * 0.021, 0.014);
    }
    /* Cicatrice de Sanzoku. */
    if (o.scar) add(H, new THREE.BoxGeometry(0.050, 0.006, 0.004), mat('scar', () => new THREE.MeshStandardMaterial({ color: '#7a4036', roughness: 0.7 })), 0.055, 0.105, 0.096, 0, 0, -0.35);
    /* Col de fourrure (Yuki). */
    if (o.fur) {
      const collar = add(j.chest, new THREE.TorusGeometry(0.195, 0.055, 8, 20), furM, 0, 0.235, 0, Math.PI / 2); collar.scale.z = 0.82;
      for (let k = 0; k < 10; k++) {
        const a = k / 10 * Math.PI * 2;
        add(j.chest, new THREE.SphereGeometry(0.048, 8, 6), furM, Math.cos(a) * 0.195, 0.235 + Math.sin(a) * 0.012, Math.sin(a) * 0.16).scale.set(1, 0.85, 0.85);
      }
    }
    /* Pendentif de jade et liserés dorés du haori (Hisui). */
    if (o.pendant) {
      add(j.chest, new THREE.TorusGeometry(0.055, 0.004, 4, 22), goldM, 0, 0.14, 0.145, 0.35).scale.z = 0.5;
      const jd = add(j.chest, new THREE.CircleGeometry(0.028, 20), jadeM, 0, 0.085, 0.158); jd.scale.y = 1.2;
      add(j.chest, new THREE.TorusGeometry(0.030, 0.004, 4, 20), goldM, 0, 0.085, 0.157).scale.y = 1.2;
    }
    if (o.sleeveMon) {
      for (const [sh, sx] of [[j.shL, 1], [j.shR, -1]]) add(sh, new THREE.CircleGeometry(0.036, 18), accM, sx * 0.098, -0.19, 0.115, 0, sx * 0.45, 0);
    }
    if (o.trim) {
      /* liseré le long du col croisé, et non une baguette au milieu du torse */
      for (const sx of [-1, 1]) add(j.chest, new THREE.BoxGeometry(0.010, 0.31, 0.012), goldM, sx * 0.062, 0.13, 0.161, 0, 0, -sx * 0.43);
      for (const sh of [j.shL, j.shR]) add(sh, new THREE.TorusGeometry(0.127, 0.006, 4, 18), goldM, 0, -0.315, 0, Math.PI / 2);
    }
    /* Bandoulière et besace de Hana. */
    if (o.satchel) {
      add(j.chest, new THREE.BoxGeometry(0.028, 0.50, 0.018), leatherM, 0.045, 0.02, 0.157, 0, 0, -0.62);
      add(j.chest, new THREE.BoxGeometry(0.028, 0.30, 0.018), leatherM, -0.10, -0.10, -0.147, 0, 0, 0.45);
      add(j.hips, new THREE.CylinderGeometry(0.062, 0.062, 0.055, 16), leatherM, 0.155, -0.02, 0.10, 0, 0, Math.PI / 2);
      add(j.hips, new THREE.TorusGeometry(0.055, 0.007, 5, 16), goldM, 0.152, -0.02, 0.10, 0, Math.PI / 2, 0);
    }
    /* Protège-avant-bras lacés. */
    if (o.forearm) {
      const fm = o.forearm === 'leather' ? leatherM : o.forearm === 'white' ? tabi : o.forearm === 'navy' ? navyM : wrap;
      for (const el of [j.elL, j.elR]) {
        add(el, new THREE.CylinderGeometry(0.054, 0.060, 0.19, 10), fm, 0, -0.15, 0);
        for (let k = 0; k < 3; k++) add(el, new THREE.TorusGeometry(0.056, 0.0035, 4, 14), goldM, 0, -0.10 - k * 0.05, 0, Math.PI / 2);
      }
    }
    /* Armure d'Iwa : plaques d'épaules, plastron et tassettes. */
    if (o.armor) {
      add(j.chest, new THREE.BoxGeometry(0.30, 0.24, 0.055), topM, 0, 0.12, 0.135).scale.z = 0.8;
      add(j.chest, new THREE.CircleGeometry(0.062, 20), accM, 0, 0.13, 0.166);
      add(j.chest, new THREE.TorusGeometry(0.064, 0.006, 5, 20), goldM, 0, 0.13, 0.167);
      for (const sh of [j.shL, j.shR]) {
        add(sh, new THREE.BoxGeometry(0.15, 0.12, 0.22), topM, 0, 0.02, 0, 0, 0, 0.1);
        for (let k = 0; k < 3; k++) add(sh, new THREE.BoxGeometry(0.155, 0.018, 0.23), accM, 0, -0.02 - k * 0.035, 0, 0, 0, 0.1);
      }
      for (const px of [-0.13, 0, 0.13]) add(j.hips, new THREE.BoxGeometry(0.115, 0.20, 0.03), topM, px, -0.10, 0.145, 0.05);
    }
    /* Masse de guerre d'Iwa, portée en travers du dos. */
    if (o.hammer) {
      const hg = G(j.chest, 0.02, 0.02, -0.19); hg.rotation.set(0.18, 0, 0.62);
      add(hg, new THREE.CylinderGeometry(0.026, 0.030, 1.55, 8), leatherM, 0, -0.18, 0);
      add(hg, new THREE.BoxGeometry(0.32, 0.20, 0.17), topM, 0, 0.58, 0);
      add(hg, new THREE.BoxGeometry(0.055, 0.185, 0.16), accM, -0.16, 0.58, 0);
      add(hg, new THREE.ConeGeometry(0.035, 0.14, 6), steel, 0.17, 0.66, 0);
      for (let k = 0; k < 3; k++) add(hg, new THREE.TorusGeometry(0.033, 0.004, 4, 10), goldM, 0, -0.60 + k * 0.05, 0, Math.PI / 2);
    }
    /* Second sabre d'Akane, en travers du dos. */
    if (o.secondSword || o.swordBack) {
      /* Plat contre le dos : aucune inclinaison avant, sinon la gaine traverse le torse. */
      const sg = G(j.chest, -0.02, 0.04, -0.20); sg.rotation.set(0, 0, 0.55);
      add(sg, new THREE.BoxGeometry(0.046, 0.80, 0.028), lac, 0, 0.22, 0);
      add(sg, new THREE.CylinderGeometry(0.017, 0.018, 0.24, 8), wrap, 0, 0.70, 0);
      add(sg, new THREE.CylinderGeometry(0.046, 0.046, 0.012, 14), goldM, 0, 0.56, 0);
      for (let k = 0; k < 5; k++) add(sg, new THREE.BoxGeometry(0.040, 0.008, 0.032), white, 0, 0.62 + k * 0.038, 0, 0, 0.78);
    }
    if (o.horns) for (const sx of [-1, 1]) { const hn = add(H, new THREE.ConeGeometry(0.022, 0.16, 6), mat('horn', () => new THREE.MeshStandardMaterial({ color: '#e6ddc8', roughness: 0.4 })), sx * 0.065, 0.21, 0.01, 0, 0, sx * 0.35); hn.scale.set(1, 1.2, 1); }
    if (o.hat) { const hm = mat('hat' + o.hat, () => new THREE.MeshStandardMaterial({ color: o.hat, roughness: 0.85, side: THREE.DoubleSide })); const k2 = add(H, new THREE.ConeGeometry(0.3, 0.12, 18, 1, true), hm, 0, 0.25, 0); k2.rotation.x = 0.04; }
    /* Bâton de marche de Nagi, tenu dans la main droite. */
    if (o.staff) {
      const st = G(j.hnR, 0, -0.02, 0.02); st.rotation.z = 0.05;
      add(st, new THREE.CylinderGeometry(0.024, 0.028, 1.24, 8), leatherM, 0, -0.46, 0);
      for (let k = 0; k < 3; k++) add(st, new THREE.TorusGeometry(0.027, 0.006, 4, 10), goldM, 0, 0.16 - k * 0.06, 0, Math.PI / 2);
    }
    /* Chapeau de paille tenu à la main (rônin). */
    if (o.hatHold) {
      const hg = G(j.hnL, 0.02, -0.08, 0.0); hg.rotation.set(Math.PI / 2, 0, 0.25);
      add(hg, new THREE.CylinderGeometry(0.30, 0.30, 0.018, 24), kasaM, 0, 0, 0);
      add(hg, new THREE.ConeGeometry(0.10, 0.055, 12), kasaM, 0, 0.028, 0);
    }
    /* sabre et fourreau */
    if (o.sword) {
      j.saya = G(j.hips, 0.17, 0.05, 0.08); j.saya.rotation.set(1.95, 0.25, 0.15);
      const sayaM = o.sayaColor ? mat('saya' + o.sayaColor, () => new THREE.MeshStandardMaterial({ color: o.sayaColor, roughness: 0.35, metalness: 0.2 })) : lac;
      add(j.saya, new THREE.BoxGeometry(0.04, 0.78, 0.025), sayaM, 0, 0.42, 0);
      const sw = this.sword = new THREE.Group();
      add(sw, new THREE.CylinderGeometry(0.016, 0.017, 0.26, 8), wrap, 0, 0.0, 0);
      for (let k = 0; k < 6; k++) add(sw, new THREE.BoxGeometry(0.036, 0.008, 0.036), white, 0, -0.11 + k * 0.042, 0, 0, 0.78);
      add(sw, new THREE.CylinderGeometry(0.045, 0.045, 0.01, 16), goldM, 0, 0.14, 0);
      const bl = new THREE.BoxGeometry(0.03, 0.74, 0.006); bl.translate(0, 0.52, 0); const bp = bl.attributes.position; for (let i = 0; i < bp.count; i++) { const y = bp.getY(i); if (y > 0.86) bp.setX(i, bp.getX(i) * 0.3 - 0.008); bp.setX(i, bp.getX(i) + Math.pow(Math.max(0, y - 0.15) / 0.75, 2) * 0.03); }
      bl.computeVertexNormals(); add(sw, bl, steel);
      this.tipLocal = new THREE.Vector3(0.03, 0.88, 0); this.baseLocal = new THREE.Vector3(0, 0.2, 0);
      this.sheathe(true);
    }
    this.mergeStatic();
    this.buildModel();
  }
  /* fusionne les pièces fixes de chaque articulation, matière par matière : beaucoup moins d'appels de dessin */
  mergeStatic() {
    const keep = new Set([...this.eyes, ...this.brows, this.mouth]); this.face = [...this.eyes, ...this.brows, this.mouth];
    const groups = new Set(); this.root.traverse(o => { if (o.isGroup || o === this.root) groups.add(o); });
    for (const g of groups) {
      const byMat = new Map();
      for (const m of g.children) if (m.isMesh && !keep.has(m)) { if (!byMat.has(m.material)) byMat.set(m.material, []); byMat.get(m.material).push(m); }
      for (const [mat, list] of byMat) {
        if (list.length < 2) continue;
        const geos = list.map(m => { m.updateMatrix(); let ge = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); for (const k of Object.keys(ge.attributes)) if (!['position', 'normal', 'uv'].includes(k)) ge.deleteAttribute(k); if (!ge.attributes.uv) ge.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(ge.attributes.position.count * 2), 2)); return ge.applyMatrix4(m.matrix); });
        const merged = mergeGeometries(geos); if (!merged) continue;
        for (const m of list) { g.remove(m); m.geometry.dispose(); }
        const mm = new THREE.Mesh(merged, mat); mm.castShadow = true; mm.receiveShadow = true; g.add(mm);
      }
    }
    this.meshes = []; this.root.traverse(o => { if (o.isMesh) this.meshes.push(o); });
  }

  /* ---------- modèle 3D livré (GLB rigé + animé) ---------- */
  /* Le corps procédural reste la solution d'attente : il s'affiche tout de
     suite, puis le GLB prend sa place dès qu'il est prêt. Si le fichier
     manque, on garde le procédural plutôt que de faire disparaître le
     personnage. */
  buildModel() {
    this._generic = !this.o.model;
    const id = this.o.model = this.o.model || defaultModelFor(this.o);
    if (!id) { this.dropModel(); return; }
    if (this.modelRoot && this.modelId === id) {
      this.root.add(this.modelRoot);
      this.modelRoot.scale.setScalar(this.o.scale || 1);
      if (this.body) this.body.visible = false;
      this.bindSword();
      return;
    }
    this.dropModel();
    const token = this._modelToken = (this._modelToken | 0) + 1;
    loadCharacter(id).then((data) => {
      if (!data || token !== this._modelToken) return;
      this.installModel(id, data);
    });
  }

  dropModel() {
    if (this.mixer) { this.mixer.stopAllAction(); this.mixer.uncacheRoot(this.mixer.getRoot()); }
    this.mixer = null; this.actions = null; this.clips = null; this.bones = null;
    this.modelRoot = null; this.modelInner = null; this.modelId = null; this.modelSword = null;
    this._name = null; this._curAct = null; this._lastAction = null;
  }

  installModel(id, data) {
    const inner = instanceOf(data);
    /* Le clone partage les géométries du modèle en cache : jamais libérées. */
    inner.traverse((o) => { if (o.isMesh) o.userData.shared = true; });
    const holder = new THREE.Group();
    holder.scale.setScalar(this.o.scale || 1);
    holder.add(inner);
    this.root.add(holder);
    this.modelRoot = holder; this.modelInner = inner; this.modelId = id;
    this.clips = {}; for (const a of data.animations) this.clips[a.name] = a;
    this.mixer = new THREE.AnimationMixer(inner);
    this.actions = {}; this.bones = {};
    inner.traverse((o) => { if (o.isBone) this.bones[o.name] = o; });
    this._name = null; this._curAct = null; this._lastAction = null;
    this._measureGait(inner);
    this._buildAxes(inner);
    /* Hauteur du modèle en unités locales : pivot de la bascule de nage. */
    inner.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(inner);
    this.hLocal = Math.max(0.8, (bb.max.y - bb.min.y) / (this.o.scale || 1));
    if (this.body) this.body.visible = false;
    this.bindSword();
    this.buildCloth(inner);
    this.play('idle', { fade: 0 });
  }

  /* Axes du personnage (latéral, vertical, avant) exprimés dans le repère de
     chaque os au repos : la couche d'animation additive peut alors faire
     tourner une épaule ou un coude dans le bon plan, quel que soit le GLB. */
  _buildAxes(inner) {
    if (!this.bones) return;
    inner.updateWorldMatrix(true, true);
    const wi = new THREE.Quaternion(); inner.getWorldQuaternion(wi);
    const bw = new THREE.Quaternion();
    const base = { lat: new THREE.Vector3(1, 0, 0), up: new THREE.Vector3(0, 1, 0), fwd: new THREE.Vector3(0, 0, 1) };
    const ax = this.ax = {};
    for (const n of Object.keys(this.bones)) {
      const b = this.bones[n];
      b.getWorldQuaternion(bw).invert().multiply(wi);
      ax[n] = {};
      for (const k in base) ax[n][k] = base[k].clone().applyQuaternion(bw).normalize();
    }
  }

  /* Mesure la vitesse au sol réelle des clips walk/run (une fois par modèle). */
  _measureGait(inner) {
    const id = this.modelId;
    if (id && GAIT.has(id)) { this.gait = GAIT.get(id); return; }
    const g = { walk: 1.8, run: 4.6 };
    const foot = this.bones.foot_L || this.bones.foot_R;
    if (foot && this.clips.walk && this.clips.run) {
      const mx = new THREE.AnimationMixer(inner);
      const inv = new THREE.Matrix4(), v = new THREE.Vector3();
      const measure = (name) => {
        const cl = this.clips[name]; if (!cl) return 0;
        const a = mx.clipAction(cl); a.setEffectiveWeight(1);
        let mnz = 1e9, mxz = -1e9, mnx = 1e9, mxx = -1e9;
        const N = 20;
        for (let i = 0; i <= N; i++) {
          a.reset(); a.play(); mx.setTime(0); mx.update(cl.duration * i / N + 1e-4);
          inner.updateMatrixWorld(true);
          v.setFromMatrixPosition(foot.matrixWorld).applyMatrix4(inv);
          /* l'axe d'avance varie d'un export à l'autre : on prend le plus
             grand débattement horizontal du pied */
          if (v.z < mnz) mnz = v.z; if (v.z > mxz) mxz = v.z;
          if (v.x < mnx) mnx = v.x; if (v.x > mxx) mxx = v.x;
        }
        a.stop(); mx.uncacheAction(cl);
        /* un cycle complet fait avancer le corps de deux pas */
        return Math.max(mxz - mnz, mxx - mnx) * 2 / Math.max(0.1, cl.duration);
      };
      const w = measure('walk'), r = measure('run');
      if (w > 0.5 && w < 4) g.walk = w;
      if (r > 1.2 && r < 9) g.run = r;
      mx.stopAllAction();
    }
    if (id) GAIT.set(id, g);
    this.gait = g;
  }

  /* Rotation additive d'un os autour d'un axe du personnage. */
  _addRot(name, axis, ang) {
    const a = this.ax && this.ax[name]; if (!a || !ang) return;
    const b = this.bones[name]; if (!b) return;
    _qa.setFromAxisAngle(a[axis], ang);
    b.quaternion.multiply(_qa);
  }

  /* Le GLB livré n'a aucun os de vêtement : la jupe et les manches sont soudées
     au corps. On ajoute donc, après le skinning, un déplacement de sommet
     réservé au bas des habits : il suit le vent, la météo et l'allure, sans
     toucher au squelette ni aux animations. */
  /* Plus aucun déplacement de sommets sur les maillages livrés : c'était la
     source des manches coupées en morceaux et du hakama qui ondulait comme
     de la glu. Les GLB s'affichent tels qu'ils ont été exportés ; seul
     l'habit génériquement teinté reste modifié côté couleur. */
  buildCloth(inner) {
    const tint = new THREE.Color(this.o.tint || (OUTFITS[this.o.outfit] || OUTFITS.encre).top);
    const tintK = this._generic ? (this.o.tintAmt === undefined ? 0.28 : this.o.tintAmt) : 0;
    inner.traverse((o) => {
      if (!o.isSkinnedMesh || !o.material) return;
      const m = o.material = o.material.clone();
      if (m.color && tintK > 0) m.color = m.color.clone().lerp(tint, tintK);
    });
  }

  /* Le katana procédural (lame, traînée, pointe) suit la main du squelette
     importé : les effets restent donc alignés sur l'animation jouée. */
  bindSword() {
    if (!this.sword || !this.bones) return;
    if (this.modelSword && this.modelSword !== this.sword) this.modelSword.removeFromParent();
    this.modelSword = this.sword;
    const hand = this.bones.hand_R;
    if (hand) {
      hand.add(this.sword);
      this.sword.position.set(0, -0.06, 0.03);
      this.sword.rotation.set(Math.PI / 2, 0, 0);
    }
    /* Les GLB portent déjà leur sabre : la lame procédurale ne doit jamais
       s'afficher, sinon le personnage en aurait deux. Elle reste attachée à
       la main, invisible, pour que la traînée suive le geste. */
    this.sword.visible = false;
  }

  /* Joue un clip nommé, avec fondu enchaîné ; « restart » relance un coup. */
  play(name, o = {}) {
    if (!this.mixer || !this.clips || !this.clips[name]) return;
    const once = !!o.once, spd = o.speed || 1, fade = o.fade === undefined ? 0.18 : o.fade;
    if (this._name === name && this._curAct && !o.restart) { this._curAct.setEffectiveTimeScale(spd); return; }
    let act = this.actions[name];
    if (!act) { act = this.mixer.clipAction(this.clips[name]); this.actions[name] = act; }
    act.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
    act.clampWhenFinished = once;
    act.setEffectiveTimeScale(spd);
    act.setEffectiveWeight(1);
    const prev = this._curAct;
    act.reset();
    /* Marche ↔ course : on reprend le cycle au même point pour éviter le saut
       de pieds visible quand les deux clips ne sont pas alignés. */
    if (o.sync && prev && prev !== act) {
      const pd = prev.getClip().duration || 1, nd = act.getClip().duration || 1;
      act.time = (prev.time / pd) * nd;
    }
    if (prev && prev !== act && fade > 0) prev.fadeOut(fade);
    if (fade > 0) act.fadeIn(fade);
    act.play();
    this._curAct = act; this._name = name;
  }

  /* Choix du clip selon l'état de jeu (mêmes informations que le procédural). */
  animateModel(dt, st) {
    const M = this.clips;
    if (!M) return;
    const mp = this.mvo.p;
    const sp = st.speed || 0;
    this._spd = sp;
    let name = 'idle', once = false, spd = 1, fade = 0.18, restart = false;

    if (st.ko || (st.downT || 0) > 0.9) { name = 'death'; once = true; fade = 0.12; }
    else if (st.hurtT > 0) { name = 'hit'; once = true; fade = 0.05; }
    else if (st.dashT > 0) { name = 'dodge'; once = true; fade = 0.06; spd = 1 / mp.dodge.time; }
    else if (st.action && MOVES[st.action.move]) {
      /* La durée du coup est celle du jeu : le clip est calé dessus pour que
         la frappe tombe au même moment que la fenêtre de dégâts. */
      const mv = MOVES[st.action.move];
      name = 'attack_slash';
      spd = clamp(M.attack_slash.duration / Math.max(0.25, mv.dur), 0.7, 2.2) * (0.85 + 0.15 * mp.attack.strike) / mp.attack.windup;
      once = true; fade = 0.06;
      restart = st.action !== this._lastAction;
      this._lastAction = st.action;
    }
    else if (st.block > 0.3) { name = 'block'; fade = 0.12; }
    /* Les cinématiques demandent une révérence : le clip existe, autant s'en servir. */
    else if (st.special === 'bow') { name = 'bow'; once = true; fade = 0.25; }
    else if (st.air) { name = sp > 0.3 ? 'run' : 'idle'; }
    /* La cadence du clip découle de la vitesse réelle : le pied qui appuie
       recule exactement à la vitesse du sol, donc plus de patinage. */
    else if (sp > Math.min(3.5, mp.locomotion.run * 0.9)) { name = 'run'; spd = clamp(sp / (this.gait ? this.gait.run : 4.6), 0.55, 2.0); }
    else if (sp > 0.18) { name = 'walk'; spd = clamp(sp / (this.gait ? this.gait.walk : 1.8), 0.3, 2.2); }

    if (!st.action) this._lastAction = null;
    if (!M[name]) name = 'idle';
    /* Locomotion : fondu plus long et cycle synchronisé, sinon la marche
       « saute » à chaque changement d'allure. */
    const loco = name === 'walk' || name === 'run';
    const wasLoco = this._name === 'walk' || this._name === 'run';
    this.play(name, { once, speed: spd, fade: loco && wasLoco ? 0.3 : fade, restart, sync: loco && wasLoco });
    this.mixer.update(dt);
    /* La couche de profils vit aussi en mode GLB : cadence des appuis
       (poussière, secousse) et enfoncement du bassin au pas. */
    if (sp > 0.12 && !st.air) this.phase += dt * (3.2 + sp * 1.35) * mp.gait.cadence;
    this.mvo.update(dt, st, this.phase);
    /* Nage : aucun clip de nage dans les GLB. Le corps bascule à l'horizontale
       autour du bassin et flotte, au lieu de rester debout dans l'eau. */
    if (this.modelRoot) {
      const sw = st.swim ? clamp(st.swim, 0, 1) : 0;
      this._swim = damp(this._swim || 0, sw, 5, dt);
      const hip = (this.hLocal || 1.8) * 0.5, th = this._swim * 1.2;
      this.modelRoot.rotation.x = th;
      this.modelRoot.position.y = this.mvo.bob + hip * (1 - Math.cos(th));
      this.modelRoot.position.z = -hip * Math.sin(th);
    }
    /* Les poings du modèle de repos tombent juste contre le hakama. Un léger
       écartement des bras les décolle du tissu (sinon les mains semblent
       cousues au pantalon), sans changer la lecture des animations. */
    this._addRot('arm_L', 'fwd', ARM_OUT);
    this._addRot('arm_R', 'fwd', -ARM_OUT);

    /* Regard : la tête suit la cible, comme sur le modèle procédural. */
    const head = this.bones && this.bones.head;
    if (head) {
      let yaw = 0;
      if (this.lookAt) {
        const hp = head.getWorldPosition(_v2);
        yaw = Math.atan2(this.lookAt.x - hp.x, this.lookAt.z - hp.z) - this.root.rotation.y;
        while (yaw > Math.PI) yaw -= Math.PI * 2;
        while (yaw < -Math.PI) yaw += Math.PI * 2;
        yaw = clamp(yaw, -1.1, 1.1);
      }
      this.headYaw = damp(this.headYaw, yaw, 6, dt);
      head.rotation.y += this.headYaw * 0.5;
    }
    /* Dialogue : les GLB n'ont ni bouche ni sourcils. La tête hoche et la main
       libre accompagne la phrase, pour que parler ne soit pas une statue. */
    this.talking = Math.max(0, this.talking - dt);
    if (this.talking > 0) {
      const ms = performance.now() * 0.001, n = Math.sin(ms * 6.1) * 0.5 + Math.sin(ms * 3.3) * 0.5;
      this._addRot('head', 'lat', n * 0.05);
      this._addRot('neck', 'lat', n * 0.03);
      this._addRot('arm_R', 'fwd', -0.05 - Math.abs(n) * 0.08);
      this._addRot('forearm_R', 'fwd', 0.1 + Math.abs(n) * 0.16);
    }
  }
  /* niveau de détail : visage et ombres seulement de près */
  lod(dist, force) {
    if (this.mixer) {
      /* Les ombres coûtent cher : seulement pour les personnages proches. */
      const sh = dist < 34;
      if (this._msh !== sh) {
        this._msh = sh;
        if (this.modelInner) this.modelInner.traverse((o) => { if (o.isMesh) o.castShadow = sh; });
      }
      return;
    }
    const face = dist < 16, sh = dist < 30;
    if (this._face !== face) { this._face = face; for (const f of this.face) f.visible = face; }
    if (this._sh !== sh) { this._sh = sh; for (const m of this.meshes) m.castShadow = sh; }
  }
  wpos(obj, x, y, z) { return obj.localToWorld(_v.set(x, y, z)).clone(); }
  sheathe(sheathed) {
    if (!this.sword) return; this.swordDrawn = !sheathed;
    /* Avec un modèle importé, la lame apparaît dans la main tirée et se cache
       au fourreau (le GLB n'a pas de sabre dans le maillage). */
    if (this.mixer) {
      /* Sabre déjà présent dans le maillage : on garde la lame invisible et
         seulement rattachée à la main (pointe et traînée restent justes). */
      const hand = this.bones && this.bones.hand_R;
      if (hand && this.sword.parent !== hand) {
        hand.add(this.sword);
        this.sword.position.set(0, -0.06, 0.03);
        this.sword.rotation.set(Math.PI / 2, 0, 0);
      }
      this.sword.visible = false;
      return;
    }
    if (sheathed) { this.j.saya.add(this.sword); this.sword.position.set(0, -0.04, 0); this.sword.rotation.set(0, 0, 0); }
    else { this.j.hnR.add(this.sword); this.sword.position.set(0, -0.07, 0.02); this.sword.rotation.set(Math.PI / 2, 0, 0); }
  }
  /* Les GLB portent leur propre lame dans le maillage : ces personnages n'ont
     pas d'objet sabre. Les effets (étincelles, parade) prennent alors la main,
     au lieu de lever une exception. */
  tipWorld(out) { return this.sword ? this.sword.localToWorld(out.copy(this.tipLocal)) : this._handWorld(out); }
  baseWorld(out) { return this.sword ? this.sword.localToWorld(out.copy(this.baseLocal)) : this._handWorld(out); }
  _handWorld(out) {
    const h = this.bones && (this.bones.hand_R || this.bones.hand_L);
    return h ? h.getWorldPosition(out) : out.setFromMatrixPosition(this.root.matrixWorld);
  }
  setOutfit(o) {
    Object.assign(this.o, o);
    /* Sans palette explicite, on revient aux couleurs de la tenue : sinon
       changer de héros garderait les couleurs du précédent. */
    if (!('palette' in o)) delete this.o.palette;
    this.build();
  }
  /* Géométries propres à cette instance (corps procédural, pièces fusionnées).
     Celles des GLB sont partagées par le cache et marquées "shared". */
  _freeBody(root = this.root) {
    root.traverse((o) => { if (o.isMesh && o.geometry && !o.userData.shared) o.geometry.dispose(); });
  }
  dispose() {
    for (const c of this.chains) c.dispose(this.scene);
    if (this.mixer) { this.mixer.stopAllAction(); this.mixer.uncacheRoot(this.mixer.getRoot()); this.mixer = null; }
    this._freeBody();
    this.scene.remove(this.root);
  }

  /* ---------- animation ---------- */
  /* st : { speed, moving, air, vy, action:{move,t}, stance:'guard'|'free', special:'seiza'|..., hurtT, downT, climb } */
  animate(dt, st) {
    if (this.mixer) { this.animateModel(dt, st); return; }
    const cur = this.cur, base = this.base, tmp = this.tmp;
    const mp = this.mvo.p;
    /* Le profil module le rythme et le poids du cycle, il ne le remplace pas. */
    this.phase += dt * (st.speed > 0.1 ? 3.2 + st.speed * 1.35 : 0) * mp.gait.cadence;
    this.mvo.update(dt, st, this.phase);
    const nowT = performance.now() * 0.001;
    const sp = clamp(st.speed / 5, 0, 1.6), ph = this.phase;
    this._spd = st.speed || 0;
    const br = Math.sin(nowT * 1.2 * mp.idle.breath + this.phase);
    /* base : repos ou garde */
    mix(base, P.idle, P.guard, st.stance === 'guard' ? 1 : 0);
    /* posture du profil : dos, bassin, tête, puis respiration à l'arrêt */
    const iH = J.indexOf('hips') * 3, iS = J.indexOf('spine') * 3, iC = J.indexOf('chest') * 3, iHd = J.indexOf('head') * 3;
    base[NJ * 3] -= mp.posture.crouch;
    base[iS] += mp.posture.lean;
    base[iHd] += mp.posture.head;
    base[NJ * 3] += br * 0.009 * mp.idle.depth;
    base[iH + 1] += br * 0.02 * mp.idle.depth;
    /* poids du corps : personne ne reste parfaitement immobile */
    base[iH + 1] += Math.sin(nowT * 0.62 + this.phase) * 0.014 * mp.idle.drift;
    base[iC] += Math.sin(nowT * 0.83 + this.phase) * 0.01 * mp.idle.drift;
    base[iH + 2] += Math.sin(ph) * 0.02 * mp.posture.sway;
    if (st.special && P[st.special]) mix(base, base, P[st.special], 1);
    if (st.special === 'sweep') { base[J.indexOf('shL') * 3 + 1] += Math.sin(ph * 0 + performance.now() * 0.004) * 0.5; base[J.indexOf('shR') * 3 + 1] += Math.sin(performance.now() * 0.004) * 0.5; }
    if (st.special === 'talk' || this.talking > 0) {
      const g = Math.sin(nowT * 3.4 + this.phase), g2 = Math.sin(nowT * 2.1 + this.phase), g3 = Math.sin(nowT * 5.2 + this.phase * 1.3);
      const ii = (n) => J.indexOf(n) * 3;
      /* les deux mains parlent, la tête acquiesce, le poids change de pied */
      base[ii('shR')] += 0.18 + g * 0.24;
      base[ii('elR')] += 0.52 + g2 * 0.3;
      base[ii('shL')] += 0.08 + g2 * 0.12;
      base[ii('elL')] += 0.24 + g * 0.14;
      base[ii('hnR') + 2] += 0.28 + g3 * 0.12;
      base[ii('head') + 1] += g2 * 0.07;
      base[ii('head')] += g3 * 0.025;
      base[ii('chest') + 1] += g * 0.035;
      base[NJ * 3] += Math.abs(g3) * 0.006;
    }
    /* marche et course */
    if (sp > 0.02 && !st.air && !st.special) {
      const A = (0.42 + sp * 0.32) * mp.gait.stride, s1 = Math.sin(ph), c1 = Math.cos(ph);
      const g = st.stance === 'guard' ? 0.5 : 1;
      const add = (name, ax, v) => { base[J.indexOf(name) * 3 + ax] += v; };
      add('thL', 0, -s1 * A * g); add('thR', 0, s1 * A * g);
      add('knL', 0, Math.max(0, c1) * (0.5 + sp * 0.7) * g + 0.1 * sp); add('knR', 0, Math.max(0, -c1) * (0.5 + sp * 0.7) * g + 0.1 * sp);
      add('ftL', 0, -Math.max(0, -s1) * 0.3 * mp.gait.footLift); add('ftR', 0, -Math.max(0, s1) * 0.3 * mp.gait.footLift);
      if (st.stance !== 'guard') {
        add('shL', 0, s1 * (0.35 + sp * 0.4) * mp.gait.armSwing); add('shR', 0, -s1 * (0.35 + sp * 0.4) * mp.gait.armSwing);
        add('elL', 0, (-0.2 - sp * 0.6) * mp.gait.armSwing); add('elR', 0, (-0.2 - sp * 0.6) * mp.gait.armSwing);
      }
      add('spine', 0, 0.06 + sp * 0.2); add('hips', 1, s1 * 0.12); add('chest', 1, -s1 * 0.16 * mp.posture.sway);
      /* appuis du profil : rebond amorti + éventuel flottement */
      base[NJ * 3] += -Math.abs(s1) * 0.035 * (0.5 + sp) * mp.gait.bounce - sp * 0.03 + this.mvo.bob + this.mvo.glide;
    }
    if (st.air) mix(base, base, P.jump, clamp(0.6 + st.vy * -0.05, 0.3, 1));
    if (st.landT > 0) mix(base, base, P.land, clamp(st.landT / 0.25, 0, 1) * 0.8);
    if (st.climb) { mix(base, base, P.climb, 1); const s1 = Math.sin(st.climbPh || 0); base[J.indexOf('shL') * 3] += s1 * 0.5; base[J.indexOf('shR') * 3] -= s1 * 0.5; base[J.indexOf('thL') * 3] += s1 * 0.5; base[J.indexOf('thR') * 3] -= s1 * 0.5; }
    if (st.swim) { mix(base, base, P.swim, clamp(st.swim, 0, 1)); const s1 = Math.sin(ph * 1.1), s2 = Math.cos(ph * 1.1), sw = clamp(st.swim, 0, 1);
      base[J.indexOf('shL') * 3] += s1 * 0.85 * sw; base[J.indexOf('shR') * 3] -= s1 * 0.85 * sw;
      base[J.indexOf('elL') * 3] += (0.4 + Math.max(0, s2) * 0.5) * sw; base[J.indexOf('elR') * 3] += (0.4 + Math.max(0, -s2) * 0.5) * sw;
      base[J.indexOf('thL') * 3] += s2 * 0.3 * sw; base[J.indexOf('thR') * 3] -= s2 * 0.3 * sw;
      base[J.indexOf('spine') * 3] += Math.sin(ph * 1.1 + 0.6) * 0.18 * sw; }
    if (st.kneel) mix(base, base, P.kneel, st.kneel);
    if (st.block) mix(base, base, P.block, st.block);
    /* action par-dessus */
    let target = base;
    if (st.action && MOVES[st.action.move]) {
      const mv = MOVES[st.action.move];
      /* Tempo du profil : anticipation, frappe et récupération ne durent pas
         le même temps d'un personnage à l'autre, à durée de coup égale. */
      const u = retime(clamp(st.action.t / mv.dur, 0, 1), mp.attack), keys = mv.keys;
      let a = keys[0], b = keys[keys.length - 1];
      for (let i = 0; i < keys.length - 1; i++) if (u >= keys[i].t && u <= keys[i + 1].t) { a = keys[i]; b = keys[i + 1]; break; }
      const k = (u - a.t) / Math.max(1e-4, b.t - a.t), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      mix(tmp, a.p || base, b.p || base, e); target = tmp;
    }
    if (st.dashT > 0) {
      /* Style d'esquive : pas vif, glissé bas, bond haut, vol flottant. */
      const d = mp.dodge, du = clamp(st.dashT / (0.42 * d.time), 0, 1), dk = Math.sin(du * Math.PI);
      mix(tmp, target, P.dash, clamp(dk * 1.2, 0, 1));
      tmp[NJ * 3] -= d.dip * dk;
      tmp[NJ * 3 + 1] += (d.style === 'vol' ? -0.1 : d.style === 'glisse' ? 0.06 : d.style === 'bond' ? -0.05 : 0) * dk;
      if (d.style === 'vol') tmp[NJ * 3] += 0.07 * dk;
      target = tmp;
    }
    if (st.hurtT > 0) {
      const hk = clamp(st.hurtT / 0.3, 0, 1);
      mix(tmp, target, P.hurt, hk * mp.hurt.flinch);
      tmp[NJ * 3 + 1] -= hk * mp.hurt.recoil * 0.07;
      target = tmp;
    }
    if (st.downT > 0) { mix(tmp, target, st.dead ? P.down : P.down, clamp(st.downT * 3 * mp.death.fall, 0, 1)); target = tmp; }
    if (st.ko) { mix(tmp, target, P.ko, 1); target = tmp; }
    const k = st.snap ? 1 : 1 - Math.exp(-(st.action ? 26 * mp.attack.snap : 12 / mp.weight.inertia) * dt);
    mix(cur, cur, target, k);
    /* application */
    for (let i = 0; i < NJ; i++) { const g = this.j[J[i]]; g.rotation.set(cur[i * 3], cur[i * 3 + 1], cur[i * 3 + 2]); }
    this.j.hips.position.y = 0.95 + cur[NJ * 3]; this.body.rotation.x = cur[NJ * 3 + 1]; this.body.rotation.z = cur[NJ * 3 + 2];
    /* regard */
    if (this.lookAt) { const hp = this.j.neck.getWorldPosition(_v2); const yaw = Math.atan2(this.lookAt.x - hp.x, this.lookAt.z - hp.z) - this.root.rotation.y; let d = yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; this.headYaw = damp(this.headYaw, clamp(d, -1.1, 1.1), 6, dt); }
    else this.headYaw = damp(this.headYaw, 0, 4, dt);
    this.j.neck.rotation.y += this.headYaw * 0.4; this.j.head.rotation.y += this.headYaw * 0.6 + Math.sin(nowT * 0.63 + this.phase) * 0.012;
    this.j.head.rotation.x += Math.sin(nowT * 0.47 + this.phase * 0.7) * 0.007;
    const brea = 1 + Math.sin(nowT * 1.55 + this.phase) * 0.007;
    this.j.chest.scale.set(brea, 1 + Math.sin(nowT * 1.55 + this.phase + 0.5) * 0.004, brea);
    /* pans du hakama : suivent les cuisses */
    const tl = cur[J.indexOf('thL') * 3], tr = cur[J.indexOf('thR') * 3];
    this.j.hakF.rotation.x = Math.min(tl, tr) * 0.75 - (st.air ? 0.3 : 0); this.j.hakB.rotation.x = Math.max(tl, tr) * 0.75 + 0.05 + st.speed * 0.02;
    /* manches : retard, poids et souplesse du profil */
    for (const [f, sh, sgn] of [[this.j.flapL, 'shL', 1], [this.j.flapR, 'shR', -1]]) {
      if (!f) continue; const a = cur[J.indexOf(sh) * 3];
      f.rotation.x = damp(f.rotation.x, (-a * 0.7 + st.speed * 0.05) * mp.cloth.sleeve, 8 * mp.cloth.lag, dt);
    }
    /* cape : claquement proportionnel à l'allure */
    if (this.cape) this.cape.rotation.x = damp(this.cape.rotation.x, (st.speed * 0.022 + Math.sin(nowT * 2.2 + this.phase) * 0.018) * mp.cloth.cape, 5, dt);
    /* visage : clignement, sourcils, bouche */
    this.blinkT -= dt;
    if (this.blinkT < 0 && this.blink2 > 0) { this.blink2 = 0; this.blinkT = 0.17; }
    const bl = this.blinkT < 0.12 ? 0.08 : 1;
    if (this.blinkT < 0) { this.blinkT = rr(2.2, 5.4); this.blink2 = R() < 0.3 ? 1 : 0; }
    if (this.lids) this.lids.forEach((l) => { l.scale.y = 0.8 * (this.blinkT < 0.12 ? 0.35 : 1); });
    for (const e of this.eyes) e.scale.y = (e.userData.baseScaleY || 1) * bl;
    const em = this.emotion, bAng = em === 'colere' ? 0.35 : (em === 'surprise' ? -0.15 : (em === 'joie' ? -0.08 : 0)), bY = em === 'surprise' ? 0.008 : (em === 'colere' ? -0.005 : 0);
    this.brows.forEach((b, i) => { b.rotation.z = Math.PI / 2 + (i === 0 ? -bAng : bAng); b.position.y = 0.1385 + bY; });
    this.talking = Math.max(0, this.talking - dt);
    const ms = performance.now();
    const talkOpen = this.talking > 0 ? 1 + Math.abs(Math.sin(ms * 0.021) * Math.sin(ms * 0.0073)) * 4.4 : 1;
    this.mouth.scale.set(em === 'joie' ? 1.3 : em === 'colere' ? 0.88 : 1, talkOpen * (em === 'surprise' ? 2.2 : 1), 1);
    this.mouth.rotation.z = em === 'joie' ? 0.05 : em === 'colere' ? -0.05 : 0;
  }
  /* tissus : foulard simulé (verlet) et bas des habits (déplacement de sommet) */
  cloth(dt, wind, wx) {
    const cp = this.mvo.p.cloth;
    /* Météo : la pluie alourdit le tissu, la neige le raidit, l'orage le secoue. */
    const wet = wx ? 1 + (wx.rain || 0) * 0.9 + (wx.snow || 0) * 0.55 + (wx.storm || 0) * 0.7 : 1;
    const cu = this.clothU;
    if (cu) {
      cu.uTime.value += dt;
      /* vent ramené dans l'espace du personnage : le tissu suit sa direction */
      const inv = _q.copy(this.root.quaternion).invert();
      const w = _wv.set(wind.x, 0, wind.z).applyQuaternion(inv);
      const wl = w.length() || 1;
      /* Amplitude en unités du modèle : quelques centimètres d'ourlet, jamais
         plus — au-delà, le bas du hakama s'étire comme une voile. */
      const amp = Math.min(0.030, 0.010 * wl) * cp.scarf * wet + Math.min(0.022, (this._spd || 0) * 0.004);
      cu.uWind.value.set((w.x / wl) * amp, 0, (w.z / wl) * amp);
      cu.uFlutter.value = Math.min(2, (0.55 + Math.min(1.2, (this._spd || 0) * 0.22)) * cp.lag * wet);
    }
    if (!this.chains.length) return;
    this.root.updateMatrixWorld(true);
    const sideX = _v2.set(1, 0, 0).applyQuaternion(this.root.getWorldQuaternion(_q)).normalize().clone();
    const up = new THREE.Vector3(0, 1, 0);
    /* Le profil règle le poids du tissu : plus léger, il flotte plus longtemps. */
    const wv = _v3.set(wind.x * cp.scarf, wind.y * cp.scarf, wind.z * cp.scarf);
    const grav = 9.8 / (0.55 + 0.45 * cp.lag);
    for (const c of this.chains) c.step(c.attach(), c.side === 'y' ? sideX : up.clone().multiplyScalar(0.0).add(sideX), dt, wv, grav);
  }
}

/* ---------- animaux : chat ---------- */
export class Cat {
  constructor(scene, color = '#2a2420') {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.85 }); this.root = new THREE.Group(); scene.add(this.root);
    const add = (g, x, y, z, p = this.root) => { const me = new THREE.Mesh(g, m); me.position.set(x, y, z); me.castShadow = true; p.add(me); return me; };
    this.body = add(new THREE.CapsuleGeometry(0.09, 0.26, 4, 8), 0, 0.2, 0); this.body.rotation.x = Math.PI / 2;
    this.head = add(new THREE.SphereGeometry(0.08, 12, 10), 0, 0.27, 0.2);
    add(new THREE.ConeGeometry(0.03, 0.06, 4), 0.045, 0.06, -0.005, this.head).rotation.z = -0.3; add(new THREE.ConeGeometry(0.03, 0.06, 4), -0.045, 0.06, -0.005, this.head).rotation.z = 0.3;
    this.legs = []; for (const [x, z] of [[0.06, 0.12], [-0.06, 0.12], [0.06, -0.12], [-0.06, -0.12]]) { const g = new THREE.Group(); g.position.set(x, 0.17, z); this.root.add(g); add(new THREE.CapsuleGeometry(0.022, 0.12, 2, 6), 0, -0.08, 0, g); this.legs.push(g); }
    this.tail = new THREE.Group(); this.tail.position.set(0, 0.24, -0.2); this.root.add(this.tail); add(new THREE.CapsuleGeometry(0.02, 0.28, 2, 6), 0, 0.14, -0.04, this.tail).rotation.x = -0.4;
    this.ph = R() * 6; this.state = 'marche'; this.t = rr(2, 6); this.dir = R() * 6;
  }
  update(dt, ground, home) {
    this.t -= dt; this.ph += dt * 9;
    if (this.t < 0) { this.state = R() < 0.45 ? 'assis' : 'marche'; this.t = rr(2, 7); this.dir += rr(-1.5, 1.5); }
    const p = this.root.position;
    if (Math.hypot(p.x - home.x, p.z - home.z) > 9) this.dir = Math.atan2(home.x - p.x, home.z - p.z);
    if (this.state === 'marche') { p.x += Math.sin(this.dir) * dt * 0.7; p.z += Math.cos(this.dir) * dt * 0.7; this.legs.forEach((l, i) => l.rotation.x = Math.sin(this.ph + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI / 2 : 0)) * 0.5); this.body.position.y = 0.2; }
    else { this.legs.forEach((l, i) => l.rotation.x = i > 1 ? -1.2 : 0); this.body.position.y = 0.14; }
    this.root.rotation.y = this.dir; p.y = ground(p.x, p.z); this.tail.rotation.z = Math.sin(this.ph * 0.3) * 0.5;
  }
}
