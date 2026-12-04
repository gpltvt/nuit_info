// ================================================================
// ⛲ FONTAINE DU JARDIN : bassin à margelle moulurée, deux vasques festonnées de perles,
// pomme de pin au sommet, et surtout de la VRAIE eau qui bouge :
//  - un jet central qui monte puis retombe en gerbe dans la petite vasque,
//  - des nappes qui débordent des vasques,
//  - 8 jets en arc qui partent de mascarons en bronze sur la margelle,
//  - des ronds dans l'eau là où l'eau retombe, une surface qui ondule,
//  - des nénuphars et des projecteurs immergés pour la nuit.
// Toutes les gouttes = UN seul nuage de points (1 appel de dessin), calculé à chaque image.
// Avec « animations réduites », tout est figé sur une image déjà en mouvement (pré-calculée).
// ================================================================
import * as THREE from 'three';
import { MAT, ajouter } from './materiaux.js';

const G = 9.8; // pesanteur
const NIVEAU_EAU = 0.72; // surface du bassin (le dessus de la margelle est à 0,88 : le couple G&G y est assis !)

/** Hasard reproductible (même fontaine à chaque visite) */
function hasard(graine) {
	let s = graine;
	return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

/** Carte de relief de l'eau (normal map) : vaguelettes qui se répètent sans couture */
function textureVagues() {
	const T = 128;
	const c = document.createElement('canvas');
	c.width = c.height = T;
	const g = c.getContext('2d');
	const img = g.createImageData(T, T);
	const h = (x, y) => {
		const u = (x / T) * Math.PI * 2, v = (y / T) * Math.PI * 2;
		return Math.sin(u * 3 + v) * 0.5 + Math.sin(v * 4 - u * 2) * 0.35 + Math.sin(u * 7 + v * 5) * 0.15;
	};
	for (let y = 0; y < T; y++)
		for (let x = 0; x < T; x++) {
			const dx = h(x + 1, y) - h(x - 1, y), dy = h(x, y + 1) - h(x, y - 1);
			const n = new THREE.Vector3(-dx * 2, -dy * 2, 1).normalize();
			const i = (y * T + x) * 4;
			img.data[i] = (n.x * 0.5 + 0.5) * 255;
			img.data[i + 1] = (n.y * 0.5 + 0.5) * 255;
			img.data[i + 2] = (n.z * 0.5 + 0.5) * 255;
			img.data[i + 3] = 255;
		}
	g.putImageData(img, 0, 0);
	const t = new THREE.CanvasTexture(c);
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	return t;
}

/** Fond du bassin en mosaïque bleue (petits carreaux et une rosace) */
function textureMosaique() {
	const T = 512;
	const c = document.createElement('canvas');
	c.width = c.height = T;
	const g = c.getContext('2d');
	const alea = hasard(7);
	const bleus = ['#123a52', '#174a66', '#1d5878', '#0f3348', '#22607f'];
	for (let y = 0; y < T; y += 8)
		for (let x = 0; x < T; x += 8) {
			const d = Math.hypot(x - T / 2, y - T / 2);
			g.fillStyle = Math.abs(d - 150) < 8 || Math.abs(d - 60) < 6 ? '#b8963c' : bleus[Math.floor(alea() * bleus.length)];
			g.fillRect(x, y, 7, 7);
		}
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
}

/** Goutte (point lumineux doux) */
function textureGoutte() {
	const c = document.createElement('canvas');
	c.width = c.height = 32;
	const g = c.getContext('2d');
	const d = g.createRadialGradient(16, 16, 0, 16, 16, 16);
	d.addColorStop(0, 'rgba(255,255,255,1)');
	d.addColorStop(0.4, 'rgba(220,240,255,0.7)');
	d.addColorStop(1, 'rgba(200,230,255,0)');
	g.fillStyle = d;
	g.fillRect(0, 0, 32, 32);
	return new THREE.CanvasTexture(c);
}

/** Dalles de pierre posées en cercles (texture du dallage autour du bassin, en coordonnées polaires du RingGeometry) */
function textureDalles() {
	const c = document.createElement('canvas');
	c.width = 512;
	c.height = 512;
	const g = c.getContext('2d');
	g.fillStyle = '#d9cdb0';
	g.fillRect(0, 0, 512, 512);
	// joints : cercles et rayons (le RingGeometry a des UV « à plat » : on dessine en vue de dessus)
	g.strokeStyle = 'rgba(120,105,80,0.55)';
	g.lineWidth = 2;
	for (const r of [216, 229, 242, 255]) { g.beginPath(); g.arc(256, 256, r, 0, Math.PI * 2); g.stroke(); }
	for (let k = 0; k < 96; k++) {
		const a = (k / 96) * Math.PI * 2, d = k % 2 ? 0 : 13;
		g.beginPath(); g.moveTo(256 + Math.cos(a) * (216 + d), 256 + Math.sin(a) * (216 + d)); g.lineTo(256 + Math.cos(a) * 256, 256 + Math.sin(a) * 256); g.stroke();
	}
	for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '90,80,60'},0.06)`; g.fillRect(Math.random() * 512, Math.random() * 512, 3, 3); }
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
}

/** Profil tourné [rayon, y] → LatheGeometry */
const tourne = (points, segments = 64) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), segments);

export function construireFontaine(scene, obstacles, { x: bx, z: bz, rayon }) {
	const pierre = MAT.pierreLisse;
	const bronze = new THREE.MeshStandardMaterial({ color: '#5d4a2c', metalness: 0.75, roughness: 0.45 });
	const groupe = new THREE.Group();
	groupe.position.set(bx, 0, bz);
	scene.add(groupe);

	// ------------------------------------------------ BASSIN : margelle moulurée (dessus plat à 0,88 pour s'asseoir)
	ajouter(groupe, tourne([
		[rayon - 0.05, 0.2], [rayon - 0.05, 0.8], [rayon, 0.86], [rayon + 0.1, 0.88], [rayon + 0.35, 0.88],
		[rayon + 0.45, 0.84], [rayon + 0.5, 0.76], [rayon + 0.46, 0.7], [rayon + 0.55, 0.62],
		[rayon + 0.55, 0.2], [rayon + 0.66, 0.13], [rayon + 0.72, 0]
	]), pierre);
	// dallage de pierre autour du bassin : la base évasée de la margelle repose dessus
	// (sinon elle sortait du gazon en un mince croissant clair, sur les côtés de l'allée)
	const dallage = ajouter(groupe, new THREE.RingGeometry(rayon + 0.4, rayon + 1.6, 96, 1), new THREE.MeshStandardMaterial({ map: textureDalles(), roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -2 }), 0, 0.016, 0);
	dallage.rotation.x = -Math.PI / 2;
	// bordure fine en bord de dallage
	const bord = ajouter(groupe, new THREE.TorusGeometry(rayon + 1.6, 0.05, 6, 96), pierre, 0, 0.02, 0);
	bord.rotation.x = Math.PI / 2;
	bord.scale.z = 0.5;
	// fond en mosaïque, sous l'eau
	ajouter(groupe, new THREE.CircleGeometry(rayon - 0.05, 64), new THREE.MeshStandardMaterial({ map: textureMosaique(), roughness: 0.6 }), 0, 0.22, 0).rotation.x = -Math.PI / 2;

	// ------------------------------------------------ SURFACE DE L'EAU (ondule)
	const vagues = textureVagues();
	vagues.repeat.set(5, 5);
	const matEau = new THREE.MeshStandardMaterial({ color: '#2a6f8c', metalness: 0.35, roughness: 0.06, normalMap: vagues, normalScale: new THREE.Vector2(0.55, 0.55), transparent: true, opacity: 0.8, emissive: '#0b3d55', emissiveIntensity: 0.35 });
	ajouter(groupe, new THREE.CircleGeometry(rayon - 0.05, 64), matEau, 0, NIVEAU_EAU, 0).rotation.x = -Math.PI / 2;

	// ------------------------------------------------ PIED, VASQUES FESTONNÉES, POMME DE PIN
	// pied en balustre
	ajouter(groupe, tourne([[0.001, NIVEAU_EAU - 0.1], [0.75, NIVEAU_EAU - 0.1], [0.7, 0.95], [0.48, 1.05], [0.38, 1.3], [0.45, 1.5], [0.3, 1.7], [0.28, 1.95], [0.001, 1.95]], 32), pierre);
	const vasques = [
		{ y: 1.9, r: 2.05, eau: 2.32 }, // grande vasque
		{ y: 3.05, r: 1.12, eau: 3.47 } // petite vasque
	];
	const perle = new THREE.SphereGeometry(0.055, 8, 6);
	for (const v of vasques) {
		// coupe : dessous galbé avec godrons (bagues), lèvre ourlée
		ajouter(groupe, tourne([
			[0.001, v.y], [v.r * 0.25, v.y + 0.02], [v.r * 0.55, v.y + 0.12], [v.r * 0.85, v.y + 0.3], [v.r, v.y + 0.42],
			[v.r + 0.09, v.y + 0.5], [v.r + 0.06, v.y + 0.56], [v.r - 0.05, v.y + 0.52], [v.r * 0.5, v.y + 0.42], [0.001, v.y + 0.4]
		], 48), pierre);
		// eau dans la vasque
		const m = matEau.clone();
		m.normalMap = vagues; // même texture, même ondulation
		ajouter(groupe, new THREE.CircleGeometry(v.r - 0.04, 40), m, 0, v.eau, 0).rotation.x = -Math.PI / 2;
		// rang de perles sous la lèvre (InstancedMesh : 1 appel de dessin)
		const n = Math.round(v.r * 20);
		const inst = new THREE.InstancedMesh(perle, pierre, n);
		const mat = new THREE.Matrix4();
		for (let i = 0; i < n; i++) {
			const a = (i / n) * Math.PI * 2;
			inst.setMatrixAt(i, mat.makeTranslation(Math.cos(a) * (v.r + 0.02), v.y + 0.36, Math.sin(a) * (v.r + 0.02)));
		}
		groupe.add(inst);
	}
	// fût entre les vasques, puis pomme de pin d'où jaillit le jet
	ajouter(groupe, tourne([[0.001, 2.25], [0.3, 2.25], [0.22, 2.45], [0.16, 2.7], [0.22, 2.85], [0.18, 3.05], [0.001, 3.05]], 24), pierre);
	ajouter(groupe, tourne([[0.001, 3.4], [0.16, 3.45], [0.2, 3.6], [0.17, 3.78], [0.09, 3.92], [0.02, 4.0], [0.001, 4.0]], 24), bronze);
	// écailles de la pomme de pin
	const ecaille = new THREE.ConeGeometry(0.045, 0.08, 4);
	const instEcailles = new THREE.InstancedMesh(ecaille, bronze, 40);
	const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), un = new THREE.Vector3(1, 1, 1);
	for (let i = 0; i < 40; i++) {
		const t = i / 40, a = i * 2.4; // spirale « nombre d'or »
		const y = 3.47 + t * 0.48, r = 0.19 * Math.sin(Math.PI * (0.2 + t * 0.75));
		e.set(-0.9, -a + Math.PI / 2, 0, 'YXZ');
		instEcailles.setMatrixAt(i, m4.compose(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), q.setFromEuler(e), un));
	}
	groupe.add(instEcailles);

	// ------------------------------------------------ DAUPHINS EN BRONZE PATINÉ (départ des 8 jets en arc)
	// Corps = tube lisse le long d'une courbe en S, épais à la tête et fin à la queue,
	// posé sur la margelle : la tête plonge vers l'eau et crache le jet vers le centre.
	// Nageoires, museau et yeux = sphères aplaties (InstancedMesh : 1 appel de dessin).
	const patine = new THREE.MeshStandardMaterial({ color: '#6f9478', metalness: 0.55, roughness: 0.45 });
	const boule = new THREE.SphereGeometry(1, 10, 8);
	const corps = new THREE.CatmullRomCurve3([[0, 0.1, 0.28], [0, 0.26, 0.12], [0, 0.46, 0.02], [0, 0.66, -0.02], [0, 0.8, 0.08], [0, 0.84, 0.18]].map((p) => new THREE.Vector3(...p)));
	// tube de rayon 1, puis chaque anneau est ramené à l'épaisseur voulue à cet endroit
	const SEG = 40, RAD = 12;
	const geoCorps = new THREE.TubeGeometry(corps, SEG, 1, RAD);
	const epaisseur = (u) => 0.16 * (1 - u) * Math.min(1, 0.45 + u * 8) + 0.02;
	const pv = geoCorps.attributes.position, centre = new THREE.Vector3(), v = new THREE.Vector3();
	for (let i = 0; i < pv.count; i++) {
		const u = Math.floor(i / (RAD + 1)) / SEG;
		corps.getPointAt(u, centre);
		v.fromBufferAttribute(pv, i).sub(centre).multiplyScalar(epaisseur(u)).add(centre);
		pv.setXYZ(i, v.x, v.y, v.z);
	}
	geoCorps.computeVertexNormals();
	const instCorps = new THREE.InstancedMesh(geoCorps, patine, 8);
	const instDauphins = new THREE.InstancedMesh(boule, patine, 8 * 9);
	let d = 0;
	const departsArcs = [];
	const place = (g, x, y, z, sx, sy, sz, ry = 0, rx = 0) => {
		const o = new THREE.Object3D();
		o.position.set(x, y, z);
		o.rotation.set(rx, ry, 0);
		o.scale.set(sx, sy, sz);
		o.updateMatrix();
		g.updateMatrix();
		instDauphins.setMatrixAt(d++, new THREE.Matrix4().multiplyMatrices(g.matrix, o.matrix));
	};
	for (let i = 0; i < 8; i++) {
		const a = (i / 8) * Math.PI * 2 + Math.PI / 8; // décalés : aucun ne gêne le couple assis
		const r = rayon + 0.2;
		const g = new THREE.Object3D();
		g.position.set(Math.cos(a) * r, 0.88, Math.sin(a) * r);
		g.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)) + Math.PI; // +z local → vers le centre
		g.updateMatrix();
		instCorps.setMatrixAt(i, g.matrix);
		const tete = corps.getPointAt(0);
		place(g, tete.x, tete.y, tete.z, epaisseur(0), epaisseur(0), epaisseur(0)); // bout de la tête arrondi
		const q = corps.getPointAt(1);
		place(g, q.x - 0.08, q.y, q.z + 0.02, 0.1, 0.018, 0.05, 0.5); // nageoires de la queue (en éventail)
		place(g, q.x + 0.08, q.y, q.z + 0.02, 0.1, 0.018, 0.05, -0.5);
		place(g, 0, 0.0, 0.4, 0.05, 0.045, 0.1, 0, 0.5); // museau, tourné vers l'eau
		place(g, 0, 0.44, -0.1, 0.02, 0.1, 0.08, 0, -0.4); // nageoire dorsale
		for (const sx of [-1, 1]) {
			place(g, sx * 0.13, 0.16, 0.26, 0.09, 0.02, 0.05, sx * 0.6, 0.3); // nageoires latérales
			place(g, sx * 0.1, 0.16, 0.32, 0.025, 0.025, 0.025); // yeux
		}
		// bouche : le jet part de là, vers le centre
		departsArcs.push({ x: Math.cos(a) * (r - 0.5), y: 0.9, z: Math.sin(a) * (r - 0.5), dx: -Math.cos(a), dz: -Math.sin(a) });
	}
	instDauphins.count = d;
	groupe.add(instCorps, instDauphins);

	// ------------------------------------------------ NÉNUPHARS
	const matFeuille = new THREE.MeshStandardMaterial({ color: '#2f6b2a', roughness: 0.7, side: THREE.DoubleSide });
	const matFleur = new THREE.MeshStandardMaterial({ color: '#f4b6cf', roughness: 0.6, emissive: '#5a1f35', emissiveIntensity: 0.2 });
	const alea = hasard(42);
	for (let i = 0; i < 9; i++) {
		const a = alea() * Math.PI * 2, r = 3 + alea() * 2.2, taille = 0.25 + alea() * 0.2;
		const f = ajouter(groupe, new THREE.CircleGeometry(taille, 20, 0.35, Math.PI * 2 - 0.35), matFeuille, Math.cos(a) * r, NIVEAU_EAU + 0.01, Math.sin(a) * r);
		f.rotation.set(-Math.PI / 2, 0, alea() * Math.PI * 2);
		if (i % 3 === 0) {
			for (let p = 0; p < 6; p++) {
				const pa = (p / 6) * Math.PI * 2;
				const petale = ajouter(groupe, new THREE.ConeGeometry(0.05, 0.16, 4), matFleur, Math.cos(a) * r + Math.cos(pa) * 0.05, NIVEAU_EAU + 0.07, Math.sin(a) * r + Math.sin(pa) * 0.05);
				petale.rotation.set(Math.sin(pa) * 0.6, 0, -Math.cos(pa) * 0.6);
			}
			ajouter(groupe, new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd84a' }), Math.cos(a) * r, NIVEAU_EAU + 0.09, Math.sin(a) * r);
		}
	}

	// ------------------------------------------------ PROJECTEURS IMMERGÉS (lueur la nuit)
	const matSpot = new THREE.MeshBasicMaterial({ color: '#bff0ff' });
	for (let i = 0; i < 6; i++) {
		const a = (i / 6) * Math.PI * 2;
		ajouter(groupe, new THREE.CircleGeometry(0.14, 16), matSpot, Math.cos(a) * 1.1, 0.24, Math.sin(a) * 1.1).rotation.x = -Math.PI / 2;
	}
	const lueur = new THREE.PointLight('#8fdcff', 18, 9, 1.6); // une seule lampe : l'eau et la pierre s'éclairent de bleu
	lueur.position.set(0, 1.2, 0);
	groupe.add(lueur);

	// ------------------------------------------------ RONDS DANS L'EAU (là où l'eau retombe)
	const ronds = [];
	const geoRond = new THREE.RingGeometry(0.75, 0.82, 40);
	const ajouterRond = (x, y, z, phase, taille = 1) => {
		const m = new THREE.MeshBasicMaterial({ color: '#d8f2ff', transparent: true, opacity: 0, depthWrite: false });
		const r = ajouter(groupe, geoRond, m, x, y + 0.012, z);
		r.rotation.x = -Math.PI / 2;
		ronds.push({ r, phase, taille });
	};
	departsArcs.forEach((d, i) => ajouterRond(d.x + d.dx * 2.15, NIVEAU_EAU, d.z + d.dz * 2.15, i / 8, 0.6));
	for (let i = 0; i < 6; i++) {
		const a = (i / 6) * Math.PI * 2;
		ajouterRond(Math.cos(a) * 2.35, NIVEAU_EAU, Math.sin(a) * 2.35, i / 6 + 0.3, 0.7); // sous la nappe de la grande vasque
	}
	ajouterRond(0, vasques[1].eau, 0, 0.5, 0.9); // dans la petite vasque, sous la gerbe

	// ------------------------------------------------ L'EAU QUI COULE : un nuage de gouttes
	// Chaque goutte : position, vitesse, émetteur. Elle meurt en touchant l'eau, puis renaît à sa source.
	const EMETTEURS = [
		{ n: 520, type: 'gerbe' }, // jet central
		{ n: 8 * 110, type: 'arc' }, // 8 jets en arc
		{ n: 560, type: 'nappe', v: 0 }, // débord de la grande vasque
		{ n: 260, type: 'nappe', v: 1 } // débord de la petite vasque
	];
	const total = EMETTEURS.reduce((s, e) => s + e.n, 0);
	const pos = new Float32Array(total * 3), vit = new Float32Array(total * 3), quel = new Uint8Array(total), sousType = new Uint8Array(total);
	let k = 0;
	EMETTEURS.forEach((e, ie) => {
		for (let i = 0; i < e.n; i++, k++) {
			quel[k] = ie;
			sousType[k] = e.type === 'arc' ? i % 8 : 0;
		}
	});
	const rnd = hasard(2046);
	/** (re)lance la goutte i depuis sa source */
	function lancer(i) {
		const e = EMETTEURS[quel[i]], j = i * 3;
		if (e.type === 'gerbe') {
			const a = rnd() * Math.PI * 2, ouverture = 0.25 + rnd() * 0.55;
			pos[j] = 0; pos[j + 1] = 4.0; pos[j + 2] = 0;
			vit[j] = Math.cos(a) * ouverture; vit[j + 1] = 5.6 + rnd() * 0.5; vit[j + 2] = Math.sin(a) * ouverture;
		} else if (e.type === 'arc') {
			const d = departsArcs[sousType[i]], b = 0.04;
			pos[j] = d.x; pos[j + 1] = d.y; pos[j + 2] = d.z;
			vit[j] = d.dx * 2.6 + (rnd() - 0.5) * b; vit[j + 1] = 3.9 + (rnd() - 0.5) * 0.15; vit[j + 2] = d.dz * 2.6 + (rnd() - 0.5) * b;
		} else {
			const v = vasques[e.v], a = rnd() * Math.PI * 2;
			pos[j] = Math.cos(a) * (v.r + 0.1); pos[j + 1] = v.y + 0.52; pos[j + 2] = Math.sin(a) * (v.r + 0.1);
			const sortie = 0.25 + rnd() * 0.2;
			vit[j] = Math.cos(a) * sortie; vit[j + 1] = 0; vit[j + 2] = Math.sin(a) * sortie;
		}
	}
	/** Hauteur où la goutte touche de l'eau, selon où elle tombe */
	function sol(x, z, type) {
		const r = Math.hypot(x, z);
		if (type !== 'arc' && r < vasques[1].r) return vasques[1].eau;
		if (type !== 'arc' && r < vasques[0].r) return vasques[0].eau;
		return NIVEAU_EAU;
	}
	function avancer(dt) {
		for (let i = 0; i < total; i++) {
			const j = i * 3;
			vit[j + 1] -= G * dt;
			pos[j] += vit[j] * dt; pos[j + 1] += vit[j + 1] * dt; pos[j + 2] += vit[j + 2] * dt;
			const type = EMETTEURS[quel[i]].type;
			if (vit[j + 1] < 0 && pos[j + 1] < sol(pos[j], pos[j + 2], type)) lancer(i);
		}
	}
	// départ « en régime » : chaque goutte est lancée puis avancée d'un temps au hasard
	for (let i = 0; i < total; i++) {
		lancer(i);
		const pas = rnd() * 1.6;
		for (let t = 0; t < pas; t += 1 / 30) {
			const j = i * 3;
			vit[j + 1] -= G / 30;
			pos[j] += vit[j] / 30; pos[j + 1] += vit[j + 1] / 30; pos[j + 2] += vit[j + 2] / 30;
			if (vit[j + 1] < 0 && pos[j + 1] < sol(pos[j], pos[j + 2], EMETTEURS[quel[i]].type)) lancer(i);
		}
	}
	const geoGouttes = new THREE.BufferGeometry();
	geoGouttes.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
	const gouttes = new THREE.Points(geoGouttes, new THREE.PointsMaterial({ map: textureGoutte(), color: '#e8f7ff', size: 0.11, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }));
	gouttes.frustumCulled = false; // les gouttes bougent : la boîte englobante calculée au départ ne suffit pas
	groupe.add(gouttes);

	// ------------------------------------------------ ANIMATION (appelée à chaque image par le moteur)
	let avant = null;
	gouttes.userData.anime = (t) => {
		const dt = avant === null ? 0 : Math.min(0.05, t - avant); // pas de saut géant après un onglet en pause
		avant = t;
		avancer(dt);
		geoGouttes.attributes.position.needsUpdate = true;
		vagues.offset.set(t * 0.03, t * 0.02); // la surface ondule
		for (const { r, phase, taille } of ronds) {
			const p = (t * 0.8 + phase) % 1; // 0 → 1 : le rond s'élargit et s'efface
			r.scale.setScalar(taille * (0.2 + p));
			r.material.opacity = 0.45 * (1 - p);
		}
	};
	// image figée (animations réduites) : quelques ronds visibles quand même
	for (const { r, phase, taille } of ronds) {
		r.scale.setScalar(taille * (0.2 + phase % 1));
		r.material.opacity = 0.45 * (1 - (phase % 1));
	}

	obstacles.push({ x1: bx - rayon - 0.3, x2: bx + rayon + 0.3, z1: bz - rayon - 0.3, z2: bz + rayon + 0.3 });
}
