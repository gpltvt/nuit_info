<!--
	🚆 ANIMATION DE LA TRAVERSÉE SOUS LA MANCHE (défi Eurotunnel)
	Deux dessins sur <canvas>, refaits à chaque image (aucune image ni bibliothèque :
	tout marche hors ligne) :
	 - la COUPE : la Manche vue de côté, du terminal de Coquelles à Folkestone.
	   Le train suit le tunnel sous la mer ; les événements du scénario sont des
	   fanions sur la voie ; bateau, mouettes, poissons et vagues vivent au-dessus.
	 - la FENÊTRE : ce que l'on voit depuis le train (champs, puis lumières du tunnel).
	Props : minute (nombre à virgule, 0 → 35), secousses (compteur : +1 = le train tremble),
	sens ('fr-uk' ou 'uk-fr'). Le ferry, lui, met 1 h 30 : le train le double toujours.
	Si l'utilisateur préfère réduire les animations : pas de vagues ni de défilement,
	le dessin ne change que quand le train avance.
-->
<script>
	import { onMount } from 'svelte';
	import { tr } from '#lib/i18n.js';
	import { scenario, DUREE_MINUTES } from '#lib/traversee/scenario.js';

	let { minute = 0, secousses = 0, sens = 'fr-uk' } = $props();
	const direction = () => (sens === 'uk-fr' ? -1 : 1); // +1 : vers la droite (l'Angleterre)

	let coupe, fenetre;
	let tremblementJusqua = 0;

	// Les minutes clés du trajet (lues dans le scénario : entrée et sortie du tunnel, frontière)
	const minuteDe = (type, defaut) => scenario.find((e) => e.type === type)?.minute ?? defaut;
	const M_TUNNEL = minuteDe('tunnel', 3), M_SORTIE = minuteDe('sortie', 32), M_FRONTIERE = minuteDe('frontiere', 18);

	// Position horizontale (0 → 1) du train à une minute donnée : Coquelles est à 0,05, Folkestone à 0,95
	const xDe = (m) => (sens === 'uk-fr' ? 0.95 - 0.9 * (m / DUREE_MINUTES) : 0.05 + 0.9 * (m / DUREE_MINUTES));
	// le tunnel est au même endroit dans les deux sens : entrée côté France, sortie côté Angleterre
	const X_ENTREE = 0.05 + 0.9 * (M_TUNNEL / DUREE_MINUTES), X_SORTIE = 0.05 + 0.9 * (M_SORTIE / DUREE_MINUTES);
	const DUREE_FERRY = 90; // minutes : le bateau est bien plus lent que la navette (35 min)
	const COTE_FR = 0.21, COTE_UK = 0.79; // les falaises

	// Vitesse affichée (km/h) : accélère au départ, freine à l'arrivée, 140 km/h dans le tunnel
	function vitesse(m) {
		if (m <= 0 || m >= DUREE_MINUTES) return 0;
		return Math.round(Math.min(1, m / 2, (DUREE_MINUTES - m) / 2) * 140);
	}

	// Profondeur sous le niveau de la mer (en m, positive sous l'eau) à la position x
	function profondeur(x) {
		if (x <= X_ENTREE || x >= X_SORTIE) return -8; // en surface : les terminaux sont un peu au-dessus de la mer
		const s = (x - X_ENTREE) / (X_SORTIE - X_ENTREE);
		return -8 + 83 * Math.pow(Math.sin(Math.PI * s), 0.55); // jusqu'à 75 m sous la mer
	}

	let ondulation = false; // vrai si l'on peut animer en continu
	onMount(() => {
		ondulation = !matchMedia('(prefers-reduced-motion: reduce)').matches;
		let id, precedent = performance.now(), defilement = 0, derniereMinuteDessinee = -1;
		const boucle = (maintenant) => {
			id = requestAnimationFrame(boucle);
			const dt = Math.min(0.1, (maintenant - precedent) / 1000);
			precedent = maintenant;
			if (!ondulation) {
				// mouvement réduit : on ne redessine que si le train a avancé
				if (Math.floor(minute * 4) === derniereMinuteDessinee) return;
				derniereMinuteDessinee = Math.floor(minute * 4);
			}
			const t = ondulation ? maintenant / 1000 : 0;
			defilement += dt * vitesse(minute) * (ondulation ? 6 : 0);
			const secoue = ondulation && maintenant < tremblementJusqua;
			dessinerCoupe(coupe, t, secoue);
			dessinerFenetre(fenetre, t, defilement, secoue);
		};
		id = requestAnimationFrame(boucle);
		return () => cancelAnimationFrame(id);
	});

	// Une secousse du scénario : 1,5 s de tremblement
	$effect(() => {
		if (secousses > 0) tremblementJusqua = performance.now() + 1500;
	});

	/** Adapte la taille du canvas à son affichage (net sur les écrans haute densité) */
	function preparer(canvas) {
		const r = devicePixelRatio || 1, l = canvas.clientWidth, h = canvas.clientHeight;
		if (canvas.width !== Math.round(l * r)) {
			canvas.width = Math.round(l * r);
			canvas.height = Math.round(h * r);
		}
		const c = canvas.getContext('2d');
		c.setTransform(r, 0, 0, r, 0, 0);
		return [c, l, h];
	}

	// ------------------------------------------------------------ LA COUPE
	function dessinerCoupe(canvas, t, secoue) {
		if (!canvas) return;
		const [c, L, Hc] = preparer(canvas);
		const mer = Hc * 0.36; // niveau de la mer
		const fond = (x) => mer + Hc * (0.15 + 0.03 * Math.sin(x * 9)); // le fond marin ondule un peu
		const echelle = (Hc * 0.44) / 75; // pixels par mètre de profondeur (exagéré, comme sur un schéma)
		const yTunnel = (x) => mer + profondeur(x) * echelle;
		const px = (x) => x * L;

		c.save();
		if (secoue) c.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 4);

		// ciel, soleil, nuages
		const ciel = c.createLinearGradient(0, 0, 0, mer);
		ciel.addColorStop(0, '#6fb7e8');
		ciel.addColorStop(1, '#cfe9f7');
		c.fillStyle = ciel;
		c.fillRect(-10, -10, L + 20, mer + 10);
		rond(c, L * 0.55, Hc * 0.09, 16, '#ffe38a');
		for (let i = 0; i < 4; i++) {
			const x = ((i * 0.31 + t * 0.008) % 1.2) * L - 60;
			nuage(c, x, Hc * (0.07 + (i % 2) * 0.07), 1 + (i % 3) * 0.3);
		}

		// sous-sol : craie bleue (la roche où le tunnel est creusé), en strates
		const roche = c.createLinearGradient(0, mer, 0, Hc);
		roche.addColorStop(0, '#b9ad8e');
		roche.addColorStop(1, '#7f7560');
		c.fillStyle = roche;
		c.fillRect(-10, mer - 20, L + 20, Hc);
		c.strokeStyle = 'rgba(80,70,50,0.25)';
		c.lineWidth = 1;
		for (let k = 1; k < 7; k++) {
			c.beginPath();
			for (let x = 0; x <= L; x += 12) c.lineTo(x, mer + Hc * 0.1 * k + Math.sin(x / 70 + k) * 4);
			c.stroke();
		}

		// la mer, entre les deux côtes, avec des vagues
		c.beginPath();
		c.moveTo(px(COTE_FR), mer);
		for (let x = COTE_FR; x <= COTE_UK; x += 0.005) c.lineTo(px(x), mer + Math.sin(x * 90 + t * 2) * 2.2);
		for (let x = COTE_UK; x >= COTE_FR; x -= 0.01) c.lineTo(px(x), fond(x));
		c.closePath();
		const eau = c.createLinearGradient(0, mer, 0, mer + Hc * 0.18);
		eau.addColorStop(0, '#3f86b8');
		eau.addColorStop(1, '#1d4f78');
		c.fillStyle = eau;
		c.fill();
		// poissons
		for (let i = 0; i < 5; i++) {
			const x = COTE_FR + 0.05 + ((i * 0.13 + t * 0.01 * (i % 2 ? 1 : -1) + 2) % 0.5), y = mer + Hc * (0.05 + (i % 3) * 0.03);
			poisson(c, px(x), y, i % 2 ? 1 : -1);
		}

		// les terres : France à gauche, Angleterre et ses falaises blanches à droite
		const sol = mer - 10;
		c.fillStyle = '#6fa04a';
		c.fillRect(-10, sol, px(COTE_FR) + 10, 8);
		c.fillRect(px(COTE_UK), sol - 6, L - px(COTE_UK) + 10, 14);
		c.fillStyle = '#9a8f70';
		c.fillRect(-10, sol + 8, px(COTE_FR) + 10, mer - sol + 2);
		c.fillStyle = '#f3f1ea'; // falaises de Douvres
		c.beginPath();
		c.moveTo(px(COTE_UK), sol + 8);
		c.lineTo(px(COTE_UK) + 14, sol - 6);
		c.lineTo(px(COTE_UK) + 30, sol - 6);
		c.lineTo(px(COTE_UK) + 30, mer + 4);
		c.lineTo(px(COTE_UK) - 4, mer + 4);
		c.fill();
		// quelques arbres et les terminaux
		for (const x of [0.02, 0.15, 0.17, 0.86, 0.9, 0.98]) {
			c.fillStyle = '#5a3a1e';
			c.fillRect(px(x) - 1, (x < 0.5 ? sol : sol - 6) - 10, 2, 10);
			rond(c, px(x), (x < 0.5 ? sol : sol - 6) - 13, 6, '#3d7a35');
		}
		terminal(c, px(0.05), sol, 'Coquelles');
		terminal(c, px(0.95), sol - 6, 'Folkestone');

		// le ferry part en même temps que le train, dans le même sens, mais met 1 h 30
		const trajetFerry = Math.min(1, minute / DUREE_FERRY), largeurMer = COTE_UK - COTE_FR - 0.08;
		const xb = direction() > 0 ? COTE_FR + 0.04 + trajetFerry * largeurMer : COTE_UK - 0.04 - trajetFerry * largeurMer;
		bateau(c, px(xb), mer + Math.sin(t * 1.5) * 1.2, direction());
		texte(c, 'Ferry · 1 h 30', px(xb), mer - 30, 10, '#1d232b');
		for (let i = 0; i < 3; i++) mouette(c, px(0.3 + i * 0.12 + Math.sin(t * 0.3 + i) * 0.02), Hc * (0.18 + i * 0.03), t + i);

		// frontière, au milieu de la Manche
		const xf = px(xDe(M_FRONTIERE));
		c.setLineDash([5, 5]);
		c.strokeStyle = 'rgba(255,255,255,0.8)';
		c.lineWidth = 1.5;
		c.beginPath();
		c.moveTo(xf, mer - 30);
		c.lineTo(xf, yTunnel(xDe(M_FRONTIERE)) + 20);
		c.stroke();
		c.setLineDash([]);
		texte(c, 'FR | UK', xf, mer - 38, 12, '#1d232b');

		// le tunnel (trois tubes vus de côté : on en dessine un épais)
		c.lineCap = 'round';
		for (const [largeur, couleur] of [[14, '#3a3530'], [9, '#5c564f']]) {
			c.strokeStyle = couleur;
			c.lineWidth = largeur;
			c.beginPath();
			for (let x = 0.03; x <= 0.97; x += 0.004) c.lineTo(px(x), yTunnel(x));
			c.stroke();
		}
		// lampes du tunnel
		for (let x = X_ENTREE; x <= X_SORTIE; x += 0.02) rond(c, px(x), yTunnel(x) - 3, 1.3, '#ffd98a');

		// fanions des événements du scénario
		for (const ev of scenario) {
			const x = xDe(ev.minute), y = yTunnel(x), passe = minute >= ev.minute;
			c.strokeStyle = '#1d232b';
			c.lineWidth = 1.5;
			c.beginPath();
			c.moveTo(px(x), y - 6);
			c.lineTo(px(x), y - 24);
			c.stroke();
			c.fillStyle = passe ? '#f2c14e' : 'rgba(255,255,255,0.85)';
			c.beginPath();
			c.moveTo(px(x), y - 24);
			c.lineTo(px(x) + 12, y - 20);
			c.lineTo(px(x), y - 16);
			c.fill();
			texte(c, ICONES[ev.type] ?? '•', px(x) + 4, y - 32, 12, '#1d232b');
		}

		// le train : 4 voitures qui suivent la pente du tunnel
		const xt = xDe(minute);
		const dansTunnel = xt > X_ENTREE && xt < X_SORTIE;
		const d = direction();
		for (let v = 0; v < 4; v++) {
			const xv = xt - d * v * 0.02, pente = (yTunnel(xv + 0.003) - yTunnel(xv - 0.003)) / px(0.006);
			c.save();
			c.translate(px(xv), yTunnel(xv) - 4);
			c.scale(d, 1); // le train regarde dans le sens du trajet
			c.rotate(Math.atan2(d * pente, 1));
			boite(c, -9, -5, 17, 9, 2, v === 0 ? '#e9e9e9' : '#f4f4f4');
			c.fillStyle = '#d1344b';
			c.fillRect(-9, 0, 17, 2);
			c.fillStyle = '#3b6b8f';
			for (let f = -6; f < 6; f += 4) c.fillRect(f, -3, 2.4, 2);
			c.restore();
		}
		if (dansTunnel) {
			// phares qui éclairent le tunnel devant le train
			const g = c.createRadialGradient(px(xt) + d * 10, yTunnel(xt) - 4, 1, px(xt) + d * 10, yTunnel(xt) - 4, 30);
			g.addColorStop(0, 'rgba(255,240,180,0.8)');
			g.addColorStop(1, 'rgba(255,240,180,0)');
			c.fillStyle = g;
			c.fillRect(px(xt) + d * 10 - 30, yTunnel(xt) - 34, 60, 60);
		}

		// étiquettes
		texte(c, 'France', px(0.1), mer - 60, 15, '#1d232b');
		texte(c, tr('Royaume-Uni', 'United Kingdom'), px(0.9), mer - 60, 15, '#1d232b');
		texte(c, tr('La Manche', 'The Channel'), px(0.5), mer + 26, 14, 'rgba(255,255,255,0.85)');

		// cartouche : minute, profondeur, vitesse
		const p = Math.max(0, Math.round(profondeur(xt)));
		const info = `${Math.floor(minute)} / ${DUREE_MINUTES} min · ${p > 0 ? tr(`${p} m sous la mer`, `${p} m below sea level`) : tr('en surface', 'above ground')} · ${vitesse(minute)} km/h`;
		c.font = 'bold 13px system-ui, sans-serif';
		const l = c.measureText(info).width + 20;
		boite(c, 8, 8, l, 26, 13, 'rgba(10,20,40,0.75)');
		c.fillStyle = '#fff';
		c.textAlign = 'left';
		c.textBaseline = 'middle';
		c.fillText(info, 18, 21);
		c.restore();
	}

	// ------------------------------------------------------------ LA FENÊTRE DU TRAIN
	function dessinerFenetre(canvas, t, defilement, secoue) {
		if (!canvas) return;
		const [c, L, Hc] = preparer(canvas);
		const xt = xDe(minute);
		const dansTunnel = xt > X_ENTREE + 0.005 && xt < X_SORTIE - 0.005;
		c.save();
		if (secoue) c.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 6);

		if (dansTunnel) {
			// paroi du tunnel, lampes qui filent, câbles
			const g = c.createLinearGradient(0, 0, 0, Hc);
			g.addColorStop(0, '#1a1a1e');
			g.addColorStop(0.5, '#34322e');
			g.addColorStop(1, '#141414');
			c.fillStyle = g;
			c.fillRect(-10, -10, L + 20, Hc + 20);
			c.strokeStyle = '#555';
			c.lineWidth = 2;
			for (const y of [0.3, 0.34]) {
				c.beginPath();
				c.moveTo(0, Hc * y);
				c.lineTo(L, Hc * y);
				c.stroke();
			}
			const pas = 140, d = defilement % pas;
			for (let x = -d; x < L + pas; x += pas) {
				// anneaux du tunnel
				c.fillStyle = 'rgba(255,255,255,0.05)';
				c.fillRect(x + 60, 0, 6, Hc);
				// lampe, étirée par la vitesse
				const traine = 8 + vitesse(minute) * 0.5;
				const lum = c.createLinearGradient(x - traine, 0, x + 10, 0);
				lum.addColorStop(0, 'rgba(255,214,120,0)');
				lum.addColorStop(1, 'rgba(255,214,120,0.95)');
				c.fillStyle = lum;
				c.fillRect(x - traine, Hc * 0.2, traine + 10, 5);
			}
			texte(c, tr('🌑 Dans le tunnel', '🌑 In the tunnel'), L / 2, Hc * 0.75, 13, 'rgba(255,255,255,0.6)');
		} else {
			// paysage : ciel, collines au loin (lentes), poteaux et haies tout près (rapides)
			const anglais = xt > 0.5;
			c.fillStyle = '#9fd3f2';
			c.fillRect(-10, -10, L + 20, Hc + 20);
			rond(c, L * 0.8, Hc * 0.2, 12, '#ffe38a');
			c.fillStyle = anglais ? '#7cae5a' : '#8fbf5f';
			c.beginPath();
			c.moveTo(0, Hc * 0.6);
			for (let x = 0; x <= L; x += 10) c.lineTo(x, Hc * 0.55 + Math.sin((x + defilement * 0.1) / 60) * 10);
			c.lineTo(L, Hc);
			c.lineTo(0, Hc);
			c.fill();
			c.fillStyle = '#5f8f3f';
			c.fillRect(0, Hc * 0.72, L, Hc * 0.3);
			const pas = 90, d = defilement % pas;
			for (let x = -d; x < L + pas; x += pas) {
				c.fillStyle = '#4a3a2a';
				c.fillRect(x, Hc * 0.45, 4, Hc * 0.4); // poteau caténaire
				rond(c, x + 45, Hc * 0.8, 14, '#2f6a2f'); // buisson
			}
			if (anglais) texte(c, 'Welcome to England!', L / 2, Hc * 0.25, 13, '#1d232b');
		}
		c.restore();
		// cadre arrondi de la fenêtre (par-dessus)
		c.strokeStyle = '#d9d4c8';
		c.lineWidth = 14;
		c.beginPath();
		c.roundRect(0, 0, L, Hc, 22);
		c.stroke();
		c.fillStyle = 'rgba(255,255,255,0.08)'; // reflet sur la vitre
		c.beginPath();
		c.moveTo(L * 0.1, 7);
		c.lineTo(L * 0.3, 7);
		c.lineTo(L * 0.15, Hc - 7);
		c.lineTo(L * -0.05, Hc - 7);
		c.fill();
	}

	// ------------------------------------------------------------ petits dessins
	const ICONES = { tunnel: '🌑', reseau: '📵', secousse: '〰', frontiere: 'UK', sortie: '☀', info: 'ℹ' };
	function rond(c, x, y, r, couleur) {
		c.beginPath();
		c.arc(x, y, r, 0, Math.PI * 2);
		c.fillStyle = couleur;
		c.fill();
	}
	function boite(c, x, y, l, h, r, couleur) {
		c.beginPath();
		c.roundRect(x, y, l, h, r);
		c.fillStyle = couleur;
		c.fill();
	}
	function texte(c, s, x, y, taille, couleur) {
		c.font = `600 ${taille}px system-ui, sans-serif`;
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		c.fillStyle = couleur;
		c.fillText(s, x, y);
	}
	function nuage(c, x, y, e) {
		for (const [dx, dy, r] of [[0, 0, 12], [14, -5, 14], [28, 0, 11]]) rond(c, x + dx * e, y + dy * e, r * e, 'rgba(255,255,255,0.9)');
	}
	function poisson(c, x, y, sens) {
		c.fillStyle = '#ffb347';
		c.beginPath();
		c.ellipse(x, y, 6, 3, 0, 0, Math.PI * 2);
		c.fill();
		c.beginPath();
		c.moveTo(x - sens * 5, y);
		c.lineTo(x - sens * 10, y - 3);
		c.lineTo(x - sens * 10, y + 3);
		c.fill();
	}
	function bateau(c, x, y, sens = 1) {
		c.save();
		c.translate(x, 0);
		c.scale(sens, 1);
		x = 0;
		c.fillStyle = '#e9e9e9';
		c.beginPath();
		c.moveTo(x - 22, y - 8);
		c.lineTo(x + 24, y - 8);
		c.lineTo(x + 16, y + 2);
		c.lineTo(x - 18, y + 2);
		c.fill();
		c.fillStyle = '#d1344b';
		c.fillRect(x - 10, y - 15, 18, 7);
		c.fillStyle = '#1d232b';
		c.fillRect(x + 2, y - 21, 4, 6);
		c.restore();
	}
	function mouette(c, x, y, t) {
		const battement = Math.sin(t * 6) * 3;
		c.strokeStyle = '#333';
		c.lineWidth = 1.5;
		c.beginPath();
		c.moveTo(x - 7, y - battement);
		c.quadraticCurveTo(x - 3, y - 4, x, y);
		c.quadraticCurveTo(x + 3, y - 4, x + 7, y - battement);
		c.stroke();
	}
	function terminal(c, x, y, nom) {
		c.fillStyle = '#d8d2c4';
		c.fillRect(x - 16, y - 12, 32, 12);
		c.fillStyle = '#d1344b';
		c.fillRect(x - 16, y - 14, 32, 3);
		texte(c, nom, x, y + 20, 11, '#ffffff');
	}
