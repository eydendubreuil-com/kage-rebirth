# Personnages 3D — mode d'emploi

Tu n'as **rien à cliquer**, rien à recadrer, rien à télécharger ailleurs. Tu déposes le fichier de Hi3D, je fais le reste.

---

## 1. Ce que tu fais (2 minutes par personnage)

1. Tu envoies **la planche entière** (face + profil + dos) à Hi3D, comme d'habitude.
2. Tu télécharges le **.glb**.
3. Tu le déposes dans le dossier **`assets/models/`**, nommé simplement : `sora.glb`, `akika.glb`, `rei.glb`…

C'est tout. Pas besoin de compte Mixamo, pas besoin de choisir une animation, pas besoin de découper l'image.

---

## 2. Ce que je fais avec ce fichier

| Étape | Ce qui se passe | Résultat |
|---|---|---|
| 1 | Je découpe la **figure de face** parmi les 3 de la planche | la bonne silhouette |
| 2 | Je la redresse à **1,80 m**, pieds au sol, centrée, face vers l'avant | échelle du jeu |
| 3 | Je **mesure** le personnage (épaules, coudes, poignets, genoux, chevilles) et je place le squelette dessus | 26 os : corps, 2 os de manche, 4 os de jupe |
| 4 | Je calcule les **poids de peau le long de la surface du maillage**, pas dans l'espace | la main ne peut plus tirer la jupe |
| 5 | Je sépare les **vêtements** : le hakama suit le bassin, les manches suivent le bras supérieur | le tissu ne s'écrase plus quand le coude plie |
| 6 | Je fabrique **4 animations** : `Idle` (respiration), `Walk`, `Run`, `Slash` (coup de sabre) | il respire, marche, court, attaque |
| 7 | Je compresse le tout | **~730 Ko** par personnage au lieu de 46 Mo |

Sortie finale : `assets/models/<nom>-anim.min.glb` — un seul fichier, avec la texture, le squelette et les 4 animations.

Le squelette est **identique pour les 19 personnages** : une animation réglée une fois marche pour tous, et je peux en ajouter d'autres plus tard (garde, coup reçu, mort…) sans refaire les modèles.

---

## 3. Comment tu vérifies (sans rien installer)

Avec le serveur local du projet :

```
http://127.0.0.1:8000/tools/model-viewer.html?m=sora-anim&anim=walk
```

- `m=` le nom du fichier (`sora-anim`, `akika-anim`…)
- `anim=` l'animation de départ : `idle`, `walk`, `run`, `slash`
- touches **1 à 4** pour changer d'animation, souris pour tourner autour, molette pour zoomer.

Il y a aussi une **planche de contrôle** par personnage dans `tools/rig-check/` : 6 images (idle, marche avant/arrière, course, début et fin du coup de sabre). C'est comme ça que je vérifie que rien ne se déforme avant de te livrer.

---

## 4. La commande (pour moi, si tu veux la relancer)

```bash
bash tools/preparer-personnage.sh "assets/models/rei.glb" rei
```

