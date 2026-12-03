<!-- Page autonome de l'inspecteur (le même chatbot est le gardien du musée) -->
<script>
	import Detective from '#lib/detective/Detective.svelte';
	import { tr } from '#lib/i18n.js';
</script>

<svelte:head><title>{tr('L’inspecteur', 'The inspector')}</title></svelte:head>

<Detective />
