/* KAGE: REBIRTH — couche de mouvement.
 *
 * Ne remplace rien : lit un profil (data/movementProfiles.js) et fournit des
 * modificateurs que Actor.animate applique à ses propres poses. Un seul objet
 * par personnage, aucun tableau alloué par frame.
 *
 * Ce que la couche calcule :
 *   - cadence   multiplicateur du cycle de jambes existant
 *   - bob       impulsions verticales du bassin à chaque appui
 *   - stepped   vrai pendant la frame où un pied se pose (poussière, secousse)
 *   - glide     flottement des profils qui glissent
 *   - retime    remise à l'heure des coups (anticipation / frappe / récupération)
 */
import { clamp, damp } from './util.js?v=20261221';
import { DEFAULTS, PROFILES } from './data/movementProfiles.js?v=20261221';

function merge(base, over) {
  const out = {};
  for (const k in base) {
    const b = base[k], o = over ? over[k] : undefined;
    if (b && typeof b === 'object') out[k] = merge(b, o);
    else out[k] = o === undefined ? b : o;
  }
  if (over) for (const k in over) if (!(k in out)) out[k] = over[k];
  return out;
}

const CACHE = new Map();

/* Profil complet d'un personnage, valeurs par défaut incluses. */
export function profileOf(id) {
  const key = id || '';
  if (!CACHE.has(key)) CACHE.set(key, merge(DEFAULTS, PROFILES[key]));
  return CACHE.get(key);
}

/* Remise à l'heure d'un coup : u va de 0 à 1 sur la durée réelle du mouvement.
 * On étire l'anticipation et la récupération, on resserre la frappe. Le retour
 * vaut 0..1 dans le temps de la pose ; à 1,1,1 c'est l'identité. */
export function retime(u, a) {
  const W = 0.45, S = 0.3, R = 0.25;
  const v1 = W / (a.windup || 1), v2 = S / (a.strike || 1), v3 = R / (a.recover || 1);
  const total = v1 + v2 + v3;
  const t = u * total;
  if (t < v1) return (t / v1) * W;
  if (t < v1 + v2) return W + ((t - v1) / v2) * S;
  return W + S + ((t - v1 - v2) / v3) * R;
}

export class Movement {
  constructor(id) {
    this.id = id;
    this.p = profileOf(id);
    this.t = 0;
    this.phase = 0;
    this.bob = 0;
    this.stepped = false; this.stepPower = 0;
    this.glide = 0;
    this._half = 0;
  }

  /* dt en secondes, st l'état de jeu, ph la phase de marche du personnage. */
  update(dt, st, ph) {
    const p = this.p;
    this.t += dt; this.phase = ph; this.stepped = false;

    const speed = st.speed || 0;
    const moving = speed > 0.12 && !st.air && !st.special;
    const half = Math.floor(ph / Math.PI);

    if (moving) {
      if (half !== this._half) {
        this._half = half;
        /* Un appui : impulsion vers le bas, proportionnelle au poids et à
           l'allure. Le rebond est ensuite ramené par un ressort. */
        const k = Math.min(1.7, 0.35 + speed / 4.2);
        this.stepped = true;
        this.stepPower = k * p.weight.impact;
        /* enfoncement immédiat du bassin, puis retour amorti (indépendant du
           framerate, contrairement à un ressort intégré pas à pas) */
        this.bob = clamp(this.bob - 0.02 * this.stepPower, -0.14, 0.02);
      }
    } else this._half = half;

    this.bob = damp(this.bob, 0, 11, dt);

    /* Glisse : flottement lent, désynchronisé de la foulée. */
    this.glide = p.gait.glide ? Math.sin(this.t * 1.7 + ph * 0.35) * 0.014 * p.gait.glide : 0;
    return this;
  }

  /* Secousse de caméra demandée par un appui (0 si le profil est silencieux). */
  stepShake() { return this.p.shake.step * Math.min(1.5, this.stepPower + 0.25); }

  /* Intensité de poussière à l'appui. */
  stepDust() { return this.p.fx.dust * Math.min(1.5, this.stepPower + 0.3); }
}
