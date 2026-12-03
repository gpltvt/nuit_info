<!-- ❓ Quiz familial du tunnel, 100 % hors ligne (page Traversée + maquette du musée) -->
<script>
	import { tr } from '#lib/i18n.js';
	import { reglages } from '#lib/etat.svelte.js';
	import { dire } from '#lib/mascotte/mascotte.svelte.js';
	import { quiz } from '#lib/traversee/scenario.js';

	let q = $state(0);
	let score = $state(0);
	let reponduQuiz = $state(null);

	function repondre(i) {
		reponduQuiz = i;
		if (i === quiz[q].bonne) {
			score++;
			dire(tr('Bravo ! 🎉', 'Well done! 🎉'), 'joie', 2500);
		} else {
			dire(tr('Presque !', 'Almost!'), 'inquiete', 2500);
		}
		setTimeout(() => { q++; reponduQuiz = null; }, 1200);
	}
</script>

<h3>❓ {tr('Quiz du tunnel', 'Tunnel quiz')}</h3>
{#if q < quiz.length}
	<p>{reglages.langue === 'en' ? quiz[q].en : quiz[q].fr}</p>
	<div class="choix">
		{#each quiz[q].choix as choix, i}
			<button
				class="bouton secondaire"
				class:bon={reponduQuiz !== null && i === quiz[q].bonne}
				disabled={reponduQuiz !== null}
				onclick={() => repondre(i)}>{choix}</button>
		{/each}
	</div>
{:else}
	<p>{tr('Score', 'Score')} : {score} / {quiz.length} 🏅</p>
	<button class="bouton secondaire" onclick={() => { q = 0; score = 0; }}>{tr('Rejouer', 'Play again')}</button>
{/if}

<style>
	.choix { display: flex; flex-wrap: wrap; gap: 0.5rem; }
	.bon { background: var(--succes); border-color: var(--succes); color: #fff; }
</style>
