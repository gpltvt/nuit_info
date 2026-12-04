<!--
	Gabarit commun à toutes les pages : en-tête, navigation, réglages,
	bandeau hors ligne, mascotte et pied de page légal.
-->
<script>
	import '../app.css';
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { reglages, reseau, appliquerReglages } from '#lib/etat.svelte.js';
	import { t } from '#lib/i18n.js';
	import Mascotte from '#lib/mascotte/Mascotte.svelte';
	import { dire, conseilPourPage } from '#lib/mascotte/mascotte.svelte.js';
	import { compterVisite } from '#lib/rgpd/audience.js';

	let { children } = $props();

	const liens = [
		{ href: '/', cle: 'nav.accueil' },
		{ href: '/musee', cle: 'nav.musee' },
		{ href: '/visite', cle: 'nav.visite' },
		{ href: '/escape', cle: 'nav.escape' },
		{ href: '/traversee', cle: 'nav.traversee' },
		{ href: '/detective', cle: 'nav.detective' }
	];

	// Pages déjà visitées pendant cette session : la mascotte ne répète pas son conseil
	const dejaVues = new Set();

	afterNavigate(() => {
		const chemin = page.url.pathname;
		compterVisite(chemin);
		// (en mode Clippy, elle le répète à chaque fois : c'est fait exprès)
		if (!dejaVues.has(chemin) || reglages.mascotteNiveau === 'clippy') {
			dejaVues.add(chemin);
			const conseil = conseilPourPage(chemin);
			if (conseil) setTimeout(() => dire(conseil, 'neutre', 8000, 'conseil'), 600);
		}
	});

	onMount(() => {
		appliquerReglages();
		// Suivi de la connexion réseau → bandeau + réaction de la mascotte
		const majReseau = () => {
			reseau.enLigne = navigator.onLine;
			dire(
				reseau.enLigne
					? (reglages.langue === 'en' ? 'Network is back! 📶' : 'Le réseau est revenu ! 📶')
					: (reglages.langue === 'en' ? 'No more network… no panic, I saved everything.' : 'Plus de réseau… pas de panique, j’ai tout gardé en mémoire.'),
				reseau.enLigne ? 'joie' : 'inquiete',
				8000,
				'alerte'
			);
		};
		reseau.enLigne = navigator.onLine;
		// Le moteur 3D du musée (three.js, le plus gros fichier du site) est téléchargé pendant
		// un temps mort, sur n'importe quelle page : quand on ouvre le musée, il est déjà là.
		// (pas sur une connexion « économie de données »)
		if (!navigator.connection?.saveData) {
			const precharger = () => import('#lib/musee/moteur.js').catch(() => {});
			if (typeof requestIdleCallback === 'function') requestIdleCallback(precharger, { timeout: 8000 });
			else setTimeout(precharger, 3000);
		}
		addEventListener('online', majReseau);
		addEventListener('offline', majReseau);
		return () => {
			removeEventListener('online', majReseau);
			removeEventListener('offline', majReseau);
		};
	});

	function basculerTheme() {
		reglages.theme = reglages.theme === 'sombre' ? 'clair' : 'sombre';
		appliquerReglages();
	}
	function basculerLangue() {
		reglages.langue = reglages.langue === 'fr' ? 'en' : 'fr';
		appliquerReglages();
	}
</script>

<svelte:head>
	<title>{t('site.titre')}</title>
	<meta name="description" content="Projet réalisé pendant la Nuit de l’Info 2026" />
</svelte:head>

<a class="visuellement-cache" href="#contenu">Aller au contenu</a>

<header>
	<div class="conteneur entete">
		<a class="logo" href="/">🦉 {t('site.titre')}</a>
		<nav aria-label="Navigation principale">
			{#each liens as lien}
				<a href={lien.href} aria-current={page.url.pathname === lien.href ? 'page' : undefined}>
					{t(lien.cle)}
				</a>
			{/each}
		</nav>
		<div class="reglages">
			<button class="bouton secondaire" onclick={basculerTheme}>
				{reglages.theme === 'sombre' ? '☀️ ' + t('reglage.clair') : '🌙 ' + t('reglage.sombre')}
			</button>
			<button class="bouton secondaire" onclick={basculerLangue} lang={reglages.langue === 'fr' ? 'en' : 'fr'}>
				🌐 {t('reglage.langue')}
			</button>
		</div>
	</div>
	{#if !reseau.enLigne}
		<p class="horsligne" role="status">{t('reseau.horsligne')}</p>
	{/if}
</header>

<main id="contenu" class="conteneur">
	{@render children()}
</main>

<footer>
	<div class="conteneur pied">
		<a href="/mentions-legales">{t('pied.mentions')}</a>
		<a href="/confidentialite">{t('pied.confidentialite')}</a>
		<a href="/stats">{t('pied.stats')}</a>
		<span>🍪 0 cookie</span>
	</div>
</footer>

<Mascotte />

<style>
	header { background: var(--surface); border-bottom: 1px solid var(--bord); }
	.entete { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; justify-content: space-between; }
	.logo { font-weight: 800; text-decoration: none; font-size: 1.1rem; }
	nav { display: flex; flex-wrap: wrap; gap: 0.8rem; }
	nav a { text-decoration: none; color: var(--texte); padding: 0.2em 0; border-bottom: 2px solid transparent; }
	nav a[aria-current='page'] { border-color: var(--accent); color: var(--accent); }
	.reglages { display: flex; gap: 0.5rem; flex-wrap: wrap; }
	.reglages .bouton { font-size: 0.85rem; padding: 0.35em 0.8em; }
	.horsligne { margin: 0; text-align: center; background: var(--accent-2); color: #1d232b; padding: 0.4rem; font-weight: 600; }
	main { min-height: 70vh; padding-bottom: 8rem; }
	footer { border-top: 1px solid var(--bord); color: var(--texte-doux); font-size: 0.9rem; }
	.pied { display: flex; flex-wrap: wrap; gap: 1.2rem; }
</style>
