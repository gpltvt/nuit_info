// ================================================================
// 🪴 DÉTAILS DU MUSÉE : tout ce qui rend les salles vivantes et la façade crédible.
//  - dans les salles : corniche, plantes, lustres, bancs, caméras, accueil,
//    étagères d'archives, panneau « Sortie »
//  - dehors : façade (pilastres, corniches qui cachent l'épaisseur des planchers,
//    soubassement) et porte d'entrée à colonnes, ouverte sur le jardin
// Chaque élément solide ajoute un rectangle à `obstacles` (collisions).
// ================================================================
import * as THREE from 'three';
import * as tex from './textures.js';
import { MAT, ajouter, carre } from './materiaux.js';
import { TAILLE_CASE as S, HAUTEUR_ETAGE as H, HAUTEUR_MUR as HM } from './plan.js';

const EP = 0.4; // épaisseur des murs (comme construction.js)
const INT = S / 2 - EP / 2; // distance du centre d'une salle à la face intérieure de ses murs

// ------------------------------------------------------------ OBJETS RÉUTILISABLES
/** Plante en pot (ficus taillé) */
function plante(scene, x, y, z) {
	ajouter(scene, new THREE.CylinderGeometry(0.38, 0.28, 0.7, 14), MAT.marbreBlanc, x, y + 0.35, z);
	ajouter(scene, new THREE.CylinderGeometry(0.34, 0.34, 0.05, 14), MAT.terre, x, y + 0.68, z);
	ajouter(scene, new THREE.CylinderGeometry(0.04, 0.06, 0.9, 6), MAT.bois, x, y + 1.1, z);
	for (const [dx, dy, dz, r] of [[0, 1.75, 0, 0.5], [0.25, 1.5, 0.15, 0.35], [-0.22, 1.55, -0.1, 0.38]]) ajouter(scene, new THREE.IcosahedronGeometry(r, 1), MAT.feuillage, x + dx, y + dy, z + dz);
}

/** Lustre doré à bougies */
function lustre(scene, x, y, z) {
	ajouter(scene, new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), MAT.or, x, y - 0.45, z);
	ajouter(scene, new THREE.SphereGeometry(0.18, 12, 10), MAT.or, x, y - 0.95, z);
	ajouter(scene, new THREE.TorusGeometry(0.85, 0.04, 8, 32), MAT.or, x, y - 1.05, z).rotation.x = Math.PI / 2;
	for (let i = 0; i < 10; i++) {
		const a = (i / 10) * Math.PI * 2;
		ajouter(scene, new THREE.CylinderGeometry(0.025, 0.025, 0.16, 6), MAT.blanc, x + Math.cos(a) * 0.85, y - 0.95, z + Math.sin(a) * 0.85);
		ajouter(scene, new THREE.SphereGeometry(0.05, 8, 6), MAT.lampe, x + Math.cos(a) * 0.85, y - 0.84, z + Math.sin(a) * 0.85);
	}
}

/** Banc de musée en velours (assise + pieds dorés), orienté selon x */
function banquette(scene, obstacles, x, y, z) {
	ajouter(scene, new THREE.BoxGeometry(2.4, 0.22, 0.75), MAT.velours, x, y + 0.45, z);
	for (const dx of [-1.05, 1.05]) for (const dz of [-0.28, 0.28]) ajouter(scene, new THREE.CylinderGeometry(0.04, 0.03, 0.34, 6), MAT.or, x + dx, y + 0.17, z + dz);
	obstacles.push({ x1: x - 1.3, x2: x + 1.3, z1: z - 0.5, z2: z + 0.5 });
}

/** Petite caméra de surveillance au plafond, dans un coin, avec sa diode rouge */
function camera(scene, x, y, z, angle) {
	const g = new THREE.Group();
	ajouter(g, new THREE.BoxGeometry(0.08, 0.3, 0.08), MAT.blanc, 0, 0.15, 0);
	const corps = ajouter(g, new THREE.BoxGeometry(0.18, 0.16, 0.42), MAT.blanc, 0, 0, 0.12);
	corps.rotation.x = 0.4;
	ajouter(g, new THREE.SphereGeometry(0.025, 6, 6), new THREE.MeshStandardMaterial({ color: '#ff2020', emissive: '#ff2020', emissiveIntensity: 2 }), 0.06, 0.02, 0.34);
	g.position.set(x, y - 0.3, z);
	g.rotation.y = angle;
	scene.add(g);
}

