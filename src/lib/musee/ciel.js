// ================================================================
// ☀️🌙 CIEL QUI SUIT L'HEURE RÉELLE
// La position du soleil est calculée pour BAYONNE (lieu fixe : on ne demande pas
// la position du visiteur → aucune donnée) à l'heure de l'appareil du visiteur.
// Nuit étoilée, aube (vers 8 h 20 début décembre : la fin de la Nuit de l'Info !),
// grand jour, coucher de soleil… La lumière, le brouillard, les étoiles, le soleil
// et la lune suivent. Mise à jour chaque minute.
// Pour tester une autre heure : /musee?heure=8:30 (ou musee.reglerHeure(8.5) en mode ?debug).
// ================================================================
import * as THREE from 'three';

const LATITUDE = 43.49; // Bayonne
const LONGITUDE = -1.47;
const RAYON = 450; // dôme du ciel (les étoiles sont à 400 m, à l'intérieur)

const rad = THREE.MathUtils.degToRad;

/**
 * Position du soleil (formules simplifiées, précises à ~1° : largement assez pour un ciel).
 * @returns {{ hauteur: number, azimut: number }} en degrés ; azimut depuis le nord, vers l'est
 */
export function positionSoleil(date) {
	const debutAnnee = Date.UTC(date.getUTCFullYear(), 0, 1);
	const jour = (date.getTime() - debutAnnee) / 86400000; // jour de l'année (avec la fraction)
	const g = (2 * Math.PI / 365) * jour;
	// déclinaison et équation du temps (en minutes) : séries de la NOAA
	const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
	const eqTemps = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
	const minutesUTC = date.getUTCHours() * 60 + date.getUTCMinutes() + date.getUTCSeconds() / 60;
	const tempsSolaire = minutesUTC + eqTemps + 4 * LONGITUDE; // en minutes
	const angleHoraire = rad(tempsSolaire / 4 - 180);
	const lat = rad(LATITUDE);
	const sinH = Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(angleHoraire);
	const hauteur = Math.asin(sinH);
	const azimut = Math.atan2(Math.sin(angleHoraire), Math.cos(angleHoraire) * Math.sin(lat) - Math.tan(decl) * Math.cos(lat)) + Math.PI;
	return { hauteur: THREE.MathUtils.radToDeg(hauteur), azimut: THREE.MathUtils.radToDeg(azimut) };
}

/** Direction (vecteur unitaire) dans la scène : nord = −z, est = +x (comme les constellations) */
const direction = (azDeg, hautDeg) => {
	const az = rad(azDeg), h = rad(hautDeg);
	return new THREE.Vector3(Math.cos(h) * Math.sin(az), Math.sin(h), -Math.cos(h) * Math.cos(az));
};

// Couleurs du ciel selon la hauteur du soleil (en degrés) : on interpole entre ces étapes
const ETAPES = [
	{ h: -18, haut: '#02040f', horizon: '#0a1430', bas: '#04050b', lueur: '#000000' },
	{ h: -10, haut: '#071131', horizon: '#1d2a5c', bas: '#070914', lueur: '#1a1030' },
	{ h: -4, haut: '#142458', horizon: '#c9765a', bas: '#141420', lueur: '#ff8a50' },
	{ h: 1, haut: '#2e4f93', horizon: '#ffad6b', bas: '#2a2a30', lueur: '#ff9a50' },
	{ h: 8, haut: '#3b74c4', horizon: '#ffd9a8', bas: '#3c4a44', lueur: '#ffc070' },
	{ h: 20, haut: '#3a7bd5', horizon: '#c4def4', bas: '#4a5a50', lueur: '#fff0d0' },
	{ h: 90, haut: '#2b6ccc', horizon: '#cfe6ff', bas: '#4a5a50', lueur: '#ffffff' }
];
const c = (hex) => new THREE.Color(hex);
const ETAPES_C = ETAPES.map((e) => ({ h: e.h, haut: c(e.haut), horizon: c(e.horizon), bas: c(e.bas), lueur: c(e.lueur) }));
function couleursPour(h) {
	const hh = THREE.MathUtils.clamp(h, -18, 90);
	let i = 0;
	while (i < ETAPES_C.length - 2 && hh > ETAPES_C[i + 1].h) i++;
	const a = ETAPES_C[i], b = ETAPES_C[i + 1];
	const k = (hh - a.h) / (b.h - a.h);
	const m = (cle) => a[cle].clone().lerp(b[cle], k);
	return { haut: m('haut'), horizon: m('horizon'), bas: m('bas'), lueur: m('lueur') };
}

