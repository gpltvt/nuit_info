// ================================================================
// 📱 RELIQUES DE 2026 : des objets du quotidien de 2026, exposés en 2046 comme des
// antiquités (sous cloche de verre, sur coussin de velours). Chacun est modelé en 3D :
// smartphone, ordinateur avec un assistant IA, écouteurs sans fil, carte bancaire,
// clé USB, chargeur et ses câbles, clé de voiture à essence, mot de passe sur post-it.
// Les objets sont présentés agrandis (réplique « à l'échelle du musée »).
// ================================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/** Petite texture dessinée au canvas */
function dessin(l, h, peindre) {
	const c = document.createElement('canvas');
	c.width = l;
	c.height = h;
	peindre(c.getContext('2d'), l, h);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 4;
	return t;
}

/** Rectangle arrondi (canvas) */
function arrondi(c, x, y, l, h, r) {
	c.beginPath();
	c.roundRect(x, y, l, h, r);
}

const mat = (o) => new THREE.MeshStandardMaterial(o);
const ecranMat = (map, eclat = 0.85) => mat({ map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: eclat, roughness: 0.2 });

function poser(g, geo, m, x = 0, y = 0, z = 0) {
	const mesh = new THREE.Mesh(geo, m);
	mesh.position.set(x, y, z);
	g.add(mesh);
	return mesh;
}

// ------------------------------------------------------------ SMARTPHONE
function smartphone() {
	const g = new THREE.Group();
	const ecran = dessin(256, 512, (c, l, h) => {
		const fond = c.createLinearGradient(0, 0, l, h);
		fond.addColorStop(0, '#3b2a7a');
		fond.addColorStop(0.55, '#c2477d');
		fond.addColorStop(1, '#f39a5c');
		c.fillStyle = fond;
		c.fillRect(0, 0, l, h);
		c.fillStyle = '#000';
		arrondi(c, l / 2 - 38, 12, 76, 22, 11); // îlot de la caméra
		c.fill();
		c.fillStyle = '#fff';
		c.textAlign = 'center';
		c.font = '600 18px system-ui, sans-serif';
		c.fillText('jeudi 3 décembre', l / 2, 80);
		c.font = '300 76px system-ui, sans-serif';
		c.fillText('23:59', l / 2, 160);
		// notifications empilées : la vie de 2026 en résumé
		const notifs = [['💬', 'Groupe Nuit de l’Info', '147 nouveaux messages'], ['🔋', 'Batterie faible', '9 % restants'], ['🔔', 'Rappel', 'Mettre à jour (encore)'], ['📦', 'Livraison', 'Votre colis arrive demain']];
		notifs.forEach(([ico, titre, texte], i) => {
			const y = 210 + i * 64;
			c.fillStyle = 'rgba(255,255,255,0.28)';
			arrondi(c, 18, y, l - 36, 54, 14);
			c.fill();
			c.textAlign = 'left';
			c.font = '22px system-ui, sans-serif';
			c.fillText(ico, 30, y + 35);
			c.font = '600 15px system-ui, sans-serif';
			c.fillStyle = '#fff';
			c.fillText(titre, 64, y + 24);
			c.font = '14px system-ui, sans-serif';
			c.fillText(texte, 64, y + 43);
		});
		c.fillStyle = 'rgba(255,255,255,0.85)';
		arrondi(c, l / 2 - 50, h - 22, 100, 6, 3);
		c.fill();
	});
	const L = 0.3, H = 0.62, E = 0.04;
	poser(g, new RoundedBoxGeometry(L, H, E, 4, 0.04), mat({ color: '#2c2f36', metalness: 0.7, roughness: 0.3 }));
	poser(g, new THREE.PlaneGeometry(L * 0.92, H * 0.95), ecranMat(ecran), 0, 0, E / 2 + 0.001);
	// dos : bloc photo à trois objectifs
	poser(g, new RoundedBoxGeometry(0.13, 0.13, 0.016, 3, 0.02), mat({ color: '#1b1d22', metalness: 0.6, roughness: 0.25 }), -0.06, H / 2 - 0.1, -E / 2 - 0.006);
	for (const [x, y] of [[-0.09, 0.22], [-0.035, 0.22], [-0.062, 0.18]]) {
		const o = poser(g, new THREE.CylinderGeometry(0.022, 0.022, 0.012, 20), mat({ color: '#0a0c12', metalness: 0.9, roughness: 0.05 }), x, y, -E / 2 - 0.016);
		o.rotation.x = Math.PI / 2;
	}
	// debout sur un petit présentoir incliné
	g.rotation.x = -0.18;
	g.position.y = H / 2 + 0.05;
	const tout = new THREE.Group();
	tout.add(g);
	poser(tout, new THREE.BoxGeometry(0.34, 0.04, 0.16), mat({ color: '#d9d4c7', roughness: 0.4 }), 0, 0.02, 0.02);
	return tout;
}

