// ================================================================
// 🕵️ Moteur de l'inspecteur (défi DELIWRAPP)
// Version « à base de règles » : marche hors ligne, sans IA, et chaque
// soupçon est EXPLICABLE (on sait quelle règle l'a déclenché → verdict argumenté).
//
// Indices observés pour chaque réponse :
//  - le CONTENU : formules typiques des IA, ponctuation trop parfaite, longueur…
//  - le COMPORTEMENT : texte collé, vitesse de frappe, corrections (retour arrière)…
// Chaque règle ajoute (ou retire) des points de soupçon.
// ================================================================

/** Les questions de l'inspecteur (6 → entre 5 et 8 comme demandé) */
export const questions = [
	{ fr: 'Commençons. Qu’as-tu mangé ce soir ? Sois précis·e.', en: 'Let’s start. What did you eat tonight? Be specific.' },
	{ fr: 'Décris l’odeur d’une salle après 6 heures de Nuit de l’Info.', en: 'Describe the smell of a room after 6 hours of Nuit de l’Info.' },
	{ fr: 'Vite ! Combien font 17 × 23 ?', en: 'Quick! What is 17 × 23?' },
	{ fr: 'Raconte une bêtise que tu as faite enfant.', en: 'Tell me about something silly you did as a child.' },
	{ fr: 'Invente un mot qui n’existe pas et donne sa définition.', en: 'Invent a word that doesn’t exist and define it.' },
	{ fr: 'Dernière question : qu’est-ce qui t’agace le plus en ce moment ?', en: 'Last question: what annoys you the most right now?' }
];

// Formules qui sentent le robot à plein nez
const FORMULES_IA = [
	'en tant qu', 'as an ai', 'il est important de', 'it is important to', 'en résumé', 'in summary',
	'n’hésitez pas', "n'hésitez pas", 'feel free', 'je suis un modèle', 'language model', 'certainement !',
	'bien sûr !', 'of course!', 'voici', 'here is', 'en conclusion', 'delve', 'plonger dans'
];

/**
 * 🔎 Relances d'enquête : quand une réponse est suspecte, l'inspecteur creuse
 * avec une question ciblée sur l'indice qui l'a alerté (2 relances au plus par interrogatoire).
 */
export const RELANCES = {
	colle: { fr: 'Tu as collé ta réponse. Redis-la avec tes propres doigts, en cinq mots maximum.', en: 'You pasted your answer. Say it again with your own fingers, five words max.' },
	vitesse: { fr: 'Tu tapes bien vite… Écris-moi le mot « chouette » à l’envers, sans tricher.', en: 'You type very fast… Write the word “owl” backwards, no cheating.' },
	formule: { fr: 'On dirait une brochure. Redis-moi ça comme à un pote, sans formule toute faite.', en: 'Sounds like a brochure. Tell me again like you would to a mate, no stock phrases.' },
	tiret: { fr: 'Ce tiret « — », il est où sur ton clavier ? Explique-moi comment tu l’as tapé.', en: 'That dash “—”, where is it on your keyboard? Tell me how you typed it.' },
	long: { fr: 'Trop long pour être honnête. Résume ta réponse en trois mots.', en: 'Too long to be honest. Sum up your answer in three words.' },
	calcul: { fr: 'Rapide… Alors sans calculatrice : 391 divisé par 17 ? Prends ton temps, je regarde.', en: 'Quick… So, no calculator: 391 divided by 17? Take your time, I’m watching.' }
};
export const MAX_RELANCES = 2;

/**
 * Choisit la relance à poser après une analyse (ou null) : l'indice le plus suspect
 * qui a une relance et qu'on n'a pas encore creusé.
 * @param {{remarques:any[]}} analyse
 * @param {Set<string>} dejaPosees
 */
export function choisirRelance(analyse, dejaPosees) {
	if (dejaPosees.size >= MAX_RELANCES) return null;
	const piste = [...analyse.remarques]
		.filter((r) => r.points >= 10 && RELANCES[r.regle] && !dejaPosees.has(r.regle))
		.sort((a, b) => b.points - a.points)[0];
	return piste ? { regle: piste.regle, ...RELANCES[piste.regle] } : null;
}

/**
 * Vérifie la réponse à une relance : a-t-on fait ce que l'inspecteur demandait ?
 * Renvoie une remarque de plus (avec ses points) ou null.
 */
