/* KAGE: REBIRTH — démarrage, accueil cinématographique, boucle principale */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import { W, buildWorld, updateWorld, groundAt, terrainH, inWater, RIVER } from './world.js?v=20261221';
import { G, initInput, initCamera, initFx, createPlayer, gameUpdate, tap, clearTaps, notify, spawnEnemy, clearEnemies, setLook, setCharacter, hpMaxOf } from './game.js?v=20261221';
import { ST, QUESTS, populate, storyUpdate, cutUpdate, dialogUpdate, dialogNext, closeDialog, dialog, findInteract, interact, talk, freeTalk, introCut, chapter1Opening, cin101, cin102, cin103, cin104, cin105, cin106, regionArrival, save, hasSave, readSave, applySave, startQuest, animalsUpdate, resetNPCs, putSave, readSave as readLocal, useItem, buySkill, importCode, exportCode, playCineOnce } from './story.js?v=20261221';
import { initCinematicStage, playCinematic, updateCinematic, cineIsActive, cinematicStage } from './cinematic-stage.js?v=20261221';
import { UI, loadProgress, hideLoad, toast, showTitle, refreshMenu, setTrack, openPanel, closePanel, pauseOpen, pauseClose, pauseTab, hudUpdate, showHelp, dialogDraw, cine, subs, card, fade, lore, loreClose } from './ui.js?v=20261221';
import { A, S, audioInit, applyVolumes, music, ambience, TRACK_NAMES } from './audio.js?v=20261221';
let _C = { CLOUD: { ready: false, user: null, error: 'La connexion en ligne est indisponible pour le moment.' }, cloudInit() {}, cloudSave() {}, cloudFlush() {}, cloudLoad: async () => null, signIn: async () => ({ error: 'Indisponible.' }), signOut() {}, onCloud() {} };
try { _C = await import('./cloud.js?v=20261221'); } catch (e) { console.warn('cloud.js indisponible', e); }
const { CLOUD, cloudInit, cloudSave, cloudFlush, cloudLoad, signIn, signOut, onCloud } = _C;
import { polyDist, clamp, lerp, damp, easeInOut, setMaxAnisotropy } from './util.js?v=20261221';
import { REGIONS, CHARS, MUSIC_BY_REGION, sealsCount } from './regions.js?v=20261221';
import './secrets.js';
import { setSealSource, setPosture } from './combat-postures.js?v=20261221';
import { spawnAlly, ALLIES } from './combat-allies.js?v=20261221';
import { initDuels, startDuel, board } from './duels.js?v=20261221';
import { initChallenges, listOf } from './challenges.js?v=20261221';
import { install as forgeInstall, removeAt as forgeRemove, forgeHTML } from './forge.js?v=20261221';
import { buildMaterials, updateMaterials, initMaterials } from './materials.js?v=20261221';
import { buildViewpoints, updateViewpoints } from './viewpoints.js?v=20261221';
import { buildCats } from './cats-hidden.js?v=20261221';
import { buildExplore } from './explore-extra.js?v=20261221';
import { buildKite, updateKite } from './kite.js?v=20261221';
import { applySeason, updateSeasons } from './seasons.js?v=20261221';
import { initJournal } from './journal.js?v=20261221';
import { buildRumors, initRumors } from './rumors.js?v=20261221';
import { buildJobs, updateJobs } from './jobs.js?v=20261221';
import { buildHouse, refreshHouse, placeDeco, clearDeco } from './house.js?v=20261221';
import { buildFestivals, initFestivals } from './festivals.js?v=20261221';
import { initAging, applyAging } from './aging.js?v=20261221';
import { initRelations, addTrust, trustLevel, getRelations } from './relations.js?v=20261221';
import { buildCampfire, updateCampfire, CAMPFIRE } from './campfire.js?v=20261221';
import { initPersonalQuests } from './personal-quests.js?v=20261221';
setSealSource(() => ST.seals);
initDuels(); initChallenges(); initMaterials();
initJournal(); initRumors(); initFestivals(); initAging(); initRelations(); initPersonalQuests();
G.on('loaded', () => { refreshHouse(scene); applyAging(true); });

const QUAL = {
  basse: { terrainSeg: 170, trees: 650, grass: 7000, petals: 140, shadow: 1024, pr: 1.0, bloom: false, post: false, fogMul: 1.18, aa: true, shadowEvery: 4 },
  /* pr 1.0 : un pixel de rendu par pixel CSS. Le sur-échantillonnage (1.25 ou
     1.5) ne se voyait pas mais coûtait 36 % à 125 % de pixels en plus, et la
     mesure a montré que tout le coût est du remplissage GPU : à 2,07 M pixels
     (1080p en 1.5) on tombait vers 45 images par seconde. */
  moyenne: { terrainSeg: 230, trees: 1300, grass: 17000, petals: 300, shadow: 2048, pr: 1.0, bloom: false, post: true, fogMul: 1, aa: false, shadowEvery: 4 },
  haute: { terrainSeg: 300, trees: 2100, grass: 34000, petals: 520, shadow: 4096, pr: 2, bloom: true, post: true, fogMul: 0.9, aa: false, shadowEvery: 1 },
};
const SKEY = 'kage-rebirth-3d-settings';
const qp = new URLSearchParams(location.search);
let savedSettings = null;
try { const s = JSON.parse(localStorage.getItem(SKEY) || 'null'); if (s) { savedSettings = s; Object.assign(G.settings, s.settings || {}); Object.assign(A.vol, s.vol || {}); G.savedLook = s.look; } } catch (e) {}
/* Détection des machines modestes : pas de post-traitement lourd par défaut. */
const lowDevice = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
if (!savedSettings && !qp.get('q') && lowDevice) G.settings.quality = 'basse';
if (qp.get('q')) G.settings.quality = qp.get('q'); if (qp.get('r')) G.autoRes = +qp.get('r');
const Q = QUAL[G.settings.quality] || QUAL.moyenne;
function saveSettings() { try { localStorage.setItem(SKEY, JSON.stringify({ settings: G.settings, vol: A.vol, look: G.pl ? G.pl.look : G.savedLook })); } catch (e) {} }

/* ---------- rendu ---------- */
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: Q.aa && !Q.post, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = !qp.get('ns'); renderer.shadowMap.type = THREE.PCFSoftShadowMap;
/* une ombre sur deux en Moyenne : la scène est statique, les personnages restent nets */
renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMappingExposure = 0.98;
setMaxAnisotropy(renderer.capabilities.getMaxAnisotropy());
const scene = new THREE.Scene(); G.scene = scene; G.renderer = renderer;
/* Environnement lumineux. Sans carte d'environnement, un matériau PBR ne
   reçoit aucune lumière ambiante réfléchie : les toits, le bois et les métaux
   viraient au noir et tout paraissait plat. Un simple dégradé de ciel passé
   par le PMREM suffit à donner une lumière douce et cohérente partout. */
