// ================================================================
// Traductions FR / EN — volontairement ultra simple :
//   t('nav.accueil')  →  « Accueil » ou « Home » selon la langue choisie.
// Pour ajouter un texte : ajouter la même clé dans fr ET en.
// ================================================================
import { reglages } from '#lib/etat.svelte.js';

const textes = {
	fr: {
		'site.titre': 'Musée des réussites',
		'nav.accueil': 'Accueil',
		'nav.musee': 'Musée 3D',
		'nav.visite': 'Visite accessible',
		'nav.escape': 'Cyber Escape Challenge',
		'nav.traversee': 'Traversée',
		'nav.detective': 'Détective',
		'reglage.sombre': 'Mode sombre',
		'reglage.clair': 'Mode clair',
		'reglage.langue': 'English',
		'reseau.horsligne': 'Hors ligne : le site continue de fonctionner 🚇',
		'pied.mentions': 'Mentions légales',
		'pied.confidentialite': 'Confidentialité',
		'pied.stats': 'Statistiques publiques',
		'partage.titre': 'Partager',
		'partage.copier': 'Copier le lien',
		'partage.copie': 'Lien copié !',
		'mascotte.chut': 'Chut !',
		'mascotte.parle': 'Réveiller la mascotte',
		'mascotte.fermer': 'Fermer la bulle'
	},
	en: {
		'site.titre': 'Museum of Achievements',
		'nav.accueil': 'Home',
		'nav.musee': '3D museum',
		'nav.visite': 'Accessible tour',
		'nav.escape': 'Cyber Escape Challenge',
		'nav.traversee': 'Crossing',
		'nav.detective': 'Detective',
		'reglage.sombre': 'Dark mode',
		'reglage.clair': 'Light mode',
		'reglage.langue': 'Français',
		'reseau.horsligne': 'Offline: the site keeps working 🚇',
		'pied.mentions': 'Legal notice',
		'pied.confidentialite': 'Privacy',
		'pied.stats': 'Public statistics',
		'partage.titre': 'Share',
		'partage.copier': 'Copy link',
		'partage.copie': 'Link copied!',
		'mascotte.chut': 'Hush!',
		'mascotte.parle': 'Wake the mascot up',
		'mascotte.fermer': 'Close bubble'
	}
};

/** Renvoie le texte dans la langue courante (ou la clé si elle manque, pour la repérer vite) */
export function t(cle) {
	return textes[reglages.langue]?.[cle] ?? textes.fr[cle] ?? cle;
}

/** Choisit entre deux textes : tr('Bonjour', 'Hello'). Pratique pour les textes longs. */
export function tr(fr, en) {
	return reglages.langue === 'en' ? en : fr;
}
