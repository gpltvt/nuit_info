// ================================================================
// 🧍 PERSONNAGES : visiteurs (PNJ) et gardien du musée, en 3D « low poly ».
// Chaque visiteur est tiré au hasard (mais toujours le même grâce à une graine) :
// silhouette (pantalon ou jupe), couleur de peau, coiffure, lunettes, chapeau,
// sac à dos, écharpe, audioguide… Les options de plan.js peuvent tout imposer.
//
// animerPersonnage() les fait respirer, changer d'appui et tourner la tête
// vers le visiteur qui s'approche (sauf si l'on préfère réduire les animations).
// ================================================================
import * as THREE from 'three';

const PEAUX = ['#f1cfb0', '#e0b48f', '#c68e63', '#a8724c', '#6b4630', '#4a2f20'];
const CHEVEUX = ['#2b1d12', '#4a3020', '#8a5a2b', '#c9a227', '#d8d0c0', '#1a1a1a', '#a0412d'];
const PANTALONS = ['#2a2a33', '#3a4a6a', '#4a3a2a', '#5a5a5a', '#1f3a5a'];
const COIFFURES = ['court', 'long', 'chignon', 'boucles', 'queue', 'chauve'];

/** Générateur aléatoire reproductible */
function hasard(graine) {
	let s = (graine * 9301 + 49297) % 233280;
	return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}
const choisir = (r, liste) => liste[Math.floor(r() * liste.length)];

// géométries partagées par tous les personnages (créées une fois)
let GEO = null;
function geometries() {
	if (GEO) return GEO;
	GEO = {
		chaussure: new THREE.BoxGeometry(0.11, 0.08, 0.26),
		jambe: new THREE.CapsuleGeometry(0.068, 0.7, 4, 10),
		bras: new THREE.CapsuleGeometry(0.052, 0.5, 4, 8),
		main: new THREE.SphereGeometry(0.055, 10, 8),
		cou: new THREE.CylinderGeometry(0.05, 0.06, 0.12, 10),
		tete: new THREE.SphereGeometry(0.115, 20, 16),
		oeil: new THREE.SphereGeometry(0.016, 8, 6),
		nez: new THREE.SphereGeometry(0.02, 8, 6),
		oreille: new THREE.SphereGeometry(0.025, 8, 6),
		cheveuxDessus: new THREE.SphereGeometry(0.125, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.4), // calotte : s'arrête au-dessus des sourcils
		boucle: new THREE.SphereGeometry(0.045, 8, 6),
		jupe: new THREE.CylinderGeometry(0.17, 0.3, 0.55, 16, 1, true),
		torse: new THREE.LatheGeometry([[0, 0], [0.16, 0], [0.17, 0.12], [0.19, 0.3], [0.23, 0.47], [0.21, 0.55], [0.09, 0.6], [0, 0.6]].map(([a, b]) => new THREE.Vector2(a, b)), 16)
	};
	return GEO;
}

function piece(parent, geo, mat, x, y, z) {
	const m = new THREE.Mesh(geo, mat);
	m.position.set(x, y, z);
	parent.add(m);
	return m;
}

/**
 * Crée un personnage. options (toutes facultatives) :
 *  couleur, peau, cheveux, coiffure, jupe, lunettes, chapeau, sacADos, echarpe,
 *  audioguide, uniforme (gardien), graine
 * Renvoie un THREE.Group avec userData.parties (pour l'animation).
 */
