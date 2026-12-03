<!--
	Boutons de partage — défi IUT Bayonne.
	Ce sont de SIMPLES LIENS : aucun script de réseau social n'est chargé,
	donc aucun traceur tiers et aucun cookie avant le clic.
	Réseaux : Bluesky et LinkedIn (+ partage natif du téléphone et « copier le lien »).
-->
<script>
	import { page } from '$app/state';
	import { t } from '#lib/i18n.js';
	import { dire } from '#lib/mascotte/mascotte.svelte.js';

	let { texte = 'Découvrez notre projet pour la Nuit de l’Info !' } = $props();

	let url = $derived(page.url.href);
	let lienBluesky = $derived(
		'https://bsky.app/intent/compose?text=' + encodeURIComponent(`${texte} ${url}`)
	);
	let lienLinkedIn = $derived(
		'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url)
	);
	// Le partage natif (menu du téléphone) n'existe pas partout
	let partageNatif = $derived(typeof navigator !== 'undefined' && !!navigator.share);

	async function copier() {
		await navigator.clipboard.writeText(url);
		dire(t('partage.copie'), 'joie', 3000);
	}
</script>

<section class="partage" aria-label={t('partage.titre')}>
	<span>{t('partage.titre')} :</span>
	<a class="bouton secondaire" href={lienBluesky} target="_blank" rel="noopener noreferrer">🦋 Bluesky</a>
	<a class="bouton secondaire" href={lienLinkedIn} target="_blank" rel="noopener noreferrer">💼 LinkedIn</a>
	{#if partageNatif}
		<button class="bouton secondaire" onclick={() => navigator.share({ title: texte, url })}>📤</button>
	{/if}
	<button class="bouton secondaire" onclick={copier}>🔗 {t('partage.copier')}</button>
</section>

<style>
	.partage { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; margin: 1.5rem 0; }
</style>