export function verifierRelance(regle, texte, mesures) {
	const mots = texte.trim().split(/\s+/).filter(Boolean).length;
	const bas = texte.toLowerCase();
	const r = (points, fr, en) => ({ fr, en, points, regle: 'relance-' + regle });
	switch (regle) {
		case 'colle':
			return mesures.colle
				? r(15, 'Je t’ai demandé de TAPER… et tu recolles. Circonstance aggravante.', 'I asked you to TYPE… and you paste again. Aggravating circumstance.')
				: mots <= 5 ? r(-10, 'Tapé à la main, et court. D’accord, je retire une partie de mes soupçons.', 'Typed by hand, and short. Fine, I take back some of my suspicion.') : null;
		case 'vitesse':
			return /ettuohc|lwo/.test(bas)
				? (mesures.retours > 0 ? r(-10, 'Tu as hésité en l’écrivant à l’envers. Très humain.', 'You hesitated writing it backwards. Very human.') : r(5, 'À l’envers du premier coup, sans hésiter ? Hmm.', 'Backwards on the first try, no hesitation? Hmm.'))
				: r(-5, 'Raté, ce n’est pas à l’envers. Les machines, elles, y arrivent.', 'Wrong, that’s not backwards. Machines get that right.');
		case 'long':
			return mots <= 3 ? r(-5, 'Trois mots. Tu sais donc faire court.', 'Three words. So you can keep it short.') : r(10, `${mots} mots au lieu de trois… tu ne sais pas t’arrêter.`, `${mots} words instead of three… you can’t stop yourself.`);
		case 'calcul':
			return /\b23\b/.test(texte)
				? (mesures.dureeMs < 4000 ? r(15, 'Encore juste, encore instantané. Je n’y crois plus.', 'Right again, instant again. I don’t buy it anymore.') : r(-5, 'Juste, mais tu as pris ton temps. Ça me rassure.', 'Right, but you took your time. That reassures me.'))
				: r(-10, 'Faux. Une calculatrice ne se trompe pas, toi si : bon signe.', 'Wrong. A calculator wouldn’t miss, you did: good sign.');
		default:
			return null;
	}
}

/**
 * Analyse UNE réponse.
 * @param {string} texte    la réponse
 * @param {object} mesures  { dureeMs, frappes, retours, colle } mesurées pendant la saisie
 * @param {number} numero   index de la question (certaines règles sont spécifiques ; -1 = relance)
 * @returns {{ points: number, remarques: {fr: string, en: string}[] }}
 */
export function analyserReponse(texte, mesures, numero) {
	let points = 0;
	const remarques = [];
	const bas = texte.toLowerCase();
	const ajoute = (p, fr, en, regle = '') => {
		points += p;
		remarques.push({ fr, en, points: p, regle });
	};

	// --- Comportement ---
	if (mesures.colle) ajoute(30, 'Tu as COLLÉ ta réponse. Les humains tapent, eux.', 'You PASTED your answer. Humans type.', 'colle');
	const vitesse = texte.length / Math.max(1, mesures.dureeMs / 1000); // caractères par seconde
	if (!mesures.colle && vitesse > 12 && texte.length > 30) ajoute(20, `${Math.round(vitesse)} caractères par seconde ? Même un pianiste n’y arrive pas.`, `${Math.round(vitesse)} characters per second? Not even a pianist can do that.`, 'vitesse');
	if (mesures.retours >= 2) ajoute(-10, 'Tu t’es corrigé·e plusieurs fois. Très… humain.', 'You corrected yourself several times. Very… human.');

	// --- Contenu ---
	if (FORMULES_IA.some((f) => bas.includes(f))) ajoute(25, 'Cette formule sent le robot de conversation à plein nez.', 'That phrase smells like a chatbot.', 'formule');
	if (texte.includes('—')) ajoute(10, 'Un tiret cadratin « — » ? Personne ne sait le taper au clavier.', 'An em dash “—”? Nobody knows how to type that.', 'tiret');
	if (texte.length > 280) ajoute(15, 'Une dissertation pour une question simple… suspect.', 'An essay for a simple question… suspicious.', 'long');
	if (texte.length > 0 && texte.length < 4) ajoute(-5, 'Réponse paresseuse. Typiquement humain.', 'Lazy answer. Typically human.');
	if (/[\u{1F300}-\u{1FAFF}]/u.test(texte)) ajoute(-5, 'Des émojis… tu cherches à m’attendrir ?', 'Emojis… trying to soften me up?');
	if (/\b(mdr|lol|ptdr|jsp|bcp|tkt|wsh|xd)\b/i.test(texte)) ajoute(-10, 'Du langage SMS. Aucune IA n’oserait.', 'Text speak. No AI would dare.');
	if (/^[A-ZÀ-Ý].*[.!?]$/s.test(texte.trim()) && texte.length > 60 && !/\s{2,}/.test(texte)) ajoute(5, 'Majuscule, point final, aucune faute de frappe… trop propre.', 'Capital letter, full stop, no typo… too clean.', 'propre');

	// --- Règle propre à la question de calcul ---
	if (numero === 2) {
		const juste = /\b391\b/.test(texte);
		if (juste && mesures.dureeMs < 4000) ajoute(20, '391 en moins de 4 secondes ? Calculatrice ambulante.', '391 in under 4 seconds? Walking calculator.', 'calcul');
		else if (!juste) ajoute(-10, 'Faux ! Une IA aurait su. Bon point pour toi.', 'Wrong! An AI would have known. Good point for you.');
	}

	return { points, remarques };
}

