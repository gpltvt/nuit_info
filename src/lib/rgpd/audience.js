// ================================================================
// Mesure d'audience « maison », SANS cookie et SANS donnée personnelle.
// On envoie seulement : la page vue. Pas d'IP stockée, pas d'identifiant,
// pas de navigateur, pas de suivi d'une page à l'autre.
// → Conforme aux conditions d'exemption de consentement de la CNIL
//   (finalité strictement statistique, données anonymes, pas de recoupement).
// Les statistiques sont publiques sur /stats (transparence).
// ================================================================
import { browser, dev } from '$app/env';

export function compterVisite(chemin) {
	if (!browser || dev) return; // pas de comptage pendant le développement
	// On respecte le signal « ne pas me suivre » du navigateur, même si ce n'est pas obligatoire
	if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
	if (!navigator.onLine) return; // hors ligne : on ne compte pas, tant pis
	const donnees = JSON.stringify({ page: chemin });
	// sendBeacon : envoi léger qui ne ralentit pas la navigation
	navigator.sendBeacon?.('/api/visite', new Blob([donnees], { type: 'application/json' }));
}