/** Panneau texte plat (enseigne) */
function panneau(scene, texte, x, y, z, rotY, l = 1.6, h = 0.3, fond, couleur) {
	const p = ajouter(scene, new THREE.PlaneGeometry(l, h), new THREE.MeshStandardMaterial({ map: tex.enseigne(texte, fond, couleur), emissive: '#ffffff', emissiveIntensity: 0.25 }), x, y, z);
	p.material.emissiveMap = p.material.map;
	p.rotation.y = rotY;
	return p;
}

// ------------------------------------------------------------ DANS LES SALLES
/** Ajoute les détails d'une salle (appelé pour chaque salle de plan.js, sauf le toit) */
export function decorerSalle(scene, obstacles, salle, cx, cz, base) {
	const haut = base + HM;

	// corniche moulurée en haut des murs (blanche + filet doré)
	for (const [axeX, signe] of [[true, -1], [true, 1], [false, -1], [false, 1]]) {
		const geo = axeX ? new THREE.BoxGeometry(S - EP, 0.28, 0.22) : new THREE.BoxGeometry(0.22, 0.28, S - EP);
		const x = axeX ? cx : cx + signe * (INT - 0.11), z = axeX ? cz + signe * (INT - 0.11) : cz;
		ajouter(scene, geo, MAT.blanc, x, haut - 0.14, z);
		const filet = axeX ? new THREE.BoxGeometry(S - EP, 0.05, 0.26) : new THREE.BoxGeometry(0.26, 0.05, S - EP);
		ajouter(scene, filet, MAT.or, x, haut - 0.3, z);
	}

	// plantes dans les coins (sauf dans la salle des archives, pleine d'étagères)
	if (!salle.escape) for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
		const x = cx + sx * (INT - 0.6), z = cz + sz * (INT - 0.6);
		plante(scene, x, base, z);
		obstacles[salle.etage].push(carre(x, z, 0.45));
	}

	const galerie = salle.sol === 'parquet';
	// lustre au centre des galeries et de la salle des voyages (les halls ont leur coupole et l'ascenseur)
	if (galerie || salle.traversee) lustre(scene, cx, haut, cz);
	// banc au milieu des galeries, pour admirer les œuvres
	if (galerie) banquette(scene, obstacles[salle.etage], cx, base, cz - 0.5);
	// caméra de surveillance dans un coin
	if (galerie || salle.escape) camera(scene, cx - INT + 0.4, haut, cz - INT + 0.4, Math.PI / 4);

	if (salle.id === 'hall') {
		// banque d'accueil
		const x = cx + 4.6, z = cz - 3.4;
		ajouter(scene, new THREE.BoxGeometry(3, 1.05, 0.9), MAT.boisClair, x, base + 0.53, z);
		ajouter(scene, new THREE.BoxGeometry(3.2, 0.08, 1.05), MAT.marbreNoir, x, base + 1.09, z);
		panneau(scene, 'ACCUEIL · WELCOME', x, base + 0.6, z + 0.46, 0, 2.4, 0.42);
		ajouter(scene, new THREE.BoxGeometry(0.35, 0.25, 0.04), MAT.fonce, x - 0.8, base + 1.26, z - 0.1); // petit écran
		ajouter(scene, new THREE.BoxGeometry(0.4, 0.05, 0.3), MAT.blanc, x + 0.7, base + 1.15, z); // brochures
		obstacles[salle.etage].push({ x1: x - 1.6, x2: x + 1.6, z1: z - 0.55, z2: z + 0.55 });
		// panneau « Sortie » au-dessus de la porte du jardin
		panneau(scene, 'SORTIE · JARDIN ↓', cx, base + 5.2, cz + INT - 0.03, Math.PI, 1.8, 0.4, '#1f9d55', '#ffffff');
	}

	if (salle.escape) {
		// étagères d'archives le long des murs est et ouest, remplies de boîtes colorées
		const couleurs = ['#8a6d3b', '#5a6b7a', '#7a3a3a', '#3a5a4a', '#c9b79c'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }));
		for (const sx of [-1, 1]) {
			const x = cx + sx * (INT - 0.4), z1 = cz - 4.5, z2 = cz + 4.5;
			ajouter(scene, new THREE.BoxGeometry(0.7, 3.2, z2 - z1), MAT.bois, x + sx * 0.05, base + 1.6, (z1 + z2) / 2).scale.set(0.15, 1, 1);
			for (let etagere = 0; etagere < 4; etagere++) {
				const y = base + 0.2 + etagere * 0.8;
				ajouter(scene, new THREE.BoxGeometry(0.7, 0.05, z2 - z1), MAT.bois, x, y, (z1 + z2) / 2);
				for (let k = 0; k < 14; k++) {
					const hauteur = 0.45 + ((k * 7 + etagere * 3) % 5) * 0.05;
					ajouter(scene, new THREE.BoxGeometry(0.5, hauteur, 0.5), couleurs[(k + etagere) % 5], x, y + 0.03 + hauteur / 2, z1 + 0.35 + k * 0.62);
				}
			}
			obstacles[salle.etage].push({ x1: x - 0.45, x2: x + 0.45, z1, z2 });
		}
	}
}

