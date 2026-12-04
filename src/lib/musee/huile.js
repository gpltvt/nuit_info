// ================================================================
// 🖌️ « Passage à l'huile » des tableaux, en deux temps :
//  1. coupsDePinceau : des milliers de touches (le gros du calcul, ~5 s pour tout le musée)
//     → fait dans un Web Worker (huile.worker.js) : le fil principal reste libre, pas de saccade ;
//  2. vernir : vernis ambré, clair-obscur, trame de la toile, craquelures (rapide)
//     → fait sur le fil principal, après les « finitions » (inscriptions lisibles).
// Les deux fonctions marchent sur un canvas classique comme sur un OffscreenCanvas.
// ================================================================

/** Petit générateur pseudo-aléatoire reproductible */
export function hasard(graine) {
	let s = graine * 9301 + 49297;
	return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}

/**
 * Touches de pinceau : chacune prend la couleur de l'image à cet endroit,
 * et suit les contours (perpendiculaire au gradient de lumière) ; léger empâtement.
 */
export function coupsDePinceau(c, l, h, r) {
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
}

/** Vernis ambré jauni par les siècles, clair-obscur, trame de la toile et craquelures */
export function vernir(c, l, h, r) {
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
	// fin réseau de craquelures + grain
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
