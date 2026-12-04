// ================================================================
// 🦉 Cerveau de la mascotte « Minerve », la chouette guide du musée
// (la chouette est l’oiseau de la sagesse : parfait pour une guide).
// C'est le FIL ROUGE du projet : n'importe quel module peut la faire parler :
//
//   import { dire } from '#lib/mascotte/mascotte.svelte.js';
//   dire('Bravo !', 'joie');
//
// Défi CESI : elle est contextuelle (un conseil par page, réactions aux réussites,
// erreurs, coupures réseau et à l'inactivité), utile (indices, aide), et l'utilisateur
// garde le contrôle : la faire taire, la réduire, régler sa présence avec le curseur
// « discrète ↔ bavarde » (et un « mode Clippy » volontairement insistant), choix mémorisés.
// ================================================================
import { reglages } from '#lib/etat.svelte.js';
import { tr } from '#lib/i18n.js';

/** Ce que la mascotte affiche en ce moment */
export const mascotte = $state({
	message: '',
	humeur: 'neutre', // 'neutre' | 'joie' | 'inquiete' | 'surprise' | 'detective'
	visible: false
});

/**
 * Niveaux de présence (curseur « discrète ↔ bavarde »), du plus sobre au plus insistant.
 * - types : ce qu'elle a le droit de dire à ce niveau
 *     aide      = réponse à un clic sur elle (toujours)
 *     alerte    = erreur, blocage, réseau coupé, événement de la traversée (toujours)
 *     reaction  = réussite d'une action
 *     conseil   = conseil spontané en arrivant sur une page ou dans une salle
 *     bavardage = relance quand on ne fait plus rien
 * - inactivite : secondes sans geste avant une relance (0 = jamais)
 * - duree : multiplie le temps d'affichage des bulles (0 = la bulle reste ouverte)
 */
export const NIVEAUX = {
	discrete: { types: ['aide', 'alerte'], inactivite: 0, duree: 0.6 },
	normale: { types: ['aide', 'alerte', 'reaction', 'conseil'], inactivite: 0, duree: 1 },
	bavarde: { types: ['aide', 'alerte', 'reaction', 'conseil', 'bavardage'], inactivite: 45, duree: 1.4 },
	clippy: { types: ['aide', 'alerte', 'reaction', 'conseil', 'bavardage'], inactivite: 12, duree: 0 }
};
export const ORDRE_NIVEAUX = ['discrete', 'normale', 'bavarde', 'clippy'];
export const niveau = () => NIVEAUX[reglages.mascotteNiveau] ?? NIVEAUX.normale;

let minuteur;

/**
 * Fait parler la mascotte.
 * @param {string} message   le texte à dire
 * @param {string} humeur    son expression
 * @param {number} duree     ms avant de fermer la bulle (0 = reste ouverte)
 * @param {string} type      'aide' | 'alerte' | 'reaction' | 'conseil' | 'bavardage' (voir NIVEAUX)
 */
export function dire(message, humeur = 'neutre', duree = 8000, type = 'reaction') {
	mascotte.humeur = humeur;
	// muette ou réduite : elle change juste de tête (sauf si on l'a appelée soi-même)
	if ((reglages.mascotteMuette || reglages.mascotteReduite) && type !== 'aide') return;
	const n = niveau();
	if (!n.types.includes(type)) return; // pas à ce niveau de présence
	mascotte.message = message;
	mascotte.visible = true;
	clearTimeout(minuteur);
	const d = type === 'aide' ? duree : duree * n.duree;
	if (d > 0) minuteur = setTimeout(taire, d);
}

/** Relance après une période d'inactivité (niveaux « bavarde » et « Clippy ») */
export function relanceInactivite(chemin) {
	if (reglages.mascotteNiveau === 'clippy') {
		const blagues = [
			tr('On dirait que vous visitez un musée. Voulez-vous de l’aide pour visiter un musée ?', 'It looks like you’re visiting a museum. Would you like help visiting a museum?'),
			tr('Vous êtes toujours là ? Je peux vous lire tous les cartels. TOUS.', 'Still there? I can read you every single label. ALL of them.'),
			tr('Astuce n° 47 : vous pouvez me remettre en mode discret avec le curseur ⚙️. Mais pourquoi feriez-vous ça ?', 'Tip #47: you can set me back to discreet with the ⚙️ slider. But why would you?')
		];
		return blagues[Math.floor(Math.random() * blagues.length)];
	}
	const relances = {
		'/escape': tr('Tu bloques ? Clique sur moi : j’ai un indice pour cette énigme.', 'Stuck? Click me: I have a hint for this puzzle.'),
		'/musee': tr('Perdu·e ? Flèches ou ZQSD pour marcher, clic sur un tableau pour le lire. La « Visite accessible » propose le même musée en texte.', 'Lost? Arrow keys or WASD to walk, click a painting to read it. The “Accessible tour” offers the same museum as text.'),
		'/detective': tr('Pas d’inspiration ? Réponds comme tu parlerais à un ami, c’est le plus humain.', 'No ideas? Answer like you would talk to a friend, that’s the most human.'),
		'/traversee': tr('Pendant la traversée, le quiz marche même sans réseau.', 'During the crossing, the quiz works even offline.')
	};
	return relances[chemin] ?? tr('Toujours là ? La touche Tab permet de tout parcourir au clavier.', 'Still there? The Tab key lets you browse everything with the keyboard.');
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
