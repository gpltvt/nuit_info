// ================================================================
// 🖼️ PEINTURES PERSONNALISÉES : une scène dessinée pour chaque réussite.
// Chaque fonction reçoit le pinceau (ctx d'un canvas 512 × 384) et un
// générateur aléatoire `r()` reproductible, et peint l'œuvre.
// Utilisé par textures.tableau() : si le motif existe ici, on le prend.
//
// Ajouter une peinture : écrire une fonction ci-dessous, puis mettre son nom
// dans le champ « motif » de l'œuvre (plan.js).
// ================================================================

// ------------------------------------------------------------ petits outils
const TAU = Math.PI * 2;

function rond(c, x, y, rayon, couleur) {
	c.beginPath();
	c.arc(x, y, rayon, 0, TAU);
	c.fillStyle = couleur;
	c.fill();
}

/** Fond en dégradé vertical (liste de couleurs du haut vers le bas) */
function fond(c, l, h, couleurs) {
	const g = c.createLinearGradient(0, 0, 0, h);
	couleurs.forEach((coul, i) => g.addColorStop(i / (couleurs.length - 1), coul));
	c.fillStyle = g;
	c.fillRect(0, 0, l, h);
}

/** Ciel étoilé : n petites étoiles au hasard */
function etoiles(c, l, h, r, n = 70, hauteurMax = h) {
	for (let i = 0; i < n; i++) rond(c, r() * l, r() * hauteurMax, 0.5 + r() * 1.6, `rgba(255,250,230,${0.4 + r() * 0.6})`);
}

/** Rectangle aux coins arrondis */
function boite(c, x, y, l, h, rayon, couleur) {
	c.beginPath();
	c.roundRect(x, y, l, h, rayon);
	c.fillStyle = couleur;
	c.fill();
}

/** Hexagone (pour le télescope James Webb et les ruches de la ville-jardin) */
function hexagone(c, x, y, rayon, couleur) {
	c.beginPath();
	for (let k = 0; k < 6; k++) c.lineTo(x + Math.cos((k * Math.PI) / 3) * rayon, y + Math.sin((k * Math.PI) / 3) * rayon);
	c.closePath();
	c.fillStyle = couleur;
	c.fill();
}

/** Texte centré (pour les bulles des langues, les chiffres…) */
function ecrire(c, texte, x, y, taille, couleur, police = 'Georgia, serif') {
	c.font = `bold ${taille}px ${police}`;
	c.textAlign = 'center';
	c.textBaseline = 'middle';
	c.fillStyle = couleur;
	c.fillText(texte, x, y);
}

