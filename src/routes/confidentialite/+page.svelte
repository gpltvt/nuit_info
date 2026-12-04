<!--
	Politique de confidentialité (RGPD art. 13) + information « cookies » (art. 82 loi Informatique et Libertés).
	Elle doit décrire EXACTEMENT ce que fait le site : si vous ajoutez une fonctionnalité
	(formulaire, IA en ligne…), mettez cette page à jour, EN FRANÇAIS ET EN ANGLAIS.
	Les deux versions disent la même chose : la langue suit le bouton « English » de l'en-tête.
-->
<script>
	import { onMount } from 'svelte';
	import { reglages } from '#lib/etat.svelte.js';
	import { audienceRefusee, refuserAudience, signalNavigateur } from '#lib/rgpd/audience.js';

	const MAIL = 'gaelle.plaetevoet@icloud.com';
	let en = $derived(reglages.langue === 'en');

	// État du bouton « ne pas me compter » (lu après le chargement : localStorage n'existe que dans le navigateur)
	let refus = $state(false);
	let signal = $state(false);
	onMount(() => {
		refus = audienceRefusee();
		signal = signalNavigateur();
	});
	function basculerRefus() {
		refus = !refus;
		refuserAudience(refus);
	}
</script>

<svelte:head><title>{en ? 'Privacy policy' : 'Politique de confidentialité'}</title></svelte:head>

