// ================================================================
// 🎮 MOTEUR DU MUSÉE : rendu 3D, déplacements, collisions, interactions.
//
// Commandes :
//  - Ordinateur : clic sur la vue = capturer la souris (Échap pour la libérer)
//                 Z/W ou ↑ avancer · S ou ↓ reculer · Q/A et D pas de côté
//                 ← → tourner · Maj courir · E / Entrée / Espace examiner
//  - Téléphone : glisser à gauche = marcher · glisser à droite = regarder
//                toucher un objet = l'examiner
//
// La page Svelte reçoit les événements via les fonctions « rappels » :
//   surSalle(salle), surCible(interaction|null), surBulle({texte,x,y}|null),
//   surInteraction(interaction), surAscenseur({etape, etage, vers})
// ================================================================
import * as THREE from 'three';
import { construireMusee } from './construction.js';
import { animerPersonnage } from './personnages.js';
import { piloterAscenseur } from './ascenseur.js';
import { animerTableau, LARGEUR_CALQUE, HAUTEUR_CALQUE } from './vivants.js';
import { salles, jardin, constellations, TAILLE_CASE as S, HAUTEUR_ETAGE as H } from './plan.js';

const HAUTEUR_YEUX = 1.65;
const RAYON = 0.35; // « épaisseur » du visiteur pour les collisions
const PORTEE = 6; // distance max pour examiner un objet
// Accessibilité : si l'utilisateur préfère réduire les animations, le décor reste immobile
const MOUVEMENT_REDUIT = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function creerMusee(conteneur, rappels) {
	// --- Rendu ---
	const rendu = new THREE.WebGLRenderer({ antialias: true });
	rendu.setPixelRatio(Math.min(devicePixelRatio, 1.5));
	rendu.toneMapping = THREE.ACESFilmicToneMapping;
	rendu.toneMappingExposure = 0.85;
	// Vérifier les erreurs de shaders oblige le navigateur à attendre la fin de leur compilation
	// (plus de 2 s de page figée) : on ne le fait qu'en développement.
	rendu.debug.checkShaderErrors = import.meta.env.DEV;
	conteneur.appendChild(rendu.domElement);
	rendu.domElement.tabIndex = 0;
	rendu.domElement.setAttribute('aria-label', 'Vue 3D du musée. Utilisez les flèches pour vous déplacer.');

	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 1200);
	camera.rotation.order = 'YXZ';
	const musee = construireMusee(scene);
	// Le ciel suit l'heure réelle : recalculé chaque minute. /musee?heure=8:30 pour voir une autre heure.
	const heureDemandee = new URLSearchParams(location.search).get('heure')?.match(/^(\d{1,2})(?:[:h](\d{2}))?$/);
	if (heureDemandee) musee.ciel.reglerHeure(Math.min(23.99, Number(heureDemandee[1]) + Number(heureDemandee[2] ?? 0) / 60));
	const minuteurCiel = setInterval(() => musee.ciel.maj(), 60000);

	// Tableaux vivants : UN calque transparent, posé sur la toile qu'on regarde (vivants.js)
	const toileCalque = document.createElement('canvas');
	toileCalque.width = LARGEUR_CALQUE;
	toileCalque.height = HAUTEUR_CALQUE;
	const pinceauCalque = toileCalque.getContext('2d');
	const texCalque = new THREE.CanvasTexture(toileCalque);
	texCalque.colorSpace = THREE.SRGBColorSpace;
	const calque = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.1), new THREE.MeshBasicMaterial({ map: texCalque, transparent: true, depthWrite: false, toneMapped: false }));
	calque.position.z = 0.004; // juste devant la peinture
	calque.visible = false;
	let calqueSur = null, calqueForce = 0, tPrecedent = 0;
	function animerCalque(t) {
		const dt = Math.min(0.1, t - tPrecedent);
		tPrecedent = t;
		const regardee = cibleActuelle?.toile && !cibleActuelle.oeuvre.discret ? cibleActuelle : null;
		if (regardee && regardee.toile !== calqueSur?.toile) {
			// nouveau tableau regardé : le calque y saute (et repart de zéro)
			regardee.toile.add(calque);
			calqueSur = regardee;
			calqueForce = 0;
		}
		// apparition douce quand on regarde, disparition douce quand on détourne les yeux
		calqueForce = regardee ? Math.min(1, calqueForce + dt * 1.5) : Math.max(0, calqueForce - dt * 1.2);
		calque.visible = calqueForce > 0 && !!calqueSur;
		if (!calque.visible) return;
		pinceauCalque.clearRect(0, 0, LARGEUR_CALQUE, HAUTEUR_CALQUE);
		pinceauCalque.globalAlpha = calqueForce;
		animerTableau(pinceauCalque, calqueSur.oeuvre.motif, t);
		texCalque.needsUpdate = true;
	}
	// Objets animés, repérés une seule fois (plus rapide que de tout parcourir à chaque image)
	const animes = [];
	// (userData.anime = fonction appelée à chaque image : flammes des lustres, eau de la fontaine…)
	scene.traverse((o) => (o.userData.tourne || o.userData.navette || o.userData.jet || o.userData.anime) && animes.push(o));

	// --- État du visiteur ---
	const joueur = { x: 0, z: 5.5, etage: 0, lacet: 0, tangage: 0 }; // lacet = gauche/droite, tangage = haut/bas
	const touches = new Set();
	const joystick = { x: 0, y: 0 }; // -1..1 (tactile)
	let actif = true; // false quand une fenêtre (panneau) est ouverte
	let modeTelescope = null; // id de constellation regardée
	let fovCible = 70; // champ de vision visé : 70° à l'œil nu, très serré dans la lunette (zoom progressif)
	let salleActuelle = null;
	let cibleActuelle = null;
	let bulleActuelle = null;
	let hauteurCabine = null; // pendant un trajet en ascenseur, la caméra suit la cabine

	// --- Petites animations « de A à B » (portes, cabine, pas du visiteur)
	// animer(duree, maj) appelle maj(k) avec k de 0 à 1, puis tient sa promesse.
	const animations = [];
	function animer(duree, maj) {
		return new Promise((fin) => {
			if (MOUVEMENT_REDUIT || duree <= 0) {
				maj(1); // pas d'animation : on saute directement à la fin
				return fin();
			}
			animations.push({ debut: null, duree, maj, fin });
		});
	}

	// --- L'ascenseur (ascenseur.js)
	const ascenseur = piloterAscenseur({
		asc: musee.ascenseur,
		joueur,
		animer,
		bloquer(oui) {
			actif = !oui;
			touches.clear();
			joystick.x = joystick.y = 0;
			if (oui && document.pointerLockElement) document.exitPointerLock();
		},
		hauteurCamera: (y) => (hauteurCabine = y),
		rappel: (etat) => rappels.surAscenseur?.(etat)
	});

	// --- Taille ---
	function redimensionner() {
		const l = conteneur.clientWidth, h = conteneur.clientHeight;
		rendu.setSize(l, h);
		camera.aspect = l / h;
		camera.updateProjectionMatrix();
	}
	const obs = new ResizeObserver(redimensionner);
	obs.observe(conteneur);
	redimensionner();

	// ============================================================ ENTRÉES
	const surToucheBas = (e) => {
		if (!actif) return;
		if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
		const t = e.key.toLowerCase();
		if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(t)) e.preventDefault();
		if (['e', 'enter', ' '].includes(t) && document.activeElement === rendu.domElement) return interagir();
		if (t === 'e' && document.pointerLockElement) return interagir();
		touches.add(t);
	};
	const surToucheHaut = (e) => touches.delete(e.key.toLowerCase());
	addEventListener('keydown', surToucheBas);
	addEventListener('keyup', surToucheHaut);
	addEventListener('blur', () => touches.clear());

	// Souris : capture du pointeur (vue à la première personne)
	const tourner = (dx, dy, sensibilite = 0.0022) => {
		joueur.lacet -= dx * sensibilite;
		joueur.tangage = THREE.MathUtils.clamp(joueur.tangage - dy * sensibilite, -1.3, 1.3);
	};
	const surSouris = (e) => {
		if (document.pointerLockElement === rendu.domElement && actif) tourner(e.movementX, e.movementY);
	};
	addEventListener('mousemove', surSouris);

	// Pointeur (souris sans capture + tactile)
	const doigts = new Map();
	rendu.domElement.addEventListener('pointerdown', (e) => {
		if (!actif) return;
		rendu.domElement.focus();
		if (e.pointerType === 'mouse') {
			if (document.pointerLockElement === rendu.domElement) return interagir();
			// premier clic : on vise l'objet sous la souris, sinon on capture le pointeur
			const cible = viser(e.clientX, e.clientY);
			if (cible) return rappels.surInteraction?.(cible);
			rendu.domElement.requestPointerLock?.();
			return;
		}
		doigts.set(e.pointerId, { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: performance.now(), gauche: e.clientX < innerWidth / 2 });
	});
	rendu.domElement.addEventListener('pointermove', (e) => {
		const d = doigts.get(e.pointerId);
		if (!d) return;
		if (d.gauche) {
			joystick.x = THREE.MathUtils.clamp((e.clientX - d.x0) / 60, -1, 1);
			joystick.y = THREE.MathUtils.clamp((e.clientY - d.y0) / 60, -1, 1);
		} else tourner(e.clientX - d.x, e.clientY - d.y, 0.005);
		d.x = e.clientX;
		d.y = e.clientY;
	});
	const finDoigt = (e) => {
		const d = doigts.get(e.pointerId);
		if (!d) return;
		doigts.delete(e.pointerId);
		if (d.gauche) joystick.x = joystick.y = 0;
		// petit toucher rapide = examiner l'objet touché
		if (performance.now() - d.t < 250 && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 10) {
			const cible = viser(e.clientX, e.clientY);
			if (cible) rappels.surInteraction?.(cible);
		}
	};
	rendu.domElement.addEventListener('pointerup', finDoigt);
	rendu.domElement.addEventListener('pointercancel', finDoigt);

	// ============================================================ VISÉE
	const rayon = new THREE.Raycaster();
	rayon.far = PORTEE;
	function viser(clientX, clientY) {
		const r = rendu.domElement.getBoundingClientRect();
		const ndc = clientX === undefined ? new THREE.Vector2(0, 0) : new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
		rayon.setFromCamera(ndc, camera);
		const touche = rayon.intersectObjects(musee.interactifs, false)[0];
		return touche?.object.userData.interaction ?? null;
	}

	function interagir() {
		const cible = viser();
		if (cible) rappels.surInteraction?.(cible);
	}

	// ============================================================ COLLISIONS
	function bloque(x, z) {
		return musee.obstacles[joueur.etage].some((o) => x + RAYON > o.x1 && x - RAYON < o.x2 && z + RAYON > o.z1 && z - RAYON < o.z2);
	}

	/** Le visiteur doit rester sur un sol existant (dans une case de l'étage) */
	function surLeSol(x, z) {
		if (joueur.etage === 0 && dansJardin(x, z)) return true; // on peut sortir dans le jardin
		const etage = joueur.etage === 2 ? 1 : joueur.etage; // le toit couvre les cases du 1er étage
		return salles.some((s) => s.etage === etage && !s.toit && Math.abs(x - s.cellule[0] * S) < S / 2 && Math.abs(z - s.cellule[1] * S) < S / 2);
	}

	function dansJardin(x, z) {
		const { x1, x2, z1, z2 } = jardin.zone;
		return x > x1 && x < x2 && z > z1 && z < z2;
	}

	function deplacer(dx, dz) {
		const nx = joueur.x + dx, nz = joueur.z + dz;
		if (!bloque(nx, joueur.z) && surLeSol(nx, joueur.z)) joueur.x = nx; // on glisse le long des murs
		if (!bloque(joueur.x, nz) && surLeSol(joueur.x, nz)) joueur.z = nz;
	}

	// ============================================================ BOUCLE
	const horloge = new THREE.Timer();
	const tete = new THREE.Vector3();
	let idAnim;

	function boucle() {
		idAnim = requestAnimationFrame(boucle);
		horloge.update();
		const dt = Math.min(horloge.getDelta(), 0.05);
		const t = horloge.getElapsed();

		if (actif && !modeTelescope) {
			// Clavier (AZERTY et QWERTY) + joystick tactile
			const avant = (touches.has('z') || touches.has('w') || touches.has('arrowup') ? 1 : 0) - (touches.has('s') || touches.has('arrowdown') ? 1 : 0) - joystick.y;
			const cote = (touches.has('d') ? 1 : 0) - (touches.has('q') || touches.has('a') ? 1 : 0) + joystick.x;
			if (touches.has('arrowleft')) joueur.lacet += 2 * dt;
			if (touches.has('arrowright')) joueur.lacet -= 2 * dt;
			const vitesse = (touches.has('shift') ? 7 : 3.8) * dt;
			const sin = Math.sin(joueur.lacet), cos = Math.cos(joueur.lacet);
			if (avant || cote) deplacer((-sin * avant + cos * cote) * vitesse, (-cos * avant - sin * cote) * vitesse);
		}

		// Animations en cours (ascenseur…)
		for (const a of [...animations]) {
			a.debut ??= t;
			const k = Math.min(1, (t - a.debut) / a.duree);
			a.maj(k);
			if (k >= 1) {
				animations.splice(animations.indexOf(a), 1);
				a.fin();
			}
		}

		// Caméra (dans l'ascenseur en marche : elle suit la cabine, avec une légère vibration)
		const enTrajet = hauteurCabine !== null && hauteurCabine !== joueur.etage * H;
		const vibration = enTrajet && !MOUVEMENT_REDUIT ? Math.sin(t * 45) * 0.004 : 0;
		camera.position.set(joueur.x, (hauteurCabine ?? joueur.etage * H) + HAUTEUR_YEUX + vibration, joueur.z);
		if (!modeTelescope) camera.rotation.set(joueur.tangage, joueur.lacet, 0);
		else if (Math.abs(camera.fov - fovCible) > 0.05) {
			camera.fov += (fovCible - camera.fov) * Math.min(1, dt * 3); // mise au point progressive
			camera.updateProjectionMatrix();
		}

		// Animations : vitrines qui tournent, navette du tunnel, jets d'eau, visiteurs vivants
		if (!MOUVEMENT_REDUIT) {
			animes.forEach((o) => {
				if (o.userData.tourne) o.rotation.y = t;
				if (o.userData.navette) o.position.x = THREE.MathUtils.lerp(o.userData.navette.x0, o.userData.navette.x1, (Math.sin(t * 0.6) + 1) / 2);
				if (o.userData.jet) o.scale.y = 1 + Math.sin(t * 3) * 0.05;
				o.userData.anime?.(t);
			});
			animerCalque(t);
			musee.pnjs.forEach((p) => animerPersonnage(p.groupe, t, p.groupe.position.y === joueur.etage * H ? joueur : null));
		}

		// Salle actuelle → la mascotte peut commenter
		const salle = salles.find((s) => s.etage === joueur.etage && (s.toit || (Math.abs(joueur.x - s.cellule[0] * S) < S / 2 && Math.abs(joueur.z - s.cellule[1] * S) < S / 2)))
			?? (joueur.etage === 0 && dansJardin(joueur.x, joueur.z) ? jardin : null);
		if (salle && salle !== salleActuelle) {
			salleActuelle = salle;
			rappels.surSalle?.(salle);
		}

		// Objet visé au centre de l'écran (pour afficher « E : examiner »)
		const cible = actif && !modeTelescope ? viser() : null;
		if (cible !== cibleActuelle) {
			cibleActuelle = cible;
			rappels.surCible?.(cible);
		}

		// Bulle du PNJ le plus proche (moins de 4 m, devant nous)
		let bulle = null;
		for (const p of musee.pnjs) {
			if (!p.donnees || p.donnees.etage !== joueur.etage) continue; // le gardien n'a pas de bulle
			const d = Math.hypot(p.groupe.position.x - joueur.x, p.groupe.position.z - joueur.z);
			if (d > 4) continue;
			tete.set(p.groupe.position.x, p.donnees.etage * H + 2.1, p.groupe.position.z).project(camera);
			if (tete.z > 1) continue; // derrière nous
			bulle = { donnees: p.donnees, x: ((tete.x + 1) / 2) * conteneur.clientWidth, y: ((1 - tete.y) / 2) * conteneur.clientHeight };
		}
		if (bulle || bulleActuelle) rappels.surBulle?.(bulle);
		bulleActuelle = bulle;

		rendu.render(scene, camera);
	}
	// Les shaders sont compilés en arrière-plan (la page reste fluide), puis la boucle démarre.
	// `pret` est tenue quand le musée peut s'afficher.
	let detruit = false;
	const pret = rendu.compileAsync(scene, camera).catch(() => {}).then(() => {
		if (!detruit) boucle();
	});

	// ============================================================ API pour la page Svelte
	return {
		/** Met le musée en pause (quand un panneau est ouvert) */
		activer(oui) {
			actif = oui;
			touches.clear();
			if (!oui && document.pointerLockElement) document.exitPointerLock();
		},
		/** Ascenseur animé : appel depuis le palier, puis choix de l'étage dans la cabine */
		appelerAscenseur: () => ascenseur.appeler(),
		choisirEtage: (n) => ascenseur.choisir(n),
		get dansAscenseur() {
			return ascenseur.occupe;
		},
		/** Téléporte au centre du hall de l'étage demandé (outil de test) */
		allerEtage(etage) {
			ascenseur.placer(etage);
			joueur.etage = etage;
			joueur.x = 0;
			joueur.z = 2.9;
			joueur.lacet = Math.PI;
			joueur.tangage = 0;
		},
		/** Visite guidée : se placer devant l'œuvre n° i */
		allerEtape(i) {
			const etape = musee.visiteGuidee[i];
			if (!etape) return null;
			joueur.etage = etape.salle.etage;
			joueur.x = etape.position[0];
			joueur.z = etape.position[2];
			const dx = etape.regard[0] - joueur.x, dz = etape.regard[2] - joueur.z;
			joueur.lacet = Math.atan2(-dx, -dz);
			joueur.tangage = 0.05;
			return etape;
		},
		nombreEtapes: () => musee.visiteGuidee.length,
		/** Placer le visiteur où l'on veut (pratique pour tester : ?debug dans l'adresse) */
		positionner(x, z, lacet = 0, etage = joueur.etage, tangage = 0) {
			Object.assign(joueur, { x, z, lacet, etage, tangage });
		},
		/** Télescope : regarder une constellation (null pour quitter) */
		regarderCiel(id) {
			modeTelescope = id;
			for (const [cle, c] of Object.entries(musee.traitsConstellations)) c.traits.material.userData.base = cle === id ? 0.95 : 0.18;
			musee.ciel.telescope(!!id); // en plein jour, on voit quand même les étoiles dans la lunette
			// vue « lunette » : champ serré (32°) atteint en douceur par la boucle ; on cache la lunette
			// elle-même, sinon on verrait son tube devant l'oculaire
			fovCible = id ? 32 : 70;
			musee.telescope.visible = !id;
			if (id) camera.lookAt(musee.traitsConstellations[id].centre);
			if (MOUVEMENT_REDUIT || !id) {
				camera.fov = fovCible;
				camera.updateProjectionMatrix();
			}
		},
		constellations,
		pret,
		/** Forcer l'heure du ciel (heures décimales, ex. 8.5), null = heure réelle */
		reglerHeure: (h) => musee.ciel.reglerHeure(h),
		detruire() {
			detruit = true;
			cancelAnimationFrame(idAnim);
			obs.disconnect();
			clearInterval(minuteurCiel);
			removeEventListener('keydown', surToucheBas);
			removeEventListener('keyup', surToucheHaut);
			removeEventListener('mousemove', surSouris);
			rendu.dispose();
			rendu.domElement.remove();
		}
	};
}
