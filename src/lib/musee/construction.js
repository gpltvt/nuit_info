// ================================================================
// 🏗️ CONSTRUCTION DU MUSÉE en 3D, à partir de plan.js.
// Tout est généré par code : murs avec portes et fenêtres, sols, plafonds,
// tableaux, bustes, vitrines, ascenseur, toit-terrasse, jardin à la française,
// ciel étoilé et visiteurs (PNJ).
//
// Renvoie aussi les « obstacles » (pour ne pas traverser les murs) et les
// objets « interactifs » (sur lesquels on peut cliquer).
// ================================================================
import * as THREE from 'three';
import { salles, jardin, pnj, constellations, TAILLE_CASE as S, HAUTEUR_ETAGE as H, HAUTEUR_MUR as HM } from './plan.js';
import * as tex from './textures.js';
import { MAT, creerMateriaux, ajouter } from './materiaux.js';
import { decorerSalle, facade, porteEntree } from './decor.js';
import { construireJardin } from './jardin.js';
import { creerCiel } from './ciel.js';
import { nouvellesMoulures, profilMural, cadreMural, fusionnerMoulures } from './moulures.js';
import { creerPersonnage, HAUTEUR_ASSISE } from './personnages.js';
import { construireAscenseur } from './ascenseur.js';
import { construireRelique } from './reliques.js';
import { construireManche } from './manche.js';
import { construireBuste } from './sculptures.js';

const EP = 0.4; // épaisseur des murs
const LARGEUR_PORTE = 3.2;
const HAUTEUR_PORTE = 4.2;

const DIRECTIONS = { nord: [0, -1], sud: [0, 1], ouest: [-1, 0], est: [1, 0] };

