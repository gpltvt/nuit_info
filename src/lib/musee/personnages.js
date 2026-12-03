// ================================================================
// 🧍 PERSONNAGES : visiteurs (PNJ) et gardien du musée, en 3D « low poly ».
// Chaque visiteur est tiré au hasard (mais toujours le même grâce à une graine) :
// silhouette (pantalon ou jupe), couleur de peau, coiffure, couleur des yeux,
// lunettes, chapeau, sac à dos, écharpe, audioguide… Les options de plan.js
// peuvent tout imposer.
//
// Le corps est articulé comme une marionnette : hanche → genou → cheville,
// épaule → coude → main. On peut donc l'asseoir (option assis) ou plier les bras.
//
// animerPersonnage() les fait respirer, cligner des yeux, changer d'appui et
// tourner la tête vers le visiteur qui s'approche (sauf si l'on préfère réduire
// les animations : la fonction n'est alors jamais appelée).
// ================================================================
import * as THREE from 'three';

const PEAUX = ['#f1cfb0', '#e0b48f', '#c68e63', '#a8724c', '#6b4630', '#4a2f20'];
const CHEVEUX = ['#2b1d12', '#4a3020', '#8a5a2b', '#c9a227', '#d8d0c0', '#1a1a1a', '#a0412d'];
const YEUX = ['#4a2f1a', '#3a5a8a', '#4a6a3a', '#2a1a10', '#6a5a3a'];
const PANTALONS = ['#2a2a33', '#3a4a6a', '#4a3a2a', '#5a5a5a', '#1f3a5a'];
const CHAUSSURES = ['#151515', '#5a3a22', '#e8e4dc', '#2a2a3a'];
const COIFFURES = ['court', 'long', 'chignon', 'boucles', 'queue', 'chauve', 'carre'];

/** Hauteur du dessous des cuisses quand le personnage est assis (à multiplier par sa taille) */
export const HAUTEUR_ASSISE = 0.80;

/** Générateur aléatoire reproductible */
function hasard(graine) {
	let s = (graine * 9301 + 49297) % 233280;
	return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}
const choisir = (r, liste) => liste[Math.floor(r() * liste.length)];

/** Éclaircit ou assombrit une couleur (f > 1 : plus clair) */
function nuance(couleur, f) {
	return '#' + new THREE.Color(couleur).multiplyScalar(f).getHexString();
}

// géométries partagées par tous les personnages (créées une fois)
let GEO = null;
function geometries() {
	if (GEO) return GEO;
	const tour = (points, n = 16) => new THREE.LatheGeometry(points.map(([a, b]) => new THREE.Vector2(a, b)), n);
	GEO = {
		chaussure: new THREE.CapsuleGeometry(0.055, 0.15, 4, 10),
		semelle: new THREE.BoxGeometry(0.115, 0.025, 0.27),
		cuisse: new THREE.CapsuleGeometry(0.084, 0.3, 4, 12),
		tibia: new THREE.CapsuleGeometry(0.066, 0.3, 4, 12),
		bassin: new THREE.SphereGeometry(0.175, 16, 10, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65),
		brasHaut: new THREE.CapsuleGeometry(0.056, 0.22, 4, 8),
		avantBras: new THREE.CapsuleGeometry(0.048, 0.2, 4, 8),
		poignet: new THREE.CylinderGeometry(0.052, 0.052, 0.04, 10), // manchette
		main: new THREE.SphereGeometry(0.05, 10, 8),
		pouce: new THREE.CapsuleGeometry(0.016, 0.035, 3, 6),
		cou: new THREE.CylinderGeometry(0.05, 0.06, 0.12, 10),
		tete: new THREE.SphereGeometry(0.115, 24, 18),
		blancOeil: new THREE.SphereGeometry(0.019, 10, 8),
		iris: new THREE.SphereGeometry(0.011, 10, 8),
		pupille: new THREE.SphereGeometry(0.0055, 6, 6),
		nez: new THREE.SphereGeometry(0.02, 8, 6),
		joue: new THREE.SphereGeometry(0.022, 8, 6),
		oreille: new THREE.SphereGeometry(0.025, 8, 6),
		bouton: new THREE.SphereGeometry(0.009, 6, 6),
		cheveuxDessus: new THREE.SphereGeometry(0.125, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.4), // calotte : s'arrête au-dessus des sourcils
		tempe: new THREE.SphereGeometry(0.05, 10, 8),
		// chevelure qui tombe dans le dos (demi-cylindre ouvert vers l'avant)
		nappeLongue: new THREE.CylinderGeometry(0.118, 0.15, 0.32, 18, 1, true, Math.PI / 2, Math.PI),
		nappeCarre: new THREE.CylinderGeometry(0.122, 0.14, 0.17, 18, 1, true, Math.PI * 0.42, Math.PI * 1.16),
		boucle: new THREE.SphereGeometry(0.045, 8, 6),
		jupe: new THREE.CylinderGeometry(0.17, 0.3, 0.55, 18, 1, true),
		ceinture: new THREE.CylinderGeometry(0.168, 0.168, 0.04, 16),
		torse: tour([[0, 0], [0.16, 0], [0.17, 0.12], [0.185, 0.3], [0.225, 0.46], [0.215, 0.53], [0.16, 0.58], [0.07, 0.61], [0, 0.61]])
	};
	return GEO;
}

