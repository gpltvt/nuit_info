// ================================================================
// 🎨 Textures dessinées par code (aucune image à télécharger → léger et hors ligne).
// Chaque fonction dessine sur un <canvas> puis le transforme en texture Three.js.
// ================================================================
import * as THREE from 'three';
import { PEINTURES } from './peintures.js';

/** Crée un canvas, laisse `dessiner(ctx, l, h)` peindre dessus, renvoie une texture */
function texture(l, h, dessiner, repetition = [1, 1]) {
	const canvas = document.createElement('canvas');
	canvas.width = l;
	canvas.height = h;
	dessiner(canvas.getContext('2d'), l, h);
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
	tex.repeat.set(...repetition);
	tex.anisotropy = 4;
	return tex;
}

/** Petit générateur aléatoire « reproductible » (même graine → même dessin) */
function hasard(graine) {
	let s = graine * 9301 + 49297;
	return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}

/** Parquet à bâtons rompus (point de Hongrie), comme dans les musées parisiens */
export function parquet(repetition) {
	return texture(512, 512, (c, l, h) => {
		const r = hasard(3);
		c.fillStyle = '#5a3a1e';
		c.fillRect(0, 0, l, h);
		const lame = 128, ep = 32;
		for (let y = -lame; y < h + lame; y += ep * 2) {
			for (let x = -lame; x < l + lame; x += lame) {
				for (const sens of [0, 1]) {
					const teinte = 90 + r() * 50;
					c.save();
					c.translate(x + (sens ? lame / 2 : 0), y + (sens ? ep : 0));
					c.rotate(sens ? -Math.PI / 4 : Math.PI / 4);
					c.fillStyle = `rgb(${teinte + 40}, ${teinte}, ${teinte * 0.55})`;
					c.fillRect(0, 0, lame * 0.7, ep * 0.95);
					c.restore();
				}
			}
		}
	}, repetition);
}

/** Damier de marbre noir et blanc */
export function damier(repetition) {
	return texture(256, 256, (c, l) => {
		const n = 4, t = l / n;
		for (let i = 0; i < n; i++)
			for (let j = 0; j < n; j++) {
				c.fillStyle = (i + j) % 2 ? '#2a2a2e' : '#eee9df';
				c.fillRect(i * t, j * t, t, t);
			}
		veines(c, l, l, 'rgba(120,120,120,0.25)', 7);
	}, repetition);
}

/** Marbre clair veiné */
export function marbre(repetition, fond = '#e8e4dc') {
	return texture(512, 512, (c, l, h) => {
		c.fillStyle = fond;
		c.fillRect(0, 0, l, h);
		veines(c, l, h, 'rgba(90,90,100,0.35)', 11);
	}, repetition);
}

function veines(c, l, h, couleur, graine) {
	const r = hasard(graine);
	c.strokeStyle = couleur;
	for (let i = 0; i < 14; i++) {
		c.lineWidth = 0.5 + r() * 2;
		c.beginPath();
		let x = r() * l, y = r() * h;
		c.moveTo(x, y);
		for (let k = 0; k < 8; k++) {
			x += (r() - 0.3) * 80;
			y += (r() - 0.5) * 60;
			c.lineTo(x, y);
		}
		c.stroke();
	}
}

/**
 * Mur tendu de soie damassée (au-dessus de la cimaise) et lambris peint plus sombre (dessous).
 * Les vraies moulures (plinthe, cadres, cimaise, corniche) sont en relief : voir moulures.js.
 * La texture couvre 4 m de large × toute la hauteur du mur (6 m) ; le motif se répète tous les mètres.
 */
