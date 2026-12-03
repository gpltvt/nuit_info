// ================================================================
// 🌳 JARDIN À LA FRANÇAISE, au sud du musée (on y entre par la porte vitrée du hall).
// Symétrie autour d'un grand axe : terrasse avec orangers en caisses, quatre
// parterres de broderie (buis, volutes, fleurs), ifs taillés, bassin à vasques et
// jets d'eau, lampadaires, bancs, statues (œuvres de plan.js) et grille au fond.
//
// Le sol du jardin est au même niveau que le rez-de-chaussée (y = 0).
// InstancedMesh = un seul objet pour des centaines de haies ou de fleurs (rapide).
// Chaque élément solide ajoute un rectangle à `obstacles` (collisions).
// ================================================================
import * as THREE from 'three';
import * as tex from './textures.js';
import { MAT, ajouter, carre } from './materiaux.js';

const BASSIN = { x: 0, z: 40, rayon: 6 }; // le bassin, au croisement des allées
const PARTERRES = [-1, 1].flatMap((sx) => [24, 56].map((z) => ({ x: sx * 17, z, l: 24, p: 22 })));

export function construireJardin(scene, obstacles) {
	const m = new THREE.Matrix4();
	const q = new THREE.Quaternion();
	const animes = [];

	// ------------------------------------------------------------ SOL ET ALLÉES
	const sol = ajouter(scene, new THREE.PlaneGeometry(500, 500), new THREE.MeshStandardMaterial({ map: tex.pelouse([120, 120]), roughness: 1 }), 0, -0.02, 0);
	sol.rotation.x = -Math.PI / 2;

	const matGravier = new THREE.MeshStandardMaterial({ map: tex.gravier([20, 20]), roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 });
	let niveau = 0.005; // chaque allée un poil plus haut que la précédente : pas de scintillement aux croisements
	const allee = (x, z, l, p) => {
		const a = ajouter(scene, new THREE.PlaneGeometry(l, p), matGravier, x, (niveau += 0.002), z);
		a.rotation.x = -Math.PI / 2;
	};
	allee(0, 10, 60, 6); // terrasse devant la façade
	allee(0, 46, 6, 72); // grand axe
	allee(0, 40, 70, 5); // allée transversale
	allee(-35, 46, 4, 72);
	allee(35, 46, 4, 72);
	// bordures de pierre le long du grand axe (on ne les coupe pas devant le bassin)
	for (const sx of [-1, 1])
		for (const [z1, z2] of [[13, 33.5], [46.5, 82]]) ajouter(scene, new THREE.BoxGeometry(0.2, 0.12, z2 - z1), MAT.pierreLisse, sx * 3.1, 0.06, (z1 + z2) / 2);

	// ------------------------------------------------------------ PARTERRES DE BRODERIE
	const haies = [];
	const fleurs = [];
	for (const { x, z, l, p } of PARTERRES) {
		// bordure + croix centrale
		haies.push([x, z - p / 2, l, 0.4], [x, z + p / 2, l, 0.4], [x - l / 2, z, 0.4, p], [x + l / 2, z, 0.4, p]);
		haies.push([x, z, l * 0.8, 0.3], [x, z, 0.3, p * 0.8]);
		// fleurs en rangs dans chaque quart du parterre (rouge, blanc, violet, jaune)
		for (const [qx, qz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]])
			for (let i = 0; i < 5; i++)
				for (let j = 0; j < 3; j++) fleurs.push([x + qx * (2.2 + i * 1.6), z + qz * (1.6 + j * 1.4), (i + j + (qx > 0 ? 1 : 0)) % 4]);
		obstacles.push({ x1: x - l / 2 - 0.3, x2: x + l / 2 + 0.3, z1: z - p / 2 - 0.3, z2: z + p / 2 + 0.3 });
	}
	const instHaies = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.6, 1), MAT.haie, haies.length);
	haies.forEach(([x, z, l, p], i) => instHaies.setMatrixAt(i, m.compose(new THREE.Vector3(x, 0.3, z), q, new THREE.Vector3(l, 1, p))));
	scene.add(instHaies);

	const couleursFleurs = ['#d1344b', '#f4f1ea', '#8a5cc7', '#f2c14e'].map((c) => new THREE.Color(c));
	const instFleurs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.22, 0), new THREE.MeshStandardMaterial({ roughness: 0.8 }), fleurs.length);
	fleurs.forEach(([x, z, k], i) => {
		instFleurs.setMatrixAt(i, m.makeTranslation(x, 0.22, z));
		instFleurs.setColorAt(i, couleursFleurs[k]);
	});
	scene.add(instFleurs);

	// volutes de buis (demi-anneaux) : le « dessin » de la broderie
	const geoVolute = new THREE.TorusGeometry(2.2, 0.16, 6, 24, Math.PI);
	for (const { x, z } of PARTERRES)
		for (const [qx, qz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
			const v = ajouter(scene, geoVolute, MAT.haie, x + qx * 6.5, 0.18, z + qz * 5.2);
			v.rotation.set(-Math.PI / 2, 0, qz > 0 ? Math.PI : 0);
		}

	// ------------------------------------------------------------ TOPIAIRES (ifs en cône et boules)
	const ifs = [];
	for (let z = 16; z <= 76; z += 6) if (Math.abs(z - BASSIN.z) > 8) ifs.push([-4.5, z], [4.5, z]); // pas dans le bassin !
	for (const { x, z } of PARTERRES) ifs.push([x, z]); // un if au centre de chaque parterre
	const instIfs = new THREE.InstancedMesh(new THREE.ConeGeometry(0.9, 3.2, 12), new THREE.MeshStandardMaterial({ color: '#244a22', roughness: 0.9 }), ifs.length);
	ifs.forEach(([x, z], i) => {
		instIfs.setMatrixAt(i, m.makeTranslation(x, 1.75, z));
		obstacles.push(carre(x, z, 0.7));
	});
	scene.add(instIfs);
	// socle carré en pierre sous chaque if
	const instSocles = new THREE.InstancedMesh(new THREE.BoxGeometry(1.3, 0.3, 1.3), MAT.pierreLisse, ifs.length);
	ifs.forEach(([x, z], i) => instSocles.setMatrixAt(i, m.makeTranslation(x, 0.15, z)));
	scene.add(instSocles);

	// ------------------------------------------------------------ ARBRES TAILLÉS EN RIDEAU (bords)
	const arbres = [];
	for (let z = 12; z <= 80; z += 5) arbres.push([-42, z], [42, z]);
	const instTroncs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.3, 2.4, 8), MAT.bois, arbres.length);
	const instCimes = new THREE.InstancedMesh(new THREE.BoxGeometry(4.2, 4.4, 3.4), new THREE.MeshStandardMaterial({ color: '#2f5f2a', roughness: 0.9 }), arbres.length);
	arbres.forEach(([x, z], i) => {
		instTroncs.setMatrixAt(i, m.makeTranslation(x, 1.2, z));
		instCimes.setMatrixAt(i, m.makeTranslation(x, 4.5, z));
	});
	scene.add(instTroncs, instCimes);

	// ------------------------------------------------------------ BASSIN À VASQUES ET JETS D'EAU
	const { x: bx, z: bz, rayon } = BASSIN;
	ajouter(scene, new THREE.CylinderGeometry(rayon + 0.4, rayon + 0.5, 0.6, 48, 1, true), MAT.pierreLisse, bx, 0.3, bz); // margelle
	ajouter(scene, new THREE.TorusGeometry(rayon + 0.2, 0.28, 8, 48), MAT.pierreLisse, bx, 0.6, bz).rotation.x = Math.PI / 2;
	ajouter(scene, new THREE.CircleGeometry(rayon, 48), MAT.eau, bx, 0.45, bz).rotation.x = -Math.PI / 2;
	// pied central et deux vasques superposées
	ajouter(scene, new THREE.CylinderGeometry(0.35, 0.55, 2.6, 16), MAT.pierreLisse, bx, 1.3, bz);
	for (const [y, r] of [[1.9, 2], [3.1, 1.1]]) {
		const profil = [[0, 0], [r, 0.3], [r + 0.1, 0.45], [r - 0.1, 0.5], [0, 0.25]].map(([a, b]) => new THREE.Vector2(a, b));
		ajouter(scene, new THREE.LatheGeometry(profil, 32), MAT.pierreLisse, bx, y, bz);
		ajouter(scene, new THREE.CircleGeometry(r - 0.12, 32), MAT.eau, bx, y + 0.44, bz).rotation.x = -Math.PI / 2;
	}
	ajouter(scene, new THREE.CylinderGeometry(0.2, 0.3, 1.2, 12), MAT.pierreLisse, bx, 3.2, bz);
	// jet central
	const jet = ajouter(scene, new THREE.CylinderGeometry(0.04, 0.16, 3.2, 10), MAT.jetEau, bx, 5.4, bz);
	jet.userData.jet = true;
	animes.push(jet);
	// rideau d'eau qui tombe de la grande vasque
	ajouter(scene, new THREE.CylinderGeometry(2.05, 2.25, 1.5, 32, 1, true), MAT.jetEau, bx, 1.6, bz);
	// 8 petits jets en arc depuis la margelle vers le centre
	const geoArc = new THREE.TorusGeometry(1.6, 0.04, 6, 16, Math.PI);
	for (let i = 0; i < 8; i++) {
		const a = (i / 8) * Math.PI * 2;
		const arc = ajouter(scene, geoArc, MAT.jetEau, bx + Math.cos(a) * (rayon - 1.6), 0.45, bz + Math.sin(a) * (rayon - 1.6));
		arc.rotation.y = -a;
		arc.userData.jet = true;
		animes.push(arc);
	}
	obstacles.push(carre(bx, bz, rayon + 0.3));

	// ------------------------------------------------------------ LAMPADAIRES (jamais dans le bassin)
	const lampadaire = (x, z) => {
		const g = new THREE.Group();
		ajouter(g, new THREE.CylinderGeometry(0.22, 0.28, 0.4, 8), MAT.fonce, 0, 0.2, 0);
		ajouter(g, new THREE.CylinderGeometry(0.06, 0.09, 3, 8), MAT.fonce, 0, 1.9, 0);
		ajouter(g, new THREE.BoxGeometry(0.42, 0.55, 0.42), MAT.lampe, 0, 3.6, 0);
		for (const [dx, dz] of [[-0.21, -0.21], [0.21, -0.21], [-0.21, 0.21], [0.21, 0.21]]) ajouter(g, new THREE.BoxGeometry(0.05, 0.6, 0.05), MAT.fonce, dx, 3.6, dz);
		ajouter(g, new THREE.ConeGeometry(0.38, 0.35, 4), MAT.fonce, 0, 4.05, 0).rotation.y = Math.PI / 4;
		g.position.set(x, 0, z);
		scene.add(g);
		obstacles.push(carre(x, z, 0.3));
	};
	for (const z of [19, 31, 52, 64, 76]) for (const x of [-3.6, 3.6]) lampadaire(x, z);
	for (const [x, z] of [[-7.5, 35], [7.5, 35], [-7.5, 45], [7.5, 45]]) lampadaire(x, z); // autour du bassin
	for (const x of [-24, -12, 12, 24]) lampadaire(x, 8.2); // le long de la façade

	// ------------------------------------------------------------ BANCS DE PIERRE
	const banc = (x, z, tourne) => {
		const g = new THREE.Group();
		ajouter(g, new THREE.BoxGeometry(2.2, 0.14, 0.6), MAT.pierreLisse, 0, 0.48, 0);
		for (const dx of [-0.8, 0.8]) ajouter(g, new THREE.BoxGeometry(0.25, 0.42, 0.5), MAT.pierreLisse, dx, 0.21, 0);
		g.position.set(x, 0, z);
		if (tourne) g.rotation.y = Math.PI / 2;
		scene.add(g);
		obstacles.push(tourne ? { x1: x - 0.4, x2: x + 0.4, z1: z - 1.2, z2: z + 1.2 } : { x1: x - 1.2, x2: x + 1.2, z1: z - 0.4, z2: z + 0.4 });
	};
	for (const x of [-22, -12, 12, 22]) banc(x, 43.4, false);
	for (const z of [25, 67]) for (const x of [-3.8, 3.8]) banc(x, z, true);

	// ------------------------------------------------------------ ORANGERS EN CAISSES DE VERSAILLES (terrasse)
	const caisse = new THREE.MeshStandardMaterial({ color: '#2f5d4a', roughness: 0.7 });
	const geoOrange = new THREE.SphereGeometry(0.09, 8, 6);
	const matOrange = new THREE.MeshStandardMaterial({ color: '#f08a24', emissive: '#7a3a00', emissiveIntensity: 0.3 });
	for (const x of [-27, -18, -8, 8, 18, 27]) {
		const g = new THREE.Group();
		ajouter(g, new THREE.BoxGeometry(1, 0.9, 1), caisse, 0, 0.45, 0);
		for (const [dx, dz] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) ajouter(g, new THREE.SphereGeometry(0.08, 8, 6), MAT.or, dx, 0.95, dz);
		ajouter(g, new THREE.CylinderGeometry(0.06, 0.08, 1, 6), MAT.bois, 0, 1.4, 0);
		ajouter(g, new THREE.SphereGeometry(0.75, 14, 10), MAT.feuillage, 0, 2.3, 0);
		for (let k = 0; k < 9; k++) {
			const a = k * 2.4, h = 2 + (k % 3) * 0.25;
			ajouter(g, geoOrange, matOrange, Math.cos(a) * 0.68, h, Math.sin(a) * 0.68);
		}
		g.position.set(x, 0, 11.5);
		scene.add(g);
		obstacles.push(carre(x, 11.5, 0.65));
	}

	// ------------------------------------------------------------ STATUES (œuvres du jardin, voir plan.js)
	// elles sont posées par construction.js (même socle que dans le musée) aux positions de plan.js

	// ------------------------------------------------------------ GRILLE ET PORTAIL AU FOND
	const zGrille = 82;
	const barreaux = [];
	for (let x = -45; x <= 45; x += 0.35) if (Math.abs(x) > 3) barreaux.push(x);
	const instBarreaux = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 6), MAT.fonce, barreaux.length);
	barreaux.forEach((x, i) => instBarreaux.setMatrixAt(i, m.makeTranslation(x, 1.6, zGrille)));
	scene.add(instBarreaux);
	const instPointes = new THREE.InstancedMesh(new THREE.ConeGeometry(0.06, 0.18, 6), MAT.or, barreaux.length);
	barreaux.forEach((x, i) => instPointes.setMatrixAt(i, m.makeTranslation(x, 2.88, zGrille)));
	scene.add(instPointes);
	ajouter(scene, new THREE.BoxGeometry(90, 0.5, 0.5), MAT.pierreLisse, 0, 0.25, zGrille); // muret
	ajouter(scene, new THREE.BoxGeometry(90, 0.06, 0.06), MAT.fonce, 0, 2.6, zGrille);
	// portail doré entre deux piliers coiffés d'une boule
	for (const sx of [-1, 1]) {
		ajouter(scene, new THREE.BoxGeometry(0.9, 3.6, 0.9), MAT.pierreLisse, sx * 3.5, 1.8, zGrille);
		ajouter(scene, new THREE.SphereGeometry(0.45, 16, 12), MAT.pierreLisse, sx * 3.5, 4, zGrille);
	}
	for (let x = -2.9; x <= 2.9; x += 0.3) ajouter(scene, new THREE.CylinderGeometry(0.035, 0.035, 3 - Math.cos((x / 3) * Math.PI) * 0.4, 6), MAT.or, x, 1.6, zGrille);
	ajouter(scene, new THREE.TorusGeometry(0.7, 0.06, 8, 24), MAT.or, 0, 2.6, zGrille);
	obstacles.push({ x1: -50, x2: 50, z1: zGrille - 0.4, z2: zGrille + 0.4 });

	// ------------------------------------------------------------ LUMIÈRES DU JARDIN
	for (const z of [26, 60]) {
		const l = new THREE.PointLight('#ffd98a', 220, 55, 1.4);
		l.position.set(0, 8, z);
		scene.add(l);
	}

	return animes;
}
