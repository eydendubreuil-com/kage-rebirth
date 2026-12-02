/* KAGE: REBIRTH — plateau des cinématiques jouables.
 *
 * Le moteur (cinematics.js) ne connaît que sa timeline. Cette scène lui donne
 * un décor fermé — sol, torii, deux lanternes, une lumière — pour que les
 * dix-neuf scènes s'ouvrent en jeu sans dépendre de la vallée ni de la caméra
 * du joueur. Le rendu se fait avec le renderer du jeu : aucun second contexte
 * WebGL, aucun écran noir à charger.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Cinema } from './cinematics.js?v=20261221';
import { CINEMATICS, READY } from './data/cinematics.js?v=20261221';
import { G } from './game.js?v=20261221';

export const cinematicStage = {
  scene: null, camera: null, cinema: null, ui: null,
  active: false, id: null, ground: null, key: null, rim: null, lanterns: [],
};

function box(scene, w, h, d, x, y, z, col, rotY = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 }));
  m.position.set(x, y, z); m.rotation.y = rotY; m.castShadow = true; m.receiveShadow = true;
  scene.add(m); return m;
}

function build(renderer, ui) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0e1218');
  scene.fog = new THREE.Fog('#0e1218', 14, 48);

  const pmrem = new THREE.PMREMGenerator(renderer);
  /* 0,03 : au-delà, le flou du PMREM demande plus d'échantillons que le
     maximum autorisé et Three.js écrit un avertissement à chaque montage. */
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.05, 120);
  scene.add(camera);

  const ground = new THREE.Mesh(new THREE.CircleGeometry(26, 72), new THREE.MeshStandardMaterial({ color: '#2a2724', roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  /* torii au fond */
  const torii = new THREE.Group(); torii.position.set(0, 0, -9); scene.add(torii);
  for (const sx of [-3.1, 3.1]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 6.2, 12), new THREE.MeshStandardMaterial({ color: '#3a2320', roughness: 0.85 }));
    p.position.set(sx, 3.1, 0); p.castShadow = true; torii.add(p);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.42, 0.5), new THREE.MeshStandardMaterial({ color: '#3a2320', roughness: 0.85 }));
  beam.position.set(0, 6.15, 0); beam.castShadow = true; torii.add(beam);
  const beam2 = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.26, 0.4), new THREE.MeshStandardMaterial({ color: '#3a2320', roughness: 0.85 }));
  beam2.position.set(0, 5.3, 0); torii.add(beam2);

  /* deux lanternes de pierre */
  const lanterns = [];
  for (const sx of [-4.2, 4.2]) {
    const g = new THREE.Group(); g.position.set(sx, 0, -2.2); scene.add(g);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 1.0, 8), new THREE.MeshStandardMaterial({ color: '#3c3a34', roughness: 0.95 }));
    base.position.y = 0.5; base.castShadow = true; g.add(base);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.4, 0.42), new THREE.MeshStandardMaterial({ color: '#c9a765', emissive: '#c98f3a', emissiveIntensity: 1.6, roughness: 0.6 }));
    lamp.position.y = 1.18; g.add(lamp);
    const pl = new THREE.PointLight('#ffb861', 9, 14, 2); pl.position.set(sx, 1.2, -2.2); scene.add(pl);
    lanterns.push({ g, lamp, pl });
  }

  scene.add(new THREE.HemisphereLight('#b9c8dd', '#241a12', 0.55));
  const key = new THREE.DirectionalLight('#ffe6c2', 1.9);
  key.position.set(4, 7, 5); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -10; key.shadow.camera.right = 10; key.shadow.camera.top = 10; key.shadow.camera.bottom = -10;
  scene.add(key);
  const rim = new THREE.DirectionalLight('#9db6da', 1.6); rim.position.set(-5, 4, -6); scene.add(rim);

  Object.assign(cinematicStage, { scene, camera, ui, ground, key, rim, lanterns });
  cinematicStage.cinema = new Cinema({ scene, camera, ui });
  addEventListener('resize', () => {
    if (!cinematicStage.camera) return;
    cinematicStage.camera.aspect = innerWidth / innerHeight;
    cinematicStage.camera.updateProjectionMatrix();
  });
}

