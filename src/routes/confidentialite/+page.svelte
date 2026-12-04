<!--
	Politique de confidentialité (RGPD art. 13) + information « cookies » (art. 82 loi Informatique et Libertés).
	Elle doit décrire EXACTEMENT ce que fait le site : si vous ajoutez une fonctionnalité
	(formulaire, IA en ligne…), mettez cette page à jour.
-->
<svelte:head><title>Politique de confidentialité</title></svelte:head>

<h1>Politique de confidentialité</h1>

<p class="carte resume">
	<strong>En bref :</strong> aucun cookie, aucun traceur publicitaire, aucun script tiers,
	aucune police externe. Nous ne collectons aucune donnée permettant de vous identifier.
</p>

<section class="carte">
	<h2>1. Responsable du traitement</h2>
	<p>Gaëlle PLAETEVOET (équipe PyQt), contact : <a href="mailto:gaelle.plaetevoet@icloud.com">gaelle.plaetevoet@icloud.com</a>. Voir les <a href="/mentions-legales">mentions légales</a>.</p>

	<h2>2. Ce qui est stocké sur votre appareil (et seulement là)</h2>
	<table>
		<thead><tr><th>Élément</th><th>Contenu</th><th>But</th><th>Durée</th></tr></thead>
		<tbody>
			<tr><td><code>localStorage « reglages »</code></td><td>thème, langue, mascotte muette</td><td>retenir vos préférences</td><td>jusqu’à ce que vous l’effaciez</td></tr>
			<tr><td><code>localStorage « escape »</code></td><td>énigmes résolues</td><td>reprendre la partie</td><td>idem (bouton « Recommencer »)</td></tr>
			<tr><td>Cache du service worker</td><td>pages et fichiers du site</td><td>fonctionner hors ligne</td><td>jusqu’à la prochaine version du site</td></tr>
		</tbody>
	</table>
	<p>
		Ces stockages sont strictement nécessaires au service que vous demandez : ils sont exemptés
		de consentement (art. 82). Ils ne sont jamais envoyés à notre serveur.
	</p>

	<h2>3. Mesure d’audience</h2>
	<p>
		Quand vous affichez une page, le site envoie uniquement l’adresse de la page (ex. « /escape »)
		à notre propre serveur, qui incrémente un compteur par page et par jour. Aucune adresse IP,
		aucun identifiant, aucun cookie, aucune information sur votre navigateur n’est enregistré,
		et aucun suivi d’une page à l’autre n’est possible. Si votre navigateur envoie le signal
		« Do Not Track » ou « Global Privacy Control », rien n’est envoyé.
		Les résultats sont publics : <a href="/stats">statistiques</a>.
	</p>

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
		Comme nous ne détenons aucune donnée vous concernant, il n’y a rien à consulter ni à effacer
		de notre côté. Pour toute question : <a href="mailto:gaelle.plaetevoet@icloud.com">gaelle.plaetevoet@icloud.com</a>. Vous pouvez aussi saisir la
		<a href="https://www.cnil.fr/fr/plaintes" rel="noopener noreferrer">CNIL</a>.
	</p>
	<p><em>Dernière mise à jour : 4 décembre 2026.</em></p>
</section>

<style>
	.resume { border-left: 6px solid var(--succes); margin-bottom: 1rem; }
	table { border-collapse: collapse; width: 100%; font-size: 0.9rem; display: block; overflow-x: auto; }
	th, td { border: 1px solid var(--bord); padding: 0.4rem; text-align: left; vertical-align: top; }
</style>
