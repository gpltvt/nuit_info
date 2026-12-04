// ================================================================
// Mesure d'audience « maison », SANS cookie et SANS donnée personnelle.
// On envoie seulement : la page vue. Pas d'IP stockée, pas d'identifiant,
// pas de navigateur, pas de suivi d'une page à l'autre.
// → Conforme aux conditions d'exemption de consentement de la CNIL
//   (finalité strictement statistique, données anonymes, pas de recoupement,
//   conservation limitée à 13 mois, possibilité de s'y opposer).
// Les statistiques sont publiques sur /stats (transparence).
// ================================================================
import { browser, dev } from '$app/env';

// Clé du localStorage qui retient le refus (« ne pas me compter »).
// Stockage strictement nécessaire : il sert justement à respecter votre choix.
const CLE_REFUS = 'audience';

/** true si le navigateur envoie « Do Not Track » ou « Global Privacy Control » */
export function signalNavigateur() {
	return browser && (navigator.doNotTrack === '1' || !!navigator.globalPrivacyControl);
}

/** true si la personne a cliqué sur « ne pas me compter » */
export function audienceRefusee() {
	if (!browser) return false;
	try {
		return localStorage.getItem(CLE_REFUS) === 'refus';
	} catch {
		return false;
	}
}

/** Enregistre (true) ou annule (false) l'opposition à la mesure d'audience */
export function refuserAudience(refus) {
	try {
		if (refus) localStorage.setItem(CLE_REFUS, 'refus');
		else localStorage.removeItem(CLE_REFUS); // on efface la clé : rien ne reste sur l'appareil
	} catch {
		/* navigation privée : le refus ne peut pas être retenu */
	}
}

export function compterVisite(chemin) {
	if (!browser || dev) return; // pas de comptage pendant le développement
	// On respecte le signal « ne pas me suivre » du navigateur, même si ce n'est pas obligatoire,
	// et bien sûr le bouton « ne pas me compter » de la page de confidentialité
	if (signalNavigateur() || audienceRefusee()) return;
	if (!navigator.onLine) return; // hors ligne : on ne compte pas, tant pis
	const donnees = JSON.stringify({ page: chemin });
	// sendBeacon : envoi léger qui ne ralentit pas la navigation
	navigator.sendBeacon?.('/api/visite', new Blob([donnees], { type: 'application/json' }));
}
