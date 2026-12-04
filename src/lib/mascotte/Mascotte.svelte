<!--
	Affichage de la mascotte : un petit SVG dessiné à la main + une bulle.
	Minerve, la chouette guide. Clic sur la chouette = conseil / indice.
	Contrôles (défi CESI) : « Chut » = muette, « — » = réduite en petit bouton,
	⚙️ = curseur de présence « discrète ↔ bavarde » + mode Clippy. Échap = ferme la bulle.
	Tout est mémorisé dans le localStorage « reglages ».
-->
<script>
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { mascotte, dire, taire, conseilPourPage, aide, niveau, relanceInactivite, ORDRE_NIVEAUX } from './mascotte.svelte.js';
	import { reglages, appliquerReglages } from '#lib/etat.svelte.js';
	import { t, tr } from '#lib/i18n.js';

	let reglagesOuverts = $state(false);

	function demanderAide() {
		if (reglages.mascotteMuette) {
			// Un clic sur une mascotte muette la réveille
			reglages.mascotteMuette = false;
			appliquerReglages();
		}
		const message = aide.fournisseur ? aide.fournisseur() : conseilPourPage(page.url.pathname);
		dire(message, aide.fournisseur ? 'detective' : 'joie', 12000, 'aide');
	}

	function basculerMuette() {
		reglages.mascotteMuette = !reglages.mascotteMuette;
		appliquerReglages();
		if (reglages.mascotteMuette) taire();
	}

	function reduire(oui) {
		reglages.mascotteReduite = oui;
		reglagesOuverts = false;
		appliquerReglages();
		if (oui) taire();
	}

	// Curseur de présence : 0 discrète, 1 normale, 2 bavarde, 3 Clippy
	const nomsNiveaux = {
		discrete: () => tr('Discrète : ne parle que si on l’appelle ou en cas de problème', 'Discreet: only speaks when called or when something goes wrong'),
		normale: () => tr('Normale : conseils à l’arrivée sur chaque page', 'Normal: tips when arriving on each page'),
		bavarde: () => tr('Bavarde : relance aussi quand on ne fait plus rien', 'Chatty: also nudges you when you are idle'),
		clippy: () => tr('Mode Clippy : insistante, exprès, pour comparer', 'Clippy mode: pushy on purpose, to compare')
	};
	let indexNiveau = $derived(Math.max(0, ORDRE_NIVEAUX.indexOf(reglages.mascotteNiveau)));
	function changerNiveau(e) {
		reglages.mascotteNiveau = ORDRE_NIVEAUX[Number(e.currentTarget.value)];
		appliquerReglages();
		const n = reglages.mascotteNiveau;
		// petite démonstration du niveau choisi (sauf si muette / réduite)
		dire(
			n === 'clippy' ? tr('Bonjour ! Il semble que vous régliez une mascotte. Voulez-vous de l’aide ? 📎', 'Hi! It looks like you’re adjusting a mascot. Would you like help? 📎')
				: n === 'discrete' ? tr('Entendu, je me fais toute petite.', 'Got it, I’ll keep quiet.')
				: tr('C’est noté !', 'Noted!'),
			n === 'clippy' ? 'surprise' : 'joie', 3000, 'aide'
		);
	}

	// Inactivité prolongée : aucun geste (souris, clavier, toucher, défilement) pendant N secondes
	let minuteurInactif;
	function relancer() {
		clearTimeout(minuteurInactif);
		const secondes = niveau().inactivite;
		if (!secondes || document.hidden) return;
		minuteurInactif = setTimeout(() => {
			dire(relanceInactivite(page.url.pathname), reglages.mascotteNiveau === 'clippy' ? 'surprise' : 'neutre', 9000, 'bavardage');
			relancer(); // et ça recommence (c'est le principe du mode Clippy…)
		}, secondes * 1000);
	}
	// On réarme le minuteur dès que le niveau de présence change
	$effect(() => {
		reglages.mascotteNiveau;
		relancer();
	});
	onMount(() => {
		const evenements = ['pointermove', 'keydown', 'scroll', 'touchstart', 'visibilitychange'];
		evenements.forEach((ev) => addEventListener(ev, relancer, { passive: true }));
		return () => {
			clearTimeout(minuteurInactif);
			evenements.forEach((ev) => removeEventListener(ev, relancer));
		};
	});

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