Elle enchaîne : découpage → compression → squelette + animations → compression finale.
Blender est déjà installé dans `tools/blender/` (version portable, rien n'a été installé sur ton système).

---

## 5. Le ZIP « rig » : plus nécessaire, mais toujours là

`assets/models/export/<nom>-rig.zip` contient le personnage en **OBJ + MTL + JPG** : c'est le format qu'acceptent Mixamo et AccuRIG. Je le génère quand même à chaque fois, au cas où tu voudrais un jour tester un réglage à la main. **Tu n'en as pas besoin** : sans toi, le squelette et les animations sortent déjà du pipeline.

---

## 6. Où on en est

- Reçus et finis (rig v2) : **Sora**, **Akika** (`sora-anim.min.glb`, `akika-anim.min.glb`).
- Reste : **17 personnages**.
- Dès que tu déposes les GLB, je les passe tous dans la moulinette, je te donne le tableau des fichiers et je branche les modèles animés dans le jeu (déplacement, course, attaque, ombres, collisions) à la place des personnages procéduraux.
- Rien n'est supprimé : tes GLB originaux, tes figures et les ZIP restent dans `assets/models/`.

---

## 7. Les mots à connaître

- **GLB** : fichier 3D complet (forme + texture). C'est ce que sort Hi3D, et ce que je livre à la fin.
- **Mesh / maillage** : la forme, faite de triangles.
- **Rig / squelette** : les os invisibles à l'intérieur du personnage.
- **Poids de peau (skin weights)** : le lien entre chaque bout de surface et un os, pour que le bras plie sans trou.
- **Animation / clip** : un mouvement enregistré (idle, marche, course, attaque).
- **OBJ + MTL + JPG** : la même chose en trois fichiers séparés, format compris par Mixamo.

---

## 8. Ce qui a été corrigé dans la version 2 du rig

La v1 était fausse sur deux points, mesurés :

1. **Les poids étaient calculés par distance dans l'espace.** Comme les mains pendent juste à côté du hakama, les sommets de la jupe recevaient les os des bras : **55 513 influences de bras sur la jupe, jusqu'à 0,97 de poids**. D'où la jupe qui suivait les mains. En v2 les poids sont calculés **le long de la surface** du maillage : la main et la jupe ne sont pas connectées, donc plus aucun mélange. Contrôle automatique en fin de calcul : **0 influence de bras et 0 influence de jambe sur la jupe**.
2. **Les jambes pilotaient la jupe.** En v2 le hakama a ses **4 os dédiés** (avant, arrière, gauche, droite) : les jambes bougent à l'intérieur, le tissu suit le bassin. Les manches ont aussi leurs **2 os**, sinon le tissu s'écrase quand le coude plie.

Bugs corrigés au passage : le personnage regardait vers +Y (le rig supposait -Y, d'où des poses inversées), les pieds étaient classés comme « jupe », et les îlots de maillage (cheveux, fourreau, pans de tissu) devenaient rigides d'un seul os.

## 9. Ce qui reste imparfait (autant le dire)

- Les animations sont **générées par calcul**, pas capturées par un acteur : c'est propre et lisible, mais moins « vivant » qu'une capture de mouvement.
- Sur le **coup de sabre**, le pan de manche reste un tissu rigide : il accompagne le bras mais ne retombe pas comme du tissu simulé.
- Pas de **doigts** articulés, pas d'expressions de visage.
- Pas de **simulation de tissu** : le hakama suit le bassin, il ne flotte pas.

### Et l'IA ?

Le service retenu est **Uthana** (modèles de mouvement humain, API GraphQL documentée, rig automatique et retargeting inclus).

Pourquoi pas autre chose :

| Piste | Verdict |
|---|---|
| Kimodo (NVIDIA), HY-Motion (Tencent) — modèles locaux | **impossible** : 17 à 26 Go de VRAM NVIDIA, cette machine est un Snapdragon ARM sans GPU NVIDIA. |
| Mocapless | surtout spécialisé animaux ; on reste chez Uthana pour de l'humain. |
| Mixamo (Adobe) | qualité mais clics manuels : c'est ce que tu voulais éviter. |

## 10. La marche à suivre pour l'IA (Uthana)

**Ce que tu fais, une seule fois (5 minutes)**

1. Crée un compte sur `uthana.com/user/signup` — 5 $ de crédit offert, pas de carte demandée pour l'inscription.
2. Va dans `uthana.com/app/account` → **Billing** : ajoute des crédits (les crédits n'expirent pas, pas d'abonnement).
3. Dans le même espace compte, section **API key** : crée une clé et copie-la.
4. Ouvre le fichier **`.env`** à la racine du projet et colle la clé après `UTHANA_API_KEY=` — ce fichier est ignoré par git, la clé ne sort jamais du projet. Ne me l'envoie pas par message.

**Ce que je fais ensuite, pour chaque personnage**

1. j'envoie `<nom>-figure.glb` à l'auto-rig (0,15 $) ;
2. je génère 4 clips par phrase : « a person standing idle, breathing », « a person walking forward », « a person running forward », « a person swinging a katana in a diagonal slash » ;
3. je télécharge chaque clip en GLB à 30 images/seconde ;
4. `tools/fusionner-clips.py` les réunit en un seul fichier (outil écrit et testé) ;
5. je compresse et je livre `assets/models/<nom>-anim.min.glb`, comme aujourd'hui.

**Ce que ça coûte**

| Poste | Tarif | Pour les 19 personnages |
|---|---|---|
| Auto-rig | 0,15 $ / personnage | 2,85 $ |
| Text-to-motion 2.0, 4 clips de 4 s | 0,03 $ / s | ≈ 9 $ |
| Text-to-motion 3.0 (même découpage) | 0,10 $ / s | ≈ 30 $ |

Je commence par **un seul personnage en modèle 2.0** pour que tu valides le rendu avant d'engager le reste.

En attendant, la v2 du rig local reste valable, gratuite, et marche déjà sur les 19.
