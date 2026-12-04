// ================================================================
// 🏛️ LE PLAN DU MUSÉE — toutes les salles et toutes les œuvres.
// C'est le fichier à modifier pour changer le contenu : le musée 3D
// ET la visite 2D accessible sont fabriqués automatiquement à partir d'ici.
//
// Repère : chaque salle occupe une « case » de 14 m × 14 m.
//   cellule: [x, z]  →  x : ouest (-1) / centre (0) / est (1)
//                        z : nord (-1) / centre (0)   (le jardin est au sud, z > 0)
//   etage : 0 = rez-de-chaussée, 1 = premier étage, 2 = toit-terrasse
//   fenetres : côtés du mur percés de fenêtres ('nord', 'sud', 'est', 'ouest')
//   sol : 'parquet' | 'damier' | 'marbre'
//
// Œuvres :
//   type 'tableau' → accroché au mur (peinture générée par code selon « motif »)
//   type 'buste'   → sculpture sur socle
//   type 'vitrine' → objet du futur qui flotte dans une vitrine
//   type 'relique' → objet du quotidien de 2026 sous cloche (objet : clé de reliques.js)
//   fiction: true  → « souvenir du futur » (inventé), affiché comme tel
//   lien           → au clic, ouvre ce site dans un nouvel onglet (pas de panneau)
//   discret: true  → petit tableau caché, hors de la visite guidée
//   place          → mur imposé : { cote: 'nord'|'sud'|'est'|'ouest', d: décalage en m }
// Motifs de tableau :
//   - scènes peintes (peintures.js) : smartphone, higgs, crispr, philae, ligo,
//     alphago, arnm, alphafold, jwst, rgpd, nuit2026, enzymes, nuitsolaire, langues,
//     recifs, baselune, paludisme, villejardin, nuit2046, hydrogene, ingenuity, rickroll
//   - motifs abstraits (textures.js) : reseau, particules, adn, orbite, ondes, globe, go,
//     anneau, proteine, hexagones, soleil, feuille, vague, lune, mains, ville
// ================================================================

export const TAILLE_CASE = 14; // mètres
export const HAUTEUR_ETAGE = 7; // distance entre deux planchers
export const HAUTEUR_MUR = 6;

export const etages = [
	{ numero: 0, nom: { fr: 'Rez-de-chaussée', en: 'Ground floor' } },
	{ numero: 1, nom: { fr: 'Premier étage', en: 'First floor' } },
	{ numero: 2, nom: { fr: 'Toit-terrasse', en: 'Rooftop' } }
];

