// ================================================================
// 🔐 Escape game cybersécurité (défi AMAN Technologies)
// 4 énigmes, 4 familles : cryptographie, web, forensics, manipulation de jeton.
//
// Pour ajouter une énigme : copier un bloc { … } et l'ajouter à la liste.
//  - enonce(tr)  : le texte (HTML autorisé, écrit par nous uniquement)
//  - indices     : donnés un par un par la mascotte quand on clique dessus
//  - verifier()  : renvoie true si la réponse est bonne
//
// Les réponses ne sont pas écrites en clair : on compare leur empreinte SHA-256.
// (Sinon il suffirait de lire le code… ce qui est aussi de la cyber, remarquez 😉)
// Solutions pour le jury : voir README.md.
// ================================================================

/** Calcule l'empreinte SHA-256 d'un texte (fonctionne hors ligne, dans le navigateur) */
export async function sha256(texte) {
	const octets = new TextEncoder().encode(texte);
	const empreinte = await crypto.subtle.digest('SHA-256', octets);
	return [...new Uint8Array(empreinte)].map((o) => o.toString(16).padStart(2, '0')).join('');
}

/** Met la réponse en forme : minuscules, sans espaces autour */
const nettoyer = (r) => r.trim().toLowerCase();

export const enigmes = [
	{
		id: 'crypto',
		icone: '🏛️',
		titre: (tr) => tr('Le message de l’empereur', 'The emperor’s message'),
		enonce: (tr) =>
			tr(
				'Un vieux message a été intercepté dans le tunnel :<br><code class="gros">OH PRW GH SDVVH HVW WXQQHO</code><br>Quel est le mot de passe ?',
				'An old message was intercepted in the tunnel:<br><code class="gros">WKH SDVVZRUG LV WXQQHO</code><br>What is the password?'
			),
		indices: (tr) => [
			tr('Ce chiffrement porte le nom d’un empereur romain très célèbre.', 'This cipher is named after a famous Roman emperor.'),
			tr('Chaque lettre a été décalée dans l’alphabet. Essaie de reculer de quelques lettres.', 'Each letter was shifted in the alphabet. Try going back a few letters.'),
			tr('Décalage de 3 : D devient A, E devient B…', 'Shift of 3: D becomes A, E becomes B…')
		],
		verifier: async (r) => (await sha256(nettoyer(r))) === '94a35fdc30df7d129a447217f9ffade7e4917bdcc90460d7db2f0460c08c0e06'
	},
	{
		id: 'web',
		icone: '🕸️',
		titre: (tr) => tr('Le développeur étourdi', 'The careless developer'),
		enonce: (tr) =>
			tr(
				'Le développeur du site a laissé traîner le mot de passe… quelque part dans cette page. <span class="invisible">Regarde dans la console du navigateur (F12).</span> Les humains ne le voient pas, mais les outils, si.',
				'The site developer left the password lying around… somewhere on this page. <span class="invisible">Look in the browser console (F12).</span> Humans can’t see it, but tools can.'
			),
		indices: (tr) => [
			tr('Essaie de sélectionner tout le texte de l’énoncé (Ctrl+A).', 'Try selecting all the text of the puzzle (Ctrl+A).'),
			tr('Les outils de développement s’ouvrent avec F12. Onglet « Console ».', 'Developer tools open with F12. “Console” tab.'),
			tr('Pas d’ordinateur ? La réponse est le nom de la mer que l’on traverse 😉', 'No computer? The answer is the French name of the sea we are crossing 😉')
		],
		// Appelé quand l'énigme s'affiche : on « oublie » le mot de passe dans la console
		auDemarrage: () =>
			console.log('%c🔑 TODO supprimer avant la mise en prod : mot de passe = manche', 'color:#f2c14e;font-size:16px'),
		verifier: async (r) => (await sha256(nettoyer(r))) === '2799fd32b05a70e744618031dc203e04c37cf52ba5926728ce4047897eb80bbc'
	},
	{
		id: 'forensics',
		icone: '🔎',
		titre: (tr) => tr('Les journaux du serveur', 'The server logs'),
		enonce: (tr) =>
			tr(
				'Quelqu’un a forcé l’accès au serveur du terminal. Voici ses journaux de connexion. <strong>Quelle adresse IP a fini par réussir à entrer ?</strong>',
				'Someone broke into the terminal server. Here are its login logs. <strong>Which IP address eventually got in?</strong>'
			) +
			`<pre class="journal">03:12:01 LOGIN OK    user=marie   ip=192.0.2.10
03:14:22 LOGIN FAIL  user=admin   ip=203.0.113.42
03:14:23 LOGIN FAIL  user=admin   ip=203.0.113.42
03:14:23 LOGIN FAIL  user=admin   ip=203.0.113.42
03:14:24 LOGIN FAIL  user=root    ip=198.51.100.7
03:14:24 LOGIN FAIL  user=admin   ip=203.0.113.42
03:14:25 LOGIN OK    user=admin   ip=203.0.113.42
03:15:40 LOGIN OK    user=paul    ip=192.0.2.11
03:16:02 FILE  READ  /etc/coffre  user=admin</pre>`,
		indices: (tr) => [
			tr('Une attaque « par force brute » essaie plein de mots de passe très vite.', 'A brute-force attack tries many passwords very quickly.'),
			tr('Cherche une série d’échecs (FAIL) rapprochés… suivie d’un succès.', 'Look for a burst of failures (FAIL)… followed by a success.'),
			tr('Regarde l’utilisateur admin à 03:14:25.', 'Look at the admin user at 03:14:25.')
		],
		verifier: async (r) => (await sha256(nettoyer(r))) === '17af1cf3d1b5332c53349fc789abdc853bbeea7ed33eff727ff794ab741ccac9'
	},
	{
		id: 'jeton',
		icone: '🎫',
		titre: (tr) => tr('Le badge falsifié', 'The forged badge'),
		enonce: (tr) =>
			tr(
				'Le coffre n’accepte que les badges « admin ». Le tien est :<br><code class="gros">eyJyb2xlIjoidmlzaXRldXIifQ==</code><br>Le serveur fait aveuglément confiance au badge… Fabrique un badge admin et colle-le ci-dessous.',
				'The vault only accepts “admin” badges. Yours is:<br><code class="gros">eyJyb2xlIjoidmlzaXRldXIifQ==</code><br>The server blindly trusts the badge… Forge an admin badge and paste it below.'
			),
		indices: (tr) => [
			tr('Ce badge est encodé en Base64 (le « == » à la fin est un bon indice).', 'This badge is Base64-encoded (the “==” at the end is a good clue).'),
			tr('Décodé, il donne {"role":"visiteur"}. Change le rôle, puis ré-encode !', 'Decoded, it gives {"role":"visiteur"}. Change the role, then re-encode!'),
			tr('Dans la console : btoa(\'{"role":"admin"}\')', 'In the console: btoa(\'{"role":"admin"}\')')
		],
		// Leçon : ne jamais faire confiance à une donnée envoyée par le client sans signature !
		verifier: async (r) => {
			try {
				return JSON.parse(atob(r.trim())).role === 'admin';
			} catch {
				return false; // pas du Base64 valide, ou pas du JSON
			}
		}
	}
];