function makeEnv(stops) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 256);
  for (const s of stops) gr.addColorStop(s[0], s[1]);
  x.fillStyle = gr; x.fillRect(0, 0, 512, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const env = pmrem.fromEquirectangular(tex).texture;
  tex.dispose(); pmrem.dispose();
  return env;
}
let envDay, envNight;
function buildEnvironment() {
  envDay = makeEnv([[0, '#7fa8d8'], [0.42, '#c3d6e8'], [0.52, '#e8eef2'], [0.62, '#8f8b7c'], [1, '#3a352c']]);
  /* La nuit, la même carte en bleu très sombre : sans elle, la lumière
     ambiante restait celle du plein jour et le village brillait à 22 h. */
  envNight = makeEnv([[0, '#16233c'], [0.42, '#26334f'], [0.52, '#2c3448'], [0.62, '#141822'], [1, '#080a0e']]);
  scene.environment = envDay;
}
buildEnvironment();
/* bascule jour/nuit de la lumière ambiante */
function syncEnvironment() {
  if (envDay && envNight && W.day !== undefined) {
    const want = W.day > 0.32 ? envDay : envNight;
    if (scene.environment !== want) scene.environment = want;
  }
}
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.08, 6000);
let composer, bloom, fxaaPass, gradePass;
const GradeShader = {
  uniforms: {
    tDiffuse: { value: null }, resolution: { value: new THREE.Vector2(1, 1) },
    contrast: { value: 1.04 }, saturation: { value: 1.06 }, sharpness: { value: 0.25 }, vignette: { value: 0.07 }, grain: { value: 0.5 },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform vec2 resolution;
    uniform float contrast, saturation, sharpness, vignette, grain; varying vec2 vUv;
    void main(){
      vec2 px = 1.0 / resolution;
      vec4 c = texture2D(tDiffuse, vUv);
      /* accentuation légère : difference avec un flou 4 voisins */
      vec3 blur = (texture2D(tDiffuse, vUv + vec2(px.x, 0.0)).rgb + texture2D(tDiffuse, vUv - vec2(px.x, 0.0)).rgb
                 + texture2D(tDiffuse, vUv + vec2(0.0, px.y)).rgb + texture2D(tDiffuse, vUv - vec2(0.0, px.y)).rgb) * 0.25;
      /* Accentuation réservée aux contours francs. Des milliers de brins
         d'herbe plus fins qu'un pixel produisent un détail minuscule que
         l'ancien unsharp transformait en larges bandes verticales : on borne
         l'effet à ce qui se voit vraiment. */
      float dl = abs((c.r - blur.r) * 0.2126 + (c.g - blur.g) * 0.7152 + (c.b - blur.b) * 0.0722);
      float edge = smoothstep(0.004, 0.04, dl);
      /* Accentuation limitée aux vrais contours et plafonnée : sur les surfaces
         texturées, un unsharp trop fort transformait le grain fin en motif
         régulier visible (grillage/filigrane). */
      vec3 col = c.rgb + (c.rgb - blur) * min(sharpness, 0.35) * edge;
      col = (col - 0.5) * contrast + 0.5;
      float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(lum), col, saturation);
      float v = smoothstep(0.32, 0.82, length(vUv - 0.5));
      col *= 1.0 - vignette * v;
      /* Plus de bruit fixe écran : il formait un quadrillage figé sur les aplats
         (ciel, brume, murs). Le rendu HDR demi-flottant suffit à tenir le ciel. */
      gl_FragColor = vec4(max(col, 0.0), c.a);
    }`,
};
function applyGrade() {
  if (!gradePass) return;
  const s = G.settings, u = gradePass.material.uniforms;
  u.contrast.value = s.contrast === 'fort' ? 1.2 : 1.12;
  u.saturation.value = s.contrast === 'fort' ? 1.22 : 1.15;
  u.sharpness.value = clamp(+s.sharpness || 0, 0, 1);
  u.vignette.value = 0.07;
  u.grain.value = s.grain === false ? 0 : 0.5;
}
function resize() {
  const pr = Math.max(0.5, Math.min(devicePixelRatio || 1, Q.pr) * G.settings.res * (G.autoRes || 1));
  renderer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  if (composer) { composer.setPixelRatio(pr); composer.setSize(innerWidth, innerHeight); }
  if (fxaaPass) fxaaPass.material.uniforms.resolution.value.set(1 / (innerWidth * pr), 1 / (innerHeight * pr));
  if (gradePass) gradePass.material.uniforms.resolution.value.set(innerWidth * pr, innerHeight * pr);
}
addEventListener('resize', resize);
function polishTextures() {
  const seen = new Set(), keys = ['map', 'normalMap', 'emissiveMap', 'roughnessMap', 'metalnessMap', 'alphaMap', 'aoMap', 'bumpMap', 'displacementMap'];
  scene.traverse(obj => {
    const mats = obj.material ? (Array.isArray(obj.material) ? obj.material : [obj.material]) : [];
    for (const m of mats) for (const k of keys) {
      const t = m && m[k]; if (!t || seen.has(t)) continue; seen.add(t);
      t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
    }
  });
}
function buildComposer() {
  /* Cibles en demi-flottants : sur 8 bits par canal, le dégradé du ciel et la
     brume se quantifiaient en larges bandes verticales visibles à l'écran. */
  const hdr = new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, depthBuffer: true });
  composer = new EffectComposer(renderer, hdr);
  /* L'herbe, les fougères et les feuillages comptent des milliers de brins plus
     fins qu'un pixel au loin. Sans échantillonnage multiple, leur couverture
     clignote d'une colonne de pixels à l'autre et le sol se couvre de larges
     bandes verticales. Un rendu multisample règle le problème à la source ;
     le FXAA seul ne peut rien contre ces motifs. */
  /* 4 échantillons coûtaient cher pour un gain invisible sur ces silhouettes ;
     deux suffisent à supprimer le crénelage de l'herbe et des toits. */
  const samples = G.settings.quality === 'haute' ? 4 : 2;
  composer.renderTarget1.samples = samples; composer.renderTarget2.samples = samples;
  composer.addPass(new RenderPass(scene, camera));
  /* bloom volontairement faible : lanternes, éclairs, braises */
  if (Q.bloom) { bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.1, 0.28, 1.0); composer.addPass(bloom); }
  fxaaPass = new ShaderPass(FXAAShader); fxaaPass.material.uniforms.resolution.value.set(1 / (innerWidth * renderer.getPixelRatio()), 1 / (innerHeight * renderer.getPixelRatio())); composer.addPass(fxaaPass);
  /* Le rendu est déjà multisamplé : le FXAA par-dessus ne faisait que
     adoucir l'image une seconde fois, d'où l'impression de flou général. */
  fxaaPass.enabled = false;
  /* L'étalonnage doit s'appliquer à l'image déjà tone-mappée et convertie en
     sRGB. Placé avant OutputPass, il travaillait sur des valeurs HDR : noirs
     écrasés (toits), blancs brûlés, bandes verticales. */
  composer.addPass(new OutputPass());
  gradePass = new ShaderPass(GradeShader); composer.addPass(gradePass); applyGrade();
  G.composer = composer; G.bloom = bloom; G.fxaaPass = fxaaPass; G.gradePass = gradePass;
}
G.on('settings', applyGrade);

/* ---------- gardien temps réel : il répare sans interrompre la partie ---------- */
const Guardian = { lowT: 0 };
function guardian(rdt) {
  if (G.settings.guardian === false || !G.pl) return;
  const pl = G.pl;
  const bad = !Number.isFinite(pl.pos.x + pl.pos.y + pl.pos.z) || Math.abs(pl.pos.x) > 2000 || Math.abs(pl.pos.z) > 2000 || pl.pos.y < -80;
  if (bad) {
    const g = groundAt(W.spawn.x, W.spawn.z, 99);
    pl.pos.set(W.spawn.x, g.h, W.spawn.z); pl.vel.set(0, 0, 0); pl.vy = 0; pl.hp = pl.hpMax;
    if (G.showcase) endShowcase();
    G.guardianFixes = (G.guardianFixes || 0) + 1;
    toast('Gardien : position impossible détectée, Sora a été replacé sur le chemin.', 'warn');
    return;
  }
  for (const e of G.enemies) if (!Number.isFinite(e.pos.x + e.pos.y + e.pos.z)) e.dead = true;
  for (const n of G.npcs) if (!Number.isFinite(n.pos.x + n.pos.z)) { n.pos.set(W.spawn.x, 0, W.spawn.z); n.hidden = true; }
  Guardian.lowT = G.fps && G.fps < 24 ? Guardian.lowT + rdt : 0;
  if (Guardian.lowT > 7) {
    Guardian.lowT = 0; G.guardianFixes = (G.guardianFixes || 0) + 1;
    if (bloom && bloom.enabled) { bloom.enabled = false; toast('Gardien : bloom allégé pour retrouver de la fluidité.', 'warn'); }
    /* Plus jamais sous la résolution native : un rendu réduit puis agrandi
       rendait tout flou et faisait scintiller l'herbe (bandes verticales). */
    else if ((G.autoRes || 1) > 1) { G.autoRes = Math.max(1, (G.autoRes || 1) * 0.95); resize(); toast('Gardien : résolution ramenée au maximum net.', 'warn'); }
  }
}
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); toast('Contexte graphique perdu : le gardien tente de le restaurer.', 'warn'); });
canvas.addEventListener('webglcontextrestored', () => { renderer.shadowMap.needsUpdate = true; G.autoRes = 1; resize(); toast('Rendu restauré.'); });

document.addEventListener('click', (e) => {
  const sh = e.target.closest('[data-show]'); if (!sh) return;
  S.ui(); const v = sh.dataset.show;
  if (v === 'exit') endShowcase(); else if (G.showcase) setShowcaseMode(v); else startShowcase(v);
});

/* ---------- démarrage ---------- */
async function boot() {
  resize();
  try {
    await buildWorld(scene, renderer, Q, loadProgress);
    loadProgress('Habitants du village', 0.97); if (document.visibilityState !== 'hidden') await new Promise(r => setTimeout(r, 0));
    initCamera(camera); initFx(scene); initInput(canvas);
    createPlayer(scene, G.savedLook);
    /* Plateau des scènes jouables : sol, torii, lanternes et caméra à part. */
    initCinematicStage(renderer, document.getElementById('cine3d'));
    populate();
    buildMaterials(scene, ST.matsTaken || {});
    buildViewpoints(scene, W);
    buildCats(scene, W);
    buildExplore(scene, W);
    buildKite(scene, W);
    buildRumors(scene, W);
    buildJobs(scene, W);
    buildHouse(scene, W);
    buildCampfire(scene, W);
    buildFestivals(scene, W);
    applySeason(true);
    polishTextures();
    if (Q.post) buildComposer();
    W.time = 6.3; updateWorld(0.016, camera.position, scene, renderer, G.pl.pos, Q, false);
    titleSetup(); renderer.compile(scene, camera);
    loadProgress('Prêt', 1);
  } catch (e) { console.error(e); document.getElementById('loadl').textContent = 'Erreur au chargement : ' + e.message; return; }
  const ready = () => { hideLoad(); if (G.mode === 'title') showTitle(true); refreshMenu(hasSave()); };
  if (document.visibilityState === 'hidden') ready(); else setTimeout(ready, 250);
  last = performance.now(); requestAnimationFrame(loop);
}

/* ---------- accueil : la caméra traverse la vallée jusqu'au dojo ---------- */
/* Le survol passe au ras des deux cerisiers du chemin : la caméra frôlait un
   tronc à un mètre et l'écran d'accueil s'ouvrait sur une masse noire. Le vol
   suit maintenant l'axe de la route entre les arbres. */
const TITLE_PATH = [[-14, 3.2, 128, 0, 4, 96], [-1, 2.8, 104, 0, 4, 70], [0.5, 3.4, 68, 0, 5, 30], [-4, 4.2, 30, 0, 6, -20], [3, 6, -20, 0, 9, -70], [0, 7.5, -50, 0, 9, -96], [-6, 5.2, -62, 0, 6.2, -94]];
let titleT = 0;
function titleSetup() {
  G.mode = 'title'; titleT = 0; W.time = 6.35; W.weather.target = 'clair'; W.weather.rain = 0; W.weather.cloud = 0.3; W.weather.fog = 0.1;
  const pl = G.pl; pl.pos.set(-7.5, terrainH(-7.5, -71), -71); pl.yaw = 0.15 + Math.PI; if (pl.actor.swordDrawn) pl.actor.sheathe(true);
  G.camOverride = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 48 };
}
/* ---------- vitrine : on regarde le personnage sous tous les angles ---------- */
function setShowcaseMode(mode) {
  const sc = G.showcase, pl = G.pl; if (!sc || !pl) return;
  pl.actor.talking = 0; pl.pose = null; pl.action = null; pl.actor.emotion = 'neutre';
  if (pl.actor.swordDrawn) pl.actor.sheathe(true);
  sc.mode = mode;
  if (mode === 'face' || mode === 'outfit' || mode === 'orbit') sc.camMode = mode;
  if (mode === 'talk') { pl.actor.talking = 999; pl.actor.emotion = 'joie'; }
  if (mode === 'bow') pl.pose = 'bow';
  if (mode === 'sit') pl.pose = 'seiza';
  if (mode === 'attack') { pl.actor.sheathe(false); pl.action = { move: 'l5', t: 0, hit: new Set() }; }
  document.querySelectorAll('#showcase [data-show]').forEach(b => b.classList.toggle('on', b.dataset.show === mode));
}
function startShowcase(mode = 'orbit') {
  if (!G.pl) return;
  const fromPause = G.mode === 'pause';
  closePanel(); document.getElementById('pause').classList.add('hide'); showTitle(false);
  G.mode = 'title'; G.showcase = { mode, camMode: (mode === 'face' || mode === 'outfit') ? mode : 'orbit', t: 0, fromPause };
  G.camOverride = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 38 };
  document.getElementById('scname').textContent = CHARS[G.pl.char]?.name || 'Sora';
  document.getElementById('showcase').classList.remove('hide');
  setShowcaseMode(mode);
  if (document.pointerLockElement) document.exitPointerLock();
}
function endShowcase() {
  const sc = G.showcase; if (!sc) return;
  const pl = G.pl; if (pl) { pl.actor.talking = 0; pl.pose = null; pl.action = null; pl.actor.emotion = 'neutre'; if (pl.actor.swordDrawn) pl.actor.sheathe(true); }
  G.showcase = null; document.getElementById('showcase').classList.add('hide'); G.camOverride = null;
  if (sc.fromPause) { G.mode = 'pause'; pauseOpen('look'); }
  else { titleSetup(); showTitle(true); refreshMenu(hasSave()); music('menu'); }
}
function showcaseCamera(dt) {
  const sc = G.showcase, pl = G.pl; if (!sc || !pl) return;
  sc.t += dt;
  if (!G.camOverride) G.camOverride = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 38 };
  /* Sora mesure 1,86 m : le portrait vise le visage (≈1,87 m), la tenue et la
     vue d'ensemble cadrent le corps entier. Les anciennes distances plaçaient
     la caméra à hauteur de menton, à 60 cm, et le nez remplissait l'écran. */
  const cm = sc.camMode || 'orbit', face = cm === 'face';
  const h = face ? 1.70 : cm === 'outfit' ? 1.3 : 1.45;
  const rad = face ? 1.05 : cm === 'outfit' ? 3.5 : 3.9;
  /* la caméra se place devant le visage, pas derrière la nuque : l'angle
     suit l'orientation du personnage (léger trois-quarts). */
  const ang = (pl.yaw || 0) + (face ? 0.32 : 0.8) + sc.t * (face ? 0.06 : 0.28);
  G.camOverride.pos.set(pl.pos.x + Math.sin(ang) * rad, pl.pos.y + h, pl.pos.z + Math.cos(ang) * rad);
  G.camOverride.look.set(pl.pos.x, pl.pos.y + (face ? 1.67 : 0.98), pl.pos.z);
  G.camOverride.fov = face ? 30 : 40;
  if (pl.action) { pl.action.t += dt; if (pl.action.t > 0.78) pl.action = null; }
  if (sc.mode === 'talk') pl.actor.talking = 999;
  pl.actor.lookAt = null;
}

function titleCam(dt) {
  if (UI.panel === 'perso') { const pl = G.pl; const f = new THREE.Vector3(Math.sin(pl.yaw), 0, Math.cos(pl.yaw)); const side = new THREE.Vector3(-f.z, 0, f.x);
    G.camOverride.pos.lerp(pl.pos.clone().addScaledVector(f, 3.0).addScaledVector(side, 1.2).setY(pl.pos.y + 1.45), 1 - Math.exp(-dt * 3)); G.camOverride.look.lerp(pl.pos.clone().addScaledVector(side, 0.9).setY(pl.pos.y + 1.05), 1 - Math.exp(-dt * 3)); G.camOverride.fov = 34; return; }
  titleT += dt * 0.022; const n = TITLE_PATH.length - 1, u = (titleT % 1) * n, i = Math.floor(u), k = easeInOut(u - i);
  const a = TITLE_PATH[i], b = TITLE_PATH[Math.min(n, i + 1)];
  const p = new THREE.Vector3(lerp(a[0], b[0], k), 0, lerp(a[2], b[2], k)); p.y = Math.max(terrainH(p.x, p.z) + 1.2, lerp(a[1], b[1], k));
  G.camOverride.pos.lerp(p, 1 - Math.exp(-dt * 2)); G.camOverride.look.lerp(new THREE.Vector3(lerp(a[3], b[3], k), lerp(a[4], b[4], k), lerp(a[5], b[5], k)), 1 - Math.exp(-dt * 2)); G.camOverride.fov = 48;
}

/* ---------- partie : nouvelle, continuer, entraînement ---------- */
function resetGame() {
  clearEnemies(); const pl = G.pl;
  Object.assign(pl, { hp: 100, hpMax: 100, en: 30, level: 1, xp: 0, sp: 0, skills: {}, ryo: 40, inv: { onigiri: 2, the: 1 }, special: false, ult: false, lock: null, dead: false, combo: 0, action: null, climb: null, oxygen: 100, inWater: false, submerged: false, buffs: {}, gear: { lame: 0, armure: 0, bottes: 0 }, blessings: 0, char: 'sora' });
  setCharacter('sora'); pl.hpMax = hpMaxOf(pl); pl.hp = pl.hpMax; pl.en = 30; pl.lock = null;
  ST.dialog = null; ST.cut = null; ST.day = 1; ST.lastTime = undefined; ST.quests = {}; ST.disc = {}; ST.scrolls = {}; ST.flags = {}; ST.unlocks = {}; ST.track = 'main1';
  /* les quatre héros sont jouables dès le départ : ce sont eux qui font
     toute l'histoire, les autres personnages restent des PNJ. */
  ST.seals = {}; ST.chars = { sora: true, akira: true, rei: true, hana: true }; ST.relics = {}; ST.braziers = {}; ST.bowed = {}; ST.altars = {}; ST.ended = false; ST.relations = {}; initRelations(); ST.campfire = { day: 0, done: {} };
  ST.fog.fill(0); ST.counts.maki = new Set(); ST.counts.parry = 0; ST.counts.kills = {}; ST.rest = { x: 0, z: -72 };
  for (const it of W.interact) {
    if (it.kind === 'rouleau') { it.taken = false; it.mesh.visible = true; it.glow.visible = true; }
    if (it.kind === 'toro') { it.lit = false; it.light.intensity = 0; it.glow.material.opacity = 0; }
    if (it.kind === 'relic') { it.taken = false; if (it.mesh) it.mesh.visible = true; if (it.glow) it.glow.visible = true; }
    if (it.kind === 'brazier') { it.lit = false; if (it.mesh) it.mesh.visible = false; if (it.glow) it.glow.material.opacity = 0; }
  }
  const camp = W.pois.find(p => p.id === 'camp'); if (camp) camp.hidden = true;
  W.underwater = false; W.weather.target = 'clair'; W.weather.t = 0; W.weather.next = 180;
  G.training = false; W.time = 6.3; resetNPCs();
}
function enterPlay() { closePanel(); showTitle(false); G.camOverride = null; G.mode = 'play'; G.cam.yaw = G.pl.yaw; G.cam.pitch = 0.22; clearTaps(); }
/* Le joueur n'existe qu'une fois le monde construit : cliquer « Nouvelle
   partie » ou « Exploration libre » pendant le chargement plantait l'écran. */
function gameReady() {
  if (G.pl) return true;
  toast('Le monde est encore en chargement…');
  return false;
}
function newGame() {
  if (!gameReady()) return;
  audioInit(); resetGame(); ST.flags.campArmed = true; enterPlay(); cine(true); music('aube');
  /* Ouverture du livre (CIN1-01) : la cour, Nagi, Hana, le titre. */
  chapter1Opening();
  showHelp('<b>ZQSD</b> se déplacer · <b>Souris</b> caméra (clic pour capturer, Échap libère)<br><b>Maj</b> courir · <b>Espace</b> sauter, esquiver en combat · <b>E</b> parler, agir · <b>T</b> discuter librement<br><b>Clic gauche</b> attaque rapide · <b>Clic droit</b> attaque lourde · <b>F</b> garde et parade<br><b>Espace</b> nager en surface · <b>Ctrl / C</b> plonger : ton souffle est compté<br><b>Tab</b> verrouiller · <b>M</b> carte · <b>J</b> journal · <b>I</b> inventaire · <b>Échap</b> pause<br>Dix dojos t\'attendent. Certains mots anciens, tapés en jeu, réveillent des bénédictions…', 46);
}
function continueGame() { if (!gameReady()) return; const d = readSave(); if (!d) return; if (!d.pl || !d.pos) { toast('Sauvegarde illisible : nouvelle partie ou code de sauvegarde.'); return; } audioInit(); resetGame(); applySave(d); initRelations(); enterPlay(); toast('Partie chargée'); }
function freeGame() {
  if (!gameReady()) return;
  audioInit(); resetGame();
  ST.flags.freeRoam = true; ST.flags.campArmed = true; ST.track = 'main1';
  ST.chars = { sora: true, akira: true, hana: true, rei: true };
  for (const reg of REGIONS) ST.seals[reg.id] = true;
  G.pl.pos.set(0, 0.3, 102); G.pl.yaw = Math.PI; G.pl.hp = G.pl.hpMax; G.pl.en = 100;
  enterPlay(); music('jour'); W.time = 9.2; W.weather.target = 'clair';
  toast('Exploration libre : les dix vallées, les dojos et les secrets sont ouverts.', 'place');
  showHelp('<b>Mode exploration</b> · toute la carte est ouverte, sans obligation de quête.<br><b>ZQSD</b> se déplacer · <b>Maj</b> courir · <b>E</b> parler/agir · <b>T</b> discuter librement<br><b>Espace</b> sauter/esquiver · <b>Clic gauche / droit</b> attaquer · <b>F</b> garde<br><b>Tab</b> verrouiller · <b>M</b> carte · <b>J</b> journal · <b>I</b> inventaire · <b>Échap</b> pause', 34);
}
function training() {
  if (!gameReady()) return;
  audioInit(); resetGame(); G.training = true; G.pl.special = true; G.pl.ult = true; G.pl.en = 100; G.pl.skills = { quatrieme: true };
  const D = W.dojo; G.pl.pos.set(0, D.y, D.cz + 6); G.pl.yaw = Math.PI; enterPlay(); music('dojo');
  showHelp('<b>Mode entraînement</b> · rien n\'est sauvegardé<br>Makiwara à gauche · <b>T</b> appeler un partenaire · <b>Échap</b> menu<br>Toutes les techniques sont débloquées ici.', 30);
}

/* ---------- menus ---------- */
document.getElementById('menu').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; audioInit(); music('menu'); S.ui(); menuAction(b.dataset.a); });
document.getElementById('menu').addEventListener('mouseover', (e) => { const b = e.target.closest('button'); if (b && !b.disabled && b !== UI.hover) { UI.hover = b; S.ui(); } });
function menuAction(a) {
  if (a === 'new') { if (hasSave()) openPanel('confirmNew'); else newGame(); }
  if (a === 'continue') continueGame();
  if (a === 'worlds') openPanel('worlds'); if (a === 'perso') openPanel('perso'); if (a === 'settings') openPanel('settings'); if (a === 'credits') openPanel('credits');
  if (a === 'free') freeGame();
  if (a === 'training') training();
  if (a === 'account') openAccount();
}
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-b],[data-g],[data-p],[data-track],[data-use],[data-skill],[data-char],[data-posture],[data-duel],[data-cine],[data-forge-install],[data-forge-remove],[data-deco],[data-deco-clear]'); if (!t) return; S.ui();
  if (t.dataset.b === 'logout') { signOut(); return; }
  if (t.dataset.b) { if (t.dataset.b === 'title') closePanel(); else if (t.dataset.b === 'newgo') newGame(); else if (t.dataset.b === 'pause') { closePanel(); } return; }
  if (t.dataset.p) return pauseAction(t.dataset.p);
  /* Revoir une scène de la galerie des souvenirs : le drapeau du passage
     n'est pas retouché, la scène se joue depuis l'état réel de la partie. */
  if (t.dataset.cine) {
    const id = t.dataset.cine;
    if (!ST.flags['cine_vue_' + id]) { toast("Cette scène n'a pas encore été vécue."); return; }
    if (G.training) { toast('Les scènes ne se rejouent pas en entraînement.'); return; }
    pauseClose();
    if (!playCinematic(id, { onEnd: () => save(true) })) pauseOpen('souvenirs');
    return;
  }
  if (t.dataset.deco) { const [slot, id] = t.dataset.deco.split(':'); placeDeco(+slot, id); pauseTab('maison'); return; }
  if (t.dataset.decoClear) { clearDeco(+t.dataset.decoClear); pauseTab('maison'); return; }
  if (t.dataset.forgeInstall) { if (forgeInstall(t.dataset.forgeInstall)) save(true); pauseTab('forge'); return; }
  if (t.dataset.forgeRemove !== undefined) { if (forgeRemove(+t.dataset.forgeRemove)) save(true); pauseTab('forge'); return; }
  if (t.dataset.posture) { setPosture(t.dataset.posture); pauseTab('postures'); return; }
  if (t.dataset.duel !== undefined) { if (startDuel(+t.dataset.duel)) pauseClose(); else pauseTab('duels'); return; }
  if (t.dataset.track) { ST.track = t.dataset.track; pauseTab('journal'); return; }
  if (t.dataset.use) { useItem(t.dataset.use); pauseTab('inv'); return; }
  if (t.dataset.char) {
    const id = t.dataset.char;
    if (!ST.chars[id]) return toast('Ce combattant se débloque dans l\'histoire.');
    setCharacter(id); save(true);
    /* Première fois qu'on prend ce combattant en main : son entrée, en scène. */
    if (G.mode === 'pause' && !ST.flags['cine_vue_' + id]) {
      pauseClose();
      if (playCineOnce(id)) return;
      pauseOpen('look'); return;
    }
    if (UI.pauseTab === 'look') pauseTab('look'); else openPanel('perso', document.getElementById('pbox').dataset.ctx || 'title');
    return;
  }
  if (t.dataset.skill) { buySkill(t.dataset.skill); pauseTab('skills'); return; }
  if (t.dataset.g) option(t.dataset.g, t.dataset.v, t);
});
document.addEventListener('input', (e) => {
  const r = e.target.dataset?.r; if (!r) return; const v = parseFloat(e.target.value);
  if (r === 'res') { G.settings.res = v; resize(); } else if (r === 'sens') G.settings.sens = v;
  else if (r === 'fov') G.settings.fov = v;
  else if (r === 'sharp') { G.settings.sharpness = v; applyGrade(); } else { A.vol[r] = v; applyVolumes(); }
  saveSettings();
});
function option(g, v, el) {
  const pl = G.pl, lk = Object.assign({}, pl.look);
  if (['outfit', 'hair', 'skin', 'scarf', 'band', 'kasa', 'mask'].includes(g)) {
    if (el.classList.contains('lock')) return toast('Tenue verrouillée : elle se débloque dans l\'histoire.');
    lk[g] = g === 'skin' ? +v : (['scarf', 'band', 'kasa', 'mask'].includes(g) ? v === '1' : v); setLook(lk); G.savedLook = pl.look; saveSettings();
  }
  else if (g === 'quality') { G.settings.quality = v; saveSettings(); toast('Qualité « ' + v + ' » enregistrée : elle s\'applique entièrement au prochain lancement.'); }
  else if (g === 'contrast') { G.settings.contrast = v; applyGrade(); saveSettings(); toast(v === 'fort' ? 'Contraste fort activé.' : 'Contraste normal.'); }
  else if (g === 'fps') G.settings.fpsCap = +v; else if (g === 'inv') G.settings.invertY = v === '1'; else if (g === 'sub') G.settings.sub = v === '1'; else if (g === 'hud') G.settings.hud = v === '1';
  else if (g === 'autocine') { G.settings.autoCine = v === '1'; toast(v === '1' ? 'Les habitants engagent la conversation seuls.' : 'Les scènes automatiques sont désactivées.'); }
  else if (g === 'cinefreq') G.settings.cineFreq = +v;
  else if (g === 'guardian') { G.settings.guardian = v === '1'; toast(v === '1' ? 'Gardien temps réel activé.' : 'Gardien temps réel désactivé.'); }
  else if (g === 'code') { if (v === 'gen') document.getElementById('savecode').value = exportCode(); else { const d = importCode(document.getElementById('importcode').value); toast(d ? 'Partie importée : choisis Continuer.' : 'Code invalide.'); refreshMenu(hasSave()); } return; }
  saveSettings();
  const box = document.getElementById('pbox'); if (UI.panel) openPanel(box.dataset.kind, box.dataset.ctx); else if (UI.pauseTab) pauseTab(UI.pauseTab);
}
function pauseAction(p) {
  if (p === 'resume') return pauseClose();
  if (p === 'save') { if (G.training) toast('Rien n\'est sauvegardé en mode entraînement.'); else save(); return; }
  if (p === 'quit') { if (!G.training) save(true); pauseClose(); clearEnemies(); cine(false); G.camOverride = null; titleSetup(); showTitle(true); refreshMenu(hasSave()); music('menu'); return; }
  pauseTab(p);
}

/* ---------- événements du jeu ---------- */
G.on('pause', () => { if (G.mode === 'play' && !UI.loreOpen) pauseOpen('journal'); });
G.on('cut', (on) => { cine(on); if (!on) subs(''); });
G.on('lore', (L) => lore(L));
G.on('defeat', () => { fade(true, '敗', 'Tu t\'effondres… tu reprends conscience au dernier lieu de repos.'); G.mode = 'cutscene'; });
G.on('respawn', () => { fade(false); G.mode = 'play'; G.camOverride = null; });
G.on('ending', ({ seals }) => {
  /* la tenue d'enfance de Daichi s'ouvre à la fin du jeu */
  ST.unlocks.daichi = true;
  const done = Object.values(ST.quests).filter(q => q.done).length;
  document.getElementById('ends').textContent = 'Kage a posé sa lame. Les dix dojos se souviennent de ton nom, et le Null n\'est plus qu\'un récit que l\'on se transmet.';
  document.getElementById('endst').innerHTML = `<span><b>${seals} / 10</b>sceaux</span><span><b>${done}</b>quêtes accomplies</span><span><b>${G.pl.level}</b>niveau</span><span><b>${G.pl.ryo}</b>ryo</span>`;
  document.getElementById('ending').classList.remove('hide');
  G.mode = 'pause'; if (document.pointerLockElement) document.exitPointerLock(); save(true);
});
document.getElementById('endbtn').addEventListener('click', () => {
  document.getElementById('ending').classList.add('hide'); titleSetup(); showTitle(true); refreshMenu(hasSave()); music('menu');
});
G.on('ultimate', () => { canvas.classList.add('bw'); setTimeout(() => canvas.classList.remove('bw'), 1700); });
G.on('chapterEnd', () => { toast('Chapitre 1 terminé · les neuf autres dojos sont ouverts', 'gold'); });
G.on('region', (reg) => { toast(reg.kanji + '  ·  ' + reg.name, 'place'); });
G.on('seal', ({ reg, count }) => { const seal = (reg.chapter && reg.chapter.seal) || 'Vent'; toast('Sceau du ' + seal + '  ·  ' + count + ' / 10', 'gold'); });
G.on('rest', (o) => {
  const go = (h) => () => { fade(true, '休', 'Le temps passe…'); G.mode = 'cutscene'; setTimeout(() => { W.time = h; G.pl.hp = G.pl.hpMax; G.pl.en = Math.max(G.pl.en, 50); fade(false); G.mode = 'play'; save(true); }, 1600); };
  dialog([{ who: 'Repos', text: 'Te reposer un moment ? Le temps avancera et tu récupéreras toutes tes forces.' }], [{ t: 'Jusqu\'à l\'aube (6 h)', f: go(6) }, { t: 'Jusqu\'à midi', f: go(12) }, { t: 'Jusqu\'au soir (18 h 30)', f: go(18.5) }, { t: 'Jusqu\'à la nuit (22 h)', f: go(22) }, { t: 'Annuler', f: null }]);
});

/* ---------- boucle ---------- */
let last = 0, acc = 0, fpsAcc = 0, fpsN = 0, lowT = 0, musicT = 0, musicWant = null;
/* Onglet en arrière-plan : le temps ne saute pas (dt est borné dans la boucle),
   la musique se met en veille et reprend au retour. La partie est écrite avant
   de quitter la page, pour qu'un rechargement ne perde pas la dernière minute. */
document.addEventListener('visibilitychange', () => {
  const hidden = document.visibilityState === 'hidden';
  for (const e of A.els) {
    if (!e) continue;
    if (hidden) { if (!e.paused) { e._hiddenPause = true; e.pause(); } }
    else if (e._hiddenPause) { e._hiddenPause = false; e.play().catch(() => {}); }
  }
  if (A.ctx) { if (hidden) A.ctx.suspend(); else A.ctx.resume(); }
  if (hidden) cloudFlush();
  if (!hidden) last = performance.now();
});
addEventListener('pagehide', () => { if (G.pl) save(true); cloudFlush(); });
function loop(now) {
  requestAnimationFrame(loop); G.frame = (G.frame || 0) + 1;
  const cap = G.settings.fpsCap; if (cap && now - last < 1000 / cap - 1) return;
  let rdt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
  fpsAcc += rdt; fpsN++; if (fpsAcc > 2) { const fps = fpsN / fpsAcc; G.fps = fps; fpsAcc = 0; fpsN = 0;
    /* La fluidité ne se paie plus en netteté : on allège les effets, jamais
       la résolution (c'est elle qui donnait l'image floue et les bandes). */
    /* Allègement progressif, quelle que soit la qualité : le bloom d'abord
       (qualité Haute seule), puis la fréquence de la carte d'ombre. Avant, une
       machine lente en Basse ou Moyenne ne recevait aucun secours. */
    if (fps < 42 && G.mode !== 'title') { lowT++; if (lowT >= 2) { lowT = 0;
      if (bloom && bloom.enabled) { bloom.enabled = false; if (!G.autoResToast) { G.autoResToast = true; toast('Bloom allégé pour garder le jeu fluide.', 'warn'); } }
      else if ((Q.shadowEvery || 1) < 8) { Q.shadowEvery = (Q.shadowEvery || 1) * 2; toast('Ombres allégées pour garder le jeu fluide.', 'warn'); }
    } }
  }
  const pl = G.pl;
  if (G.mode === 'title') { if (G.showcase) showcaseCamera(rdt); else titleCam(rdt); W.time = 6.35 + Math.sin(now * 0.00005) * 0.05; }
  else if (G.mode === 'play') W.time = (W.time + rdt / 60) % 24;
  if (renderer.shadowMap.enabled && (!Q.shadowEvery || G.frame % Q.shadowEvery === 0)) renderer.shadowMap.needsUpdate = true;
  const T0 = performance.now();
  /* Une scène jouable prend tout l'écran : le monde est figé, la timeline
     est la seule à avancer, et c'est le plateau qui est rendu. */
  const cineOn = cineIsActive();
  if (cineOn) updateCinematic(rdt);
  if (!cineOn && G.mode !== 'pause') {
    gameUpdate(rdt); animalsUpdate(rdt); updateMaterials(rdt);
    updateSeasons(); updateViewpoints(rdt); updateKite(rdt); updateJobs(rdt); updateCampfire(rdt);
    if (G.mode === 'play' || G.mode === 'dialog') storyUpdate(rdt);
    /* première arrivée dans une vallée : une vraie scène, pas un simple texte de quête */
    if (G.mode === 'play' && G.region && !G.training && !ST.flags.freeRoam) regionArrival(G.region);
    const shot = cutUpdate(rdt); if (shot) { subs(shot.sub); if (shot.title) card('', shot.sub); else card(null); }
    dialogUpdate(rdt); dialogDraw();
  }
  const T1 = performance.now();
  /* commandes hors combat */
  let inter = null;
  if (UI.loreOpen) { if (tap('KeyE') || tap('Escape') || tap('LMB')) loreClose(); }
  else if (G.mode === 'play') {
    inter = findInteract();
    if (tap('KeyE') && inter) { interact(inter); S.ui(); }
    if (!G.training && tap('KeyT')) {
      let near = null, nd = 3.4;
      for (const n of G.npcs) if (n.talkable && n.actor.root.visible && !n.duel) { const d = Math.hypot(n.pos.x - pl.pos.x, n.pos.z - pl.pos.z); if (d < nd) { nd = d; near = n; } }
      if (near) { freeTalk(near); S.ui(); } else toast('Approche un habitant pour discuter librement.');
    }
    if (tap('KeyM')) pauseOpen('map'); if (tap('KeyJ')) pauseOpen('journal'); if (tap('KeyI')) pauseOpen('inv'); if (tap('KeyK')) pauseOpen('skills');
    if (tap('Escape') && !G.locked) pauseOpen('journal');
    if (tap('Digit1')) { if (!useItem('onigiri')) toast('Plus d\'onigiri.'); } if (tap('Digit2')) { if (!useItem('the')) toast('Plus de thé.'); }
    if (tap('KeyH')) { G.settings.hud = !G.settings.hud; }
    if (G.training && tap('KeyT')) { if (!G.enemies.some(e => e.tag === 'spar' && !e.dead)) { const D = W.dojo; const e = spawnEnemy('sparring', 2, D.cz - 3, { tag: 'spar', aggro: true }); e.actor.sheathe(false); toast('Un partenaire entre sur le tatami.'); } }
  } else if (G.mode === 'dialog') {
    if (tap('Escape')) closeDialog();
    else if (tap('KeyE') || tap('Space') || tap('Enter') || tap('LMB')) dialogNext();
    for (let i = 1; i <= 9; i++) if (tap('Digit' + i)) dialogNext(i - 1);
  } else if (G.mode === 'pause') { if (tap('Escape')) pauseClose(); }
  else if (G.mode === 'title') { if (G.showcase && tap('Escape')) endShowcase(); else if (tap('Escape') && UI.panel) closePanel(); }
  /* monde */
  const camPos = camera.position;
  const env = updateWorld(rdt, camPos, scene, renderer, G.mode === 'title' ? camPos : pl.pos, Q, G.inDojo);
  syncEnvironment();
  if (W.rayMat) W.rayMat.opacity = env.day * Math.max(0, env.sd.y) * 0.12 * (1 - W.weather.cloud * 0.7);
  if (env.flash > 0.9 && performance.now() - (G.lastThunder || 0) > 1600) { G.lastThunder = performance.now(); S.thunder(); }
  const T2 = performance.now();
  /* son */
  if (A.on && !cineOn) {
    const rv = polyDist(RIVER, camPos.x, camPos.z);
    ambience(rdt, { wind: W.wind, alt: Math.max(0, camPos.y - 5), waterD: rv.d, rain: W.weather.rain, townD: Math.hypot(camPos.x, camPos.z), day: env.day, fallD: Math.hypot(camPos.x + 112, camPos.z + 104), indoor: G.inDojo });
    let want = 'jour';
    if (G.mode === 'title') want = 'menu';
    else if (G.enemies.some(e => !e.dead && e.aggro && e.nonLethal && e.pos.distanceTo(pl.pos) < 45)) want = 'duel';
    else if (G.enemies.some(e => !e.dead && e.aggro && !e.nonLethal && e.pos.distanceTo(pl.pos) < 25)) want = 'combat';
    else if (G.inDojo) want = 'dojo';
    else {
      /* Le cycle du jour donne le ton. Une vallée ne reprend la main que si sa
         musique dit autre chose que l'heure (akai : duel, raiden : combat).
         Avant, la zone passait toujours en premier : aube, jour, crépuscule et
         nuit ne s'entendaient jamais, et la branche du sanctuaire était morte. */
      const rk = G.region && MUSIC_BY_REGION[G.region.id];
      if (rk === 'duel' || rk === 'combat') want = rk;
      else if (Math.hypot(pl.pos.x - W.shrine.x, pl.pos.z - W.shrine.z) < 30) want = 'sanctuaire';
      else { const h = W.time; want = h < 5 || h >= 20 ? 'nuit' : h < 8.5 ? 'aube' : h < 17 ? 'jour' : 'crepuscule'; }
    }
    if (want !== musicWant) { musicWant = want; musicT = want === 'combat' || want === 'duel' || want === 'menu' ? 0.2 : 3; }
    musicT -= rdt; if (musicT <= 0 && A.track !== musicWant) { music(musicWant); setTrack(TRACK_NAMES[musicWant]); }
  }
  hudUpdate(rdt, inter);
  guardian(rdt);
  /* rendu */
  const T3 = performance.now();
  if (cineOn && cinematicStage.scene) { renderer.render(cinematicStage.scene, cinematicStage.camera); }
  /* En pause, la scène est figée : on ne redessine rien, le GPU respire et la
     machine ne chauffe plus pendant qu'on lit un menu. */
  else if (G.mode === 'pause') { /* image figée */ }
  else if (!(qp.get('nr') && G.frame % 40)) { if (composer) composer.render(); else renderer.render(scene, camera); }
  G.prof = { jeu: Math.round(T1 - T0), monde: Math.round(T2 - T1), hud: Math.round(T3 - T2), rendu: Math.round(performance.now() - T3) };
}

/* points d'entrée pour les tests automatisés */
window.KAGE = { G, W, ST, QUESTS, REGIONS, CHARS, newGame, continueGame, freeGame, training, save,
  cinema: { cin101, cin102, cin103, cin104, cin105, cin106 }, chapter1Opening,
  cine3d: { play: playCinematic, once: playCineOnce, active: cineIsActive, stage: cinematicStage,
    update: (dt = 0.05, n = 1) => { for (let i = 0; i < n; i++) updateCinematic(dt); return cinematicStage.active; } },
  relations: { addTrust, trustLevel, getRelations }, campfire: { open: CAMPFIRE.open, pos: CAMPFIRE.pos },
  /* avancement manuel pour les vérifications automatiques (la boucle est
     suspendue quand l'onglet passe en arrière-plan) */
  stepCut: (dt = 0.05, n = 1) => { for (let i = 0; i < n && ST.cut; i++) cutUpdate(dt); return ST.cut ? ST.cut.i : -1; },
  stepStory: (dt = 0.05, n = 1) => { for (let i = 0; i < n; i++) storyUpdate(dt); }, startQuest, spawnEnemy, setCharacter, freeTalk, talkTo: (id) => { const n = G.npcs.find(x => x.def && x.def.id === id); if (!n) return false; talk(n); return true; }, closeDialog, dialogNext, showcase: startShowcase, endShowcase, setTime: (h) => { W.time = h; }, weather: (k) => { W.weather.target = k; W.weather.t = 0; }, teleport: (id) => { const r = REGIONS.find(x => x.id === id); if (r) { G.pl.pos.set(r.gatePos.x, groundAt(r.gatePos.x, r.gatePos.z, 99).h, r.gatePos.z); G.pl.vel.set(0, 0, 0); } }, menuAction, pauseAction, option, info: () => ({ mode: G.mode, fps: G.fps, pos: G.pl && [G.pl.pos.x.toFixed(1), G.pl.pos.y.toFixed(1), G.pl.pos.z.toFixed(1)], hp: G.pl && G.pl.hp, oxygen: G.pl && G.pl.oxygen, region: G.region && G.region.id, seals: sealsCount(ST.seals), quest: ST.quests.main1, enemies: G.enemies.length, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, autoRes: G.autoRes, fixes: G.guardianFixes || 0, showcase: !!G.showcase }) };
boot();

/* ---------- compte en ligne ---------- */
G.on('snapshot', (snap) => cloudSave(snap));
function accountHTML() {
  if (!CLOUD.ready) return `<h2>Compte</h2><div class="h2sub">Connexion par adresse e-mail</div><p style="color:var(--paper2);line-height:1.8">${CLOUD.error || 'La connexion n\'est pas encore activée sur cette version du jeu. Ta partie est gardée sur cet appareil.'}</p><button class="back" data-b="title">Retour</button>`;
  if (CLOUD.user) return `<h2>Compte</h2><div class="h2sub">Connecté : ${CLOUD.user.email.replace(/[<>&]/g, '')}</div><p style="color:var(--paper2);line-height:1.8">Ta partie est sauvegardée en ligne à chaque sauvegarde. Connecte-toi avec la même adresse sur un autre appareil pour la retrouver.${CLOUD.last ? '<br>Dernier envoi : ' + new Date(CLOUD.last).toLocaleTimeString('fr-FR') : ''}${CLOUD.error ? '<br>' + CLOUD.error : ''}</p><div style="display:flex;gap:10px;margin-top:20px"><button class="back" data-b="logout">Se déconnecter</button><button class="back" data-b="title">Retour</button></div>`;
  return `<h2>Compte</h2><div class="h2sub">Connexion par adresse e-mail · sans mot de passe</div><p style="color:var(--paper2);line-height:1.8">Saisis ton adresse : tu reçois un lien de connexion. Ta partie sera ensuite sauvegardée en ligne et tu la retrouveras sur n'importe quel appareil.</p>
    <form id="loginf" style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap"><input id="loginm" type="email" required placeholder="ton@adresse.fr" autocomplete="email" style="flex:1;min-width:220px;font:inherit;font-size:16px;padding:10px 14px;border-radius:24px;border:1px solid var(--line);background:#0e0e10;color:var(--paper)"><button class="back" style="margin:0" type="submit">Recevoir le lien</button></form><p id="loginr" style="margin-top:14px;color:var(--gold);font-size:14px"></p><button class="back" data-b="title">Retour</button>`;
}
function openAccount() { openPanel('credits'); const b = document.getElementById('pbox'); b.dataset.kind = 'account'; b.innerHTML = accountHTML();
  const f = document.getElementById('loginf'); if (f) f.addEventListener('submit', async (e) => { e.preventDefault(); const m = document.getElementById('loginm').value.trim(), r = document.getElementById('loginr'); r.textContent = 'Envoi…'; const res = await signIn(m); r.textContent = res.error ? 'Erreur : ' + res.error : 'Lien envoyé à ' + m + '. Ouvre-le sur cet appareil pour te connecter.'; }); }
onCloud(async () => {
  const btn = document.querySelector('#menu [data-a=account]'); if (btn) btn.textContent = CLOUD.user ? 'Compte · connecté' : 'Compte';
  if (CLOUD.user) { const d = await cloudLoad(); const loc = readLocal(); if (d && (!loc || (d.t || 0) > (loc.t || 0))) { putSave(d); toast('Partie en ligne récupérée.'); } refreshMenu(hasSave()); }
  if (document.getElementById('pbox')?.dataset.kind === 'account') openAccount();
});
cloudInit();