export function mur(couleur) {
	return texture(256, 512, (c, l, h) => {
		const appui = h * (1 - 1 / 6); // hauteur de la cimaise (1 m sur 6)
		c.fillStyle = couleur;
		c.fillRect(0, 0, l, h);
		// fines rayures verticales de la soie (reflets alternés)
		for (let x = 0; x < l; x += 4) {
			c.fillStyle = x % 8 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.03)';
			c.fillRect(x, 0, 2, appui);
		}
		// damas : un ornement ton sur ton tous les 64 px (1 m), en quinconce
		const ornement = (x, y) => {
			c.save();
			c.translate(x, y);
			c.fillStyle = 'rgba(255,248,230,0.065)';
			c.strokeStyle = 'rgba(0,0,0,0.055)';
			c.lineWidth = 1.2;
			// médaillon en losange aux côtés galbés
			c.beginPath();
			c.moveTo(0, -30);
			c.quadraticCurveTo(14, -14, 20, 0);
			c.quadraticCurveTo(14, 14, 0, 30);
			c.quadraticCurveTo(-14, 14, -20, 0);
			c.quadraticCurveTo(-14, -14, 0, -30);
			c.fill();
			c.stroke();
			// fleur au centre (4 pétales) et rinceaux
			for (let k = 0; k < 4; k++) {
				c.rotate(Math.PI / 2);
				c.beginPath();
				c.ellipse(0, -8, 3.5, 7, 0, 0, Math.PI * 2);
				c.fill();
				c.beginPath();
				c.moveTo(0, -30);
				c.quadraticCurveTo(10, -38, 4, -44);
				c.stroke();
			}
			c.restore();
		};
		for (let y = 0, rang = 0; y < appui + 40; y += 42, rang++)
			for (let x = rang % 2 ? 32 : 0; x <= l + 32; x += 64) ornement(x, y);
		// lambris sous la cimaise : peinture plus sombre et un peu mate
		c.fillStyle = couleur;
		c.fillRect(0, appui, l, h - appui);
		c.fillStyle = 'rgba(40,25,10,0.22)';
		c.fillRect(0, appui, l, h - appui);
		// ombre douce sous la corniche, en haut du mur
		const g = c.createLinearGradient(0, 0, 0, h * 0.12);
		g.addColorStop(0, 'rgba(0,0,0,0.25)');
		g.addColorStop(1, 'rgba(0,0,0,0)');
		c.fillStyle = g;
		c.fillRect(0, 0, l, h * 0.12);
	});
}

/** Pierre de taille pour les façades */
export function pierre(repetition) {
	return texture(256, 256, (c, l, h) => {
		const r = hasard(5);
		for (let y = 0; y < h; y += 32)
			for (let x = (y / 32) % 2 ? -32 : 0; x < l; x += 64) {
				const v = 205 + r() * 25;
				c.fillStyle = `rgb(${v},${v - 8},${v - 25})`;
				c.fillRect(x + 1, y + 1, 62, 30);
			}
	}, repetition);
}

/** Plafond à caissons dorés */
export function plafond(repetition) {
	return texture(256, 256, (c, l) => {
		c.fillStyle = '#efe6d2';
		c.fillRect(0, 0, l, l);
		c.strokeStyle = '#c9a227';
		c.lineWidth = 10;
		c.strokeRect(0, 0, l, l);
		c.fillStyle = '#dccfae';
		c.fillRect(40, 40, l - 80, l - 80);
		c.strokeStyle = 'rgba(201,162,39,0.8)';
		c.lineWidth = 4;
		c.strokeRect(55, 55, l - 110, l - 110);
		c.fillStyle = '#c9a227';
		c.beginPath();
		c.arc(l / 2, l / 2, 18, 0, Math.PI * 2);
		c.fill();
	}, repetition);
}