// ------------------------------------------------------------ DEHORS : LA FAÇADE
/**
 * Décore un mur extérieur : corniche (qui cache aussi l'épaisseur du plancher entre
 * deux étages), soubassement au rez-de-chaussée et pilastres entre les fenêtres.
 * axe 'x' : mur le long de x (nord/sud) ; signe : +1 si l'extérieur est vers +z/+x.
 */
export function facade(scene, { axe, fixe, centre, signe, base, etage, ouvertures }) {
	const dehors = fixe + signe * (EP / 2); // la face extérieure du mur
	const boite = (longueur, hauteur, profondeur, y, decale = 0) => {
		const geo = axe === 'x' ? new THREE.BoxGeometry(longueur, hauteur, profondeur) : new THREE.BoxGeometry(profondeur, hauteur, longueur);
		const o = dehors + signe * (profondeur / 2);
		return ajouter(scene, geo, MAT.pierreLisse, axe === 'x' ? centre + decale : o, y, axe === 'x' ? o : centre + decale);
	};
	// corniche : du haut du mur jusqu'au plancher de l'étage au-dessus (plus de « fente » visible)
	boite(S + EP + 0.7, H - HM + 0.3, 0.32, base + HM + (H - HM) / 2);
	boite(S + EP + 0.9, 0.14, 0.48, base + H + 0.08); // larmier qui dépasse
	// soubassement en pierre au pied du mur, interrompu devant la porte d'entrée (sinon on bute dans un muret)
	if (etage === 0) {
		const debut = -(S + EP + 0.5) / 2, fin = -debut;
		const portes = ouvertures.filter((o) => o.type === 'entree').map((o) => [o.centre - centre - o.largeur / 2 - 0.9, o.centre - centre + o.largeur / 2 + 0.9]);
		let curseur = debut;
		for (const [a, b] of [...portes, [fin, fin]]) {
			if (a > curseur) boite(a - curseur, 0.6, 0.22, base + 0.3, (curseur + a) / 2);
			curseur = b;
		}
	}
	// pilastres entre les ouvertures
	for (const d of [-6.5, -2.1, 2.1, 6.5]) {
		const libre = ouvertures.every((o) => Math.abs(centre + d - o.centre) > o.largeur / 2 + 0.45);
		if (!libre) continue;
		boite(0.55, HM - 0.2, 0.16, base + HM / 2, d);
		boite(0.75, 0.22, 0.24, base + HM - 0.2, d); // chapiteau
	}
}

/**
 * Porte d'entrée du hall : deux colonnes, un fronton avec une inscription, et deux
 * battants vitrés grands ouverts vers le jardin (on peut sortir !).
 * (Pensée pour un mur nord/sud, comme dans plan.js.)
 */
