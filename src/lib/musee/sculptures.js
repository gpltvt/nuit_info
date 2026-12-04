// ================================================================
// 🗿 BUSTE À L'ANTIQUE : un vrai buste de marbre (et plus un « pion d'échecs ») :
// piédouche mouluré, épaules drapées dans une toge, cou, tête avec nez, menton,
// arcades, oreilles et boucles de cheveux, couronne de laurier dorée.
// Toutes les pièces sont fusionnées : 2 maillages par buste (marbre + or).
// Le buste regarde vers +z, sa base est en y = 0, il mesure ~1 m.
// ================================================================
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

let modele = null; // géométries partagées par tous les bustes

function placer(geo, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = [1, 1, 1] } = {}) {
	const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(...s));
	geo.applyMatrix4(m);
	const g = geo.index ? geo.toNonIndexed() : geo;
	for (const nom of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(nom)) g.deleteAttribute(nom);
	return g;
}

const tour = (pts, n = 32) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n);

function fabriquer() {
	const marbre = [], or = [];
	// piédouche (petit pied mouluré)
	marbre.push(placer(tour([[0, 0], [0.2, 0], [0.2, 0.03], [0.17, 0.05], [0.1, 0.09], [0.085, 0.13], [0.11, 0.16], [0.13, 0.18], [0, 0.18]])));
	// buste : épaules et poitrine (tour aplati d'avant en arrière)
	marbre.push(placer(tour([[0, 0], [0.24, 0], [0.33, 0.05], [0.38, 0.14], [0.37, 0.24], [0.3, 0.32], [0.16, 0.37], [0.08, 0.4], [0, 0.4]], 40), { y: 0.17, s: [1, 1, 0.58] }));
	// toge : plis en diagonale, de l'épaule gauche vers la hanche droite
	for (let i = 0; i < 4; i++) {
		const d = i * 0.045;
		const courbe = new THREE.CatmullRomCurve3([
			new THREE.Vector3(-0.3 + d, 0.49 - d * 0.3, 0.06),
			new THREE.Vector3(-0.12 + d, 0.42 - d, 0.205),
			new THREE.Vector3(0.08 + d, 0.3 - d, 0.215),
			new THREE.Vector3(0.3, 0.2 - d * 0.6, 0.13)
		]);
		marbre.push(placer(new THREE.TubeGeometry(courbe, 24, 0.022 - i * 0.002, 8)));
	}
	// fibule (broche) dorée sur l'épaule
	or.push(placer(new THREE.SphereGeometry(0.032, 14, 10), { x: -0.26, y: 0.5, z: 0.1, s: [1, 1, 0.5] }));
	// cou
	marbre.push(placer(new THREE.CylinderGeometry(0.068, 0.085, 0.2, 20), { y: 0.62, z: 0.005, rx: 0.08 }));
	// tête : crâne ovale, mâchoire, menton
	const yT = 0.83;
	marbre.push(placer(new THREE.SphereGeometry(0.15, 32, 24), { y: yT, s: [0.86, 1.08, 1] }));
	marbre.push(placer(new THREE.SphereGeometry(0.1, 24, 16), { y: yT - 0.075, z: 0.035, s: [1, 0.85, 1] }));
	marbre.push(placer(new THREE.SphereGeometry(0.035, 14, 10), { y: yT - 0.14, z: 0.105, s: [1.2, 0.8, 0.8] }));
	// nez droit « à la grecque » (prisme effilé qui prolonge le front)
	marbre.push(placer(new THREE.ConeGeometry(0.026, 0.085, 4), { y: yT - 0.025, z: 0.15, rx: Math.PI * 0.94, ry: Math.PI / 4, s: [1, 1, 0.75] }));
	// arcades sourcilières et paupières
	marbre.push(placer(new THREE.CapsuleGeometry(0.018, 0.13, 4, 12), { y: yT + 0.03, z: 0.122, rz: Math.PI / 2, s: [1, 1, 0.8] }));
	for (const s of [-1, 1]) {
		marbre.push(placer(new THREE.SphereGeometry(0.022, 12, 8), { x: s * 0.045, y: yT + 0.005, z: 0.122, s: [1.2, 0.7, 0.6] }));
		// pommettes et lèvres
		marbre.push(placer(new THREE.SphereGeometry(0.03, 12, 8), { x: s * 0.06, y: yT - 0.05, z: 0.105, s: [1, 0.8, 0.7] }));
		marbre.push(placer(new THREE.SphereGeometry(0.016, 10, 6), { x: s * 0.014, y: yT - 0.095, z: 0.135, s: [1.4, 0.6, 0.7] }));
		// oreilles
		marbre.push(placer(new THREE.SphereGeometry(0.035, 12, 10), { x: s * 0.13, y: yT - 0.005, z: -0.005, s: [0.35, 1, 0.7] }));
	}
	// chevelure : calotte + boucles tout autour
	marbre.push(placer(new THREE.SphereGeometry(0.158, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), { y: yT + 0.015, z: -0.012, rx: -0.35, s: [0.92, 1.08, 1.05] }));
	for (let i = 0; i < 16; i++) {
		const a = (i / 16) * Math.PI * 2;
		const devant = Math.cos(a) > 0.3; // pas de boucles sur le visage
		if (devant && Math.abs(Math.sin(a)) < 0.6) continue;
		marbre.push(placer(new THREE.SphereGeometry(0.035, 10, 8), { x: Math.sin(a) * 0.13, y: yT + 0.06 + Math.cos(a) * 0.02, z: Math.cos(a) * 0.14 - 0.01 }));
	}
	for (let i = 0; i < 7; i++) {
		// petites boucles sur le front
		marbre.push(placer(new THREE.SphereGeometry(0.024, 10, 8), { x: (i - 3) * 0.032, y: yT + 0.09 - Math.abs(i - 3) * 0.006, z: 0.115 - Math.abs(i - 3) * 0.012 }));
	}
	// couronne de laurier dorée : un anneau et des feuilles
	or.push(placer(new THREE.TorusGeometry(0.142, 0.007, 6, 40), { y: yT + 0.075, rx: Math.PI / 2 - 0.25, s: [0.95, 1.1, 1] }));
	for (let i = 0; i < 22; i++) {
		const a = (i / 22) * Math.PI * 2;
		if (Math.cos(a) > 0.85) continue; // la couronne s'ouvre sur le front
		const x = Math.sin(a) * 0.135, z = Math.cos(a) * 0.15;
		const y = yT + 0.075 + Math.cos(a) * 0.036;
		for (const cote of [-1, 1])
			or.push(placer(new THREE.SphereGeometry(0.022, 8, 6), { x, y: y + cote * 0.014, z, ry: a, rz: cote * 0.6, s: [0.35, 0.9, 0.25] }));
	}
	return { marbre: mergeGeometries(marbre), or: mergeGeometries(or) };
}

/** Un buste prêt à poser : groupe de 2 maillages (marbre, or) */
export function construireBuste(matMarbre, matOr) {
	modele ??= fabriquer();
	const g = new THREE.Group();
	g.add(new THREE.Mesh(modele.marbre, matMarbre), new THREE.Mesh(modele.or, matOr));
	return g;
}
