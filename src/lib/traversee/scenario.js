// ================================================================
// 🚆 Scénario de la « Traversée sous la Manche » (défi Eurotunnel)
// Une liste d'événements, chacun déclenché à une minute précise du trajet (35 min).
// type possibles :
//   'tunnel'    → entrée dans le tunnel : passe en mode sombre
//   'frontiere' → passage de la frontière : bascule FR ⇄ EN
//   'secousse'  → l'écran tremble (+ vibration du téléphone si possible)
//   'reseau'    → coupure du réseau simulée (mode dégradé)
//   'sortie'    → sortie du tunnel : retour au mode clair, réseau rétabli
//   'info'      → simple message de la mascotte
//   langue      → (facultatif) langue choisie à cet instant ('fr' ou 'en')
//   retour      → (facultatif) textes/langue à utiliser pour le trajet Royaume-Uni → France
// Pour modifier l'histoire : changer cette liste, rien d'autre !
// ================================================================
export const DUREE_MINUTES = 35;

export const scenario = [
	{ minute: 0, type: 'info', langue: 'fr', fr: 'Départ de Coquelles ! Attache ta ceinture… enfin, il n’y en a pas dans le train.', en: 'Leaving Coquelles! Fasten your seatbelt… well, there are none on the train.',
		retour: { langue: 'en', fr: 'Départ de Folkestone ! Le thé est servi… enfin, pas dans ce train.', en: 'Leaving Folkestone! Tea is served… well, not on this train.' } },
	{ minute: 3, type: 'tunnel', fr: 'On entre dans le tunnel. J’allume ma lampe et je passe en mode sombre.', en: 'Entering the tunnel. Turning on my lamp and switching to dark mode.' },
	{ minute: 5, type: 'reseau', fr: 'Plus de réseau sous la mer ! Pas grave : tout le site est dans ma poche.', en: 'No network under the sea! No problem: the whole site is in my pocket.' },
	{ minute: 9, type: 'secousse', fr: 'Oh ! Une petite secousse. Tout va bien, c’est le train.', en: 'Oh! A little shake. All good, it’s just the train.' },
	{ minute: 14, type: 'info', fr: 'Nous sommes à environ 75 m sous le niveau de la mer. D’habitude je vole au-dessus, c’est une première pour une chouette !', en: 'We are about 75 m below sea level. I usually fly above it, a first for an owl!' },
	{ minute: 18, type: 'frontiere', langue: 'en', fr: 'Bienvenue au Royaume-Uni ! Switching to English…', en: 'Welcome to the United Kingdom! Switching to English…',
		retour: { langue: 'fr', fr: 'Bienvenue en France ! On repasse en français…', en: 'Welcome to France! Back to French…' } },
	{ minute: 24, type: 'secousse', fr: 'Encore une secousse ! Tiens bon !', en: 'Another shake! Hold on!' },
	{ minute: 32, type: 'sortie', fr: 'La lumière ! Retour du réseau et du mode clair.', en: 'Light! Network and light mode are back.' },
	{ minute: 35, type: 'info', fr: 'Arrivée à Folkestone. Merci d’avoir voyagé avec Minerve !', en: 'Arrival in Folkestone. Thanks for travelling with Minerve!',
		retour: { fr: 'Arrivée à Coquelles. Merci d’avoir voyagé avec Minerve !', en: 'Arrival in Coquelles. Thanks for travelling with Minerve!' } }
];

/** Le scénario dans un sens : 'fr-uk' (Coquelles → Folkestone) ou 'uk-fr' (Folkestone → Coquelles) */
export function scenarioPour(sens) {
	return scenario.map(({ retour, ...ev }) => (sens === 'uk-fr' && retour ? { ...ev, ...retour } : ev));
}

/** Petit quiz familial, 100 % hors ligne */
export const quiz = [
	{
		fr: 'Quelle est la longueur du tunnel sous la Manche ?',
		en: 'How long is the Channel Tunnel?',
		choix: ['5 km', '50 km', '500 km'],
		bonne: 1
	},
	{
		fr: 'En quelle année a-t-il été inauguré ?',
		en: 'In which year was it opened?',
		choix: ['1954', '1994', '2014'],
		bonne: 1
	},
	{
		fr: 'Combien de temps dure la traversée en navette ?',
		en: 'How long does the shuttle crossing take?',
		choix: ['35 min', '2 h', '10 min'],
		bonne: 0
	}
];