export function porteEntree(scene, obstacles, { fixe, o, base, signe = 1 }) {
	const x0 = o.centre, dehors = fixe + signe * (EP / 2);
	// encadrement doré
	for (const sx of [-1, 1]) ajouter(scene, new THREE.BoxGeometry(0.14, o.haut, EP + 0.1), MAT.or, x0 + sx * (o.largeur / 2), base + o.haut / 2, fixe);
	ajouter(scene, new THREE.BoxGeometry(o.largeur + 0.28, 0.14, EP + 0.1), MAT.or, x0, base + o.haut, fixe);
	// battants vitrés ouverts à 90°, contre les colonnes
	for (const sx of [-1, 1]) {
		const g = new THREE.Group();
		const l = o.largeur / 2 - 0.1, h = o.haut - 0.1;
		ajouter(g, new THREE.PlaneGeometry(l, h), MAT.verre);
		for (const [w, hh, x, y] of [[l, 0.08, 0, h / 2], [l, 0.08, 0, -h / 2], [0.08, h, -l / 2, 0], [0.08, h, l / 2, 0], [l, 0.06, 0, -0.3]]) ajouter(g, new THREE.BoxGeometry(w, hh, 0.06), MAT.or, x, y, 0);
		ajouter(g, new THREE.CylinderGeometry(0.025, 0.025, 0.7, 6), MAT.or, 0, 0, 0.06); // poignée
		g.position.set(x0 + sx * (o.largeur / 2 - 0.05), base + h / 2 + 0.05, dehors + signe * (l / 2 + 0.05));
		g.rotation.y = Math.PI / 2;
		scene.add(g);
		obstacles.push({ x1: g.position.x - 0.08, x2: g.position.x + 0.08, z1: g.position.z - l / 2, z2: g.position.z + l / 2 });
	}
	// colonnes et fronton
	const zc = dehors + signe * 2.6;
	for (const sx of [-1, 1]) {
		const xc = x0 + sx * (o.largeur / 2 + 0.7);
		ajouter(scene, new THREE.BoxGeometry(0.8, 0.3, 0.8), MAT.pierreLisse, xc, base + 0.15, zc);
		ajouter(scene, new THREE.CylinderGeometry(0.26, 0.3, 4.6, 16), MAT.pierreLisse, xc, base + 2.6, zc);
		ajouter(scene, new THREE.BoxGeometry(0.75, 0.25, 0.75), MAT.pierreLisse, xc, base + 5.0, zc);
		obstacles.push(carre(xc, zc, 0.45));
		// poutres qui relient les colonnes à la façade
		ajouter(scene, new THREE.BoxGeometry(0.4, 0.5, 2.6), MAT.pierreLisse, xc, base + 5.35, dehors + signe * 1.3);
	}
	const largeur = o.largeur + 2.4;
	ajouter(scene, new THREE.BoxGeometry(largeur, 0.55, 0.9), MAT.pierreLisse, x0, base + 5.38, zc); // architrave
	panneau(scene, 'MVSÉE DES RÉVSSITES · 2006 – 2046', x0, base + 5.38, zc + signe * 0.46, signe > 0 ? 0 : Math.PI, largeur - 0.4, 0.4, '#ddd3bd', '#6b5214');
	// fronton triangulaire
	const forme = new THREE.Shape();
	forme.moveTo(-largeur / 2 - 0.2, 0);
	forme.lineTo(largeur / 2 + 0.2, 0);
	forme.lineTo(0, 1.3);
	forme.closePath();
	ajouter(scene, new THREE.ExtrudeGeometry(forme, { depth: 0.8, bevelEnabled: false }), MAT.pierreLisse, x0, base + 5.65, zc - 0.4);
	// toit du porche (entre la façade et les colonnes)
	ajouter(scene, new THREE.BoxGeometry(largeur, 0.18, 2.9), MAT.pierreLisse, x0, base + 5.62, dehors + signe * 1.4);
	// paillasson
	ajouter(scene, new THREE.BoxGeometry(o.largeur - 0.4, 0.02, 1.2), MAT.velours, x0, base + 0.02, dehors + signe * 1.2);
}
