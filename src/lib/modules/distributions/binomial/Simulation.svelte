<script lang="ts">
	import FreeThrowExample from './FreeThrowExample.svelte';
	import GaltonExample from './GaltonExample.svelte';

	let example = $state<'freethrow' | 'galton'>('freethrow');
</script>

{#if example === 'freethrow'}
	<FreeThrowExample bind:example />
{:else}
	<GaltonExample bind:example />
{/if}
