// ================================================================
// 🚇 Service worker : ce qui rend le site utilisable HORS LIGNE (défi Eurotunnel).
// SvelteKit le compile et l'enregistre automatiquement (rien d'autre à faire).
//
// Stratégie :
//  1. À l'installation, on met en cache tout le site : fichiers JS/CSS,
//     fichiers de /static et toutes les pages pré-rendues.
//  2. Ensuite, pour chaque requête : réseau d'abord, et si pas de réseau → cache.
// Les requêtes vers /api/ ne sont jamais mises en cache (stats en direct).
// ================================================================
import { self } from '$app/service-worker';
import { immutable, assets, prerendered } from '$app/manifest';
import { version } from '$app/env';

const CACHE = `cache-${version}`; // nouveau nom à chaque version → ancien cache supprimé

// Liste de tout ce qu'il faut garder (chemins relatifs → absolus)
const A_GARDER = [...immutable, ...assets, ...prerendered].map((f) => new URL(f.path, self.location.origin + '/').pathname);

self.addEventListener('install', (event) => {
	event.waitUntil(
		caches.open(CACHE).then((cache) => cache.addAll(A_GARDER)).then(() => self.skipWaiting())
	);
});

self.addEventListener('activate', (event) => {
	// On supprime les caches des anciennes versions
	event.waitUntil(
		caches.keys()
			.then((cles) => Promise.all(cles.filter((c) => c !== CACHE).map((c) => caches.delete(c))))
			.then(() => self.clients.claim())
	);
});

self.addEventListener('fetch', (event) => {
	const url = new URL(event.request.url);
	if (event.request.method !== 'GET') return; // on ne touche qu'aux lectures
	if (url.origin !== self.location.origin) return; // ni aux autres sites
	if (url.pathname.startsWith('/api/')) return; // ni à l'API

	event.respondWith(
		(async () => {
			const cache = await caches.open(CACHE);
			// Fichiers immuables (nom avec empreinte) : le cache suffit, c'est plus rapide
			if (immutable.some((f) => url.pathname.endsWith(f.path))) {
				const enCache = await cache.match(url.pathname);
				if (enCache) return enCache;
			}
			try {
				const reponse = await fetch(event.request);
				if (reponse.ok) cache.put(event.request, reponse.clone()); // on rafraîchit le cache
				return reponse;
			} catch {
				// Hors ligne : on sert la version en cache (ou l'accueil en dernier recours)
				return (await cache.match(event.request)) ?? (await cache.match(url.pathname)) ?? (await cache.match('/')) ?? Response.error();
			}
		})()
	);
});
