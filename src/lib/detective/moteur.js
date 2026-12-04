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
 * Analyse UNE réponse.
 * @param {string} texte    la réponse
 * @param {object} mesures  { dureeMs, frappes, retours, colle } mesurées pendant la saisie
 * @param {number} numero   index de la question (certaines règles sont spécifiques)
 * @returns {{ points: number, remarques: {fr: string, en: string}[] }}
 */
export function analyserReponse(texte, mesures, numero) {
	let points = 0;
	const remarques = [];
	const bas = texte.toLowerCase();
	const ajoute = (p, fr, en) => {
		points += p;
		remarques.push({ fr, en, points: p });
	};

	// --- Comportement ---
	if (mesures.colle) ajoute(30, 'Tu as COLLÉ ta réponse. Les humains tapent, eux.', 'You PASTED your answer. Humans type.');
	const vitesse = texte.length / Math.max(1, mesures.dureeMs / 1000); // caractères par seconde
	if (!mesures.colle && vitesse > 12 && texte.length > 30) ajoute(20, `${Math.round(vitesse)} caractères par seconde ? Même un pianiste n’y arrive pas.`, `${Math.round(vitesse)} characters per second? Not even a pianist can do that.`);
	if (mesures.retours >= 2) ajoute(-10, 'Tu t’es corrigé·e plusieurs fois. Très… humain.', 'You corrected yourself several times. Very… human.');

	// --- Contenu ---
	if (FORMULES_IA.some((f) => bas.includes(f))) ajoute(25, 'Cette formule sent le robot de conversation à plein nez.', 'That phrase smells like a chatbot.');
	if (texte.includes('—')) ajoute(10, 'Un tiret cadratin « — » ? Personne ne sait le taper au clavier.', 'An em dash “—”? Nobody knows how to type that.');
	if (texte.length > 280) ajoute(15, 'Une dissertation pour une question simple… suspect.', 'An essay for a simple question… suspicious.');
	if (texte.length > 0 && texte.length < 4) ajoute(-5, 'Réponse paresseuse. Typiquement humain.', 'Lazy answer. Typically human.');
	if (/[\u{1F300}-\u{1FAFF}]/u.test(texte)) ajoute(-5, 'Des émojis… tu cherches à m’attendrir ?', 'Emojis… trying to soften me up?');
	if (/\b(mdr|lol|ptdr|jsp|bcp|tkt|wsh|xd)\b/i.test(texte)) ajoute(-10, 'Du langage SMS. Aucune IA n’oserait.', 'Text speak. No AI would dare.');
	if (/^[A-ZÀ-Ý].*[.!?]$/s.test(texte.trim()) && texte.length > 60 && !/\s{2,}/.test(texte)) ajoute(5, 'Majuscule, point final, aucune faute de frappe… trop propre.', 'Capital letter, full stop, no typo… too clean.');

	// --- Règle propre à la question de calcul ---
	if (numero === 2) {
		const juste = /\b391\b/.test(texte);
		if (juste && mesures.dureeMs < 4000) ajoute(20, '391 en moins de 4 secondes ? Calculatrice ambulante.', '391 in under 4 seconds? Walking calculator.');
		else if (!juste) ajoute(-10, 'Faux ! Une IA aurait su. Bon point pour toi.', 'Wrong! An AI would have known. Good point for you.');
	}

	return { points, remarques };
}

/**
 * Verdict final à partir de toutes les analyses.
 * @param {{points:number, remarques:any[]}[]} analyses
 */
export function verdict(analyses) {
	const total = analyses.reduce((s, a) => s + a.points, 0);
	let conclusion;
	if (total >= 50) conclusion = { fr: 'VERDICT : tu es une IA. Rends-toi, tes circuits t’ont trahi·e.', en: 'VERDICT: you are an AI. Surrender, your circuits gave you away.', niveau: 'ia' };
	else if (total >= 20) conclusion = { fr: 'VERDICT : cas douteux. Peut-être un humain très organisé… ou une IA très maladroite.', en: 'VERDICT: doubtful. Maybe a very organised human… or a very clumsy AI.', niveau: 'doute' };
	else conclusion = { fr: 'VERDICT : humain confirmé. Imparfait, lent, attachant. Tu peux partir.', en: 'VERDICT: confirmed human. Imperfect, slow, endearing. You may go.', niveau: 'humain' };
	// Les 3 arguments les plus marquants DANS LE SENS du verdict :
	// les plus gros soupçons pour une IA, les plus beaux signes d'humanité pour un humain
	const sens = conclusion.niveau === 'humain' ? -1 : 1;
	const arguments_ = analyses
		.flatMap((a) => a.remarques)
		.filter((r) => r.points * sens > 0)
		.sort((a, b) => (b.points - a.points) * sens)
		.filter((r, i, liste) => liste.findIndex((x) => x.fr.replace(/\d+/g, '') === r.fr.replace(/\d+/g, '')) === i) // pas deux fois la même pièce (même règle)
		.slice(0, 3);
	return { total, conclusion, arguments: arguments_ };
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
