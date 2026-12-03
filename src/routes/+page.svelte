<!--
	Page d'accueil : le musée des réussites de l'Humanité (sujet national 2026).
-->
<script>
	import { tr } from '#lib/i18n.js';
	import Partage from '#lib/rgpd/Partage.svelte';

	// Les modules du projet. Chaque carte = un défi.
	let modules = $derived([
		{ href: '/musee', icone: '🏛️', titre: tr('Le musée en 3D', 'The 3D museum'), texte: tr('Salles, étages, jardins et observatoire.', 'Rooms, floors, gardens and observatory.') },
		{ href: '/visite', icone: '♿', titre: tr('Visite accessible', 'Accessible tour'), texte: tr('Toutes les œuvres en version texte et audio.', 'Every artwork as text and audio.') },
		{ href: '/escape', icone: '🔐', titre: 'Escape game', texte: tr('4 énigmes de cybersécurité.', '4 cybersecurity puzzles.') },
		{ href: '/traversee', icone: '🚆', titre: tr('Traversée sous la Manche', 'Channel crossing'), texte: tr('35 minutes sous la mer, même hors ligne.', '35 minutes under the sea, even offline.') },
		{ href: '/detective', icone: '🕵️', titre: tr('L’inspecteur', 'The inspector'), texte: tr('Prouve que tu n’es pas une IA.', 'Prove you are not an AI.') }
	]);
</script>

<section class="hero">
	<p class="date">2006 — 2026 — 2046</p>
	<h1>{tr('Le musée des réussites de l’Humanité', 'The museum of humanity’s achievements')}</h1>
	<p>{tr('De retour de 2046, Minerve la chouette a sauvé nos souvenirs du futur avant qu’ils ne s’effacent. Visitez vingt ans de découvertes… et vingt ans à inventer.', 'Back from 2046, Minerve the owl saved our memories of the future before they faded. Visit twenty years of discoveries… and twenty years yet to invent.')}</p>
	<p class="boutons">
		<a class="bouton" href="/musee">🏛️ {tr('Entrer dans le musée', 'Enter the museum')}</a>
		<a class="bouton secondaire" href="/visite">♿ {tr('Visite accessible', 'Accessible tour')}</a>
	</p>
</section>

<div class="grille">
	{#each modules as m}
		<a class="carte module" href={m.href}>
			<span class="icone" aria-hidden="true">{m.icone}</span>
			<h2>{m.titre}</h2>
			<p>{m.texte}</p>
		</a>
	{/each}
</div>

<Partage texte={tr('Visitez le musée des réussites de l’Humanité (2006–2046) !', 'Visit the museum of humanity’s achievements (2006–2046)!')} />

<style>
	.hero { padding: 2rem 0 1rem; }
	.date { letter-spacing: 0.3em; color: var(--accent); font-weight: 700; margin: 0; }
	.boutons { display: flex; gap: 0.6rem; flex-wrap: wrap; }
	.hero h1 { font-family: Georgia, serif; font-size: clamp(1.8rem, 5vw, 2.8rem); margin: 0 0 0.5rem; }
	.grille { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; }
	.module { text-decoration: none; color: var(--texte); transition: transform 0.2s; }
	.module:hover { transform: translateY(-4px); }
	.module h2 { margin: 0.4rem 0; font-size: 1.15rem; color: var(--accent); }
	.module p { margin: 0; color: var(--texte-doux); }
	.icone { font-size: 2rem; }
</style>