// ------------------------------------------------------------ ORDINATEUR + ASSISTANT IA
function assistantIA() {
	const g = new THREE.Group();
	const ecran = dessin(512, 320, (c, l, h) => {
		c.fillStyle = '#f5f1e8';
		c.fillRect(0, 0, l, h);
		c.fillStyle = '#e6dfd0';
		c.fillRect(0, 0, l, 30);
		c.fillStyle = '#c96442';
		c.font = '600 16px system-ui, sans-serif';
		c.fillText('✳ Assistant IA', 14, 21);
		// bulles de discussion
		const bulle = (x, y, l2, lignes, fond, couleur) => {
			c.fillStyle = fond;
			arrondi(c, x, y, l2, 14 + lignes.length * 20, 12);
			c.fill();
			c.fillStyle = couleur;
			c.font = '15px system-ui, sans-serif';
			lignes.forEach((t, i) => c.fillText(t, x + 12, y + 24 + i * 20));
		};
		bulle(190, 44, 306, ['Il est 3 h du matin, aide-moi à finir', 'le défi de la Nuit de l’Info !'], '#d8d0c0', '#2b2b2b');
		bulle(16, 108, 360, ['Bien sûr ! Commençons par le plan.', 'Voici trois idées de fonctionnalités…', '1. Un musée en 3D qui…'], '#ffffff', '#2b2b2b');
		bulle(16, 190, 230, ['(réfléchit…) ● ● ●'], '#ffffff', '#9a8f7c');
		c.strokeStyle = '#d0c7b5';
		c.lineWidth = 2;
		arrondi(c, 14, h - 52, l - 28, 38, 12);
		c.stroke();
		c.fillStyle = '#9a8f7c';
		c.font = '14px system-ui, sans-serif';
		c.fillText('Écrire un message…', 28, h - 27);
	});
	const clavier = dessin(256, 160, (c, l, h) => {
		c.fillStyle = '#b9bcc2';
		c.fillRect(0, 0, l, h);
		c.fillStyle = '#2a2c31';
		for (let r = 0; r < 5; r++) for (let k = 0; k < 13; k++) {
			const w = r === 4 && k === 6 ? 70 : 15;
			if (r === 4 && k > 6 && k < 11) continue;
			c.fillRect(8 + k * 18.5, 8 + r * 18, w, 14);
		}
		c.fillStyle = '#a7aab0';
		c.fillRect(l / 2 - 40, 108, 80, 46); // pavé tactile
	});
	const alu = mat({ color: '#c4c7cc', metalness: 0.75, roughness: 0.35 });
	poser(g, new RoundedBoxGeometry(0.62, 0.025, 0.42, 3, 0.01), alu, 0, 0.0125, 0);
	const dessus = poser(g, new THREE.PlaneGeometry(0.6, 0.4), mat({ map: clavier, roughness: 0.6 }), 0, 0.0255, 0);
	dessus.rotation.x = -Math.PI / 2;
	// écran ouvert à 110°, charnière à l'arrière
	const charniere = new THREE.Group();
	charniere.position.set(0, 0.025, -0.21);
	charniere.rotation.x = -0.35;
	g.add(charniere);
	poser(charniere, new RoundedBoxGeometry(0.62, 0.4, 0.014, 3, 0.008), alu, 0, 0.2, 0);
	poser(charniere, new THREE.PlaneGeometry(0.57, 0.36), ecranMat(ecran, 0.3), 0, 0.205, 0.0075);
	g.position.z = 0.04;
	return g;
}