/**
 * Verdict final à partir de toutes les analyses.
 * L'inspecteur reconnaît ses incertitudes : il donne un degré de certitude,
 * les indices qui le font hésiter, et les limites de sa méthode.
 * @param {{points:number, remarques:any[]}[]} analyses
 */
export function verdict(analyses) {
	const total = analyses.reduce((s, a) => s + a.points, 0);
	let conclusion;
	if (total >= 50) conclusion = { fr: 'VERDICT : tu es une IA. Rends-toi, tes circuits t’ont trahi·e.', en: 'VERDICT: you are an AI. Surrender, your circuits gave you away.', niveau: 'ia' };
	else if (total >= 20) conclusion = { fr: 'VERDICT : cas douteux. Peut-être un humain très organisé… ou une IA très maladroite.', en: 'VERDICT: doubtful. Maybe a very organised human… or a very clumsy AI.', niveau: 'doute' };
	else conclusion = { fr: 'VERDICT : humain confirmé. Imparfait, lent, attachant. Tu peux partir.', en: 'VERDICT: confirmed human. Imperfect, slow, endearing. You may go.', niveau: 'humain' };

	const toutes = analyses.flatMap((a) => a.remarques);
	const memeRegle = (x, r) => x.fr.replace(/\d+/g, '') === r.fr.replace(/\d+/g, '');
	/** Les n remarques les plus fortes dans un sens (+1 = soupçon, -1 = humanité), une par règle */
	const plusFortes = (sens, n) =>
		toutes
			.filter((r) => r.points * sens > 0)
			.sort((a, b) => (b.points - a.points) * sens)
			.filter((r, i, liste) => liste.findIndex((x) => memeRegle(x, r)) === i) // pas deux fois la même pièce (même règle)
			.slice(0, n);

	// Les 3 arguments les plus marquants DANS LE SENS du verdict…
	const sens = conclusion.niveau === 'humain' ? -1 : 1;
	const arguments_ = plusFortes(sens, 3);
	// … et ce qui le fait hésiter (indices dans l'autre sens). En cas douteux : les deux camps.
	const hesitations = conclusion.niveau === 'doute' ? plusFortes(-1, 2) : plusFortes(-sens, 2);

	// Degré de certitude (en %) : plus le score est loin des seuils, plus il est sûr de lui.
	// Plafonné à 90 % : des règles simples ne prouvent jamais rien à 100 %.
	const distance = conclusion.niveau === 'ia' ? total - 50 : conclusion.niveau === 'humain' ? 20 - total : Math.min(total - 20, 50 - total);
	let certitude = Math.round(Math.min(90, (conclusion.niveau === 'doute' ? 35 : 60) + distance * 1.2));
	const peuDIndices = toutes.length < 3;
	if (peuDIndices) certitude = Math.min(certitude, 55); // trop peu d'indices : il le dit
	certitude -= hesitations.length * 5;

	const limites = {
		fr: [
			peuDIndices ? 'J’ai relevé très peu d’indices : ce verdict tient à un fil.' : '',
			'Mes règles ne lisent pas dans les pensées : un humain peut coller un texte, et une IA bien réglée peut faire des fautes exprès.'
		].filter(Boolean).join(' '),
		en: [
			peuDIndices ? 'I found very few clues: this verdict hangs by a thread.' : '',
			'My rules can’t read minds: a human can paste a text, and a well-tuned AI can make typos on purpose.'
		].filter(Boolean).join(' ')
	};

	return { total, conclusion, arguments: arguments_, hesitations, certitude: Math.max(20, certitude), limites };
}

/**
 * 🔌 Emplacement pour une IA (OPTIONNEL).
 * Pour brancher un modèle de langage : créer une route serveur /api/detective
 * qui appelle l'API choisie, puis l'appeler ici avec fetch().
 * ⚠️ Mettre à jour la politique de confidentialité (les réponses quitteraient l'appareil).
 * Tant que cette fonction renvoie null, l'inspecteur utilise les règles ci-dessus.
 */
export async function demanderIA(/* historique */) {
	return null;
}
