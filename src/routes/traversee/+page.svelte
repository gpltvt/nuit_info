<!--
	 Mode « Traversée sous la Manche » (défi Eurotunnel)
	- Une animation du trajet (Animation.svelte : la Manche en coupe + la vue par la fenêtre),
	  en vitesse réelle ou accélérée, déclenche des événements :
	  tunnel → mode sombre, frontière → anglais, secousses, coupure réseau.
	- Tout fonctionne hors ligne grâce au service worker (src/service-worker.js).
	- Activités familiales sans connexion : quiz, escape game, détective.
-->
<script>
	import { onDestroy } from 'svelte';
	import { tr } from '#lib/i18n.js';
	import { reglages, reseau, appliquerReglages } from '#lib/etat.svelte.js';
	import { dire } from '#lib/mascotte/mascotte.svelte.js';
	import Quiz from '#lib/traversee/Quiz.svelte';
	import Animation from '#lib/traversee/Animation.svelte';
	import { scenarioPour, DUREE_MINUTES } from '#lib/traversee/scenario.js';

	let minute = $state(0); // nombre à virgule : le train avance en continu
	let enRoute = $state(false);
	let accelere = $state(true); // accéléré : 1 minute de trajet = 2 secondes
	let journal = $state([]); // événements déjà passés
	let secousses = $state(0); // +1 à chaque secousse : l'animation tremble
	let sens = $state('fr-uk'); // 'fr-uk' : France → Royaume-Uni, 'uk-fr' : Royaume-Uni → France
	let scenario = $derived(scenarioPour(sens));
	let minuteur, debut, derniere;

	let minuteEntiere = $derived(Math.floor(minute));
	let sousLaMer = $derived(minute >= 3 && minute < 32);

	function demarrer() {
		minute = 0;
		journal = [];
		derniere = -1;
		debut = Date.now();
		enRoute = true;
		avancer();
		// toutes les 1/4 s (marche aussi si l'onglet passe en arrière-plan : on rattrape)
		minuteur = setInterval(avancer, 250);
	}

	function avancer() {
		const msParMinute = accelere ? 2000 : 60000;
		minute = Math.min(DUREE_MINUTES, (Date.now() - debut) / msParMinute);
		// on joue chaque minute passée une seule fois, dans l'ordre
		while (derniere < Math.floor(minute)) declencher(++derniere);
		if (minute >= DUREE_MINUTES) arreter();
	}

	function arreter() {
		clearInterval(minuteur);
		enRoute = false;
	}

	/** Joue tous les événements prévus à cette minute */
	function declencher(m) {
		for (const ev of scenario.filter((e) => e.minute === m)) {
			appliquer(ev);
			const texte = reglages.langue === 'en' ? ev.en : ev.fr;
			journal = [{ minute: m, texte }, ...journal];
			dire(texte, ev.type === 'secousse' ? 'surprise' : 'neutre', 6000, 'alerte'); // changement d'état : toujours annoncé
		}
	}

	function appliquer(ev) {
		switch (ev.type) {
			case 'tunnel':
				reglages.theme = 'sombre';
				break;
			case 'frontiere':
				if (!ev.langue) reglages.langue = reglages.langue === 'fr' ? 'en' : 'fr';
				break;
			case 'secousse':
				secouer();
				break;
			case 'reseau':
				reseau.enLigne = false; // simulation : affiche le bandeau hors ligne
				break;
			case 'sortie':
				reglages.theme = 'clair';
				reseau.enLigne = navigator.onLine; // on revient à l'état réel
				break;
		}
		if (ev.langue) reglages.langue = ev.langue; // langue du pays où l'on se trouve
		appliquerReglages();
	}

	function secouer() {
		secousses++;
		document.body.classList.remove('tremble');
		void document.body.offsetWidth; // astuce pour relancer l'animation CSS
		document.body.classList.add('tremble');
		navigator.vibrate?.([100, 50, 100]); // vibre sur les téléphones compatibles
	}

	onDestroy(arreter);

</script>

<svelte:head><title>{tr('Traversée sous la Manche', 'Channel crossing')}</title></svelte:head>

<h1> {tr('Traversée sous la Manche', 'Channel crossing')}</h1>
<p>{tr('35 minutes sous la mer, avec ou sans réseau. Installe le site (menu du navigateur → « Installer ») pour l’emporter.', '35 minutes under the sea, with or without network. Install the site (browser menu → “Install”) to take it with you.')}</p>

<!-- Le trajet -->
<section class="carte trajet" class:sousLaMer>
	<Animation {minute} {secousses} {sens} />
	<div class="rail" role="progressbar" aria-valuemin="0" aria-valuemax={DUREE_MINUTES} aria-valuenow={minuteEntiere} aria-label={tr('Avancement du trajet', 'Journey progress')}>
		<span class="avance" style="width: {(minute / DUREE_MINUTES) * 100}%"></span>
	</div>
	<p class="minute">{minuteEntiere} / {DUREE_MINUTES} min {sousLaMer ? '🌊' : '☀️'}</p>

	{#if enRoute}
		<button class="bouton secondaire" onclick={arreter}>⏹ {tr('Arrêter', 'Stop')}</button>
	{:else}
		<fieldset class="sens">
			<legend>{tr('Sens du trajet', 'Direction')}</legend>
			<label><input type="radio" bind:group={sens} value="fr-uk" /> 🇫🇷 {tr('France → Royaume-Uni', 'France → United Kingdom')}</label>
			<label><input type="radio" bind:group={sens} value="uk-fr" /> 🇬🇧 {tr('Royaume-Uni → France', 'United Kingdom → France')}</label>
		</fieldset>
		<label><input type="checkbox" bind:checked={accelere} /> {tr('Mode accéléré (1 min = 2 s)', 'Fast mode (1 min = 2 s)')}</label>
		<button class="bouton" onclick={demarrer}>▶ {tr('Démarrer la traversée', 'Start the crossing')}</button>
	{/if}
	<button class="bouton secondaire" onclick={secouer}> {tr('Tester une secousse', 'Test a shake')}</button>

	{#if journal.length}
		<ul class="journal" aria-live="polite">
			{#each journal as ligne}
				<li><strong>{ligne.minute} min</strong> — {ligne.texte}</li>
			{/each}
		</ul>
	{/if}
</section>

<!-- Activités hors ligne -->
<h2> {tr('Activités sans connexion', 'Offline activities')}</h2>
<div class="activites">
	<section class="carte"><Quiz /></section>
	<a class="carte lien" href="/escape"> <strong>Escape game</strong><br />{tr('4 énigmes à résoudre en famille', '4 puzzles to solve as a family')}</a>
	<a class="carte lien" href="/detective"> <strong>{tr('L’inspecteur', 'The inspector')}</strong><br />{tr('Qui est humain dans la famille ?', 'Who is human in the family?')}</a>
</div>

<style>
	.trajet { transition: background 0.6s; }
	.trajet.sousLaMer { background: linear-gradient(180deg, #0b2a44, #06131f); color: #e8edf2; }
	.rail { height: 0.5rem; background: var(--bord); border-radius: 999px; overflow: hidden; }
	.avance { display: block; height: 100%; background: #d1344b; }
	.minute { font-weight: 700; font-size: 1.2rem; }
	.journal { max-height: 12rem; overflow-y: auto; padding-left: 1.2rem; font-size: 0.9rem; }
	.activites { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }
	.lien { text-decoration: none; color: var(--texte); }
	label { margin-right: 0.5rem; }
	.sens { border: 1px solid var(--bord); border-radius: 8px; margin: 0.5rem 0; }
</style>