</script>

<div class="scene">
	<canvas bind:this={coupe} class="coupe" role="img" aria-label={tr(
		`Coupe de la Manche : le train est à ${Math.floor(minute)} minutes sur ${DUREE_MINUTES}, ${Math.max(0, Math.round(profondeur(xDe(minute))))} mètres sous la mer.`,
		`Cross-section of the Channel: the train is at minute ${Math.floor(minute)} of ${DUREE_MINUTES}, ${Math.max(0, Math.round(profondeur(xDe(minute))))} metres below sea level.`
	)}></canvas>
	<figure class="vue">
		<canvas bind:this={fenetre} class="fenetre" aria-hidden="true"></canvas>
		<figcaption>{tr('Vue depuis la fenêtre', 'View from the window')}</figcaption>
	</figure>
</div>

<style>
	.scene { display: grid; grid-template-columns: 1fr; gap: 0.8rem; margin: 0.5rem 0 1rem; }
	@media (min-width: 760px) { .scene { grid-template-columns: 3fr 1fr; align-items: center; } }
	canvas { display: block; width: 100%; border-radius: 12px; }
	.coupe { height: 300px; background: #6fb7e8; }
	.fenetre { height: 170px; background: #1a1a1e; }
	.vue { margin: 0; }
	figcaption { text-align: center; font-size: 0.85rem; color: var(--texte-doux); margin-top: 0.3rem; }
</style>
