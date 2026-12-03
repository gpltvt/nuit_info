<!--
	VISITE 2D ACCESSIBLE — mêmes contenus que le musée 3D, générés depuis plan.js.
	Pensée pour : lecteurs d'écran, navigation au clavier, petits appareils,
	connexions lentes ou absentes (page légère, mise en cache hors ligne).
-->
<script>
	import { tr } from '#lib/i18n.js';
	import { reglages } from '#lib/etat.svelte.js';
	import { salles as toutesLesSalles, jardin, etages, constellations } from '#lib/musee/plan.js';

	// le jardin se visite avec le rez-de-chaussée
	const salles = [...toutesLesSalles, jardin];
	import Partage from '#lib/rgpd/Partage.svelte';

	const L = (o) => (reglages.langue === 'en' ? o.en : o.fr);

	function lire(o) {
		if (!('speechSynthesis' in window)) return;
		speechSynthesis.cancel();
		const voix = new SpeechSynthesisUtterance(`${o.annee}. ${L(o.titre)}. ${L(o.texte)}`);
		voix.lang = reglages.langue === 'en' ? 'en-GB' : 'fr-FR';
		speechSynthesis.speak(voix);
	}
</script>

<svelte:head><title>{tr('Visite accessible du musée', 'Accessible museum tour')}</title></svelte:head>

<h1>{tr('Visite accessible du musée', 'Accessible museum tour')}</h1>
<p>{tr(
	'Toutes les salles et toutes les œuvres du musée 3D, en version texte. Les œuvres marquées ✦ sont des souvenirs du futur : elles sont imaginées.',
	'Every room and artwork of the 3D museum, as text. Artworks marked ✦ are future memories: they are imagined.'
)} <a href="/musee">{tr('Préférer la visite 3D', 'Prefer the 3D tour')}</a></p>

<!-- Sommaire -->
<nav class="carte" aria-label={tr('Plan du musée', 'Museum map')}>
	{#each etages as e}
		<h2 class="petit">{L(e.nom)}</h2>
		<ul>
			{#each salles.filter((s) => s.etage === e.numero) as s}
				<li><a href="#{s.id}">{L(s.titre)}</a></li>
			{/each}
		</ul>
	{/each}
</nav>

{#each etages as e}
	<h2>{L(e.nom)}</h2>
	{#each salles.filter((s) => s.etage === e.numero) as s}
		<section id={s.id} class="salle" aria-labelledby="t-{s.id}">
			<h3 id="t-{s.id}">{L(s.titre)}</h3>
			<p class="guide">🦉 <em>Minerve :</em> {L(s.guide)}</p>
			{#if s.oeuvres.length}
				<ol class="oeuvres">
					{#each s.oeuvres as o}
						<li class="carte">
							<h4><span class="annee">{o.annee}</span> {L(o.titre)} {#if o.fiction}<span class="badge" title={tr('Souvenir du futur (fiction)', 'Future memory (fiction)')}>✦ {tr('futur', 'future')}</span>{/if}</h4>
							<p>{L(o.texte)}</p>
							{#if o.lien}
								<p><a href={o.lien} target="_blank" rel="noopener noreferrer">{tr('Ouvrir le tableau mystère sur YouTube', 'Open the mystery painting on YouTube')}<span class="visuellement-cache"> ({tr('site tiers, nouvel onglet', 'third-party site, new tab')})</span></a> ↗</p>
							{/if}
							<button class="bouton secondaire" onclick={() => lire(o)}> {tr('Écouter', 'Listen')}<span class="visuellement-cache"> : {L(o.titre)}</span></button>
						</li>
					{/each}
				</ol>
			{/if}
			{#if s.escape}<p><a class="bouton" href="/escape"> {tr('Ouvrir le coffre des archives (escape game)', 'Open the archives vault (escape game)')}</a></p>{/if}
			{#if s.traversee}<p><a class="bouton" href="/traversee"> {tr('Faire la traversée sous la Manche', 'Take the Channel crossing')}</a></p>{/if}
			{#if s.id === 'hall'}<p><a class="bouton" href="/detective"> {tr('Passer le contrôle du gardien', 'Pass the guard’s check')}</a></p>{/if}
			{#if s.toit}
				<ul class="oeuvres">
					{#each constellations as c}
						<li class="carte"><h4>✦ {L(c.nom)}</h4><p>{L(c.texte)}</p></li>
					{/each}
				</ul>
			{/if}
		</section>
	{/each}
{/each}

<Partage texte={tr('Visitez le musée des réussites de l’Humanité (2006–2046) !', 'Visit the museum of humanity’s achievements (2006–2046)!')} />

<style>
	.petit { font-size: 1rem; margin: 0.5rem 0 0.2rem; }
	nav ul { margin: 0; }
	.salle { margin: 2rem 0; }
	.guide { color: var(--texte-doux); }
	.oeuvres { list-style: none; padding: 0; display: grid; gap: 0.8rem; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
	h4 { margin: 0 0 0.4rem; font-family: Georgia, serif; }
	.annee { color: var(--accent); }
	.badge { font-size: 0.75rem; background: var(--accent-2); color: #1d232b; padding: 0.1em 0.5em; border-radius: 999px; }
</style>
