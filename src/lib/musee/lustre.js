// ================================================================
// 🕯️ LUSTRE À PAMPILLES (galeries et salle des voyages)
// Rosace au plafond, chaîne, couronne, fût tourné en balustre, deux étages
// de bras en S avec bobèches et bougies, flammes qui vacillent, halos,
// guirlandes de perles de cristal, pampilles et cascade de cristaux sous la coupe.
//
// Rapide malgré les centaines de pièces : on fabrique UN modèle dont les pièces
// sont fusionnées par matière (or, bougies, flammes, cristal = 4 maillages + 1 nuage
// de halos), puis on le clone dans chaque salle (géométries partagées).
// ================================================================
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MAT } from './materiaux.js';

// Un modèle par scène (si on quitte puis rouvre le musée, la scène est reconstruite à neuf)
const modeles = new WeakMap();

/** Halo doux (dégradé radial) pour la lueur des bougies */
function textureHalo() {
	const c = document.createElement('canvas');
	c.width = c.height = 64;
	const g = c.getContext('2d');
	const d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
	d.addColorStop(0, 'rgba(255,236,190,1)');
	d.addColorStop(0.25, 'rgba(255,200,120,0.55)');
	d.addColorStop(1, 'rgba(255,160,60,0)');
	g.fillStyle = d;
	g.fillRect(0, 0, 64, 64);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
}

/** Profil tourné (comme au tour à bois) : liste [rayon, y] du haut vers le bas */
const tourne = (points, segments = 24) =>
	new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), segments);

/** Place une géométrie (copie) : décalage, rotation, échelle → prête à fusionner */
function poser(geo, x, y, z, { rx = 0, ry = 0, rz = 0, s = [1, 1, 1] } = {}) {
	const g = geo.index ? geo.toNonIndexed() : geo.clone();
	g.scale(...s);
	g.rotateX(rx);
	g.rotateZ(rz);
	g.rotateY(ry);
	g.translate(x, y, z);
	return g;
}

