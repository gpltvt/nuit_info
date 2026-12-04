// ================================================================
// ✨ TABLEAUX VIVANTS : quand on regarde un tableau, il s'anime doucement.
// Un calque transparent (canvas 512 × 384, les mêmes coordonnées que les peintures)
// est posé sur la toile regardée, et redessiné à chaque image :
// étoiles qui scintillent, ondes gravitationnelles, bulles, oiseaux, aurore…
// Un seul calque pour tout le musée (seul le tableau regardé s'anime) : très léger.
// Avec « animations réduites », rien ne bouge.
// ================================================================

const TAU = Math.PI * 2;
const L = 512, H = 384;

/** Hasard reproductible, pour que les particules d'un tableau soient toujours les mêmes */
function hasard(graine) {
	let s = graine;
	return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

function rond(c, x, y, r, couleur) {
	c.beginPath();
	c.arc(x, y, r, 0, TAU);
	c.fillStyle = couleur;
	c.fill();
}

/** Lueur douce (dégradé radial) */
function lueur(c, x, y, r, rgb, a) {
	const g = c.createRadialGradient(x, y, 0, x, y, r);
	g.addColorStop(0, `rgba(${rgb},${a})`);
	g.addColorStop(1, `rgba(${rgb},0)`);
	c.fillStyle = g;
	c.fillRect(x - r, y - r, r * 2, r * 2);
}

// ------------------------------------------------------------ effets réutilisables
/** Étoiles qui scintillent (scintillement en croix) dans la zone [0, hMax] */
function scintillement(n, hMax = H, graine = 1) {
	const r = hasard(graine);
	const etoiles = Array.from({ length: n }, () => ({ x: r() * L, y: r() * hMax, v: 1 + r() * 3, p: r() * TAU, t: 1 + r() * 2.5 }));
	return (c, t) => {
		for (const e of etoiles) {
			const a = Math.max(0, Math.sin(t * e.v + e.p)) ** 6; // brefs éclats
			if (a < 0.05) continue;
			c.strokeStyle = `rgba(255,250,225,${a})`;
			c.lineWidth = 1;
			c.beginPath();
			c.moveTo(e.x - e.t * 4 * a, e.y); c.lineTo(e.x + e.t * 4 * a, e.y);
			c.moveTo(e.x, e.y - e.t * 4 * a); c.lineTo(e.x, e.y + e.t * 4 * a);
			c.stroke();
			rond(c, e.x, e.y, e.t * 0.8, `rgba(255,255,240,${a})`);
		}
	};
}

/** Étoile filante de temps en temps */
function etoileFilante(periode = 6, hMax = H / 2) {
	return (c, t) => {
		const cycle = Math.floor(t / periode), k = (t % periode) / 0.9; // dure 0,9 s
		if (k > 1) return;
		const r = hasard(cycle + 3);
		const x0 = 60 + r() * 300, y0 = 20 + r() * hMax * 0.6;
		const x = x0 + k * 160, y = y0 + k * 60;
		const g = c.createLinearGradient(x - 60, y - 22, x, y);
		g.addColorStop(0, 'rgba(255,255,255,0)');
		g.addColorStop(1, `rgba(255,255,255,${0.9 * (1 - k)})`);
		c.strokeStyle = g;
		c.lineWidth = 2;
		c.beginPath();
		c.moveTo(x - 60, y - 22);
		c.lineTo(x, y);
		c.stroke();
	};
}

/** Particules qui montent (bulles, poussière, étincelles) */
function montee(n, { graine = 5, couleur = '255,255,255', taille = [1, 3], vitesse = [10, 30], zone = [0, L, 0, H], bulle = false, derive = 8 } = {}) {
	const r = hasard(graine);
	const [x1, x2, y1, y2] = zone;
	const ps = Array.from({ length: n }, () => ({ x: x1 + r() * (x2 - x1), p: r() * (y2 - y1), v: vitesse[0] + r() * (vitesse[1] - vitesse[0]), s: taille[0] + r() * (taille[1] - taille[0]), o: r() * TAU }));
	return (c, t) => {
		for (const p of ps) {
			const plage = y2 - y1;
			const y = y2 - ((((p.p + t * p.v) % plage) + plage) % plage); // (vitesse négative = ça tombe)
			const x = p.x + Math.sin(t * 1.3 + p.o) * derive;
			const a = Math.min(1, (y2 - y) / 30, (y - y1) / 30) * 0.8;
			if (bulle) {
				c.strokeStyle = `rgba(${couleur},${a})`;
				c.lineWidth = 1;
				c.beginPath();
				c.arc(x, y, p.s, 0, TAU);
				c.stroke();
				rond(c, x - p.s * 0.35, y - p.s * 0.35, p.s * 0.25, `rgba(255,255,255,${a})`);
			} else rond(c, x, y, p.s, `rgba(${couleur},${a})`);
		}
	};
}

/** Reflet de lumière qui passe en diagonale sur la toile (comme un vernis qui brille) */
function reflet(periode = 7) {
	return (c, t) => {
		const k = (t % periode) / periode;
		const x = -200 + k * (L + 400);
		const g = c.createLinearGradient(x - 80, 0, x + 80, H);
		g.addColorStop(0, 'rgba(255,255,255,0)');
		g.addColorStop(0.5, 'rgba(255,248,225,0.16)');
		g.addColorStop(1, 'rgba(255,255,255,0)');
		c.fillStyle = g;
		c.fillRect(0, 0, L, H);
	};
}

/** Ondes concentriques qui s'élargissent depuis un point */
function ondes(x, y, { rgb = '111,211,255', periode = 2.4, n = 3, rMax = 220, aplati = 1 } = {}) {
	return (c, t) => {
		for (let i = 0; i < n; i++) {
			const k = ((t / periode + i / n) % 1);
			c.strokeStyle = `rgba(${rgb},${0.55 * (1 - k)})`;
			c.lineWidth = 2;
			c.beginPath();
			c.ellipse(x, y, 10 + k * rMax, (10 + k * rMax) * aplati, 0, 0, TAU);
			c.stroke();
		}
	};
}

/** Vol d'oiseaux en V qui traverse le tableau */
function oiseaux(periode = 9, y0 = 70) {
	return (c, t) => {
		const k = (t % periode) / periode;
		c.strokeStyle = 'rgba(40,40,50,0.75)';
		c.lineWidth = 1.6;
		for (let i = 0; i < 5; i++) {
			const x = -60 + k * (L + 120) - Math.abs(i - 2) * 16;
			const y = y0 + Math.abs(i - 2) * 9 + Math.sin(t * 2 + i) * 2;
			const b = Math.sin(t * 9 + i) * 3; // battement d'ailes
			c.beginPath();
			c.moveTo(x - 6, y - 2 + b);
			c.quadraticCurveTo(x - 3, y - 4, x, y);
			c.quadraticCurveTo(x + 3, y - 4, x + 6, y - 2 + b);
			c.stroke();
		}
	};
}

/** Aurore : voiles colorés qui ondulent en haut du tableau */
function aurore() {
	return (c, t) => {
		for (const [rgb, dy, v] of [['90,255,170', 40, 0.7], ['120,190,255', 70, 0.5], ['200,120,255', 95, 0.9]]) {
			c.beginPath();
			for (let x = 0; x <= L; x += 8) c.lineTo(x, dy + Math.sin(x / 60 + t * v) * 14 + Math.sin(x / 23 - t * v * 1.7) * 5);
			for (let x = L; x >= 0; x -= 8) c.lineTo(x, dy + 40 + Math.sin(x / 50 + t * v) * 10);
			c.closePath();
			const g = c.createLinearGradient(0, dy - 20, 0, dy + 50);
			g.addColorStop(0, `rgba(${rgb},0)`);
			g.addColorStop(0.5, `rgba(${rgb},${0.22 + Math.sin(t * v) * 0.06})`);
			g.addColorStop(1, `rgba(${rgb},0)`);
			c.fillStyle = g;
			c.fill();
		}
	};
}

/** Lueur qui « respire » (écran, bougie, astre) */
const pulsation = (x, y, r, rgb, force = 0.35, v = 2) => (c, t) => lueur(c, x, y, r, rgb, force * (0.6 + 0.4 * Math.sin(t * v)));

/** Lumière qui vacille (bougie, écran qui grésille) */
const vacille = (x, y, r, rgb, force = 0.3) => (c, t) => lueur(c, x, y, r, rgb, force * (0.75 + 0.15 * Math.sin(t * 11) + 0.1 * Math.sin(t * 23.7)));

// ------------------------------------------------------------ le programme de chaque tableau
const PROGRAMMES = {
	smartphone: [scintillement(26, 190, 2), etoileFilante(7, 190), pulsation(256, 230, 120, '160,190,255', 0.18)],
	higgs: [
		(c, t) => {
			// traces de particules qui jaillissent du centre de la collision
			const salve = Math.floor(t / 2.2), k = (t % 2.2) / 2.2;
			const r = hasard(salve + 11);
			for (let i = 0; i < 9; i++) {
				const a = r() * TAU, courbe = (r() - 0.5) * 0.9, long = 60 + r() * 120;
				c.strokeStyle = `rgba(${['255,220,120', '120,220,255', '255,120,160'][i % 3]},${0.9 * (1 - k)})`;
				c.lineWidth = 1.6;
				c.beginPath();
				c.moveTo(256, 192);
				const fin = long * Math.min(1, k * 3);
				c.quadraticCurveTo(256 + Math.cos(a) * fin * 0.5 - Math.sin(a) * courbe * fin * 0.4, 192 + Math.sin(a) * fin * 0.5 + Math.cos(a) * courbe * fin * 0.4, 256 + Math.cos(a + courbe) * fin, 192 + Math.sin(a + courbe) * fin);
				c.stroke();
			}
			lueur(c, 256, 192, 40, '255,240,200', 0.7 * (1 - k));
		}
	],
	crispr: [montee(22, { graine: 9, couleur: '160,255,210', taille: [1, 2.5], vitesse: [8, 18] }), reflet(8)],
	philae: [scintillement(30, H, 4), montee(26, { graine: 12, couleur: '220,235,255', taille: [0.6, 1.8], vitesse: [4, 10], derive: 20 })],
	ligo: [ondes(255, 190, { aplati: 0.5, rMax: 260, periode: 2.6, n: 4 }), pulsation(210, 190, 30, '255,200,120', 0.4, 5), pulsation(300, 190, 30, '255,200,120', 0.4, 5)],
	alphago: [reflet(6)],
	anneau: [
		(c, t) => {
			// matière qui tourne autour du trou noir
			for (let i = 0; i < 40; i++) {
				const a = (i / 40) * TAU + t * (0.6 + (i % 3) * 0.15);
				const rr = 78 + (i % 5) * 6;
				rond(c, 256 + Math.cos(a) * rr, 192 + Math.sin(a) * rr * 0.92, 1.6, `rgba(255,${180 + (i % 4) * 15},90,${0.5 + 0.4 * Math.sin(a * 2)})`);
			}
		},
		pulsation(256, 192, 150, '255,170,70', 0.16, 1.2)
	],
	arnm: [montee(14, { graine: 21, couleur: '60,120,140', taille: [2, 5], vitesse: [5, 12], bulle: true, derive: 14 }), reflet(9)],
	alphafold: [montee(18, { graine: 31, couleur: '255,220,140', taille: [0.8, 2], vitesse: [6, 14] }), reflet(7)],
	jwst: [scintillement(40, H, 6), etoileFilante(8, H), pulsation(256, 192, 90, '255,215,120', 0.14, 1.5)],
	rgpd: [
		(c, t) => {
			// les douze étoiles s'allument une à une, comme une ronde
			for (let i = 0; i < 12; i++) {
				const a = (i / 12) * TAU;
				const k = Math.max(0, Math.cos(a - t * 1.2)) ** 8;
				lueur(c, 256 + Math.cos(a) * 130, 192 + Math.sin(a) * 130, 26, '255,230,80', 0.75 * k);
			}
		},
		pulsation(256, 215, 70, '255,220,90', 0.18, 1.6)
	],
	nuit2026: [vacille(256, 230, 160, '140,190,255', 0.2), montee(16, { graine: 41, couleur: '255,210,150', taille: [0.6, 1.4], vitesse: [4, 9] })],
	enzymes: [montee(18, { graine: 51, couleur: '80,130,70', taille: [2, 5], vitesse: [6, 14], bulle: true }), reflet(8)],
	nuitsolaire: [aurore(), scintillement(24, 160, 8)],
	langues: [montee(14, { graine: 61, couleur: '255,230,180', taille: [1, 2.2], vitesse: [6, 12] }), reflet(7)],
	recifs: [
		montee(26, { graine: 71, couleur: '220,245,255', taille: [1.5, 4], vitesse: [12, 26], bulle: true, derive: 6 }),
		(c, t) => {
			// reflets du soleil qui dansent sous la surface
			for (let i = 0; i < 14; i++) {
				const x = (i * 41 + Math.sin(t * 0.8 + i) * 18) % L, y = 20 + (i % 4) * 14 + Math.sin(t * 1.3 + i * 2) * 5;
				c.fillStyle = `rgba(255,255,255,${0.12 + 0.1 * Math.sin(t * 2 + i)})`;
				c.beginPath();
				c.ellipse(x, y, 24, 4, Math.sin(t + i) * 0.3, 0, TAU);
				c.fill();
			}
		}
	],
	baselune: [scintillement(30, 200, 10), etoileFilante(9, 200), vacille(256, 300, 120, '255,220,150', 0.15)],
	paludisme: [montee(16, { graine: 81, couleur: '255,240,190', taille: [0.8, 1.8], vitesse: [3, 7], derive: 16 }), reflet(9)],
	villejardin: [oiseaux(9, 60), montee(10, { graine: 91, couleur: '90,170,80', taille: [1.5, 2.5], vitesse: [-12, -6], derive: 22 })],
	nuit2046: [scintillement(26, 200, 12), vacille(256, 260, 160, '170,160,255', 0.2), etoileFilante(7, 200)],
	hydrogene: [montee(14, { graine: 101, couleur: '255,255,255', taille: [6, 14], vitesse: [10, 20], zone: [60, 300, 40, 220], derive: 10 }), reflet(8)],
	ingenuity: [montee(24, { graine: 111, couleur: '230,150,100', taille: [0.8, 2], vitesse: [-14, -6], zone: [0, L, 200, H], derive: 30 })]
};
const PARDEFAUT = [reflet(7), montee(12, { graine: 7, couleur: '255,245,220', taille: [0.6, 1.4], vitesse: [3, 7], derive: 10 })];

/**
 * Dessine l'animation d'un tableau sur le calque.
 * @param {CanvasRenderingContext2D} c  contexte du calque (512 × 384, déjà effacé)
 * @param {string} motif
 * @param {number} t  temps en secondes
 */
export function animerTableau(c, motif, t) {
	for (const effet of PROGRAMMES[motif] ?? PARDEFAUT) effet(c, t);
}
export const LARGEUR_CALQUE = L;
export const HAUTEUR_CALQUE = H;
