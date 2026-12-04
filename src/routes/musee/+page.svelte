<!--
	🏛️ LE MUSÉE 3D — page principale du sujet national.
	La scène 3D vient de #lib/musee/moteur.js (chargé seulement dans le navigateur).
	Cette page gère tout ce qui est « interface » par-dessus la 3D :
	écran d'accueil, barre du haut, panneaux des œuvres, ascenseur, télescope,
	bulles des visiteurs, et les défis (gardien détective, escape game, quiz).
-->
<script>
	import { onMount } from 'svelte';
	import { tr } from '#lib/i18n.js';
	import { reglages } from '#lib/etat.svelte.js';
	import { dire, aide } from '#lib/mascotte/mascotte.svelte.js';
	import { etages } from '#lib/musee/plan.js';
	import EscapeGame from '#lib/escape/EscapeGame.svelte';
	import Detective from '#lib/detective/Detective.svelte';
	import Quiz from '#lib/traversee/Quiz.svelte';
	import Partage from '#lib/rgpd/Partage.svelte';

	const L = (o) => (o ? (reglages.langue === 'en' ? o.en : o.fr) : ''); // texte dans la bonne langue

	let conteneur;
	let musee = $state(null); // l'API du moteur 3D
	let pret = $state(false); // shaders compilés : on peut entrer
	let erreur3D = $state(false);
	let accueil = $state(true); // écran d'introduction
	let salle = $state(null);
	let cible = $state(null);
	let bulle = $state(null);
	let panneau = $state(null); // ce qui est ouvert : { type, ... }
	let etape = $state(-1); // n° d'étape de la visite guidée (-1 = pas de visite)
	let lectureAuto = $state(false); // lire les cartels à voix haute
	let constellation = $state(null);
	let ascenseur = $state(null); // { etape, etage, vers } pendant un trajet en ascenseur
	let boutonsAscenseur = $state(null);
	const sallesVues = new Set();

	onMount(() => {
		let detruit = false;
		// Un clic sur Minerve redonne le conseil de la salle où l'on se trouve
		aide.fournisseur = () => (salle ? L(salle.guide) : tr('Entre dans le musée, je t’attends dans le hall !', 'Come in, I’m waiting in the hall!'));
		// Three.js est lourd : on ne le charge que sur cette page, et seulement dans le navigateur
		import('#lib/musee/moteur.js')
			.then(({ creerMusee }) => {
				if (detruit) return;
				musee = creerMusee(conteneur, {
					surSalle(s) {
						salle = s;
						if (!sallesVues.has(s.id) && !accueil) {
							sallesVues.add(s.id);
							dire(L(s.guide), 'joie', 9000, 'conseil');
						}
					},
					surCible: (c) => (cible = c),
					surBulle: (b) => (bulle = b),
					surInteraction: ouvrir,
					surAscenseur
				});
				musee.activer(false);
				musee.pret.then(() => (pret = true));
				// Outil de test : /musee?debug donne accès au moteur dans la console (window.musee)
				if (location.search.includes('debug')) window.musee = musee;
			})
			.catch((e) => {
				console.error(e);
				erreur3D = true;
			});
		return () => {
			detruit = true;
			aide.fournisseur = null;
			musee?.detruire();
			speechSynthesis?.cancel();
		};
	});

	function entrer() {
		accueil = false;
		musee?.activer(true);
		if (salle) {
			sallesVues.add(salle.id);
			dire(L(salle.guide), 'joie', 10000, 'conseil');
		}
		conteneur.querySelector('canvas')?.focus();
	}

	/** Ouvre un panneau selon l'objet cliqué */
	function ouvrir(interaction) {
		// Tableau « lien » (easter egg) : simple lien vers un site tiers, ouvert dans un nouvel onglet.
		// Rien n'est chargé depuis ce site avant ce clic (pas de vidéo intégrée → pas de cookie tiers).
		if (interaction.type === 'lien') {
			window.open(interaction.oeuvre.lien, '_blank', 'noopener,noreferrer');
			dire(tr('Hé hé… tu t’es fait avoir ! Le lien s’est ouvert dans un nouvel onglet.', 'Hehe… gotcha! The link opened in a new tab.'), 'joie', 5000);
			return;
		}
		if (interaction.type === 'ascenseur') return musee.appelerAscenseur(); // séquence animée
		panneau = interaction;
		musee?.activer(false);
		if (interaction.type === 'oeuvre' && lectureAuto) lire(interaction.oeuvre);
		if (interaction.type === 'gardien') dire(tr('Courage ! Réponds comme un humain… c’est-à-dire comme toi.', 'Courage! Answer like a human… like yourself.'), 'inquiete', 5000);
	}

	function fermer() {
		panneau = null;
		etape = -1;
		speechSynthesis?.cancel();
		if (constellation) {
			constellation = null;
			musee?.regarderCiel(null);
		}
		musee?.activer(true);
		conteneur.querySelector('canvas')?.focus();
	}

	// --- Visite guidée : on passe d'œuvre en œuvre ---
	function visiteGuidee(n = 0) {
		const e = musee.allerEtape(n);
		if (!e) return fermer();
		etape = n;
		panneau = { type: 'oeuvre', oeuvre: e.oeuvre, salle: e.salle };
		musee.activer(false);
		if (lectureAuto) lire(e.oeuvre);
	}

	// --- Lecture à voix haute (synthèse vocale du navigateur, fonctionne hors ligne) ---
	function lire(oeuvre) {
		if (!('speechSynthesis' in window)) return;
		speechSynthesis.cancel();
		const texte = `${oeuvre.annee}. ${L(oeuvre.titre)}. ${L(oeuvre.texte)}`;
		const voix = new SpeechSynthesisUtterance(texte);
		voix.lang = reglages.langue === 'en' ? 'en-GB' : 'fr-FR';
		speechSynthesis.speak(voix);
	}

	// --- Ascenseur : le moteur raconte chaque étape (appel, choix, trajet, arrivée, fin)
	function surAscenseur(e) {
		ascenseur = e.etape === 'fin' ? null : e;
		if (e.etape === 'choix') setTimeout(() => boutonsAscenseur?.querySelector('button')?.focus(), 50);
		if (e.etape === 'arrivee') dire(tr(`Ding ! ${L(etages[e.etage].nom)}.`, `Ding! ${L(etages[e.etage].nom)}.`), 'joie', 3000);
		if (e.etape === 'fin') conteneur.querySelector('canvas')?.focus();
	}

	function regarder(c) {
		constellation = c;
		musee.regarderCiel(c.id);
	}

	const libelleCible = (c) => {
		if (!c) return '';
		if (c.type === 'oeuvre') return L(c.oeuvre.titre);
		return { lien: tr('Un tableau mystère… (ouvre YouTube)', 'A mystery painting… (opens YouTube)'), ascenseur: tr('Ascenseur', 'Lift'), gardien: tr('Parler au gardien', 'Talk to the guard'), escape: tr('Terminal des archives', 'Archive terminal'), traversee: tr('Maquette du tunnel', 'Tunnel model'), telescope: tr('Télescope', 'Telescope') }[c.type];
	};
