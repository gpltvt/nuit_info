<!--
	🕵️ Composant « inspecteur » (page /detective ET gardien du musée).
	L'inspecteur soupçonne le visiteur d'être une IA (défi DELIWRAPP).
	6 questions, analyse de chaque réponse, relances ciblées quand une réponse est suspecte,
	verdict argumenté avec son degré de certitude et ce qui fait hésiter l'inspecteur.
	On peut quitter à tout moment (bouton, touche Échap, ou en écrivant « stop »).
-->
<script>
	import { tick } from 'svelte';
	import { tr } from '#lib/i18n.js';
	import { reglages } from '#lib/etat.svelte.js';
	import { dire } from '#lib/mascotte/mascotte.svelte.js';
	import { questions, analyserReponse, verdict, choisirRelance, verifierRelance } from '#lib/detective/moteur.js';
	import Partage from '#lib/rgpd/Partage.svelte';

	let { gardien = false } = $props(); // true = version « gardien du musée »

	const L = (o) => (reglages.langue === 'en' ? o.en : o.fr); // choisit fr/en dans un objet

	let etape = $state('accueil'); // 'accueil' | 'interrogatoire' | 'verdict' | 'parti'
	let messages = $state([]); // fil de discussion { auteur: 'inspecteur'|'moi', texte }
	let numero = $state(0);
	let saisie = $state('');
	let analyses = $state([]);
	let resultat = $state(null);
	let enRelance = $state(false); // true = l'inspecteur creuse une réponse suspecte
	let relances = new Set(); // indices déjà creusés (pas deux fois la même relance)
	let relanceEnCours = ''; // règle de la relance posée
	let filElt;
	let champ; // le champ de saisie : on y remet le curseur à chaque question

	// Mesures du comportement pendant la saisie (remises à zéro à chaque question)
	let mesures = { debut: 0, frappes: 0, retours: 0, colle: false };

	async function parler(auteur, texte) {
		messages = [...messages, { auteur, texte }];
		await tick();
		filElt?.scrollTo({ top: filElt.scrollHeight, behavior: 'smooth' });
	}

	function commencer() {
		etape = 'interrogatoire';
		messages = [];
		analyses = [];
		numero = 0;
		enRelance = false;
		relances = new Set();
		parler('inspecteur', tr('Asseyez-vous. J’ai quelques questions… et de sérieux doutes à votre sujet.', 'Sit down. I have a few questions… and serious doubts about you.'));
		poser();
		dire(tr('Je reste à côté de toi. Courage !', 'I’m right next to you. Good luck!'), 'inquiete', 4000);
	}

	async function poser(question = questions[numero]) {
		parler('inspecteur', L(question));
		mesures = { debut: 0, frappes: 0, retours: 0, colle: false };
		await tick();
		champ?.focus(); // on peut répondre tout de suite, sans cliquer dans le champ
	}

	function surTouche(e) {
		if (!mesures.debut) mesures.debut = performance.now();
		mesures.frappes++;
		if (e.key === 'Backspace') mesures.retours++;
		if (e.key === 'Escape') quitter();
	}

	async function envoyer(e) {
		e.preventDefault();
		const texte = saisie.trim();
		if (!texte) return;
		saisie = '';
		if (/^(stop|quitter|quit|exit)$/i.test(texte)) return quitter();

		await parler('moi', texte);
		const mesure = { ...mesures, dureeMs: performance.now() - (mesures.debut || performance.now()) };
		const analyse = analyserReponse(texte, mesure, enRelance ? -1 : numero);
		// Réponse à une relance : l'inspecteur vérifie qu'on a fait ce qu'il demandait
		const verif = enRelance ? verifierRelance(relanceEnCours, texte, mesure) : null;
		if (verif) {
			analyse.points += verif.points;
			analyse.remarques.push(verif);
		}
		analyses = [...analyses, analyse];

		// L'inspecteur commente (le résultat de sa vérification, sinon la remarque la plus parlante)
		const remarque = verif ?? [...analyse.remarques].sort((a, b) => Math.abs(b.points) - Math.abs(a.points))[0];
		await parler('inspecteur', remarque ? L(remarque) : tr('Hmm. Je note.', 'Hmm. Noted.'));

		// Enquête : une réponse suspecte → une question de relance ciblée sur l'indice
		if (!enRelance) {
			const relance = choisirRelance(analyse, relances);
			if (relance) {
				relances.add(relance.regle);
				relanceEnCours = relance.regle;
				enRelance = true;
				return poser(relance);
			}
		}
		enRelance = false;
		numero++;
		if (numero < questions.length) poser();
		else finir();
	}

	function finir() {
		resultat = verdict(analyses);
		etape = 'verdict';
		dire(
			resultat.conclusion.niveau === 'humain' ? tr('Ouf ! Je savais que tu étais humain·e.', 'Phew! I knew you were human.') : tr('Euh… tu m’expliques ?', 'Uh… care to explain?'),
			resultat.conclusion.niveau === 'humain' ? 'joie' : 'surprise'
		);
	}

	function quitter() {
		etape = 'parti';
		dire(tr('Bien joué, on s’est échappé·es ! 🏃', 'Nice, we escaped! 🏃'), 'joie', 4000);
	}
</script>

