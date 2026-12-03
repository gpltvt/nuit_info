// ================================================================
// 🦉 Cerveau de la mascotte « Minerve », la chouette guide du musée
// (la chouette est l’oiseau de la sagesse : parfait pour une guide).
// C'est le FIL ROUGE du projet : n'importe quel module peut la faire parler :
//
//   import { dire } from '#lib/mascotte/mascotte.svelte.js';
//   dire('Bravo !', 'joie');
//
// Défi CESI : elle est contextuelle (un conseil par page + réactions aux
// événements), utile (indices, aide), et on peut la faire taire (bouton « Chut »,
// touche Échap, réglage mémorisé).
// ================================================================
import { reglages } from '#lib/etat.svelte.js';
import { tr } from '#lib/i18n.js';

/** Ce que la mascotte affiche en ce moment */
export const mascotte = $state({
	message: '',
	humeur: 'neutre', // 'neutre' | 'joie' | 'inquiete' | 'surprise' | 'detective'
	visible: false
});

let minuteur;

/**
 * Fait parler la mascotte.
 * @param {string} message   le texte à dire
 * @param {string} humeur    son expression
 * @param {number} duree     ms avant de fermer la bulle (0 = reste ouverte)
 */
export function dire(message, humeur = 'neutre', duree = 8000) {
	mascotte.humeur = humeur;
	if (reglages.mascotteMuette) return; // muette : elle change juste de tête
	mascotte.message = message;
	mascotte.visible = true;
	clearTimeout(minuteur);
	if (duree > 0) minuteur = setTimeout(taire, duree);
}

/** Ferme la bulle (sans rendre la mascotte muette pour de bon) */
export function taire() {
	mascotte.visible = false;
}

/** Conseils contextuels : un par page. À ADAPTER AU SUJET NATIONAL ! */
export function conseilPourPage(chemin) {
	const conseils = {
		'/': tr(
			'Hou hou ! Je suis Minerve, chouette guide venue de 2046. J’ai volé à travers le temps pour sauver nos souvenirs. Clique sur moi pour un conseil.',
			'Hoo hoo! I’m Minerve, an owl guide from 2046. I flew through time to save our memories. Click me for a tip.'
		),
		'/musee': '', // dans le musée, c'est la salle visitée qui choisit le conseil (voir musee/+page.svelte)
		'/visite': tr(
			'Même musée, version texte. Le bouton « Écouter » lit chaque cartel à voix haute.',
			'Same museum, text version. The “Listen” button reads each label aloud.'
		),
		'/escape': tr(
			'Une énigme te résiste ? Clique sur moi pour obtenir un indice.',
			'Stuck on a puzzle? Click me for a hint.'
		),
		'/traversee': tr(
			'On part pour 35 minutes sous la mer. Même sans réseau, tout fonctionne !',
			'We’re off for 35 minutes under the sea. Even without network, everything works!'
		),
		'/detective': tr(
			'Attention, l’inspecteur est méfiant. Réponds naturellement… si tu es humain.',
			'Careful, the inspector is suspicious. Answer naturally… if you are human.'
		),
		'/confidentialite': tr(
			'Résumé : pas de cookie, pas de pisteur, pas de données perso. Voilà.',
			'Summary: no cookie, no tracker, no personal data. That’s it.'
		)
	};
	return conseils[chemin] ?? tr('Je suis là si besoin !', 'I’m here if you need me!');
}

/**
 * Indice « à la demande » : une page peut fournir sa propre fonction d'indice
 * (ex. l'escape game). Sinon on répète le conseil de la page.
 */
export const aide = $state({ fournisseur: null });