export const salles = [
	// ---------------------------------------------------------- REZ-DE-CHAUSSÉE
	{
		id: 'hall',
		etage: 0,
		cellule: [0, 0],
		sol: 'damier',
		mur: '#e9dfc9',
		fenetres: [],
		entree: true, // grande porte vitrée au sud, vue sur le jardin
		titre: { fr: 'Grand hall — Bienvenue de 2046', en: 'Great hall — Welcome from 2046' },
		guide: {
			fr: 'Bienvenue ! Je reviens de 2046 et j’ai tout sauvé avant que nos souvenirs s’effacent. Le gardien voudra vérifier que tu n’es pas une IA… Galeries à gauche et à droite, ascenseur au centre.',
			en: 'Welcome! I’m back from 2046 and I saved everything before our memories fade. The guard will check you’re not an AI… Galleries left and right, lift in the middle.'
		},
		oeuvres: [
			{
				type: 'tableau', motif: 'nuit2026', annee: 2026,
				titre: { fr: 'La 20e Nuit de l’Info', en: 'The 20th Nuit de l’Info' },
				texte: { fr: 'Le 3 décembre 2026, des milliers d’étudiantes et d’étudiants codent toute la nuit. C’est ici que commence le voyage.', en: 'On 3 December 2026, thousands of students code all night long. This is where the journey begins.' }
			},
			{ type: 'relique', objet: 'smartphone', annee: 2026, titre: { fr: 'Le smartphone (relique de 2026)', en: 'The smartphone (2026 relic)' }, texte: { fr: 'En 2026, presque tout le monde le regardait 4 h par jour, souvent en marchant. On l’appelait « téléphone », même si on s’en servait rarement pour téléphoner. En 2046, on le range entre la machine à écrire et le Minitel.', en: 'In 2026, almost everyone stared at it 4 hours a day, often while walking. It was called a “phone”, even though people rarely made calls with it. In 2046, it sits between the typewriter and the Minitel.' } },
			{ type: 'relique', objet: 'assistantIA', annee: 2026, titre: { fr: 'L’assistant IA de 2026', en: 'The 2026 AI assistant' }, texte: { fr: 'Un programme à qui l’on posait des questions en tapant au clavier (oui, avec les doigts). Les étudiants de la Nuit de l’Info lui demandaient de l’aide vers 3 h du matin. Certains s’appelaient Claude. On les vérifiait encore : ils pouvaient se tromper.', en: 'A program you asked questions by typing on a keyboard (yes, with your fingers). Nuit de l’Info students asked it for help around 3 a.m. Some were called Claude. People still double-checked them: they could be wrong.' } },
			{ type: 'relique', objet: 'ecouteurs', annee: 2026, titre: { fr: 'Les écouteurs sans fil', en: 'Wireless earbuds' }, texte: { fr: 'Deux petits haut-parleurs à glisser dans les oreilles, et une boîte pour les recharger. On en perdait toujours un seul, jamais les deux.', en: 'Two tiny speakers you slipped into your ears, and a box to charge them. People always lost just one, never both.' } },
			{ type: 'relique', objet: 'carteBancaire', annee: 2026, titre: { fr: 'La carte bancaire', en: 'The bank card' }, texte: { fr: 'Un rectangle de plastique qu’on posait sur une machine pour payer (« sans contact »). Il fallait retenir un code à 4 chiffres. Beaucoup choisissaient 0000.', en: 'A plastic rectangle you tapped on a machine to pay (“contactless”). You had to remember a 4-digit code. Many people chose 0000.' } }
		]
	},
	{
		id: 'galerie-2006',
		etage: 0,
		cellule: [-1, 0],
		sol: 'parquet',
		mur: '#5b4a3f',
		fenetres: ['sud'],
		titre: { fr: 'Galerie 2006–2016 · Le monde se connecte', en: 'Gallery 2006–2016 · The world gets connected' },
		guide: {
			fr: 'Dix ans où l’humanité a mis Internet dans sa poche… et a écouté l’Univers trembler.',
			en: 'Ten years when humanity put the Internet in its pocket… and heard the Universe tremble.'
		},
		oeuvres: [
			{ type: 'tableau', motif: 'smartphone', annee: 2007, titre: { fr: 'Le smartphone tactile', en: 'The touchscreen smartphone' }, texte: { fr: 'Un écran, plus de clavier : le téléphone devient un ordinateur de poche et change notre façon d’apprendre, de communiquer et de nous orienter.', en: 'One screen, no keyboard: the phone becomes a pocket computer and changes how we learn, communicate and find our way.' } },
			{ type: 'tableau', motif: 'higgs', annee: 2012, titre: { fr: 'Le boson de Higgs', en: 'The Higgs boson' }, texte: { fr: 'Au CERN, le LHC confirme la particule prédite en 1964, qui explique pourquoi les particules ont une masse. Des milliers de chercheurs de plus de 100 pays.', en: 'At CERN, the LHC confirms the particle predicted in 1964 that explains why particles have mass. Thousands of researchers from over 100 countries.' } },
			{ type: 'tableau', motif: 'crispr', annee: 2012, titre: { fr: 'Les ciseaux génétiques CRISPR', en: 'CRISPR gene scissors' }, texte: { fr: 'Emmanuelle Charpentier et Jennifer Doudna décrivent un outil pour modifier l’ADN avec précision. Prix Nobel de chimie 2020.', en: 'Emmanuelle Charpentier and Jennifer Doudna describe a tool to edit DNA precisely. Nobel Prize in Chemistry 2020.' } },
			{ type: 'tableau', motif: 'philae', annee: 2014, titre: { fr: 'Philae se pose sur une comète', en: 'Philae lands on a comet' }, texte: { fr: 'Après dix ans de voyage à bord de Rosetta, le petit robot européen se pose sur la comète Tchouri, à plus de 500 millions de km.', en: 'After a ten-year journey aboard Rosetta, the small European robot lands on comet 67P, over 500 million km away.' } },
			{ type: 'tableau', motif: 'ligo', annee: 2015, titre: { fr: 'Les ondes gravitationnelles', en: 'Gravitational waves' }, texte: { fr: 'LIGO capte pour la première fois les vibrations de l’espace-temps causées par la fusion de deux trous noirs, comme l’avait prédit Einstein.', en: 'LIGO detects for the first time ripples in spacetime from two merging black holes, as Einstein predicted.' } },
			// 🎵 Easter egg : petit tableau sur le mur de la porte (on ne le voit qu'en se retournant).
			// Simple lien, aucune vidéo intégrée : YouTube n'est contacté qu'après le clic (voir /confidentialite).
			{ type: 'tableau', motif: 'rickroll', annee: 2007, discret: true, place: { cote: 'est', d: 4.6 }, lien: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', titre: { fr: 'Tableau mystère', en: 'Mystery painting' }, texte: { fr: '2007 : naissance du « rickroll », la farce la plus partagée d’Internet. Ce tableau ouvre une vidéo sur YouTube (site tiers) dans un nouvel onglet. Oserez-vous ?', en: '2007: the birth of the “rickroll”, the Internet’s most shared prank. This painting opens a YouTube video (third-party site) in a new tab. Dare you?' } },
			{ type: 'buste', annee: 2015,titre: { fr: 'L’Accord de Paris', en: 'The Paris Agreement' }, texte: { fr: '195 délégations s’accordent pour limiter le réchauffement climatique bien en dessous de 2 °C. Un buste pour toutes les mains qui ont signé.', en: '195 delegations agree to keep global warming well below 2 °C. A bust for all the hands that signed.' } },
			{ type: 'relique', objet: 'cleUSB', annee: 2026, titre: { fr: 'La clé USB', en: 'The USB stick' }, texte: { fr: 'On y transportait ses fichiers dans sa poche. Il fallait toujours essayer trois fois pour la brancher dans le bon sens.', en: 'People carried their files in their pocket with it. It always took three tries to plug it in the right way up.' } },
			{ type: 'relique', objet: 'chargeur', annee: 2026, titre: { fr: 'Le chargeur et ses câbles', en: 'The charger and its cables' }, texte: { fr: 'Chaque appareil avait son câble, et tous s’emmêlaient dans un tiroir. En 2024, l’Europe a imposé l’USB-C pour tous : le début de la fin du tiroir à câbles.', en: 'Every device had its own cable, and they all tangled in a drawer. In 2024, Europe made USB-C mandatory for all: the beginning of the end of the cable drawer.' } }
		]
	},
	{
		id: 'galerie-2016',
		etage: 0,
		cellule: [1, 0],
		sol: 'parquet',
		mur: '#2f4a4a',
		fenetres: ['sud'],
		titre: { fr: 'Galerie 2016–2026 · Comprendre et soigner', en: 'Gallery 2016–2026 · Understanding and healing' },
		guide: {
			fr: 'Ici, on a photographié un trou noir et appris à replier les protéines. Pas mal pour dix ans !',
			en: 'Here, we photographed a black hole and learned how proteins fold. Not bad for ten years!'
		},
		oeuvres: [
			{ type: 'tableau', motif: 'alphago', annee: 2016, titre: { fr: 'AlphaGo', en: 'AlphaGo' }, texte: { fr: 'Un programme bat l’un des meilleurs joueurs de go du monde, un jeu réputé trop intuitif pour une machine.', en: 'A program beats one of the world’s best go players, a game thought too intuitive for a machine.' } },
			{ type: 'tableau', motif: 'anneau', annee: 2019, titre: { fr: 'La première image d’un trou noir', en: 'First image of a black hole' }, texte: { fr: 'Huit radiotélescopes reliés forment un télescope de la taille de la Terre et photographient l’ombre du trou noir de la galaxie M87.', en: 'Eight linked radio telescopes form an Earth-sized telescope and image the shadow of the black hole in galaxy M87.' } },
			{ type: 'tableau', motif: 'arnm', annee: 2020, titre: { fr: 'Les vaccins à ARN messager', en: 'mRNA vaccines' }, texte: { fr: 'Fruit de 30 ans de recherche (Katalin Karikó et Drew Weissman, Nobel 2023), ils sont développés en moins d’un an face à la Covid-19.', en: 'The result of 30 years of research (Katalin Karikó and Drew Weissman, Nobel 2023), developed in under a year against Covid-19.' } },
			{ type: 'tableau', motif: 'alphafold', annee: 2021, titre: { fr: 'AlphaFold', en: 'AlphaFold' }, texte: { fr: 'Une IA prédit la forme 3D de presque toutes les protéines connues et partage gratuitement ses résultats. Prix Nobel de chimie 2024.', en: 'An AI predicts the 3D shape of almost every known protein and shares the results for free. Nobel Prize in Chemistry 2024.' } },
			{ type: 'tableau', motif: 'jwst', annee: 2021, titre: { fr: 'Le télescope James Webb', en: 'The James Webb telescope' }, texte: { fr: '18 miroirs dorés dépliés à 1,5 million de km de la Terre pour voir les premières galaxies.', en: '18 golden mirrors unfolded 1.5 million km from Earth to see the first galaxies.' } },
			{ type: 'buste', annee: 2022, titre: { fr: 'L’ignition par fusion', en: 'Fusion ignition' }, texte: { fr: 'Au NIF (États-Unis), une réaction de fusion produit pour la première fois plus d’énergie que celle apportée par les lasers.', en: 'At the NIF (USA), a fusion reaction produces for the first time more energy than the lasers delivered.' } },
			{ type: 'relique', objet: 'cleVoiture', annee: 2026, titre: { fr: 'La clé de voiture à essence', en: 'The petrol car key' }, texte: { fr: 'Elle ouvrait une voiture qui roulait en brûlant du pétrole. L’Europe a prévu de ne plus vendre de voitures neuves de ce type à partir de 2035.', en: 'It opened a car that ran by burning oil. Europe planned to stop selling new cars of this kind from 2035.' } },
			{ type: 'relique', objet: 'postIt', annee: 2026, titre: { fr: 'Le mot de passe sur post-it', en: 'The password on a sticky note' }, texte: { fr: 'Pour ne pas oublier ses mots de passe, on les écrivait… sur un papier collé à l’écran. Les pirates de 2026 adoraient. En 2046, plus de mot de passe : des clés d’accès dans nos appareils.', en: 'To avoid forgetting passwords, people wrote them… on a note stuck to the screen. 2026 hackers loved it. In 2046, no more passwords: passkeys live in our devices.' } }
		]
	},
	{
		id: 'archives',
		etage: 0,
		cellule: [0, -1],
		sol: 'marbre',
		mur: '#1f2a36',
		fenetres: [],
		escape: true, // contient les terminaux de l'escape game
		titre: { fr: 'Salle des archives chiffrées · Cyber Escape Challenge', en: 'Encrypted archives room · Cyber Escape Challenge' },
		guide: {
			fr: 'Les archives de 2046 ont été verrouillées par un pirate. Les terminaux sont devant toi : à toi de forcer le coffre !',
			en: 'The 2046 archives were locked by a hacker. The terminals are in front of you: crack the vault!'
		},
		oeuvres: [
			{ type: 'tableau', motif: 'rgpd', annee: 2018, titre: { fr: 'Le RGPD', en: 'The GDPR' }, texte: { fr: 'L’Europe donne à chacun des droits sur ses données personnelles. Ce musée n’utilise d’ailleurs aucun cookie.', en: 'Europe gives everyone rights over their personal data. By the way, this museum uses no cookies.' } }
		]
	},

	// ---------------------------------------------------------- PREMIER ÉTAGE
	{
		id: 'hall-1',
		etage: 1,
		cellule: [0, 0],
		sol: 'damier',
		mur: '#e9dfc9',
		fenetres: ['sud'],
		titre: { fr: 'Rotonde des souvenirs du futur', en: 'Rotunda of future memories' },
		guide: {
			fr: 'Attention : à cet étage, ce sont mes souvenirs de 2046. Ils sont inventés… pour l’instant. À vous de les rendre vrais !',
			en: 'Careful: on this floor, these are my memories of 2046. They are made up… for now. It’s up to you to make them real!'
		},
		oeuvres: []
	},
	{
		id: 'galerie-2026',
		etage: 1,
		cellule: [-1, 0],
		sol: 'parquet',
		mur: '#6b3a3a',
		fenetres: ['sud'],
		titre: { fr: 'Galerie 2026–2036 · Réparer la planète', en: 'Gallery 2026–2036 · Repairing the planet' },
		guide: { fr: 'Dans ces années-là, on a appris à réparer plutôt qu’à jeter.', en: 'In those years, we learned to repair rather than throw away.' },
		oeuvres: [
			{ type: 'tableau', motif: 'enzymes', annee: 2029, fiction: true, titre: { fr: 'Les enzymes mangeuses de plastique', en: 'Plastic-eating enzymes' }, texte: { fr: 'Des usines de quartier recyclent les plastiques à l’infini grâce à des enzymes. (Souvenir du futur, inspiré de recherches bien réelles.)', en: 'Neighbourhood plants recycle plastics endlessly using enzymes. (Future memory, inspired by real research.)' } },
			{ type: 'tableau', motif: 'nuitsolaire', annee: 2031, fiction: true, titre: { fr: 'La nuit solaire', en: 'The solar night' }, texte: { fr: 'Un réseau électrique européen tient toute une nuit d’hiver sans énergie fossile, grâce au stockage partagé.', en: 'A European grid lasts a whole winter night without fossil fuels, thanks to shared storage.' } },
			{ type: 'tableau', motif: 'langues', annee: 2033, fiction: true, titre: { fr: 'Toutes les langues, même signées', en: 'Every language, even signed' }, texte: { fr: 'Un traducteur libre et hors ligne traduit en direct 400 langues, dont les langues des signes.', en: 'A free, offline translator handles 400 languages live, including sign languages.' } },
			{ type: 'tableau', motif: 'recifs', annee: 2035, fiction: true, titre: { fr: 'Les récifs replantés', en: 'Replanted reefs' }, texte: { fr: 'Des coraux résistants à la chaleur recolonisent les récifs, entretenus par des plongeurs bénévoles.', en: 'Heat-resistant corals recolonise reefs, tended by volunteer divers.' } },
			{ type: 'vitrine', annee: 2034, fiction: true, titre: { fr: 'La batterie au sel', en: 'The salt battery' }, texte: { fr: 'Sans métaux rares, recyclable, fabriquée avec du sel de mer.', en: 'No rare metals, recyclable, made with sea salt.' } }
		]
	},
	{
		id: 'galerie-2036',
		etage: 1,
		cellule: [1, 0],
		sol: 'parquet',
		mur: '#3a3f6b',
		fenetres: ['sud'],
		titre: { fr: 'Galerie 2036–2046 · Vivre ensemble', en: 'Gallery 2036–2046 · Living together' },
		guide: { fr: 'Ma galerie préférée. J’ai visité la Lune en 2045… en réalité virtuelle, mais quand même.', en: 'My favourite gallery. I visited the Moon in 2045… in virtual reality, but still.' },
		oeuvres: [
			{ type: 'tableau', motif: 'baselune', annee: 2038, fiction: true, titre: { fr: 'La base lunaire ouverte', en: 'The open lunar base' }, texte: { fr: 'Une base scientifique internationale diffuse tout en libre accès. Les écoles la visitent à distance.', en: 'An international science base shares everything openly. Schools visit it remotely.' } },
			{ type: 'tableau', motif: 'paludisme', annee: 2040, fiction: true, titre: { fr: 'La fin du paludisme', en: 'The end of malaria' }, texte: { fr: 'Après vaccins et moustiquaires connectées, la maladie la plus meurtrière de l’histoire est éliminée.', en: 'After vaccines and smart nets, history’s deadliest disease is eliminated.' } },
			{ type: 'tableau', motif: 'villejardin', annee: 2042, fiction: true, titre: { fr: 'Les villes-jardins', en: 'Garden cities' }, texte: { fr: 'Toits potagers, rues fraîches, 15 minutes à pied de tout : les villes respirent.', en: 'Rooftop gardens, cool streets, everything 15 minutes away on foot: cities breathe.' } },
			{ type: 'tableau', motif: 'nuit2046', annee: 2046, fiction: true, titre: { fr: 'La 40e Nuit de l’Info', en: 'The 40th Nuit de l’Info' }, texte: { fr: 'Des équipes du monde entier codent toute la nuit… et quelqu’un vient de visiter ce musée. Coïncidence ?', en: 'Teams from all over the world code all night… and someone just visited this museum. Coincidence?' } },
			{ type: 'vitrine', annee: 2044, fiction: true, titre: { fr: 'Le cristal de mémoire', en: 'The memory crystal' }, texte: { fr: 'Un cristal qui garde toutes les archives de l’humanité pendant 10 000 ans. C’est grâce à lui que ce musée existe.', en: 'A crystal storing all of humanity’s archives for 10,000 years. This museum exists thanks to it.' } }
		]
	},
	{
		id: 'transports',
		etage: 1,
		cellule: [0, -1],
		sol: 'marbre',
		mur: '#2d4b3a',
		fenetres: ['nord'],
		traversee: true, // contient la maquette du tunnel sous la Manche
		titre: { fr: 'Salle des voyages', en: 'Travel hall' },
		guide: { fr: 'La maquette du tunnel sous la Manche ! Clique dessus pour faire la traversée, même sans réseau.', en: 'The Channel Tunnel model! Click it to make the crossing, even offline.' },
		oeuvres: [
			{ type: 'tableau', motif: 'hydrogene', annee: 2018, titre: { fr: 'Le train à hydrogène', en: 'The hydrogen train' }, texte: { fr: 'En Allemagne, le premier train de voyageurs à hydrogène ne rejette que de l’eau.', en: 'In Germany, the first hydrogen passenger train emits only water.' } },
			{ type: 'tableau', motif: 'ingenuity', annee: 2021, titre: { fr: 'Ingenuity vole sur Mars', en: 'Ingenuity flies on Mars' }, texte: { fr: 'Un hélicoptère de 1,8 kg réalise le premier vol motorisé sur une autre planète.', en: 'A 1.8 kg helicopter makes the first powered flight on another planet.' } }
		]
	},

	// ---------------------------------------------------------- TOIT-TERRASSE
	{
		id: 'toit',
		etage: 2,
		cellule: [0, 0],
		toit: true,
		titre: { fr: 'L’observatoire', en: 'The observatory' },
		guide: { fr: 'Le ciel de 2026 est le même qu’en 2046. Approche du télescope et regarde les constellations !', en: 'The 2026 sky is the same as in 2046. Go to the telescope and look at the constellations!' },
		oeuvres: []
	}
];

/**
 * 🌳 Le jardin à la française (au sud, on y sort par la porte vitrée du hall).
 * zone : rectangle où l'on peut marcher. Les statues sont des œuvres comme les autres,
 * posées sur un socle à la « position » [x, z] indiquée.
 */
export const jardin = {
	id: 'jardin',
	etage: 0,
	zone: { x1: -44, x2: 44, z1: 6.95, z2: 81.5 },
	titre: { fr: 'Jardin à la française', en: 'French formal garden' },
	guide: {
		fr: 'Le jardin ! Tout est symétrique, comme à Versailles. Les statues racontent des réussites pour la planète. Ne marche pas sur les parterres, le jardinier vient de 2046 lui aussi.',
		en: 'The garden! Everything is symmetrical, like at Versailles. The statues tell achievements for the planet. Don’t walk on the flowerbeds, the gardener is from 2046 too.'
	},
	oeuvres: [
		{ type: 'buste', position: [-9, 36.4], annee: 2007, titre: { fr: 'La Grande Muraille verte', en: 'The Great Green Wall' }, texte: { fr: 'L’Union africaine lance un projet de 8 000 km de forêts et de terres restaurées à travers le Sahel, du Sénégal à Djibouti, pour freiner l’avancée du désert.', en: 'The African Union launches an 8,000 km belt of forests and restored land across the Sahel, from Senegal to Djibouti, to hold back the desert.' } },
		{ type: 'buste', position: [9, 36.4], annee: 2016, titre: { fr: 'La couche d’ozone se répare', en: 'The ozone layer is healing' }, texte: { fr: 'Des chercheurs montrent que le trou de la couche d’ozone commence à se refermer, grâce à l’interdiction mondiale des gaz CFC (protocole de Montréal, 1987).', en: 'Researchers show the ozone hole is starting to close, thanks to the worldwide ban on CFC gases (Montreal Protocol, 1987).' } },
		{ type: 'buste', position: [0, 77.5], annee: 2039, fiction: true, titre: { fr: 'Le retour des abeilles', en: 'The bees come back' }, texte: { fr: 'Haies, prairies fleuries et fin des pesticides les plus toxiques : les pollinisateurs repeuplent l’Europe. (Souvenir du futur.)', en: 'Hedges, wildflower meadows and the end of the most toxic pesticides: pollinators repopulate Europe. (Future memory.)' } }
	]
};

/**
 * Phrases des visiteurs (PNJ). Easter eggs : à enrichir !
 * Leur apparence est tirée au hasard (toujours la même), mais on peut l'imposer :
 *   coiffure: 'court'|'long'|'chignon'|'boucles'|'queue'|'chauve', jupe, lunettes,
 *   chapeau: 'beret'|'casquette', sacADos, echarpe, audioguide (true/false),
 *   peau, cheveux (couleurs), regard (angle en radians), taille (≈ 1)
 * Ils se tournent vers toi quand tu t'approches (voir personnages.js).
 */
export const pnj = [
	{ etage: 0, position: [-12, 2], couleur: '#8a3b3b', fr: 'J’ai lu tout le cartel. Deux fois. Je n’ai rien compris, mais c’était beau.', en: 'I read the whole label. Twice. Didn’t understand a thing, but it was beautiful.' },
	{ etage: 0, position: [15, -3], couleur: '#2f5d8a', fr: 'Psst… paraît que la chouette ne dort jamais. Normal, c’est la Nuit de l’Info.', en: 'Psst… they say the owl never sleeps. Of course, it’s the Nuit de l’Info.' },
	{ etage: 0, position: [-4, -3.5], couleur: '#6a7f3a', audioguide: true, fr: 'Je viens de 2046 aussi. Chut, ne le dis pas au gardien.', en: 'I’m from 2046 too. Shh, don’t tell the guard.' },
	{ etage: 0, position: [-4.5, -10.5], couleur: '#5a3b8a', fr: 'Le mot de passe ? Essaie « 1234 ». Non ? Alors je ne sais pas.', en: 'The password? Try “1234”. No? Then I don’t know.' },
	{ etage: 1, position: [-15, 3], couleur: '#a0663a', lunettes: true, sacADos: true, coiffure: 'boucles', fr: 'En 2046, on a enfin fusionné la branche main sans conflit.', en: 'In 2046, we finally merged main without conflicts.' },
	{ etage: 1, position: [13, -2], couleur: '#3a8a7a', fr: 'Il manque une salle : « Les réussites de la Nuit de l’Info 2026 ». Peut-être la tienne ?', en: 'One room is missing: “Achievements of Nuit de l’Info 2026”. Maybe yours?' },
	{ etage: 2, position: [-6, 3], couleur: '#4a4a6a', chapeau: 'beret', echarpe: true, regard: Math.PI, fr: 'Tu vois Cassiopée ? Le W, là-haut. Enfin, je crois.', en: 'See Cassiopeia? The W, up there. I think.' },
	{ etage: 0, position: [20, 40], couleur: '#b35a7a', fr: 'Il paraît que le bassin est relié au tunnel sous la Manche. Je n’ai pas vérifié.', en: 'They say the pond connects to the Channel Tunnel. I haven’t checked.' },
	{ etage: 0, position: [-15, 9.6], couleur: '#3a6a8a', fr: 'J’ai compté les orangers : six. Le jardinier de 2046 en avait promis sept.', en: 'I counted the orange trees: six. The 2046 gardener promised seven.' }
];

/** Les constellations visibles au télescope (direction en degrés : azimut, hauteur) */
export const constellations = [
	{ id: 'grande-ourse', nom: { fr: 'La Grande Ourse', en: 'The Big Dipper' }, azimut: 0, hauteur: 45, etoiles: [[0, 0], [4, 1], [8, 0], [11, -2], [12, -7], [17, -8], [17, -2]], liens: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]], texte: { fr: 'Sept étoiles en forme de casserole. Prolonge son bord de 5 fois pour trouver l’étoile Polaire.', en: 'Seven stars shaped like a saucepan. Extend its edge 5 times to find Polaris.' } },
	{ id: 'cassiopee', nom: { fr: 'Cassiopée', en: 'Cassiopeia' }, azimut: 60, hauteur: 55, etoiles: [[0, 0], [3, -4], [6, -1], [9, -5], [12, -1]], liens: [[0, 1], [1, 2], [2, 3], [3, 4]], texte: { fr: 'Un grand W, de l’autre côté de l’étoile Polaire par rapport à la Grande Ourse.', en: 'A big W, opposite the Big Dipper across Polaris.' } },
	{ id: 'orion', nom: { fr: 'Orion', en: 'Orion' }, azimut: 170, hauteur: 30, etoiles: [[0, 0], [9, 1], [3, -7], [4.5, -7.3], [6, -7.6], [1, -14], [10, -13]], liens: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]], texte: { fr: 'Le chasseur de l’hiver, avec ses trois étoiles alignées : la ceinture d’Orion.', en: 'The winter hunter, with three aligned stars: Orion’s belt.' } },
	{ id: 'chouette', nom: { fr: 'La Chouette (découverte en 2046)', en: 'The Owl (discovered in 2046)' }, azimut: 250, hauteur: 40, etoiles: [[0, 0], [-1, 5], [2.5, 2.5], [5.5, 2.5], [9, 5], [8, 0], [6.5, -6], [1.5, -6], [2.8, 0.5], [5.2, 0.5]], liens: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]], texte: { fr: 'Easter egg : aucun astronome ne la reconnaît… sauf Minerve, qui jure y reconnaître sa grand-mère.', en: 'Easter egg: no astronomer recognises it… except Minerve, who swears it’s her grandmother.' } }
];