/** Disque lumineux (soleil) ou lune avec ses mers, dessinés sur un canvas */
function textureAstre(lune) {
	const cv = document.createElement('canvas');
	cv.width = cv.height = 128;
	const g = cv.getContext('2d');
	if (lune) {
		g.fillStyle = '#e9e6dc';
		g.beginPath();
		g.arc(64, 64, 40, 0, Math.PI * 2);
		g.fill();
		g.fillStyle = 'rgba(120,120,135,0.45)'; // les « mers » lunaires
		for (const [x, y, r] of [[50, 52, 11], [72, 70, 14], [76, 46, 7], [52, 80, 6]]) {
			g.beginPath();
			g.arc(x, y, r, 0, Math.PI * 2);
			g.fill();
		}
		const halo = g.createRadialGradient(64, 64, 38, 64, 64, 64);
		halo.addColorStop(0, 'rgba(200,215,255,0.35)');
		halo.addColorStop(1, 'rgba(200,215,255,0)');
		g.fillStyle = halo;
		g.fillRect(0, 0, 128, 128);
	} else {
		const d = g.createRadialGradient(64, 64, 0, 64, 64, 64);
		d.addColorStop(0, 'rgba(255,255,245,1)');
		d.addColorStop(0.28, 'rgba(255,250,220,1)');
		d.addColorStop(0.36, 'rgba(255,220,150,0.55)');
		d.addColorStop(1, 'rgba(255,190,110,0)');
		g.fillStyle = d;
		g.fillRect(0, 0, 128, 128);
	}
	const t = new THREE.CanvasTexture(cv);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
}

/**
 * Crée le ciel dynamique.
 * @param {THREE.Scene} scene
 * @param {{ hemi: THREE.HemisphereLight, astre: THREE.DirectionalLight }} lumieres
 * @returns {{ maj(date?: Date): void, reglerHeure(h: number|null): void, etoiles: THREE.Material[], traits: THREE.Material[], telescope(actif: boolean): void, hauteur: () => number }}
 */