// ------------------------------------------------------------ ÉCOUTEURS SANS FIL
function ecouteurs() {
	const g = new THREE.Group();
	const blanc = mat({ color: '#f4f4f2', roughness: 0.25 });
	// boîtier ouvert
	poser(g, new RoundedBoxGeometry(0.3, 0.2, 0.12, 6, 0.055), blanc, 0, 0.1, 0);
	const couvercle = new THREE.Group();
	couvercle.position.set(0, 0.2, -0.06);
	couvercle.rotation.x = -1.15;
	g.add(couvercle);
	poser(couvercle, new RoundedBoxGeometry(0.3, 0.12, 0.08, 6, 0.035), blanc, 0, 0, 0.06).scale.set(1, 1, 1);
	poser(g, new THREE.SphereGeometry(0.008, 8, 6), mat({ color: '#5cff7a', emissive: '#2bdc4f', emissiveIntensity: 2 }), 0, 0.12, 0.061);
	// deux écouteurs : coque arrondie + tige
	for (const s of [-1, 1]) {
		const e = new THREE.Group();
		e.position.set(s * 0.12, 0.26, 0.13);
		e.rotation.set(0.3, s * 0.5, s * 0.25);
		g.add(e);
		poser(e, new THREE.SphereGeometry(0.045, 20, 14), blanc).scale.set(1, 0.9, 1.1);
		poser(e, new THREE.SphereGeometry(0.022, 12, 8), mat({ color: '#30333a', roughness: 0.6 }), 0, 0, 0.042).scale.set(1, 1, 0.5);
		poser(e, new THREE.CylinderGeometry(0.014, 0.012, 0.13, 12), blanc, 0, -0.08, -0.01);
	}
	// petit socle incliné sous les écouteurs
	poser(g, new THREE.BoxGeometry(0.34, 0.03, 0.12), mat({ color: '#d9d4c7', roughness: 0.4 }), 0, 0.015, 0.13);
	for (const s of [-1, 1]) poser(g, new THREE.CylinderGeometry(0.006, 0.006, 0.2, 6), mat({ color: '#c9a227', metalness: 0.8, roughness: 0.3 }), s * 0.12, 0.12, 0.13);
	return g;
}

// ------------------------------------------------------------ CARTE BANCAIRE
function carteBancaire() {
	const t = dessin(512, 323, (c, l, h) => {
		const f = c.createLinearGradient(0, 0, l, h);
		f.addColorStop(0, '#1b3a6b');
		f.addColorStop(1, '#3f7cc4');
		c.fillStyle = f;
		c.fillRect(0, 0, l, h);
		// vagues décoratives
		c.strokeStyle = 'rgba(255,255,255,0.12)';
		c.lineWidth = 18;
		for (let i = 0; i < 4; i++) {
			c.beginPath();
			c.moveTo(-20, 220 + i * 30);
			c.bezierCurveTo(150, 150 + i * 30, 330, 300 + i * 30, 540, 190 + i * 30);
			c.stroke();
		}
		// puce dorée
		const p = c.createLinearGradient(50, 110, 130, 170);
		p.addColorStop(0, '#f3d27a');
		p.addColorStop(1, '#b88a2c');
		c.fillStyle = p;
		arrondi(c, 52, 112, 78, 58, 10);
		c.fill();
		c.strokeStyle = 'rgba(90,60,10,0.6)';
		c.lineWidth = 2;
		c.strokeRect(70, 112, 42, 58);
		c.beginPath();
		c.moveTo(52, 141);
		c.lineTo(130, 141);
		c.stroke();
		// sans contact
		c.strokeStyle = '#fff';
		c.lineWidth = 4;
		for (let i = 1; i <= 3; i++) {
			c.beginPath();
			c.arc(150, 141, i * 9, -0.7, 0.7);
			c.stroke();
		}
		c.fillStyle = '#fff';
		c.font = '600 34px monospace';
		c.fillText('4970 •••• •••• 2026', 48, 232);
		c.font = '18px monospace';
		c.fillText('VALIDE JUSQU’À 12/29', 48, 268);
		c.font = '600 22px system-ui, sans-serif';
		c.fillText('MME OU M. VISITEUR', 48, 300);
		c.font = 'italic 700 40px Georgia, serif';
		c.textAlign = 'right';
		c.fillText('BANQUE', l - 30, 60);
	});
	const g = new THREE.Group();
	const carte = new THREE.Group();
	carte.position.y = 0.2;
	carte.rotation.x = -0.25;
	g.add(carte);
	poser(carte, new RoundedBoxGeometry(0.54, 0.34, 0.008, 2, 0.003), mat({ color: '#1b3a6b', roughness: 0.4 }));
	poser(carte, new THREE.PlaneGeometry(0.535, 0.337), mat({ map: t, roughness: 0.35, metalness: 0.15 }), 0, 0, 0.0045);
	poser(g, new THREE.BoxGeometry(0.4, 0.03, 0.14), mat({ color: '#d9d4c7', roughness: 0.4 }), 0, 0.015, 0.04);
	return g;
}

