# Le musée des réussites de l’Humanité — Nuit de l’Info 2026

Sujet national : « votre musée des réussites de l’Humanité » (2006 → 2046). De retour de 2046, Minerve la chouette (l’oiseau des guides et de la sagesse) a sauvé nos souvenirs du futur dans un musée classique à la française, à visiter en 3D ou en 2D. Les 5 défis sont intégrés au musée.
Code commenté en français, une idée par fichier.

## Démarrer

```bash
npm install
npm run dev
npm run build
npm run preview  
```

Node 20 ou plus récent. Pile : **SvelteKit 3 + Svelte 5** (runes `$state`, `$derived`, `$props`), JavaScript sans TypeScript.
Note : en SvelteKit 3, la configuration est dans `vite.config.js` (plus de `svelte.config.js`) et on importe ses fichiers avec `#lib/...`.

## Où est quoi

| Défi | Fichiers |
|---|---|
| **Sujet national : le musée** | `src/lib/musee/plan.js` (**salles, œuvres, PNJ, constellations : c’est ici qu’on change le contenu**), `construction.js` (bâtiment, murs, œuvres), `decor.js` (plantes, lustres, bancs, façade, porte d’entrée), `jardin.js` (jardin à la française visitable), `materiaux.js` (matériaux partagés), `personnages.js` (visiteurs et gardien articulés : apparence variée, yeux qui clignent, pose assise, ils se tournent vers toi), `ascenseur.js` (gaine vitrée, cabine et séquence animée : appel, portes, boutons, trajet, arrivée), `textures.js` (textures dessinées par code), `peintures.js` (une scène peinte par réussite, « passée à l’huile » par `textures.js` : coups de pinceau, vernis, clair-obscur, craquelures), `moteur.js` (caméra, déplacements, collisions, clics), `src/routes/musee/+page.svelte` (interface par-dessus la 3D) |
| Visite 2D | `src/routes/visite/+page.svelte` (générée depuis `plan.js`, lecture à voix haute) |
| Mascotte (CESI Arras) | `src/lib/mascotte/mascotte.svelte.js` (cerveau : `dire()`, conseils par page), `Mascotte.svelte` (dessin + bulle) |
| RGPD / LCEN (IUT Bayonne) | `src/routes/mentions-legales`, `src/routes/confidentialite`, `src/lib/rgpd/Partage.svelte`, `src/lib/rgpd/audience.js`, `src/routes/api/visite/+server.js`, `src/routes/stats` |
| Escape game (AMAN) | `src/lib/escape/enigmes.js` (les énigmes), `EscapeGame.svelte` (salle des archives du musée + page `/escape`) |
| Traversée (Eurotunnel) | maquette du tunnel dans la salle des voyages (1er étage), `src/lib/traversee/Animation.svelte` (animation : la Manche en coupe avec le train dans le tunnel + vue par la fenêtre, en canvas, hors ligne ; trajet dans les deux sens, ferry 1 h 30 donc plus lent que la navette), `src/lib/traversee/scenario.js` (événements + quiz), `Quiz.svelte`, `src/routes/traversee/+page.svelte`, `src/service-worker.js` (hors ligne), `static/manifest.webmanifest` |
| Détective (DELIWRAPP) | `src/lib/detective/moteur.js` (règles, verdict, emplacement IA), `Detective.svelte` (gardien du hall + page `/detective`) |
| Commun | `src/lib/etat.svelte.js` (thème, langue, réglages de la mascotte), `src/lib/i18n.js` (FR/EN), `src/app.css` (couleurs, mode sombre, tremblement) |

### Faire parler la mascotte depuis n’importe où

```js
import { dire } from '#lib/mascotte/mascotte.svelte.js';
dire('Bravo !', 'joie');   // humeurs : neutre, joie, inquiete, surprise, detective
dire('Raté…', 'inquiete', 4000, 'alerte'); // 4e paramètre : type du message
```

Le type décide si le message passe selon le curseur de présence (à côté de la chouette) : `aide` et `alerte` passent toujours, `reaction` et `conseil` à partir de « normale », `bavardage` (relance après inactivité) en « bavarde » et en « mode Clippy » (relance toutes les 12 s, conseils répétés, exprès). Le bouton « — » réduit la mascotte en petit bouton 🦉. Tous ces choix sont gardés dans `localStorage « reglages »`.

