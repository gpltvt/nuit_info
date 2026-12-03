// ================================================================
// API de mesure d'audience : POST = compter une page vue, GET = lire les stats.
//
// Stockage :
//  - si les variables KV_REST_API_URL et KV_REST_API_TOKEN existent
//    (base Redis « Upstash » ajoutée depuis le tableau de bord Vercel → Storage),
//    les compteurs sont durables ;
//  - sinon, compteurs en mémoire (remis à zéro au redémarrage : OK pour tester).
// Aucune donnée personnelle n'est lue ni stockée (ni IP, ni user-agent).
// ================================================================
import { json } from '@sveltejs/kit';

export const prerender = false; // cette route tourne côté serveur, elle n'est pas figée au build

const URL_KV = process.env.KV_REST_API_URL;
const JETON_KV = process.env.KV_REST_API_TOKEN;
const memoire = new Map(); // secours sans base de données

/** Envoie une commande Redis via l'API REST d'Upstash (simple fetch, pas de bibliothèque) */
async function redis(...commande) {
	const reponse = await fetch(URL_KV, {
		method: 'POST',
		headers: { Authorization: `Bearer ${JETON_KV}` },
		body: JSON.stringify(commande)
	});
	return (await reponse.json()).result;
}

export async function POST({ request }) {
	let page = '/';
	try {
		page = String((await request.json()).page || '/').slice(0, 100);
	} catch {
		/* corps invalide : on compte quand même la page d'accueil */
	}
	// On n'accepte que des chemins simples pour éviter qu'on remplisse la base de n'importe quoi
	if (!/^\/[a-z0-9\-/]*$/i.test(page)) return new Response(null, { status: 400 });

	const jour = new Date().toISOString().slice(0, 10); // ex. 2026-12-03

	if (URL_KV && JETON_KV) {
		await redis('HINCRBY', 'vues:pages', page, 1);
		await redis('HINCRBY', 'vues:jours', jour, 1);
	} else {
		memoire.set(page, (memoire.get(page) ?? 0) + 1);
		memoire.set('jour:' + jour, (memoire.get('jour:' + jour) ?? 0) + 1);
	}
	return new Response(null, { status: 204 });
}

export async function GET() {
	if (URL_KV && JETON_KV) {
		// HGETALL renvoie [cle1, val1, cle2, val2, …] → on le transforme en objet
		const enObjet = (liste = []) =>
			Object.fromEntries(liste.flatMap((v, i) => (i % 2 ? [] : [[v, Number(liste[i + 1])]])));
		return json({
			pages: enObjet(await redis('HGETALL', 'vues:pages')),
			jours: enObjet(await redis('HGETALL', 'vues:jours')),
			stockage: 'durable'
		});
	}
	const pages = {};
	const jours = {};
	for (const [cle, n] of memoire) {
		if (cle.startsWith('jour:')) jours[cle.slice(5)] = n;
		else pages[cle] = n;
	}
	return json({ pages, jours, stockage: 'mémoire (temporaire)' });
}