// ------------------------------------------------------------ CLÉ USB
function cleUSB() {
	const g = new THREE.Group();
	const corps = new THREE.Group();
	corps.position.y = 0.09;
	corps.rotation.set(0, 0.5, 0.35);
	g.add(corps);
	poser(corps, new RoundedBoxGeometry(0.38, 0.13, 0.06, 4, 0.025), mat({ color: '#d1342f', roughness: 0.45 }));
	poser(corps, new THREE.BoxGeometry(0.15, 0.1, 0.04), mat({ color: '#d8dade', metalness: 0.95, roughness: 0.2 }), 0.26, 0, 0);
	for (const y of [-0.025, 0.025]) poser(corps, new THREE.BoxGeometry(0.04, 0.025, 0.042), mat({ color: '#222' }), 0.29, y, 0);
	// anneau porte-clés
	const anneau = poser(corps, new THREE.TorusGeometry(0.05, 0.008, 8, 24), mat({ color: '#c0c3c8', metalness: 0.9, roughness: 0.25 }), -0.22, 0, 0);
	anneau.rotation.y = Math.PI / 2;
	poser(corps, new THREE.PlaneGeometry(0.2, 0.06), mat({ map: dessin(256, 64, (c) => { c.fillStyle = '#fff'; c.font = '700 34px system-ui'; c.fillText('32 Go', 60, 44); }), transparent: true }), -0.02, 0, 0.031);
	return g;
}

// ------------------------------------------------------------ CHARGEUR ET CÂBLES
function chargeur() {
	const g = new THREE.Group();
	const blanc = mat({ color: '#f2f2ef', roughness: 0.35 });
	poser(g, new RoundedBoxGeometry(0.2, 0.2, 0.16, 4, 0.03), blanc, -0.08, 0.1, 0);
	// fiche européenne : deux broches rondes
	for (const s of [-1, 1]) {
		const b = poser(g, new THREE.CylinderGeometry(0.012, 0.012, 0.1, 10), mat({ color: '#d4d6da', metalness: 0.95, roughness: 0.2 }), -0.08 + s * 0.045, 0.1, -0.12);
		b.rotation.x = Math.PI / 2;
	}
	// câble emmêlé, jusqu'au connecteur USB-C
	const pts = [];
	for (let i = 0; i <= 40; i++) {
		const u = i / 40, a = u * Math.PI * 5;
		pts.push(new THREE.Vector3(0.02 + u * 0.18 + Math.cos(a) * 0.1 * (1 - u * 0.5), 0.03 + Math.abs(Math.sin(a * 0.5)) * 0.08 + u * 0.06, Math.sin(a) * 0.12));
	}
	pts.unshift(new THREE.Vector3(-0.08, 0.1, 0.08));
	poser(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.01, 8), blanc);
	const fin = pts[pts.length - 1];
	const embout = poser(g, new RoundedBoxGeometry(0.07, 0.03, 0.02, 2, 0.008), blanc, fin.x + 0.035, fin.y, fin.z);
	embout.rotation.y = 0.2;
	poser(g, new RoundedBoxGeometry(0.03, 0.012, 0.016, 2, 0.005), mat({ color: '#c8cacd', metalness: 0.9, roughness: 0.2 }), fin.x + 0.083, fin.y, fin.z + 0.008);
	return g;
}

// ------------------------------------------------------------ CLÉ DE VOITURE À ESSENCE
function cleVoiture() {
	const g = new THREE.Group();
	const k = new THREE.Group();
	k.position.y = 0.04;
	k.rotation.y = 0.4;
	g.add(k);
	const noir = mat({ color: '#1c1d20', roughness: 0.5 });
	poser(k, new RoundedBoxGeometry(0.2, 0.05, 0.3, 4, 0.024), noir);
	// trois boutons : ouvrir, fermer, coffre
	['#3a3c42', '#3a3c42', '#8a2a2a'].forEach((couleur, i) => {
		const b = poser(k, new THREE.CylinderGeometry(0.028, 0.028, 0.012, 16), mat({ color: couleur, roughness: 0.6 }), 0, 0.028, -0.07 + i * 0.075);
		b.scale.set(1.3, 1, 1);
	});
	// lame métallique crantée
	const lame = new THREE.Shape();
	lame.moveTo(0, -0.018);
	const crans = [0.04, 0.07, 0.1, 0.13, 0.16];
	for (const x of crans) {
		lame.lineTo(x - 0.012, -0.018);
		lame.lineTo(x, -0.008);
	}
	lame.lineTo(0.22, -0.004);
	lame.lineTo(0.22, 0.018);
	lame.lineTo(0, 0.018);
	const geoLame = new THREE.ExtrudeGeometry(lame, { depth: 0.01, bevelEnabled: false });
	const l = poser(k, geoLame, mat({ color: '#d2d4d8', metalness: 0.95, roughness: 0.25 }), 0, -0.005, 0.15);
	l.rotation.set(-Math.PI / 2, 0, -Math.PI / 2);
	// anneau et petite pompe à essence en breloque
	const anneau = poser(k, new THREE.TorusGeometry(0.05, 0.007, 8, 24), mat({ color: '#c0c3c8', metalness: 0.9, roughness: 0.25 }), 0, 0, -0.19);
	anneau.rotation.x = Math.PI / 2;
	poser(k, new RoundedBoxGeometry(0.08, 0.02, 0.11, 2, 0.008), mat({ color: '#d1342f', roughness: 0.5 }), 0.06, -0.01, -0.27);
	return g;
}

