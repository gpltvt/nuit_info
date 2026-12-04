// ================================================================
// API de mesure d'audience : POST = compter une page vue, GET = lire les stats.
//
// Stockage :
//  - si les variables KV_REST_API_URL et KV_REST_API_TOKEN existent
//    (base Redis « Upstash » ajoutée depuis le tableau de bord Vercel → Storage),
//    les compteurs sont durables ;
//  - sinon, compteurs en mémoire (remis à zéro au redémarrage : OK pour tester).
// Aucune donnée personnelle n'est lue ni stockée (ni IP, ni user-agent).
//
// Durée de conservation : 13 mois AU PLUS (recommandation CNIL pour la mesure d'audience).
// Les compteurs sont rangés par mois (ex. « vues:pages:2026-12 ») et chaque mois
// s'efface tout seul 13 mois après son début (EXPIREAT côté Redis, filtre côté mémoire).
// ================================================================
import { json } from '@sveltejs/kit';

export const prerender = false; // cette route tourne côté serveur, elle n'est pas figée au build
// La fonction tourne à Paris (région Vercel « cdg1 ») : les requêtes de comptage restent dans l'UE.
export const config = { regions: ['cdg1'] };

// noms donnés par l’intégration Upstash de Vercel (anciens noms « KV_ » ou noms « UPSTASH_ »)
const URL_KV = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const JETON_KV = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
const CONSERVATION_MOIS = 13;
const memoire = new Map(); // secours sans base de données : 'pages:AAAA-MM' / 'jours:AAAA-MM' → Map

/** Envoie plusieurs commandes Redis d'un coup via l'API REST d'Upstash (simple fetch) */
async function redis(...commandes) {
	const reponse = await fetch(`${URL_KV}/pipeline`, {
		method: 'POST',
		headers: { Authorization: `Bearer ${JETON_KV}` },
		body: JSON.stringify(commandes)
	});
	return (await reponse.json()).map((r) => r.result);
}

/** « AAAA-MM » du mois décalé de `decalage` mois par rapport à maintenant */
function mois(decalage = 0) {
	const d = new Date();
	return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + decalage, 1)).toISOString().slice(0, 7);
}

/** Les mois encore conservés : le mois courant et les 12 précédents */
const moisConserves = () => Array.from({ length: CONSERVATION_MOIS }, (_, i) => mois(-i));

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
	const m = jour.slice(0, 7);

	if (URL_KV && JETON_KV) {
		// Effacement automatique : 13 mois après le début du mois
		const [a, mm] = m.split('-').map(Number);
		const fin = Math.floor(Date.UTC(a, mm - 1 + CONSERVATION_MOIS, 1) / 1000);
		await redis(
			['HINCRBY', `vues:pages:${m}`, page, 1],
			['HINCRBY', `vues:jours:${m}`, jour, 1],
			['EXPIREAT', `vues:pages:${m}`, fin],
			['EXPIREAT', `vues:jours:${m}`, fin]
		);
	} else {
		for (const [cle, champ] of [[`pages:${m}`, page], [`jours:${m}`, jour]]) {
			if (!memoire.has(cle)) memoire.set(cle, new Map());
			const table = memoire.get(cle);
			table.set(champ, (table.get(champ) ?? 0) + 1);
		}
	}
	return new Response(null, { status: 204 });
}

export async function GET() {
	const garder = moisConserves();
	const pages = {};
	const jours = {};
	const ajoute = (cible, cle, n) => (cible[cle] = (cible[cle] ?? 0) + Number(n));

	if (URL_KV && JETON_KV) {
		const reponses = await redis(...garder.flatMap((m) => [['HGETALL', `vues:pages:${m}`], ['HGETALL', `vues:jours:${m}`]]));
		// HGETALL renvoie [cle1, val1, cle2, val2, …]
		reponses.forEach((liste = [], i) => {
			for (let k = 0; k < (liste?.length ?? 0); k += 2) ajoute(i % 2 ? jours : pages, liste[k], liste[k + 1]);
		});
		return json({ pages, jours, stockage: 'durable', conservationMois: CONSERVATION_MOIS });
	}
	for (const [cle, table] of memoire) {
		const [type, m] = cle.split(':');
		if (!garder.includes(m)) {
			memoire.delete(cle); // mois trop ancien : effacé
			continue;
		}
		for (const [champ, n] of table) ajoute(type === 'jours' ? jours : pages, champ, n);
	}
	return json({ pages, jours, stockage: 'mémoire (temporaire)', conservationMois: CONSERVATION_MOIS });
}
