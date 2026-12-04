<!--
	Mentions légales (obligation LCEN, art. 6 III).
	Identité de l'équipe PyQt (Nuit de l'Info 2026). Adresse de l'hébergeur : vercel.com/legal.
	Version française et anglaise : elles disent la même chose, la langue suit le bouton « English ».
	Si vous changez d'hébergeur (Netlify, Cloudflare…), changez le bloc « Hébergeur » dans les DEUX langues !
-->
<script>
	import { reglages } from '#lib/etat.svelte.js';

	const MAIL = 'gaelle.plaetevoet@icloud.com';
	let en = $derived(reglages.langue === 'en');
</script>

<svelte:head><title>{en ? 'Legal notice' : 'Mentions légales'}</title></svelte:head>

{#if en}
	<h1>Legal notice</h1>

	<section class="carte">
		<h2>Publisher</h2>
		<p>
			Website made for the Nuit de l’Info 2026 by team <strong>PyQt</strong>.<br />
			Person in charge: Gaëlle PLAETEVOET, private individual.<br />
			Contact: <a href="mailto:{MAIL}">{MAIL}</a>
		</p>
		<p>Publication director: Gaëlle PLAETEVOET.</p>

		<h2>Host</h2>
		<p>
			Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, United States —
			<a href="https://vercel.com" rel="noopener noreferrer">vercel.com</a> —
			contact: <a href="mailto:privacy@vercel.com">privacy@vercel.com</a>.
			Servers may be located outside the European Union (see the
			<a href="/confidentialite">privacy policy</a>, section 6).
		</p>

		<h2>Intellectual property</h2>
		<p>
			Code and content: © team PyQt, 2026, unless stated otherwise.
			Minerva the owl mascot is an original creation of the team.
		</p>

		<h2>Links to third-party sites</h2>
		<p>
			The site contains links to sites we do not publish: share buttons (Bluesky, LinkedIn), the CNIL,
			and a hidden painting in the museum that opens a YouTube video in a new tab. These links load
			nothing before the click. We are not responsible for the content of these sites, nor for how
			they use data: see their own terms and privacy policies.
		</p>

		<h2>Personal data</h2>
		<p>See the <a href="/confidentialite">privacy policy</a>.</p>
	</section>
{:else}
	<h1>Mentions légales</h1>

	<section class="carte">
		<h2>Éditeur du site</h2>
		<p>
			Site réalisé dans le cadre de la Nuit de l’Info 2026 par l’équipe <strong>PyQt</strong>.<br />
			Responsable : Gaëlle PLAETEVOET, particulier.<br />
			Contact : <a href="mailto:{MAIL}">{MAIL}</a>
		</p>
		<p>Directrice de la publication : Gaëlle PLAETEVOET.</p>

		<h2>Hébergeur</h2>
		<p>
			Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis —
			<a href="https://vercel.com" rel="noopener noreferrer">vercel.com</a> —
			contact : <a href="mailto:privacy@vercel.com">privacy@vercel.com</a>.
			Les serveurs peuvent se trouver hors de l’Union européenne (voir la
			<a href="/confidentialite">politique de confidentialité</a>, point 6).
		</p>

		<h2>Propriété intellectuelle</h2>
		<p>
			Code et contenus : © équipe PyQt, 2026, sauf mention contraire.
			La mascotte Minerve la chouette est une création originale de l’équipe.
			<!-- Si vous réutilisez des images/sons : citez auteur et licence ici. -->
		</p>

		<h2>Liens vers des sites tiers</h2>
		<p>
			Le site contient des liens vers des sites que nous n’éditons pas : boutons de partage
			(Bluesky, LinkedIn), CNIL, et un tableau caché du musée qui ouvre une vidéo sur YouTube
			dans un nouvel onglet. Ces liens ne chargent rien avant le clic. Nous ne sommes pas
			responsables du contenu de ces sites, ni de leur usage des données : voir leurs propres
			conditions et politiques de confidentialité.
		</p>

		<h2>Données personnelles</h2>
		<p>Voir la <a href="/confidentialite">politique de confidentialité</a>.</p>
	</section>
{/if}