Une page peut aussi devenir « fournisseur d’indices » : `aide.fournisseur = () => 'mon indice'` (voir l’escape game).

### Textes FR / EN

`t('nav.accueil')` pour les petits textes rangés dans `src/lib/i18n.js`, `tr('Bonjour', 'Hello')` pour les textes écrits directement dans une page.

## Le musée

| Étage | Salles |
|---|---|
| Rez-de-chaussée | Grand hall (Minerve, gardien détective, accueil, colonne d’ascenseur, porte ouverte sur le jardin) · Galerie 2006–2016 · Galerie 2016–2026 · Salle des archives chiffrées (escape game, bibliothèque de livres reliés sur le RGPD) |
| 1er étage | Rotonde · Galerie 2026–2036 · Galerie 2036–2046 (souvenirs du futur, marqués ✦ fiction) · Salle des voyages (maquette du tunnel → traversée + quiz) |
| Jardin | Jardin à la française (on y sort par le hall) : parterres de broderie plantés de tulipes, champs de tulipes en bandes de couleur, tilleuls et ifs taillés en pagode, bassin à vasques (et, assis sur sa margelle, un petit easter egg : le couple « G&G <3 »), orangers, 3 statues-œuvres |
| Toit | Observatoire : télescope, constellations (dont un easter egg) |

Commandes : clic sur la vue pour capturer la souris, ZQSD / WASD / flèches, Maj pour courir, E ou clic pour examiner. Sur téléphone : glisser à gauche pour marcher, à droite pour regarder, toucher une œuvre. Ascenseur : clic sur la gaine ou son bouton d’appel → la cabine arrive, les portes s’ouvrent, on entre, on choisit l’étage (boutons à droite, Échap pour ressortir), on monte, ding, on sort. Avec « réduire les animations », c’est instantané. Bouton « Visite guidée » : passe d’œuvre en œuvre, avec lecture à voix haute en option.

**Ajouter une œuvre** : copier un bloc dans `oeuvres` d’une salle de `plan.js`. Elle apparaît toute seule au mur (tableau), sur un socle (buste) ou dans une vitrine, et dans la visite 2D.
**Tableau mystère** : un petit tableau caché dans la galerie 2006–2016 (sur le mur de la porte du hall) ouvre une vidéo YouTube dans un nouvel onglet. Simple lien, rien n’est chargé avant le clic ; c’est indiqué dans les mentions légales et la politique de confidentialité.
**Ajouter une salle** : ajouter une entrée dans `salles` avec une case libre (`cellule`) à côté d’une salle existante : les portes se créent toutes seules entre cases voisines.
**Ciel réel** (`ciel.js`) : le soleil est calculé pour Bayonne à l’heure de l’appareil (lieu fixe, on ne demande pas la position du visiteur). Nuit étoilée, aube vers 8 h 25 début décembre, jour, coucher vers 17 h 30 ; lumière, brouillard, étoiles, soleil et lune suivent, recalcul chaque minute. Pour voir une autre heure : `/musee?heure=8:30`.
**Tableaux vivants** (`vivants.js`) : le tableau qu’on regarde s’anime doucement (étoiles qui scintillent, ondes gravitationnelles, bulles, oiseaux, aurore, étoiles du RGPD qui s’allument en ronde…). Un seul calque transparent pour tout le musée, posé sur la toile regardée. Ajouter une animation : une entrée dans `PROGRAMMES` avec le nom du motif.
**Tester** : `/musee?debug` puis dans la console `musee.positionner(x, z, angle, etage, tangage)` et `musee.reglerHeure(13)` (`null` = heure réelle).

3D : Three.js, tout généré par code (aucun modèle à télécharger, donc léger et utilisable hors ligne).

## Reste à faire

- [ ] Relire les textes des œuvres (`plan.js`) et en ajouter si le temps le permet.
- [ ] Mettre à jour `confidentialite` si une fonctionnalité collecte ou envoie des données.

## Déployer sur Vercel

