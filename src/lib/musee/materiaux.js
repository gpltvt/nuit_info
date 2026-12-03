// ================================================================
// 🧱 Matériaux partagés et petits outils de construction 3D.
// Un matériau créé une seule fois et réutilisé partout = plus rapide.
// Utilisé par construction.js (bâtiment), decor.js (détails) et jardin.js.
// ================================================================
import * as THREE from 'three';
import * as tex from './textures.js';
import { TAILLE_CASE as S } from './plan.js';

export const MAT = {};

/** À appeler une fois avant de construire (les textures ont besoin du navigateur) */
export function creerMateriaux() {
	const std = (options) => new THREE.MeshStandardMaterial(options);
	Object.assign(MAT, {
		or: std({ color: '#c9a227', metalness: 0.85, roughness: 0.3 }),
		laiton: std({ color: '#b08d3c', metalness: 0.7, roughness: 0.4 }),
		pierre: std({ map: tex.pierre([4, 4]), roughness: 0.9 }),
		pierreLisse: std({ color: '#ddd3bd', roughness: 0.8 }),
		marbreBlanc: std({ map: tex.marbre([1, 1]), roughness: 0.25 }),
		marbreNoir: std({ map: tex.marbre([1, 1], '#2b2b30'), roughness: 0.2 }),
		verre: std({ color: '#bfe3ff', transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide }),
		blanc: std({ color: '#f3efe6', roughness: 0.6 }),
		plafond: std({ map: tex.plafond([S / 3.5, S / 3.5]), roughness: 0.8 }),
		haie: std({ color: '#2d5a27', roughness: 0.95 }),
		feuillage: std({ color: '#3d7a35', roughness: 0.9 }),
		fonce: std({ color: '#1b1b1b', roughness: 0.6, metalness: 0.4 }),
		bois: std({ color: '#6b4428', roughness: 0.7 }),
		boisClair: std({ color: '#a8784a', roughness: 0.7 }),
		velours: std({ color: '#7a1f2b', roughness: 0.95 }),
		terre: std({ color: '#3b2a1e', roughness: 1 }),
		eau: std({ color: '#4a7fa8', metalness: 0.6, roughness: 0.1 }),
		jetEau: std({ color: '#dff2ff', transparent: true, opacity: 0.55, emissive: '#9fd6ff', emissiveIntensity: 0.5, depthWrite: false }),
		lampe: std({ color: '#fff1c1', emissive: '#ffd98a', emissiveIntensity: 2 }),
		vertSortie: std({ color: '#1f9d55', emissive: '#1f9d55', emissiveIntensity: 1.2 }),
		sols: {
			parquet: std({ map: tex.parquet([S / 4, S / 4]), roughness: 0.35 }),
			damier: std({ map: tex.damier([S / 3, S / 3]), roughness: 0.2 }),
			marbre: std({ map: tex.marbre([S / 5, S / 5]), roughness: 0.2 })
		}
	});
}

/** Raccourci : crée un mesh, le place, l'ajoute au groupe (ou à la scène) */
export function ajouter(groupe, geometrie, materiau, x = 0, y = 0, z = 0) {
	const m = new THREE.Mesh(geometrie, materiau);
	m.position.set(x, y, z);
	groupe.add(m);
	return m;
}

/** Rectangle d'obstacle carré autour d'un point (pour les collisions) */
export const carre = (x, z, demi) => ({ x1: x - demi, x2: x + demi, z1: z - demi, z2: z + demi });
