<script lang="ts">
	import HeightExample from './HeightExample.svelte';
	import ScoresExample from './ScoresExample.svelte';

	let example = $state<'height' | 'scores'>('height');
</script>

{#if example === 'height'}
	<HeightExample bind:example />
{:else}
	<ScoresExample bind:example />
{/if}