// ================================================================
export function construireMusee(scene) {
	creerMateriaux();
	nouvellesMoulures();
	const obstacles = { 0: [], 1: [], 2: [] }; // rectangles {x1,x2,z1,z2} par étage
	const interactifs = []; // meshes cliquables (userData.interaction)
	const visiteGuidee = []; // étapes de la visite : { oeuvre, salle, position, regard }
	const pnjs = [];
	const lumieres = [];

	scene.fog = new THREE.Fog('#151a2e', 60, 260);

	// Lumière générale douce + soleil ou lune : le ciel suit l'heure réelle (ciel.js)
	const hemi = new THREE.HemisphereLight('#ffe2b0', '#2a2030', 0.75);
	const astre = new THREE.DirectionalLight('#9fb4ff', 0.6);
	astre.position.set(-40, 80, 30);
	scene.add(hemi, astre);
	const ciel = creerCiel(scene, { hemi, astre });

	const caseDe = (salle) => ({ cx: salle.cellule[0] * S, cz: salle.cellule[1] * S, base: salle.etage * H });
	const sallesEtage = (e) => salles.filter((s) => s.etage === e);
	const voisine = (salle, cote) => {
		const [dx, dz] = DIRECTIONS[cote];
		return salles.find((s) => s.etage === salle.etage && !s.toit && s.cellule[0] === salle.cellule[0] + dx && s.cellule[1] === salle.cellule[1] + dz);
	};

	// ------------------------------------------------------------ MURS
	/**
	 * Construit un mur droit percé d'ouvertures.
	 * axe 'x' : le mur suit l'axe x à z = fixe. axe 'z' : suit z à x = fixe.
	 * matPlus / matMoins : matériau de la face tournée vers +z/+x et -z/-x.
	 */
	function mur({ axe, fixe, debut, fin, base, etage, ouvertures = [], matPlus, matMoins }) {
		const morceaux = []; // [de, a, bas, haut]
		let curseur = debut;
		for (const o of [...ouvertures].sort((a, b) => a.centre - b.centre)) {
			const a = o.centre - o.largeur / 2, b = o.centre + o.largeur / 2;
			morceaux.push([curseur, a, 0, HM]);
			if (o.bas > 0) morceaux.push([a, b, 0, o.bas]);
			morceaux.push([a, b, o.haut, HM]);
			curseur = b;
			// Obstacles : les fenêtres (les portes et l'entrée sont ouvertes, on passe)
			if (o.type === 'fenetre') {
				obstacles[etage].push(rect(axe, fixe, a, b));
				vitre(axe, fixe, o, base);
			}
			if (o.type === 'entree') porteEntree(scene, obstacles[etage], { fixe, o, base, signe: Math.sign(fixe) || 1 });
		}
		morceaux.push([curseur, fin, 0, HM]);

		const faces = axe === 'x'
			? [MAT.pierre, MAT.pierre, MAT.pierre, MAT.pierre, matPlus, matMoins]
			: [matPlus, matMoins, MAT.pierre, MAT.pierre, MAT.pierre, MAT.pierre];
		for (const [de, a, bas, haut] of morceaux) {
			if (a - de < 0.01) continue;
			const longueur = a - de, h = haut - bas, milieu = (de + a) / 2;
			const geo = axe === 'x' ? new THREE.BoxGeometry(longueur, h, EP) : new THREE.BoxGeometry(EP, h, longueur);
			geo.translate(axe === 'x' ? milieu : fixe, base + bas + h / 2, axe === 'x' ? fixe : milieu);
			coordonneesMonde(geo, axe, base);
			scene.add(new THREE.Mesh(geo, faces));
			if (bas === 0 && haut === HM) obstacles[etage].push(rect(axe, fixe, de, a));
			if (bas === 0) moulurerMur(axe, fixe, Math.max(de, debut + EP), Math.min(a, fin - EP), base, haut, matPlus, matMoins);
		}
	}

	/**
	 * Moulures en relief sur le bas d'un morceau de mur, côté salle seulement (pas sur la façade) :
	 * plinthe, panneaux de lambris encadrés, cimaise dorée.
	 */
	function moulurerMur(axe, fixe, de, a, base, haut, matPlus, matMoins) {
		if (a - de < 0.3) return;
		for (const [sens, mat] of [[1, matPlus], [-1, matMoins]]) {
			if (![...matMur.values()].includes(mat)) continue; // face extérieure (pierre) : rien
			const o = { axe, face: fixe + (sens * EP) / 2, sens, de, a };
			profilMural('plinthe', 'stuc', { ...o, y: base });
			if (haut < 1.1) continue; // sous une fenêtre : juste la plinthe
			profilMural('cimaise', 'or', { ...o, y: base + 1.0 });
			// panneaux de lambris : cadres d'environ 1,3 m, répartis régulièrement
			const n = Math.max(1, Math.round((a - de) / 1.5));
			const pas = (a - de) / n;
			for (let i = 0; i < n; i++) cadreMural({ ...o, de: de + i * pas + 0.14, a: de + (i + 1) * pas - 0.14, bas: base + 0.32, hautCadre: base + 0.84 });
		}
	}

	/** Rectangle d'obstacle autour d'un morceau de mur */
	function rect(axe, fixe, de, a) {
		return axe === 'x'
			? { x1: de, x2: a, z1: fixe - EP / 2, z2: fixe + EP / 2 }
			: { x1: fixe - EP / 2, x2: fixe + EP / 2, z1: de, z2: a };
	}

	/** Les textures de mur se répètent tous les 4 m et couvrent toute la hauteur, même pour un petit morceau */
	function coordonneesMonde(geo, axe, base) {
		const pos = geo.attributes.position, uv = geo.attributes.uv;
		for (let i = 0; i < pos.count; i++) {
			const le_long = axe === 'x' ? pos.getX(i) : pos.getZ(i);
			uv.setXY(i, le_long / 4, (pos.getY(i) - base) / HM);
		}
	}

	/** Vitre + croisillons blancs dans une fenêtre ou la porte d'entrée */
	function vitre(axe, fixe, o, base) {
		const h = o.haut - o.bas, y = base + o.bas + h / 2;
		const g = new THREE.Group();
		ajouter(g, new THREE.PlaneGeometry(o.largeur, h), MAT.verre);
		ajouter(g, new THREE.BoxGeometry(0.08, h, 0.1), o.type === 'entree' ? MAT.or : MAT.blanc);
		ajouter(g, new THREE.BoxGeometry(o.largeur, 0.08, 0.1), o.type === 'entree' ? MAT.or : MAT.blanc, 0, o.type === 'entree' ? 0.6 : h * 0.15);
		g.position.set(axe === 'x' ? o.centre : fixe, y, axe === 'x' ? fixe : o.centre);
		if (axe === 'z') g.rotation.y = Math.PI / 2;
		scene.add(g);
	}

	const matMur = new Map();
	const materiauMur = (salle) => {
		if (!matMur.has(salle.id)) matMur.set(salle.id, (() => { const t = tex.mur(salle.mur ?? '#e9dfc9'); return new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 0.8, roughness: 0.8 }); })());
		return matMur.get(salle.id);
	};

	// ------------------------------------------------------------ SALLES
	let graineTableau = 1;
	for (const salle of salles.filter((s) => !s.toit)) {
		const { cx, cz, base } = caseDe(salle);
		const e = salle.etage;

		// Sol (avec dalle en pierre dessous) et plafond
		// dalle de 0,6 m : son dessous reste au-dessus du plafond de l'étage inférieur (sinon les deux surfaces « clignotent »)
		const sol = ajouter(scene, new THREE.BoxGeometry(S, 0.6, S), [MAT.pierre, MAT.pierre, MAT.sols[salle.sol], MAT.pierre, MAT.pierre, MAT.pierre], cx, base - 0.3, cz);
		sol.userData.sol = true;
		const plaf = ajouter(scene, new THREE.PlaneGeometry(S, S), MAT.plafond, cx, base + HM, cz);
		plaf.rotation.x = Math.PI / 2;
		if (salle.id.startsWith('hall')) {
			const coupole = ajouter(scene, new THREE.CircleGeometry(4.5, 48), new THREE.MeshStandardMaterial({ map: tex.fresque(), emissive: '#3a2c10', emissiveIntensity: 0.4 }), cx, base + HM - 0.02, cz);
			coupole.rotation.x = Math.PI / 2;
			ajouter(scene, new THREE.TorusGeometry(4.6, 0.15, 8, 48), MAT.or, cx, base + HM - 0.05, cz).rotation.x = Math.PI / 2;
		}

		// Lumière chaude de la salle
		const lum = new THREE.PointLight('#ffc98a', 90, 22, 1.6);
		lum.position.set(cx, base + HM - 0.8, cz);
		scene.add(lum);
		lumieres.push(lum);

		// Murs : partagés (avec porte) ou extérieurs (avec fenêtres)
		const emplacements = []; // où accrocher les tableaux
		for (const cote of ['nord', 'sud', 'ouest', 'est']) {
			const axe = cote === 'nord' || cote === 'sud' ? 'x' : 'z';
			const signe = cote === 'sud' || cote === 'est' ? 1 : -1;
			const fixe = (axe === 'x' ? cz : cx) + (signe * S) / 2;
			const centre = axe === 'x' ? cx : cz;
			const autre = voisine(salle, cote);
			const ouvertures = [];

			if (autre) {
				ouvertures.push({ centre, largeur: LARGEUR_PORTE, bas: 0, haut: HAUTEUR_PORTE, type: 'porte' });
				emplacements.push({ cote, decalages: [-4.6, 4.6] });
			} else if (salle.entree && cote === 'sud') {
				ouvertures.push({ centre, largeur: 4, bas: 0, haut: 4.8, type: 'entree' });
				emplacements.push({ cote, decalages: [-4.6, 4.6] });
			} else if (salle.fenetres.includes(cote)) {
				for (const d of [-4.2, 0, 4.2]) ouvertures.push({ centre: centre + d, largeur: 2.2, bas: 1, haut: 4.8, type: 'fenetre' });
			} else {
				emplacements.push({ cote, decalages: [-4, 0, 4] });
			}

			// Mur extérieur : décor de façade (corniche, pilastres, soubassement)
			if (!autre) facade(scene, { axe, fixe, centre, signe, base, etage: e, ouvertures });
			// Un mur partagé n'est construit qu'une fois (par la salle à l'ouest ou au nord)
			if (autre && signe < 0) continue;
			const matIci = materiauMur(salle);
			const matLa = autre ? materiauMur(autre) : MAT.pierre;
			mur({
				axe, fixe, debut: centre - S / 2 - EP / 2, fin: centre + S / 2 + EP / 2, base, etage: e, ouvertures,
				matPlus: signe > 0 ? matLa : matIci,
				matMoins: signe > 0 ? matIci : matLa
			});
		}

		// Tableaux sur les murs, sculptures et vitrines au sol
		const placesMur = emplacements.flatMap((em) => em.decalages.map((d) => ({ cote: em.cote, d })));
		const placesSol = [[-3.5, 1.5], [3.5, 1.5], [-3.5, -2.5], [3.5, -2.5]];
		// une œuvre avec « place » imposée prend ce morceau de mur en priorité
		for (const oeuvre of salle.oeuvres.filter((o) => o.place)) {
			const i = placesMur.findIndex((p) => p.cote === oeuvre.place.cote && p.d === oeuvre.place.d);
			if (i >= 0) placesMur.splice(i, 1);
		}
		for (const oeuvre of salle.oeuvres) {
			if (oeuvre.type === 'tableau' && (oeuvre.place || placesMur.length)) {
				const place = oeuvre.place ?? placesMur.shift();
				tableau(salle, oeuvre, place, cx, cz, base, graineTableau++);
			} else if (placesSol.length) {
				const [dx, dz] = placesSol.shift();
				socle(salle, oeuvre, cx + dx, cz + dz, base);
			}
		}

		// Éléments spéciaux
		if (salle.escape) sallesEscape(cx, cz, base, e);
		if (salle.traversee) maquetteTunnel(cx, cz, base, e);
		if (salle.id === 'hall') gardien(cx + 3.5, cz + 4.5, base, e);
		if (salle.id === 'hall') banquette(cx - 4, cz + 4, base, e);
		decorerSalle(scene, obstacles, salle, cx, cz, base); // plantes, lustres, bancs… (decor.js)
	}

	// Statues du jardin : mêmes socles que dans le musée, aux positions de plan.js
	for (const oeuvre of jardin.oeuvres) socle(jardin, oeuvre, oeuvre.position[0], oeuvre.position[1], 0);

	// ------------------------------------------------------------ ŒUVRES
	function tableau(salle, oeuvre, place, cx, cz, base, graine) {
		const g = new THREE.Group();
		const l = 2.8, h = 2.1;
		if (oeuvre.discret) g.scale.setScalar(0.55); // petit tableau qu'on remarque à peine
		const toile = ajouter(g, new THREE.PlaneGeometry(l, h), (() => { const t = tex.tableau(oeuvre.motif, graine); return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 0.35, roughness: 0.7 }); })(), 0, 0, 0.06);
		// cadre doré : 4 baguettes
		for (const [w, hh, x, y] of [[l + 0.4, 0.2, 0, h / 2 + 0.1], [l + 0.4, 0.2, 0, -h / 2 - 0.1], [0.2, h, -l / 2 - 0.1, 0], [0.2, h, l / 2 + 0.1, 0]])
			ajouter(g, new THREE.BoxGeometry(w, hh, 0.14), MAT.or, x, y, 0.05);
		// cadre « ancien » : baguette intérieure en relief, perles d'angle et coquille au sommet
		for (const [w, hh, x, y] of [[l + 0.08, 0.05, 0, h / 2 + 0.02], [l + 0.08, 0.05, 0, -h / 2 - 0.02], [0.05, h, -l / 2 - 0.02, 0], [0.05, h, l / 2 + 0.02, 0]])
			ajouter(g, new THREE.BoxGeometry(w, hh, 0.18), MAT.laiton, x, y, 0.06);
		for (const sx of [-1, 1]) for (const sy of [-1, 1]) ajouter(g, new THREE.SphereGeometry(0.1, 10, 8), MAT.or, sx * (l / 2 + 0.1), sy * (h / 2 + 0.1), 0.13).scale.set(1, 1, 0.5);
		ajouter(g, new THREE.SphereGeometry(0.2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), MAT.or, 0, h / 2 + 0.18, 0.1).scale.set(1.3, 0.8, 0.4);
		// cartel
		ajouter(g, new THREE.PlaneGeometry(0.9, 0.22), new THREE.MeshStandardMaterial({ map: tex.cartel(oeuvre.annee, oeuvre.discret ? '???' : oeuvre.titre.fr, oeuvre.fiction) }), l / 2 + 0.2 - 0.45, -h / 2 - 0.6, 0.03);
		// petite lampe de tableau
		ajouter(g, new THREE.BoxGeometry(1.2, 0.06, 0.25), MAT.or, 0, h / 2 + 0.35, 0.2);

		const [px, pz, rot, nx, nz] = positionMurale(place, cx, cz);
		g.position.set(px + nx * (EP / 2 + 0.02), base + (oeuvre.discret ? 2.1 : 2.7), pz + nz * (EP / 2 + 0.02));
		g.rotation.y = rot;
		scene.add(g);
		// un tableau « lien » ouvre un site au clic ; il n'est pas dans la visite guidée
		// (toile : le moteur y pose le calque des « tableaux vivants » quand on la regarde)
		marquer(toile, oeuvre.lien ? { type: 'lien', oeuvre, salle, toile } : { type: 'oeuvre', oeuvre, salle, toile });
		if (!oeuvre.discret) visiteGuidee.push({ oeuvre, salle, position: [px + nx * 5, base, pz + nz * 5], regard: [px, base + 2.4, pz] });
	}

	/** Point du mur (côté intérieur), rotation et normale vers l'intérieur de la salle */
	function positionMurale({ cote, d }, cx, cz) {
		const s = S / 2;
		if (cote === 'nord') return [cx + d, cz - s, 0, 0, 1];
		if (cote === 'sud') return [cx + d, cz + s, Math.PI, 0, -1];
		if (cote === 'ouest') return [cx - s, cz + d, Math.PI / 2, 1, 0];
		return [cx + s, cz + d, -Math.PI / 2, -1, 0];
	}

	function socle(salle, oeuvre, x, z, base) {
		ajouter(scene, new THREE.BoxGeometry(0.9, 1.1, 0.9), MAT.marbreNoir, x, base + 0.55, z);
		ajouter(scene, new THREE.BoxGeometry(1.05, 0.08, 1.05), MAT.or, x, base + 1.12, z);
		let objet;
		if (oeuvre.type === 'buste') {
			// buste à l'antique (sculptures.js) : marbre + couronne de laurier dorée
			const buste = construireBuste(MAT.marbreBlanc, MAT.or);
			buste.position.set(x, base + 1.16, z);
			scene.add(buste);
			objet = buste.children[0];
			marquer(buste.children[1], { type: 'oeuvre', oeuvre, salle });
			// cordon de velours autour (4 potelets dorés)
			const coins = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * 1.05, z + b * 1.05]);
			coins.forEach(([px, pz], i) => {
				ajouter(scene, new THREE.CylinderGeometry(0.04, 0.12, 0.95, 10), MAT.or, px, base + 0.48, pz);
				ajouter(scene, new THREE.SphereGeometry(0.07, 10, 8), MAT.or, px, base + 0.98, pz);
				const [qx, qz] = coins[(i + 1) % 4];
				const corde = ajouter(scene, new THREE.CylinderGeometry(0.025, 0.025, 2.1, 6), MAT.velours, (px + qx) / 2, base + 0.82, (pz + qz) / 2);
				corde.rotation.set(px === qx ? Math.PI / 2 : 0, 0, px === qx ? 0 : Math.PI / 2);
			});
		} else if (oeuvre.type === 'relique') {
			// relique de 2026 (reliques.js) : sur un coussin de velours, sous une cloche de verre
			ajouter(scene, new THREE.CylinderGeometry(0.4, 0.42, 0.06, 32), MAT.velours, x, base + 1.19, z);
			const relique = construireRelique(oeuvre.objet);
			relique.position.set(x, base + 1.22, z);
			relique.rotation.y = oeuvre.orientation ?? 0;
			scene.add(relique);
			objet = ajouter(scene, new THREE.CylinderGeometry(0.43, 0.43, 0.82, 32, 1, true), MAT.verre, x, base + 1.63, z);
			ajouter(scene, new THREE.SphereGeometry(0.43, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), MAT.verre, x, base + 2.04, z);
			ajouter(scene, new THREE.SphereGeometry(0.05, 12, 8), MAT.or, x, base + 2.5, z); // bouton de la cloche
			ajouter(scene, new THREE.TorusGeometry(0.43, 0.015, 6, 40), MAT.or, x, base + 1.22, z).rotation.x = Math.PI / 2;
		} else {
			// vitrine : cube de verre + objet du futur qui tourne et brille
			ajouter(scene, new THREE.BoxGeometry(0.9, 1, 0.9), MAT.verre, x, base + 1.66, z);
			objet = ajouter(scene, new THREE.IcosahedronGeometry(0.28, 0), new THREE.MeshStandardMaterial({ color: '#7cc4f5', emissive: '#2a7fff', emissiveIntensity: 1.5, flatShading: true }), x, base + 1.66, z);
			objet.userData.tourne = true;
		}
		marquer(objet, { type: 'oeuvre', oeuvre, salle });
		const demi = oeuvre.type === 'buste' ? 1.15 : 0.6; // le cordon agrandit la zone interdite
		obstacles[salle.etage].push({ x1: x - demi, x2: x + demi, z1: z - demi, z2: z + demi });
		visiteGuidee.push({ oeuvre, salle, position: [x, base, z + 2.6], regard: [x, base + 1.7, z] });
	}

	function marquer(mesh, interaction) {
		mesh.userData.interaction = interaction;
		interactifs.push(mesh);
	}

	// ------------------------------------------------------------ ÉLÉMENTS SPÉCIAUX
	function sallesEscape(cx, cz, base, etage) {
		// trois terminaux face au hall + une porte de coffre au mur nord
		[-3.5, 0, 3.5].forEach((dx, i) => {
			const x = cx + dx, z = cz + 1;
			ajouter(scene, new THREE.BoxGeometry(1.6, 1, 0.8), MAT.marbreNoir, x, base + 0.5, z);
			const ecran = ajouter(scene, new THREE.PlaneGeometry(1.2, 0.75), new THREE.MeshStandardMaterial({ map: tex.ecranTerminal(['ARCHIVE_2046', 'COFFRE.SYS', 'JOURNAUX.LOG'][i]), emissive: '#ffffff', emissiveIntensity: 0.6 }), x, base + 1.5, z - 0.2);
			ecran.rotation.x = -0.2;
			ecran.material.emissiveMap = ecran.material.map;
			marquer(ecran, { type: 'escape' });
			obstacles[etage].push({ x1: x - 0.9, x2: x + 0.9, z1: z - 0.5, z2: z + 0.5 });
		});
		const coffre = ajouter(scene, new THREE.CylinderGeometry(1.6, 1.6, 0.3, 48), MAT.or, cx, base + 2.6, cz - S / 2 + 0.4);
		coffre.rotation.x = Math.PI / 2;
		ajouter(scene, new THREE.TorusGeometry(0.6, 0.08, 8, 24), MAT.marbreNoir, cx, base + 2.6, cz - S / 2 + 0.6);
		marquer(coffre, { type: 'escape' });
		const lum = new THREE.PointLight('#4dff88', 25, 10, 1.5);
		lum.position.set(cx, base + 2.5, cz + 1);
		scene.add(lum);
	}

	function maquetteTunnel(cx, cz, base, etage) {
		// maquette détaillée en coupe (manche.js) : côtes, mer, géologie, tubes et trains
		const { cliquables, obstacle } = construireManche(scene, { x: cx, y: base, z: cz + 2 });
		for (const m of cliquables) marquer(m, { type: 'traversee' });
		obstacles[etage].push(obstacle);
	}

	function peintre(x, z, base) {
		const bois = new THREE.MeshStandardMaterial({ color: '#8a5a32', roughness: 0.8 });
		// chevalet (3 pieds) et toile tournée vers le peintre (donc vers le visiteur derrière lui)
		const chevalet = new THREE.Group();
		chevalet.position.set(x, base, z + 0.8);
		chevalet.rotation.y = Math.PI;
		scene.add(chevalet);
		for (const [px, pz, rx, rz] of [[-0.42, 0, 0.06, -0.1], [0.42, 0, 0.06, 0.1], [0, -0.38, -0.3, 0]]) {
			const pied = ajouter(chevalet, new THREE.BoxGeometry(0.045, 2.05, 0.045), bois, px, 1.0, pz);
			pied.rotation.set(rx, 0, rz);
		}
		ajouter(chevalet, new THREE.BoxGeometry(1.0, 0.04, 0.12), bois, 0, 1.0, 0.2); // tablette
		ajouter(chevalet, new THREE.BoxGeometry(0.12, 0.06, 0.1), bois, 0, 1.86, 0.17); // serre-toile
		const toile = new THREE.Group();
		toile.position.set(0, 1.42, 0.2);
		toile.rotation.x = -0.1;
		chevalet.add(toile);
		ajouter(toile, new THREE.BoxGeometry(1.08, 0.82, 0.03), new THREE.MeshStandardMaterial({ color: '#efe6cf', roughness: 0.9 }), 0, 0, -0.016);
		const peinture = tex.tableau('jardinPeintre', 7);
		ajouter(toile, new THREE.PlaneGeometry(1.04, 0.78), new THREE.MeshStandardMaterial({ map: peinture, emissiveMap: peinture, emissive: '#ffffff', emissiveIntensity: 0.25, roughness: 0.75 }), 0, 0, 0.001);
		// pots de peinture et chiffon au pied du chevalet
		['#d1342f', '#f2c14e', '#3f7a3a', '#3b6fb6'].forEach((couleur, i) => {
			ajouter(scene, new THREE.CylinderGeometry(0.05, 0.05, 0.1, 12), new THREE.MeshStandardMaterial({ color: '#d9d4c7', metalness: 0.5, roughness: 0.4 }), x + 0.55 + (i % 2) * 0.13, base + 0.05, z + 0.55 + Math.floor(i / 2) * 0.13);
			ajouter(scene, new THREE.CylinderGeometry(0.044, 0.044, 0.01, 12), new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.3 }), x + 0.55 + (i % 2) * 0.13, base + 0.1, z + 0.55 + Math.floor(i / 2) * 0.13);
		});

		// le peintre : béret, blouse, écharpe ; palette dans une main, pinceau dans l'autre
		const g = creerPersonnage({ graine: 77, couleur: '#3b5a7a', chapeau: 'beret', echarpe: true, lunettes: true, sacADos: false, audioguide: false, jupe: false, coiffure: 'court' });
		g.position.set(x, base, z);
		g.rotation.y = 0; // regarde le chevalet et le jardin (vers +z)
		g.userData.figeBras = true;
		g.userData.immobile = true;
		g.userData.lacetRepos = 0;
		scene.add(g);
		const [brasPalette, brasPinceau] = g.userData.parties.bras;
		brasPalette.rotation.set(-0.55, 0, 0.15);
		brasPalette.userData.coude.rotation.x = -1.35;
		const palette = ajouter(brasPalette.userData.coude, new THREE.CylinderGeometry(0.13, 0.13, 0.012, 24), new THREE.MeshStandardMaterial({ color: '#c79a5b', roughness: 0.6 }), 0.06, -0.36, 0.06);
		palette.rotation.set(Math.PI / 2 - 0.4, 0, 0);
		['#d1342f', '#f2c14e', '#3f7a3a', '#3b6fb6', '#f7f4ee'].forEach((couleur, i) => {
			const a = i * 0.9;
			ajouter(palette, new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.3 }), Math.cos(a) * 0.08, 0.008, Math.sin(a) * 0.08).scale.y = 0.4;
		});
		const pinceau = ajouter(brasPinceau.userData.coude, new THREE.CylinderGeometry(0.006, 0.009, 0.26, 8), new THREE.MeshStandardMaterial({ color: '#7a1f2b' }), 0, -0.44, 0.03);
		ajouter(pinceau, new THREE.ConeGeometry(0.012, 0.04, 8), new THREE.MeshStandardMaterial({ color: '#3f7a3a' }), 0, -0.14, 0).rotation.x = Math.PI;
		// il peint : petites touches du bras, puis il recule la tête pour juger
		g.userData.anime = (t) => {
			brasPinceau.rotation.x = -1.05 + Math.sin(t * 2.6) * 0.1;
			brasPinceau.rotation.z = -0.15 + Math.sin(t * 0.9) * 0.18;
			brasPinceau.userData.coude.rotation.x = -0.35 + Math.sin(t * 2.6 + 1) * 0.12;
		};
		pnjs.push({
			groupe: g,
			donnees: {
				etage: 2,
				fr: 'Je peins le jardin à la française tel qu’il est en 2026. En 2046, on me demande encore pourquoi je ne laisse pas une IA le faire… Parce que j’aime les taches de peinture !',
				en: 'I’m painting the French garden as it is in 2026. In 2046, people still ask why I don’t let an AI do it… Because I love paint stains!'
			}
		});
		obstacles[2].push({ x1: x - 0.5, x2: x + 0.85, z1: z - 0.45, z2: z + 1.25 });
	}

	function banquette(x, z, base, etage) {
		ajouter(scene, new THREE.BoxGeometry(2.4, 0.45, 0.8), new THREE.MeshStandardMaterial({ color: '#7a1f2b', roughness: 0.9 }), x, base + 0.45, z);
		ajouter(scene, new THREE.BoxGeometry(2.4, 0.25, 0.8), MAT.or, x, base + 0.12, z);
		obstacles[etage].push({ x1: x - 1.3, x2: x + 1.3, z1: z - 0.5, z2: z + 0.5 });
	}

	// ------------------------------------------------------------ PERSONNAGES
	function gardien(x, z, base, etage) {
		const g = creerPersonnage({ couleur: '#1d2d50', uniforme: true, coiffure: 'court', lunettes: false, sacADos: false, echarpe: false, audioguide: false, jupe: false, taille: 1.04, graine: 99 });
		g.position.set(x, base, z);
		g.rotation.y = -0.6;
		scene.add(g);
		g.traverse((m) => m.isMesh && marquer(m, { type: 'gardien' }));
		pnjs.push({ groupe: g, donnees: null }); // animé comme les visiteurs, mais sans bulle
		obstacles[etage].push({ x1: x - 0.4, x2: x + 0.4, z1: z - 0.4, z2: z + 0.4 });
	}

	pnj.forEach((p, i) => {
		// tout ce qui est précisé dans plan.js (coiffure, lunettes…) l'emporte sur le hasard
		const g = creerPersonnage({ graine: i * 7 + 3, ...p });
		const base = p.etage * H;
		g.position.set(p.position[0], base, p.position[1]);
		g.rotation.y = p.regard ?? i * 2.39; // angle (radians) vers lequel il regarde
		scene.add(g);
		pnjs.push({ groupe: g, donnees: p });
		obstacles[p.etage].push({ x1: p.position[0] - 0.4, x2: p.position[0] + 0.4, z1: p.position[1] - 0.4, z2: p.position[1] + 0.4 });
	});

	// ------------------------------------------------------------ EASTER EGG : LE COUPLE G&G
	// Assis sur la margelle du bassin du jardin (centre (0, 40), margelle à 6,2 m, dessus à 0,88 m),
	// côté musée, en diagonale : une fille brune et un garçon brun, tous deux à lunettes,
	// qui se tiennent la main. Une seule bulle pour les deux : « G&G <3 ».
	{
		const angle = -Math.PI * 0.75, rayonMargelle = 6.12, dessus = 0.88;
		const couple = new THREE.Group();
		couple.position.set(Math.cos(angle) * rayonMargelle, 0, 40 + Math.sin(angle) * rayonMargelle);
		couple.rotation.y = Math.atan2(Math.cos(angle), Math.sin(angle)); // dos au bassin, face au musée
		scene.add(couple);
		const assis = (options, x) => {
			const g = creerPersonnage({ assis: true, lunettes: '#2a1a12', sacADos: false, echarpe: false, audioguide: false, chapeau: null, ...options });
			g.position.set(x, dessus - HAUTEUR_ASSISE * g.scale.x, 0);
			g.userData.immobile = true;
			couple.add(g);
			pnjs.push({ groupe: g, donnees: null }); // animé (respiration, clignements), sans bulle propre
			return g;
		};
		const fille = assis({ graine: 1404, peau: '#f1cfb0', cheveux: '#3a2416', coiffure: 'long', couleur: '#7a2e4a', pantalon: '#2a3a5a', chaussures: '#e8e4dc', yeux: '#4a2f1a', taille: 0.95 }, -0.29);
		const garcon = assis({ graine: 1405, peau: '#e0b48f', cheveux: '#3a2416', coiffure: 'court', couleur: '#2f4a6b', pantalon: '#2a2a33', chaussures: '#151515', yeux: '#4a2f1a', taille: 1.02, chemise: true }, 0.29);
		// ils se tiennent la main entre eux deux…
		const [, mainFille] = fille.userData.parties.bras, [mainGarcon] = garcon.userData.parties.bras;
		mainFille.rotation.set(-0.3, 0, 0.5);
		mainGarcon.rotation.set(-0.3, 0, -0.5);
		// … et se regardent (la tête de la fille penche vers l'épaule du garçon)
		fille.userData.parties.tete.rotation.z = -0.18;
		fille.userData.lacetRepos = 0.55;
		garcon.userData.lacetRepos = -0.5;
		// la bulle partagée : un « PNJ » invisible au centre du couple (le bassin bloque déjà le passage)
		pnjs.push({ groupe: couple, donnees: { etage: 0, fr: 'G&G <3', en: 'G&G <3' } });
	}

	// ------------------------------------------------------------ TOIT-TERRASSE
	const toit = salles.find((s) => s.toit);
	const baseToit = toit.etage * H;
	const casesToit = sallesEtage(1).map((s) => s.cellule);
	const estToit = (x, z) => casesToit.some(([a, b]) => a === x && b === z);
	for (const [a, b] of casesToit) {
		ajouter(scene, new THREE.BoxGeometry(S + EP, 0.6, S + EP), [MAT.pierre, MAT.pierre, MAT.sols.marbre, MAT.pierre, MAT.pierre, MAT.pierre], a * S, baseToit - 0.3, b * S);
		// balustrade sur les bords extérieurs
		for (const [cote, [dx, dz]] of Object.entries(DIRECTIONS)) {
			if (estToit(a + dx, b + dz)) continue;
			const axe = dx === 0 ? 'x' : 'z';
			const fixe = axe === 'x' ? b * S + (dz * S) / 2 : a * S + (dx * S) / 2;
			const centre = axe === 'x' ? a * S : b * S;
			const geo = axe === 'x' ? new THREE.BoxGeometry(S + EP, 0.15, 0.5) : new THREE.BoxGeometry(0.5, 0.15, S + EP);
			ajouter(scene, geo, MAT.blanc, axe === 'x' ? centre : fixe, baseToit + 1.05, axe === 'x' ? fixe : centre);
			for (let k = -S / 2 + 0.4; k <= S / 2; k += 0.5) {
				ajouter(scene, new THREE.CylinderGeometry(0.08, 0.12, 0.95, 8), MAT.blanc, axe === 'x' ? centre + k : fixe, baseToit + 0.5, axe === 'x' ? fixe : centre + k);
			}
			obstacles[2].push(rect(axe, fixe, centre - S / 2 - EP, centre + S / 2 + EP));
			void cote;
		}
	}
	// pots de buis taillés en boule
	for (const [x, z] of [[-18, -5], [-18, 5], [18, -5], [18, 5], [-5, -18], [5, -18]]) {
		ajouter(scene, new THREE.CylinderGeometry(0.4, 0.3, 0.6, 12), MAT.pierre, x, baseToit + 0.3, z);
		ajouter(scene, new THREE.SphereGeometry(0.6, 16, 12), MAT.haie, x, baseToit + 1.1, z);
		obstacles[2].push({ x1: x - 0.6, x2: x + 0.6, z1: z - 0.6, z2: z + 0.6 });
	}
	// télescope : une lunette astronomique ancienne en laiton, sur monture équatoriale et trépied en bois
	const telescope = construireTelescope();
	telescope.position.set(6, baseToit, 4);
	telescope.rotation.y = -0.6;
	scene.add(telescope);
	telescope.traverse((m) => m.isMesh && marquer(m, { type: 'telescope' }));
	obstacles[2].push({ x1: 5.4, x2: 6.6, z1: 3.4, z2: 4.6 });

	// peintre en plein air : face au jardin, il peint le jardin à la française sur son chevalet
	peintre(-3, 5.15, baseToit);

	// ------------------------------------------------------------ CIEL ÉTOILÉ
	const etoiles = [];
	for (let i = 0; i < 1500; i++) {
		const az = Math.random() * Math.PI * 2, haut = Math.asin(Math.random() * 0.95 + 0.05);
		etoiles.push(Math.cos(haut) * Math.sin(az) * 400, Math.sin(haut) * 400, -Math.cos(haut) * Math.cos(az) * 400);
	}
	const geoEtoiles = new THREE.BufferGeometry();
	geoEtoiles.setAttribute('position', new THREE.Float32BufferAttribute(etoiles, 3));
	const matEtoiles = new THREE.PointsMaterial({ color: '#ffffff', size: 1.3, sizeAttenuation: false, fog: false });
	ciel.etoiles.push(matEtoiles); // elles s'effacent à l'aube
	scene.add(new THREE.Points(geoEtoiles, matEtoiles));

	// constellations : étoiles plus brillantes + traits
	const directionCiel = (azDeg, hautDeg, r = 390) => {
		const az = THREE.MathUtils.degToRad(azDeg), h = THREE.MathUtils.degToRad(hautDeg);
		return new THREE.Vector3(Math.cos(h) * Math.sin(az) * r, Math.sin(h) * r, -Math.cos(h) * Math.cos(az) * r);
	};
	const traitsConstellations = {};
	for (const c of constellations) {
		const pts = c.etoiles.map(([dx, dy]) => directionCiel(c.azimut + dx * 0.9, c.hauteur + dy * 0.9));
		const geoB = new THREE.BufferGeometry().setFromPoints(pts);
		const matB = new THREE.PointsMaterial({ color: '#fff4c8', size: 4, sizeAttenuation: false, fog: false });
		ciel.etoiles.push(matB);
		scene.add(new THREE.Points(geoB, matB));
		const segments = c.liens.flatMap(([a, b]) => [pts[a], pts[b]]);
		const traits = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(segments), new THREE.LineBasicMaterial({ color: '#f2c14e', transparent: true, opacity: 0.18, fog: false }));
		traits.material.userData.base = 0.18;
		ciel.traits.push(traits.material);
		scene.add(traits);
		const moy = c.etoiles.reduce((m, [dx, dy]) => [m[0] + dx / c.etoiles.length, m[1] + dy / c.etoiles.length], [0, 0]);
		traitsConstellations[c.id] = { traits, centre: directionCiel(c.azimut + moy[0] * 0.9, c.hauteur + moy[1] * 0.9 - 6) };
	}

	// ------------------------------------------------------------ ASCENSEUR (ascenseur.js)
	// une gaine vitrée au centre des halls, du rez-de-chaussée au toit, et sa cabine
	const ascenseur = construireAscenseur(scene, obstacles, (mesh, etage) => marquer(mesh, { type: 'ascenseur', etage }));

	// ------------------------------------------------------------ JARDIN À LA FRANÇAISE
	construireJardin(scene, obstacles[0]); // jardin.js

	fusionnerMoulures(scene); // toutes les moulures des salles en 2 maillages
	ciel.maj(); // premier calcul du ciel, une fois toutes les étoiles connues
	return { obstacles, interactifs, visiteGuidee, pnjs, traitsConstellations, telescope, ascenseur, ciel };
}