/* Ambiance de la scène, reprise de la page de test : 90 % achromatique,
   seule l'énergie du personnage colore la lumière. */
function setMood(id) {
  const st = cinematicStage;
  if (!st.scene) return;
  if (id === 'kuro') {
    st.scene.background.set('#0a0b0d'); st.scene.fog.color.set('#0a0b0d'); st.scene.fog.near = 8; st.scene.fog.far = 30;
    st.ground.material.color.set('#1e1b18'); st.key.intensity = 0.55; st.key.color.set('#c9d6e8'); st.rim.intensity = 1.9;
    for (const l of st.lanterns) { l.pl.intensity = 14; l.lamp.material.emissiveIntensity = 2.2; }
  } else if (id === 'kage' || id === 'tsuki' || id === 'wasureru') {
    st.scene.background.set('#07080a'); st.scene.fog.color.set('#07080a'); st.scene.fog.near = 7; st.scene.fog.far = 28;
    st.ground.material.color.set('#181614'); st.key.intensity = 0.8; st.key.color.set('#b9c4d8'); st.rim.intensity = 1.6;
    for (const l of st.lanterns) { l.pl.intensity = 6; l.lamp.material.emissiveIntensity = 1.2; }
  } else if (id === 'yuki') {
    st.scene.background.set('#121a20'); st.scene.fog.color.set('#121a20'); st.scene.fog.near = 10; st.scene.fog.far = 36;
    st.ground.material.color.set('#8f9aa0'); st.key.intensity = 1.5; st.key.color.set('#e6f1f7'); st.rim.intensity = 1.4;
    for (const l of st.lanterns) { l.pl.intensity = 4; l.lamp.material.emissiveIntensity = 0.8; }
  } else {
    st.scene.background.set('#0e1218'); st.scene.fog.color.set('#0e1218'); st.scene.fog.near = 14; st.scene.fog.far = 48;
    st.ground.material.color.set('#2a2724'); st.key.intensity = 2.4; st.key.color.set('#ffe8c0'); st.rim.intensity = 1.2;
    for (const l of st.lanterns) { l.pl.intensity = 3; l.lamp.material.emissiveIntensity = 0.7; }
  }
}

export function initCinematicStage(renderer, ui) {
  if (cinematicStage.scene) return true;
  if (!renderer || !ui) return false;
  try { build(renderer, ui); return true; }
  catch (e) { console.warn('[cinéma] plateau indisponible :', e); return false; }
}

/* Lance une scène. Le chargement du GLB se fait derrière le fondu au noir :
   la surcouche est déjà visible, le joueur ne voit pas le décor changer. */
export function playCinematic(id, { onEnd, music: track } = {}) {
  const st = cinematicStage;
  if (!st.cinema || st.active || !READY.includes(id) || !CINEMATICS[id]) return false;
  st.active = true; st.id = id;
  const prevMode = G.mode;
  G.mode = 'cinematic';
  if (document.pointerLockElement) document.exitPointerLock();
  setMood(id);
  st.ui.classList.add('on');

  const finish = (aborted) => {
    if (!st.active || st.id !== id) return;
    st.active = false; st.id = null;
    G.mode = prevMode === 'title' ? 'title' : 'play';
    /* On garde le carton de fin du moteur (titre sur fond noir) un instant,
       puis la surcouche s'efface et rend la main au jeu. */
    setTimeout(() => {
      if (st.active) return;
      st.ui.classList.remove('on');
      try { st.cinema.clear(); } catch (e) { /* déjà vidé */ }
    }, 900);
    onEnd?.(aborted);
  };

  st.cinema.load(id)
    .then(() => {
      if (!st.active || st.id !== id) return;
      st.cinema.play(id, { music: track || 'nuit', onEnd: finish });
    })
    .catch((err) => {
      console.warn('[cinéma] scène impossible :', err);
      finish(true);
    });
  return true;
}

export function updateCinematic(dt) {
  if (cinematicStage.active && cinematicStage.cinema) cinematicStage.cinema.update(dt);
}

export function cineIsActive() { return cinematicStage.active; }