{#snippet choixAudience()}
	<div class="choix" role="group" aria-labelledby="titre-audience">
		{#if signal}
			<p>
				{en
					? '✅ Your browser sends “Do Not Track” or “Global Privacy Control”: you are already not counted.'
					: '✅ Votre navigateur envoie « Do Not Track » ou « Global Privacy Control » : vous n’êtes déjà pas compté·e.'}
			</p>
		{:else}
			<p aria-live="polite">
				{#if refus}
					{en ? '🚫 You are not counted on this device.' : '🚫 Vous n’êtes pas compté·e sur cet appareil.'}
				{:else}
					{en ? '📊 Your page views are counted (anonymously).' : '📊 Vos pages vues sont comptées (anonymement).'}
				{/if}
			</p>
			<button class="bouton" aria-pressed={refus} onclick={basculerRefus}>
				{#if refus}
					{en ? 'Count me again' : 'Me compter à nouveau'}
				{:else}
					{en ? 'Don’t count me' : 'Ne pas me compter'}
				{/if}
			</button>
		{/if}
	</div>
{/snippet}

{#if en}
	<h1>Privacy policy</h1>

	<p class="carte resume">
		<strong>In short:</strong> no cookies, no advertising trackers, no third-party scripts,
		no external fonts. We collect no data that can identify you.
	</p>

	<section class="carte">
		<h2>1. Data controller</h2>
		<p>Gaëlle PLAETEVOET (team PyQt), contact: <a href="mailto:{MAIL}">{MAIL}</a>. See the <a href="/mentions-legales">legal notice</a>.</p>

		<h2>2. What is stored on your device (and only there)</h2>
		<table>
			<thead><tr><th>Item</th><th>Content</th><th>Purpose</th><th>Duration</th></tr></thead>
			<tbody>
				<tr><td><code>localStorage “reglages”</code></td><td>theme, language, mascot settings (muted, minimised, presence level)</td><td>remember your preferences</td><td>until you clear it</td></tr>
				<tr><td><code>localStorage “escape”</code></td><td>solved puzzles</td><td>resume the game</td><td>same (“Restart” button)</td></tr>
				<tr><td><code>localStorage “audience”</code></td><td>the word “refus”, only if you click “Don’t count me”</td><td>remember your objection to audience measurement</td><td>until you click “Count me again” or clear it</td></tr>
				<tr><td>Service worker cache</td><td>pages and files of the site</td><td>work offline</td><td>until the next version of the site</td></tr>
			</tbody>
		</table>
		<p>
			These items are strictly necessary for a service you ask for, so they are exempt from
			consent (French Data Protection Act, art. 82). They are never sent to our server.
		</p>

		<h2 id="titre-audience">3. Audience measurement</h2>
		<p>
			When you display a page, the site only sends the page address (e.g. “/escape”) to our own
			server. The server adds one to a counter for that page and that month, and to a total for
			that day. No IP address, no identifier, no cookie and no information about your browser is
			stored, and no tracking from one page to another is possible. If your browser sends the
			“Do Not Track” or “Global Privacy Control” signal, nothing is sent.
		</p>
		<p>
			Counting is done by a Vercel function running in Paris; the counters are stored in an Upstash (Redis)
			database located in the European Union. They contain no personal data.
		</p>
		<p>
			<strong>Retention:</strong> counters are kept for <strong>13 months at most</strong>, then deleted
			automatically. The results are public: <a href="/stats">statistics</a>.
		</p>
		<p><strong>Your choice:</strong> you can object to this measurement at any time, without any consequence on the site.</p>
		{@render choixAudience()}

		<h2>4. The detective and the escape game</h2>
		<p>
			Your answers to the inspector and to the puzzles are analysed <strong>in your browser</strong>.
			They never leave your device. Answers to the inspector are forgotten when you close the page;
			for the escape game, only the list of solved puzzles is kept on your device (see the table above).
		</p>

		<h2>5. Share buttons and links to other sites</h2>
		<p>
			The Bluesky and LinkedIn buttons are plain links: nothing is loaded from these networks until
			you click. After the click, the chosen network’s policy applies.
		</p>
		<p>
			A hidden painting in the museum (“Mystery painting”, 2006–2016 gallery) is a plain link to a
			video on <strong>YouTube</strong> (Google). The video is <strong>not embedded</strong> in the site:
			no player, no cookie and no request to YouTube before your click. The click opens the video in a
			new tab, on YouTube’s site: the
			<a href="https://policies.google.com/privacy?hl=en" rel="noopener noreferrer">Google privacy policy</a>
			then applies, including for any cookies YouTube may set.
		</p>

		<h2>6. Hosting</h2>
		<p>
			The site is hosted by <strong>Vercel Inc.</strong> (United States). Like any host, Vercel technically
			processes visitors’ IP addresses to deliver pages and ensure security (technical logs), under its own
			<a href="https://vercel.com/legal/privacy-policy" rel="noopener noreferrer">privacy policy</a>.
		</p>
		<p>
			<strong>Transfer outside the European Union:</strong> this technical data may be processed in the
			United States. The transfer is governed by the EU–US <em>Data Privacy Framework</em> (European
			Commission adequacy decision of 10 July 2023), under which Vercel is certified (see also its
			<a href="https://vercel.com/legal/dpa" rel="noopener noreferrer">data processing agreement</a>).
			The page view counter (section 3) contains no personal data.
		</p>

		<h2>7. Your rights</h2>
		<p>
			Browsing the site gives us no data about you, so there is nothing to access or erase on our side.
			If you email us, your address and message are only used to answer you and are deleted at the latest
			one year after our last exchange; you can ask for access or erasure at any time. For any question:
			<a href="mailto:{MAIL}">{MAIL}</a>. You can also lodge a complaint with the
			<a href="https://www.cnil.fr/fr/plaintes" rel="noopener noreferrer">CNIL</a> (French data protection authority).
		</p>
		<p><em>Last updated: 4 December 2026.</em></p>
	</section>
{:else}
	<h1>Politique de confidentialité</h1>

	<p class="carte resume">
		<strong>En bref :</strong> aucun cookie, aucun traceur publicitaire, aucun script tiers,
		aucune police externe. Nous ne collectons aucune donnée permettant de vous identifier.
	</p>

	<section class="carte">
		<h2>1. Responsable du traitement</h2>
		<p>Gaëlle PLAETEVOET (équipe PyQt), contact : <a href="mailto:{MAIL}">{MAIL}</a>. Voir les <a href="/mentions-legales">mentions légales</a>.</p>

		<h2>2. Ce qui est stocké sur votre appareil (et seulement là)</h2>
		<table>
			<thead><tr><th>Élément</th><th>Contenu</th><th>But</th><th>Durée</th></tr></thead>
			<tbody>
				<tr><td><code>localStorage « reglages »</code></td><td>thème, langue, réglages de la mascotte (muette, réduite, niveau de présence)</td><td>retenir vos préférences</td><td>jusqu’à ce que vous l’effaciez</td></tr>
				<tr><td><code>localStorage « escape »</code></td><td>énigmes résolues</td><td>reprendre la partie</td><td>idem (bouton « Recommencer »)</td></tr>
				<tr><td><code>localStorage « audience »</code></td><td>le mot « refus », seulement si vous cliquez sur « Ne pas me compter »</td><td>retenir votre opposition à la mesure d’audience</td><td>jusqu’à ce que vous cliquiez sur « Me compter à nouveau » ou l’effaciez</td></tr>
				<tr><td>Cache du service worker</td><td>pages et fichiers du site</td><td>fonctionner hors ligne</td><td>jusqu’à la prochaine version du site</td></tr>
			</tbody>
		</table>
		<p>
			Ces stockages sont strictement nécessaires au service que vous demandez : ils sont exemptés
			de consentement (art. 82). Ils ne sont jamais envoyés à notre serveur.
		</p>

		<h2 id="titre-audience">3. Mesure d’audience</h2>
		<p>
			Quand vous affichez une page, le site envoie uniquement l’adresse de la page (ex. « /escape »)
			à notre propre serveur. Celui-ci ajoute un au compteur de cette page pour le mois en cours, et
			au total du jour. Aucune adresse IP, aucun identifiant, aucun cookie, aucune information sur
			votre navigateur n’est enregistré, et aucun suivi d’une page à l’autre n’est possible. Si votre
			navigateur envoie le signal « Do Not Track » ou « Global Privacy Control », rien n’est envoyé.
		</p>
		<p>
			Le comptage est fait par une fonction Vercel qui tourne à Paris ; les compteurs sont stockés dans une
			base Upstash (Redis) située dans l’Union européenne. Ils ne contiennent aucune donnée personnelle.
		</p>
		<p>
			<strong>Conservation :</strong> les compteurs sont gardés <strong>13 mois au plus</strong>, puis
			effacés automatiquement. Les résultats sont publics : <a href="/stats">statistiques</a>.
		</p>
		<p><strong>Votre choix :</strong> vous pouvez vous opposer à cette mesure à tout moment, sans aucune conséquence sur le site.</p>
		{@render choixAudience()}

		<h2>4. Le détective et l’escape game</h2>
		<p>
			Vos réponses à l’inspecteur et aux énigmes sont analysées <strong>dans votre navigateur</strong>.
			Elles ne quittent jamais votre appareil. Les réponses à l’inspecteur sont oubliées quand vous
			fermez la page ; pour l’escape game, seule la liste des énigmes résolues est gardée sur votre
			appareil (voir le tableau ci-dessus).
			<!-- Si vous branchez une IA en ligne, préciser ici : quel service, quelles données, où. -->
		</p>

		<h2>5. Boutons de partage et liens vers d’autres sites</h2>
		<p>
			Les boutons Bluesky et LinkedIn sont de simples liens : rien n’est chargé depuis ces réseaux
			tant que vous ne cliquez pas. Après le clic, c’est la politique du réseau choisi qui s’applique.
		</p>
		<p>
			Un tableau caché du musée (« Tableau mystère », galerie 2006–2016) est un simple lien vers une
			vidéo sur <strong>YouTube</strong> (Google). La vidéo n’est <strong>pas intégrée</strong> au site :
			aucun lecteur, aucun cookie et aucune requête vers YouTube avant votre clic. Le clic ouvre la vidéo
			dans un nouvel onglet, sur le site de YouTube : ce sont alors les
			<a href="https://policies.google.com/privacy?hl=fr" rel="noopener noreferrer">règles de confidentialité de Google</a>
			qui s’appliquent, y compris pour les cookies que YouTube pourrait déposer.
		</p>

		<h2>6. Hébergement</h2>
		<p>
			Le site est hébergé par <strong>Vercel Inc.</strong> (États-Unis). Comme tout hébergeur, Vercel traite
			techniquement l’adresse IP des visiteurs pour délivrer les pages et assurer la sécurité (journaux
			techniques), selon sa propre
			<a href="https://vercel.com/legal/privacy-policy" rel="noopener noreferrer">politique de confidentialité</a>.
		</p>
		<p>
			<strong>Transfert hors de l’Union européenne :</strong> ces données techniques peuvent être traitées
			aux États-Unis. Ce transfert est encadré par le <em>Data Privacy Framework</em> UE–États-Unis
			(décision d’adéquation de la Commission européenne du 10 juillet 2023), auquel Vercel est certifié
			(voir aussi son <a href="https://vercel.com/legal/dpa" rel="noopener noreferrer">accord de traitement des données</a>).
			Le compteur de pages vues (point 3) ne contient aucune donnée personnelle.
		</p>

		<h2>7. Vos droits</h2>
		<p>
			Visiter le site ne nous donne aucune donnée vous concernant : il n’y a rien à consulter ni à effacer
			de notre côté. Si vous nous écrivez, votre adresse et votre message servent seulement à vous répondre
			et sont supprimés au plus tard un an après le dernier échange ; vous pouvez en demander l’accès ou
			l’effacement à tout moment. Pour toute question : <a href="mailto:{MAIL}">{MAIL}</a>. Vous pouvez aussi saisir la
			<a href="https://www.cnil.fr/fr/plaintes" rel="noopener noreferrer">CNIL</a>.
		</p>
		<p><em>Dernière mise à jour : 4 décembre 2026.</em></p>
	</section>
{/if}

<style>
	.resume { border-left: 6px solid var(--succes); margin-bottom: 1rem; }
	table { border-collapse: collapse; width: 100%; font-size: 0.9rem; display: block; overflow-x: auto; }
	th, td { border: 1px solid var(--bord); padding: 0.4rem; text-align: left; vertical-align: top; }
	.choix { display: flex; flex-wrap: wrap; align-items: center; gap: 0.8rem; padding: 0.6rem 0.8rem; border: 1px dashed var(--bord); border-radius: 8px; }
	.choix p { margin: 0; }
</style>
