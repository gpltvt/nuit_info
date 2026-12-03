// ================================================================
// 🛗 L'ASCENSEUR : une vraie cabine qui monte et descend dans une gaine vitrée,
// au centre des halls (rez-de-chaussée, 1er étage) jusqu'au toit.
//
// 1. construireAscenseur() : la gaine (verre + laiton) à chaque étage, les portes
//    palières coulissantes, le bouton d'appel, les voyants d'étage et la cabine.
// 2. piloterAscenseur() : la séquence animée
//      appel → la cabine vient → ding, portes qui s'ouvrent → on entre et on se
//      retourne → choix de l'étage → portes qui se ferment → montée (ou descente)
//      → ding, portes qui s'ouvrent → on sort.
//    Si l'utilisateur préfère réduire les animations, tout est instantané.
// ================================================================
import * as THREE from 'three';
import { MAT, ajouter } from './materiaux.js';
import { HAUTEUR_ETAGE as H, HAUTEUR_MUR as HM } from './plan.js';
import * as tex from './textures.js';

const DEMI = 1.3; // demi-largeur de la gaine (2,6 m)
const PORTE = 0.7; // largeur d'un battant ; ouverture totale 1,4 m
const H_PORTE = 2.4;
const H_CABINE = 2.7;
const ETAGES = [0, 1, 2];

// ------------------------------------------------------------ CONSTRUCTION
/**
 * x, z : centre de la gaine. marquer(mesh) rend un objet cliquable.
 * Renvoie { cabine, portes: {etage: [gauche, droite]}, voyants: {etage: [3 meshes]}, boutons }
 */
