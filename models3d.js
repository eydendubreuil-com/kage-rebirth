/* KAGE: REBIRTH — modèles 3D animés livrés avec le jeu.
 *
 * Un GLB par personnage, à la racine du projet, déjà rigé (19 os) et animé
 * (12 clips nommés). Les fichiers sont chargés à la demande, une seule fois,
 * puis clonés par personnage : le maillage, le squelette et les clips sont
 * partagés entre toutes les instances d'un même personnage.
 *
 * Chaque instance demande un clone avec SkeletonUtils, sinon les personnages
 * d'un même modèle partageraient le même squelette et bougeraient ensemble.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { CHARACTERS } from './data/characters.js?v=20261221';

/* Le préfixe des fichiers suit le groupe de la fiche (data/characters.js). */
const PREFIX = { heros: 'heros', maitres: 'maitre', types: 'type' };

const loader = new GLTFLoader();
const cache = new Map();
const broken = new Set();

/* Quatre fichiers à la fois, pas trente. Au démarrage, tous les habitants
   demandaient leur modèle en même temps : la rafale saturait le réseau et le
   fil principal (réparation des poids + nettoyage des textures à chaque
   arrivée), et l'écran de chargement durait près d'une minute et demie. */
const MAX_PAR = 4;
let active = 0; const waiting = [];
function slot() {
  if (active < MAX_PAR) { active++; return Promise.resolve(); }
  return new Promise((r) => waiting.push(r));
}
function release() {
  const next = waiting.shift();
  if (next) next();            /* la place passe directement au suivant */
  else active = Math.max(0, active - 1);
}

/* Nom de fichier du modèle d'un personnage, ou null s'il n'en a pas. */
export function fileOf(id) {
  const c = CHARACTERS[id];
  const p = c && PREFIX[c.group];
  return p ? `${p}_${id}_modele3d_anime.glb` : null;
}

/* ---------- réparation des poids de peau du GLB livré ----------
   Les poids du modèle ont été calculés par distance dans l'espace : les mains
   pendent juste contre le hakama, donc la main reçoit du poids de cuisse et de
   bassin, et le tissu reçoit du poids de bras. Résultat visible : les mains
   semblent cousues au pantalon (elles suivent la jambe) et la jupe se déforme
   comme de la glu dès qu'un bras bouge.
   On répare par îlots de maillage, sans toucher au squelette ni aux clips :
     · une main (îlot dominé par hand_L / hand_R) devient rigide sur son os ;
     · une manche ou un avant-bras ne garde aucune influence des jambes ni du
       bassin ;
     · sous la taille, aucun bras ne pilote le tissu, et la jupe se rattache au
       bassin dès qu'elle s'éloigne des jambes (plus de jupe élastique) ;
     · au-dessus de la taille, l'influence des bras est plafonnée sur le torse
       pour que le kimono ne suive plus les gestes, et les pans de manche qui
       pendent au-delà du torse suivent le bras au lieu de s'étirer en drap.
   Calcul fait une seule fois par modèle, puis mis en cache. */
const ARM_BONES = ['shoulder_L', 'arm_L', 'forearm_L', 'hand_L', 'shoulder_R', 'arm_R', 'forearm_R', 'hand_R'];
const LEG_BONES = ['thigh_L', 'shin_L', 'foot_L', 'thigh_R', 'shin_R', 'foot_R'];

function segDist2(p, a, b) {
  const abx = b.x - a.x, aby = b.y - a.y, abz = b.z - a.z;
  const apx = p.x - a.x, apy = p.y - a.y, apz = p.z - a.z;
  const d = abx * abx + aby * aby + abz * abz;
  const t = d > 1e-9 ? Math.max(0, Math.min(1, (apx * abx + apy * aby + apz * abz) / d)) : 0;
  const dx = apx - abx * t, dy = apy - aby * t, dz = apz - abz * t;
  return dx * dx + dy * dy + dz * dz;
}