export function creerPersonnage(options = {}) {
	const G = geometries();
	const r = hasard(options.graine ?? 1);
	const o = {
		peau: choisir(r, PEAUX),
		cheveux: choisir(r, CHEVEUX),
		coiffure: choisir(r, COIFFURES),
		pantalon: choisir(r, PANTALONS),
		jupe: r() < 0.3,
		lunettes: r() < 0.35,
		chapeau: r() < 0.2 ? choisir(r, ['beret', 'casquette']) : null,
		sacADos: r() < 0.3,
		echarpe: r() < 0.3,
		audioguide: r() < 0.3,
		taille: 0.92 + r() * 0.16,
		...options
	};
	const mat = (couleur, rugosite = 0.8) => new THREE.MeshStandardMaterial({ color: couleur, roughness: rugosite });
	const peau = mat(o.peau, 0.6), vetement = mat(o.couleur ?? '#8a3b3b'), bas = mat(o.uniforme ? '#151d33' : o.pantalon), noir = mat('#151515', 0.5), cheveux = mat(o.cheveux, 0.9);

	const g = new THREE.Group();
	const corps = new THREE.Group(); // tout sauf les pieds : il oscille un peu (changement d'appui)
	g.add(corps);

	// --- pieds et jambes
	for (const x of [-0.1, 0.1]) {
		piece(g, G.chaussure, noir, x, 0.04, 0.04);
		piece(corps, G.jambe, o.jupe ? peau : bas, x, 0.47, 0);
	}
	if (o.jupe) piece(corps, G.jupe, vetement, 0, 0.82, 0).material.side = THREE.DoubleSide;

	// --- buste (avec veste ouverte sur une chemise claire pour le gardien)
	const torse = piece(corps, G.torse, vetement, 0, 0.88, 0);
	torse.scale.set(1, 1, 0.72);
	if (o.uniforme) {
		piece(corps, new THREE.BoxGeometry(0.1, 0.4, 0.02), mat('#f3efe6'), 0, 1.25, 0.125);
		piece(corps, new THREE.BoxGeometry(0.04, 0.3, 0.025), mat('#7a1f2b'), 0, 1.24, 0.135); // cravate
		piece(corps, new THREE.CylinderGeometry(0.035, 0.035, 0.01, 12), new THREE.MeshStandardMaterial({ color: '#c9a227', metalness: 0.8, roughness: 0.3 }), 0.1, 1.33, 0.135).rotation.x = Math.PI / 2; // insigne
	}
	piece(corps, G.cou, peau, 0, 1.5, 0);

	// --- bras (pivot à l'épaule pour pouvoir les animer)
	const bras = [-1, 1].map((cote) => {
		const epaule = new THREE.Group();
		epaule.position.set(cote * 0.265, 1.4, 0);
		corps.add(epaule);
		piece(epaule, G.bras, vetement, 0, -0.3, 0);
		piece(epaule, G.main, peau, 0, -0.62, 0);
		epaule.rotation.z = cote * 0.08;
		return epaule;
	});
	if (o.uniforme) bras.forEach((b) => (b.rotation.x = 0.35)); // mains dans le dos
	if (o.audioguide) {
		// avant-bras tendu : il consulte son audioguide
		bras[1].rotation.set(-0.9, 0, 0.05);
		piece(bras[1], new THREE.BoxGeometry(0.07, 0.03, 0.15), noir, 0, -0.64, 0.03);
	}

	// --- tête : visage, oreilles, coiffure
	const tete = new THREE.Group();
	tete.position.set(0, 1.66, 0);
	corps.add(tete);
	piece(tete, G.tete, peau, 0, 0, 0).scale.set(0.92, 1.08, 1);
	for (const x of [-0.04, 0.04]) {
		piece(tete, G.oeil, noir, x, 0.02, 0.1);
		piece(tete, new THREE.BoxGeometry(0.04, 0.008, 0.01), cheveux, x, 0.055, 0.105); // sourcils
	}
	piece(tete, G.nez, peau, 0, -0.01, 0.115);
	piece(tete, new THREE.BoxGeometry(0.04, 0.008, 0.01), mat('#8a4a3a'), 0, -0.055, 0.105); // bouche
	for (const x of [-0.105, 0.105]) piece(tete, G.oreille, peau, x, 0, 0);

	if (o.coiffure !== 'chauve') {
		const calotte = piece(tete, G.cheveuxDessus, cheveux, 0, 0.012, -0.012);
		calotte.scale.set(0.98, 1.05, 1.06);
		calotte.rotation.x = -0.35; // basculée vers l'arrière : front dégagé, nuque couverte
	}
	if (o.coiffure === 'long') piece(tete, new THREE.BoxGeometry(0.24, 0.28, 0.08), cheveux, 0, -0.1, -0.08);
	if (o.coiffure === 'chignon') piece(tete, G.boucle, cheveux, 0, 0.1, -0.1).scale.setScalar(1.4);
	if (o.coiffure === 'queue') piece(tete, new THREE.CapsuleGeometry(0.035, 0.18, 4, 8), cheveux, 0, -0.04, -0.14).rotation.x = 0.4;
	if (o.coiffure === 'boucles') for (let i = 0; i < 12; i++) {
		const a = (i / 12) * Math.PI * 2;
		piece(tete, G.boucle, cheveux, Math.cos(a) * 0.11, 0.05 + (i % 2) * 0.04, Math.sin(a) * 0.11 - 0.02);
	}
	if (o.coiffure === 'chauve' && !o.uniforme) piece(tete, new THREE.SphereGeometry(0.08, 10, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), cheveux, 0, -0.05, 0.05).scale.set(1, 0.9, 0.8); // barbe

	// --- accessoires
	if (o.lunettes) {
		const monture = new THREE.MeshStandardMaterial({ color: '#222', metalness: 0.5, roughness: 0.4 });
		for (const x of [-0.042, 0.042]) piece(tete, new THREE.TorusGeometry(0.028, 0.006, 6, 16), monture, x, 0.02, 0.112);
		piece(tete, new THREE.BoxGeometry(0.03, 0.006, 0.006), monture, 0, 0.025, 0.115);
	}
	if (o.uniforme || o.chapeau === 'casquette') {
		piece(tete, new THREE.CylinderGeometry(0.125, 0.125, 0.07, 18), o.uniforme ? bas : vetement, 0, 0.1, 0);
		piece(tete, new THREE.BoxGeometry(0.2, 0.015, 0.1), noir, 0, 0.07, 0.12); // visière
	} else if (o.chapeau === 'beret') {
		piece(tete, new THREE.SphereGeometry(0.135, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#2a2a3a'), 0.02, 0.06, 0).scale.set(1.1, 0.45, 1.1);
	}
	if (o.sacADos) {
		piece(corps, new THREE.BoxGeometry(0.28, 0.36, 0.14), mat(choisir(r, ['#c9a227', '#3a6a5a', '#7a2e2e', '#2f4a6b']), 0.9), 0, 1.22, -0.2);
		for (const x of [-0.1, 0.1]) piece(corps, new THREE.BoxGeometry(0.035, 0.4, 0.02), noir, x, 1.25, 0.13);
	}
	if (o.echarpe) piece(corps, new THREE.TorusGeometry(0.085, 0.035, 8, 16), mat(choisir(r, ['#c0392b', '#f2c14e', '#e8d9a8', '#2f7a8a'])), 0, 1.47, 0).rotation.x = Math.PI / 2;

	g.scale.setScalar(o.taille);
	g.userData.figeBras = Boolean(o.uniforme);
	g.userData.parties = { corps, tete, torse, bras, phase: r() * 10 };
	return g;
}

/**
 * Petites animations d'un personnage à l'instant t (secondes).
 * cible : position du visiteur {x, z} (la tête se tourne vers lui s'il est proche).
 */
export function animerPersonnage(g, t, cible) {
	const p = g.userData.parties;
	if (!p) return;
	const tt = t + p.phase;
	p.torse.scale.y = 1 + Math.sin(tt * 1.6) * 0.012; // respiration
	p.corps.rotation.z = Math.sin(tt * 0.35) * 0.02; // changement d'appui
	// regard : si le visiteur est à moins de 4 m, il se tourne doucement vers lui pour lui parler ;
	// sinon il observe autour de lui
	let lacet = Math.sin(tt * 0.25) * 0.5;
	if (cible) {
		const dx = cible.x - g.position.x, dz = cible.z - g.position.z;
		if (Math.hypot(dx, dz) < 4) {
			const ecart = () => { const a = Math.atan2(dx, dz) - g.rotation.y; return Math.atan2(Math.sin(a), Math.cos(a)); }; // entre -π et π
			g.rotation.y += ecart() * 0.03; // le corps suit lentement
			lacet = THREE.MathUtils.clamp(ecart(), -1, 1); // la tête plus vite
		}
	}
	p.tete.rotation.y += (lacet - p.tete.rotation.y) * 0.06; // tourne doucement
	if (!g.userData.figeBras) p.bras[0].rotation.x = Math.sin(tt * 0.7) * 0.04;
}