export function construireAscenseur(scene, obstacles, marquer, x = 0, z = 0) {
	const portes = {}, voyants = {}, boutons = [];
	const verre = MAT.verre;

	for (const etage of ETAGES) {
		const base = etage * H;
		const hauteur = etage === 2 ? 3.2 : HM; // sur le toit, un petit kiosque vitré
		const g = new THREE.Group();
		g.position.set(x, base, z);
		scene.add(g);

		// montants dorés aux quatre coins + bandeaux haut et bas
		for (const sx of [-1, 1]) for (const sz of [-1, 1]) ajouter(g, new THREE.BoxGeometry(0.12, hauteur, 0.12), MAT.or, sx * DEMI, hauteur / 2, sz * DEMI);
		for (const y of [0.06, hauteur - 0.06]) {
			ajouter(g, new THREE.BoxGeometry(DEMI * 2 + 0.12, 0.12, 0.12), MAT.or, 0, y, -DEMI);
			ajouter(g, new THREE.BoxGeometry(DEMI * 2 + 0.12, 0.12, 0.12), MAT.or, 0, y, DEMI);
			for (const sx of [-1, 1]) ajouter(g, new THREE.BoxGeometry(0.12, 0.12, DEMI * 2), MAT.or, sx * DEMI, y, 0);
		}
		// parois vitrées : derrière, côtés, et autour de la porte (devant = sud, +z)
		const vitres = [
			ajouter(g, new THREE.PlaneGeometry(DEMI * 2, hauteur), verre, 0, hauteur / 2, -DEMI),
			...[-1, 1].map((sx) => {
				const v = ajouter(g, new THREE.PlaneGeometry(DEMI * 2, hauteur), verre, sx * DEMI, hauteur / 2, 0);
				v.rotation.y = Math.PI / 2;
				return v;
			}),
			ajouter(g, new THREE.PlaneGeometry(DEMI * 2, hauteur - H_PORTE - 0.1), verre, 0, (hauteur + H_PORTE + 0.1) / 2, DEMI),
			...[-1, 1].map((sx) => ajouter(g, new THREE.PlaneGeometry(DEMI - PORTE, H_PORTE + 0.1), verre, sx * (PORTE + (DEMI - PORTE) / 2), (H_PORTE + 0.1) / 2, DEMI))
		];
		// encadrement de la porte
		ajouter(g, new THREE.BoxGeometry(PORTE * 2 + 0.2, 0.12, 0.16), MAT.or, 0, H_PORTE + 0.06, DEMI);
		for (const sx of [-1, 1]) ajouter(g, new THREE.BoxGeometry(0.1, H_PORTE, 0.16), MAT.or, sx * (PORTE + 0.05), H_PORTE / 2, DEMI);

		// portes palières coulissantes (laiton brossé avec un hublot)
		portes[etage] = [-1, 1].map((sx) => {
			const p = new THREE.Group();
			ajouter(p, new THREE.BoxGeometry(PORTE, H_PORTE, 0.05), MAT.laiton);
			ajouter(p, new THREE.PlaneGeometry(0.16, 1.1), new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.5 }), -sx * 0.2, 0.25, 0.03);
			p.position.set(sx * PORTE / 2, H_PORTE / 2, DEMI + 0.1);
			g.add(p);
			p.traverse((m) => m.isMesh && marquer(m, etage));
			return p;
		});

		// voyants d'étage au-dessus de la porte (celui de la cabine s'allume)
		ajouter(g, new THREE.BoxGeometry(0.9, 0.26, 0.05), MAT.fonce, 0, H_PORTE + 0.32, DEMI + 0.05);
		voyants[etage] = ETAGES.map((n) => {
			const v = ajouter(g, new THREE.CircleGeometry(0.07, 16), new THREE.MeshStandardMaterial({ map: tex.enseigne(String(n), '#2a1c08', '#ffb347', 64, 64), emissive: '#ffb347', emissiveIntensity: 0.05 }), (n - 1) * 0.26, H_PORTE + 0.32, DEMI + 0.08);
			v.material.emissiveMap = v.material.map;
			return v;
		});

		// bouton d'appel à droite de la porte
		ajouter(g, new THREE.BoxGeometry(0.16, 0.3, 0.04), MAT.laiton, PORTE + 0.32, 1.15, DEMI + 0.04);
		const bouton = ajouter(g, new THREE.SphereGeometry(0.045, 12, 8), new THREE.MeshStandardMaterial({ color: '#fff4d0', emissive: '#ffb347', emissiveIntensity: 0.2 }), PORTE + 0.32, 1.15, DEMI + 0.07);
		marquer(bouton, etage);
		boutons[etage] = bouton;
		vitres.forEach((v) => marquer(v, etage));

		// panneau d'orientation au-dessus
		if (etage < 2) {
			const texte = etage === 0 ? '↑ 1er : 2026–2046 · Toit : observatoire' : '↑ Toit : observatoire · ↓ RDC : 2006–2026';
			const p = ajouter(g, new THREE.PlaneGeometry(2.2, 0.3), new THREE.MeshStandardMaterial({ map: tex.enseigne(texte), emissive: '#ffffff', emissiveIntensity: 0.25 }), 0, 3.4, DEMI + 0.03);
			p.material.emissiveMap = p.material.map;
		} else {
			ajouter(g, new THREE.BoxGeometry(DEMI * 2 + 0.4, 0.2, DEMI * 2 + 0.4), MAT.or, 0, hauteur + 0.1, 0); // toit du kiosque
			ajouter(g, new THREE.SphereGeometry(0.6, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), MAT.verre, 0, hauteur + 0.2, 0);
		}

		// gaine opaque entre deux étages (on ne voit pas l'intérieur des planchers en montant)
		if (etage < 2) {
			const mat = new THREE.MeshStandardMaterial({ color: '#3a3530', roughness: 0.9, side: THREE.DoubleSide });
			const haut = H - HM;
			for (const [px, pz, rot] of [[0, -DEMI + 0.05, 0], [0, DEMI - 0.05, 0], [-DEMI + 0.05, 0, Math.PI / 2], [DEMI - 0.05, 0, Math.PI / 2]]) {
				const m = ajouter(scene, new THREE.PlaneGeometry(DEMI * 2 - 0.1, haut + 0.02), mat, x + px, base + HM + haut / 2, z + pz);
				m.rotation.y = rot;
			}
		}

		obstacles[etage].push({ x1: x - DEMI - 0.1, x2: x + DEMI + 0.1, z1: z - DEMI - 0.1, z2: z + DEMI + 0.25 });
	}

	// ---------------------------------------------------- LA CABINE (une seule, elle se déplace)
	const cabine = new THREE.Group();
	cabine.position.set(x, 0, z);
	scene.add(cabine);
	const L = DEMI - 0.12; // demi-largeur intérieure
	ajouter(cabine, new THREE.BoxGeometry(L * 2, 0.08, L * 2), MAT.marbreNoir, 0, 0.0, 0);
	ajouter(cabine, new THREE.BoxGeometry(L * 2, 0.1, L * 2), MAT.blanc, 0, H_CABINE, 0);
	ajouter(cabine, new THREE.CircleGeometry(0.5, 24), MAT.lampe, 0, H_CABINE - 0.06, 0).rotation.x = Math.PI / 2; // plafonnier
	const lumiere = new THREE.PointLight('#fff1d0', 2.5, 4, 1.5);
	lumiere.position.set(0, H_CABINE - 0.3, 0);
	cabine.add(lumiere);
	// parois : fond en miroir doré, côtés vitrés, montants
	ajouter(cabine, new THREE.PlaneGeometry(L * 2, H_CABINE), new THREE.MeshStandardMaterial({ color: '#cdb57a', metalness: 0.55, roughness: 0.4 }), 0, H_CABINE / 2, -L + 0.02);
	for (const sx of [-1, 1]) {
		const v = ajouter(cabine, new THREE.PlaneGeometry(L * 2, H_CABINE), MAT.verre, sx * L, H_CABINE / 2, 0);
		v.rotation.y = Math.PI / 2;
		for (const sz of [-1, 1]) ajouter(cabine, new THREE.BoxGeometry(0.06, H_CABINE, 0.06), MAT.or, sx * L, H_CABINE / 2, sz * L);
	}
	ajouter(cabine, new THREE.BoxGeometry(L * 1.6, 0.05, 0.05), MAT.or, 0, 0.95, -L + 0.08); // main courante
	// tableau de bord intérieur : 3 boutons d'étage, sur la paroi est, près de la porte
	ajouter(cabine, new THREE.BoxGeometry(0.03, 0.6, 0.24), MAT.laiton, L - 0.02, 1.25, L - 0.3);
	const boutonsCabine = ETAGES.map((n) => {
		const b = ajouter(cabine, new THREE.CircleGeometry(0.045, 16), new THREE.MeshStandardMaterial({ map: tex.enseigne(String(n), '#f4efe2', '#1d232b', 64, 64), emissive: '#ffb347', emissiveIntensity: 0 }), L - 0.04, 1.06 + n * 0.18, L - 0.3);
		b.rotation.y = -Math.PI / 2;
		return b;
	});

	return { cabine, portes, voyants, boutons, boutonsCabine };
}