<svelte:window onkeydown={(e) => e.key === 'Escape' && (reglagesOuverts ? (reglagesOuverts = false) : taire())} />

<aside class="mascotte" aria-label={tr('Mascotte Minerve la chouette', 'Minerve the owl mascot')}>
	{#if reglages.mascotteReduite}
		<button class="bouton secondaire reduite" onclick={() => reduire(false)} aria-label={tr('Afficher Minerve la chouette', 'Show Minerve the owl')}>🦉</button>
	{:else}
		{#if mascotte.visible && mascotte.message}
			<div class="bulle carte" role="status" aria-live="polite">
				<p>{mascotte.message}</p>
				<button class="fermer" onclick={taire} aria-label={t('mascotte.fermer')}>✕</button>
			</div>
		{/if}

		{#if reglagesOuverts}
			<div class="panneau carte" id="reglages-mascotte">
				<label for="presence"><strong>{tr('Présence de Minerve', 'Minerve’s presence')}</strong></label>
				<input
					id="presence" type="range" min="0" max="3" step="1"
					value={indexNiveau} oninput={changerNiveau}
					aria-valuetext={nomsNiveaux[ORDRE_NIVEAUX[indexNiveau]]()}
				/>
				<div class="graduations" aria-hidden="true">
					<span>{tr('discrète', 'discreet')}</span><span>{tr('normale', 'normal')}</span><span>{tr('bavarde', 'chatty')}</span><span>📎 Clippy</span>
				</div>
				<p class="explication">{nomsNiveaux[ORDRE_NIVEAUX[indexNiveau]]()}</p>
				<p class="explication">{tr('Choix gardé sur cet appareil.', 'Choice saved on this device.')}</p>
			</div>
		{/if}

		<div class="ligne">
			<div class="controles">
				<button class="bouton secondaire petit" onclick={basculerMuette} aria-pressed={reglages.mascotteMuette}>
					{reglages.mascotteMuette ? '🔈 ' + t('mascotte.parle') : '🤫 ' + t('mascotte.chut')}
				</button>
				<button class="bouton secondaire petit" onclick={() => (reglagesOuverts = !reglagesOuverts)} aria-expanded={reglagesOuverts} aria-controls="reglages-mascotte">
					⚙️ <span class="visuellement-cache">{tr('Régler la présence de la mascotte', 'Adjust the mascot’s presence')}</span>
				</button>
				<button class="bouton secondaire petit" onclick={() => reduire(true)} aria-label={tr('Réduire la mascotte', 'Minimise the mascot')}>—</button>
			</div>

			<button class="chouette {mascotte.humeur}" onclick={demanderAide} aria-label={tr('Minerve la chouette : aide et conseils', 'Minerve the owl: help and tips')}>
				<svg viewBox="0 0 80 80" width="72" height="72" aria-hidden="true">
					<!-- fanion de guide (dépasse derrière l'aile droite) -->
					<line x1="66" y1="62" x2="70" y2="10" stroke="#5a3a1e" stroke-width="2" />
					<path d="M70 10 L56 14 L70 20 Z" fill="var(--accent-2)" />
					<!-- aigrettes (les « oreilles » de plumes) -->
					<path d="M20 26 L17 8 L32 20 Z" fill="#7a5a3a" />
					<path d="M60 26 L63 8 L48 20 Z" fill="#7a5a3a" />
					<!-- corps et ailes -->
					<ellipse cx="40" cy="48" rx="24" ry="27" fill="#8a6a4a" />
					<ellipse cx="18" cy="54" rx="7" ry="16" fill="#6b4f35" transform="rotate(12 18 54)" />
					<ellipse cx="62" cy="54" rx="7" ry="16" fill="#6b4f35" transform="rotate(-12 62 54)" />
					<!-- ventre moucheté -->
					<ellipse cx="40" cy="60" rx="14" ry="13" fill="#ead9b5" />
					{#each [[34, 55], [40, 58], [46, 55], [37, 63], [43, 63], [40, 68]] as [x, y]}
						<path d="M{x - 2} {y} Q{x} {y + 2.5} {x + 2} {y}" stroke="#a8875c" stroke-width="1.2" fill="none" />
					{/each}
					<!-- disque facial et grands yeux orange -->
					<circle cx="30" cy="38" r="11" fill="#f2e3c6" />
					<circle cx="50" cy="38" r="11" fill="#f2e3c6" />
					<circle cx="30" cy={38 + oeil.dy} r={oeil.r + 4} fill="#f2a12e" />
					<circle cx="50" cy={38 + oeil.dy} r={oeil.r + 4} fill="#f2a12e" />
					<circle cx="30" cy={38 + oeil.dy} r={oeil.r} fill="#111" />
					<circle cx="50" cy={38 + oeil.dy} r={oeil.r} fill="#111" />
					<circle cx="31.5" cy={36.5 + oeil.dy} r="1.2" fill="#fff" />
					<circle cx="51.5" cy={36.5 + oeil.dy} r="1.2" fill="#fff" />
					{#if mascotte.humeur === 'inquiete'}
						<!-- sourcils inquiets -->
						<path d="M21 27 L35 30 M59 27 L45 30" stroke="#4a3020" stroke-width="2.5" stroke-linecap="round" />
					{/if}
					{#if mascotte.humeur === 'detective'}
						<!-- monocle de détective -->
						<circle cx="50" cy="38" r="12" fill="none" stroke="var(--accent-2)" stroke-width="2" />
					{/if}
					<!-- bec -->
					<path d="M36 45 L44 45 L40 53 Z" fill="#e0902a" />
					<!-- pattes -->
					<path d="M33 74 l-3 4 M33 74 l0 5 M33 74 l3 4 M47 74 l-3 4 M47 74 l0 5 M47 74 l3 4" stroke="#e0902a" stroke-width="2" stroke-linecap="round" />
					{#if reglages.mascotteMuette}
						<!-- aile sur le bec : chut ! -->
						<ellipse cx="40" cy="49" rx="10" ry="5" fill="#6b4f35" />
					{/if}
				</svg>
		</button>
		</div>
	{/if}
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
	.controles { display: flex; flex-direction: column; gap: 0.3rem; align-items: stretch; }
	.reduite { font-size: 1.4rem; padding: 0.3em 0.5em; border-radius: 50%; background: var(--surface); }
	.panneau { padding: 0.7rem 0.9rem; width: 100%; box-sizing: border-box; }
	.panneau input { width: 100%; accent-color: var(--accent); }
	.graduations { display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--texte-doux); }
	.explication { margin: 0.3rem 0 0; font-size: 0.85rem; }
	.petit { font-size: 0.8rem; padding: 0.3em 0.7em; background: var(--surface); }
	.chouette {
		border: 0; background: none; cursor: pointer; padding: 0;
		transition: transform 0.2s;
	}
	.chouette:hover { transform: translateY(-4px) rotate(-3deg); }
	.chouette.surprise { animation: saut 0.4s; }
	/* Animations réduites : la chouette ne bouge plus (la bulle et ses couleurs suffisent) */
	@media (prefers-reduced-motion: reduce) {
		.chouette:hover { transform: none; }
		.chouette.surprise { animation: none; }
	}
	@keyframes saut { 50% { transform: translateY(-12px); } }
</style>
