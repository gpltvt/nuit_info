// ================================================================
// 🚄 MAQUETTE DU TUNNEL SOUS LA MANCHE (Salle des voyages)
// Une vraie maquette de musée, en coupe :
//  - les deux côtes : falaises de craie blanche côté anglais (Folkestone),
//    plage et phare côté français (Coquelles, cap Gris-Nez) ;
//  - la mer, avec des vagues qui bougent, un ferry et un voilier qui tanguent ;
//  - la coupe géologique (craie, craie bleue où l'on a creusé, argile de Gault) ;
//  - devant, les trois tubes en verre (2 tunnels ferroviaires + la galerie de service),
//    avec un Shuttle et un train à grande vitesse qui font l'aller-retour.
// Repère local : x = de l'Angleterre (−) à la France (+), y = 0 au sol, la coupe regarde vers +z.
// ================================================================
import * as THREE from 'three';

const NIVEAU_MER = 1.5;
const X0 = -3.5, X1 = 3.5, Y0 = 0.6, Y1 = 1.8; // étendue de la coupe

/** Profil du terrain (gauche → droite) : côte anglaise, fond de la mer, côte française */
const PROFIL = [[-3.5, 1.75], [-2.55, 1.75], [-2.5, 1.7], [-2.44, 1.38], [-2.36, 1.2], [-2.2, 1.14], [-1.5, 1.08], [-0.6, 1.05], [0.4, 1.07], [1.4, 1.1], [2.2, 1.18], [2.6, 1.42], [2.8, 1.52], [3.05, 1.58], [3.5, 1.6]];

/** Hauteur du terrain en x (interpolation du profil) */
function sol(x) {
	for (let i = 1; i < PROFIL.length; i++) {
		const [xa, ya] = PROFIL[i - 1], [xb, yb] = PROFIL[i];
		if (x <= xb) return ya + ((yb - ya) * (x - xa)) / (xb - xa);
	}
	return PROFIL[PROFIL.length - 1][1];
}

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

/** Coupe géologique peinte : chaque couche suit la pente douce des roches */
function textureCoupe() {
	const L = 1536, H = 264;
	const px = (x) => ((x - X0) / (X1 - X0)) * L, py = (y) => ((Y1 - y) / (Y1 - Y0)) * H;
	const t = dessin(L, H, (c) => {
		const couche = (haut, bas, couleur) => {
			c.beginPath();
			for (let x = X0; x <= X1 + 0.01; x += 0.05) c.lineTo(px(x), py(haut(x)));
			for (let x = X1; x >= X0 - 0.01; x -= 0.05) c.lineTo(px(x), py(bas(x)));
			c.closePath();
			c.fillStyle = couleur;
			c.fill();
		};
		const ondule = (x, a) => Math.sin(x * 1.3 + a) * 0.025;
		const limCraie = (x) => 1.0 + x * 0.012 + ondule(x, 0); // craie blanche / craie bleue
		const limMarne = (x) => 0.76 + x * 0.015 + ondule(x, 2); // craie bleue / argile de Gault
		couche(() => Y1, limCraie, '#ece6d6'); // craie blanche (les falaises de Douvres !)
		couche(limCraie, limMarne, '#9fb0b8'); // craie bleue (marne crayeuse) : on a creusé ici
		couche(limMarne, () => Y0, '#59585c'); // argile de Gault
		// silex dans la craie, grain dans les roches
		for (let i = 0; i < 900; i++) {
			const x = Math.random() * L, y = Math.random() * H;
			c.fillStyle = `rgba(0,0,0,${0.04 + Math.random() * 0.06})`;
			c.fillRect(x, y, 2 + Math.random() * 3, 1 + Math.random() * 2);
		}
		for (let x = X0 + 0.2; x < -2.5; x += 0.22) for (const y of [1.6, 1.45, 1.3]) {
			c.fillStyle = '#4b4b52';
			c.beginPath();
			c.ellipse(px(x + (y * 7) % 0.1), py(y), 5, 3, 0, 0, Math.PI * 2);
			c.fill();
		}
		// sédiments au fond de la mer
		c.beginPath();
		for (let x = -2.4; x <= 2.7; x += 0.05) c.lineTo(px(x), py(sol(x)) + 2);
		c.strokeStyle = '#b9a77e';
		c.lineWidth = 7;
		c.stroke();
		// tracé du tunnel dans la craie bleue (pointillés) et étiquettes
		c.setLineDash([16, 10]);
		c.strokeStyle = 'rgba(200,40,40,0.85)';
		c.lineWidth = 4;
		c.beginPath();
		for (let x = -3.4; x <= 3.4; x += 0.05) c.lineTo(px(x), py(0.9 + Math.max(0, Math.abs(x) - 2.4) * 0.5));
		c.stroke();
		c.setLineDash([]);
		c.fillStyle = '#2d2a26';
		c.font = '600 22px Georgia, serif';
		c.fillText('Craie blanche', px(-3.35), py(1.32));
		c.fillText('Craie bleue (marne)', px(-1.9), py(0.93));
		c.fillText('le tunnel y est creusé : roche tendre et étanche', px(-0.4), py(0.93));
		c.fillStyle = '#e9e6e0';
		c.fillText('Argile de Gault', px(-1.9), py(0.66));
		c.fillStyle = '#7a1f1f';
		c.font = '700 20px system-ui, sans-serif';
		c.fillText('−75 m', px(0.15), py(0.82));
	});
	t.repeat.set(1 / (X1 - X0), 1 / (Y1 - Y0));
	t.offset.set(-X0 / (X1 - X0), -Y0 / (Y1 - Y0));
	return t;
}