function construireModele() {
	const or = [], cire = [], flammes = [], cristal = [], halos = [];

	// --- rosace au plafond et chaîne
	or.push(poser(tourne([[0.001, 0], [0.34, 0], [0.33, -0.03], [0.24, -0.05], [0.2, -0.09], [0.08, -0.11], [0.001, -0.13]], 32), 0, 0, 0));
	const maillon = new THREE.TorusGeometry(0.035, 0.009, 6, 12);
	for (let i = 0; i < 8; i++) or.push(poser(maillon, 0, -0.16 - i * 0.065, 0, { ry: (i % 2) * Math.PI / 2 }));

	// --- couronne : anneau et fleurons
	const yCour = -0.72;
	or.push(poser(new THREE.TorusGeometry(0.24, 0.018, 6, 32), 0, yCour, 0, { rx: Math.PI / 2 }));
	const fleuron = new THREE.ConeGeometry(0.03, 0.12, 6);
	for (let i = 0; i < 10; i++) {
		const a = (i / 10) * Math.PI * 2;
		or.push(poser(fleuron, Math.cos(a) * 0.24, yCour + 0.06, Math.sin(a) * 0.24));
		or.push(poser(new THREE.SphereGeometry(0.018, 8, 6), Math.cos(a) * 0.24, yCour + 0.13, Math.sin(a) * 0.24));
	}
	// tiges de la couronne vers le fût
	for (let i = 0; i < 5; i++) {
		const a = (i / 5) * Math.PI * 2;
		const courbe = new THREE.QuadraticBezierCurve3(new THREE.Vector3(Math.cos(a) * 0.24, yCour, Math.sin(a) * 0.24), new THREE.Vector3(Math.cos(a) * 0.2, yCour - 0.12, Math.sin(a) * 0.2), new THREE.Vector3(0, yCour - 0.2, 0));
		or.push(poser(new THREE.TubeGeometry(courbe, 10, 0.008, 5), 0, 0, 0));
	}

	// --- fût central en balustre (vase, bagues, boules)
	or.push(poser(tourne([
		[0.001, -0.68], [0.03, -0.69], [0.03, -0.8], [0.07, -0.83], [0.05, -0.88], [0.04, -0.95],
		[0.09, -1.02], [0.12, -1.1], [0.1, -1.18], [0.05, -1.22], [0.05, -1.28], [0.14, -1.33],
		[0.16, -1.38], [0.1, -1.42], [0.05, -1.45], [0.06, -1.52], [0.2, -1.56], [0.22, -1.6],
		[0.15, -1.67], [0.06, -1.72], [0.04, -1.8], [0.07, -1.84], [0.001, -1.9]
	], 28), 0, 0, 0));
	or.push(poser(new THREE.SphereGeometry(0.035, 10, 8), 0, -1.93, 0)); // goutte finale

	// --- bras en S, bobèches, bougies, flammes, pampilles
	const bobeche = tourne([[0.001, 0], [0.025, 0], [0.07, 0.025], [0.075, 0.035], [0.02, 0.03], [0.001, 0.03]], 16);
	const bougie = new THREE.CylinderGeometry(0.019, 0.021, 0.15, 10);
	const flamme = new THREE.SphereGeometry(0.018, 8, 6);
	const pampille = new THREE.OctahedronGeometry(0.028, 0);
	const perle = new THREE.OctahedronGeometry(0.011, 0);
	const boutsBras = [];
	const etages = [
		{ n: 8, y0: -1.42, r: 0.88, creux: -0.2, monte: 0.26 }, // grand étage
		{ n: 6, y0: -1.05, r: 0.52, creux: -0.12, monte: 0.2 } // petit étage
	];
	for (const e of etages) {
		for (let i = 0; i < e.n; i++) {
			const a = (i / e.n) * Math.PI * 2 + (e.n === 6 ? Math.PI / 6 : 0);
			const dx = Math.cos(a), dz = Math.sin(a);
			const p = (r, y) => new THREE.Vector3(dx * r, y, dz * r);
			// le S : part du fût, plonge, remonte vers la bougie, petite volute à la base
			const courbe = new THREE.CatmullRomCurve3([p(0.08, e.y0), p(e.r * 0.35, e.y0 + e.creux), p(e.r * 0.75, e.y0 + e.creux * 0.6), p(e.r, e.y0 + e.monte * 0.4), p(e.r, e.y0 + e.monte)]);
			or.push(poser(new THREE.TubeGeometry(courbe, 24, 0.017, 6), 0, 0, 0));
			const volute = new THREE.TorusGeometry(0.05, 0.01, 5, 12, Math.PI * 1.5);
			or.push(poser(volute, dx * e.r * 0.45, e.y0 + e.creux - 0.04, dz * e.r * 0.45, { ry: -a + Math.PI / 2 }));
			const yB = e.y0 + e.monte;
			or.push(poser(bobeche, dx * e.r, yB, dz * e.r));
			cire.push(poser(bougie, dx * e.r, yB + 0.105, dz * e.r));
			flammes.push(poser(flamme, dx * e.r, yB + 0.21, dz * e.r, { s: [1, 2.1, 1] }));
			halos.push(dx * e.r, yB + 0.22, dz * e.r);
			// deux pampilles sous la bobèche, chacune au bout d'un fil de perles
			for (const k of [-1, 1]) {
				const ox = dx * e.r + -dz * 0.05 * k, oz = dz * e.r + dx * 0.05 * k;
				for (let j = 0; j < 3; j++) cristal.push(poser(perle, ox, yB - 0.02 - j * 0.03, oz));
				cristal.push(poser(pampille, ox, yB - 0.14, oz, { s: [0.8, 2.2, 0.8], ry: a }));
			}
			boutsBras.push({ x: dx * e.r, y: yB, z: dz * e.r, etage: e.n });
		}
	}

	// --- guirlandes de perles entre les bras (chaînettes qui pendent : arcs « en chaînette »)
	const guirlande = (A, B, creux, n) => {
		for (let j = 1; j < n; j++) {
			const t = j / n;
			const y = A.y + (B.y - A.y) * t - creux * 4 * t * (1 - t);
			cristal.push(poser(perle, A.x + (B.x - A.x) * t, y, A.z + (B.z - A.z) * t));
		}
	};
	const grands = boutsBras.filter((b) => b.etage === 8), petits = boutsBras.filter((b) => b.etage === 6);
	grands.forEach((b, i) => guirlande({ ...b, y: b.y - 0.03 }, { ...grands[(i + 1) % 8], y: grands[(i + 1) % 8].y - 0.03 }, 0.2, 16));
	petits.forEach((b, i) => guirlande({ ...b, y: b.y - 0.03 }, { ...petits[(i + 1) % 6], y: petits[(i + 1) % 6].y - 0.03 }, 0.12, 11));
	// guirlandes de la couronne vers les petits bras
	petits.forEach((b) => {
		const a = Math.atan2(b.z, b.x);
		guirlande({ x: Math.cos(a) * 0.24, y: yCour, z: Math.sin(a) * 0.24 }, { ...b, y: b.y - 0.02 }, 0.1, 12);
	});

	// --- cascade de cristaux sous la coupe : fils de longueurs croissantes vers le centre
	for (let i = 0; i < 12; i++) {
		const a = (i / 12) * Math.PI * 2;
		const r = 0.17;
		const n = 5 + (i % 3) * 2;
		for (let j = 0; j < n; j++) cristal.push(poser(perle, Math.cos(a) * r, -1.62 - j * 0.035, Math.sin(a) * r));
		cristal.push(poser(pampille, Math.cos(a) * r, -1.62 - n * 0.035 - 0.07, Math.sin(a) * r, { s: [0.9, 2.4, 0.9], ry: a }));
	}
	cristal.push(poser(pampille, 0, -2.08, 0, { s: [1.6, 3.2, 1.6] })); // la grosse goutte du bas

	// --- matières
	const matCire = new THREE.MeshStandardMaterial({ color: '#f6ecd6', roughness: 0.55, emissive: '#5a3a12', emissiveIntensity: 0.25 });
	const matFlamme = new THREE.MeshBasicMaterial({ color: '#ffd27a' });
	const matCristal = new THREE.MeshStandardMaterial({ color: '#eef7ff', metalness: 0.25, roughness: 0.04, flatShading: true, emissive: '#bfe0ff', emissiveIntensity: 0.32, transparent: true, opacity: 0.9 });

	const g = new THREE.Group();
	g.add(new THREE.Mesh(mergeGeometries(or), MAT.or));
	g.add(new THREE.Mesh(mergeGeometries(cire), matCire));
	g.add(new THREE.Mesh(mergeGeometries(flammes), matFlamme));
	g.add(new THREE.Mesh(mergeGeometries(cristal), matCristal));

	// halos des bougies : un seul nuage de points (1 appel de dessin) qui vacille
	const geoHalos = new THREE.BufferGeometry();
	geoHalos.setAttribute('position', new THREE.Float32BufferAttribute(halos, 3));
	const matHalo = new THREE.PointsMaterial({ map: textureHalo(), size: 0.6, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 });
	const nuage = new THREE.Points(geoHalos, matHalo);
	// Vacillement : appelé à chaque image par le moteur (pas si les animations sont réduites)
	// (les matières sont partagées par tous les clones : animer UN seul nuage suffit)
	nuage.userData.anime = (t) => {
		const v = Math.sin(t * 9.1) * 0.5 + Math.sin(t * 13.7 + 1.3) * 0.3 + Math.sin(t * 23.3) * 0.2;
		matHalo.size = 0.6 + v * 0.05;
		matHalo.opacity = 0.85 + v * 0.1;
		matFlamme.color.setRGB(1, 0.8 + v * 0.05, 0.47 + v * 0.06);
	};
	g.add(nuage);
	return { g, nuage };
}

/** Ajoute un lustre accroché au plafond (y = hauteur du plafond) */
export function lustre(scene, x, y, z) {
	let m = modeles.get(scene);
	const premier = !m;
	if (premier) modeles.set(scene, (m = construireModele()));
	// clone() copie userData en JSON : la fonction d'animation n'est pas copiée → on la donne au premier lustre
	const l = m.g.clone();
	if (premier) l.children[l.children.length - 1].userData.anime = m.nuage.userData.anime;
	l.position.set(x, y, z);
	scene.add(l);
	return l;
}