// ------------------------------------------------------------ ANIMATION
const lisse = (k) => k * k * (3 - 2 * k); // accélère puis freine, comme un vrai ascenseur

/** Petit « ding » synthétisé (aucun fichier son, marche hors ligne) */
function ding() {
	try {
		const audio = (ding.ctx ??= new AudioContext());
		[880, 660].forEach((freq, i) => {
			const osc = audio.createOscillator(), vol = audio.createGain();
			const t = audio.currentTime + i * 0.28;
			osc.frequency.value = freq;
			vol.gain.setValueAtTime(0.0001, t);
			vol.gain.exponentialRampToValueAtTime(0.08, t + 0.02);
			vol.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
			osc.connect(vol).connect(audio.destination);
			osc.start(t);
			osc.stop(t + 1);
		});
	} catch {
		/* pas de son : tant pis */
	}
}

/**
 * Pilote de l'ascenseur. ctx fournit :
 *  asc (résultat de construireAscenseur), joueur, animer(duree, fn) → Promise,
 *  bloquer(oui) (désactive les commandes), hauteurCamera(y | null), rappel(etat)
 */
export function piloterAscenseur(ctx) {
	const { asc, joueur, animer, rappel } = ctx;
	let etageCabine = 0;
	let occupe = false; // une séquence est en cours
	let dedans = false;

	function allumer(n) {
		for (const etage of ETAGES) asc.voyants[etage].forEach((v, i) => (v.material.emissiveIntensity = i === n ? 1.6 : 0.05));
		asc.boutonsCabine.forEach((b, i) => (b.material.emissiveIntensity = i === n ? 0.8 : 0));
	}
	allumer(0);

	function portes(etage, ouvrir) {
		const [g, d] = asc.portes[etage];
		const de = d.position.x, a = ouvrir ? PORTE * 1.45 : PORTE / 2;
		return animer(1, (k) => {
			const x = de + (a - de) * lisse(k);
			d.position.x = x;
			g.position.x = -x;
		});
	}

	async function deplacerCabine(vers, avecVisiteur) {
		if (vers === etageCabine) return;
		const de = etageCabine * H, a = vers * H;
		let affiche = etageCabine;
		await animer(2.4 * Math.abs(vers - etageCabine), (k) => {
			const y = de + (a - de) * lisse(k);
			asc.cabine.position.y = y;
			if (avecVisiteur) ctx.hauteurCamera(y);
			const n = Math.round(y / H);
			if (n !== affiche) {
				affiche = n;
				allumer(n);
				rappel({ etape: 'trajet', etage: n, vers });
			}
		});
		etageCabine = vers;
		allumer(vers);
	}

	/** Le visiteur marche jusqu'à (x, z) en tournant vers « lacet » */
	function marcher(x, z, lacet, duree) {
		const x0 = joueur.x, z0 = joueur.z, l0 = joueur.lacet;
		let dl = lacet - l0;
		dl = Math.atan2(Math.sin(dl), Math.cos(dl)); // le plus court chemin
		return animer(duree, (k) => {
			const e = lisse(k);
			joueur.x = x0 + (x - x0) * e;
			joueur.z = z0 + (z - z0) * e;
			joueur.lacet = l0 + dl * e;
			joueur.tangage *= 0.9;
		});
	}

	return {
		get occupe() { return occupe || dedans; },

		/** Le visiteur a cliqué sur l'ascenseur de son étage */
		async appeler() {
			if (occupe || dedans) return;
			occupe = true;
			ctx.bloquer(true);
			asc.boutons[joueur.etage].material.emissiveIntensity = 1.5; // bouton d'appel allumé
			rappel({ etape: 'appel', etage: joueur.etage });
			await deplacerCabine(joueur.etage, false);
			asc.boutons[joueur.etage].material.emissiveIntensity = 0.2;
			ding();
			await portes(joueur.etage, true);
			// on rejoint le palier (en contournant la gaine si on était derrière), puis on entre
			if (joueur.z < DEMI + 0.6) {
				const cote = Math.sign(joueur.x) || 1;
				await marcher(cote * (DEMI + 1), Math.max(joueur.z, -DEMI - 1), joueur.lacet, 0.6);
				await marcher(cote * (DEMI + 1), DEMI + 1.2, 0, 0.6);
			}
			await marcher(0, DEMI + 1.2, 0, 0.6);
			ctx.hauteurCamera(joueur.etage * H);
			dedans = true;
			await marcher(0, -0.15, 0, 1.1);
			await marcher(0, -0.15, Math.PI, 0.7); // demi-tour, face aux portes
			occupe = false;
			rappel({ etape: 'choix', etage: joueur.etage });
		},

		/** Bouton d'étage choisi dans la cabine (le même étage = on ressort) */
		async choisir(n) {
			if (occupe || !dedans) return;
			occupe = true;
			if (n !== joueur.etage) {
				rappel({ etape: 'fermeture', etage: joueur.etage, vers: n });
				asc.boutonsCabine[n].material.emissiveIntensity = 1.5;
				await portes(joueur.etage, false);
				await deplacerCabine(n, true);
				joueur.etage = n;
				ding();
				rappel({ etape: 'arrivee', etage: n });
				await portes(n, true);
			}
			await marcher(0, DEMI + 1.6, Math.PI, 1.2); // on sort, dos à l'ascenseur
			dedans = false;
			ctx.hauteurCamera(null);
			portes(n, false); // les portes se referment derrière nous
			ctx.bloquer(false);
			occupe = false;
			rappel({ etape: 'fin', etage: n });
		},

		/** Téléportation immédiate (outil de test, visite guidée) */
		placer(n) {
			etageCabine = n;
			asc.cabine.position.y = n * H;
			allumer(n);
		}
	};
}
