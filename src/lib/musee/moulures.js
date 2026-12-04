// ================================================================
// 🏛️ MOULURES EN RELIEF des murs intérieurs : de vraies formes 3D, pas de la peinture.
//  - plinthe moulurée en bas du mur,
//  - lambris : cadres moulurés (panneaux) sous la cimaise,
//  - cimaise dorée (le « rail » à hauteur d'appui, vers 1 m),
//  - corniche en doucine en haut du mur.
// Chaque moulure = un profil 2D (comme le gabarit d'un plâtrier) extrudé le long du mur.
// Tout est rangé par matière puis FUSIONNÉ à la fin : 2 maillages pour tout le musée.
// ================================================================
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Profils [saillie depuis le mur, hauteur] en mètres, de bas en haut */
const PROFILS = {
	plinthe: [[0, 0], [0.035, 0], [0.035, 0.15], [0.028, 0.165], [0.03, 0.18], [0.018, 0.2], [0.012, 0.225], [0, 0.23]],
	cimaise: [[0, -0.06], [0.012, -0.055], [0.025, -0.04], [0.034, -0.02], [0.042, 0], [0.036, 0.022], [0.04, 0.035], [0.02, 0.055], [0, 0.06]],
	// corniche : doucine (courbe en S) + bandeau, sous le plafond (y = 0 → plafond)
	corniche: [[0, -0.5], [0.02, -0.48], [0.03, -0.44], [0.05, -0.42], [0.08, -0.36], [0.14, -0.3], [0.2, -0.22], [0.24, -0.14], [0.26, -0.1], [0.3, -0.08], [0.3, -0.03], [0.34, -0.02], [0.34, 0], [0, 0]],
	// petit tore (perle) des cadres de lambris
	baguette: [[0, -0.022], [0.012, -0.018], [0.02, -0.008], [0.022, 0], [0.02, 0.008], [0.012, 0.018], [0, 0.022]]
};

const morceaux = { stuc: [], or: [] };

/** Remet à zéro (une nouvelle construction de musée commence) */
export function nouvellesMoulures() {
	morceaux.stuc.length = 0;
	morceaux.or.length = 0;
}

/**
 * Pose un profil le long d'un mur.
 * @param {string} nom      clé de PROFILS
 * @param {'stuc'|'or'} matiere
 * @param {{ axe: 'x'|'z', face: number, sens: number, de: number, a: number, y: number }} o
 *   axe : le mur suit x (à z = face) ou z (à x = face) ; sens : +1/−1 = côté vers lequel la moulure ressort ;
 *   de → a : étendue le long du mur ; y : hauteur de référence du profil
 */
export function profilMural(nom, matiere, { axe, face, sens, de, a, y }) {
	const longueur = a - de;
	if (longueur < 0.05) return;
	const forme = new THREE.Shape(PROFILS[nom].map(([s, h]) => new THREE.Vector2(s, h)));
	const geo = new THREE.ExtrudeGeometry(forme, { depth: longueur, bevelEnabled: false, curveSegments: 1 });
	// repère local : x = saillie, y = hauteur, z = le long du mur → on construit une base directe
	// (n × haut = t), pour que les faces restent dans le bon sens (pas de faces à l'envers)
	const n = axe === 'x' ? new THREE.Vector3(0, 0, sens) : new THREE.Vector3(sens, 0, 0);
	const haut = new THREE.Vector3(0, 1, 0);
	const t = new THREE.Vector3().crossVectors(n, haut);
	const surAxe = axe === 'x' ? t.x : t.z; // +1 si t va dans le sens croissant du mur
	const debut = surAxe > 0 ? de : a;
	const origine = axe === 'x' ? new THREE.Vector3(debut, y, face) : new THREE.Vector3(face, y, debut);
	geo.applyMatrix4(new THREE.Matrix4().makeBasis(n, haut, t).setPosition(origine));
	morceaux[matiere].push(geo.index ? geo.toNonIndexed() : geo);
}

/** Cadre mouluré rectangulaire (panneau de lambris) posé sur le mur */
export function cadreMural({ axe, face, sens, de, a, bas, hautCadre }) {
	const b = 0.022; // demi-épaisseur de la baguette
	profilMural('baguette', 'stuc', { axe, face, sens, de, a, y: bas + b });
	profilMural('baguette', 'stuc', { axe, face, sens, de, a, y: hautCadre - b });
	// montants verticaux : petites boîtes (le profil vertical ne se voit presque pas)
	for (const p of [de + b, a - b]) {
		const g = new THREE.BoxGeometry(axe === 'x' ? 2 * b : 0.02, hautCadre - bas - 4 * b, axe === 'x' ? 0.02 : 2 * b);
		g.translate(axe === 'x' ? p : face + sens * 0.01, (bas + hautCadre) / 2, axe === 'x' ? face + sens * 0.01 : p);
		morceaux.stuc.push(g.toNonIndexed());
	}
}

/** Fusionne tout et l'ajoute à la scène (à appeler une fois, à la fin de la construction) */
export function fusionnerMoulures(scene) {
	const stuc = new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: 0.6 });
	const or = new THREE.MeshStandardMaterial({ color: '#c9a227', metalness: 0.8, roughness: 0.32 });
	for (const [cle, mat] of [['stuc', stuc], ['or', or]]) {
		if (!morceaux[cle].length) continue;
		// on ne garde que position + normale (les uv des extrusions et des boîtes diffèrent)
		const geos = morceaux[cle].map((g) => {
			for (const nom of Object.keys(g.attributes)) if (nom !== 'position' && nom !== 'normal') g.deleteAttribute(nom);
			return g;
		});
		scene.add(new THREE.Mesh(mergeGeometries(geos), mat));
	}
	nouvellesMoulures();
}
