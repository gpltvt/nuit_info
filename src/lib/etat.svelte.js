// ================================================================
// État global de l'application (partagé par toutes les pages).
// Avec Svelte 5, un objet $state est « réactif » : quand on le modifie,
// l'interface se met à jour toute seule.
//
// Les réglages sont gardés dans le localStorage du navigateur.
// RGPD / art. 82 : c'est un stockage « strictement nécessaire » à un service
// demandé par l'utilisateur (ses préférences), donc pas besoin de consentement.
// ================================================================
import { browser } from '$app/env';

const CLE = 'reglages';

/** Valeurs par défaut */
const defaut = {
	theme: 'clair', // 'clair' | 'sombre'
	langue: 'fr', // 'fr' | 'en'
	mascotteMuette: false, // true = la mascotte se tait
	mascotteReduite: false, // true = la mascotte est repliée en petit bouton
	mascotteNiveau: 'normale' // 'discrete' | 'normale' | 'bavarde' | 'clippy' (voir mascotte.svelte.js)
};

function charger() {
	if (!browser) return { ...defaut };
	try {
		const enregistre = JSON.parse(localStorage.getItem(CLE) || '{}');
		// Si rien n'est enregistré, on suit le thème du système
		if (!enregistre.theme && matchMedia('(prefers-color-scheme: dark)').matches) {
			enregistre.theme = 'sombre';
		}
		return { ...defaut, ...enregistre };
	} catch {
		return { ...defaut };
	}
}

export const reglages = $state(charger());

/** Sauvegarde les réglages et les applique à la page (<html data-theme lang>) */
export function appliquerReglages() {
	if (!browser) return;
	document.documentElement.dataset.theme = reglages.theme;
	document.documentElement.lang = reglages.langue;
	try {
		localStorage.setItem(CLE, JSON.stringify(reglages));
	} catch {
		/* navigation privée : tant pis, ça marche quand même sans sauvegarde */
	}
}

/** État de la connexion réseau (mis à jour dans +layout.svelte) */
export const reseau = $state({ enLigne: true });