function repairSkin(root) {
  root.updateMatrixWorld(true);
  root.traverse((sm) => {
    if (!sm.isSkinnedMesh || !sm.geometry || sm.userData.skinRepaired) return;
    const g = sm.geometry;
    const pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
    if (!pos || !si || !sw) return;
    const bones = sm.skeleton.bones;
    const idx = new Map();
    bones.forEach((b, i) => { if (b.name) idx.set(b.name, i); });
    const need = ['hips', 'chest', 'head', 'shoulder_L', 'arm_L', 'forearm_L', 'hand_L', 'shoulder_R', 'arm_R', 'forearm_R', 'hand_R', 'thigh_L', 'shin_L', 'foot_L', 'thigh_R', 'shin_R', 'foot_R'];
    if (!need.every((n) => idx.has(n))) return;
    sm.userData.skinRepaired = true;

    const bp = {}, tmp = new THREE.Vector3();
    for (const n of need) bp[n] = sm.worldToLocal(bones[idx.get(n)].getWorldPosition(tmp).clone());
    const hips = idx.get('hips'), chest = idx.get('chest');
    const armI = new Set(ARM_BONES.map((n) => idx.get(n)).filter((v) => v !== undefined));
    const legI = new Set(LEG_BONES.map((n) => idx.get(n)).filter((v) => v !== undefined));
    const N = pos.count;

    /* îlots de maillage : arêtes partagées + coutures (positions identiques) */
    const parent = new Int32Array(N);
    for (let i = 0; i < N; i++) parent[i] = i;
    const find = (a) => { while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; } return a; };
    const uni = (a, b) => { a = find(a); b = find(b); if (a !== b) parent[b] = a; };
    const ind = g.index ? g.index.array : null;
    if (ind) for (let t = 0; t + 2 < ind.length; t += 3) { uni(ind[t], ind[t + 1]); uni(ind[t + 1], ind[t + 2]); }
    const weld = new Map();
    for (let i = 0; i < N; i++) {
      const key = Math.round(pos.getX(i) * 1e4) + ',' + Math.round(pos.getY(i) * 1e4) + ',' + Math.round(pos.getZ(i) * 1e4);
      const o = weld.get(key);
      if (o === undefined) weld.set(key, i); else uni(o, i);
    }

    const comps = new Map();
    for (let i = 0; i < N; i++) {
      const r = find(i);
      let c = comps.get(r);
      if (!c) comps.set(r, c = { sum: 0, by: new Map() });
      for (let k = 0; k < 4; k++) {
        const w = sw.getComponent(i, k);
        if (w <= 0) continue;
        c.sum += w;
        c.by.set(si.getComponent(i, k), (c.by.get(si.getComponent(i, k)) || 0) + w);
      }
    }
    const shareOf = (c, names) => { let s = 0; for (const n of names) s += c.by.get(idx.get(n)) || 0; return s / Math.max(1e-5, c.sum); };
    const readW = (i) => { const a = []; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > 0) a.push({ j: si.getComponent(i, k), w }); } return a; };
    const writeW = (i, list) => {
      const keep = list.filter((e) => e.w > 1e-5).sort((a, b) => b.w - a.w).slice(0, 4);
      let s = 0; for (const e of keep) s += e.w;
      if (s <= 1e-5) { keep.length = 0; keep.push({ j: hips, w: 1 }); s = 1; }
      for (let k = 0; k < 4; k++) {
        const e = keep[k];
        si.setComponent(i, k, e ? e.j : 0);
        sw.setComponent(i, k, e ? e.w / s : 0);
      }
    };
    const addTo = (list, j, w) => { const e = list.find((x) => x.j === j); if (e) e.w += w; else list.push({ j, w }); };

    let fixed = 0;
    for (let i = 0; i < N; i++) {
      const c = comps.get(find(i));
      const w = readW(i);
      const handShare = shareOf(c, ['hand_L', 'hand_R']);
      const foreShare = shareOf(c, ['forearm_L', 'forearm_R']);
      const armShare = shareOf(c, ARM_BONES);
      const legShare = shareOf(c, LEG_BONES);
      const headShare = shareOf(c, ['head']);
      const y = pos.getY(i);
      const before = w.map((e) => e.w).join(',');

      if (handShare > 0.45) {
        /* main : rigide sur son os, plus aucune traction de la cuisse */
        const right = (c.by.get(idx.get('hand_R')) || 0) > (c.by.get(idx.get('hand_L')) || 0);
        writeW(i, [{ j: idx.get(right ? 'hand_R' : 'hand_L'), w: 1 }]);
      } else if (armShare > 0.4) {
        /* îlot de manche : un pan de tissu posé sur le bras ne doit pas rester
           à moitié au torse, sinon il s'étire en drap quand le bras avance.
           Il appartient au bras, on ne garde que les os du bras. */
        writeW(i, w.filter((e) => armI.has(e.j)));
      } else if (foreShare > 0.45 || legShare > 0.5 || headShare > 0.5) {
        /* avant-bras / jambe / tête : on retire les influences étrangères */
        const drop = (j) => (foreShare > 0.45 ? (legI.has(j) || j === hips) : legShare > 0.5 ? armI.has(j) : armI.has(j) || legI.has(j));
        const list = w.filter((e) => !drop(e.j));
        writeW(i, list);
      } else if (y < bp.hips.y - 0.005) {
        /* bas du corps : le tissu ignore les bras et suit le bassin loin des jambes */
        const p = { x: pos.getX(i), y, z: pos.getZ(i) };
        let near = Infinity;
        for (const side of ['L', 'R']) {
          near = Math.min(near, segDist2(p, bp['thigh_' + side], bp['shin_' + side]), segDist2(p, bp['shin_' + side], bp['foot_' + side]));
        }
        near = Math.sqrt(near);
        const away = Math.max(0, Math.min(1, (near - 0.10) / 0.14));
        let moved = 0;
        const list = [];
        for (const e of w) {
          if (armI.has(e.j)) continue;
          if (legI.has(e.j) && away > 0) { const k = e.w * away * 0.92; moved += k; list.push({ j: e.j, w: e.w - k }); }
          else list.push(e);
        }
        if (moved > 0) addTo(list, hips, moved);
        writeW(i, list);
      } else {
        /* torse : les bras ne tirent pas le kimono, les jambes ne montent pas */
        let arms = 0, legs = 0;
        for (const e of w) { if (armI.has(e.j)) arms += e.w; else if (legI.has(e.j)) legs += e.w; }
        /* Seul le report parasite (quelques pour cent de bras sur le torse) est
           réduit : une manche, elle, garde toutes ses influences, sinon elle
           s'étire en drap quand le bras part en avant. */
        if (arms > 0 && arms < 0.22) { for (const e of w) if (armI.has(e.j)) e.w *= 0.3; addTo(w, chest, arms * 0.7); }
        /* Pan de manche : au-delà du torse (|x| > 0,20), le tissu pend au bras
           et doit le suivre. Laissé au torse, il s'étire en drap dès que le
           bras part en avant. Le passage est progressif (0,20 → 0,27) pour
           ne pas marquer de cassure à l'épaule. */
        const ax = Math.abs(pos.getX(i));
        const panel = Math.max(0, Math.min(1, (ax - 0.20) / 0.07));
        if (panel > 0) {
          const side = pos.getX(i) > 0 ? 'L' : 'R';
          const p = { x: pos.getX(i), y, z: pos.getZ(i) };
          const segs = [['shoulder_' + side, 'arm_' + side], ['arm_' + side, 'forearm_' + side], ['forearm_' + side, 'hand_' + side]];
          let best = null, bd = Infinity;
          for (const [a, b] of segs) { const d = segDist2(p, bp[a], bp[b]); if (d < bd) { bd = d; best = [a, b]; } }
          const dd = Math.sqrt(bd);
          if (dd < 0.26) {
            const wa = 1 / Math.pow(dd + 0.02, 2), wb = wa;
            let moved = 0;
            for (const e of w) if (!armI.has(e.j)) { const k = e.w * panel * 0.85; e.w -= k; moved += k; }
            if (moved > 0) { addTo(w, idx.get(best[0]), moved * wa / (wa + wb)); addTo(w, idx.get(best[1]), moved * wb / (wa + wb)); }
          }
        }
        if (legs > 0) { const list = []; for (const e of w) { if (legI.has(e.j)) addTo(list, hips, e.w); else list.push(e); } writeW(i, list); }
        else writeW(i, w);
      }
      if (before !== readW(i).map((e) => e.w.toFixed(3)).join(',')) fixed++;
    }
    if (fixed) { si.needsUpdate = true; sw.needsUpdate = true; }
  });
}

