<script lang="ts">
	import PopulationsExample from './PopulationsExample.svelte';
	import CallsExample from './CallsExample.svelte';

	let example = $state<'populations' | 'calls'>('populations');
</script>

{#if example === 'populations'}
	<PopulationsExample bind:example />
{:else}
	<CallsExample bind:example />
{/if}