export function creerCiel(scene, { hemi, astre }) {
	// dôme : dégradé haut/horizon/bas + lueur autour du soleil
	const uniforms = {
		haut: { value: new THREE.Color() },
		horizon: { value: new THREE.Color() },
		bas: { value: new THREE.Color() },
		lueur: { value: new THREE.Color() },
		soleil: { value: new THREE.Vector3(0, 1, 0) }
	};
	const dome = new THREE.Mesh(
		new THREE.SphereGeometry(RAYON, 32, 16),
		new THREE.ShaderMaterial({
			uniforms,
			side: THREE.BackSide,
			depthWrite: false,
			fog: false,
			vertexShader: /* glsl */ `
				varying vec3 vDir;
				void main() {
					vDir = normalize(position);
					gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
				}`,
			fragmentShader: /* glsl */ `
				uniform vec3 haut, horizon, bas, lueur, soleil;
				varying vec3 vDir;
				void main() {
					vec3 d = normalize(vDir);
					float h = d.y;
					vec3 col = h > 0.0 ? mix(horizon, haut, pow(h, 0.55)) : mix(horizon, bas, pow(-h, 0.35));
					float s = max(dot(d, soleil), 0.0);
					float pres = pow(1.0 - abs(h), 5.0); // lueur surtout près de l'horizon
					col += lueur * (pow(s, 4.0) * 0.55 * pres + pow(s, 40.0) * 0.35);
					gl_FragColor = vec4(col, 1.0);
					#include <colorspace_fragment>
				}`
		})
	);
	dome.renderOrder = -1;
	dome.frustumCulled = false;
	scene.add(dome);
	scene.background = null;

	// soleil et lune : des panneaux toujours tournés vers nous (sprites)
	const soleil = new THREE.Sprite(new THREE.SpriteMaterial({ map: textureAstre(false), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
	soleil.scale.setScalar(70);
	const lune = new THREE.Sprite(new THREE.SpriteMaterial({ map: textureAstre(true), fog: false, depthWrite: false, transparent: true }));
	lune.scale.setScalar(34);
	scene.add(soleil, lune);

	const etoiles = []; // matériaux des étoiles (ajoutés par construction.js)
	const traits = []; // matériaux des traits des constellations (opacité de base dans userData.base)
	let heureForcee = null;
	let telescopeActif = false;
	let hauteurActuelle = -30;

	function maj(date = new Date()) {
		let d = date;
		if (heureForcee !== null) {
			// même jour, autre heure (heure locale de l'appareil)
			d = new Date(date);
			d.setHours(Math.floor(heureForcee), Math.round((heureForcee % 1) * 60), 0, 0);
		}
		const { hauteur, azimut } = positionSoleil(d);
		hauteurActuelle = hauteur;
		const dirSoleil = direction(azimut, hauteur);
		const dirLune = direction(azimut + 180, -hauteur * 0.8 + 12); // assez juste pour un musée…

		const col = couleursPour(hauteur);
		uniforms.haut.value.copy(col.haut);
		uniforms.horizon.value.copy(col.horizon);
		uniforms.bas.value.copy(col.bas);
		uniforms.lueur.value.copy(col.lueur);
		uniforms.soleil.value.copy(dirSoleil);
		scene.fog.color.copy(col.horizon).lerp(col.haut, 0.35).multiplyScalar(0.9);

		soleil.position.copy(dirSoleil).multiplyScalar(RAYON - 20);
		soleil.visible = hauteur > -3;
		soleil.material.color.copy(col.lueur).lerp(new THREE.Color('#ffffff'), THREE.MathUtils.smoothstep(hauteur, 0, 20));
		lune.position.copy(dirLune).multiplyScalar(RAYON - 30);
		lune.visible = dirLune.y > -0.05;
		lune.material.opacity = 1 - 0.75 * THREE.MathUtils.smoothstep(hauteur, -6, 12); // pâle en plein jour

		// la nuit est « noire » sous −12° ; les étoiles s'effacent pendant l'aube
		const nuit = 1 - THREE.MathUtils.smoothstep(hauteur, -12, -2);
		for (const m of etoiles) {
			m.transparent = true;
			m.opacity = telescopeActif ? Math.max(nuit, 0.55) : nuit; // au télescope, on les voit quand même
			m.visible = m.opacity > 0.01;
		}
		const visibilite = telescopeActif ? Math.max(nuit, 0.55) : nuit;
		for (const m of traits) {
			m.opacity = (m.userData.base ?? m.opacity) * visibilite;
			m.visible = m.opacity > 0.01;
		}

		// lumière principale : le soleil le jour, la lune la nuit
		const jour = THREE.MathUtils.smoothstep(hauteur, -3, 15);
		if (hauteur > -4) {
			astre.position.copy(dirSoleil).multiplyScalar(100);
			astre.color.copy(col.lueur).lerp(new THREE.Color('#fff6e8'), THREE.MathUtils.smoothstep(hauteur, 2, 25));
			astre.intensity = 0.25 + 2.1 * jour;
		} else {
			astre.position.copy(dirLune).multiplyScalar(100);
			astre.color.set('#9fb4ff');
			astre.intensity = 0.6;
		}
		hemi.color.set('#ffe2b0').lerp(new THREE.Color('#d6e9ff'), jour);
		hemi.groundColor.set('#2a2030').lerp(new THREE.Color('#4d5a40'), jour);
		hemi.intensity = 0.75 + 0.55 * jour;
	}

	return {
		maj,
		etoiles,
		traits,
		/** Forcer une heure (en heures décimales, ex. 8.5) ; null = heure réelle */
		reglerHeure(h) {
			heureForcee = h;
			maj();
		},
		telescope(actif) {
			telescopeActif = actif;
			maj();
		},
		hauteur: () => hauteurActuelle
	};
}