1. Pousser le projet sur GitHub, puis « Add New Project » sur vercel.com et choisir le dépôt. Aucun réglage : Vercel reconnaît SvelteKit.
2. **Mesure d’audience durable** (sinon les compteurs repartent à zéro à chaque redémarrage) : dans le projet Vercel, onglet *Storage* → ajouter une base Redis **Upstash** (offre gratuite) et la relier au projet. Vercel crée `KV_REST_API_URL` et `KV_REST_API_TOKEN`, que `src/routes/api/visite/+server.js` utilise tout seul. Choisir une région européenne.
3. Redéployer. Les stats sont visibles sur `/stats`.

Autre hébergeur : remplacer `@sveltejs/adapter-vercel` dans `vite.config.js` par `adapter-netlify` ou `adapter-cloudflare`, et changer le bloc « Hébergeur » des mentions légales. Sur Cloudflare, `process.env` n’existe pas : passer par `platform.env` dans l’API de visite.

## Ce qui rend le projet conforme (pour la présentation au jury)

- **0 cookie, 0 script tiers, 0 police externe** (polices système). Rien n’est chargé depuis un autre domaine.
- Préférences et progression en `localStorage` : stockage strictement nécessaire, exempté de consentement (art. 82), décrit dans la politique.
- Audience : seule l’adresse de la page est envoyée à notre propre serveur, compteurs agrégés par page et par mois (plus un total par jour), ni IP ni identifiant. `Do Not Track` / `Global Privacy Control` respectés, et bouton « Ne pas me compter » sur la page de confidentialité (retenu en `localStorage « audience »`). Résultats publics sur `/stats`.
- Conservation : 13 mois au plus. Les compteurs sont rangés par mois (`vues:pages:AAAA-MM`, `vues:jours:AAAA-MM`) et Redis les efface seul (`EXPIREAT`). Les anciennes clés `vues:pages` et `vues:jours` (version précédente, sans date d’expiration) ne sont plus lues : on peut les supprimer depuis la console Upstash.
- Pages légales en français et en anglais : les deux versions doivent toujours dire la même chose.
- Partage : liens simples Bluesky et LinkedIn, rien n’est chargé avant le clic.
- Détective : analyse locale dans le navigateur, rien n’est envoyé.

## Solutions de l’escape game (pour le jury)

1. César, décalage 3 : **tunnel**
2. Texte invisible / console (F12) : **manche**
3. Journaux : IP qui réussit après la force brute : **203.0.113.42**
4. Badge Base64 `{"role":"admin"}` : **eyJyb2xlIjoiYWRtaW4ifQ==**

Pour changer une réponse, calculer sa nouvelle empreinte avec Node et la coller dans `enigmes.js` :
`node -e "console.log(require('crypto').createHash('sha256').update('mot').digest('hex'))"`.

## Détective : comment il juge

Règles dans `analyserReponse()` : texte collé (+30), frappe trop rapide (+20), formules typiques d’IA (+25), tiret cadratin « — » (+10), réponse trop longue (+15), 17×23 trouvé en moins de 4 s (+20) ; à l’inverse corrections au clavier, langage SMS, émojis, mauvaise réponse au calcul font baisser le soupçon. ≥ 50 : IA, ≥ 20 : douteux, sinon humain. Les 3 remarques les plus fortes dans le sens du verdict servent d’arguments.

**Enquête** : quand une réponse est suspecte (+10 ou plus), l’inspecteur pose une relance ciblée sur l’indice (texte collé → « retape-le en cinq mots », réponse longue → « résume en trois mots », 391 trop vite → « 391 ÷ 17 ? »…), au plus 2 par interrogatoire, puis vérifie avec `verifierRelance()` qu’on a fait ce qu’il demandait.

**Incertitude** : le verdict affiche un degré de certitude (plafonné à 90 %, plus bas s’il a peu d’indices), les indices qui le font hésiter, et rappelle les limites de ses règles.
Pour brancher une vraie IA : compléter `demanderIA()` (route serveur à créer) et mettre à jour la politique de confidentialité.

## Dossier RGPD (défi IUT de Bayonne)

`docs/dossier-rgpd.html` est la source du PDF à rendre (`docs/dossier-rgpd.pdf`, 3 pages). Avant l’envoi, remplacer l’URL du site (en rouge) puis régénérer le PDF avec la commande indiquée en tête du fichier HTML. Toute affirmation du dossier doit aussi figurer dans `/confidentialite`, en français et en anglais.