// ------------------------------------------------------------ MOT DE PASSE SUR POST-IT
function postIt() {
	const g = new THREE.Group();
	const jaune = '#ffe66d';
	const note = dessin(256, 256, (c, l, h) => {
		c.fillStyle = jaune;
		c.fillRect(0, 0, l, h);
		c.fillStyle = 'rgba(0,0,0,0.05)';
		c.fillRect(0, 0, l, 34);
		c.fillStyle = '#1d3b8a';
		c.font = 'italic 26px "Comic Sans MS", "Segoe Print", cursive';
		c.fillText('mot de passe :', 22, 78);
		c.font = 'italic 700 34px "Comic Sans MS", "Segoe Print", cursive';
		c.fillText('Azerty123!', 22, 132);
		c.font = 'italic 20px "Comic Sans MS", "Segoe Print", cursive';
		c.fillText('(NE PAS PERDRE)', 22, 178);
		c.strokeStyle = '#c0392b';
		c.lineWidth = 3;
		c.beginPath();
		c.moveTo(22, 140);
		c.quadraticCurveTo(120, 150, 220, 138);
		c.stroke();
	});
	// bloc de post-it
	poser(g, new THREE.BoxGeometry(0.36, 0.07, 0.36), mat({ color: '#f5d94e', roughness: 0.9 }), 0, 0.035, 0.04);
	// la feuille du dessus, décollée et un peu bombée
	const feuille = new THREE.PlaneGeometry(0.36, 0.36, 8, 8);
	const p = feuille.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const y = p.getY(i);
		p.setZ(i, Math.max(0, y - 0.05) ** 2 * 1.6); // le haut se soulève
	}
	feuille.computeVertexNormals();
	const f = poser(g, feuille, mat({ map: note, roughness: 0.85, side: THREE.DoubleSide }), 0, 0.072, 0.04);
	f.rotation.x = -Math.PI / 2;
	f.rotation.z = 0.12;
	// un deuxième post-it collé sur un petit écran (le grand classique)
	poser(g, new RoundedBoxGeometry(0.36, 0.26, 0.03, 2, 0.01), mat({ color: '#25272c', roughness: 0.4 }), 0, 0.24, -0.16).rotation.x = -0.15;
	poser(g, new THREE.PlaneGeometry(0.32, 0.22), ecranMat(dessin(128, 96, (c, l, h) => { c.fillStyle = '#0f4c81'; c.fillRect(0, 0, l, h); c.fillStyle = '#fff'; c.font = '12px system-ui'; c.fillText('Mot de passe : ••••••', 12, 52); })), 0, 0.24, -0.143).rotation.x = -0.15;
	const petit = poser(g, new THREE.PlaneGeometry(0.11, 0.11), mat({ map: dessin(64, 64, (c) => { c.fillStyle = jaune; c.fillRect(0, 0, 64, 64); c.fillStyle = '#1d3b8a'; c.font = 'italic 11px cursive'; c.fillText('code PIN :', 4, 22); c.font = 'italic 700 15px cursive'; c.fillText('0000', 6, 44); }), roughness: 0.9 }), 0.14, 0.31, -0.13);
	petit.rotation.set(-0.15, 0, -0.2);
	poser(g, new THREE.BoxGeometry(0.05, 0.12, 0.04), mat({ color: '#25272c' }), 0, 0.08, -0.17);
	return g;
}

const MODELES = { smartphone, assistantIA, ecouteurs, carteBancaire, cleUSB, chargeur, cleVoiture, postIt };

/**
 * Construit la relique « nom » (clé de MODELES), base posée en y = 0, tenant dans un rayon de ~0,35 m.
 */
export function construireRelique(nom) {
	return (MODELES[nom] ?? smartphone)();
}