/** Fresque du ciel pour la coupole du hall */
export function fresque() {
	return texture(512, 512, (c, l) => {
		const g = c.createRadialGradient(l / 2, l / 2, 10, l / 2, l / 2, l / 2);
		g.addColorStop(0, '#fff6d8');
		g.addColorStop(0.5, '#9cc3e6');
		g.addColorStop(0.9, '#c9a227');
		g.addColorStop(1, '#6b5214');
		c.fillStyle = g;
		c.fillRect(0, 0, l, l);
		const r = hasard(8);
		for (let i = 0; i < 40; i++) {
			c.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.4})`;
			c.beginPath();
			c.ellipse(r() * l, r() * l, 20 + r() * 40, 8 + r() * 14, r() * 3, 0, Math.PI * 2);
			c.fill();
		}
		c.fillStyle = 'rgba(80,50,10,0.8)';
		c.font = 'bold 26px serif';
		c.textAlign = 'center';
		c.fillText('2006 · HUMANITAS · 2046', l / 2, l / 2 + 8);
	});
}

/** Gravier des allées du jardin */
export function gravier(repetition) {
	return texture(128, 128, (c, l) => {
		const r = hasard(2);
		c.fillStyle = '#cbbd9c';
		c.fillRect(0, 0, l, l);
		for (let i = 0; i < 900; i++) {
			const v = 150 + r() * 90;
			c.fillStyle = `rgb(${v},${v - 10},${v - 35})`;
			c.fillRect(r() * l, r() * l, 2, 2);
		}
	}, repetition);
}

/** Pelouse */
export function pelouse(repetition) {
	return texture(128, 128, (c, l) => {
		const r = hasard(4);
		c.fillStyle = '#2f5a2a';
		c.fillRect(0, 0, l, l);
		for (let i = 0; i < 700; i++) {
			c.fillStyle = `rgba(${40 + r() * 40},${90 + r() * 60},${30 + r() * 20},0.8)`;
			c.fillRect(r() * l, r() * l, 1, 3);
		}
	}, repetition);
}

/** Écran de terminal (salle des archives) */
export function ecranTerminal(texte) {
	return texture(256, 160, (c, l, h) => {
		c.fillStyle = '#04140a';
		c.fillRect(0, 0, l, h);
		c.fillStyle = '#4dff88';
		c.font = '16px monospace';
		[`> ${texte}`, '> ACCÈS REFUSÉ', '> mot de passe : _'].forEach((ligne, i) => c.fillText(ligne, 12, 34 + i * 30));
	});
}

/** Petit cartel sous une œuvre : année + titre */
export function cartel(annee, titre, fiction) {
	return texture(512, 128, (c, l, h) => {
		c.fillStyle = '#f4efe2';
		c.fillRect(0, 0, l, h);
		c.fillStyle = '#1d232b';
		c.font = 'bold 40px Georgia, serif';
		c.fillText(String(annee) + (fiction ? '  ✦ futur' : ''), 20, 50);
		c.font = '30px Georgia, serif';
		c.fillText(titre.length > 30 ? titre.slice(0, 29) + '…' : titre, 20, 100);
	});
}

// ---------------------------------------------------------------
// 🖼️ TABLEAUX GÉNÉRATIFS : chaque motif est une petite œuvre d'art
// abstraite qui évoque la découverte. Ajoutez vos propres motifs ici !
// ---------------------------------------------------------------
const PALETTES = [
	['#1b1f3b', '#c9a227', '#e8d9a8', '#7a2e2e'],
	['#0f2a2a', '#6fb3a5', '#f2e3c6', '#c9a227'],
	['#2b1a12', '#d98c5f', '#f4e4c1', '#4b6b8a'],
	['#14213d', '#fca311', '#e5e5e5', '#8d99ae']
];

export function tableau(motif, graine = 1) {
	const r = hasard(graine * 17 + motif.length);
	// Peinture personnalisée (peintures.js) : dessinée en 1,5× plus grand, puis « passée à l'huile ».
	// Le dessin est immédiat (quelques ms) ; le passage à l'huile (~35 ms par tableau) est fait
	// plus tard, pendant les temps morts du navigateur : le musée s'ouvre sans attendre.
	if (PEINTURES[motif]) {
		const echelle = 1.5;
		let tex;
		tex = texture(512 * echelle, 384 * echelle, (c, L, H) => {
			c.save();
			c.scale(echelle, echelle);
			c.lineCap = 'round';
			// chaque peinture se dessine en 512 × 384 ; elle peut renvoyer des « finitions »
			// (inscriptions…) à poser après les coups de pinceau, pour qu'elles restent lisibles
			const finitions = PEINTURES[motif](c, 512, 384, r);
			c.restore();
			const reposer = finitions && (() => { c.save(); c.scale(echelle, echelle); finitions(); c.restore(); });
			reposer?.();
			plusTard(() => {
				peindreALHuile(c, L, H, r, reposer);
				tex.needsUpdate = true; // la texture est renvoyée à la carte graphique
			});
		});
		return tex;
	}
	const [fond, or, clair, accent] = PALETTES[graine % PALETTES.length];
	return texture(512, 384, (c, l, h) => {
		const v = c.createRadialGradient(l / 2, h / 2, 50, l / 2, h / 2, l * 0.7);
		v.addColorStop(0, 'rgba(255,255,255,0.08)');
		v.addColorStop(1, 'rgba(0,0,0,0.45)');
		// fond « vieille toile » avec vignettage
		c.fillStyle = fond;
		c.fillRect(0, 0, l, h);
		c.lineCap = 'round';
		const cx = l / 2, cy = h / 2;
		const cercle = (x, y, rayon, couleur, plein = true) => {
			c.beginPath();
			c.arc(x, y, rayon, 0, Math.PI * 2);
			if (plein) { c.fillStyle = couleur; c.fill(); } else { c.strokeStyle = couleur; c.stroke(); }
		};

		switch (motif) {
			case 'reseau': {
				const pts = Array.from({ length: 22 }, () => [40 + r() * (l - 80), 40 + r() * (h - 80)]);
				c.strokeStyle = or; c.lineWidth = 1.5;
				pts.forEach((a, i) => pts.slice(i + 1).forEach((b) => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 130) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } }));
				pts.forEach((p) => cercle(p[0], p[1], 5, clair));
				break;
			}
			case 'particules':
				for (let i = 0; i < 30; i++) {
					const a = r() * Math.PI * 2, longueur = 60 + r() * 160;
					c.strokeStyle = [or, clair, accent][i % 3]; c.lineWidth = 2;
					c.beginPath(); c.moveTo(cx, cy);
					c.quadraticCurveTo(cx + Math.cos(a) * longueur * 0.5 + 30, cy + Math.sin(a) * longueur * 0.5, cx + Math.cos(a) * longueur, cy + Math.sin(a) * longueur);
					c.stroke();
				}
				cercle(cx, cy, 14, clair);
				break;
			case 'adn':
				c.lineWidth = 4;
				for (let x = 30; x < l - 30; x += 6) {
					const y1 = cy + Math.sin(x / 30) * 80, y2 = cy - Math.sin(x / 30) * 80;
					cercle(x, y1, 3, or); cercle(x, y2, 3, clair);
					if (x % 24 === 6) { c.strokeStyle = accent; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y1); c.lineTo(x, y2); c.stroke(); }
				}
				break;
			case 'orbite':
				c.lineWidth = 2;
				for (let i = 1; i < 5; i++) { c.strokeStyle = i % 2 ? or : clair; c.beginPath(); c.ellipse(cx, cy, 50 * i, 22 * i, -0.3, 0, Math.PI * 2); c.stroke(); }
				cercle(cx, cy, 30, or);
				cercle(cx + 150, cy - 30, 9, clair);
				break;
			case 'ondes':
				c.lineWidth = 3;
				for (let k = 0; k < 9; k++) {
					c.strokeStyle = k % 2 ? or : clair; c.beginPath();
					for (let x = 0; x < l; x += 4) c.lineTo(x, 40 + k * 36 + Math.sin(x / (18 + k * 3)) * 12 * Math.exp(-Math.abs(x - cx) / 160) * 3);
					c.stroke();
				}
				break;
			case 'globe':
				cercle(cx, cy, 130, accent);
				c.lineWidth = 2; c.strokeStyle = or;
				for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(cx, cy, 130, Math.abs(i) * 30 + 1, 0, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.ellipse(cx, cy, Math.abs(i) * 30 + 1, 130, 0, 0, Math.PI * 2); c.stroke(); }
				break;
			case 'go':
				c.fillStyle = '#c49a52'; c.fillRect(66, 2, 380, 380);
				c.strokeStyle = '#3a2a10'; c.lineWidth = 1;
				for (let i = 0; i < 19; i++) { c.beginPath(); c.moveTo(76 + i * 20, 12); c.lineTo(76 + i * 20, 372); c.stroke(); c.beginPath(); c.moveTo(76, 12 + i * 20); c.lineTo(436, 12 + i * 20); c.stroke(); }
				for (let i = 0; i < 40; i++) cercle(76 + Math.floor(r() * 19) * 20, 12 + Math.floor(r() * 19) * 20, 9, i % 2 ? '#111' : '#f4f4f4');
				break;
			case 'anneau': {
				const g = c.createRadialGradient(cx, cy, 40, cx, cy, 140);
				g.addColorStop(0, '#000'); g.addColorStop(0.35, '#000'); g.addColorStop(0.5, '#ffb347'); g.addColorStop(0.7, '#b34700'); g.addColorStop(1, 'rgba(0,0,0,0)');
				c.fillStyle = g; c.fillRect(0, 0, l, h);
				break;
			}
			case 'proteine': {
				c.lineWidth = 9; c.strokeStyle = or; c.beginPath(); let x = 80, y = 200;
				c.moveTo(x, y);
				for (let i = 0; i < 25; i++) { x += (r() - 0.45) * 70; y += (r() - 0.5) * 70; x = Math.min(l - 40, Math.max(40, x)); y = Math.min(h - 40, Math.max(40, y)); c.lineTo(x, y); }
				c.stroke(); c.lineWidth = 3; c.strokeStyle = clair; c.stroke();
				break;
			}
			case 'hexagones':
				for (let q = 0; q < 18; q++) {
					const anneau = q < 6 ? 1 : 2, a = (q / (anneau === 1 ? 6 : 12)) * Math.PI * 2;
					const hx = q === 0 ? cx : cx + Math.cos(a) * 70 * anneau, hy = q === 0 ? cy : cy + Math.sin(a) * 70 * anneau;
					c.beginPath();
					for (let k = 0; k < 6; k++) c.lineTo(hx + Math.cos((k * Math.PI) / 3) * 36, hy + Math.sin((k * Math.PI) / 3) * 36);
					c.closePath(); c.fillStyle = or; c.fill(); c.strokeStyle = fond; c.lineWidth = 4; c.stroke();
				}
				break;
			case 'soleil':
				for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; c.strokeStyle = or; c.lineWidth = 4; c.beginPath(); c.moveTo(cx + Math.cos(a) * 80, cy + Math.sin(a) * 80); c.lineTo(cx + Math.cos(a) * 170, cy + Math.sin(a) * 170); c.stroke(); }
				cercle(cx, cy, 70, clair);
				break;
			case 'feuille':
				for (let i = 0; i < 12; i++) {
					c.save(); c.translate(60 + r() * (l - 120), 60 + r() * (h - 120)); c.rotate(r() * 6);
					c.fillStyle = i % 2 ? '#6a9a4a' : or; c.beginPath(); c.ellipse(0, 0, 50, 18, 0, 0, Math.PI * 2); c.fill(); c.restore();
				}
				break;
			case 'vague':
				for (let k = 0; k < 6; k++) {
					c.fillStyle = [accent, or, clair][k % 3]; c.globalAlpha = 0.7; c.beginPath(); c.moveTo(0, h);
					for (let x = 0; x <= l; x += 8) c.lineTo(x, 120 + k * 40 + Math.sin(x / 40 + k) * 20);
					c.lineTo(l, h); c.fill(); c.globalAlpha = 1;
				}
				break;
			case 'lune':
				for (let i = 0; i < 60; i++) cercle(r() * l, r() * h, r() * 1.8, clair);
				cercle(cx, cy, 110, '#e8e2b0');
				for (let i = 0; i < 7; i++) cercle(cx - 70 + r() * 140, cy - 70 + r() * 140, 6 + r() * 16, 'rgba(160,150,90,0.6)');
				break;
			case 'mains':
				for (let i = 0; i < 5; i++) {
					c.fillStyle = [or, clair, accent, '#d98c5f', '#8d99ae'][i];
					const x = 70 + i * 90; c.beginPath(); c.ellipse(x, cy + 40, 32, 45, 0, 0, Math.PI * 2); c.fill();
					for (let d = 0; d < 4; d++) { c.beginPath(); c.ellipse(x - 24 + d * 16, cy - 30, 7, 28, 0, 0, Math.PI * 2); c.fill(); }
				}
				break;
			case 'ville':
				for (let i = 0; i < 14; i++) {
					const bl = 30, bh = 60 + r() * 200, x = 10 + i * 36;
					c.fillStyle = i % 2 ? accent : '#5f6f7f'; c.fillRect(x, h - bh, bl, bh);
					c.fillStyle = '#6a9a4a'; c.beginPath(); c.arc(x + bl / 2, h - bh, 16, Math.PI, 0); c.fill();
				}
				break;
			default:
				cercle(cx, cy, 100, or);
		}
		c.fillStyle = v;
		c.fillRect(0, 0, l, h);
	});
}

/**
 * File d'attente des travaux « pas urgents » : un seul par temps mort du navigateur
 * (requestIdleCallback), pour ne jamais figer l'image ni les clics.
 */
const enAttente = [];
function plusTard(travail) {
	enAttente.push(travail);
	if (enAttente.length === 1) planifier();
}
/** Nombre de tableaux pas encore « passés à l'huile » (utile pour les tests) */
export const travauxEnAttente = () => enAttente.length;
function planifier() {
	const suivant = () => {
		enAttente.shift()?.();
		if (enAttente.length) planifier();
	};
	if (typeof requestIdleCallback === 'function') requestIdleCallback(suivant, { timeout: 400 });
	else setTimeout(suivant, 16);
}

/**
 * 🖌️ Transforme une illustration en « peinture à l'huile » de musée :
 *  1. des milliers de coups de pinceau, chacun de la couleur de l'image à cet endroit
 *     et couché le long des contours (perpendiculaire au gradient de lumière) ;
 *  2. un léger relief (empâtement) : un liseré clair au-dessus de certains coups ;
 *  3. un vernis ambré qui a jauni avec les siècles, et un clair-obscur (bords sombres) ;
 *  4. la trame de la toile et des craquelures.
 */
function peindreALHuile(c, l, h, r, finitions) {
	const src = c.getImageData(0, 0, l, h).data;
	const lum = (x, y) => {
		const i = (Math.min(h - 1, Math.max(0, y)) * l + Math.min(l - 1, Math.max(0, x))) * 4;
		return src[i] * 0.3 + src[i + 1] * 0.59 + src[i + 2] * 0.11;
	};
	c.lineCap = 'round';
	// deux passes : de larges touches pour les fonds, puis de plus fines pour les détails
	for (const [n, longueur, epaisseur, alpha] of [[5200, 14, 4.2, 0.5], [6500, 7, 2.2, 0.6]]) {
		for (let k = 0; k < n; k++) {
			const x = Math.floor(r() * l), y = Math.floor(r() * h);
			const gx = lum(x + 2, y) - lum(x - 2, y), gy = lum(x, y + 2) - lum(x, y - 2);
			const fort = Math.hypot(gx, gy);
			// sur un contour, le pinceau suit le bord (sinon il le baverait) et la touche est plus courte
			const angle = fort > 12 ? Math.atan2(gy, gx) + Math.PI / 2 : 0.6 + (r() - 0.5) * 0.9;
			const long = (fort > 40 ? longueur * 0.45 : longueur) * (0.6 + r() * 0.8);
			const i = (y * l + x) * 4, j = () => (r() - 0.5) * 14;
			const [rr, gg, bb] = [src[i] + j(), src[i + 1] + j(), src[i + 2] + j()];
			const dx = Math.cos(angle) * long / 2, dy = Math.sin(angle) * long / 2;
			c.strokeStyle = `rgba(${rr | 0},${gg | 0},${bb | 0},${alpha})`;
			c.lineWidth = epaisseur * (0.7 + r() * 0.6);
			c.beginPath();
			c.moveTo(x - dx, y - dy);
			c.lineTo(x + dx, y + dy);
			c.stroke();
			if (k % 4 === 0) {
				// empâtement : la lumière accroche le haut de la touche épaisse
				c.strokeStyle = `rgba(255,248,230,${0.1 + r() * 0.08})`;
				c.lineWidth = 0.8;
				c.beginPath();
				c.moveTo(x - dx, y - dy - epaisseur / 2);
				c.lineTo(x + dx, y + dy - epaisseur / 2);
				c.stroke();
			}
		}
	}
	finitions?.();
	// vernis ambré (multiplie les couleurs par un jaune doux) et clair-obscur
	c.globalCompositeOperation = 'multiply';
	c.fillStyle = '#f3e2bd';
	c.fillRect(0, 0, l, h);
	const ombre = c.createRadialGradient(l * 0.42, h * 0.4, h * 0.15, l / 2, h / 2, l * 0.72);
	ombre.addColorStop(0, 'rgba(255,255,255,1)');
	ombre.addColorStop(0.6, 'rgba(225,210,185,1)');
	ombre.addColorStop(1, 'rgba(70,52,35,1)');
	c.fillStyle = ombre;
	c.fillRect(0, 0, l, h);
	c.globalCompositeOperation = 'source-over';
	// trame de la toile (fils croisés)
	for (let y = 0; y < h; y += 3) { c.fillStyle = `rgba(255,255,255,${y % 6 ? 0.025 : 0.045})`; c.fillRect(0, y, l, 1); }
	for (let x = 0; x < l; x += 3) { c.fillStyle = 'rgba(0,0,0,0.035)'; c.fillRect(x, 0, 1, h); }
	craquelures(c, l, h, r);
}

/** Fin réseau de craquelures + grain de toile : donne un air de « vraie » peinture */
function craquelures(c, l, h, r) {
	c.strokeStyle = 'rgba(0,0,0,0.07)';
	c.lineWidth = 1;
	for (let i = 0; i < 40; i++) {
		let x = r() * l, y = r() * h;
		c.beginPath();
		c.moveTo(x, y);
		for (let k = 0; k < 4; k++) c.lineTo((x += (r() - 0.5) * 40), (y += (r() - 0.5) * 40));
		c.stroke();
	}
	for (let y = 0; y < h; y += 3) {
		c.fillStyle = `rgba(255,255,255,${y % 6 ? 0.015 : 0.03})`;
		c.fillRect(0, y, l, 1);
	}
}

/** Panneau avec un texte (accueil, sortie, inscription de la façade) */
export function enseigne(texte, fond = '#1d232b', couleur = '#f2c14e', l = 512, h = 96) {
	return texture(l, h, (c) => {
		c.fillStyle = fond;
		c.fillRect(0, 0, l, h);
		c.strokeStyle = couleur;
		c.lineWidth = 4;
		c.strokeRect(6, 6, l - 12, h - 12);
		c.fillStyle = couleur;
		c.font = `bold ${Math.round(h * 0.45)}px Georgia, serif`;
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		c.fillText(texte, l / 2, h / 2 + 2, l - 30);
	});
}

/** Dos d'un livre relié cuir : arrondi ombré, nerfs et filets dorés, titre doré écrit en long */
export function dosDeLivre(titre, cuir) {
	return texture(64, 256, (c, l, h) => {
		const g = c.createLinearGradient(0, 0, l, 0); // le dos est bombé : bords plus sombres
		g.addColorStop(0, 'rgba(0,0,0,0.55)');
		g.addColorStop(0.35, 'rgba(255,255,255,0.12)');
		g.addColorStop(1, 'rgba(0,0,0,0.6)');
		c.fillStyle = cuir;
		c.fillRect(0, 0, l, h);
		c.fillStyle = g;
		c.fillRect(0, 0, l, h);
		// nerfs (bourrelets) et filets dorés
		for (const y of [18, 40, 216, 238]) {
			c.fillStyle = 'rgba(0,0,0,0.35)';
			c.fillRect(0, y + 3, l, 3);
			c.fillStyle = '#d8b04a';
			c.fillRect(0, y, l, 3);
		}
		// pièce de titre (rectangle plus sombre) et titre doré
		c.fillStyle = 'rgba(0,0,0,0.35)';
		c.fillRect(6, 56, l - 12, 144);
		c.strokeStyle = '#d8b04a';
		c.lineWidth = 1.5;
		c.strokeRect(9, 59, l - 18, 138);
		c.save();
		c.translate(l / 2, 128);
		c.rotate(-Math.PI / 2);
		c.fillStyle = '#f0cf6a';
		c.font = 'bold 20px Georgia, serif';
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		c.fillText(titre, 0, 1, 130);
		c.restore();
		// petit fleuron
		c.fillStyle = '#d8b04a';
		c.beginPath();
		c.arc(l / 2, 228 - 0, 3, 0, Math.PI * 2);
		c.fill();
	});
}

/** Face d'une boîte d'archives : carton, trou de préhension et étiquette manuscrite */
export function boiteArchives() {
	return texture(128, 128, (c, l, h) => {
		c.fillStyle = '#b89a6a';
		c.fillRect(0, 0, l, h);
		c.fillStyle = '#f4efe2';
		c.fillRect(18, 30, l - 36, 56);
		c.strokeStyle = '#8a6a3a';
		c.strokeRect(18, 30, l - 36, 56);
		c.fillStyle = '#2a2a6a';
		c.font = 'italic 15px Georgia, serif';
		c.textAlign = 'center';
		c.fillText('Dossiers', l / 2, 52);
		c.fillText('RGPD · 2046', l / 2, 74);
		c.fillStyle = '#5a4020';
		c.beginPath();
		c.ellipse(l / 2, 106, 18, 6, 0, 0, Math.PI * 2);
		c.fill();
	});
}