function piece(parent, geo, mat, x, y, z) {
	const m = new THREE.Mesh(geo, mat);
	m.position.set(x, y, z);
	parent.add(m);
	return m;
}
function articulation(parent, x, y, z) {
	const a = new THREE.Group();
	a.position.set(x, y, z);
	parent.add(a);
	return a;
}

/**
 * Crée un personnage. options (toutes facultatives) :
 *  couleur, peau, cheveux, coiffure, yeux, jupe, lunettes, chapeau, sacADos, echarpe,
 *  audioguide, uniforme (gardien), assis, taille, graine
 * Renvoie un THREE.Group avec userData.parties (pour l'animation et les poses).
 */
export function creerPersonnage(options = {}) {
	const G = geometries();
	const r = hasard(options.graine ?? 1);
	const o = {
		peau: choisir(r, PEAUX),
		cheveux: choisir(r, CHEVEUX),
		coiffure: choisir(r, COIFFURES),
		yeux: choisir(r, YEUX),
		pantalon: choisir(r, PANTALONS),
		chaussures: choisir(r, CHAUSSURES),
		jupe: r() < 0.3,
		lunettes: r() < 0.35,
		chapeau: r() < 0.2 ? choisir(r, ['beret', 'casquette']) : null,
		sacADos: r() < 0.3,
		echarpe: r() < 0.3,
		audioguide: r() < 0.3,
		chemise: r() < 0.5, // col de chemise clair sous le haut
		taille: 0.92 + r() * 0.16,
		...options
	};
	if (o.assis) o.jupe = false; // une jupe-cloche assise traverserait les cuisses : pantalon
	const mat = (couleur, rugosite = 0.8) => new THREE.MeshStandardMaterial({ color: couleur, roughness: rugosite });
	const couleurHaut = o.couleur ?? '#8a3b3b';
	const peau = mat(o.peau, 0.55), vetement = mat(couleurHaut), bas = mat(o.uniforme ? '#151d33' : o.pantalon, 0.85);
	const noir = mat('#151515', 0.5), cheveux = mat(o.cheveux, 0.75), chaussure = mat(o.uniforme ? '#0d0d0d' : o.chaussures, 0.45);
	const levres = mat(nuance(o.peau, 0.72), 0.5), blanc = mat('#f7f4ee', 0.3), clair = mat('#f3efe6');

	const g = new THREE.Group();
	const corps = new THREE.Group(); // tout le personnage : il oscille un peu (changement d'appui)
	g.add(corps);

	// --- jambes : hanche → genou → cheville (le pied suit la jambe)
	const jambes = [-1, 1].map((cote) => {
		const hanche = articulation(corps, cote * 0.092, 0.88, 0);
		piece(hanche, G.cuisse, o.jupe ? peau : bas, 0, -0.21, 0);
		const genou = articulation(hanche, 0, -0.43, 0);
		piece(genou, G.tibia, o.jupe ? peau : bas, 0, -0.2, 0);
		const cheville = articulation(genou, 0, -0.4, 0);
		const pied = piece(cheville, G.chaussure, chaussure, 0, -0.005, 0.045);
		pied.rotation.x = Math.PI / 2; // capsule couchée : bout arrondi
		piece(cheville, G.semelle, noir, 0, -0.04, 0.045);
		return { hanche, genou, cheville };
	});
	// bassin : relie les deux cuisses (plus de jour entre les jambes)
	piece(corps, G.bassin, o.jupe ? vetement : bas, 0, 0.9, 0).scale.set(1, 0.6, 0.74);
	if (o.jupe) {
		piece(corps, G.jupe, vetement, 0, 0.82, 0).material.side = THREE.DoubleSide;
	} else {
		const ceinture = piece(corps, G.ceinture, o.uniforme ? noir : mat('#3a2616', 0.5), 0, 0.92, 0);
		ceinture.scale.z = 0.74;
		piece(corps, new THREE.BoxGeometry(0.045, 0.035, 0.01), new THREE.MeshStandardMaterial({ color: '#c9a227', metalness: 0.8, roughness: 0.3 }), 0, 0.92, 0.126); // boucle
	}

	// --- buste : haut, col, boutons (veste ouverte sur une chemise claire pour le gardien)
	const torse = piece(corps, G.torse, vetement, 0, 0.88, 0);
	torse.scale.set(1, 1, 0.72);
	if (o.uniforme) {
		piece(corps, new THREE.BoxGeometry(0.1, 0.4, 0.02), clair, 0, 1.25, 0.125);
		piece(corps, new THREE.BoxGeometry(0.04, 0.3, 0.025), mat('#7a1f2b'), 0, 1.24, 0.135); // cravate
		piece(corps, new THREE.CylinderGeometry(0.035, 0.035, 0.01, 12), new THREE.MeshStandardMaterial({ color: '#c9a227', metalness: 0.8, roughness: 0.3 }), 0.1, 1.33, 0.135).rotation.x = Math.PI / 2; // insigne
	} else {
		// col en V : deux pointes posées sur la poitrine
		for (const cote of [-1, 1]) {
			const pointe = piece(corps, new THREE.BoxGeometry(0.075, 0.012, 0.05), o.chemise ? clair : mat(nuance(couleurHaut, 0.8)), cote * 0.04, 1.46, 0.085);
			pointe.rotation.set(-0.5, 0, cote * -0.55);
		}
		if (o.chemise) for (let i = 0; i < 3; i++) piece(corps, G.bouton, mat(nuance(couleurHaut, 0.55), 0.4), 0, 1.34 - i * 0.12, 0.133 + i * 0.002);
		// petite poche de poitrine
		piece(corps, new THREE.BoxGeometry(0.07, 0.006, 0.01), mat(nuance(couleurHaut, 0.75)), -0.08, 1.31, 0.145);
	}
	piece(corps, G.cou, peau, 0, 1.51, 0);

	// --- bras : épaule → coude → main (pivots pour pouvoir les plier)
	const bras = [-1, 1].map((cote) => {
		const epaule = articulation(corps, cote * 0.262, 1.41, 0);
		piece(epaule, G.brasHaut, vetement, 0, -0.14, 0);
		const coude = articulation(epaule, 0, -0.3, 0);
		piece(coude, G.avantBras, vetement, 0, -0.13, 0);
		piece(coude, G.poignet, o.chemise || o.uniforme ? clair : vetement, 0, -0.25, 0);
		const main = piece(coude, G.main, peau, 0, -0.31, 0.005);
		main.scale.set(0.8, 1.2, 0.6);
		const pouce = piece(coude, G.pouce, peau, -cote * 0.03, -0.29, 0.03);
		pouce.rotation.z = cote * 0.5;
		epaule.rotation.z = cote * 0.07;
		coude.rotation.x = -0.12; // bras jamais tout à fait raides
		epaule.userData.coude = coude;
		return epaule;
	});
	if (o.uniforme) bras.forEach((b) => { b.rotation.x = 0.45; b.userData.coude.rotation.x = -0.5; }); // mains dans le dos
	if (o.audioguide) {
		// avant-bras relevé : il consulte son audioguide
		bras[1].rotation.set(-0.25, 0, 0.05);
		bras[1].userData.coude.rotation.x = -1.25;
		piece(bras[1].userData.coude, new THREE.BoxGeometry(0.07, 0.15, 0.025), noir, 0, -0.33, 0.045);
	}

	// --- tête : visage (yeux qui clignent, joues, bouche), oreilles, coiffure
	const tete = articulation(corps, 0, 1.665, 0);
	piece(tete, G.tete, peau, 0, 0, 0).scale.set(0.92, 1.08, 1);
	const yeux = [];
	for (const x of [-0.04, 0.04]) {
		const oeil = articulation(tete, x, 0.02, 0.1);
		piece(oeil, G.blancOeil, blanc, 0, 0, 0).scale.set(1, 0.85, 0.6);
		piece(oeil, G.iris, mat(o.yeux, 0.3), 0, 0, 0.008).scale.set(1, 1, 0.5);
		piece(oeil, G.pupille, noir, 0, 0, 0.0115);
		yeux.push(oeil);
		const sourcil = piece(tete, new THREE.BoxGeometry(0.042, 0.009, 0.012), cheveux, x, 0.053, 0.104);
		sourcil.rotation.z = -Math.sign(x) * 0.12;
		piece(tete, G.joue, mat('#' + new THREE.Color(o.peau).lerp(new THREE.Color('#e8828a'), 0.22).getHexString(), 0.6), x * 1.55, -0.028, 0.092).scale.set(0.8, 0.55, 0.4); // joues rosées
	}
	piece(tete, G.nez, peau, 0, -0.01, 0.112).scale.set(0.9, 1.2, 1);
	const bouche = piece(tete, new THREE.TorusGeometry(0.02, 0.005, 5, 12, Math.PI), levres, 0, -0.045, 0.104);
	bouche.rotation.z = Math.PI; // demi-cercle tourné vers le bas : un sourire
	for (const x of [-0.105, 0.105]) piece(tete, G.oreille, peau, x, 0, 0).scale.set(0.5, 1, 0.8);

	if (o.coiffure !== 'chauve') {
		const calotte = piece(tete, G.cheveuxDessus, cheveux, 0, 0.012, -0.012);
		calotte.scale.set(0.98, 1.05, 1.06);
		calotte.rotation.x = -0.35; // basculée vers l'arrière : front dégagé, nuque couverte
		// cheveux sur les tempes, devant les oreilles : la coiffure n'est plus un simple bonnet
		for (const x of [-0.098, 0.098]) piece(tete, G.tempe, cheveux, x, 0.04, 0.0).scale.set(0.35, 0.8, 0.9);
	}
	if (o.coiffure === 'long') {
		piece(tete, G.nappeLongue, cheveux, 0, -0.1, -0.005).material = Object.assign(cheveux.clone(), { side: THREE.DoubleSide });
		for (const x of [-0.11, 0.11]) piece(tete, G.tempe, cheveux, x, -0.06, -0.02).scale.set(0.4, 1.6, 0.9); // mèches sur les épaules
	}
	if (o.coiffure === 'carre') piece(tete, G.nappeCarre, cheveux, 0, -0.035, -0.005).material = Object.assign(cheveux.clone(), { side: THREE.DoubleSide });
	if (o.coiffure === 'chignon') piece(tete, G.boucle, cheveux, 0, 0.1, -0.1).scale.setScalar(1.4);
	if (o.coiffure === 'queue') {
		piece(tete, G.boucle, mat('#c0392b'), 0, 0.02, -0.125).scale.setScalar(0.35); // chouchou
		piece(tete, new THREE.CapsuleGeometry(0.035, 0.18, 4, 8), cheveux, 0, -0.06, -0.14).rotation.x = 0.4;
	}
	if (o.coiffure === 'boucles') for (let i = 0; i < 14; i++) {
		const a = (i / 14) * Math.PI * 2;
		if (Math.sin(a) > 0.75) continue; // pas de boucle devant le visage
		piece(tete, G.boucle, cheveux, Math.cos(a) * 0.11, 0.05 + (i % 2) * 0.04, Math.sin(a) * 0.11 - 0.02);
	}
	if (o.coiffure === 'chauve' && !o.uniforme) piece(tete, new THREE.SphereGeometry(0.08, 10, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), cheveux, 0, -0.05, 0.05).scale.set(1, 0.9, 0.8); // barbe

	// --- accessoires
	if (o.lunettes) {
		const monture = new THREE.MeshStandardMaterial({ color: o.lunettes === true ? '#222' : o.lunettes, metalness: 0.5, roughness: 0.4 });
		const verre = new THREE.MeshStandardMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.18, roughness: 0.05 });
		for (const x of [-0.042, 0.042]) {
			piece(tete, new THREE.TorusGeometry(0.028, 0.0055, 6, 18), monture, x, 0.02, 0.12);
			piece(tete, new THREE.CircleGeometry(0.027, 16), verre, x, 0.02, 0.121);
			const branche = piece(tete, new THREE.BoxGeometry(0.005, 0.005, 0.11), monture, Math.sign(x) * 0.072, 0.025, 0.068);
			branche.rotation.y = Math.sign(x) * 0.25;
		}
		piece(tete, new THREE.BoxGeometry(0.03, 0.006, 0.006), monture, 0, 0.026, 0.123);
	}
	if (o.uniforme || o.chapeau === 'casquette') {
		piece(tete, new THREE.CylinderGeometry(0.125, 0.125, 0.07, 18), o.uniforme ? bas : vetement, 0, 0.1, 0);
		piece(tete, new THREE.BoxGeometry(0.2, 0.015, 0.1), noir, 0, 0.07, 0.12); // visière
	} else if (o.chapeau === 'beret') {
		piece(tete, new THREE.SphereGeometry(0.135, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#2a2a3a'), 0.02, 0.06, 0).scale.set(1.1, 0.45, 1.1);
	}
	if (o.sacADos) {
		const sac = mat(choisir(r, ['#c9a227', '#3a6a5a', '#7a2e2e', '#2f4a6b']), 0.9);
		piece(corps, new THREE.BoxGeometry(0.28, 0.36, 0.14), sac, 0, 1.22, -0.2);
		piece(corps, new THREE.BoxGeometry(0.2, 0.14, 0.05), sac, 0, 1.12, -0.29); // poche avant
		for (const x of [-0.1, 0.1]) piece(corps, new THREE.BoxGeometry(0.035, 0.4, 0.02), noir, x, 1.25, 0.13);
	}
	if (o.echarpe) {
		const couleur = mat(choisir(r, ['#c0392b', '#f2c14e', '#e8d9a8', '#2f7a8a']));
		piece(corps, new THREE.TorusGeometry(0.085, 0.035, 8, 16), couleur, 0, 1.47, 0).rotation.x = Math.PI / 2;
		piece(corps, new THREE.BoxGeometry(0.07, 0.26, 0.03), couleur, 0.05, 1.32, 0.14).rotation.z = 0.1; // pan qui tombe
	}

	// --- pose assise : cuisses à l'horizontale, tibias à la verticale, mains posées
	if (o.assis) {
		jambes.forEach((j, i) => {
			j.hanche.rotation.set(-Math.PI / 2, (i ? -1 : 1) * 0.08, 0);
			j.genou.rotation.x = Math.PI / 2 + 0.12;
		});
		bras.forEach((b) => { b.rotation.x = -0.45; b.userData.coude.rotation.x = -0.75; }); // mains sur les genoux
		torse.rotation.x = 0.04;
	}

	g.scale.setScalar(o.taille);
	g.userData.figeBras = Boolean(o.uniforme || o.assis);
	g.userData.parties = { corps, tete, torse, bras, jambes, yeux, phase: r() * 10 };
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
	if (!g.userData.figeBras) p.corps.rotation.z = Math.sin(tt * 0.35) * 0.02; // changement d'appui
	// clignement des yeux : un battement rapide toutes les ~4 secondes
	const battement = (tt * 0.27) % 1;
	const ouverture = battement < 0.03 ? 0.1 : 1;
	p.yeux.forEach((oeil) => (oeil.scale.y = ouverture));
	// regard : si le visiteur est à moins de 4 m, il se tourne doucement vers lui pour lui parler ;
	// sinon il observe autour de lui
	// lacetRepos : direction où le personnage regarde au repos (le couple se regarde)
	const repos = g.userData.lacetRepos;
	let lacet = repos === undefined ? Math.sin(tt * 0.25) * 0.5 : repos + Math.sin(tt * 0.25) * 0.12, hochement = 0;
	if (cible) {
		const dx = cible.x - g.position.x, dz = cible.z - g.position.z;
		if (Math.hypot(dx, dz) < 4) {
			const ecart = () => { const a = Math.atan2(dx, dz) - g.rotation.y; return Math.atan2(Math.sin(a), Math.cos(a)); }; // entre -π et π
			if (!g.userData.immobile) g.rotation.y += ecart() * 0.03; // le corps suit lentement
			lacet = THREE.MathUtils.clamp(ecart(), -1, 1); // la tête plus vite
			hochement = Math.sin(tt * 2.2) * 0.04; // il parle : petits hochements de tête
		}
	}
	p.tete.rotation.y += (lacet - p.tete.rotation.y) * 0.06; // tourne doucement
	p.tete.rotation.x += (hochement - p.tete.rotation.x) * 0.1;
	if (!g.userData.figeBras) p.bras[0].rotation.x = Math.sin(tt * 0.7) * 0.04;
}
