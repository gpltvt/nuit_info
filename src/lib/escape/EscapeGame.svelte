<!--
	🔐 Composant escape game (utilisé par la page /escape ET par la salle des archives du musée). La progression est gardée dans le navigateur
	(localStorage « escape ») : on peut quitter et revenir, même hors ligne.
	La mascotte donne les indices (clic sur elle).
-->
<script>
	import { onMount } from 'svelte';
	import { tr } from '#lib/i18n.js';
	import { enigmes } from '#lib/escape/enigmes.js';
	import { dire, aide } from '#lib/mascotte/mascotte.svelte.js';
	import Partage from '#lib/rgpd/Partage.svelte';

	let resolues = $state([]); // ids des énigmes réussies
	let reponse = $state('');
	let indiceNum = $state(0);
	let secoue = $state(false); // petite animation quand c'est faux

	// L'énigme en cours = la première non résolue
	let actuelle = $derived(enigmes.find((e) => !resolues.includes(e.id)));
	let fini = $derived(!actuelle);

	onMount(() => {
		try {
			resolues = JSON.parse(localStorage.getItem('escape') || '[]');
		} catch {}
		// La mascotte devient le distributeur d'indices (on garde l'ancien pour le rendre ensuite)
		const precedent = aide.fournisseur;
		aide.fournisseur = () => {
			if (!actuelle) return tr('Tout est résolu, bravo !', 'All solved, well done!');
			const liste = actuelle.indices(tr);
			const indice = liste[Math.min(indiceNum, liste.length - 1)];
			indiceNum++;
			return `💡 ${indice}`;
		};
		return () => (aide.fournisseur = precedent); // on rend la main en quittant le jeu
	});

	// Quand l'énigme change : remise à zéro + éventuel effet de démarrage
	$effect(() => {
		indiceNum = 0;
		reponse = '';
		actuelle?.auDemarrage?.();
	});

	function sauvegarder() {
		try {
			localStorage.setItem('escape', JSON.stringify(resolues));
		} catch {}
	}

	async function valider(evenement) {
		evenement.preventDefault();
		if (await actuelle.verifier(reponse)) {
			resolues = [...resolues, actuelle.id];
			sauvegarder();
			dire(
				fini ? tr('🏆 Coffre ouvert ! Tu es un·e vrai·e expert·e cyber.', '🏆 Vault open! You are a true cyber expert.') : tr('Bien joué ! Énigme suivante…', 'Well done! Next puzzle…'),
				'joie'
			);
		} else {
			secoue = true;
			setTimeout(() => (secoue = false), 500);
			dire(tr('Raté… Clique sur moi pour un indice !', 'Nope… Click me for a hint!'), 'inquiete', 4000, 'alerte');
		}
	}

	function recommencer() {
		resolues = [];
		sauvegarder();
	}
</script>

<h2 class="titre">🔐 {tr('Le coffre des archives de 2046', 'The 2046 archives vault')}</h2>

<!-- Progression -->
<ol class="progression" aria-label={tr('Progression', 'Progress')}>
	{#each enigmes as e}
		<li class:ok={resolues.includes(e.id)} class:encours={actuelle?.id === e.id}>
			<span aria-hidden="true">{resolues.includes(e.id) ? '✅' : e.icone}</span>
			<span class="visuellement-cache">{e.titre(tr)} {resolues.includes(e.id) ? '(résolue)' : ''}</span>
		</li>
	{/each}
</ol>

{#if fini}
	<section class="carte victoire">
		<h3>🏆 {tr('Coffre ouvert !', 'Vault open!')}</h3>
		<p>{tr('Tu as utilisé : la cryptographie, l’inspection web, l’analyse de journaux et la falsification de jeton.', 'You used: cryptography, web inspection, log analysis and token forgery.')}</p>
		<button class="bouton secondaire" onclick={recommencer}>{tr('Recommencer', 'Restart')}</button>
		<Partage texte={tr('J’ai ouvert le coffre de l’escape game cyber !', 'I opened the cyber escape game vault!')} />
	</section>
{:else}
	<section class="carte" class:tremble={secoue}>
		<h3>{actuelle.icone} {actuelle.titre(tr)}</h3>
		<!-- Énoncé écrit par nous (pas par l'utilisateur) : {@html} est sans danger ici -->
		<div class="enonce">{@html actuelle.enonce(tr)}</div>
		<form onsubmit={valider}>
			<label for="reponse">{tr('Ta réponse', 'Your answer')}</label>
			<div class="ligne">
				<input id="reponse" bind:value={reponse} autocomplete="off" spellcheck="false" required />
				<button class="bouton">{tr('Valider', 'Submit')}</button>
			</div>
		</form>
		<p class="astuce">🦉 {tr('Bloqué·e ? Clique sur Minerve la chouette pour un indice.', 'Stuck? Click Minerve the owl for a hint.')}</p>
	</section>
{/if}

<style>
	.titre { margin-top: 0; }
	.progression { display: flex; gap: 0.6rem; list-style: none; padding: 0; font-size: 1.6rem; }
	.progression li { opacity: 0.5; }
	.progression li.encours, .progression li.ok { opacity: 1; }
	.enonce :global(.gros) { font-size: 1.2rem; display: inline-block; margin: 0.5rem 0; letter-spacing: 0.1em; word-break: break-all; }
	.enonce :global(.invisible) { color: var(--surface); } /* même couleur que le fond ! */
	.enonce :global(.journal) { background: #0b0f14; color: #7CFC9A; padding: 0.8rem; border-radius: 8px; overflow-x: auto; font-size: 0.85rem; }
	.ligne { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: 0.3rem; }
	input { flex: 1; min-width: 12rem; padding: 0.5rem; border-radius: 8px; border: 2px solid var(--bord); background: var(--fond); color: var(--texte); }
	.astuce { color: var(--texte-doux); font-size: 0.9rem; }
	.victoire { border: 3px solid var(--succes); }
</style>
