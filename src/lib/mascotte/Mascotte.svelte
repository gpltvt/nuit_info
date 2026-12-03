<!--
	Affichage de la mascotte : un petit SVG dessiné à la main + une bulle.
	Clic sur la taupe = conseil / indice. Bouton « Chut » = muette. Échap = ferme la bulle.
-->
<script>
	import { page } from '$app/state';
	import { mascotte, dire, taire, conseilPourPage, aide } from './mascotte.svelte.js';
	import { reglages, appliquerReglages } from '#lib/etat.svelte.js';
	import { t } from '#lib/i18n.js';

	function demanderAide() {
		if (reglages.mascotteMuette) {
			// Un clic sur une mascotte muette la réveille
			reglages.mascotteMuette = false;
			appliquerReglages();
		}
		const message = aide.fournisseur ? aide.fournisseur() : conseilPourPage(page.url.pathname);
		dire(message, aide.fournisseur ? 'detective' : 'joie', 12000);
	}

	function basculerMuette() {
		reglages.mascotteMuette = !reglages.mascotteMuette;
		appliquerReglages();
		if (reglages.mascotteMuette) taire();
	}

	// Yeux selon l'humeur
	const yeux = {
		neutre: { r: 3, dy: 0 },
		joie: { r: 3.5, dy: -1 },
		inquiete: { r: 2.5, dy: 1 },
		surprise: { r: 5, dy: 0 },
		detective: { r: 3, dy: 0 }
	};
	let oeil = $derived(yeux[mascotte.humeur] ?? yeux.neutre);
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && taire()} />

<aside class="mascotte" aria-label="Mascotte Taupi">
	{#if mascotte.visible && mascotte.message}
		<div class="bulle carte" role="status" aria-live="polite">
			<p>{mascotte.message}</p>
			<button class="fermer" onclick={taire} aria-label={t('mascotte.fermer')}>✕</button>
		</div>
	{/if}

	<div class="ligne">
		<button class="bouton secondaire petit" onclick={basculerMuette} aria-pressed={reglages.mascotteMuette}>
			{reglages.mascotteMuette ? '🔈 ' + t('mascotte.parle') : '🤫 ' + t('mascotte.chut')}
		</button>

		<button class="taupe {mascotte.humeur}" onclick={demanderAide} aria-label="Taupi : aide et conseils">
			<svg viewBox="0 0 80 80" width="72" height="72" aria-hidden="true">
				<!-- casque de mineur (rappel du tunnel) -->
				<path d="M18 30 Q40 6 62 30 Z" fill="var(--accent-2)" />
				<circle cx="40" cy="20" r="5" fill="#fff8d0" />
				<!-- corps -->
				<ellipse cx="40" cy="50" rx="26" ry="22" fill="#6b4f3a" />
				<!-- yeux -->
				<circle cx="31" cy={45 + oeil.dy} r={oeil.r + 2} fill="#fff" />
				<circle cx="49" cy={45 + oeil.dy} r={oeil.r + 2} fill="#fff" />
				<circle cx="31" cy={45 + oeil.dy} r={oeil.r / 1.6} fill="#111" />
				<circle cx="49" cy={45 + oeil.dy} r={oeil.r / 1.6} fill="#111" />
				{#if mascotte.humeur === 'detective'}
					<!-- monocle de détective -->
					<circle cx="49" cy="45" r="8" fill="none" stroke="var(--accent-2)" stroke-width="2" />
				{/if}
				<!-- museau -->
				<ellipse cx="40" cy="56" rx="6" ry="4" fill="#f4a7b9" />
				<!-- bouche -->
				{#if mascotte.humeur === 'inquiete'}
					<path d="M33 66 Q40 61 47 66" stroke="#2b1d12" stroke-width="2" fill="none" />
				{:else}
					<path d="M33 63 Q40 69 47 63" stroke="#2b1d12" stroke-width="2" fill="none" />
				{/if}
				{#if reglages.mascotteMuette}
					<!-- doigt sur la bouche -->
					<rect x="38" y="58" width="4" height="14" rx="2" fill="#f4a7b9" />
				{/if}
			</svg>
		</button>
	</div>
</aside>

<style>
	.mascotte {
		position: fixed;
		right: 1rem;
		bottom: 1rem;
		z-index: 50;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 0.5rem;
		max-width: min(320px, calc(100vw - 2rem));
	}
	.bulle { position: relative; padding-right: 2.2rem; }
	.bulle p { margin: 0; }
	.fermer {
		position: absolute; top: 0.4rem; right: 0.4rem;
		border: 0; background: none; color: var(--texte-doux); cursor: pointer;
	}
	.ligne { display: flex; align-items: center; gap: 0.5rem; }
	.petit { font-size: 0.8rem; padding: 0.3em 0.7em; background: var(--surface); }
	.taupe {
		border: 0; background: none; cursor: pointer; padding: 0;
		transition: transform 0.2s;
	}
	.taupe:hover { transform: translateY(-4px) rotate(-3deg); }
	.taupe.surprise { animation: saut 0.4s; }
	@keyframes saut { 50% { transform: translateY(-12px); } }
</style>
