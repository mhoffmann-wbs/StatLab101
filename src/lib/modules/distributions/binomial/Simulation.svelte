<script lang="ts">
	import FreeThrowExample from './FreeThrowExample.svelte';
	import GaltonExample from './GaltonExample.svelte';
	import GuessExample from './GuessExample.svelte';

	let example = $state<'freethrow' | 'galton' | 'guess'>('freethrow');
</script>

{#if example === 'freethrow'}
	<FreeThrowExample bind:example />
{:else if example === 'galton'}
	<GaltonExample bind:example />
{:else}
	<GuessExample bind:example />
{/if}