// ------------------------------------------------------------ les peintures
export const PEINTURES = {
	/** 2007 · Le smartphone tactile : une main tient un écran plein d'icônes */
	smartphone(c, l, h, r) {
		fond(c, l, h, ['#1a1f3d', '#3b2f5c', '#d98c5f']);
		etoiles(c, l, h, r, 40, h / 2);
		// rayons de lumière qui sortent de l'écran
		for (let i = 0; i < 12; i++) {
			c.strokeStyle = `rgba(255,230,160,${0.08 + r() * 0.1})`;
			c.lineWidth = 18;
			c.beginPath();
			c.moveTo(256, 190);
			c.lineTo(256 + Math.cos(i / 1.9) * 400, 190 - Math.abs(Math.sin(i / 1.9)) * 400);
			c.stroke();
		}
		boite(c, 196, 70, 120, 230, 18, '#111');
		boite(c, 204, 88, 104, 190, 4, '#5fb6e8');
		const couleurs = ['#f2c14e', '#e94f37', '#6fb3a5', '#ffffff', '#8bc34a', '#c77dff'];
		for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) boite(c, 212 + i * 24, 98 + j * 32, 16, 16, 4, couleurs[(i + j * 3) % 6]);
		rond(c, 256, 288, 6, '#333');
		// main stylisée
		c.fillStyle = '#d9a37a';
		c.beginPath();
		c.ellipse(256, 330, 95, 55, 0, 0, TAU);
		c.fill();
		for (const dx of [-70, 70]) boite(c, 256 + dx - 12, 230, 24, 90, 12, '#d9a37a');
	},

	/** 2012 · Le boson de Higgs : une collision dans un détecteur du LHC */
	higgs(c, l, h, r) {
		fond(c, l, h, ['#0b1026', '#0b1026']);
		const cx = 256, cy = 192;
		// couches du détecteur (octogones)
		[170, 140, 110, 75, 40].forEach((rayon, i) => {
			c.beginPath();
			for (let k = 0; k <= 8; k++) c.lineTo(cx + Math.cos((k * TAU) / 8 + 0.39) * rayon, cy + Math.sin((k * TAU) / 8 + 0.39) * rayon);
			c.strokeStyle = ['#3a4a7a', '#c9a227', '#2f7a8a', '#7a3a5a', '#e8d9a8'][i];
			c.lineWidth = 6;
			c.stroke();
		});
		// traces des particules
		for (let i = 0; i < 26; i++) {
			const a = r() * TAU, long = 60 + r() * 140, courbe = (r() - 0.5) * 80;
			c.strokeStyle = ['#f2c14e', '#ffffff', '#ff6b6b', '#6fd3ff'][i % 4];
			c.lineWidth = 2;
			c.beginPath();
			c.moveTo(cx, cy);
			c.quadraticCurveTo(cx + Math.cos(a) * long * 0.5 + courbe, cy + Math.sin(a) * long * 0.5 + courbe, cx + Math.cos(a) * long, cy + Math.sin(a) * long);
			c.stroke();
		}
		// deux grosses gerbes jaunes (les photons du Higgs)
		for (const a of [0.6, 3.75]) {
			c.fillStyle = 'rgba(255,214,90,0.75)';
			c.beginPath();
			c.moveTo(cx, cy);
			c.arc(cx, cy, 175, a - 0.12, a + 0.12);
			c.fill();
		}
		rond(c, cx, cy, 10, '#fff');
	},

	/** 2012 · CRISPR : une paire de ciseaux coupe une double hélice */
	crispr(c, l, h) {
		fond(c, l, h, ['#0f2a2a', '#1d4a44']);
		c.save();
		c.translate(256, 192);
		c.rotate(-0.35);
		for (let x = -260; x < 260; x += 6) {
			if (Math.abs(x - 20) < 18) continue; // la coupure
			const y1 = Math.sin(x / 32) * 70, y2 = -y1;
			if (x % 24 === 0) {
				c.strokeStyle = ['#e94f37', '#f2c14e', '#6fb3a5', '#c77dff'][(x / 24 + 20) % 4];
				c.lineWidth = 5;
				c.beginPath();
				c.moveTo(x, y1);
				c.lineTo(x, y2);
				c.stroke();
			}
			rond(c, x, y1, 5, '#f2e3c6');
			rond(c, x, y2, 5, '#c9a227');
		}
		c.restore();
		// ciseaux
		c.save();
		c.translate(275, 170);
		c.strokeStyle = '#dfe6ea';
		c.lineCap = 'round';
		c.lineWidth = 14;
		for (const s of [-1, 1]) {
			c.beginPath();
			c.moveTo(0, 0);
			c.lineTo(110, s * 38);
			c.stroke();
			c.lineWidth = 9;
			c.beginPath();
			c.arc(-40, -s * 30, 26, 0, TAU);
			c.stroke();
			c.lineWidth = 14;
		}
		rond(c, 0, 0, 8, '#c9a227');
		c.restore();
	},

	/** 2014 · Philae se pose sur la comète Tchouri, Rosetta veille */
	philae(c, l, h, r) {
		fond(c, l, h, ['#03040c', '#10142a']);
		etoiles(c, l, h, r, 110);
		// queue de la comète
		const g = c.createLinearGradient(260, 220, 0, 60);
		g.addColorStop(0, 'rgba(180,220,255,0.55)');
		g.addColorStop(1, 'rgba(180,220,255,0)');
		c.fillStyle = g;
		c.beginPath();
		c.moveTo(300, 190);
		c.lineTo(0, 20);
		c.lineTo(0, 150);
		c.lineTo(300, 270);
		c.fill();
		// noyau en forme de « canard » (deux lobes)
		c.fillStyle = '#5a5550';
		c.beginPath();
		c.ellipse(320, 250, 110, 70, 0.2, 0, TAU);
		c.fill();
		c.beginPath();
		c.ellipse(420, 175, 60, 48, -0.3, 0, TAU);
		c.fill();
		for (let i = 0; i < 14; i++) rond(c, 230 + r() * 220, 170 + r() * 130, 3 + r() * 9, 'rgba(30,28,26,0.6)');
		// Philae : boîte dorée sur trois pattes
		boite(c, 290, 172, 40, 26, 3, '#c9a227');
		c.strokeStyle = '#ddd';
		c.lineWidth = 3;
		for (const dx of [-14, 0, 14]) {
			c.beginPath();
			c.moveTo(310 + dx * 0.6, 196);
			c.lineTo(310 + dx * 1.8, 214);
			c.stroke();
		}
		// Rosetta et ses grands panneaux solaires, en haut à droite
		boite(c, 400, 50, 34, 28, 2, '#c9a227');
		for (const s of [-1, 1]) boite(c, s < 0 ? 300 : 438, 57, 92, 14, 1, '#28408a');
	},

	/** 2015 · Ondes gravitationnelles : deux trous noirs déforment la grille de l'espace */
	ligo(c, l, h) {
		fond(c, l, h, ['#090b1f', '#1b1f3b']);
		const puits = (x, y) => {
			// déplacement de la grille vers les deux trous noirs
			let dy = 0;
			for (const [bx, by] of [[210, 190], [300, 190]]) dy += 2400 / (Math.hypot(x - bx, (y - by) * 2) + 40);
			return dy;
		};
		c.strokeStyle = 'rgba(111,211,255,0.55)';
		c.lineWidth = 1.2;
		for (let y = 110; y < 380; y += 18) {
			c.beginPath();
			for (let x = 0; x <= l; x += 6) c.lineTo(x, y + puits(x, y) * 0.6 + Math.sin(Math.hypot(x - 256, (y - 190) * 2) / 22) * 4);
			c.stroke();
		}
		for (let x = 0; x <= l; x += 24) {
			c.beginPath();
			for (let y = 110; y < 380; y += 6) c.lineTo(x, y + puits(x, y) * 0.6);
			c.stroke();
		}
		// cercles d'ondes
		for (let k = 1; k < 6; k++) {
			c.strokeStyle = `rgba(242,193,78,${0.5 - k * 0.08})`;
			c.lineWidth = 2;
			c.beginPath();
			c.ellipse(256, 200, 60 * k, 22 * k, 0, 0, TAU);
			c.stroke();
		}
		for (const x of [210, 300]) {
			rond(c, x, 205, 26, '#f2c14e');
			rond(c, x, 205, 22, '#000');
		}
	},

	/** 2007 · Le rickroll : un tableau mystère au style néon des années 80 (easter egg) */
	rickroll(c, l, h) {
		fond(c, l, h, ['#1a0633', '#6a1b6e', '#ff6f91', '#ffc75f']);
		// soleil rayé
		c.save();
		c.beginPath();
		c.arc(256, 210, 95, Math.PI, 0);
		c.clip();
		fond(c, l, h, ['#ffe66d', '#ff6f91']);
		c.fillStyle = '#6a1b6e';
		for (let y = 150; y < 210; y += 14) c.fillRect(0, y, l, (y - 140) / 10);
		c.restore();
		// sol quadrillé
		c.fillStyle = '#12002b';
		c.fillRect(0, 210, l, 174);
		c.strokeStyle = '#ff4fd8';
		c.lineWidth = 2;
		for (let y = 212, pas = 6; y < h; y += pas, pas *= 1.35) {
			c.beginPath();
			c.moveTo(0, y);
			c.lineTo(l, y);
			c.stroke();
		}
		for (let x = -800; x <= 1300; x += 64) {
			c.beginPath();
			c.moveTo(256 + (x - 256) * 0.08, 212);
			c.lineTo(x, h);
			c.stroke();
		}
		// silhouette qui danse, en trench-coat, avec un micro
		c.fillStyle = '#0d0618';
		c.beginPath();
		c.ellipse(256, 128, 20, 24, 0, 0, TAU); // tête
		c.fill();
		c.beginPath(); // cheveux en banane
		c.ellipse(262, 104, 24, 12, -0.3, 0, TAU);
		c.fill();
		c.beginPath(); // manteau
		c.moveTo(226, 152);
		c.lineTo(286, 152);
		c.lineTo(306, 300);
		c.lineTo(206, 300);
		c.fill();
		c.lineWidth = 14;
		c.lineCap = 'round';
		c.strokeStyle = '#0d0618';
		c.beginPath(); // bras levé avec le micro
		c.moveTo(282, 162);
		c.lineTo(318, 128);
		c.lineTo(296, 112);
		c.stroke();
		c.beginPath(); // bras qui balance
		c.moveTo(230, 162);
		c.lineTo(196, 212);
		c.stroke();
		for (const [x1, x2] of [[240, 226], [272, 292]]) { // jambes
			c.beginPath();
			c.moveTo(x1, 296);
			c.lineTo(x2, 350);
			c.stroke();
		}
		rond(c, 296, 108, 8, '#c9c9d9');
		// notes de musique
		for (const [x, y] of [[120, 90], [380, 70], [410, 150], [90, 170]]) {
			ecrire(c, '♪', x, y, 44, '#5ff4ff');
		}
		ecrire(c, '?', 440, 290, 60, '#ffe66d');
	},

	/** 2016 · AlphaGo : la pierre décisive posée sur le goban */
	alphago(c, l, h, r) {
		fond(c, l, h, ['#2b1a12', '#3e2a1c']);
		c.save();
		c.translate(256, 200);
		c.transform(1, 0, -0.35, 0.55, 0, 0); // goban vu en perspective
		boite(c, -230, -230, 460, 460, 8, '#d6a85c');
		c.strokeStyle = '#3a2a10';
		c.lineWidth = 2;
		for (let i = 0; i < 19; i++) {
			c.beginPath(); c.moveTo(-216 + i * 24, -216); c.lineTo(-216 + i * 24, 216); c.stroke();
			c.beginPath(); c.moveTo(-216, -216 + i * 24); c.lineTo(216, -216 + i * 24); c.stroke();
		}
		for (let i = 0; i < 46; i++) rond(c, -216 + Math.floor(r() * 19) * 24, -216 + Math.floor(r() * 19) * 24, 11, i % 2 ? '#141414' : '#f4f4f4');
		rond(c, 0, 0, 13, '#141414');
		c.restore();
		// halo bleu autour du « coup 37 »
		const g = c.createRadialGradient(256, 200, 4, 256, 200, 70);
		g.addColorStop(0, 'rgba(111,211,255,0.9)');
		g.addColorStop(1, 'rgba(111,211,255,0)');
		c.fillStyle = g;
		c.fillRect(150, 120, 220, 160);
		ecrire(c, '37', 256, 60, 34, '#f2c14e');
	},

	/** 2020 · Vaccins à ARN messager : seringue, flacon et brin d'ARN */
	arnm(c, l, h, r) {
		fond(c, l, h, ['#e8f1f2', '#b7d3d6']);
		// brin d'ARN (une seule hélice, en ruban coloré)
		c.lineWidth = 10;
		c.lineCap = 'round';
		for (let x = 20; x < 500; x += 14) {
			c.strokeStyle = ['#e94f37', '#f2c14e', '#2f7a8a', '#7a3a5a'][Math.floor(x / 14) % 4];
			c.beginPath();
			c.moveTo(x, 300 + Math.sin(x / 40) * 30);
			c.lineTo(x + 10, 300 + Math.sin((x + 10) / 40) * 30);
			c.stroke();
		}
		// virus barré (sphère à pointes)
		for (let i = 0; i < 14; i++) {
			const a = (i / 14) * TAU;
			c.strokeStyle = '#a05050';
			c.lineWidth = 4;
			c.beginPath();
			c.moveTo(410 + Math.cos(a) * 34, 110 + Math.sin(a) * 34);
			c.lineTo(410 + Math.cos(a) * 50, 110 + Math.sin(a) * 50);
			c.stroke();
			rond(c, 410 + Math.cos(a) * 52, 110 + Math.sin(a) * 52, 5, '#a05050');
		}
		rond(c, 410, 110, 34, '#c46a6a');
		c.strokeStyle = '#1d4a44';
		c.lineWidth = 8;
		c.beginPath(); c.moveTo(360, 60); c.lineTo(460, 160); c.stroke();
		// seringue
		c.save();
		c.translate(190, 150);
		c.rotate(-0.5);
		boite(c, -110, -20, 200, 40, 6, 'rgba(255,255,255,0.85)');
		boite(c, -100, -14, 120, 28, 4, '#6fb3d6');
		boite(c, -150, -6, 40, 12, 2, '#555');
		boite(c, -160, -26, 12, 52, 3, '#555');
		boite(c, 90, -4, 70, 8, 2, '#999');
		c.restore();
		// petit flacon
		boite(c, 60, 210, 50, 70, 8, 'rgba(255,255,255,0.9)');
		boite(c, 66, 240, 38, 36, 4, '#f2c14e');
		boite(c, 64, 196, 42, 18, 3, '#2f7a8a');
		void r;
	},

	/** 2021 · AlphaFold : une protéine repliée en rubans colorés */
	alphafold(c, l, h, r) {
		fond(c, l, h, ['#14213d', '#1f2d55']);
		c.lineCap = 'round';
		let x = 90, y = 260;
		for (let s = 0; s < 9; s++) {
			const cible = [60 + r() * 390, 60 + r() * 270];
			const teinte = 200 + s * 18;
			if (s % 2) {
				// hélice alpha : spirale serrée
				for (let k = 0; k < 40; k++) {
					const t = k / 40;
					rond(c, x + (cible[0] - x) * t + Math.cos(k * 0.9) * 14, y + (cible[1] - y) * t + Math.sin(k * 0.9) * 14, 6, `hsl(${teinte},70%,${55 + Math.sin(k * 0.9) * 15}%)`);
				}
			} else {
				// feuillet bêta : large flèche plate
				c.strokeStyle = `hsl(${teinte},65%,60%)`;
				c.lineWidth = 16;
				c.beginPath();
				c.moveTo(x, y);
				c.quadraticCurveTo((x + cible[0]) / 2 + 40, (y + cible[1]) / 2 - 40, cible[0], cible[1]);
				c.stroke();
			}
			[x, y] = cible;
		}
	},

	/** 2021 · James Webb : 18 miroirs dorés et son pare-soleil, devant les galaxies */
	jwst(c, l, h, r) {
		fond(c, l, h, ['#050816', '#141a3a']);
		etoiles(c, l, h, r, 120);
		for (let i = 0; i < 6; i++) {
			c.fillStyle = `rgba(${200 + r() * 55},${150 + r() * 80},255,0.5)`;
			c.beginPath();
			c.ellipse(r() * l, r() * h, 10 + r() * 16, 4 + r() * 5, r() * 3, 0, TAU);
			c.fill();
		}
		// pare-soleil (losange violet en couches)
		for (let k = 0; k < 5; k++) {
			c.fillStyle = `rgba(${170 - k * 15},${120 - k * 10},${200 - k * 10},0.95)`;
			c.beginPath();
			c.moveTo(80 + k * 6, 300 - k * 4);
			c.lineTo(256, 250 - k * 6);
			c.lineTo(432 - k * 6, 300 - k * 4);
			c.lineTo(256, 350 - k * 4);
			c.fill();
		}
		// miroir principal : 18 hexagones dorés
		// grille hexagonale (coordonnées « axiales ») : 2 anneaux autour d'un centre vide = 18 miroirs
		const taille = 21;
		for (let q = -2; q <= 2; q++)
			for (let rr = -2; rr <= 2; rr++) {
				const s = -q - rr;
				if (Math.max(Math.abs(q), Math.abs(rr), Math.abs(s)) > 2 || (q === 0 && rr === 0)) continue;
				hexagone(c, 256 + taille * 1.5 * q, 150 + taille * Math.sqrt(3) * (rr + q / 2), taille - 1.5, (q + rr) % 2 ? '#e0b43a' : '#f2cf62');
			}
		// bras du miroir secondaire
		c.strokeStyle = '#999';
		c.lineWidth = 3;
		for (const dx of [-70, 70]) {
			c.beginPath(); c.moveTo(256 + dx, 200); c.lineTo(256, 70); c.stroke();
		}
		rond(c, 256, 70, 7, '#ccc');
	},

	/** 2018 · RGPD : un cadenas entouré des douze étoiles européennes */
	rgpd(c, l, h) {
		fond(c, l, h, ['#003399', '#00246b']);
		for (let i = 0; i < 12; i++) {
			const a = (i / 12) * TAU;
			ecrire(c, '★', 256 + Math.cos(a) * 130, 192 + Math.sin(a) * 130, 30, '#ffcc00', 'sans-serif');
		}
		c.strokeStyle = '#ffcc00';
		c.lineWidth = 16;
		c.beginPath();
		c.arc(256, 170, 42, Math.PI, 0);
		c.lineTo(298, 190);
		c.moveTo(214, 190);
		c.lineTo(214, 170);
		c.stroke();
		boite(c, 196, 180, 120, 90, 12, '#ffcc00');
		rond(c, 256, 218, 12, '#003399');
		boite(c, 250, 220, 12, 30, 3, '#003399');
	},

	/** 2026 · La 20e Nuit de l'Info : des écrans allumés sous la lune */
	nuit2026(c, l, h, r) {
		fond(c, l, h, ['#0b1026', '#1b2350', '#2b2a4a']);
		etoiles(c, l, h, r, 80, 200);
		rond(c, 400, 80, 42, '#f4ecc2');
		rond(c, 418, 70, 38, '#1b2350'); // croissant de lune
		// rangée de tables et d'ordinateurs portables qui brillent
		for (let rang = 0; rang < 2; rang++) {
			const y = 240 + rang * 70, taille = 1 + rang * 0.25;
			boite(c, 0, y + 30 * taille, l, 14, 2, '#3a2a1c');
			for (let i = 0; i < 6; i++) {
				const x = 30 + i * 85 + rang * 20;
				const g = c.createRadialGradient(x + 25, y, 2, x + 25, y, 60);
				g.addColorStop(0, 'rgba(120,200,255,0.5)');
				g.addColorStop(1, 'rgba(120,200,255,0)');
				c.fillStyle = g;
				c.fillRect(x - 40, y - 60, 130, 120);
				boite(c, x, y - 4 * taille, 50 * taille, 32 * taille, 3, '#7cc4f5');
				// tête de la personne qui code, derrière l'écran
				rond(c, x + 25 * taille, y - 18 * taille, 13 * taille, ['#2b1d12', '#6b4630', '#c9a227', '#3a2a5a'][(i + rang) % 4]);
			}
		}
		ecrire(c, '20', 90, 70, 54, '#f2c14e');
	},

	/** 2029 · Enzymes mangeuses de plastique : une bouteille se change en feuilles */
	enzymes(c, l, h, r) {
		fond(c, l, h, ['#e9f2df', '#b9d4a3']);
		// flèches du recyclage
		c.strokeStyle = '#4b7a3a';
		c.lineWidth = 12;
		for (let i = 0; i < 3; i++) {
			const a = (i / 3) * TAU - 0.4;
			c.beginPath();
			c.arc(256, 200, 150, a, a + 1.6);
			c.stroke();
		}
		// bouteille transparente qui se défait à droite
		c.save();
		c.beginPath();
		c.rect(0, 0, 270, h);
		c.clip();
		boite(c, 190, 120, 110, 190, 30, 'rgba(120,180,220,0.75)');
		boite(c, 225, 90, 40, 40, 6, 'rgba(120,180,220,0.9)');
		boite(c, 222, 80, 46, 16, 4, '#2f7a8a');
		c.restore();
		// morceaux, petites enzymes (Pac-Man vertes) et feuilles
		for (let i = 0; i < 14; i++) {
			const x = 275 + r() * 160, y = 110 + r() * 200;
			if (i % 3 === 0) {
				c.fillStyle = '#3e8a3a';
				c.beginPath();
				c.moveTo(x, y);
				c.arc(x, y, 12, 0.5, TAU - 0.5);
				c.fill();
			} else {
				c.save();
				c.translate(x, y);
				c.rotate(r() * 6);
				c.fillStyle = i % 2 ? '#6a9a4a' : 'rgba(120,180,220,0.8)';
				c.beginPath();
				c.ellipse(0, 0, i % 2 ? 16 : 8, 6, 0, 0, TAU);
				c.fill();
				c.restore();
			}
		}
	},

	/** 2031 · La nuit solaire : la ville reste éclairée grâce aux éoliennes et aux batteries */
	nuitsolaire(c, l, h, r) {
		fond(c, l, h, ['#0d1433', '#28306a', '#4b4f86']);
		etoiles(c, l, h, r, 60, 160);
		// collines et éoliennes
		c.fillStyle = '#1a2a2a';
		c.beginPath();
		c.moveTo(0, 270);
		c.quadraticCurveTo(150, 210, 300, 250);
		c.quadraticCurveTo(420, 280, 512, 230);
		c.lineTo(512, 384);
		c.lineTo(0, 384);
		c.fill();
		for (const [x, y, s] of [[80, 245, 1], [200, 230, 1.2], [420, 240, 0.9]]) {
			c.strokeStyle = '#e8e8f0';
			c.lineWidth = 4 * s;
			c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 110 * s); c.stroke();
			for (let k = 0; k < 3; k++) {
				const a = k * 2.09 + x;
				c.lineWidth = 3 * s;
				c.beginPath(); c.moveTo(x, y - 110 * s); c.lineTo(x + Math.cos(a) * 50 * s, y - 110 * s + Math.sin(a) * 50 * s); c.stroke();
			}
		}
		// ville aux fenêtres allumées
		for (let i = 0; i < 12; i++) {
			const bx = 240 + i * 23, bh = 40 + r() * 70;
			c.fillStyle = '#141a33';
			c.fillRect(bx, 330 - bh, 20, bh + 60);
			for (let y = 335 - bh; y < 330; y += 10) for (const dx of [4, 12]) if (r() > 0.3) { c.fillStyle = '#ffd98a'; c.fillRect(bx + dx, y, 4, 5); }
		}
		// grosse batterie verte pleine
		boite(c, 40, 290, 120, 60, 8, '#dfe6ea');
		boite(c, 160, 308, 10, 24, 3, '#dfe6ea');
		for (let k = 0; k < 4; k++) boite(c, 48 + k * 28, 298, 22, 44, 3, '#4caf50');
	},

	/** 2033 · Toutes les langues, même signées : mains qui signent et bulles multilingues */
	langues(c, l, h) {
		fond(c, l, h, ['#2b1a12', '#5a3a28']);
		const bulles = [['Bonjour', 100, 70], ['Hello', 260, 50], ['¡Hola!', 410, 80], ['你好', 150, 150], ['Salam', 360, 160], ['Kia ora', 260, 120]];
		bulles.forEach(([mot, x, y], i) => {
			boite(c, x - 62, y - 24, 124, 48, 22, ['#f4e4c1', '#d98c5f', '#6fb3a5', '#c9a227', '#e8d9a8', '#8d99ae'][i]);
			ecrire(c, mot, x, y + 2, 24, '#2b1a12', 'sans-serif');
		});
		// deux mains qui signent
		for (const [x, s] of [[170, 1], [340, -1]]) {
			c.fillStyle = s > 0 ? '#e0b48f' : '#a8724c';
			c.beginPath();
			c.ellipse(x, 300, 46, 56, s * 0.3, 0, TAU);
			c.fill();
			for (let d = 0; d < 4; d++) boite(c, x - 34 + d * 18, 210 + Math.abs(d - 1.5) * 8, 14, 60, 7, c.fillStyle);
			boite(c, x + s * 40 - 7, 270, 14, 44, 7, c.fillStyle);
		}
	},

	/** 2035 · Les récifs replantés : coraux, poissons et une plongeuse */
	recifs(c, l, h, r) {
		fond(c, l, h, ['#3fa7c9', '#1b5f8a', '#0b2a44']);
		// rayons de soleil sous l'eau
		for (let i = 0; i < 6; i++) {
			c.fillStyle = 'rgba(255,255,255,0.07)';
			c.beginPath(); c.moveTo(60 + i * 80, 0); c.lineTo(100 + i * 80, 0); c.lineTo(i * 80 - 20, h); c.lineTo(i * 80 - 70, h); c.fill();
		}
		c.fillStyle = '#d8c59a';
		c.fillRect(0, 340, l, 44);
		// coraux branchus
		const branche = (x, y, long, angle, prof, coul) => {
			if (prof === 0) return;
			const x2 = x + Math.cos(angle) * long, y2 = y + Math.sin(angle) * long;
			c.strokeStyle = coul;
			c.lineWidth = prof * 2.5;
			c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
			branche(x2, y2, long * 0.75, angle - 0.45, prof - 1, coul);
			branche(x2, y2, long * 0.75, angle + 0.45, prof - 1, coul);
		};
		c.lineCap = 'round';
		[[70, '#ff7a6b'], [180, '#f2c14e'], [320, '#c77dff'], [440, '#ff9fb3']].forEach(([x, coul]) => branche(x, 345, 40, -Math.PI / 2, 5, coul));
		for (let i = 0; i < 4; i++) rond(c, 250 + i * 18, 335, 14, '#e94f37'); // corail cerveau
		// poissons
		for (let i = 0; i < 9; i++) {
			const x = 40 + r() * 430, y = 90 + r() * 170, coul = ['#ffb347', '#6fd3ff', '#ffe66d'][i % 3];
			c.fillStyle = coul;
			c.beginPath(); c.ellipse(x, y, 14, 7, 0, 0, TAU); c.fill();
			c.beginPath(); c.moveTo(x - 12, y); c.lineTo(x - 22, y - 7); c.lineTo(x - 22, y + 7); c.fill();
		}
		// plongeuse bénévole
		c.fillStyle = '#111';
		c.beginPath(); c.ellipse(360, 120, 50, 14, -0.15, 0, TAU); c.fill();
		rond(c, 410, 112, 12, '#111');
		boite(c, 340, 100, 34, 10, 4, '#f2c14e');
		for (let i = 0; i < 4; i++) rond(c, 420 + i * 4, 90 - i * 18, 3 + i, 'rgba(255,255,255,0.6)');
	},

	/** 2038 · La base lunaire ouverte : dômes sur la Lune, la Terre dans le ciel */
	baselune(c, l, h, r) {
		fond(c, l, h, ['#000', '#0b0b18']);
		etoiles(c, l, h, r, 120, 220);
		// la Terre
		rond(c, 400, 80, 46, '#2f6fb3');
		c.fillStyle = '#4caf50';
		c.beginPath(); c.ellipse(390, 70, 18, 26, 0.4, 0, TAU); c.fill();
		c.beginPath(); c.ellipse(420, 98, 12, 10, 0, 0, TAU); c.fill();
		rond(c, 408, 66, 46, 'rgba(0,0,0,0)');
		// sol lunaire et cratères
		c.fillStyle = '#9a9a9a';
		c.beginPath(); c.moveTo(0, 250); c.quadraticCurveTo(256, 215, 512, 255); c.lineTo(512, 384); c.lineTo(0, 384); c.fill();
		for (let i = 0; i < 10; i++) {
			c.fillStyle = 'rgba(70,70,70,0.5)';
			c.beginPath(); c.ellipse(r() * l, 280 + r() * 90, 12 + r() * 24, 4 + r() * 6, 0, 0, TAU); c.fill();
		}
		// dômes et module
		for (const [x, rayon] of [[150, 50], [260, 34], [350, 42]]) {
			c.fillStyle = 'rgba(200,230,255,0.85)';
			c.beginPath(); c.arc(x, 252, rayon, Math.PI, 0); c.fill();
			c.fillStyle = '#ffd98a';
			c.fillRect(x - 6, 252 - rayon * 0.4, 12, 8);
		}
		boite(c, 184, 240, 60, 10, 3, '#ccc');
		boite(c, 295, 242, 40, 8, 3, '#ccc');
		// antenne qui « diffuse en libre accès »
		c.strokeStyle = '#ddd'; c.lineWidth = 3;
		c.beginPath(); c.moveTo(440, 260); c.lineTo(440, 200); c.stroke();
		for (let k = 1; k < 4; k++) { c.strokeStyle = `rgba(242,193,78,${1 - k * 0.25})`; c.beginPath(); c.arc(440, 200, k * 14, -2.4, -0.7); c.stroke(); }
	},

	/** 2040 · La fin du paludisme : le moustique est barré, une moustiquaire protège */
	paludisme(c, l, h) {
		fond(c, l, h, ['#f4e4c1', '#e0c48f']);
		// moustiquaire en losanges
		c.strokeStyle = 'rgba(80,110,140,0.35)';
		c.lineWidth = 1;
		for (let k = -h; k < l; k += 16) {
			c.beginPath(); c.moveTo(k, 0); c.lineTo(k + h, h); c.stroke();
			c.beginPath(); c.moveTo(k + h, 0); c.lineTo(k, h); c.stroke();
		}
		// moustique
		c.save();
		c.translate(256, 190);
		c.fillStyle = '#3a2a1c';
		c.beginPath(); c.ellipse(0, 0, 60, 14, 0, 0, TAU); c.fill();
		rond(c, -66, -4, 14, '#3a2a1c');
		c.strokeStyle = '#3a2a1c'; c.lineWidth = 3;
		c.beginPath(); c.moveTo(-78, 0); c.lineTo(-130, 18); c.stroke(); // trompe
		for (const dx of [-30, 0, 30]) for (const s of [-1, 1]) {
			c.beginPath(); c.moveTo(dx, 0); c.lineTo(dx + s * 20, 50); c.lineTo(dx + s * 34, 70); c.stroke();
		}
		c.fillStyle = 'rgba(200,220,240,0.7)';
		for (const s of [-1, 1]) { c.beginPath(); c.ellipse(-6, -34, 20, 46, s * 0.5, 0, TAU); c.fill(); }
		c.restore();
		// grand cercle barré
		c.strokeStyle = '#c0392b';
		c.lineWidth = 18;
		c.beginPath(); c.arc(256, 192, 150, 0, TAU); c.stroke();
		c.beginPath(); c.moveTo(150, 86); c.lineTo(362, 298); c.stroke();
	},

	/** 2042 · Les villes-jardins : toits potagers, arbres et vélos */
	villejardin(c, l, h, r) {
		fond(c, l, h, ['#8fd0ff', '#d9f0ff']);
		rond(c, 430, 70, 34, '#ffe066');
		for (let i = 0; i < 9; i++) {
			const x = 10 + i * 56, bh = 120 + r() * 140, y = 330 - bh;
			c.fillStyle = ['#f4e4c1', '#e8d9a8', '#d98c5f', '#c9b79c'][i % 4];
			c.fillRect(x, y, 50, bh);
			for (let fy = y + 14; fy < 320; fy += 24) for (const dx of [8, 30]) { c.fillStyle = '#5f8fb3'; c.fillRect(x + dx, fy, 12, 14); }
			// toit potager + plantes aux balcons
			c.fillStyle = '#4caf50';
			c.beginPath(); c.arc(x + 25, y, 26, Math.PI, 0); c.fill();
			for (let fy = y + 30; fy < 320; fy += 48) { c.fillStyle = '#6a9a4a'; c.fillRect(x - 2, fy, 54, 5); }
		}
		c.fillStyle = '#7a7a7a';
		c.fillRect(0, 330, l, 54);
		c.fillStyle = '#6a9a4a';
		c.fillRect(0, 330, l, 10);
		// arbres d'alignement et un vélo
		for (let x = 40; x < l; x += 110) { boite(c, x - 4, 300, 8, 34, 2, '#5a3a1e'); rond(c, x, 292, 24, '#2f7a3a'); }
		c.strokeStyle = '#222'; c.lineWidth = 3;
		for (const x of [230, 280]) { c.beginPath(); c.arc(x, 362, 14, 0, TAU); c.stroke(); }
		c.beginPath(); c.moveTo(230, 362); c.lineTo(250, 340); c.lineTo(280, 362); c.moveTo(250, 340); c.lineTo(274, 340); c.stroke();
	},

	/** 2046 · La 40e Nuit de l'Info : la Terre couverte d'écrans allumés */
	nuit2046(c, l, h, r) {
		fond(c, l, h, ['#050816', '#141a3a']);
		etoiles(c, l, h, r, 100);
		rond(c, 256, 210, 130, '#1d3a6b');
		c.save();
		c.beginPath(); c.arc(256, 210, 130, 0, TAU); c.clip();
		c.fillStyle = '#2f5d4a';
		for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(160 + r() * 200, 120 + r() * 180, 30 + r() * 40, 18 + r() * 30, r() * 3, 0, TAU); c.fill(); }
		c.restore();
		// points lumineux reliés : les équipes du monde entier
		const pts = Array.from({ length: 16 }, () => { const a = r() * TAU, d = Math.sqrt(r()) * 120; return [256 + Math.cos(a) * d, 210 + Math.sin(a) * d]; });
		c.strokeStyle = 'rgba(242,193,78,0.5)';
		c.lineWidth = 1.5;
		pts.forEach((a, i) => { const b = pts[(i + 5) % pts.length]; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 40, ...b); c.stroke(); });
		pts.forEach(([x, y]) => rond(c, x, y, 4, '#ffd98a'));
		ecrire(c, '40', 256, 50, 46, '#f2c14e');
	},

	/** 2018 · Le train à hydrogène : il ne rejette que des gouttes d'eau */
	hydrogene(c, l, h) {
		fond(c, l, h, ['#bfe3ff', '#e9f6ff', '#7ab07a']);
		c.fillStyle = '#555';
		c.fillRect(0, 300, l, 8);
		for (let x = 0; x < l; x += 24) c.fillRect(x, 308, 14, 6);
		// le train
		boite(c, 60, 200, 380, 96, 20, '#1d6fb8');
		c.beginPath(); c.moveTo(440, 200); c.quadraticCurveTo(500, 210, 500, 296); c.lineTo(440, 296); c.fillStyle = '#1d6fb8'; c.fill();
		boite(c, 60, 250, 440, 14, 0, '#f2f2f2');
		for (let i = 0; i < 6; i++) boite(c, 80 + i * 58, 214, 44, 28, 5, '#cfeaff');
		boite(c, 450, 215, 36, 30, 6, '#cfeaff');
		for (const x of [110, 170, 330, 390]) rond(c, x, 298, 14, '#333');
		ecrire(c, 'H₂', 250, 276, 26, '#1d6fb8', 'sans-serif');
		// gouttes d'eau à l'arrière
		for (const [x, y] of [[40, 190], [20, 150], [50, 120], [10, 95]]) {
			c.fillStyle = '#4a9fd8';
			c.beginPath(); c.arc(x, y, 9, 0, Math.PI); c.lineTo(x, y - 20); c.closePath(); c.fill();
		}
		ecrire(c, 'H₂O', 70, 60, 26, '#1d4a7a', 'sans-serif');
	},

	/** 2021 · Ingenuity vole sur Mars : un petit hélicoptère au-dessus du désert rouge */
	ingenuity(c, l, h, r) {
		fond(c, l, h, ['#e7b48a', '#d98c5f', '#a0522d']);
		rond(c, 90, 70, 16, '#f4e8d0');
		c.fillStyle = '#b5532a';
		c.beginPath(); c.moveTo(0, 260); c.lineTo(140, 200); c.lineTo(230, 250); c.lineTo(380, 190); c.lineTo(512, 240); c.lineTo(512, 384); c.lineTo(0, 384); c.fill();
		c.fillStyle = '#8a3a1c';
		for (let i = 0; i < 18; i++) { c.beginPath(); c.ellipse(r() * l, 280 + r() * 100, 6 + r() * 14, 3 + r() * 5, 0, 0, TAU); c.fill(); }
		// traces du rover
		c.strokeStyle = 'rgba(90,40,20,0.5)'; c.lineWidth = 4;
		for (const dx of [0, 22]) { c.beginPath(); c.moveTo(60 + dx, 384); c.quadraticCurveTo(200 + dx, 320, 330 + dx, 300); c.stroke(); }
		// l'hélicoptère
		const x = 300, y = 140;
		c.strokeStyle = '#333'; c.lineWidth = 3;
		c.beginPath(); c.moveTo(x, y - 30); c.lineTo(x, y); c.stroke();
		for (const dy of [-30, -22]) { c.lineWidth = 5; c.beginPath(); c.ellipse(x, y + dy, 70, 6, 0, 0, TAU); c.strokeStyle = 'rgba(60,60,60,0.7)'; c.stroke(); }
		boite(c, x - 18, y, 36, 26, 5, '#d4d4d4');
		boite(c, x - 22, y - 12, 44, 8, 2, '#222');
		c.strokeStyle = '#888'; c.lineWidth = 2;
		for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * 10, y + 26); c.lineTo(x + s * 34, y + 60); c.stroke(); }
		// ombre au sol
		c.fillStyle = 'rgba(60,20,10,0.35)';
		c.beginPath(); c.ellipse(x + 20, 270, 50, 8, 0, 0, TAU); c.fill();
	}
};