function drapeau(peindre) {
	return new THREE.MeshStandardMaterial({ map: dessin(96, 64, peindre), side: THREE.DoubleSide, roughness: 0.8 });
}

/** Petit groupe de bâtiments de terminal (toits plats, verrières) */
function terminal(g, x, y, z, couleur) {
	const blanc = new THREE.MeshStandardMaterial({ color: '#f1efe9', roughness: 0.6 });
	const toit = new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.5 });
	for (const [dx, dz, l, h, p] of [[0, 0, 0.36, 0.1, 0.22], [0.26, 0.18, 0.18, 0.16, 0.16], [-0.18, 0.28, 0.2, 0.07, 0.12]]) {
		const b = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), blanc);
		b.position.set(x + dx, y + h / 2, z + dz);
		g.add(b);
		const r = new THREE.Mesh(new THREE.BoxGeometry(l + 0.02, 0.015, p + 0.02), toit);
		r.position.set(x + dx, y + h + 0.007, z + dz);
		g.add(r);
	}
}

function arbre(g, x, y, z, s = 1) {
	const tronc = new THREE.Mesh(new THREE.CylinderGeometry(0.008 * s, 0.01 * s, 0.06 * s, 6), new THREE.MeshStandardMaterial({ color: '#6b4a2b' }));
	tronc.position.set(x, y + 0.03 * s, z);
	const feuilles = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045 * s, 1), new THREE.MeshStandardMaterial({ color: '#4d7a3a', roughness: 0.9, flatShading: true }));
	feuilles.position.set(x, y + 0.09 * s, z);
	g.add(tronc, feuilles);
}

/** Un train de quelques voitures qui suit la courbe du tunnel */
function train(courbe, { voitures, corps, bande, nez, phase }) {
	const g = new THREE.Group();
	const matCorps = new THREE.MeshStandardMaterial({ color: corps, roughness: 0.35, metalness: 0.2 });
	const matBande = new THREE.MeshStandardMaterial({ color: bande, roughness: 0.4 });
	const matNez = new THREE.MeshStandardMaterial({ color: nez, roughness: 0.35 });
	const matVitre = new THREE.MeshStandardMaterial({ color: '#1d2a3a', emissive: '#ffe9a8', emissiveIntensity: 0.35, roughness: 0.1 });
	const elements = [];
	for (let i = 0; i < voitures; i++) {
		const v = new THREE.Group();
		v.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.1), matCorps));
		const b = new THREE.Mesh(new THREE.BoxGeometry(0.302, 0.018, 0.102), matBande);
		b.position.y = -0.02;
		const f = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.022, 0.104), matVitre);
		f.position.y = 0.018;
		v.add(b, f);
		if (i === 0 || i === voitures - 1) {
			// motrices : nez profilé aux deux bouts
			const n = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8, 0, Math.PI), matNez);
			n.rotation.y = i === 0 ? Math.PI / 2 : -Math.PI / 2;
			n.scale.set(1, 1, 1.6);
			n.position.x = i === 0 ? 0.15 : -0.15;
			v.add(n);
		}
		g.add(v);
		elements.push(v);
	}
	const avant = new THREE.Vector3(1, 0, 0), tangente = new THREE.Vector3();
	g.userData.anime = (t) => {
		// aller-retour : 0,12 → 0,88 de la longueur du tunnel
		const u = 0.12 + 0.76 * (Math.sin(t * 0.22 + phase) + 1) / 2;
		elements.forEach((v, i) => {
			const ui = THREE.MathUtils.clamp(u - i * 0.047, 0.001, 0.999);
			v.position.copy(courbe.getPointAt(ui));
			courbe.getTangentAt(ui, tangente);
			v.quaternion.setFromUnitVectors(avant, tangente);
		});
	};
	g.userData.anime(0);
	return { groupe: g, voitures: elements };
}