</script>

<svelte:head><title>{tr('Le musée des réussites de l’Humanité', 'The museum of humanity’s achievements')}</title></svelte:head>

<svelte:window onkeydown={(e) => {
	if (e.key !== 'Escape') return;
	if (panneau) fermer();
	else if (ascenseur?.etape === 'choix') musee.choisirEtage(ascenseur.etage); // Échap = ressortir
}} />

<div class="musee">
	<div class="vue" bind:this={conteneur}></div>

	<!-- Barre du haut -->
	<div class="barre">
		<a class="bouton secondaire" href="/">← {tr('Sortir', 'Exit')}</a>
		<p class="salle" aria-live="polite">{salle ? `${L(etages[salle.etage].nom)} · ${L(salle.titre)}` : ''}</p>
		<div class="actions">
			<button class="bouton secondaire" onclick={() => visiteGuidee(0)} disabled={!musee || accueil || ascenseur}>🎧 {tr('Visite guidée', 'Guided tour')}</button>
			<a class="bouton secondaire" href="/visite">{tr('Visite 2D', '2D tour')}</a>
		</div>
	</div>

	<!-- Viseur + invitation à examiner -->
	{#if !accueil && !panneau}
		<div class="viseur" aria-hidden="true"></div>
		{#if cible}
			<p class="invite">{libelleCible(cible)} — <kbd>E</kbd> / {tr('clic', 'click')}</p>
		{/if}
	{/if}

	<!-- Bulle d'un visiteur (easter egg) -->
	{#if bulle && !panneau && !accueil}
		<div class="bulle-pnj" style="left: {bulle.x}px; top: {bulle.y}px">{L(bulle.donnees)}</div>
	{/if}

	<!-- Écran d'accueil : le voyage dans le temps -->
	{#if accueil}
		<div class="voile">
			<section class="carte intro" aria-labelledby="titre-intro">
				<p class="date">2046 → 2026</p>
				<h1 id="titre-intro">{tr('Le musée des réussites de l’Humanité', 'The museum of humanity’s achievements')}</h1>
				<p>{tr(
					'Tu reviens de 2046. Tes souvenirs du futur s’effacent déjà… Heureusement, Minerve la chouette a tout rangé dans ce musée : vingt ans de découvertes, d’inventions et d’aventures humaines, de 2006 à 2046.',
					'You are back from 2046. Your memories of the future are already fading… Luckily, Minerve the owl stored everything in this museum: twenty years of discoveries, inventions and human adventures, from 2006 to 2046.'
				)}</p>
				<ul class="aide">
					<li> {tr('Clique sur la vue pour regarder avec la souris (Échap pour libérer)', 'Click the view to look around with the mouse (Esc to release)')}</li>
					<li> {tr('Z Q S D, W A S D ou les flèches pour marcher, Maj pour courir', 'W A S D or arrow keys to walk, Shift to run')}</li>
					<li> {tr('E ou clic pour examiner une œuvre', 'E or click to examine an artwork')}</li>
					<li> {tr('Sur téléphone : glisse à gauche pour marcher, à droite pour regarder, touche une œuvre', 'On a phone: swipe left side to walk, right side to look, tap an artwork')}</li>
				</ul>
				<label><input type="checkbox" bind:checked={lectureAuto} /> {tr('Lire les cartels à voix haute', 'Read labels aloud')}</label>
				<div class="boutons">
					{#if erreur3D}
						<p role="alert">{tr('La 3D ne fonctionne pas sur cet appareil.', '3D does not work on this device.')}</p>
					{:else}
						<button class="bouton" onclick={entrer} disabled={!pret}>{pret ? tr('Entrer dans le musée', 'Enter the museum') : tr('Construction du musée…', 'Building the museum…')}</button>
					{/if}
					<a class="bouton secondaire" href="/visite"> {tr('Visite accessible (2D)', 'Accessible tour (2D)')}</a>
				</div>
			</section>
		</div>
	{/if}

	<!-- Panneaux -->
	{#if panneau && !constellation}
		<div class="voile" role="presentation" onclick={(e) => e.target === e.currentTarget && fermer()}>
			<div class="carte panneau" role="dialog" aria-modal="true" aria-label={libelleCible(panneau)}>
				<button class="fermer" onclick={fermer} aria-label={tr('Fermer', 'Close')}>✕</button>

				{#if panneau.type === 'oeuvre'}
					{@const o = panneau.oeuvre}
					<p class="annee">{o.annee} {#if o.fiction}<span class="badge">✦ {tr('Souvenir du futur (fiction)', 'Future memory (fiction)')}</span>{/if}</p>
					<h2>{L(o.titre)}</h2>
					<p class="salle-oeuvre">{L(panneau.salle.titre)}</p>
					<p>{L(o.texte)}</p>
					<div class="boutons">
						<button class="bouton secondaire" onclick={() => lire(o)}> {tr('Écouter', 'Listen')}</button>
						{#if etape >= 0}
							<button class="bouton" onclick={() => visiteGuidee(etape + 1)} disabled={etape + 1 >= musee.nombreEtapes()}>{tr('Œuvre suivante', 'Next artwork')} → ({etape + 1}/{musee.nombreEtapes()})</button>
						{/if}
					</div>
				{:else if panneau.type === 'gardien'}
					<Detective gardien />
				{:else if panneau.type === 'escape'}
					<EscapeGame />
				{:else if panneau.type === 'traversee'}
					<h2> {tr('La traversée sous la Manche', 'The Channel crossing')}</h2>
					<p>{tr('Inauguré en 1994, le tunnel relie la France et l’Angleterre en 35 minutes. Fais la traversée : elle fonctionne même sans réseau !', 'Opened in 1994, the tunnel links France and England in 35 minutes. Take the crossing: it works even offline!')}</p>
					<a class="bouton" href="/traversee">▶ {tr('Lancer la traversée', 'Start the crossing')}</a>
					<hr />
					<Quiz />
				{:else if panneau.type === 'telescope'}
					<h2> {tr('Le télescope', 'The telescope')}</h2>
					<p>{tr('Choisis une constellation à observer :', 'Choose a constellation to observe:')}</p>
					<div class="boutons colonne">
						{#each musee.constellations as c}
							<button class="bouton secondaire" onclick={() => regarder(c)}>✦ {L(c.nom)}</button>
						{/each}
					</div>
				{/if}

				{#if panneau.type === 'oeuvre' || panneau.type === 'escape'}
					<Partage texte={panneau.type === 'oeuvre' ? `${L(panneau.oeuvre.titre)} (${panneau.oeuvre.annee}) — ${tr('vu au musée des réussites de l’Humanité', 'seen at the museum of humanity’s achievements')}` : undefined} />
				{/if}
			</div>
		</div>
	{/if}

	<!-- Ascenseur : écran d'étage pendant le trajet, tableau de boutons dans la cabine -->
	{#if ascenseur}
		<p class="ecran-etage" role="status">
			{#if ascenseur.vers !== undefined && ascenseur.vers !== ascenseur.etage}{ascenseur.vers > ascenseur.etage ? '▲' : '▼'}{/if}
			<strong>{ascenseur.etage}</strong> · {L(etages[ascenseur.etage].nom)}
		</p>
	{/if}
	{#if ascenseur?.etape === 'choix'}
		<section class="tableau-ascenseur" aria-label={tr('Boutons de l’ascenseur', 'Lift buttons')} bind:this={boutonsAscenseur}>
			<p>{tr('Quel étage ?', 'Which floor?')}</p>
			{#each [...etages].reverse() as e}
				<button onclick={() => musee.choisirEtage(e.numero)} aria-current={e.numero === ascenseur.etage ? 'true' : undefined}>
					<span class="rond">{e.numero}</span> {e.numero === ascenseur.etage ? tr('Ouvrir et sortir', 'Open and exit') : L(e.nom)}
				</button>
			{/each}
		</section>
	{/if}

	<!-- Observation au télescope : vue dans l'oculaire (cercle, réticule, graduations) + petite carte en bas -->
	{#if constellation}
		<div class="oculaire" aria-hidden="true">
			<div class="lentille"></div>
			<div class="graduations"></div>
			<span class="reglage">×60 · {tr('lunette de laiton, 1889', 'brass refractor, 1889')} · Az {constellation.azimut}° · {tr('Haut.', 'Alt.')} {constellation.hauteur}°</span>
		</div>
	{/if}
	{#if constellation}
		<section class="carte ciel" aria-live="polite">
			<h2>✦ {L(constellation.nom)}</h2>
			<p>{L(constellation.texte)}</p>
			<div class="boutons">
				{#each musee.constellations as c}
					<button class="bouton secondaire" class:actif={c.id === constellation.id} onclick={() => regarder(c)}>{L(c.nom).split(' (')[0]}</button>
				{/each}
				<button class="bouton" onclick={fermer}>{tr('Quitter le télescope', 'Leave the telescope')}</button>
			</div>
		</section>
	{/if}
</div>

<style>
	.oculaire { position: absolute; inset: 0; pointer-events: none; --r: min(36vmin, 46vw); }
	/* tout est noir autour du cercle de l'oculaire, avec un bord flou comme dans une vraie lunette */
	.oculaire::before {
		content: ''; position: absolute; inset: 0;
		background: radial-gradient(circle at 50% 50%, transparent 0 calc(var(--r) - 6px), rgb(0 0 0 / 0.85) var(--r), #000 calc(var(--r) + 14px));
		animation: mise-au-point 1.1s ease-out;
	}
	.lentille, .graduations {
		position: absolute; left: 50%; top: 50%; width: calc(var(--r) * 2); height: calc(var(--r) * 2);
		transform: translate(-50%, -50%); border-radius: 50%;
	}
	/* reflet bleuté du verre et bague de laiton */
	.lentille {
		background: radial-gradient(circle at 35% 30%, rgb(160 200 255 / 0.08), transparent 45%);
		box-shadow: 0 0 0 3px rgb(201 162 39 / 0.75), inset 0 0 50px rgb(0 0 0 / 0.75);
	}
	/* graduations tous les 10° sur le bord intérieur */
	.graduations {
		background: repeating-conic-gradient(rgb(242 193 78 / 0.75) 0 0.5deg, transparent 0.5deg 10deg);
		-webkit-mask: radial-gradient(circle, transparent 0 calc(var(--r) - 14px), #000 calc(var(--r) - 13px) calc(var(--r) - 3px), transparent calc(var(--r) - 2px));
		mask: radial-gradient(circle, transparent 0 calc(var(--r) - 14px), #000 calc(var(--r) - 13px) calc(var(--r) - 3px), transparent calc(var(--r) - 2px));
	}
	/* réticule : croix fine et petit cercle central */
	.lentille::before, .lentille::after { content: ''; position: absolute; background: rgb(255 80 60 / 0.55); }
	.lentille::before { left: 8%; right: 8%; top: 50%; height: 1px; }
	.lentille::after { top: 8%; bottom: 8%; left: 50%; width: 1px; }
	.reglage {
		position: absolute; left: 50%; top: calc(50% - var(--r) - 24px); transform: translateX(-50%);
		font: 0.8rem/1 ui-monospace, monospace; color: #f2c14e; letter-spacing: 0.08em; white-space: nowrap;
	}
	@keyframes mise-au-point { from { opacity: 0; filter: blur(6px); } }
	@media (prefers-reduced-motion: reduce) { .oculaire::before { animation: none; } }
	.musee { position: fixed; inset: 0; z-index: 40; background: #0b0e17; color: #f4efe2; }
	.vue { position: absolute; inset: 0; }
	.vue :global(canvas) { display: block; touch-action: none; outline: none; }
	.barre {
		position: absolute; top: 0; left: 0; right: 0; display: flex; gap: 0.6rem; align-items: center;
		padding: 0.6rem 1rem; background: linear-gradient(rgb(0 0 0 / 0.65), transparent); flex-wrap: wrap;
	}
	.barre .bouton { --accent: #f2c14e; color: #f2c14e; border-color: #f2c14e; font-size: 0.85rem; padding: 0.35em 0.8em; background: rgb(0 0 0 / 0.35); }
	.salle { flex: 1; margin: 0; font-family: Georgia, serif; font-size: 1rem; text-shadow: 0 1px 3px #000; min-width: 10rem; }
	.actions { display: flex; gap: 0.5rem; }
	.viseur { position: absolute; left: 50%; top: 50%; width: 8px; height: 8px; margin: -4px; border-radius: 50%; border: 2px solid rgb(255 255 255 / 0.8); pointer-events: none; }
	.invite { position: absolute; left: 50%; top: calc(50% + 24px); transform: translateX(-50%); margin: 0; background: rgb(0 0 0 / 0.6); padding: 0.3rem 0.8rem; border-radius: 999px; pointer-events: none; white-space: nowrap; }
	.invite kbd { border: 1px solid #f2c14e; border-radius: 4px; padding: 0 0.3em; }
	.bulle-pnj {
		position: absolute; transform: translate(-50%, -100%); max-width: 240px; pointer-events: none;
		background: #f4efe2; color: #1d232b; padding: 0.5rem 0.8rem; border-radius: 14px; font-size: 0.9rem; box-shadow: 0 4px 14px rgb(0 0 0 / 0.4);
	}
	.voile { position: absolute; inset: 0; background: rgb(5 8 22 / 0.72); display: grid; place-items: center; padding: 1rem; overflow-y: auto; }
	.panneau { color: var(--texte); }
	.intro, .panneau { max-width: 640px; width: 100%; position: relative; max-height: calc(100dvh - 2rem); overflow-y: auto; }
	.intro { text-align: left; background: #f6f1e4; color: #1d232b; border: 3px double #c9a227; }
	.intro h1 { font-family: Georgia, serif; font-size: clamp(1.5rem, 4vw, 2.2rem); margin: 0.2rem 0 0.8rem; }
	.date { margin: 0; letter-spacing: 0.3em; color: #8a6d12; font-weight: 700; }
	.aide { padding-left: 1.2rem; font-size: 0.92rem; }
	.boutons { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 1rem; align-items: center; }
	.colonne { flex-direction: column; align-items: stretch; }
	.panneau h2 { font-family: Georgia, serif; margin: 0.2rem 0; }
	.annee { margin: 0; font-weight: 700; color: var(--accent); }
	.badge { font-size: 0.8rem; background: var(--accent-2); color: #1d232b; padding: 0.1em 0.5em; border-radius: 999px; margin-left: 0.4rem; }
	.salle-oeuvre { color: var(--texte-doux); font-style: italic; margin-top: 0; }
	.fermer { position: absolute; top: 0.6rem; right: 0.6rem; border: 0; background: none; font-size: 1.2rem; cursor: pointer; color: var(--texte); }
	.ecran-etage {
		position: absolute; top: 3.4rem; left: 50%; transform: translateX(-50%); margin: 0;
		background: #120c02; color: #ffb347; border: 2px solid #b08d3c; border-radius: 8px;
		padding: 0.3rem 1rem; font-family: 'Courier New', monospace; font-size: 1.1rem; text-shadow: 0 0 6px #ff8c00;
	}
	.ecran-etage strong { font-size: 1.5rem; }
	.tableau-ascenseur {
		position: absolute; right: 1.5rem; top: 50%; transform: translateY(-50%); display: flex; flex-direction: column; gap: 0.5rem;
		background: linear-gradient(160deg, #d9bd72, #a5822f); padding: 1rem; border-radius: 12px; box-shadow: 0 6px 24px rgb(0 0 0 / 0.5);
		border: 2px solid #f2dc9a; min-width: 13rem;
	}
	.tableau-ascenseur p { margin: 0; color: #2a1c08; font-weight: 700; text-align: center; }
	.tableau-ascenseur button {
		display: flex; align-items: center; gap: 0.6rem; border: 0; border-radius: 999px; cursor: pointer;
		background: rgb(42 28 8 / 0.15); color: #2a1c08; font: inherit; font-weight: 600; padding: 0.35rem 0.9rem 0.35rem 0.35rem; text-align: left;
	}
	.tableau-ascenseur button:hover, .tableau-ascenseur button:focus-visible { background: rgb(42 28 8 / 0.3); outline: 2px solid #2a1c08; }
	.tableau-ascenseur .rond {
		display: grid; place-items: center; width: 2.1rem; height: 2.1rem; border-radius: 50%;
		background: #f4efe2; border: 3px solid #7a5c1a; font-family: Georgia, serif; font-size: 1.1rem; box-shadow: 0 0 8px #ffb347;
	}
	.tableau-ascenseur button[aria-current] .rond { background: #ffb347; }
	.ciel { position: absolute; left: 1rem; right: 1rem; bottom: 1rem; max-width: 560px; margin: auto; background: rgb(10 14 30 / 0.85); color: #f4efe2; border-color: #c9a227; }
	.ciel h2 { margin: 0; font-family: Georgia, serif; color: #f2c14e; }
	.ciel .bouton { font-size: 0.85rem; }
	.ciel .bouton.secondaire { color: #f2c14e; border-color: #f2c14e; }
	.ciel .bouton.actif { background: #f2c14e; color: #1d232b; }
</style>