<h2 class="titre">🕵️ {gardien ? tr('Le gardien du musée', 'The museum guard') : tr('L’inspecteur', 'The inspector')}</h2>

{#if etape === 'accueil' || etape === 'parti'}
	<section class="carte">
		{#if etape === 'parti'}
			<p>{tr('Tu as quitté l’interrogatoire. L’inspecteur grommelle, mais respecte ton choix.', 'You left the interrogation. The inspector grumbles but respects your choice.')}</p>
		{/if}
		{#if gardien}
			<p>{tr(
				`Halte ! Depuis 2046, des IA du futur essaient d’entrer dans le musée en se faisant passer pour des visiteurs. Je vais te poser ${questions.length} questions. Tes réponses restent dans ton navigateur.`,
				`Halt! Since 2046, future AIs have been sneaking into the museum disguised as visitors. I will ask you ${questions.length} questions. Your answers stay in your browser.`
			)}</p>
		{:else}
		<p>{tr(
			`L’inspecteur est persuadé que tu es une IA déguisée. Il va te poser ${questions.length} questions et observer ta façon de répondre. Tes réponses restent dans ton navigateur.`,
			`The inspector is convinced you are an AI in disguise. He will ask ${questions.length} questions and watch how you answer. Your answers stay in your browser.`
		)}</p>
		{/if}
		<button class="bouton" onclick={commencer}>{tr('Entrer dans le bureau', 'Enter the office')}</button>
	</section>
{:else}
	<section class="carte">
		<div class="fil" bind:this={filElt} aria-live="polite">
			{#each messages as m}
				<p class="bulle {m.auteur}">
					<span aria-hidden="true">{m.auteur === 'inspecteur' ? '🕵️' : '🙂'}</span>
					<span class="visuellement-cache">{m.auteur === 'inspecteur' ? tr('Inspecteur :', 'Inspector:') : tr('Moi :', 'Me:')}</span>
					{m.texte}
				</p>
			{/each}
		</div>

		{#if etape === 'interrogatoire'}
			<p class="compteur">
				{tr('Question', 'Question')} {numero + 1} / {questions.length}
				{#if enRelance}· 🔎 {tr('l’inspecteur creuse', 'the inspector digs deeper')}{/if}
			</p>
			<form onsubmit={envoyer} class="ligne">
				<label for="saisie" class="visuellement-cache">{tr('Ta réponse', 'Your answer')}</label>
				<input id="saisie" bind:this={champ} bind:value={saisie} onkeydown={surTouche} onpaste={() => (mesures.colle = true)} autocomplete="off" />
				<button class="bouton">{tr('Répondre', 'Answer')}</button>
			</form>
		{:else if resultat}
			<div class="verdict {resultat.conclusion.niveau}">
				<h3>{L(resultat.conclusion)}</h3>
				<p>
					{tr('Indice de soupçon', 'Suspicion score')} : <strong>{resultat.total}</strong> ·
					{tr('Certitude de l’inspecteur', 'Inspector’s confidence')} : <strong>{resultat.certitude} %</strong>
				</p>
				{#if resultat.arguments.length}
					<p>{tr('Pièces à conviction :', 'Evidence:')}</p>
					<ul>
						{#each resultat.arguments as a}<li>{L(a)}</li>{/each}
					</ul>
				{/if}
				{#if resultat.hesitations.length}
					<p>{tr('Ce qui me fait hésiter :', 'What makes me hesitate:')}</p>
					<ul>
						{#each resultat.hesitations as a}<li>{L(a)}</li>{/each}
					</ul>
				{/if}
				<p class="limites">🤔 {L(resultat.limites)}</p>
				<button class="bouton secondaire" onclick={commencer}>{tr('Nouvel interrogatoire', 'New interrogation')}</button>
			</div>
			<Partage texte={tr(`L’inspecteur m’a jugé·e : ${L(resultat.conclusion)}`, `The inspector's verdict on me: ${L(resultat.conclusion)}`)} />
		{/if}

		{#if etape === 'interrogatoire'}
			<button class="bouton secondaire quitter" onclick={quitter}>🚪 {tr('Quitter l’interrogatoire', 'Leave the interrogation')}</button>
		{/if}
	</section>
{/if}

<style>
	.titre { margin-top: 0; }
	.fil { max-height: 50vh; overflow-y: auto; display: flex; flex-direction: column; gap: 0.5rem; padding: 0.3rem; }
	.bulle { margin: 0; padding: 0.6rem 0.9rem; border-radius: 14px; max-width: 85%; }
	.bulle.inspecteur { background: var(--fond); border: 1px solid var(--bord); align-self: flex-start; }
	.bulle.moi { background: var(--accent); color: var(--fond); align-self: flex-end; }
	.ligne { display: flex; gap: 0.5rem; }
	input { flex: 1; padding: 0.5rem; border-radius: 8px; border: 2px solid var(--bord); background: var(--fond); color: var(--texte); }
	.compteur { color: var(--texte-doux); font-size: 0.9rem; margin-bottom: 0.3rem; }
	.quitter { margin-top: 0.8rem; }
	.verdict { border-left: 6px solid var(--accent-2); padding-left: 1rem; margin-top: 1rem; }
	.verdict.humain { border-color: var(--succes); }
	.verdict.ia { border-color: var(--erreur); }
	.limites { font-style: italic; color: var(--texte-doux); }
</style>