/**
 * Construit la maquette. Renvoie les objets cliquables (tubes, trains) et l'obstacle au sol.
 */
export function construireManche(scene, { x, y, z }) {
	const g = new THREE.Group();
	g.position.set(x, y, z);
	scene.add(g);
	const cliquables = [];
	const marbre = new THREE.MeshStandardMaterial({ color: '#232327', roughness: 0.25, metalness: 0.1 });
	const or = new THREE.MeshStandardMaterial({ color: '#c9a227', metalness: 0.8, roughness: 0.3 });

	// --- socle, filet doré et plaque
	const socle = new THREE.Mesh(new THREE.BoxGeometry(7.3, Y0, 2.8), marbre);
	socle.position.y = Y0 / 2;
	g.add(socle);
	const filet = new THREE.Mesh(new THREE.BoxGeometry(7.34, 0.04, 2.84), or);
	filet.position.y = Y0 - 0.02;
	g.add(filet);
	const plaque = new THREE.Mesh(
		new THREE.PlaneGeometry(4.2, 0.3),
		new THREE.MeshStandardMaterial({
			metalness: 0.6, roughness: 0.35,
			map: dessin(1400, 100, (c, l, h) => {
				const f = c.createLinearGradient(0, 0, 0, h);
				f.addColorStop(0, '#e2c46a');
				f.addColorStop(1, '#a98328');
				c.fillStyle = f;
				c.fillRect(0, 0, l, h);
				c.strokeStyle = '#6d5216';
				c.lineWidth = 4;
				c.strokeRect(6, 6, l - 12, h - 12);
				c.fillStyle = '#3b2b0b';
				c.textAlign = 'center';
				c.font = '700 34px Georgia, serif';
				c.fillText('LE TUNNEL SOUS LA MANCHE · 1994', l / 2, 44);
				c.font = '24px Georgia, serif';
				c.fillText('50,5 km dont 38 km sous la mer · jusqu’à 75 m de profondeur · 35 min de Folkestone à Coquelles', l / 2, 80);
			})
		})
	);
	plaque.position.set(0, 0.32, 1.401);
	g.add(plaque);
	for (const [texte, px] of [['◀ ROYAUME-UNI', -3.0], ['FRANCE ▶', 3.0]]) {
		const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.16), new THREE.MeshStandardMaterial({ metalness: 0.6, roughness: 0.35, map: dessin(360, 64, (c, l, h) => { c.fillStyle = '#c9a227'; c.fillRect(0, 0, l, h); c.fillStyle = '#3b2b0b'; c.font = '700 30px Georgia, serif'; c.textAlign = 'center'; c.fillText(texte, l / 2, 43); }) }));
		p.position.set(px, 0.32, 1.401);
		g.add(p);
	}

	// --- terrain en coupe (extrudé) : la face avant montre la géologie
	const forme = new THREE.Shape();
	forme.moveTo(X0, Y0);
	for (const [px, py] of PROFIL) forme.lineTo(px, py);
	forme.lineTo(X1, Y0);
	forme.closePath();
	const P = 1.7; // profondeur de la coupe
	const terrain = new THREE.Mesh(new THREE.ExtrudeGeometry(forme, { depth: P, bevelEnabled: false, curveSegments: 4 }), [
		new THREE.MeshStandardMaterial({ map: textureCoupe(), roughness: 0.9 }),
		new THREE.MeshStandardMaterial({ color: '#d8d0bb', roughness: 0.95 })
	]);
	terrain.position.z = -1.25;
	g.add(terrain);
	const avantCoupe = terrain.position.z + P; // z de la face avant (0,45)

	// toile de fond peinte (ciel, nuages, mouettes) : ferme la maquette à l'arrière
	const fond = new THREE.Mesh(
		new THREE.PlaneGeometry(7.3, 1.3),
		new THREE.MeshStandardMaterial({
			roughness: 0.9,
			emissive: '#ffffff', emissiveIntensity: 0.25,
			map: dessin(1024, 192, (c, l, h) => {
				const ciel = c.createLinearGradient(0, 0, 0, h);
				ciel.addColorStop(0, '#8fbfe6');
				ciel.addColorStop(0.75, '#dcebf5');
				ciel.addColorStop(1, '#a9c7d8');
				c.fillStyle = ciel;
				c.fillRect(0, 0, l, h);
				c.fillStyle = 'rgba(255,255,255,0.85)';
				for (const [nx, ny, nl] of [[120, 50, 90], [420, 34, 120], [760, 60, 100], [930, 30, 70]]) {
					for (let k = 0; k < 5; k++) {
						c.beginPath();
						c.ellipse(nx + k * nl * 0.22, ny + Math.sin(k * 2) * 6, nl * 0.22, 14, 0, 0, Math.PI * 2);
						c.fill();
					}
				}
				c.strokeStyle = '#4a5560';
				c.lineWidth = 2;
				for (const [mx, my] of [[300, 90], [330, 80], [610, 70], [640, 95]]) {
					c.beginPath();
					c.moveTo(mx - 9, my);
					c.quadraticCurveTo(mx - 4, my - 6, mx, my);
					c.quadraticCurveTo(mx + 4, my - 6, mx + 9, my);
					c.stroke();
				}
				// côtes lointaines, bleutées par la distance
				c.fillStyle = '#9fb3bf';
				c.beginPath();
				c.moveTo(0, 150);
				c.quadraticCurveTo(110, 128, 190, 150);
				c.lineTo(0, 160);
				c.fill();
				c.beginPath();
				c.moveTo(l, 150);
				c.quadraticCurveTo(l - 140, 132, l - 230, 152);
				c.lineTo(l, 160);
				c.fill();
			})
		})
	);
	fond.position.set(0, 1.0 + 0.65, -1.26);
	g.add(fond);
	const corniche = new THREE.Mesh(new THREE.BoxGeometry(7.36, 0.06, 0.08), or);
	corniche.position.set(0, 2.33, -1.26);
	g.add(corniche);

	// herbe sur les terres, sable sur la plage française
	const herbe = new THREE.MeshStandardMaterial({ color: '#6f9a4a', roughness: 0.95 });
	for (const [xa, xb, h] of [[-3.5, -2.56, 1.75], [3.0, 3.5, 1.6]]) {
		const m = new THREE.Mesh(new THREE.BoxGeometry(xb - xa, 0.02, P), herbe);
		m.position.set((xa + xb) / 2, h + 0.01, terrain.position.z + P / 2);
		g.add(m);
	}

	// --- la mer : surface qui ondule + face avant transparente (on voit la profondeur)
	const xa = -2.47, xb = 2.82;
	const eau = new THREE.MeshStandardMaterial({ color: '#2f7fb4', transparent: true, opacity: 0.55, roughness: 0.1, metalness: 0.15, side: THREE.DoubleSide, depthWrite: false });
	const geoMer = new THREE.PlaneGeometry(xb - xa, P, 48, 14);
	geoMer.rotateX(-Math.PI / 2);
	const mer = new THREE.Mesh(geoMer, eau);
	mer.position.set((xa + xb) / 2, NIVEAU_MER, terrain.position.z + P / 2);
	g.add(mer);
	const pos = geoMer.attributes.position, base = Float32Array.from(pos.array);
	mer.userData.anime = (t) => {
		for (let i = 0; i < pos.count; i++) {
			const vx = base[i * 3], vz = base[i * 3 + 2];
			pos.array[i * 3 + 1] = Math.sin(vx * 5 + t * 1.4) * 0.008 + Math.sin(vz * 7 - t * 1.1 + vx) * 0.006;
		}
		pos.needsUpdate = true;
		geoMer.computeVertexNormals();
	};
	const faceEau = new THREE.Shape();
	faceEau.moveTo(xa, NIVEAU_MER);
	faceEau.lineTo(xb, NIVEAU_MER);
	for (let px = xb; px >= xa; px -= 0.05) faceEau.lineTo(px, sol(px));
	faceEau.closePath();
	const devantMer = new THREE.Mesh(new THREE.ShapeGeometry(faceEau), new THREE.MeshStandardMaterial({ color: '#3d8cc0', transparent: true, opacity: 0.45, roughness: 0.1, depthWrite: false }));
	devantMer.position.z = avantCoupe + 0.002;
	g.add(devantMer);

	// --- bateaux qui tanguent
	const blanc = new THREE.MeshStandardMaterial({ color: '#f3f1ec', roughness: 0.5 });
	const ferry = new THREE.Group();
	const coque = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.14), new THREE.MeshStandardMaterial({ color: '#1f3a6b' }));
	const pont = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.12), blanc);
	pont.position.y = 0.06;
	const passerelle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.1), blanc);
	passerelle.position.set(0.1, 0.11, 0);
	const cheminee = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.07, 10), new THREE.MeshStandardMaterial({ color: '#c0392b' }));
	cheminee.position.set(-0.08, 0.13, 0);
	ferry.add(coque, pont, passerelle, cheminee);
	ferry.position.set(-0.9, NIVEAU_MER + 0.02, -0.75);
	const voilier = new THREE.Group();
	const coqueV = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.06), blanc);
	const mat = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.22, 6), new THREE.MeshStandardMaterial({ color: '#7a5a3a' }));
	mat.position.y = 0.12;
	const voile = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0.02), new THREE.Vector2(0, 0.22), new THREE.Vector2(0.1, 0.03)])), new THREE.MeshStandardMaterial({ color: '#fbf7ee', side: THREE.DoubleSide }));
	voilier.add(coqueV, mat, voile);
	voilier.position.set(1.25, NIVEAU_MER + 0.015, -0.2);
	g.add(ferry, voilier);
	ferry.userData.anime = (t) => {
		ferry.position.x = -0.9 + Math.sin(t * 0.05) * 0.9;
		ferry.rotation.z = Math.sin(t * 1.2) * 0.03;
		voilier.rotation.x = Math.sin(t * 1.5 + 1) * 0.08;
		voilier.position.y = NIVEAU_MER + 0.015 + Math.sin(t * 1.7) * 0.006;
	};

	// --- côte anglaise : terminal de Folkestone, arbres, drapeau
	terminal(g, -3.15, 1.76, -0.8, '#2b4f8a');
	for (const [ax, az] of [[-2.75, -1.05], [-2.9, -0.2], [-3.35, 0.1], [-2.7, 0.15]]) arbre(g, ax, 1.76, az, 1.2);
	// --- côte française : phare, terminal de Coquelles, arbres, drapeau
	terminal(g, 3.25, 1.61, -0.85, '#9b2d30');
	const phare = new THREE.Group();
	const tour = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.32, 14), blanc);
	tour.position.y = 0.16;
	const bandeau = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.043, 0.05, 14), new THREE.MeshStandardMaterial({ color: '#c0392b' }));
	bandeau.position.y = 0.2;
	const lanterne = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), new THREE.MeshStandardMaterial({ color: '#fff3b0', emissive: '#ffd54a', emissiveIntensity: 2.5 }));
	lanterne.position.y = 0.35;
	phare.add(tour, bandeau, lanterne);
	phare.position.set(3.1, 1.59, 0.15);
	g.add(phare);
	lanterne.userData.anime = (t) => (lanterne.material.emissiveIntensity = 1 + 2.5 * Math.max(0, Math.sin(t * 2.2)) ** 6);
	for (const [ax, az] of [[3.4, -0.2], [3.35, 0.2], [3.45, -1.15]]) arbre(g, ax, 1.61, az, 1.1);
	const unionJack = drapeau((c, l, h) => {
		c.fillStyle = '#1f3a8a'; c.fillRect(0, 0, l, h);
		c.strokeStyle = '#fff'; c.lineWidth = 12; c.beginPath(); c.moveTo(0, 0); c.lineTo(l, h); c.moveTo(l, 0); c.lineTo(0, h); c.stroke();
		c.strokeStyle = '#c8102e'; c.lineWidth = 5; c.stroke();
		c.fillStyle = '#fff'; c.fillRect(l / 2 - 10, 0, 20, h); c.fillRect(0, h / 2 - 10, l, 20);
		c.fillStyle = '#c8102e'; c.fillRect(l / 2 - 6, 0, 12, h); c.fillRect(0, h / 2 - 6, l, 12);
	});
	const tricolore = drapeau((c, l, h) => { ['#002395', '#ffffff', '#ed2939'].forEach((col, i) => { c.fillStyle = col; c.fillRect((i * l) / 3, 0, l / 3 + 1, h); }); });
	for (const [fx, fy, fz, m] of [[-2.7, 1.76, -0.55, unionJack], [3.35, 1.61, -0.45, tricolore]]) {
		const hampe = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.34, 6), or);
		hampe.position.set(fx, fy + 0.17, fz);
		const d = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.1, 8, 1), m);
		d.position.set(fx + 0.077, fy + 0.28, fz);
		g.add(hampe, d);
		const p = d.geometry.attributes.position, p0 = Float32Array.from(p.array);
		d.userData.anime = (t) => {
			for (let i = 0; i < p.count; i++) p.array[i * 3 + 2] = Math.sin(p0[i * 3] * 40 - t * 4) * 0.01 * (p0[i * 3] + 0.075) * 6;
			p.needsUpdate = true;
		};
	}

	// --- les trois tubes en coupe, devant la géologie (verre + anneaux de laiton)
	const verre = new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false });
	const laiton = new THREE.MeshStandardMaterial({ color: '#b08d3c', metalness: 0.75, roughness: 0.35 });
	const rail = new THREE.MeshStandardMaterial({ color: '#3a3a3e', metalness: 0.6, roughness: 0.4 });
	const hauteurTunnel = (px) => 0.86 + Math.max(0, Math.abs(px) - 2.4) * 0.28;
	const tubes = [
		{ z: avantCoupe + 0.2, r: 0.12, train: { voitures: 6, corps: '#f2f2f2', bande: '#1f4e9c', nez: '#1f4e9c', phase: 0 } }, // Shuttle (voitures et camions)
		{ z: avantCoupe + 0.43, r: 0.07 }, // galerie de service
		{ z: avantCoupe + 0.66, r: 0.12, train: { voitures: 5, corps: '#e9e7e2', bande: '#1d2b4f', nez: '#f2c12e', phase: 2.2 } } // train à grande vitesse
	];
	const tangente = new THREE.Vector3(), axeZ = new THREE.Vector3(0, 0, 1);
	for (const tube of tubes) {
		const pts = [];
		for (let px = -3.4; px <= 3.41; px += 0.2) pts.push(new THREE.Vector3(px, hauteurTunnel(px), tube.z));
		const courbe = new THREE.CatmullRomCurve3(pts);
		const enveloppe = new THREE.Mesh(new THREE.TubeGeometry(courbe, 120, tube.r, 20, false), verre);
		g.add(enveloppe);
		cliquables.push(enveloppe);
		// anneaux (voussoirs) tous les 30 cm et supports dorés
		for (let u = 0.03; u < 1; u += 0.07) {
			const p = courbe.getPointAt(u);
			courbe.getTangentAt(u, tangente);
			const anneau = new THREE.Mesh(new THREE.TorusGeometry(tube.r + 0.002, 0.0045, 6, 28), laiton);
			anneau.position.copy(p);
			anneau.quaternion.setFromUnitVectors(axeZ, tangente);
			g.add(anneau);
			if (Math.round(u / 0.07) % 3 === 0) {
				const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, p.y - tube.r - Y0, 6), laiton);
				pied.position.set(p.x, (p.y - tube.r + Y0) / 2, p.z);
				g.add(pied);
			}
		}
		// rails au fond du tube, et le train
		const ptsRail = pts.map((v) => v.clone().setY(v.y - tube.r * 0.75));
		g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsRail), 100, tube.r * 0.12, 4, false), rail));
		if (tube.train) {
			const centre = new THREE.CatmullRomCurve3(pts.map((v) => v.clone().setY(v.y - tube.r * 0.2)));
			const { groupe, voitures } = train(centre, tube.train);
			g.add(groupe);
			for (const v of voitures) v.traverse((m) => m.isMesh && cliquables.push(m));
		}
		// petite lumière intérieure (les tunnels sont éclairés)
	}
	const lueur = new THREE.PointLight('#ffe3a3', 4, 3, 2);
	lueur.position.set(0, 1.0, avantCoupe + 0.5);
	g.add(lueur);

	return { cliquables, obstacle: { x1: x - 3.75, x2: x + 3.75, z1: z - 1.5, z2: z + 1.5 } };
}