/* L'atlas de texture du modèle contient, entre les morceaux du personnage, de
   larges bandes noires. Là où les coutures d'UV passent dessus, le tissu se
   couvre de fines lignes noires en escalier (le « quadrillage » noir), et les
   plis peints dans l'image d'origine font le même effet à distance.
   On retire donc les traits noirs FINS : un pixel nettement plus sombre que
   son voisinage flou reprend la couleur de ce voisinage. Les grandes zones
   vraiment noires (ceinture, cheveux, bottes) ne sont pas touchées : leur
   voisinage est noir aussi. On relève ensuite le point noir, pour que plus
   rien ne se lise comme un trait de feutre. Une seule fois par modèle. */
function cleanMap(tex) {
  const img = tex && tex.image;
  if (!img || !img.width || !img.height) return tex;
  const W = img.width, H = img.height;
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const ca = mk(), cb = mk();
  const ga = ca.getContext('2d', { willReadFrequently: true });
  const gb = cb.getContext('2d', { willReadFrequently: true });
  if (!ga || !gb) return tex;
  ga.drawImage(img, 0, 0);
  gb.filter = 'blur(3px)';
  gb.drawImage(img, 0, 0);
  let A, B;
  try { A = ga.getImageData(0, 0, W, H); B = gb.getImageData(0, 0, W, H); } catch (e) { return tex; }
  const a = A.data, b = B.data;
  for (let i = 0; i < a.length; i += 4) {
    let r = a[i], g = a[i + 1], bl = a[i + 2];
    const l = 0.299 * r + 0.587 * g + 0.114 * bl;
    const lb = 0.299 * b[i] + 0.587 * b[i + 1] + 0.114 * b[i + 2];
    /* trait sombre fin, ou fine ligne rouge (liseré du hakama) : on reprend la
       couleur du voisinage. Un vrai aplat (écharpe, ceinture) garde sa couleur,
       car son voisinage flou est de la même teinte. */
    const redThin = r - Math.max(g, bl) > 36 && b[i] - Math.max(b[i + 1], b[i + 2]) < 12;
    if ((lb > 26 && l < lb - 12) || redThin) { r = b[i]; g = b[i + 1]; bl = b[i + 2]; }
    const l2 = 0.299 * r + 0.587 * g + 0.114 * bl;
    if (l2 < 88) { const k = (88 - l2) * 0.45; r += k; g += k; bl += k; }
    else { r *= 1.03; g *= 1.03; bl *= 1.03; }
    a[i] = r; a[i + 1] = g; a[i + 2] = bl;
  }
  ga.putImageData(A, 0, 0);
  const out = new THREE.CanvasTexture(ca);
  out.flipY = tex.flipY;
  out.colorSpace = tex.colorSpace;
  out.wrapS = tex.wrapS; out.wrapT = tex.wrapT;
  out.anisotropy = tex.anisotropy;
  out.needsUpdate = true;
  tex.dispose();
  return out;
}

