// Configuration du projet (SvelteKit 3 : la config de SvelteKit vit ici, dans vite.config.js)
import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Mode « runes » de Svelte 5 partout dans notre code ($state, $derived, $props…)
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// Adaptateur Vercel : pages pré-rendues (statiques) + petite fonction serveur pour /api/visite.
			// Pour Netlify ou Cloudflare : remplacer par @sveltejs/adapter-netlify ou adapter-cloudflare.
			adapter: adapter()
		})
	]
});