/**
 * Lunette astronomique « à l'ancienne » :
 *  - trépied en bois verni (pieds à deux montants, sabots de laiton) et tablette à oculaires ;
 *  - tête équatoriale en laiton, axe incliné, barre et contrepoids ;
 *  - tube en laiton cerclé de bagues sombres, pare-buée à l'avant, objectif bleuté,
 *    porte-oculaire à crémaillère et petite lunette chercheuse.
 * Tout est dans un groupe : on peut le déplacer ou le tourner d'un bloc.
 */
function construireTelescope() {
	const g = new THREE.Group();
	const laiton = new THREE.MeshStandardMaterial({ color: '#c9a040', metalness: 0.85, roughness: 0.28 });
	const bague = new THREE.MeshStandardMaterial({ color: '#2a2018', metalness: 0.5, roughness: 0.4 });
	const boisVerni = new THREE.MeshStandardMaterial({ color: '#6a3f22', roughness: 0.45 });
	const verre = new THREE.MeshStandardMaterial({ color: '#6fa8d6', metalness: 0.2, roughness: 0.05, emissive: '#1a3a5a', emissiveIntensity: 0.4 });
	// trépied : chaque pied = deux montants qui se rejoignent, avec un sabot
	const hauteurTete = 1.35;
	for (let i = 0; i < 3; i++) {
		const a = (i / 3) * Math.PI * 2, pied = new THREE.Group();
		pied.position.set(0, hauteurTete, 0);
		pied.rotation.y = a;
		g.add(pied);
		const incline = new THREE.Group();
		incline.rotation.x = 0.36; // les pieds s'écartent vers l'extérieur
		pied.add(incline);
		for (const dx of [-0.035, 0.035]) ajouter(incline, new THREE.BoxGeometry(0.035, 1.45, 0.05), boisVerni, dx, -0.72, 0);
		ajouter(incline, new THREE.BoxGeometry(0.06, 0.1, 0.06), laiton, 0, -1.46, 0); // sabot
		ajouter(incline, new THREE.BoxGeometry(0.1, 0.04, 0.06), laiton, 0, -0.06, 0); // charnière
	}
	// tablette triangulaire entre les pieds, avec deux oculaires de rechange
	const tablette = ajouter(g, new THREE.CylinderGeometry(0.28, 0.28, 0.025, 3), boisVerni, 0, 0.62, 0);
	tablette.rotation.y = Math.PI / 6;
	for (const [x, z] of [[0.08, 0.02], [-0.06, 0.07]]) ajouter(g, new THREE.CylinderGeometry(0.022, 0.022, 0.07, 12), laiton, x, 0.67, z);
	// tête de monture
	ajouter(g, new THREE.CylinderGeometry(0.11, 0.13, 0.08, 20), laiton, 0, hauteurTete + 0.02, 0);
	const tete = new THREE.Group();
	tete.position.set(0, hauteurTete + 0.1, 0);
	tete.rotation.x = -0.85; // axe polaire incliné (latitude de Paris)
	g.add(tete);
	ajouter(tete, new THREE.CylinderGeometry(0.06, 0.07, 0.3, 16), laiton, 0, 0.12, 0);
	ajouter(tete, new THREE.CylinderGeometry(0.1, 0.1, 0.03, 24), bague, 0, 0.0, 0); // cercle horaire
	// axe de déclinaison : barre de contrepoids d'un côté, tube de l'autre
	const decl = new THREE.Group();
	decl.position.set(0, 0.3, 0);
	tete.add(decl);
	const barre = ajouter(decl, new THREE.CylinderGeometry(0.018, 0.018, 0.65, 10), laiton, -0.3, 0, 0);
	barre.rotation.z = Math.PI / 2;
	const contrepoids = ajouter(decl, new THREE.CylinderGeometry(0.07, 0.07, 0.1, 18), bague, -0.55, 0, 0);
	contrepoids.rotation.z = Math.PI / 2;
	// le tube optique, pointé vers le ciel
	const tube = new THREE.Group();
	tube.position.set(0.12, 0, 0);
	tube.rotation.x = 1.6; // en coordonnées de la tête : vise haut vers le ciel
	decl.add(tube);
	ajouter(tube, new THREE.CylinderGeometry(0.085, 0.07, 1.6, 28), laiton, 0, 0.1, 0);
	for (const y of [-0.55, -0.1, 0.35, 0.78]) ajouter(tube, new THREE.CylinderGeometry(0.09, 0.09, 0.035, 28), bague, 0, y, 0);
	ajouter(tube, new THREE.CylinderGeometry(0.11, 0.095, 0.3, 28, 1, true), laiton, 0, 1.03, 0).material = Object.assign(laiton.clone(), { side: THREE.DoubleSide }); // pare-buée
	ajouter(tube, new THREE.CircleGeometry(0.083, 28), verre, 0, 0.95, 0).rotation.x = -Math.PI / 2; // objectif
	// colliers qui tiennent le tube sur la monture
	for (const y of [-0.15, 0.3]) ajouter(tube, new THREE.TorusGeometry(0.09, 0.012, 8, 28), bague, 0, y, 0).rotation.x = Math.PI / 2;
	// porte-oculaire à crémaillère, oculaire et sa molette
	ajouter(tube, new THREE.CylinderGeometry(0.035, 0.045, 0.22, 16), laiton, 0, -0.78, 0);
	ajouter(tube, new THREE.CylinderGeometry(0.028, 0.028, 0.1, 16), bague, 0, -0.93, 0);
	const molette = ajouter(tube, new THREE.CylinderGeometry(0.03, 0.03, 0.12, 12), laiton, 0.05, -0.74, 0);
	molette.rotation.z = Math.PI / 2;
	// lunette chercheuse fixée sur le dessus
	ajouter(tube, new THREE.CylinderGeometry(0.022, 0.018, 0.4, 14), laiton, 0, 0.2, 0.13);
	for (const y of [0.05, 0.33]) ajouter(tube, new THREE.BoxGeometry(0.015, 0.02, 0.06), bague, 0, y, 0.1);
	return g;
}