/* Charge (et met en cache) le GLB d'un personnage. */
export function loadCharacter(id) {
  if (!id || broken.has(id)) return Promise.resolve(null);
  if (cache.has(id)) return cache.get(id);
  const file = fileOf(id);
  if (!file) { broken.add(id); return Promise.resolve(null); }
  const p = slot().then(() => new Promise((resolve) => {
    loader.load(file, (gltf) => {
      gltf.scene.traverse((o) => {
        if (!o.isMesh) return;
        /* Le personnage projette son ombre mais n'en reçoit pas : la carte
           d'ombre du soleil couvre 92 m en 1024 pixels (9 cm par texel), donc
           l'auto-ombrage du maillage dessinait un quadrillage noir sur les
           vêtements, et le maillage bougeait entre deux mises à jour de la
           carte (une image sur quatre en qualité basse). */
        o.castShadow = true; o.receiveShadow = false;
        /* Le volume de repos ne couvre pas l'animation : on l'élargit une
           fois pour toutes, puis on laisse Three.js écarter les personnages
           hors champ (97 PNJ affichés coûtaient 18 images par seconde). */
        const g = o.geometry;
        if (g && !g.boundingSphere) g.computeBoundingSphere();
        if (g && g.boundingSphere) g.boundingSphere.radius *= 2.2;
        o.frustumCulled = true;
      });
      /* Poids de peau réparés (mains / manches / hakama) puis textures
         nettoyées : le tissu ne se lit plus comme une grille noire. */
      const mats = new Set(), seen = new Set();
      gltf.scene.traverse((o) => { if (o.material) mats.add(o.material); });
      for (const m of mats) {
        m.envMapIntensity = 0.35;
        if (m.roughness !== undefined) m.roughness = Math.max(0.95, m.roughness);
        if (m.metalness !== undefined) m.metalness = 0;
        if (m.map && !seen.has(m.map)) { seen.add(m.map); m.map = cleanMap(m.map); m.needsUpdate = true; }
      }
      repairSkin(gltf.scene);
      resolve({ id, file, scene: gltf.scene, animations: gltf.animations });
    }, undefined, (err) => {
      broken.add(id);
      console.warn('[3D] modèle indisponible :', file, err && err.message ? err.message : err);
      resolve(null);
    });
  })).finally(release);
  cache.set(id, p);
  return p;
}

/* Nouvelle instance animable d'un modèle déjà chargé. */
export function instanceOf(data) { return cloneSkinned(data.scene); }
