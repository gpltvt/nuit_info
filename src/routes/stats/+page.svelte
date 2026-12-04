<!--
	Statistiques publiques d'audience (transparence : ce qu'on mesure, on le montre).
	Les données sont lues au chargement depuis /api/visite.
-->
<script>
	import { onMount } from 'svelte';
	import { tr } from '#lib/i18n.js';

	let stats = $state(null);
	let erreur = $state(false);

	onMount(async () => {
		try {
			stats = await (await fetch('/api/visite')).json();
		} catch {
			erreur = true; // hors ligne, par exemple
		}
	});

	// Pages triées de la plus vue à la moins vue
	let pages = $derived(stats ? Object.entries(stats.pages).sort((a, b) => b[1] - a[1]) : []);
	let max = $derived(Math.max(1, ...pages.map((p) => p[1])));
	let total = $derived(pages.reduce((somme, p) => somme + p[1], 0));
</script>

<svelte:head><title>Statistiques</title></svelte:head>

<h1>{tr('Statistiques publiques', 'Public statistics')}</h1>
<p>
	{tr('Pages vues sur les 13 derniers mois au plus, sans cookie ni donnée personnelle. Les compteurs plus anciens sont effacés automatiquement.', 'Page views over the last 13 months at most, without cookies or personal data. Older counters are deleted automatically.')}
	<a href="/confidentialite#titre-audience">{tr('Ne pas être compté·e', 'Opt out of being counted')}</a>
</p>

{#if erreur}
	<p class="carte">{tr('Statistiques indisponibles hors ligne.', 'Statistics unavailable offline.')}</p>
{:else if !stats}
	<p>{tr('Chargement…', 'Loading…')}</p>
{:else}
	<section class="carte">
		<p><strong>{total}</strong> {tr('pages vues', 'page views')} · <small>{tr('stockage', 'storage')} : {stats.stockage}</small></p>
		{#each pages as [chemin, vues]}
			<div class="barre">
				<span class="nom">{chemin}</span>
				<span class="jauge" style="width: {(vues / max) * 100}%"></span>
				<span>{vues}</span>
			</div>
		{:else}
			<p>{tr('Aucune visite pour l’instant (le comptage est désactivé en développement).', 'No visits yet (counting is disabled in development).')}</p>
		{/each}
	</section>
{/if}

<style>
	.barre { display: grid; grid-template-columns: 8rem 1fr 3rem; align-items: center; gap: 0.5rem; margin: 0.3rem 0; }
	.nom { font-family: monospace; overflow: hidden; text-overflow: ellipsis; }
	.jauge { height: 0.9rem; background: var(--accent); border-radius: 4px; min-width: 2px; }
</style>
