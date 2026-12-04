# 🦉 Le musée des réussites de l’Humanité

**Nuit de l’Info 2026 · équipe PyQt**

> Tu reviens de 2046. Tes souvenirs du futur s’effacent déjà… Heureusement, Minerve la chouette a tout sauvé dans un musée. Visite-le avant qu’il ne soit trop tard !

**Site en ligne : https://nuit-info-eight.vercel.app**

Le sujet national demandait un « musée des réussites de l’Humanité » entre 2006 et 2046. Nous avons construit un vrai musée classique à la française, **à visiter en 3D dans le navigateur** (ou en 2D, version accessible). On y trouve des peintures à l’huile, des bustes de marbre, des lustres en cristal, un jardin à la française et un observatoire sur le toit. **Les 5 défis partenaires sont intégrés au musée** : chacun a sa salle ou son personnage, et aussi sa propre page.

**À savoir**: ce site a été fait par une personne (Gaëlle PLAETEVOET). Une aide extérieure a donc été nécessaire pour porter ce projet à son résultat le plus complet. Veuillez apprécier les petits détails...

---

## Sommaire

1. [En un coup d’œil](#en-un-coup-dœil)
2. [Le musée 3D](#le-musée-3d)
3. [Les défis](#les-défis)
4. [Accessibilité, sobriété, vie privée](#accessibilité-sobriété-vie-privée)
5. [Technologies](#technologies)
6. [Architecture du code](#architecture-du-code)
7. [Performances](#performances)
8. [Installer, lancer, déployer](#installer-lancer-déployer)
9. [Faire évoluer le musée](#faire-évoluer-le-musée)
10. [Pour le jury](#pour-le-jury)

---

## En un coup d’œil

| Page | Ce qu’on y fait |
|---|---|
| `/` | Accueil : l’histoire, l’entrée du musée et les défis |
| `/musee` | **Le musée en 3D** : 9 salles sur 2 étages, un jardin et un toit-terrasse, avec 38 œuvres |
| `/visite` | Visite 2D accessible : les mêmes salles et œuvres en texte, avec lecture à voix haute |
| `/escape` | Escape game « les archives chiffrées » (aussi jouable dans la salle des archives) |
| `/traversee` | Traversée de la Manche en 35 minutes, avec ou sans réseau, et un quiz |
| `/detective` | L’inspecteur qui vérifie si tu es une IA (c’est le gardien du hall) |
| `/stats` | Statistiques de visite publiques, sans compte |
| `/mentions-legales`, `/confidentialite` | Pages légales, en français et en anglais |

Partout sur le site :
- **Minerve la chouette** guide le visiteur ;
- un bouton **FR / EN** change la langue ;
- un bouton **mode clair / sombre** change le thème.

---

## Le musée 3D

Tout est **généré par le code** : aucun modèle 3D, aucune image ni police n’est téléchargé. Les murs, tableaux, statues, lustres et personnages sont construits avec `Three.js` au chargement. Le site reste ainsi léger et fonctionne hors ligne.

### Le bâtiment

| Étage | Salles |
|---|---|
| Rez-de-chaussée | **Grand hall** (accueil, gardien-détective, colonne d’ascenseur vitrée, reliques de 2026) · **Galerie 2006–2016** · **Galerie 2016–2026** · **Salle des archives chiffrées** (escape game, bibliothèques) |
| 1er étage | **Rotonde** · **Galerie 2026–2036** · **Galerie 2036–2046** (souvenirs du futur, marqués ✦) · **Salle des voyages** (maquette du tunnel sous la Manche) |
| Dehors | **Jardin à la française** : parterres de broderie, tulipes, ifs taillés, orangers, statues et une grande fontaine |
| Toit | **Observatoire** : un télescope pour viser les constellations |

### Ce qui rend la visite vivante

- **Le ciel suit l’heure réelle.** Le soleil est calculé pour Bayonne avec les formules astronomiques de la NOAA. Aube, jour, coucher de soleil, puis nuit étoilée avec la lune : la lumière, le brouillard et les étoiles suivent l’heure de l’appareil, recalculée chaque minute.
- **Des peintures à l’huile.** Chaque réussite a sa propre scène peinte par le code, puis « passée à l’huile » : des milliers de coups de pinceau qui suivent les contours, un vernis ambré, du clair-obscur, la trame de la toile et des craquelures.
- **Des tableaux vivants.** Le tableau que l’on regarde s’anime doucement : étoiles qui scintillent, ondes gravitationnelles, bulles, oiseaux, aurore…
- **Des reliques de 2026 sous cloche**, vues depuis 2046 : smartphone, ordinateur avec un assistant IA, écouteurs sans fil, carte bancaire, clé USB, chargeur et ses câbles, clé de voiture à essence, mot de passe sur post-it. Chacune a un cartel écrit avec humour.
- **De vrais bustes à l’antique** en marbre : toge drapée, visage, boucles et couronne de laurier dorée.
- **Des murs de palais** : soie damassée, et de vraies moulures en relief 3D (plinthe, lambris à cadres, cimaise dorée, corniche).
- **Des lustres à pampilles** avec bougies qui vacillent et cristaux, et des parquets à bâtons rompus.
- **Une fontaine animée** dans le jardin : gerbe d’eau, jets en arc, ronds dans l’eau, dauphins en bronze, nénuphars et projecteurs.
- **Une maquette du tunnel sous la Manche**, en coupe :
  - côtes anglaise et française, mer qui ondule, ferry et voilier ;
  - coupe des roches traversées ;
  - trois tubes en verre où un Shuttle et un TGV font l’aller-retour.
- **Des visiteurs** qui clignent des yeux, s’assoient et se tournent vers toi pour te parler, et un gardien qui veut vérifier que tu n’es pas une IA.
- **Un ascenseur animé** : on l’appelle, les portes s’ouvrent, on choisit l’étage, la cabine monte, et « ding ».
- **Une visite guidée** qui passe d’œuvre en œuvre, avec lecture à voix haute en option.

### Commandes

| Ordinateur | Téléphone |
|---|---|
| Clic sur la vue pour regarder avec la souris (Échap pour libérer) | Glisser à gauche pour marcher |
| Z Q S D, W A S D ou les flèches pour marcher, Maj pour courir | Glisser à droite pour regarder |
| E, Entrée ou clic pour examiner une œuvre | Toucher une œuvre |

---

## Les défis

### 🇫🇷 Défi national : le musée des réussites de l’Humanité

- **Le musée :** 38 œuvres de 2006 à 2046, dont 11 « souvenirs du futur » imaginés et signalés par ✦.
- **Une visite à plusieurs niveaux :**
  - en 3D, avec visite libre, visite guidée et reliques à observer ;
  - en 2D, accessible ;
  - en jouant, avec l’escape game, le détective et le quiz.
- **Une histoire qui relie tout :** on revient de 2046, et Minerve a sauvé nos souvenirs avant qu’ils ne s’effacent.
- **Fichiers :** `src/lib/musee/`, `src/routes/musee/`, `src/routes/visite/`

### 🦉 CESI Arras : la mascotte

Minerve la chouette accompagne le visiteur sur toutes les pages.

- **Un curseur de présence**, à côté de la chouette, avec 4 niveaux : discrète, normale, bavarde et **mode Clippy**, très insistant, exprès. Le niveau choisi est mémorisé.
- **Des messages typés** (aide, alerte, réaction, conseil, bavardage), filtrés selon le niveau. Les alertes passent toujours.
- **Une relance en cas d’inactivité**, plus ou moins fréquente selon le niveau.
- **Un bouton « — »** réduit la chouette en petit bouton 🦉. Un bouton « Chut ! » la fait taire.
- **Accessible :**
  - réglable entièrement au clavier ;
  - aucun son nécessaire ;
  - respecte « réduire les animations » (`prefers-reduced-motion`).
- **Fichiers :** `src/lib/mascotte/`

### 🔐 IUT de Bayonne : RGPD et LCEN

- **Aucun traceur :** 0 cookie, 0 script tiers, 0 police externe. Rien n’est chargé depuis un autre domaine.
- **Mesure d’audience sobre :**
  - seule l’adresse de la page vue est envoyée à notre serveur ;
  - les compteurs sont regroupés par page et par jour, sans adresse IP ni identifiant ;
  - les signaux « Do Not Track » et « Global Privacy Control » sont respectés ;
  - un bouton « Ne pas me compter » se trouve sur la page de confidentialité ;
  - les données sont conservées **13 mois au plus**, puis effacées automatiquement (`EXPIREAT`).
- **Hébergement en Europe :** fonction serveur à Paris (Vercel, `cdg1`), base Upstash Redis à Francfort.
- **Statistiques publiques** sur `/stats`, et données brutes sur `/api/visite`.
- **Pages légales** en français et en anglais.
- **Dossier PDF de 3 pages :** `docs/dossier-rgpd.pdf`.
- **Fichiers :** `src/routes/mentions-legales`, `src/routes/confidentialite`, `src/lib/rgpd/`, `src/routes/api/visite/+server.js`, `src/routes/stats`

### 🕵️ AMAN : l’escape game cybersécurité

4 énigmes dans la salle des archives chiffrées (ou sur `/escape`), qui font découvrir de vraies notions de sécurité :

1. le chiffrement de César ;
2. un indice oublié dans le code de la page ;
3. une attaque par force brute à repérer dans les journaux d’un serveur ;
4. un badge falsifié en Base64.

Les réponses ne sont pas écrites dans le code : seule leur empreinte SHA-256 y figure. Minerve donne des indices sur demande.

- **Fichiers :** `src/lib/escape/`

### 🚄 Eurotunnel : la traversée sous la Manche

- **35 minutes de trajet** rejouées en accéléré, dans les deux sens (France → Royaume-Uni ou retour). Une animation montre la Manche en coupe et la vue par la fenêtre.
- **Des événements pendant le trajet :**
  - l’entrée dans le tunnel passe le site en mode sombre ;
  - le réseau est coupé, et le site continue de fonctionner ;
  - une secousse fait trembler l’écran (et vibrer le téléphone) ;
  - le passage de la frontière fait basculer la langue FR ⇄ EN.
- **100 % hors ligne :** un service worker met tout le site en cache, et le site peut s’installer comme une application (PWA).
- **Activités sans réseau :** quiz, escape game, détective.
- **Fichiers :** `src/lib/traversee/` (le scénario est une simple liste dans `scenario.js`), `src/service-worker.js`, `static/manifest.webmanifest`, `src/lib/musee/manche.js` (la maquette du musée)

### 🤖 DELIWRAPP : « To IA or not to BE », le détective

Le gardien du hall interroge le visiteur pour savoir s’il est humain ou une IA.

- **Il enquête :**
  - il observe des indices (texte collé, frappe trop rapide, formules typiques d’IA, réponse trop longue, calcul trouvé trop vite…) ;
  - quand un indice est suspect, il pose des **questions de relance** ciblées, et vérifie qu’on y a bien répondu.
- **Il justifie :** son verdict s’appuie sur les arguments les plus forts.
- **Il reconnaît ses doutes :**
  - il affiche un degré de certitude, plafonné à 90 % ;
  - il liste les indices qui le font hésiter et rappelle les limites de ses règles.
- **Tout est analysé dans le navigateur :** rien n’est envoyé.
- **Fichiers :** `src/lib/detective/`

---

## Accessibilité, sobriété, vie privée

- **Une visite 2D accessible**, générée depuis le même plan que la 3D :
  - lecteurs d’écran, navigation au clavier, lecture à voix haute ;
  - page légère, adaptée aux petits appareils et aux connexions lentes.
- **Prise en compte des réglages du système :**
  - « réduire les animations » : tableaux immobiles, ascenseur instantané ;
  - mode sombre ;
  - lien « Aller au contenu ».
- **Bilingue FR / EN** sur tout le site.
- **Hors ligne** grâce au service worker, et installable comme une application.
- **Aucune ressource externe :** polices système, textures et modèles dessinés par le code.
- **Préférences stockées en `localStorage`** uniquement : thème, langue, réglages de la mascotte, refus de l’audience. C’est un stockage strictement nécessaire, décrit dans la politique de confidentialité.

---

## Technologies

| Outil | Rôle |
|---|---|
| **SvelteKit 3** + **Svelte 5** (runes `$state`, `$derived`, `$effect`) | Pages, routes, interface, rendu serveur et statique |
| **Three.js** (0.187) | Tout le musée 3D : géométries, matériaux, lumières, shaders |
| **Canvas 2D** | Textures, peintures, cartels, animation de la traversée |
| **Web Worker + OffscreenCanvas** | Peinture à l’huile des tableaux, hors du fil principal |
| **Service Worker** + manifeste web | Mode hors ligne et installation (PWA) |
| **Web Speech API** | Lecture à voix haute des œuvres |
| **Vite 8** | Développement et compilation |
| **Vercel** (`@sveltejs/adapter-vercel`) | Hébergement, fonction serveur à Paris |
| **Upstash Redis** (API REST) | Compteurs de visites, à Francfort |

Le code est en JavaScript, sans TypeScript, avec une seule dépendance d’exécution : `three`. Les commentaires sont en français, avec une idée par fichier.

---

## Architecture du code

```
src/
├── routes/                  pages du site (une par dossier)
│   ├── musee/               interface par-dessus la 3D
│   ├── visite/              visite 2D accessible
│   ├── escape/  traversee/  detective/
│   ├── stats/  mentions-legales/  confidentialite/
│   └── api/visite/          compteurs de visites (fonction serveur)
├── lib/
│   ├── musee/
│   │   ├── plan.js          ← le contenu : salles, œuvres, visiteurs, constellations
│   │   ├── construction.js  bâtiment, murs, portes, œuvres sur les murs et les socles
│   │   ├── moteur.js        rendu, caméra, déplacements, collisions, clics
│   │   ├── decor.js         plantes, lustres, bancs, façade, corniches
│   │   ├── moulures.js      moulures en relief (profils extrudés, fusionnés)
│   │   ├── ciel.js          soleil et lune à l’heure réelle, dôme céleste
│   │   ├── textures.js      textures dessinées par code, peinture à l’huile
│   │   ├── huile.js, huile.worker.js   coups de pinceau dans un Web Worker
│   │   ├── peintures.js     une scène peinte par réussite
│   │   ├── vivants.js       animations des tableaux vivants
│   │   ├── reliques.js      objets de 2026 sous cloche
│   │   ├── sculptures.js    bustes à l’antique
│   │   ├── manche.js        maquette du tunnel sous la Manche
│   │   ├── lustre.js  fontaine.js  jardin.js  ascenseur.js  personnages.js
│   │   └── materiaux.js     matériaux partagés
│   ├── mascotte/            Minerve : cerveau (mascotte.svelte.js) et dessin
│   ├── escape/  traversee/  detective/  rgpd/
│   ├── etat.svelte.js       thème, langue, réglages (mémorisés)
│   └── i18n.js              textes FR / EN
├── service-worker.js        cache hors ligne
docs/dossier-rgpd.html/.pdf  dossier RGPD (IUT de Bayonne)
```

---

## Performances

Un musée entier en 3D dans un navigateur demande quelques précautions :

- **La peinture à l’huile se fait dans un Web Worker.** Les plus de 200 000 coups de pinceau ne bloquent plus l’affichage. Mesure dans Chrome :
  - au chargement, le blocage passe de plus de 6 s à environ 2,5 s ;
  - plus aucune saccade pendant la promenade.

  Un repli sur le fil principal est prévu pour les navigateurs sans Worker ou sans OffscreenCanvas.
- **Peu d’objets à dessiner, grâce à la fusion :**
  - toutes les moulures du musée tiennent en 2 maillages ;
  - un buste ou un lustre tient en quelques maillages ;
  - les objets répétés (dauphins…) utilisent l’instanciation (`InstancedMesh`).
- **Un seul calque partagé** pour tous les tableaux vivants.
- **Les tâches non urgentes attendent les temps morts du navigateur** (`requestIdleCallback`).
- **Rien à télécharger** en dehors du code.

---

## Installer, lancer, déployer

Il faut Node 20 ou plus récent.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build
npm run preview
```

En SvelteKit 3, la configuration est dans `vite.config.js` (il n’y a plus de `svelte.config.js`), et les fichiers s’importent avec `#lib/...`.

**Déployer sur Vercel :**

1. Importer le dépôt GitHub sur vercel.com. Aucun réglage n’est nécessaire : SvelteKit est reconnu.
2. Dans l’onglet *Storage*, ajouter une base **Upstash for Redis** en région européenne, puis la relier au projet. L’API lit seule les variables `KV_REST_API_*` ou `UPSTASH_REDIS_REST_*`. Sans base, les compteurs restent en mémoire et repartent à zéro.
3. Redéployer, puis vérifier que `/api/visite` répond `"stockage":"durable"`.

Pour un autre hébergeur, remplacer l’adaptateur dans `vite.config.js` et mettre à jour le bloc « Hébergeur » des mentions légales.

---

## Faire évoluer le musée

- **Ajouter une œuvre :** copier un bloc dans `oeuvres` d’une salle de `src/lib/musee/plan.js`. L’œuvre apparaît seule au mur (`tableau`), sur un socle (`buste`), dans une vitrine (`vitrine`) ou sous cloche (`relique`, avec `objet:` choisi parmi les modèles de `reliques.js`). Elle apparaît aussi dans la visite 2D.
- **Ajouter une salle :** ajouter une entrée dans `salles` avec une case libre (`cellule`) à côté d’une salle existante. Les portes se créent seules.
- **Animer un tableau :** ajouter une entrée dans `PROGRAMMES` de `vivants.js`, avec le nom du motif.
- **Changer la traversée :** modifier la liste d’événements de `src/lib/traversee/scenario.js`.
- **Faire parler la mascotte :**

  ```js
  import { dire } from '#lib/mascotte/mascotte.svelte.js';
  dire('Bravo !', 'joie');                    // humeurs : neutre, joie, inquiete, surprise, detective
  dire('Raté…', 'inquiete', 4000, 'alerte');  // types : aide, alerte, reaction, conseil, bavardage
  ```

  Une page peut aussi fournir des indices : `aide.fournisseur = () => 'mon indice'`.
- **Textes FR / EN :**
  - `t('nav.accueil')` pour les textes rangés dans `src/lib/i18n.js` ;
  - `tr('Bonjour', 'Hello')` pour un texte écrit directement dans une page.

  Les deux versions des pages légales doivent toujours dire la même chose.
- **Tester :** ouvrir `/musee?debug`, puis dans la console :
  - `musee.positionner(x, z, angle, etage, tangage)` ;
  - `musee.allerEtape(n)` ;
  - `musee.reglerHeure(20)`, ou `null` pour revenir à l’heure réelle.

  On peut aussi forcer l’heure du ciel dans l’adresse : `/musee?heure=8:30`.

---

## Pour le jury

**Solutions de l’escape game :**

1. César, décalage 3 : **tunnel**
2. Texte invisible / console (F12) : **manche**
3. Journaux : IP qui réussit après la force brute : **203.0.113.42**
4. Badge Base64 `{"role":"admin"}` : **eyJyb2xlIjoiYWRtaW4ifQ==**

Pour changer une réponse, calculer sa nouvelle empreinte et la coller dans `enigmes.js` :
`node -e "console.log(require('crypto').createHash('sha256').update('mot').digest('hex'))"`

**Comment juge le détective** (`analyserReponse()` dans `src/lib/detective/moteur.js`) :

| Indice | Effet sur le soupçon |
|---|---|
| Texte collé | +30 |
| Frappe trop rapide | +20 |
| Formules typiques d’IA | +25 |
| Tiret cadratin « — » | +10 |
| Réponse trop longue | +15 |
| 17 × 23 trouvé en moins de 4 s | +20 |
| Corrections au clavier, langage SMS, émojis, erreur de calcul | font baisser le soupçon |

**Verdict :**
- **IA** à partir de 50 ;
- **douteux** à partir de 20 ;
- **humain** en dessous.

Au plus 2 questions de relance sont posées par interrogatoire.

**Dossier RGPD :** `docs/dossier-rgpd.pdf`, 3 pages, généré depuis `docs/dossier-rgpd.html`. Toute affirmation du dossier figure aussi dans `/confidentialite`, en français et en anglais.

**Contrôle « visite témoin » :**
1. Ouvrir `/api/visite` et noter les compteurs.
2. Visiter une page dans une fenêtre normale.
3. Recharger `/api/visite` : le compteur de cette page a augmenté de 1.
4. Avec « Ne pas me compter » ou Global Privacy Control activé, le compteur ne bouge pas.

---

Équipe **PyQt** · responsable de la publication : Gaëlle PLAETEVOET · Nuit de l’Info, 3–4 décembre 2026
